"""Pares mínimos simple/doble para «Entrena el oído»: mide cada par con cada voz y publica solo los que la voz distingue.

Una voz sintética puede pronunciar «nono» y «nonno» casi igual: entrenar el oído con eso enseñaría a no oír la diferencia. Por cada par y
cada voz se sintetizan las dos palabras y se mide (scripts/medir_serena.py) la duración de la palabra y, en las oclusivas, el silencio de
cierre. Se publica el par con esa voz solo si la doble dura al menos un 15 % más, o si su cierre es al menos 1,5 veces el de la simple.

Entrada: content/pares_minimos.json. Salida: web/public/content/minimal_pairs.json (con los ids de los clips) y data/work/medicion-pares.json.
Después, `python -m pipeline tts` genera los clips (texts_for_pack y second_voice_texts leen minimal_pairs.json).
Uso: .venv/bin/python scripts/pares_minimos.py
"""
import json
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts"))
from medir_serena import measure  # noqa: E402
from pipeline.tts import piper_lote  # noqa: E402
from pipeline.tts.ids import clip_id, clip_id2  # noqa: E402

VOICES = {"serena": (Path.home() / "Downloads" / "it_IT-serena-high.onnx", clip_id), "paola": (Path.home() / "Downloads" / "it_IT-paola-medium.onnx", clip_id2)}
MIN_DUR, MIN_CLOSURE = 1.15, 1.5


def distinguishes(simple: tuple[int, int], double: tuple[int, int], kind: str) -> tuple[bool, float, float | None]:
    (ds, cs), (dd, cd) = simple, double
    dur = dd / ds if ds else 0.0
    closure = cd / cs if kind == "oclusiva" and cs else None
    return dur >= MIN_DUR or (closure is not None and closure >= MIN_CLOSURE), round(dur, 2), (round(closure, 2) if closure else None)


def main() -> None:
    pairs = json.loads((ROOT / "content/pares_minimos.json").read_text(encoding="utf8"))["pairs"]
    rows, out = [], []
    with tempfile.TemporaryDirectory() as d:
        for name, (model, _) in VOICES.items():
            synth = piper_lote.make_synthesizer(model)
            for p in pairs:
                res = {}
                for w in (p["a"], p["b"]):
                    wav = Path(d) / f"{name}-{w}.wav"
                    synth(w, wav)
                    res[w] = measure(wav)
                ok, dur, closure = distinguishes(res[p["a"]], res[p["b"]], p["kind"])
                rows.append({"par": f"{p['a']}/{p['b']}", "voz": name, "tipo": p["kind"], "razon_duracion": dur, "razon_cierre": closure, "ok": ok})
    for p in pairs:
        voices = [r["voz"] for r in rows if r["par"] == f"{p['a']}/{p['b']}" and r["ok"]]
        if not voices:
            continue
        out.append({"id": f"mp_{p['a']}_{p['b']}", "a": p["a"], "b": p["b"], "gloss_a": p["gloss_a"], "gloss_b": p["gloss_b"], "kind": p["kind"],
                    "clips": [{"voice": v, "a": VOICES[v][1](p["a"]), "b": VOICES[v][1](p["b"])} for v in voices]})
    (ROOT / "data/work/medicion-pares.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf8")
    (ROOT / "web/public/content/minimal_pairs.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
    for r in rows:
        print(f"{r['par']:18} {r['voz']:7} {r['tipo']:9} dur×{r['razon_duracion']} cierre×{r['razon_cierre']} {'OK' if r['ok'] else '—'}")
    print(f"\nPublicados {len(out)} de {len(pairs)} pares; clips: {sum(len(p['clips']) for p in out) * 2}.")


if __name__ == "__main__":
    main()
