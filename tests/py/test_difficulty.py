"""La carga gramatical ordena las frases por lo que hay que saber para entenderlas, no por su largo (plan de mejoras, 2.11)."""
import json

from pipeline import config
from pipeline.exercises.difficulty import grammar_load


def test_una_frase_simple_en_presente_no_carga():
    assert grammar_load("La mia amica italiana studia medicina.") == 0
    assert grammar_load("Dove abiti?") == 0          # la interrogativa inicial no es una subordinada
    assert grammar_load("Quando parti?") == 0


def test_lo_que_complica_suma():
    assert grammar_load("Non ho fame.") == 1                                   # negación
    assert grammar_load("Ho mangiato una mela.") == 2                          # pasado compuesto
    assert grammar_load("Vado a casa perché sono stanco.") == 2                # subordinada
    assert grammar_load("Devo andare al mercato.") == 2                        # modal + preposición articulada
    assert grammar_load("Quando lo vedo, penso a mio nonno.") == 1             # la coma; «quando» abre la frase
    assert grammar_load("Non mi ha detto che partiva.") > grammar_load("Non ho fame.")


def test_una_corta_con_gramatica_va_despues_de_una_larga_simple():
    assert grammar_load("Non mi piace.") > grammar_load("La mia amica italiana studia medicina a Roma.")


def test_el_orden_de_la_practica_no_es_el_del_largo():
    """En cada nivel, la posición en la práctica deja de seguir al largo de la frase (antes: correlación media 0,92 y 0,89)."""
    course = json.loads((config.ROOT / "web/public/content/course.json").read_text(encoding="utf8"))
    sents = json.loads((config.ROOT / "web/public/content/sentences.json").read_text(encoding="utf8"))
    by = {s["id"]: s for s in (sents if isinstance(sents, list) else sents["sentences"])}

    def pearson(xs, ys):
        mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
        sx, sy = sum((x - mx) ** 2 for x in xs) ** .5, sum((y - my) ** 2 for y in ys) ** .5
        return 0 if not sx or not sy else sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / (sx * sy)

    for level in ("A1", "A2"):
        cs = []
        for u in course["units"]:
            if u["level"].startswith(level) and u.get("status") == "active":
                ids = [i for i in u["parts"]["practica"] if i in by]
                cs.append(pearson(list(range(len(ids))), [len(by[i]["it"]) for i in ids]))
        assert sum(cs) / len(cs) < 0.75, (level, sum(cs) / len(cs))
