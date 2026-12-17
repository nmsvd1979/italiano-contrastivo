"""Vocabulario frecuente que la app no enseña, validado con KELLY (plan de mejoras 4.6; diagnóstico D-12).

KELLY (Universidad de Leeds, CC BY-NC-SA 2.0, uso no comercial) da lemas italianos con nivel CEFR. Se lematiza todo el italiano que el alumno
ve en la ruta (frases de las unidades y textos de los módulos) con el mismo spaCy del pipeline y se listan los lemas A1 y A2 de KELLY que
no aparecen ni una vez. Así se reemplaza la cifra anterior, que contaba formas de subtítulos sin lematizar y no se podía reproducir.

Uso: python scripts/medir_vocab_kelly.py RUTA/kelly.csv   (el .xls de biblioteca/05-…/frecuencia convertido a CSV: Lemma, Pos, Points)
Escribe docs/vocabulario-kelly-2026-12-17.md.
"""
import csv
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from pipeline.nlp import get_nlp  # noqa: E402

SKIP_POS = {"det", "pron", "prep", "conj", "art", "num", "interj"}   # palabras gramaticales: se ven con certeza en cualquier frase


def main() -> None:
    kelly = defaultdict(set)
    for row in csv.DictReader(open(sys.argv[1], encoding="utf8")):
        lvl, pos = row["Points"].strip(), row["Pos"].strip().lower()
        if lvl in ("A1", "A2") and pos not in SKIP_POS:
            for lemma in re.split(r"\s*,\s*", row["Lemma"].strip().lower()):
                if re.fullmatch(r"[a-zàèéìòù']+", lemma):
                    kelly[lvl].add((lemma, pos))
    pack = ROOT / "web/public/content"
    course = json.loads((pack / "course.json").read_text(encoding="utf8"))
    sents = {s["id"]: s["it"] for s in json.loads((pack / "sentences.json").read_text(encoding="utf8"))}
    texts = [sents[i] for u in course["units"] for ids in u["parts"].values() for i in ids if i in sents]
    readings = {r["id"]: r for r in json.loads((pack / "readings.json").read_text(encoding="utf8"))}
    rids = {m["entry_reading"] for m in course["modules"]} | {x for m in course["modules"] for x in m.get("extra_readings", [])}
    texts += [s["it"] for rid in rids if rid in readings for s in readings[rid]["sentences"]]
    nlp = get_nlp()
    seen = set()
    for doc in nlp.pipe(texts, batch_size=256):
        for t in doc:
            seen.add(t.lemma_.lower())
            seen.add(t.lower_)
    lines = ["# Vocabulario frecuente que la app no enseña, según KELLY (2026-12-17)", "",
             "Medido con `scripts/medir_vocab_kelly.py` (plan de mejoras 4.6). KELLY: Universidad de Leeds, CC BY-NC-SA 2.0, uso no comercial.",
             f"Italiano mirado: {len(texts)} frases y líneas de la ruta (unidades y textos de los módulos), lematizadas con spaCy.",
             "Sin palabras gramaticales (artículos, pronombres, preposiciones, conjunciones, números). spaCy lematiza mal algunas formas verbales,",
             "así que la lista puede traer algún falso «ausente»: es una lista para revisar, no un veredicto.", ""]
    for lvl in ("A1", "A2"):
        missing = sorted(l for l, _ in kelly[lvl] if l not in seen)
        lines += [f"## {lvl}: {len(missing)} de {len(kelly[lvl])} lemas no aparecen", "", ", ".join(missing) if missing else "(ninguno)", ""]
    out = ROOT / "docs/vocabulario-kelly-2026-12-17.md"
    out.write_text("\n".join(lines), encoding="utf8")
    print("\n".join(lines[:2] + [l for l in lines if l.startswith("## ")]))


if __name__ == "__main__":
    main()
