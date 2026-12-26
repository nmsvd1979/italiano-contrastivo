import re

import pytest
from jsonschema import Draft202012Validator

from pipeline.db import store
from pipeline.exercises.calques import find_calque
from pipeline.exercises.items import build_choice, build_cloze, build_reorder, build_translate, item_id

ITEM = Draft202012Validator({"$ref": "https://italiano-contrastivo/schemas/item.schema.json"}, registry=store._REG)


def sent(i, it, es, kind="direct"):
    return {"id": f"s_{i}", "source": "tatoeba", "source_id": str(i), "license": "CC BY 2.0 FR", "author": "a", "it": it, "es": es,
            "cefr_estimate": "A2", "review_status": "validated", "translation_kind": kind}


TENERE = sent(1, "Vedrai che ho ragione.", "Verás que tengo razón.")
PLACE = sent(2, "Domani vado a Parigi.", "Mañana voy a París.")
PERSONAL = sent(3, "Io cerco Maria.", "Yo busco a María.")
POSS = sent(4, "Mi è piaciuta la tua idea e l'ho adottata.", "Me gustó tu idea y la adopté.")


def calque(code, s):
    c = find_calque(code, s["it"])
    assert c
    return c


def test_choice_valida_y_tiene_una_sola_correcta():
    it = build_choice(TENERE, calque("ERR_TENERE_AVERE", TENERE), seed=1)
    assert not list(ITEM.iter_errors(it))
    assert it["type"] == "choice_l1_distractor" and it["target_error_codes"] == ["ERR_TENERE_AVERE"] and it["sentence_id"] == "s_1"
    good = [o for o in it["options"] if o["correct"]]
    bad = [o for o in it["options"] if not o["correct"]]
    assert [o["text"] for o in good] == ["Vedrai che ho ragione."]
    assert sorted((o["text"], o["error_code"], o["distractor_kind"]) for o in bad) == [("Vedrai che tengo ragione.", "ERR_TENERE_AVERE", "l1_calque"), ("Vedrai que ho ragione.", "ERR_PAROLA_SPAGNOLA", "l1_calque")]   # sin «Vederai»: el futuro se enseña después de esta lección
    assert it["review_status"] == "validated" and it["requires_server"] is False


def test_choice_es_determinista_y_el_orden_depende_de_la_semilla():
    c = calque("ERR_TENERE_AVERE", TENERE)
    assert build_choice(TENERE, c, 1) == build_choice(TENERE, c, 1)
    assert [o["correct"] for o in build_choice(TENERE, c, 0)["options"]] != [o["correct"] for o in build_choice(TENERE, c, 1)["options"]]


def test_cloze_tiene_un_solo_hueco_y_la_pista_no_contiene_la_respuesta():
    assert build_cloze(PLACE, calque("ERR_PREP_PLACE", PLACE)) is None   # «vado ___ Parigi» con la pista «voy a París»: se copia
    for s, code in ((TENERE, "ERR_TENERE_AVERE"), (POSS, "ERR_POSSESSIVE_ARTICLE")):
        it = build_cloze(s, calque(code, s))
        assert not list(ITEM.iter_errors(it))
        assert it["text"].count("___") == 1
        assert it["text"].replace("___", it["answers"][0]) == s["it"]
        for a in it["answers"]:
            assert not re.search(rf"(?<!\w){re.escape(a)}(?!\w)", it["hint_es"], re.I)


def test_cloze_none_si_el_calco_solo_agrega_texto():
    assert build_cloze(PERSONAL, calque("ERR_PERSONAL_A", PERSONAL)) is None


def test_reorder_baraja_distinto_y_con_el_mismo_conjunto():
    it = build_reorder(TENERE, seed=3, code="ERR_TENERE_AVERE")
    assert not list(ITEM.iter_errors(it))
    assert it["answer"] == ["vedrai", "che", "ho", "ragione"] and it["end"] == "."
    assert it["tokens"] != it["answer"] and sorted(it["tokens"]) == sorted(it["answer"])
    assert build_reorder(TENERE, seed=3, code="ERR_TENERE_AVERE") == it


def test_reorder_none_con_menos_de_3_o_mas_de_9_palabras():
    assert build_reorder(sent(5, "Ciao Marco.", "Hola Marco."), 1) is None
    assert build_reorder(sent(6, "Una due tre quattro cinque sei sette otto nove dieci.", "x"), 1) is None


