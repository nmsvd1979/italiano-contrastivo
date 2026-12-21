"""A1 está cerrado: las partes de sus 73 unidades (descubre, práctica, escucha, prueba) no deben cambiar al construir A2.
Si esta huella cambia, algo de los filtros o del reparto por nivel alteró A1 sin querer (auditoría 2026-11-25: las pruebas A1 llegaron a traer frases de B1)."""
import hashlib
import json
from pathlib import Path

from pipeline import config
from pipeline.exercises import capsules

HUELLA_A1 = "a6eb31b73f4e8ceac44e60a031d9cd44070149e67daca12c8d4eb5fe715eb6e9"   # 2026-12-21 (b): 75 unidades, u126 (partitivo) nueva en m09 (plan 2026-12-21, tarea 10). Antes: 14918b3a… 2026-12-21: reabierto a propósito (revisión multiperspectiva, plan 2026-12-21, tarea 5): u18 y u37 (primer módulo) solo usan palabras frecuentes y poca gramática; también salen 6 frases rechazadas. Antes (2026-12-20): 979c3b5f… 2026-12-20: 74 unidades A1, reabierto a propósito (plan 2026-12-20, 7a): u111 (dare, dire, sapere, uscire, bere), u112 (imperativo de voi), u113 (perché, quando, per + infinitivo) y u16 equilibrada por verbo. Antes (2026-12-17, 71 unidades): 83cab13f… Reabierto a propósito (plan de mejoras, 2.7): fuera de A1 dos frases en imperfetto de u01 (portava, abbreviava). Antes: 80d427dd…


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
