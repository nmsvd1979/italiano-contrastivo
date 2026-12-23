"""Reparto de las frases de una lección (ronda 2 del loop): la prueba no repite lo ya visto y los ejemplos no enseñan cuatro veces lo mismo."""
import json
from pathlib import Path

from pipeline.exercises.course import same_sentence, _target_form, spread_forms

ROOT = Path(__file__).resolve().parents[2]
CONTENT = ROOT / "web/public/content"
COURSE = json.loads((CONTENT / "course.json").read_text(encoding="utf8"))
S = {s["id"]: s for s in json.loads((CONTENT / "sentences.json").read_text(encoding="utf8"))}
CAPS = {c["target_error_codes"][0]: c for c in json.loads((CONTENT / "capsules.json").read_text(encoding="utf8"))}


def test_la_prueba_no_repite_frases_de_ejemplos_practica_ni_regla():
    bad = []
    for u in COURSE["units"]:
        tested = {same_sentence(S[i]["it"]) for i in u["parts"]["prueba"]}
        seen = {same_sentence(S[i]["it"]) for p in ("descubre", "escucha") for i in u["parts"][p]} | {same_sentence(S[i]["it"]) for i in u["parts"]["practica"][:20]}
        rule = {same_sentence(S[x["sentence_id"]]["it"]) for x in CAPS[u["codes"][0]]["retrieval"] if x.get("sentence_id") in S}
        bad += [(u["id"], t) for t in tested & (seen | rule)]
    assert bad == []


def test_los_ejemplos_varian_cuando_la_leccion_ensena_varias_formas():
    by_id = {u["id"]: u for u in COURSE["units"]}
    for uid in ("u56", "u58", "u75", "u93"):
        u = by_id[uid]
        assert len({_target_form(u["codes"][0], S[i]) for i in u["parts"]["descubre"]}) >= 3, uid


def test_spread_forms_no_pierde_frases_y_alterna():
    items = [{"it": x} for x in ("Mi lavo.", "Mi vesto.", "Ti alzi.", "Si lava.")]
    out = spread_forms(items, "ERR_RIFLESSIVO_PRONOME")
    assert sorted(x["it"] for x in out) == sorted(x["it"] for x in items)
    assert out[0]["it"].split()[0] != out[1]["it"].split()[0]
