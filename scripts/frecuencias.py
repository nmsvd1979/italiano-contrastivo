"""Lista de las palabras italianas más frecuentes en Tatoeba (formas, en minúscula, de la más a la menos frecuente).

Sirve para que las primeras unidades (sonidos, saludos) no usen palabras raras: «I ratti abbondano nella discarica municipale»
cabía en el límite de 7 palabras de las unidades de sonidos, pero no es para el primer día (revisión 2026-12-21).
Uso: .venv/bin/python scripts/frecuencias.py  → escribe pipeline/vocab/frecuentes_it.json
"""
import collections
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOP = 6000
WORD = re.compile(r"[a-zàèéìíòóùú]+", re.I)

count: collections.Counter = collections.Counter()
with open(ROOT / "data" / "raw" / "ita_sentences_detailed.tsv", encoding="utf8") as f:
    for line in f:
        parts = line.split("\t")
        if len(parts) > 2:
            count.update(w.lower() for w in WORD.findall(parts[2]))
words = [w for w, _ in count.most_common(TOP)]
(ROOT / "pipeline" / "vocab" / "frecuentes_it.json").write_text(json.dumps(words, ensure_ascii=False, indent=0) + "\n", encoding="utf8")
print(len(words), "palabras; las últimas:", words[-5:])
