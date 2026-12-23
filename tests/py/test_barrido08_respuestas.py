"""Barrido de la ronda 8 (primera mitad de los hallazgos): respuestas que faltaban o sobraban, españoles que no decían lo mismo que el italiano,
ayudas con otro sentido y huecos imposibles. Leen el paquete publicado, así que pasan después de `sh scripts/regenerar.sh`."""
import json
import re

import pytest

from pipeline.config import ROOT
from pipeline.exercises.items import _same_tokens
from pipeline.exercises.orders import natural_orders
from pipeline.exercises.vocab import gloss_in, still_wrong

PACK = ROOT / "web" / "public" / "content"


@pytest.fixture(scope="module")
def pack():
    items = {i["id"]: i for f in ("items_A1.json", "items_A2.json") for rows in json.loads((PACK / f).read_text(encoding="utf8")).values() for i in rows}
    return {"items": items, "sentences": {s["id"]: s for s in json.loads((PACK / "sentences.json").read_text(encoding="utf8"))},
            "course": json.loads((PACK / "course.json").read_text(encoding="utf8")), "new_words": json.loads((PACK / "new_words.json").read_text(encoding="utf8"))}


def orders(item: dict) -> set[str]:
    return {" ".join(o) for o in [item["answer"], *item.get("alt_answers", [])]}


def written(sentence: dict) -> set[str]:
    return {sentence["it"], *sentence.get("alt_ia", []), *(a["it"] if isinstance(a, dict) else a for a in sentence.get("alt", []))}


@pytest.mark.parametrize("words, expected", [
    ("domani chiamo Francesca", "chiamo Francesca domani"),
    ("ci metto mezz'ora per andare al lavoro", "per andare al lavoro ci metto mezz'ora"),
    ("qui bisogna togliersi le scarpe", "bisogna togliersi le scarpe qui"),
    ("bussa prima di entrare", "prima di entrare bussa"),
    ("leggerò un libro quando finirò questo lavoro", "quando finirò questo lavoro leggerò un libro"),
    ("come si chiama tua figlia", "tua figlia come si chiama"),
    ("mi piace il pane", "il pane mi piace"),
    ("sei il mio migliore amico", "sei il mio amico migliore"),
])
def test_los_ordenes_naturales_salen_de_reglas(words, expected):
    got = {" ".join(o) for o in natural_orders(words.split())}
    assert expected in got


@pytest.mark.parametrize("words", ["lui si alza prima del solito", "questo è qualcosa di nuovo", "è quasi ogni giorno così", "Tom è il migliore amico di mia figlia"])
def test_los_ordenes_raros_no_se_aceptan(words):
    assert natural_orders(words.split()) == []


def test_la_mayuscula_y_la_coma_no_esconden_otro_orden():
    assert _same_tokens(["A", "Londra", "tutto", "è", "caro"], ["tutto", "è", "caro", "a", "Londra"]) == ["a", "Londra", "tutto", "è", "caro"]
    assert _same_tokens(["oggi", "fa", "molto", "caldo,", "no"], ["fa", "molto", "caldo", "oggi,", "no"]) == ["oggi,", "fa", "molto", "caldo", "no"]
    assert _same_tokens(["oggi", "fa", "caldo"], ["fa", "caldo", "qui"]) is None


def test_la_opcion_falsa_no_es_correcta_en_la_frase():
    assert "de" not in still_wrong(("de", "con"), "de, desde (un lugar)", "ERR_VOC_PREPOSIZIONI")
    assert gloss_in("molto", "Es muy dulce.", "mucho") == "muy"


