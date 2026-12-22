"""A1 está cerrado: las partes de sus 73 unidades (descubre, práctica, escucha, prueba) no deben cambiar al construir A2.
Si esta huella cambia, algo de los filtros o del reparto por nivel alteró A1 sin querer (auditoría 2026-11-25: las pruebas A1 llegaron a traer frases de B1)."""
import hashlib
import json
from pathlib import Path

from pipeline import config
from pipeline.exercises import capsules

HUELLA_A1 = "447a19535ae9512e57d766adadc684ff865a2da88198abd2d01ff910eb740a22"   # 2026-12-22: 75 unidades A1. Reabierto a propósito (revisión simulada 2026-12-22): 6 frases poco naturales retiradas (s_1113206, s_5492025, s_13383810, s_5592644, s_4387186, s_663087), una añadida (a_63a85c9c) y una traducción corregida; frases con passato prossimo fuera de las lecciones anteriores a u58, o al final de su práctica. Antes: 666f2f7b…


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
