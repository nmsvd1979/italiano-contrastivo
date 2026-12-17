import json
from pathlib import Path

from pipeline.exercises.calques import find_calque
from pipeline.exercises.capsules import load_items
from pipeline.exercises.items import build_choice, extra_wrong_text

PACK = Path(__file__).resolve().parents[2] / "web/public/content"


def test_presente_agrega_otra_persona_distinta_de_la_correcta_y_del_primer_error():
    s = {"id": "s1", "it": "Voi avete sete."}
    c = find_calque("ERR_PRESENT_ESSERE_AVERE", s["it"])
    item = build_choice(s, c, seed=0)
    texts = [o["text"] for o in item["options"]]
    assert len(texts) == 3 and len(set(texts)) == 3 and "Voi avete sete." in texts
    assert sum(o["correct"] for o in item["options"]) == 1


def test_sonidos_conserva_la_mayuscula_inicial_del_tercer_distractor():
    s = {"id": "s2", "it": "Cerco di non pensarci."}
    c = find_calque("ERR_C_G_PALATAL", s["it"])
    extra = extra_wrong_text(s["it"], c)
    assert extra is None or extra[0].isupper()


def test_codigos_sin_generador_de_segundo_error_siguen_con_dos_opciones():
    s = {"id": "s3", "it": "Ho fame."}
    c = find_calque("ERR_TENERE_AVERE", s["it"])
    assert extra_wrong_text(s["it"], c) is None


def test_la_mayoria_de_las_elecciones_del_paquete_tienen_tres_opciones_sin_repetidas_ni_dos_correctas():
    items = [i for v in load_items(PACK).values() for i in v if i.get("type") == "choice_l1_distractor"]
    three = [i for i in items if len(i["options"]) == 3]
    assert len(three) / len(items) > 0.75, "con dos opciones se acierta por azar la mitad de las veces"   # 0,81 el 2026-12-17 (A1 88 %, A2 64 %); las cápsulas de A2 con variante a mano (cambio de tiempo, fechas, «si») solo tienen una errónea posible
    for i in items:
        texts = [o["text"] for o in i["options"]]
        assert len(set(texts)) == len(texts) and sum(o["correct"] for o in i["options"]) == 1, i["id"]


def test_tercera_opcion_con_otro_error_real_cuando_el_codigo_no_tiene_segunda_variante():
    """«Vedo Maria nella piazza»: el calco de la «a» personal da una sola opción falsa; la tercera sale de otro error seguro de la misma frase (la contracción)."""
    from pipeline.exercises.calques import find_calque
    s = {"id": "x1", "it": "Io vedo Maria nella piazza.", "es": "Veo a María en la plaza."}
    item = build_choice(s, find_calque("ERR_PERSONAL_A", s["it"]), seed=0)
    texts = [o["text"] for o in item["options"]]
    assert len(texts) == 3 and len(set(texts)) == 3
    assert "Io vedo Maria in la piazza." in texts
    other = next(o for o in item["options"] if o["text"] == "Io vedo Maria in la piazza.")
    assert other["correct"] is False and other["error_code"] == "ERR_PREP_ARTICLE_CONTRACTION"
    assert sum(o["correct"] for o in item["options"]) == 1


def test_la_tercera_opcion_cruzada_solo_usa_errores_que_son_error_por_su_forma():
    """Nunca una forma que en otra lectura sea italiano válido («Chiude la porta» por «Chiudi la porta»)."""
    from pipeline.exercises.items import CROSS_SAFE, cross_wrong
    from pipeline.exercises.calques import find_calque
    assert "ERR_IMPERATIVO_FORMA" not in CROSS_SAFE and not any(c.startswith(("ERR_PRESENT", "ERR_VOC")) for c in CROSS_SAFE)
    it = "Chiudi la porta prima di andare."
    assert cross_wrong(it, find_calque("ERR_PRIMA_DI", it)) is None


def test_la_tercera_opcion_cruzada_no_toca_el_tramo_del_error_principal():
    from pipeline.exercises.items import cross_wrong
    from pipeline.exercises.calques import find_calque
    it = "Vado nella casa."
    c = find_calque("ERR_PREP_ARTICLE_CONTRACTION", it)
    assert c is not None and cross_wrong(it, c) is None   # el único error de forma posible es el del propio tramo


