"""Medida del loop: por cada lección, qué formas pide la prueba que la lección corta no mostró (ni en Ejemplos, ni en los 12 ejercicios, ni en «Palabras»).
Uso: .venv/bin/python scripts/loop/cobertura_prueba.py [archivo course.json]"""
import collections
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT)); sys.path.insert(0, str(ROOT / "scripts"))
from palabras_nuevas import reserve, shown_in_practice  # noqa: E402
from pipeline.exercises.course import _target_form  # noqa: E402

C = ROOT / "web/public/content"
course = json.loads(Path(sys.argv[1] if len(sys.argv) > 1 else C / "course.json").read_text(encoding="utf8"))
S = {s["id"]: s for s in json.loads((C / "sentences.json").read_text(encoding="utf8"))}
total = missing = 0
for u in course["units"]:
    p, code = u["parts"], u["codes"][0]
    shown = p["descubre"] + shown_in_practice(u, reserve(u, S)) + p["escucha"][:3]
    forms = collections.Counter(_target_form(code, S[i]) for i in shown) + collections.Counter(w["form"].lower() for w in u.get("words", []))
    lost = [_target_form(code, S[i]) for i in p["prueba"] if _target_form(code, S[i]) not in forms]
    total += len(p["prueba"]); missing += len(lost)
    if len(lost) > 1:
        print(u["id"], u["title"][:44], "| faltan:", ", ".join(lost), "| mostradas:", len(forms))
print(f"{missing} de {total} frases de prueba piden una forma no mostrada")
