"""Un caso por tipo de falla de la lectura completa del 2026-12-26 (planes/2026-12-26-contenido-y-rediseno.md, tarea 4)."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def _load(p):
    return json.loads((ROOT / p).read_text(encoding="utf8"))


def test_el_futuro_no_aparece_como_error_antes_de_ensenarse():
    course = _load("schemas/data/course.json")
    order = [i for m in course["modules"] for i in m["units"]]
    codes = {u["id"]: u["codes"][0] for u in course["units"] if u.get("codes")}
    place = {codes[i]: k for k, i in enumerate(order) if i in codes}
    items = [(code, it) for level in ("A1", "A2") for code, its in _load(f"web/public/content/items_{level}.json").items() for it in its]
    bad = [it["id"] for code, it in items if code != "ERR_FUTURO_RADICE" and place.get(code, 999) < place["ERR_FUTURO_RADICE"]
           and any(o.get("error_code") == "ERR_FUTURO_RADICE" for o in it.get("options", []) if isinstance(o, dict))]
    assert bad == []


def test_la_voz_humana_dice_lo_mismo_que_su_fuente():
    """El banco del dictado se había quedado atrás al corregir frases: hay que correr scripts/voz_humana.py."""
    source = {s["id"]: s for f in (ROOT / "content/sentences").glob("*.json") for s in json.loads(f.read_text(encoding="utf8"))}
    bad = [x["id"] for x in _load("web/public/content/listening_human.json") if x["id"] not in source or (source[x["id"]]["it"], source[x["id"]]["es"]) != (x["it"], x["es"])]
    assert bad == []
