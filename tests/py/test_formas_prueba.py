"""Cada frase de prueba sabe qué forma evalúa: por su ejercicio de completar o por test_targets.json (docs/loop/ronda-05-profesor.md, I1)."""
import json
from pathlib import Path

from scripts import formas_prueba as fp

CONTENT = Path(__file__).resolve().parents[2] / "web/public/content"


def test_esta_al_dia_y_la_forma_esta_en_la_frase():
    data = json.loads((CONTENT / "test_targets.json").read_text(encoding="utf8"))
    assert data == fp.build()
    sentences = {s["id"]: s["it"] for s in json.loads((CONTENT / "sentences.json").read_text(encoding="utf8"))}
    assert all(form in sentences[key.split("|")[1]] for key, form in data.items())


def test_ninguna_frase_de_prueba_se_queda_sin_forma():
    data = json.loads((CONTENT / "test_targets.json").read_text(encoding="utf8"))
    gaps = {(c, i.get("sentence_id")) for f in CONTENT.glob("items_*.json") for c, items in json.loads(f.read_text(encoding="utf8")).items() for i in items if i["type"] == "cloze"}
    for u in json.loads((CONTENT / "course.json").read_text(encoding="utf8"))["units"]:
        code = u["codes"][0]
        if code in fp.NOT_A_FORM:
            continue
        assert [s for s in u["parts"].get("prueba", []) if (code, s) not in gaps and f"{code}|{s}" not in data] == [], u["id"]
