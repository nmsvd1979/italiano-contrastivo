"""Las fichas de A2 se arman de la explicación del código y de la ficha del programa. Lo que ve el alumno no lleva rótulos internos
ni llama «error típico» a una lista de vocabulario."""
import json

from pipeline import config
from scripts.fichas_a2 import compose_ficha

COURSE = json.loads((config.ROOT / "schemas/data/course.json").read_text(encoding="utf8"))
A2 = [u for u in COURSE["units"] if u["level"] == "A2"]


def test_ninguna_ficha_lleva_rotulos_internos():
    for u in COURSE["units"]:
        for bad in ("Qué practicas aquí", "Situación del módulo", "Válido y no es error", "CILS A2 pide", "que A1 no trae", "se explica como", "no se marca como error"):
            assert bad not in u["ficha_es"], (u["id"], bad)


def test_una_lista_de_vocabulario_no_se_llama_error_tipico():
    e = {"explanation_es": "Explicación."}
    assert "Palabras de la unidad: firma, ricevuta" in compose_ficha(e, {"code": "ERR_VOC_UFFICI", "calco_es": "firma, ricevuta"})
    assert "Error típico: *ho due → ne ho due" in compose_ficha(e, {"code": "ERR_CLITIC_NE", "calco_es": "*ho due → ne ho due"})
    assert "Error típico: *gente simpatici → gente simpatica" in compose_ficha(e, {"code": "ERR_VOC_CARATTERE", "calco_es": "*gente simpatici → gente simpatica"})
    assert compose_ficha(e, {"code": "ERR_PP_VS_IMPERFETTO", "calco_es": "elegir por función"}).split("\n\n")[1].startswith("Clave: ")


def test_las_formas_validas_van_en_su_parrafo():
    f = compose_ficha({"explanation_es": "Explicación."}, {"code": "ERR_X", "calco_es": "*a → b", "formas_validas_es": ["c", "d (coloquial)"]})
    assert f == "Explicación.\n\nError típico: *a → b.\n\nTambién es correcto: c; d (coloquial)."


def test_las_fichas_guardadas_salen_de_sus_fuentes():
    from scripts.fichas_a2 import fichas
    stored = {u["id"]: u["ficha_es"] for u in A2}
    made = fichas()
    assert len(made) >= 30
    for uid, text in made.items():
        assert stored[uid] == text, uid


def test_correcciones_de_contenido_que_no_deben_volver():
    by = {u["id"]: u["ficha_es"] for u in COURSE["units"]}
    assert "*trattare di" not in by["u98"] and "trattare di significa" in by["u98"]          # «trattare di» es italiano correcto
    assert "nessuno studente" in by["u90"]                                                    # la regla de nessun/nessuno completa
    assert "*va a piovere → pioverà (sto per" not in by["u97"] and "sta per piovere" in by["u97"]
    assert "sur de Italia" not in by["u108"]                                                  # afirmación regional sin verificar
    assert "veo Marco" not in by["u10"] and "vedo Marco" in by["u10"]                         # había una palabra en español en el ejemplo italiano
