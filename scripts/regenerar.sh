#!/bin/sh
# Reconstruye todo el contenido publicado desde la base de autoría, en el orden que pide docs/plan-a2.md:
# export → capsules → readings → respuestas modelo → palabras nuevas por oración → tts (Piper, necesita `lame`) → pares de calcos del detector.
# Uso: sh scripts/regenerar.sh        (desde la raíz del proyecto)
set -e
set -o pipefail   # sin esto, un paso que falla antes de «| tail» pasaba por bueno
cd "$(dirname "$0")/.."
PY=.venv/bin/python
$PY -m pipeline export | tail -1
$PY -m pipeline capsules | tail -1
$PY -m pipeline readings | tail -1
$PY scripts/autorales.py respuestas
$PY scripts/formas_prueba.py
$PY scripts/palabras_nuevas.py | tail -1
$PY scripts/tarjetas_palabras.py | tail -1
$PY scripts/tarjetas_regla.py | tail -1
$PY scripts/primeros_pasos.py
ESPEAK_DATA_PATH="$PWD/$(find .venv -type d -name espeak-ng-data | head -1)" $PY -m pipeline tts | tail -1
$PY -c "
import json
from pathlib import Path
from pipeline.exercises.calque_pairs import build_pairs
out = Path('web/src/writing/calque-pairs.json')
old = out.read_text(encoding='utf8')
fresh = build_pairs(Path('web/public/content/sentences.json'))
if json.loads(old) != fresh:
    out.write_text(json.dumps(fresh, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    print('  pares de calcos: actualizados')
else:
    print('  pares de calcos: sin cambios')
"
