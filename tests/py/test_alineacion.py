"""Los ejercicios de una unidad practican lo que enseña su ficha (plan de mejoras, 2.6; diagnóstico C-1 y C-4)."""
import json
import re

from pipeline import config
from pipeline.exercises.phonetics import RULES as SOUND_CODES

PACK = config.ROOT / "web/public/content"
COURSE = json.loads((PACK / "course.json").read_text(encoding="utf8"))
ITEMS: dict[str, list[dict]] = {}
for _f in sorted(PACK.glob("items_*.json")):
    ITEMS.update(json.loads(_f.read_text(encoding="utf8")))
_WORD = re.compile(r"[\wàèéìòù]+")


def _vocab_choices():
    for u in COURSE["units"]:
        code, words = u["codes"][0], {w["form"].lower() for w in u.get("words", [])}
        if not code.startswith("ERR_VOC_") or not words:
            continue
        for it in ITEMS.get(code, []):
            if it["type"] == "choice_l1_distractor" and not it["id"].startswith("it_meaning"):
                yield u, words, it


def test_las_unidades_de_sonidos_no_se_practican_ordenando_palabras():
    """Ordenar las palabras de «Io abito a Parigi» no prueba cómo se escribe «gi»."""
    for code in SOUND_CODES:
        tipos = {it["type"] for it in ITEMS[code]}
        assert "reorder" not in tipos and {"choice_l1_distractor", "cloze"} <= tipos, code


def test_la_otra_palabra_de_vocabulario_es_una_que_la_unidad_ensena():
    """En «¿cuál oíste?», la palabra falsa sale de la lista de la unidad (antes, 261 de 3.562 usaban una palabra que la ficha no trae)."""
    fuera = total = 0
    for _u, words, it in _vocab_choices():
        good = set(_WORD.findall(next(o["text"] for o in it["options"] if o["correct"]).lower()))
        for o in it["options"]:
            if not o["correct"] and o.get("distractor_kind") == "different_word":   # la palabra mal escrita según suena (3.9) no es «otra palabra»
                total += 1
                fuera += any(w not in words for w in set(_WORD.findall(o["text"].lower())) - good)
    assert total and fuera / total < 0.01, (fuera, total)


def test_ninguna_opcion_de_vocabulario_deja_un_apostrofo_ante_consonante():
    """«Lei parla bene l'francese», «È d'esatto?»: la palabra que reemplaza a otra tras apóstrofo debe empezar por vocal."""
    malas = [o["text"] for _u, _w, it in _vocab_choices() for o in it["options"] if re.search(r"\b(?:l|un|d|quest|quell|dell|all|nell|sull|dall)['’][^aeiouàèéìòùAEIOUhH ]", o["text"])]
    assert malas == []


def test_toda_ficha_de_vocabulario_dice_en_que_se_diferencia_del_espanol():
    """Plan de mejoras 4.7 (diagnóstico E-2): ninguna ficha de vocabulario es solo una lista; todas traen el contraste con el español."""
    rx = re.compile(r"español|no es\b|\bojo\b|\(no\b|cuidado|se parece|parece|distinto|diferente|a diferencia|en cambio", re.I)
    sin = [u["id"] for u in COURSE["units"] if u["codes"][0].startswith("ERR_VOC_") and not rx.search(u.get("ficha_es", ""))]
    assert sin == []
