"""Qué lecciones, módulos y pantallas mira cada revisor en una ronda (desde la 8), sin repetir las lecciones de rondas anteriores.
Uso: python3 scripts/loop/sorteo.py NN"""
import json
import random
import sys
from pathlib import Path

course = json.loads((Path(__file__).resolve().parents[2] / "web/public/content/course.json").read_text(encoding="utf8"))
level = {u["id"]: u["level"][:2] for u in course["units"]}
SCREENS = ["repaso", "debiles", "oido", "transformar", "real", "acento", "leer", "fichas", "verbos", "conversar", "hablar", "biblioteca", "escribir", "ajustes", "ubicacion", "hito/A1", "hito/A2", "pareja/m03", "habla/m05", "modulo/a2m04/salida", "modulo/m08/fluidez", "modulo/m06/cierre"]
pool = {lv: [u for m in course["modules"] for u in m["units"] if level[u] == lv and u not in {"u37", "u56", "u58", "u75", "u93"}] for lv in ("A1", "A2")}
mods = [m["id"] for m in course["modules"] if m["id"] != "m01"]
rnd = random.Random(20261223)
for xs in (*pool.values(), mods, SCREENS):
    rnd.shuffle(xs)
k = int(sys.argv[1]) - 8


def take(xs: list, n: int) -> list:
    return [xs[(k * n + i) % len(xs)] for i in range(n)]


print("profesor:", *take(pool["A1"], 5), *take(pool["A2"], 3))
print("principiante, módulo:", *take(mods, 1))
print("diseñador, además de Hoy, Ruta, módulo, ejercicio, error y Progreso:", *take(SCREENS, 6))
