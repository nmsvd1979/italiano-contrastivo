"""Fallas de la revisión simulada del 2026-12-22 (docs/revision-simulada-a1-a2-2026-12-22.md) que no deben volver."""
import json
import re

from pipeline import config
from pipeline.exercises.capsules import load_items
from pipeline.exercises.course import _AVERE_PP, before_passato

CONTENT = config.ROOT / "web/public/content"
COURSE = json.loads((CONTENT / "course.json").read_text(encoding="utf8"))
SENTENCES = {s["id"]: s for s in json.loads((CONTENT / "sentences.json").read_text(encoding="utf8"))}
ITEMS = load_items(CONTENT)
CAPSULES = json.loads((CONTENT / "capsules.json").read_text(encoding="utf8"))


def _choices(code):
    return [i for i in ITEMS.get(code, []) if i["type"] == "choice_l1_distractor"]


def test_las_ordenes_dicen_a_quien_se_habla():
    for code, who in (("ERR_IMPERATIVO_VOI", "varios amigos (voi)"), ("ERR_IMPERATIVO_FORMA", "un amigo (tu)"), ("ERR_IMPERATIVO_NEG", "un amigo (tu)")):
        voi = lambda i: any(o["correct"] and re.search(r"\bnon \w+[aei]te\b", o["text"], re.I) for o in i["options"])   # noqa: E731  «Non parlate!», en la lección del «no»
        assert _choices(code) and all(("varios amigos (voi)" if voi(i) else who) in i["prompt_es"] for i in _choices(code)), code


def test_ninguna_opcion_repite_otra_salvo_mayuscula():
    for items in ITEMS.values():
        for i in items:
            if i["type"] == "choice_l1_distractor":
                texts = [o["text"].lower() for o in i["options"]]
                assert len(set(texts)) == len(texts) >= 2, i["id"]


def test_pulsar_siempre_la_misma_posicion_no_aprueba():
    for u in COURSE["units"]:
        if u.get("productive") is not False:
            continue
        test = set(u["parts"]["prueba"])
        where = [[o["correct"] for o in i["options"]].index(True) for i in _choices(u["codes"][0]) if i["sentence_id"] in test]
        assert max(where.count(k) for k in range(3)) < 0.8 * len(where), (u["id"], where)


def test_la_leccion_acepta_lo_mismo_que_la_practica():
    bank = {i["id"]: i for items in ITEMS.values() for i in items if i["type"] == "cloze"}
    for c in CAPSULES:
        assert len(c["retrieval"]) >= 4, c["id"]
        for i in c["retrieval"]:
            if i["type"] == "cloze" and i["id"] in bank:
                assert set(bank[i["id"]]["answers"]) <= set(i["answers"]), i["id"]


def test_el_pasado_no_sale_en_descubre_ni_en_pruebas_antes_de_ensenarse():
    early = before_passato(COURSE["units"], COURSE["modules"])
    assert len(early) > 30
    for u in COURSE["units"]:
        if u["id"] in early:
            for part in ("descubre", "prueba"):
                assert not [SENTENCES[i]["it"] for i in u["parts"][part] if _AVERE_PP.search(SENTENCES[i]["it"])], (u["id"], part)


def test_toda_palabra_de_ayuda_en_una_prueba_trae_su_significado():
    new = json.loads((CONTENT / "new_words.json").read_text(encoding="utf8"))
    for u in COURSE["units"]:
        for i in u["parts"]["prueba"]:
            assert all(gloss for _, gloss in new.get(i, [])), (u["id"], SENTENCES[i]["it"], new[i])
    help_of = {s["it"]: dict(map(tuple, new.get(i, []))) for i, s in SENTENCES.items()}
    assert help_of["Sto solo guardando, grazie."]["sto solo guardando"] == "solo estoy mirando"   # la expresión entera: el orden no sale del español (ronda 22)
    assert any(w in h for h in help_of.values() for w in ("che", "ci", "ne", "dove"))   # también las palabras de función traen ayuda


def test_las_reglas_corregidas_no_vuelven_atras():
    ficha = {u["id"]: u["ficha_es"] for u in COURSE["units"]}
    assert "camminare" in ficha["u08"] and "come me" in ficha["u11"] and "le verdure" in ficha["u22"]
    assert "suele bajar" in ficha["u30"] and "digli" in ficha["u100"] and "il/la più" in ficha["u89"] and "amico → amici" in ficha["u128"]
    assert all("a ellos" in ficha[u] for u in ("u44", "u71", "u85"))
    assert not [u for u, t in ficha.items() if "\\n" in t]


def test_los_textos_corregidos_no_vuelven_atras():
    readings = json.loads((CONTENT / "readings.json").read_text(encoding="utf8"))
    text = {r["id"]: " ".join(s["it"] for s in r["sentences"]) for r in readings}
    everything = " ".join(text.values()) + (CONTENT / "speaking.json").read_text(encoding="utf8")
    for bad in ("sindrome di rientro", "statua David", "spesso locati", "La zia di Lorenzo", "Pietro il", "Le hai scritto o gli", "Quanti gradi ha?", "uno zaino largo", "sederci in quel tavolo"):
        assert bad not in everything, bad
    assert "Questo è più bello, ma quello è più comodo." in text["rd_a2m05_a"]
    gone = {r["id"] for r in json.loads((config.ROOT / "content/audits/2026-12-22-revision-simulada-frases.json").read_text(encoding="utf8"))["rechazadas"]}
    assert len(gone) == 6 and not gone & set(SENTENCES)


def test_los_documentos_explican_sus_palabras():
    readings = json.loads((CONTENT / "readings.json").read_text(encoding="utf8"))
    words = json.loads((CONTENT / "reading_words.json").read_text(encoding="utf8"))
    for rid, w in (("doc_cartelli", "spingere"), ("doc_modulo", "nascita"), ("doc_etichetta", "cotone")):
        assert any(r["id"] == rid for r in readings) and words[w]["g"], rid
