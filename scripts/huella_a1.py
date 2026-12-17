"""Regenera la huella de A1 de `tests/py/test_a1_congelado.py` cuando A1 se reabre A PROPÓSITO.

Qué congela la huella: de cada unidad A1, su id, su código y sus cuatro partes (descubre, práctica, escucha, prueba), es decir,
qué frases entran y en qué paso. No congela las fichas, el audio ni los ejercicios.

Uso (después de `python -m pipeline export` y `capsules`):
    python scripts/huella_a1.py "razón del cambio"
Sin razón solo muestra la huella actual y no escribe nada.
"""
import datetime
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from tests.py.test_a1_congelado import HUELLA_A1, _huella  # noqa: E402

TEST = ROOT / "tests/py/test_a1_congelado.py"


def main() -> None:
    n, h = _huella(json.loads((ROOT / "web/public/content/course.json").read_text(encoding="utf8")))
    print(f"unidades A1: {n}\nhuella actual:   {h}\nhuella guardada: {HUELLA_A1}")
    if h == HUELLA_A1 or len(sys.argv) < 2:
        return
    reason = sys.argv[1].replace("\n", " ")
    line = f'HUELLA_A1 = "{h}"   # {datetime.date.today()}: {n} unidades A1. {reason} Antes: {HUELLA_A1[:8]}…'
    src = re.sub(r"^HUELLA_A1 = .*$", lambda _: line, TEST.read_text(encoding="utf8"), count=1, flags=re.M)
    src = re.sub(r"== \(\d+, HUELLA_A1\)", f"== ({n}, HUELLA_A1)", src)
    TEST.write_text(src, encoding="utf8")
    print("huella actualizada en", TEST.relative_to(ROOT))


if __name__ == "__main__":
    main()
