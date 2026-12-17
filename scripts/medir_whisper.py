"""Mide Whisper de Workers AI con audio italiano (plan de mejoras, 3.11). Criterios en docs/whisper-medicion-2026-12-17.md.

Usa CLOUDFLARE_ACCOUNT_ID y CLOUDFLARE_API_TOKEN del entorno (nunca se imprimen). Guarda cada transcripción en
data/work/whisper/resultados.json, así una segunda corrida no repite llamadas.
Uso: python scripts/medir_whisper.py [--humanas N] [--piper-model ruta.onnx]
"""
import argparse
import base64
import json
import os
import random
import re
import statistics
import sys
import tempfile
import time
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
OUT = ROOT / "data/work/whisper"
MODEL = "@cf/openai/whisper-large-v3-turbo"


def norm(s: str) -> list[str]:
    s = unicodedata.normalize("NFC", s).lower().replace("’", "'").replace("'", "' ")
    return re.findall(r"[\wàèéìòù']+", s)


def wer(ref: str, hyp: str) -> float:
    r, h = norm(ref), norm(hyp)
    d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        prev, d[0] = d[0], i
        for j in range(1, len(h) + 1):
            cur = d[j]
            d[j] = min(d[j] + 1, d[j - 1] + 1, prev + (r[i - 1] != h[j - 1]))
            prev = cur
    return d[len(h)] / max(1, len(r))


def transcribe(audio: bytes) -> str:
    account, token = os.environ["CLOUDFLARE_ACCOUNT_ID"], os.environ["CLOUDFLARE_API_TOKEN"]
    body = json.dumps({"audio": base64.b64encode(audio).decode(), "language": "it"}).encode()
    req = urllib.request.Request(f"https://api.cloudflare.com/client/v4/accounts/{account}/ai/run/{MODEL}", data=body, method="POST",
                                 headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                res = json.loads(r.read())["result"]
            return (res.get("text") or res.get("transcription_info", {}).get("text") or "").strip()
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(3 * (attempt + 1))
                continue
            raise SystemExit(f"Workers AI respondió {e.code}: {e.read()[:300]!r}")
    return ""


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--humanas", type=int, default=0, help="cuántas grabaciones humanas (0 = todas)")
    ap.add_argument("--piper-model", default=str(Path.home() / "Downloads" / "it_IT-serena-high.onnx"))
    a = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    cache_f = OUT / "resultados.json"
    cache = json.loads(cache_f.read_text(encoding="utf8")) if cache_f.exists() else {}
    rng = random.Random(17)

    human = json.loads((ROOT / "web/public/audio/human.json").read_text(encoding="utf8"))
    human = [h for h in human if (ROOT / "web/public/audio/human" / h["file"]).exists()]
    if a.humanas:
        human = rng.sample(human, a.humanas)
    tts = [t for t in json.loads((ROOT / "web/public/audio/index.json").read_text(encoding="utf8")) if t["voice"] == "it_IT-serena-high" and len(t["text"].split()) >= 3]
    tts = rng.sample(tts, 60)
    pairs = [p for p in json.loads((ROOT / "web/src/writing/calque-pairs.json").read_text(encoding="utf8")) if len(p["wrong"].split()) >= 3]
    pairs = rng.sample(pairs, 30)

    jobs = [("humana", h["form"], ROOT / "web/public/audio/human" / h["file"]) for h in human]
    jobs += [("piper", t["text"], ROOT / "web/public/audio/tts" / f"{t['id']}.mp3") for t in tts]
    tmp = Path(tempfile.mkdtemp(prefix="whisper_err_"))
    need_err = [p for p in pairs if f"error:{p['wrong']}" not in cache]
    if need_err:
        from pipeline.tts.piper_lote import lame_to_mp3, make_synthesizer
        synth = make_synthesizer(Path(a.piper_model))
        for k, p in enumerate(need_err):
            wav, mp3 = tmp / f"e{k}.wav", tmp / f"e{k}.mp3"
            synth(p["wrong"], wav)
            lame_to_mp3(wav, mp3)
            jobs.append(("error", p["wrong"], mp3))

    for n, (kind, text, path) in enumerate(jobs, 1):
        key = f"{kind}:{text}"
        if key not in cache:
            cache[key] = transcribe(path.read_bytes())
            if n % 25 == 0:
                cache_f.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf8")
                print(f"  {n}/{len(jobs)}", flush=True)
    cache_f.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf8")

    report = {}
    for kind, refs in (("humana", [h["form"] for h in human]), ("piper", [t["text"] for t in tts])):
        ws = [wer(r, cache[f"{kind}:{r}"]) for r in refs]
        report[kind] = {"n": len(ws), "wer_mediano": round(statistics.median(ws), 3), "pct_wer_menor_20": round(sum(w <= 0.2 for w in ws) / len(ws), 3),
                        "peores": sorted(((round(wer(r, cache[f'{kind}:{r}']), 2), r, cache[f'{kind}:{r}']) for r in refs), reverse=True)[:8]}
    kept = []
    for p in pairs:
        hyp = cache[f"error:{p['wrong']}"]
        bad = [w for w in norm(p["wrong"]) if w not in norm(p["correct"])]
        kept.append({"correcta": p["correct"], "errada": p["wrong"], "transcrito": hyp, "conserva_error": all(w in norm(hyp) for w in bad)})
    report["error"] = {"n": len(kept), "conserva": sum(k["conserva_error"] for k in kept), "detalle": kept}
    ok_es = all(report[k]["wer_mediano"] <= 0.10 and report[k]["pct_wer_menor_20"] >= 0.85 for k in ("humana", "piper"))
    report["decision"] = {"entiende_bien": ok_es, "sirve_para_errores": report["error"]["conserva"] >= 21}
    (OUT / "informe.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf8")
    print(json.dumps({k: {x: y for x, y in v.items() if x not in ("peores", "detalle")} for k, v in report.items()}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
