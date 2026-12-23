"""A1 está cerrado: las partes de sus 73 unidades (descubre, práctica, escucha, prueba) no deben cambiar al construir A2.
Si esta huella cambia, algo de los filtros o del reparto por nivel alteró A1 sin querer (auditoría 2026-11-25: las pruebas A1 llegaron a traer frases de B1)."""
import hashlib
import json
from pathlib import Path

from pipeline import config
from pipeline.exercises import capsules

HUELLA_A1 = "fa886b64572addf5a635ce2a973c79a4547c5f8c12b09e448aa754f430211be2"   # 2026-12-22: 75 unidades A1. Segunda ronda de la revisión simulada: respuestas aceptadas, español de 9 frases, «le» = a usted y frase s_7766399 reemplazada Antes: 447a1953…


def _huella(course: dict) -> tuple[int, str]:
    rows = [(u["id"], u["codes"][0], u["parts"]) for u in course["units"] if u["level"].startswith("A1")]
    return len(rows), hashlib.sha256(json.dumps(rows, sort_keys=True, ensure_ascii=False).encode()).hexdigest()


def test_el_paquete_publicado_conserva_las_unidades_a1():
    course = json.loads((config.ROOT / "web/public/content/course.json").read_text(encoding="utf8"))
    assert _huella(course) == (75, HUELLA_A1)


def test_reconstruir_el_paquete_no_cambia_las_unidades_a1(tmp_path: Path):
    capsules.build_pack(config.ROOT / "content", tmp_path)
    course = json.loads((tmp_path / "course.json").read_text(encoding="utf8"))
    assert _huella(course) == (75, HUELLA_A1)
