"""La forma que la lección evalúa en cada frase de la prueba y de la práctica que no tiene ejercicio de completar (de ahí la saca la app).

Sin ella, la prueba no puede saber si lo de la lección está bien y cualquier diferencia cuenta como fallo: «Il bus si ferma di fronte a casa mia»
suspendía por «bus» (docs/loop/ronda-05-profesor.md, I1). Sale del mismo generador que hace los huecos (`find_calque`).
Uso: .venv/bin/python scripts/formas_prueba.py → web/public/content/test_targets.json  {"CÓDIGO|frase": "forma"}"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from pipeline.exercises.calques import find_calque  # noqa: E402

CONTENT = ROOT / "web/public/content"
# El error es una palabra que SOBRA («amo a Natasha»): la forma correcta también está en la frase equivocada, así que no demuestra nada.
NOT_A_FORM = {"ERR_PERSONAL_A"}


def build() -> dict[str, str]:
    course = json.loads((CONTENT / "course.json").read_text(encoding="utf8"))
    sentences = {s["id"]: s["it"] for s in json.loads((CONTENT / "sentences.json").read_text(encoding="utf8"))}
    has_gap = {(code, i.get("sentence_id")) for f in sorted(CONTENT.glob("items_*.json")) for code, items in json.loads(f.read_text(encoding="utf8")).items() for i in items if i["type"] == "cloze"}
    out = {}
    for u in course["units"]:
        code = u["codes"][0]
        for sid in u["parts"].get("prueba", []) + u["parts"].get("practica", []):
            if code in NOT_A_FORM or (code, sid) in has_gap:
                continue
            if c := find_calque(code, sentences[sid]):
                out[f"{code}|{sid}"] = sentences[sid][c.start:c.end]
    return dict(sorted(out.items()))


if __name__ == "__main__":
    data = build()
    (CONTENT / "test_targets.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf8")
    print(f"  formas evaluadas sin hueco: {len(data)}")
