#!/bin/sh
# Corre TODAS las pruebas de Python repartidas en 4 grupos a la vez (las mismas de `npm run test:py`, en menos tiempo).
# Uso: sh scripts/pruebas_py.sh
cd "$(dirname "$0")/.."
OUT=$(mktemp -d)
i=0
for f in tests/py/test_*.py; do echo "$f" >> "$OUT/g$((i % 4))"; i=$((i + 1)); done
for g in 0 1 2 3; do .venv/bin/python -m pytest $(cat "$OUT/g$g") -q -p no:cacheprovider --durations=4 > "$OUT/r$g" 2>&1 & done
wait
grep -hE "^(FAILED|ERROR)|passed|failed|s call" "$OUT"/r?
! grep -qE "^(FAILED|ERROR)| failed|no tests ran" "$OUT"/r?
