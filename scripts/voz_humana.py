"""Voz humana de Tatoeba (usuario NM1, CC BY 4.0) para la app.

1. Junta qué audios hacen falta: los de las frases aprobadas en content/audits/2026-11-25-voz-humana.json (dictado con voz humana) y los de
   cualquier texto que la app ya usa (oraciones, lecturas, preguntas por voz) que coincida con una frase grabada.
2. Baja los que falten a data/raw/tatoeba_audio/mp3/ (una vez; no se versiona) y los recomprime a web/public/audio/human/ (mono, 40 kbps).
3. Escribe web/public/audio/human.json (texto → archivo, con autor y licencia), web/public/audio/ATTRIBUZIONI-voz-humana.md y
   web/public/content/listening_human.json (el banco del dictado por módulo).
Solo se usa audio con licencia declarada en el índice (si el campo está vacío, Tatoeba no permite reutilizarlo).
Uso: python scripts/voz_humana.py [carpeta data/raw]"""
import csv
import glob
import json
import re
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "data" / "raw"
MP3 = RAW / "tatoeba_audio" / "mp3"
PACK = ROOT / "web" / "public" / "content"
AUDIO = ROOT / "web" / "public" / "audio"
OK_LICENSES = {"CC BY 4.0", "CC BY-SA 4.0", "CC0 1.0"}
AUDITS = ["2026-11-25-voz-humana.json", "2026-11-26-voz-humana-a2.json"]   # A1 y A2
MAX_HUMAN_BYTES = 14_000_000   # tope propio de la voz humana (aparte de los clips de Piper): 8 MB de A1 + 6 MB de A2 (plan A2 §5.2)


def key(t: str) -> str:
    return re.sub(r"[^\w]+", " ", t.lower()).strip()


