"""Tabla futuro → congiuntivo presente (misma persona) para el detector ERR_QUANDO_FUTURO («quando sarò grande», no «quando sia grande»).

Sale de Morph-it! (CC BY-SA 2.0, https://docs.sslmit.unibo.it/doku.php?id=resources:morph-it, igual que scripts/verbos.py) y se limita
a las formas de futuro que aparecen en la base de autoría, para que el archivo sea chico y viaje con el repositorio (las pruebas de la
publicación no tienen data/raw). Se descarta el congiuntivo que coincide con alguna forma del indicativo presente del mismo verbo
(«arrivi», «torni»): «quando arrivi» es italiano correcto, así que no puede mostrarse como error.
Salida: pipeline/vocab/futuro_congiuntivo.json. Uso: .venv/bin/python scripts/futuro_tabla.py
"""
import json
import re
import sqlite3
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LEXICON = ROOT / "data/raw/morph-it/current_version/morph-it_048.txt"
OUT = ROOT / "pipeline/vocab/futuro_congiuntivo.json"


def main() -> None:
    fut, sub, ind = {}, defaultdict(dict), defaultdict(set)
    with open(LEXICON, encoding="latin-1") as f:
        for line in f:
            p = line.rstrip("\n").split("\t")
            if len(p) != 3 or not p[2].startswith("VER:"):
                continue
            form, lemma, tag = p[0].lower(), p[1], p[2][4:]
            parts = tag.split("+")
            if parts[:2] == ["ind", "fut"] and len(parts) == 4:
                fut[form] = (lemma, parts[2], parts[3])
            elif parts[:2] == ["sub", "pres"] and len(parts) == 4:
                sub[lemma][(parts[2], parts[3])] = form
            elif parts[:2] == ["ind", "pres"]:
                ind[lemma].add(form)
    auth = sqlite3.connect(f"file:{ROOT / 'data/work/authoring.db'}?mode=ro", uri=True)
    seen = set()
    for (body,) in auth.execute("SELECT body FROM sentences"):
        seen |= {w.lower() for w in re.findall(r"\w+", json.loads(body)["it"])}
    table = {}
    for form, (lemma, person, number) in fut.items():
        c = sub[lemma].get((person, number))
        if form in seen and c and c not in ind[lemma]:
            table[form] = c
    OUT.write_text(json.dumps(dict(sorted(table.items())), ensure_ascii=False, indent=0) + "\n", encoding="utf8")
    print(f"{len(table)} formas de futuro → {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
