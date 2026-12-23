"""Las tarjetas de vocabulario de A2 (2026-12-22): cantidad, sin repetir A1, y ejemplos con la palabra en su sentido."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
COURSE = json.loads((ROOT / "web/public/content/course.json").read_text(encoding="utf8"))
CARDS = json.loads((ROOT / "web/public/content/word_cards.json").read_text(encoding="utf8"))
SENTENCES = {s["id"]: s["it"] for s in json.loads((ROOT / "web/public/content/sentences.json").read_text(encoding="utf8"))}


def _forms(level: str) -> list[str]:
    return [w["form"].lower() for u in COURSE["units"] if u["level"] == level for w in u.get("words", [])]


def test_a2_ensena_al_menos_450_palabras_que_no_estan_en_a1():
    a2 = _forms("A2")
    assert len(a2) == len(set(a2)) and len(a2) >= 450
    assert not set(a2) & set(_forms("A1"))


def test_cada_leccion_de_a2_trae_a_lo_mas_ocho_palabras_si_no_es_de_vocabulario():
    for u in COURSE["units"]:
        if u["level"] == "A2" and not u["codes"][0].startswith("ERR_VOC_"):
            assert len(u.get("words", [])) <= 8, u["id"]


def test_los_homografos_se_ilustran_con_el_sentido_que_se_ensena():
    ex = lambda f: SENTENCES[CARDS[f]["ex"]].lower()  # noqa: E731
    assert "io gioco" not in ex("gioco")
    assert "ha stretto" not in ex("stretto")
    for form, wrong in (("salutare", "nero"), ("legge", "legge prima"), ("invito", "inviti?")):
        assert "ex" not in CARDS.get(form, {}) or wrong not in ex(form), form