def main() -> None:
    csv.field_size_limit(10**7)
    ita = {}
    with open(RAW / "ita_sentences_detailed.tsv", encoding="utf8") as f:
        for line in f:
            p = line.rstrip("\n").split("\t")
            ita[p[0]] = p[2]
    rec = {}
    with open(RAW / "tatoeba_audio" / "sentences_with_audio.csv", encoding="utf8") as f:
        for r in csv.reader(f, delimiter="\t"):
            if r[0] in ita and len(r) >= 4 and r[3] in OK_LICENSES:
                rec.setdefault(r[0], {"audio": r[1], "user": r[2], "license": r[3], "url": r[4] if len(r) > 4 else ""})
    by_text = {}
    for sid in sorted(rec, key=int):
        by_text.setdefault(key(ita[sid]), sid)

    sentences = [s for f in sorted(glob.glob(str(ROOT / "content" / "sentences" / "*.json"))) for s in json.loads(Path(f).read_text(encoding="utf8"))]
    exported = {s["id"]: s for s in sentences}
    course = json.loads((PACK / "course.json").read_text(encoding="utf8"))
    built = {m["id"] for m in course["modules"]}   # el banco de cada módulo de A2 solo entra cuando el módulo está construido
    audit = [v for f in AUDITS for v in json.loads((ROOT / "content" / "audits" / f).read_text(encoding="utf8"))["veredictos"]]
    bank = []
    for v in audit:
        if v["module"] != "nivel" and v["module"] not in built:
            continue
        s = exported.get(v["id"])
        if v["v"] != "keep" or not s or s["source_id"] not in rec:
            continue
        bank.append({"id": s["id"], "module": v["module"], "it": s["it"], "es": s["es"], "tatoeba": s["source_id"]})

    texts = [s["it"] for s in json.loads((PACK / "sentences.json").read_text(encoding="utf8"))]
    texts += [x["it"] for r in json.loads((PACK / "readings.json").read_text(encoding="utf8")) for x in r["sentences"]]
    sp = json.loads((PACK / "speaking.json").read_text(encoding="utf8"))
    texts += [q["it"] for q in sp.get("interview", {}).get("questions", [])] + [q["it"] for t in sp["tasks"] for q in t["questions"]]
    texts += [b["it"] for b in bank]
    texts += [x["it"] for x in json.loads((PACK / "intonation.json").read_text(encoding="utf8"))]   # «¿Pregunta, afirmación u orden?» (scripts/entonacion.py)
    wanted = {}
    for t in texts:
        sid = by_text.get(key(t))
        if sid:
            wanted[t] = sid

    MP3.mkdir(parents=True, exist_ok=True)
    (AUDIO / "human").mkdir(parents=True, exist_ok=True)
    rows, downloaded = [], 0
    for text, sid in sorted(wanted.items()):
        r = rec[sid]
        src = MP3 / f"{r['audio']}.mp3"
        if not src.exists():
            req = urllib.request.Request(f"https://tatoeba.org/audio/download/{r['audio']}", headers={"User-Agent": "Mozilla/5.0 (compatible; personal-script)"})
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = resp.read()
                if resp.headers.get("Content-Type", "").split(";")[0] != "audio/mpeg":
                    raise SystemExit(f"{sid}: no es mp3 ({resp.headers.get('Content-Type')})")
            src.write_bytes(data)
            downloaded += 1
            time.sleep(0.3)
        dest = AUDIO / "human" / src.name
        if not dest.exists():   # mismo formato que los clips de la app: mono, 24 kHz, 40 kbps (el original es estéreo a 64 kbps)
            subprocess.run(["lame", "--quiet", "--mp3input", "-m", "m", "--resample", "24", "-b", "40", str(src), str(dest)], check=True)
        rows.append({"form": text, "file": src.name, "speaker": r["user"], "license": r["license"], "tatoeba": sid,
                     "attribution_url": r["url"] or f"https://tatoeba.org/en/sentences/show/{sid}"})
    # Voluntarios de Common Voice (CC0), según content/voz_comunitaria.json. No están verificados como nativos: el archivo lleva
    # el prefijo «cv_» y la app lo declara así. Si el mismo texto ya tiene una grabación de Tatoeba, gana Tatoeba.
    have = {r["form"] for r in rows}
    for c in json.loads((ROOT / "content" / "voz_comunitaria.json").read_text(encoding="utf8")):
        if c["form"] in have:
            continue
        name = Path(c["clip"]).name
        dest = AUDIO / "human" / f"cv_{name}"
        shutil.copyfile(RAW / "common_voice_it" / name, dest)   # ya es mono y liviano: sin recomprimir
        rows.append({"form": c["form"], "file": dest.name, "speaker": "voluntario de Common Voice", "license": "CC0 1.0", "tatoeba": None,
                     "attribution_url": "https://commonvoice.mozilla.org/", "common_voice_clip": name})
    keep = {r["file"] for r in rows}
    for f in (AUDIO / "human").glob("*.mp3"):
        if f.name not in keep:
            f.unlink()
    (AUDIO / "human.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
    def link(r: dict) -> str:
        return r["attribution_url"] if r["tatoeba"] is None else f"https://tatoeba.org/en/sentences/show/{r['tatoeba']}"
    lines = [f"- `human/{r['file']}` — «{r['form']}», voz de {r['speaker']} ({r['license']}) — {link(r)}" for r in rows]
    (AUDIO / "ATTRIBUZIONI-voz-humana.md").write_text(
        "# Voz humana\n\nGrabaciones hechas por personas: frases de [Tatoeba](https://tatoeba.org) y clips de [Common Voice](https://commonvoice.mozilla.org/) "
        "(voluntarios; CC0; no verificados como nativos). La app las usa en lugar de la voz sintética cuando el texto coincide.\n\n" + "\n".join(lines) + "\n", encoding="utf8")
    (PACK / "listening_human.json").write_text(json.dumps(bank, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
    size = sum(f.stat().st_size for f in (AUDIO / "human").glob("*.mp3"))
    if size > MAX_HUMAN_BYTES:
        raise SystemExit(f"La voz humana pesa {size / 1e6:.1f} MB, más que el tope de {MAX_HUMAN_BYTES / 1e6:.0f} MB")
    print(f"audios: {len(rows)} (bajados ahora: {downloaded}), {size / 1e6:.1f} MB; banco del dictado: {len(bank)} frases")


if __name__ == "__main__":
    main()
