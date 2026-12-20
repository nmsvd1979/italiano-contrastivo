"""«¿Pregunta, afirmación u orden?» (requisito p02 de A1): el banco usa solo voz humana medida y está en un paso obligatorio de la ruta."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BANK = json.loads((ROOT / "content" / "entonacion.json").read_text(encoding="utf8"))
PACK = json.loads((ROOT / "web" / "public" / "content" / "intonation.json").read_text(encoding="utf8"))
HUMAN = {r["form"] for r in json.loads((ROOT / "web" / "public" / "audio" / "human.json").read_text(encoding="utf8")) if r["tatoeba"]}


def test_cada_tipo_tiene_frases_suficientes_para_una_tanda():
    by = {t: [b for b in BANK if b["type"] == t] for t in ("pregunta", "afirmacion", "orden")}
    assert len(by["pregunta"]) >= 12 and len(by["afirmacion"]) >= 12 and len(by["orden"]) >= 8, {t: len(v) for t, v in by.items()}


def test_la_medicion_respalda_lo_que_se_pide_oir():
    """Una pregunta solo entra si el tono sube al final; una afirmación u orden, si no sube (scripts/entonacion.py)."""
    for b in BANK:
        assert (b["slope_st"] >= 2.0) if b["type"] == "pregunta" else (b["slope_st"] <= 0.5), b


def test_la_puntuacion_coincide_con_el_tipo():
    for b in BANK:
        if b["type"] == "pregunta":
            assert b["it"].endswith("?"), b
        if b["type"] == "afirmacion":
            assert b["it"].endswith("."), b


def test_todas_suenan_con_la_grabacion_de_tatoeba():
    assert [p["it"] for p in PACK] == [b["it"] for b in BANK]
    assert all(p["it"] in HUMAN for p in PACK), [p["it"] for p in PACK if p["it"] not in HUMAN]


def test_esta_en_textos_reales_de_un_modulo_de_a1():
    course = json.loads((ROOT / "web" / "public" / "content" / "course.json").read_text(encoding="utf8"))
    assert [m["id"] for m in course["modules"] if "en_" + m["id"] in m.get("extra_readings", [])] == ["m06"]