@pytest.mark.parametrize("item, order", [
    ("it_reorder_s_1701493_ERR_PREP_PLACE", "a Londra tutto è caro"),
    ("it_reorder_s_677396_ERR_POSSESSIVE_ARTICLE", "il suo inglese è molto migliorato"),
    ("it_reorder_s_11030530_ERR_QUANDO_FUTURO", "leggerò un libro quando finirò questo lavoro"),
    ("it_reorder_s_3587976_ERR_IMPERATIVO_LEI", "scriva qui il suo indirizzo"),
    ("it_reorder_s_382408_ERR_VOC_DIREZIONI", "c'è un libro sopra il tavolo"),
    ("it_reorder_s_5836991_ERR_SI_IMPERSONALE", "qui si parla il francese"),
])
def test_ordenar_acepta_el_otro_orden(pack, item, order):
    assert order in orders(pack["items"][item])


@pytest.mark.parametrize("sid, wrong", [
    ("s_1765926", "C'è un McDonald's vicino qui?"), ("s_2160405", "Puoi andare con gli occhi chiusi?"), ("s_1038861", "Vado in vacanze questa settimana."),
    ("s_1339117", "Quel muro è molto freddo."), ("s_1507861", "Vi piace l'inglese, vero?"), ("s_475700", "Non c'è più del sale."),
    ("s_3248954", "Credi in te stessa o nessun'altro lo farà."), ("s_569343", "Domani farà nuvoloso."), ("s_1539492", "Le ho viste giocare a baseball."),
])
def test_ya_no_se_acepta_lo_que_esta_mal(pack, sid, wrong):
    assert wrong not in json.dumps(pack["sentences"][sid], ensure_ascii=False)


@pytest.mark.parametrize("sid, es", [
    ("s_10148782", "Vengo de Madrid."), ("s_4141060", "Yo debería leer el libro."), ("s_1535149", "A veces lo veo en el club."),
    ("s_3498978", "Extraño a mis padres."), ("s_2218526", "Ustedes llegan a tiempo."), ("s_12019645", "La salida es ahora."),
])
def test_el_espanol_lleva_a_la_respuesta(pack, sid, es):
    assert pack["sentences"][sid]["es"] == es


def test_en_todo_el_paquete_no_queda_espanol_de_un_solo_pais(pack):
    bad = re.compile(r"\bech\w+ (?:\w+ )?de menos\b|\b[Éé]st[eao]s?\b|\bÉs[eao]s?\b|\bordenador\b|\bcoche\b|\benfad\w+|\btelediario\b|\bporotos\b|\bfrutilla\b|\bbencina\b", re.I)
    used = {i for u in pack["course"]["units"] for part in u["parts"].values() for i in part}
    assert [pack["sentences"][i]["es"] for i in used if bad.search(pack["sentences"][i]["es"]) and not re.search(r"\best[eéáa]", bad.search(pack["sentences"][i]["es"])[0])] == []


def test_ningun_hueco_pide_una_palabra_imposible(pack):
    listed = json.loads((ROOT / "content/respuestas_extra.json").read_text(encoding="utf8"))
    assert [i for i in listed["_sin_hueco"] if i in pack["items"]] == []
    for item, hint in listed["_pistas"].items():
        if item in pack["items"]:
            assert pack["items"][item]["hint_es"].endswith(hint)


@pytest.mark.parametrize("sid, word, gloss", [("s_365723", "guida", "maneja, conduce"), ("a_63a85c9c", "appena", "apenas"), ("s_378130", "opera", "ópera"), ("s_544917", "dodici", "doce")])
def test_la_ayuda_da_el_sentido_de_la_frase(pack, sid, word, gloss):
    assert [word, gloss] in pack["new_words"][sid]


def test_molto_delante_de_un_adjetivo_es_muy(pack):
    item = pack["items"].get("it_meaning_s_2830235_ERR_VOC_QUANTITA")
    assert item is None or [o["text"] for o in item["options"] if o["correct"]] == ["muy"]


def test_ninguna_opcion_falsa_es_sinonimo_de_la_correcta(pack):
    from pipeline.exercises.vocab import _senses
    clash = [i["id"] for i in pack["items"].values() if i["id"].startswith("it_meaning_") for good in [next(o["text"] for o in i["options"] if o["correct"])]
             if any(_senses(o["text"]) & _senses(good) for o in i["options"] if not o["correct"])]
    assert clash == []
