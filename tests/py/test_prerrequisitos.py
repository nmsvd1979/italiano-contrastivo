"""Ninguna unidad usa una forma que todavía no se enseñó sin decirlo (plan de mejoras, 2.7; diagnóstico D-2).
Los textos de lectura quedan fuera: son entrada, pueden traer formas nuevas y la app avisa de su nivel."""
import json
import re

from pipeline import config
from pipeline.audit_rules import _IMPERFETTO
from pipeline.exercises.course import _IMPF_ARE

COURSE = json.loads((config.ROOT / "web/public/content/course.json").read_text(encoding="utf8"))
_S = json.loads((config.ROOT / "web/public/content/sentences.json").read_text(encoding="utf8"))
BY = {s["id"]: s["it"] for s in (_S if isinstance(_S, list) else _S["sentences"])}
UNITS = {u["id"]: u for u in COURSE["units"]}
ORDER = [u for m in COURSE["modules"] for u in m["units"]]
STARE_GER = re.compile(r"\b(?:sto|stai|sta|stiamo|state|stanno)\s+(?:\w+\s+)?\w+(?:ando|endo)\b", re.I)
STARE_PRESENTE = "sto, stai, sta, stiamo, state, stanno"


def _frases(u: dict) -> list[str]:
    return [BY[i] for i in set(sum(u["parts"].values(), [])) if i in BY]


def test_a1_no_usa_el_imperfetto():
    """El imperfetto se enseña en A2 (unidad de ERR_IMPERFETTO_FORMA)."""
    malas = [(u["id"], t) for u in COURSE["units"] if u["level"].startswith("A1") for t in _frases(u) if _IMPF_ARE.search(t) or _IMPERFETTO.search(t)]
    assert malas == []


def test_quien_practica_stare_gerundio_antes_da_el_presente_de_stare():
    """Si una unidad se basa en «sto mangiando» y va antes de la que conjuga stare, su ficha trae la conjugación."""
    primera_con_stare = next(i for i, uid in enumerate(ORDER) if STARE_PRESENTE in UNITS[uid].get("ficha_es", ""))
    for i, uid in enumerate(ORDER):
        frases = _frases(UNITS[uid])
        if frases and sum(bool(STARE_GER.search(t)) for t in frases) / len(frases) >= 0.5:
            assert i >= primera_con_stare, f"{uid} practica stare + gerundio antes de que alguna ficha dé el presente de stare"


def test_las_formulas_de_usted_en_a1_se_declaran():
    """«Giri a destra», «vada dritto»: el imperativo de Lei es de A2; en A1 solo como frase hecha y dicho así."""
    for u in COURSE["units"]:
        ficha = u.get("ficha_es", "")
        if u["level"].startswith("A1") and re.search(r"\b(giri|vada)\b", ficha):   # «scusi» en los saludos es vocabulario de cortesía, no una instrucción
            assert "usted" in ficha and "A2" in ficha, u["id"]