def test_ultimo_recurso_de_tercera_opcion_una_palabra_escrita_a_la_espanola():
    """Si la frase no admite otro error de forma, la tercera opción cambia una palabrita por su gemela española (non → no, di → de, in → en,
    il → el, che → que): se cuela al escribir y nunca es italiano."""
    from pipeline.exercises.items import spanish_word_wrong
    from pipeline.exercises.calques import find_calque
    it = "Io vedo Maria e non parlo."
    c = find_calque("ERR_PERSONAL_A", it)
    assert spanish_word_wrong(it, c) == {"text": "Io vedo Maria e no parlo.", "correct": False, "error_code": "ERR_PAROLA_SPAGNOLA", "distractor_kind": "l1_calque"}
    assert spanish_word_wrong("Non vedo Maria.", find_calque("ERR_PERSONAL_A", "Non vedo Maria.")) is None      # al inicio «No vedo» se confunde con «No, vedo»
    two = "Vedo Maria che dice che no."
    assert spanish_word_wrong(two, find_calque("ERR_PERSONAL_A", two)) is None                                  # la palabra aparece dos veces: no se toca
    # Segunda tanda: palabritas que sí pueden abrir la frase (io → yo, è → es, e → y, i → los…), con su mayúscula.
    it = "Io vedo Maria."
    assert spanish_word_wrong(it, find_calque("ERR_PERSONAL_A", it))["text"] == "Yo vedo Maria."


def test_tercera_opcion_en_el_mismo_tramo_con_la_preposicion_espanola():
    from pipeline.exercises.calques import find_calque
    s = {"id": "x2", "it": "Vivo a Roma.", "es": "Vivo en Roma."}
    texts = [o["text"] for o in build_choice(s, find_calque("ERR_PREP_PLACE", s["it"]), seed=0)["options"]]
    assert sorted(texts) == ["Vivo a Roma.", "Vivo en Roma.", "Vivo in Roma."]


def test_sonidos_tercera_grafia_imposible_del_mismo_sonido():
    """Cuando no hay otra regla ni otra palabra, el mismo sonido escrito a la española: nunca una palabra real."""
    from pipeline.exercises import phonetics
    for code, it in (("ERR_C_G_PALATAL", "Io abito a Parigi."), ("ERR_SC_PALATAL", "Ha tre scelte."), ("ERR_GN_Z_SPELLING", "Io ho un sogno."), ("ERR_CONSONANTE_DOPPIA", "A me piace correre.")):
        first = phonetics.find_phonetic(code, it)
        second = phonetics.second_wrong(code, it, first[3])
        assert second and second not in (it, it[:first[0]] + first[3] + it[first[1]:]), code
        word = next(w for w, o in zip(second.split(), it.split()) if w != o).strip(".")
        assert not phonetics.is_word(word), word


def test_significado_de_un_falso_amigo_ofrece_la_trampa_y_no_delata_la_respuesta():
    """«¿Qué significa burro?»: una de las falsas es «el burro» (lo que cree el hispanohablante) y ninguna opción trae la aclaración «(no es…)»."""
    from pipeline.exercises.items import build_meaning
    it = build_meaning({"id": "m1", "it": "Il burro è buono."}, "burro", "ERR_VOC_CIBO", "la mantequilla", ("la pasta", "el pan"), seed=0)
    assert {o["text"] for o in it["options"]} == {"la mantequilla", "el burro", "la pasta"}
    assert next(o for o in it["options"] if o["text"] == "el burro")["distractor_kind"] == "l1_calque"
    it = build_meaning({"id": "m2", "it": "Il tavolo è largo."}, "largo", "ERR_VOC_FALSI_CASA", "ancho (no es «largo»: eso es lungo)", ("la sopa (no es «menestra»)", "suave (no es «mórbido»)"), seed=0)
    assert {o["text"] for o in it["options"]} == {"ancho", "largo", "la sopa"}


def test_escucha_de_vocabulario_con_la_misma_palabra_mal_escrita_segun_suena():
    """«Escucha y elige»: además de otra palabra del tema, la misma palabra mal escrita (doble/simple, g/gh) para que haya que oír (3.9)."""
    from pipeline.exercises.calques import Calque
    s = {"id": "v1", "it": "Questo cappello è mio.", "es": "Este sombrero es mío."}
    item = build_choice(s, Calque("ERR_VOC_ABITI", 7, 15, "cappello", "guanto", "different_word", listen=True), seed=0)
    texts = {o["text"] for o in item["options"]}
    assert texts == {"Questo cappello è mio.", "Questo guanto è mio.", "Questo cappelo è mio."}
    assert item["listen"] is True and sum(o["correct"] for o in item["options"]) == 1