def test_translate_valida_y_acepta_la_oracion_original():
    it = build_translate(PLACE, code="ERR_PREP_PLACE")
    assert not list(ITEM.iter_errors(it))
    assert it["source_es"] == PLACE["es"] and it["accepted_it"] == [PLACE["it"]] and it["requires_server"] is False


def test_item_id_estable():
    assert item_id("choice", "s_1", "ERR_X") == "it_choice_s_1_ERR_X"


def test_vivir_acepta_abitare_y_vivere():
    it = build_translate(sent(5, "Abito a Firenze.", "Vivo en Florencia."), code="ERR_X")
    assert it["accepted_it"] == ["Abito a Firenze.", "Vivo a Firenze."]
    assert not list(ITEM.iter_errors(it))
    # sin «vivir» en el español no se agrega nada (abitare puede ser «habitar»)
    assert build_translate(sent(6, "Abito qui.", "Estoy aquí."), code="ERR_X")["accepted_it"] == ["Abito qui."]


def test_respuestas_extra_revisadas_entran_en_la_clave():
    from pipeline.exercises import items
    extra = items._extra()
    assert extra and all(isinstance(v, list) and v for v in extra.values())
    assert all(k.startswith(("it_cloze_", "it_translate_")) for k in extra)   # solo tipos donde se escribe la respuesta
    s = sent(4485370, "Ho tante idee.", "Tengo muchas ideas.")
    c = find_calque("ERR_VOC_QUANTITA", s["it"])
    if c:
        assert "molte" in build_cloze(s, c)["answers"]


def test_respuestas_extra_apuntan_a_ejercicios_que_existen():
    import json
    from pathlib import Path
    from pipeline.exercises import items
    pack = Path("web/public/content")
    ids = {i["id"] for f in ("items_A1.json", "items_A2.json") for v in json.loads((pack / f).read_text(encoding="utf8")).values() for i in v}
    ids |= {i["id"] for v in json.loads((pack / "reading_items.json").read_text(encoding="utf8")).values() for i in v}
    ids |= {i["id"] for c in json.loads((pack / "capsules.json").read_text(encoding="utf8")) for i in c["retrieval"]}   # los de la regla también usan respuestas extra
    missing = [k for k in items._extra() if k not in ids]
    assert not missing, missing


# --- Fase 1 del plan de mejoras (2026-12-17): que el ejercicio no delate su respuesta ---

from pipeline.exercises.calque_base import Calque  # noqa: E402
from pipeline.exercises.items import attested_orders, widen_cloze  # noqa: E402


def _cloze_at(s, word, code="ERR_X"):
    start = s["it"].index(word)
    return build_cloze(s, Calque(code, start, start + len(word), word, "zzz", "l1_calque"))


def test_cloze_none_si_la_pista_trae_la_palabra_que_hay_que_escribir():
    # cognado idéntico: copiar «clima» de la pista acierta sin saber italiano
    assert _cloze_at(sent(20, "Mi piace il clima brasiliano.", "Me gusta el clima brasileño."), "clima") is None
    assert _cloze_at(sent(21, "Non lo conosco.", "No lo conozco."), "lo") is None
    assert _cloze_at(sent(22, "Lo vedi spesso?", "¿Lo ves seguido?"), "Lo") is None          # sin importar la mayúscula
    # la pista trae otra palabra: el hueco se conserva
    assert _cloze_at(sent(23, "È lo stesso.", "Es igual."), "lo")["answers"] == ["lo"]
    assert _cloze_at(sent(24, "Ho fame.", "Tengo hambre."), "Ho")["answers"] == ["Ho"]


def _cz(sid, text, answer, hint):
    return {"id": f"it_cloze_{sid}_ERR_X", "type": "cloze", "sentence_id": sid, "text": text, "answers": [answer], "hint_es": hint}


def test_huecos_con_el_mismo_marco_y_la_misma_pista_comparten_respuestas():
    a, b = _cz("s_1", "___? C'è nessuno?", "Ciao", "¿Hola? ¿Hay alguien?"), _cz("s_2", "___? C'è nessuno?", "Salve", "¿Hola? ¿Hay alguien?")
    other = _cz("s_3", "___? C'è nessuno?", "Pronto", "¿Aló? ¿Hay alguien?")   # otra pista: no se mezcla
    out = widen_cloze([a, b, other], {})
    assert out[0]["answers"] == ["Ciao", "Salve"] and out[1]["answers"] == ["Salve", "Ciao"] and out[2]["answers"] == ["Pronto"]


