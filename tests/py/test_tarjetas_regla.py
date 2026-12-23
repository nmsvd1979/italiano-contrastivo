"""Tarjetas de la regla (scripts/tarjetas_regla.py): todas las lecciones de la ruta tienen una, bien formada y sin adelantar la prueba."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
import tarjetas_regla  # noqa: E402

CONTENT = ROOT / "web/public/content"
COURSE = json.loads((CONTENT / "course.json").read_text(encoding="utf8"))
UNITS = {u["id"]: u for u in COURSE["units"]}
CARDS = json.loads((CONTENT / "lesson_cards.json").read_text(encoding="utf8"))


def test_cada_leccion_de_la_ruta_tiene_su_tarjeta():
    assert {i for m in COURSE["modules"] for i in m["units"]} <= set(CARDS)


def test_las_tarjetas_publicadas_son_las_de_la_fuente_y_estan_bien_formadas():
    assert CARDS == tarjetas_regla.load_cards()
    assert [p for uid, c in CARDS.items() for p in tarjetas_regla.problems(uid, c, UNITS[uid])] == []


def test_ninguna_tarjeta_adelanta_una_frase_de_la_prueba():
    norm = lambda t: " ".join(re.findall(r"\w+", t.lower()))
    it = {s["id"]: norm(s["it"]) for s in json.loads((CONTENT / "sentences.json").read_text(encoding="utf8"))}
    bad = []
    for uid, c in CARDS.items():
        shown = {norm(x) for r in c["rows"] for x in r} | ({norm(c["trap"]["right"])} if c["trap"] else set()) | ({norm(c["model"]["it"])} if c["model"] else set())
        bad += [(uid, it[i]) for i in UNITS[uid]["parts"]["prueba"] if it[i] in shown]
    assert bad == []
