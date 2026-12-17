"""Lecturas fáciles (lf_*): solo palabras que el alumno ya vio (≥ 95 %, medido con scripts/cobertura_lecturas.py), marcadas como escritas por la IA,
con preguntas que tienen una sola respuesta. Si una lectura nueva no llega, esta prueba falla: hay que cambiar el texto, no la regla."""
import glob
import json
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
import cobertura_lecturas as cob  # noqa: E402
from pipeline import nlp  # noqa: E402

MIN_COBERTURA = 0.95
FILES = sorted(glob.glob(str(ROOT / "content" / "readings" / "lf_*.json")))
ALL = [json.loads(Path(f).read_text(encoding="utf8")) for f in FILES]
# Las de libros abiertos (lf_libro_*, plan de mejoras 4.1) son texto real: no se les exige el 95 % (decisión del 2026-12-15, entrada 56).
READINGS = [r for r in ALL if not r["id"].startswith("lf_libro_")]
BOOKS = [r for r in ALL if r["id"].startswith("lf_libro_")]


def test_las_lecturas_de_libros_citan_libro_capitulo_y_licencia_abierta():
    assert len(BOOKS) >= 3
    for r in BOOKS:
        assert not r.get("authored") and r["source"]["book"] and r["source"].get("chapter") and r["source"]["license"].startswith("CC BY"), r["id"]
        assert len(r["questions"]) >= 4 and all(s["es"] for s in r["sentences"]), r["id"]


def test_hay_al_menos_seis_lecturas_faciles_de_a1():
    assert len([r for r in READINGS if r["level"] == "A1" and r["kind"] == "lectura"]) >= 6


@pytest.fixture(scope="module")
def vistas():
    model = nlp.get_nlp()
    return model, cob.seen_by_level(model)


@pytest.mark.parametrize("r", READINGS, ids=[r["id"] for r in READINGS])
def test_cada_lectura_facil_llega_al_95_por_ciento(r, vistas):
    model, seen = vistas
    cov, unknown, n = cob.coverage(model, r, seen[r["level"]])
    assert cov >= MIN_COBERTURA, f"{r['id']}: {100 * cov:.1f} % ({n} palabras); desconocidas: {unknown}"


@pytest.mark.parametrize("r", READINGS, ids=[r["id"] for r in READINGS])
def test_cada_lectura_facil_esta_declarada_y_bien_formada(r):
    assert r["authored"] is True and "sin revisión de un hablante nativo" in r["source"]["license"]
    assert 5 <= len(r["sentences"]) <= 12
    assert len(r["questions"]) >= 4
    for q in r["questions"]:
        assert len(q["options"]) == 3 and len(set(q["options"])) == 3
        assert 0 <= q["answer"] < 3 and 0 <= q.get("evidence", 0) < len(r["sentences"])