def test_hueco_acepta_la_palabra_de_otra_traduccion_de_la_misma_oracion():
    it = _cz("s_1", "Ho ___ idee.", "tante", "Tengo muchas ideas.")
    out = widen_cloze([it], {"s_1": ["Ho molte idee.", "Io ho un sacco di idee."]})   # la segunda no calza en el marco
    assert out[0]["answers"] == ["tante", "molte"]


def test_un_hueco_cuya_respuesta_ampliada_esta_en_la_pista_se_descarta():
    it = _cz("s_1", "Il ___ è bello.", "tempo", "El clima está lindo.")
    assert widen_cloze([it], {"s_1": ["Il clima è bello."]}) == []


def test_reorder_no_delata_el_orden_con_mayuscula_ni_punto():
    it = build_reorder(sent(30, "Domani vado a casa.", "Mañana voy a casa."), seed=3, code="ERR_X")
    assert not list(ITEM.iter_errors(it))
    assert it["answer"] == ["domani", "vado", "a", "casa"] and it["end"] == "."
    assert sorted(it["tokens"]) == sorted(it["answer"]) and it["tokens"] != it["answer"]
    q = build_reorder(sent(31, "Hai visto il mio cane?", "¿Has visto a mi perro?"), seed=3)
    assert q["answer"] == ["hai", "visto", "il", "mio", "cane"] and q["end"] == "?"


def test_reorder_conserva_la_mayuscula_de_un_nombre_propio():
    it = build_reorder(sent(32, "Tom vive a Roma adesso.", "Tom vive en Roma ahora."), seed=1, proper={"Tom", "Roma"})
    assert it["answer"] == ["Tom", "vive", "a", "Roma", "adesso"]


def test_reorder_none_si_son_dos_oraciones():
    assert build_reorder(sent(33, "Sì. Vado a casa ora.", "Sí. Voy a casa ahora."), seed=1) is None


def test_reorder_acepta_otro_orden_atestiguado_en_el_corpus():
    a, b = sent(34, "Ci sono molti fiori nel giardino?", "¿Hay muchas flores en el jardín?"), sent(35, "Nel giardino ci sono molti fiori.", "En el jardín hay muchas flores.")
    orders = attested_orders([a, b], proper=set())
    it = build_reorder(a, seed=1, orders=orders)
    assert it["answer"] == ["ci", "sono", "molti", "fiori", "nel", "giardino"]
    assert it["alt_answers"] == [["nel", "giardino", "ci", "sono", "molti", "fiori"]]
    assert "alt_answers" not in build_reorder(sent(36, "Ho molti amici qui.", "Tengo muchos amigos aquí."), seed=1, orders=orders)


def test_reorder_casos_de_borde_de_mayuscula_y_signo():
    from pipeline.exercises.items import reorder_parts
    assert reorder_parts("La ringrazio molto, signora.", proper={"La", "Lei"}) == (["la", "ringrazio", "molto,", "signora"], ".")   # cortesía: no es nombre propio
    assert reorder_parts("L'86% dice di sì.", proper=set())[0][0] == "l'86%"
    assert reorder_parts("TV e radio sono spente.", proper=set())[0][0] == "TV"                     # sigla
    assert reorder_parts("Come si apre questa porta ?", proper=set()) == (["come", "si", "apre", "questa", "porta"], "?")
    assert reorder_parts('"Mi piace viaggiare." "Anche a me."', proper=set()) is None              # dos oraciones entre comillas


def test_elegir_entre_dos_palabras_pregunta_por_el_significado():
    # «Questo è un gatto.» y «Questo è un cane.» son las dos italiano correcto: la pregunta es cuál dice lo del español, no cuál «es correcta»
    s = sent(40, "Questo è un gatto.", "Esto es un gato.")
    start = s["it"].index("gatto")
    it = build_choice(s, Calque("ERR_VOC_ANIMALI", start, start + 5, "gatto", "cane", "different_word"), seed=0)
    assert it["prompt_es"] == "¿Cuál dice esto en italiano?"
    assert build_choice(TENERE, calque("ERR_TENERE_AVERE", TENERE), seed=1)["prompt_es"] == "¿Cuál es la frase correcta en italiano? Fíjate en el verbo."


def test_el_error_de_imperativo_es_un_calco_y_no_una_forma_inexistente():
    # «Non guardi la TV.» existe (es «no miras» o el mandato de usted) y «Beve il tuo tè.» también («bebe su té»): no se puede decir que la forma no existe
    for code, text in (("ERR_IMPERATIVO_NEG", "Non guardare la TV."), ("ERR_IMPERATIVO_FORMA", "Bevi il tuo tè.")):
        assert find_calque(code, text).kind == "l1_calque"
