#!/bin/sh
# Corre TODAS las pruebas de Python repartidas en 4 grupos a la vez (las mismas de `npm run test:py`, en menos tiempo).
# Uso: sh scripts/pruebas_py.sh
cd "$(dirname "$0")/.."
OUT=$(mktemp -d)
i=0
for f in tests/py/test_*.py; do echo "$f" >> "$OUT/g$((i % 4))"; i=$((i + 1)); done
T=tests/py/test_calques.py::test_ningun_calco_aparece_en_el_corpus_validado   # la más lenta: una de sus cuatro partes por grupo
for g in 0 1 2 3; do
  others=""; for k in 0 1 2 3; do [ $k = $g ] || others="$others --deselect $T[$k]"; done
  grep -qx tests/py/test_calques.py "$OUT/g$g" && part="" || part="$T[$g]"
  .venv/bin/python -m pytest $(cat "$OUT/g$g") $part $others -q -p no:cacheprovider --durations=4 > "$OUT/r$g" 2>&1 &
done
wait
grep -hE "^(FAILED|ERROR)|passed|failed|s call" "$OUT"/r?
! grep -qE "^(FAILED|ERROR)| failed|no tests ran" "$OUT"/r?
