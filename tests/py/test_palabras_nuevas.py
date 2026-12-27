"""La ayuda de vocabulario al escribir: lo enseñado no se ofrece, lo no visto sí (scripts/palabras_nuevas.py)."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
import palabras_nuevas  # noqa: E402


class Tok:
    def __init__(self, text, lemma, pos):
        self.text, self.lemma_, self.pos_, self.is_alpha, self.is_stop = text, lemma, pos, True, False


WORDS = {"gatto": ("gatto", "NOUN"), "struzzo": ("struzzo", "NOUN"), "vola": ("volare", "VERB"), "dorme": ("dormire", "VERB"), "lavoravi": ("lavoravare", "VERB")}


class Nlp:
    def __call__(self, text):
        return [Tok(w, *WORDS[w]) for w in text.lower().replace(".", "").split() if w in WORDS]

    def pipe(self, texts, batch_size=0):
        return [self(t) for t in texts]


def test_solo_se_ofrece_lo_que_la_ruta_no_enseno():
    sentences = [{"id": i, "it": it} for i, it in [("a", "Il gatto dorme."), ("b", "Lo struzzo vola."), ("c", "Il gatto vola."), ("d", "Tu lavoravi."), ("e", "volare dormire")]]
    course = {"modules": [{"units": ["u1", "u2"]}], "units": [
        {"id": "u2", "level": "A1", "parts": {"descubre": [], "practica": [], "escucha": [], "prueba": ["c", "d"]}},
        {"id": "u1", "level": "A1", "words": [{"form": "gatto"}], "parts": {"descubre": ["a"], "practica": ["a"], "escucha": [], "prueba": ["b"]}},
    ]}
    out = palabras_nuevas.build(course, sentences, {"volare": "volar"}, Nlp())
    assert out["b"] == [["struzzo", None], ["vola", "de volare: volar"]]   # nuevas en la prueba de u1: se ofrecen; el verbo, en la forma de la frase, porque aún no se enseñó a conjugar
    assert "a" not in out                                         # gatto está en «Palabras» y dormire se vio en Descubre
    assert "c" not in out                                         # en u2 ya se vieron gatto y volare
    assert "d" not in out                                         # un infinitivo inventado por el lematizador no se muestra


def test_con_los_verbos_ya_ensenados_se_da_el_infinitivo():
    sentences = [{"id": "b", "it": "Lo struzzo vola."}, {"id": "e", "it": "volare"}]
    course = {"modules": [{"units": ["u15"]}], "units": [{"id": "u15", "level": "A1", "parts": {"descubre": [], "practica": [], "escucha": [], "prueba": ["b"]}}]}
    assert ["volare", "volar"] in palabras_nuevas.build(course, sentences, {"volare": "volar"}, Nlp())["b"]


def test_ninguna_frase_de_prueba_trae_una_palabra_sin_explicar():
    out = json.loads((ROOT / "web/public/content/new_words.json").read_text(encoding="utf8"))
    course = json.loads((ROOT / "web/public/content/course.json").read_text(encoding="utf8"))
    test = [i for u in course["units"] if u["level"] in ("A1", "A2") for i in u["parts"]["prueba"]]
    assert [(i, w) for i in test for w, g in out.get(i, []) if g is None] == []


def test_el_archivo_publicado_solo_nombra_oraciones_de_la_ruta():
    content = ROOT / "web/public/content"
    out = json.loads((content / "new_words.json").read_text(encoding="utf8"))
    course = json.loads((content / "course.json").read_text(encoding="utf8"))
    used = {i for u in course["units"] for part in u["parts"].values() for i in part}
    assert out and set(out) <= used
    assert all(1 <= len(v) <= palabras_nuevas.MAX_PER_SENTENCE for v in out.values())


def test_del_verbo_evaluado_se_da_el_infinitivo_y_nunca_la_forma(monkeypatch):
    from pipeline.exercises import calques
    monkeypatch.setattr(calques, "find_calque", lambda code, it: type("Hit", (), {"start": it.index("vola"), "end": it.index("vola") + 4})())
    sentences = [{"id": "b", "it": "Lo struzzo vola."}, {"id": "e", "it": "volare"}]
    def help_in(code):
        course = {"modules": [{"units": ["u15"]}], "units": [{"id": "u15", "level": "A1", "codes": [code], "parts": {"descubre": [], "practica": [], "escucha": [], "prueba": ["b"]}}]}
        return [w for w, _ in palabras_nuevas.build(course, sentences, {"volare": "volar"}, Nlp())["b"]]
    assert "volare" in help_in("ERR_PRESENT_ERE_IRE") and "vola" not in help_in("ERR_PRESENT_ERE_IRE")
    assert "volare" not in help_in("ERR_SAPERE_CONOSCERE")   # ahí se pregunta qué verbo va


def test_a1_no_pide_ninguna_palabra_sin_ensenarla_ni_explicarla(tmp_path, monkeypatch):
    """Recorre las lecciones en orden, como quien empieza de cero: el script corta si una frase que se pide escribir trae algo no visto y sin ayuda."""
    monkeypatch.setattr(palabras_nuevas, "OUT", tmp_path / "new_words.json")
    monkeypatch.setattr(sys, "argv", ["palabras_nuevas.py"])
    palabras_nuevas.main()
