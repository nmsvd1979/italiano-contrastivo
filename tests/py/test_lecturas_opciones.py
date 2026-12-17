"""El largo de la opción no delata la respuesta en las preguntas de lectura (plan de mejoras, 2.14)."""
import json
from pathlib import Path

from pipeline import config
from pipeline.exercises.course import load_course
from pipeline.exercises.readings import OPTIONS_OVERLAY, built_only, load_readings

SRC = config.ROOT / "content" / "readings"


def test_las_opciones_reescritas_conservan_la_correcta_y_siguen_siendo_tres_distintas():
    overlay = json.loads((SRC.parent / OPTIONS_OVERLAY).read_text(encoding="utf8"))["opciones"]
    raw = {p.stem: json.loads(p.read_text(encoding="utf8")) for p in sorted(Path(SRC).glob("*.json"))}
    assert sum(len(v) for v in overlay.values()) >= 100
    for rid, questions in overlay.items():
        for qi, options in questions.items():
            q = raw[rid]["questions"][int(qi)]
            assert options[q["answer"]] == q["options"][q["answer"]] and len(set(options)) == len(options) == 3, (rid, qi)


def test_la_correcta_no_es_la_mas_larga_mas_veces_que_por_azar():
    """Antes: 46 % (A1) y 43 % (A2) sin empate; por azar sería un tercio."""
    for level in ("A1", "A2"):
        qs = [q for r in built_only(load_readings(SRC), load_course()) if r["level"] == level for q in r["questions"] if len(q["options"]) == 3]
        longest = sum(1 for q in qs if all(len(o) < len(q["options"][q["answer"]]) for i, o in enumerate(q["options"]) if i != q["answer"]))
        assert 0.22 <= longest / len(qs) <= 0.38, (level, longest / len(qs))
