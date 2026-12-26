"""Tabla por requisito de CILS y PLIDA: dónde se enseña, cuánto se practica y cuánto se pregunta. Sale del contenido publicado.

«Cubierto» solo decía que había material; aquí se cuenta si la prueba lo pregunta (revisión del 2026-12-26).
Uso: .venv/bin/python scripts/tabla_materiales.py > docs/materiales-a1-a2.md"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT / "web/public/content"
load = lambda p: json.loads(p.read_text(encoding="utf8"))   # noqa: E731
course, sentences = load(PACK / "course.json"), {s["id"]: s["it"] for s in load(PACK / "sentences.json")}
readings, speaking = {r["id"]: r for r in load(PACK / "readings.json")}, load(PACK / "speaking.json")
units = {u["id"]: u for u in course["units"]}
order = {x: f"{k}" for k, x in enumerate((x for m in course["modules"] for x in m["units"]), 1)}
STATUS = {"covered": "cubierto", "deferred": "diferido", "prior": "ya en A1"}
SPOKEN = {r["id"]: r["title"] for r in speaking["roleplays"]} | {t["id"]: t["title"] for t in speaking["tasks"]}


def count(ids: list[str], rx) -> int:
    return sum(bool(rx.search(sentences.get(i, ""))) for i in ids)


def main() -> None:
    print("# Materiales de A1 y A2: dónde se enseña, se practica y se pregunta cada requisito\n")
    print("Generada por `scripts/tabla_materiales.py` desde el contenido publicado. «Con la forma»: frases de esas lecciones donde aparece justo lo que pide el requisito. "
          "Lo revisaron IA, no un hablante nativo.\n")
    weak = []
    for name in ("a1", "a2"):
        reqs = load(ROOT / f"schemas/data/syllabus-{name}.json")["requisitos"]
        print(f"## {name.upper()} · {len(reqs)} requisitos\n\n| Req. | Qué pide | Estado | Dónde se enseña | Practica | Pregunta |\n|---|---|---|---|---|---|")
        for r in reqs:
            refs = r.get("refs", {})
            own = [units[u] for u in refs.get("units", []) if u in units]
            where = [f"lección {order.get(u['id'], '?')} ({u['title']})" for u in own]
            where += [f"texto «{readings[x]['title']}»" for x in refs.get("readings", []) if x in readings]
            where += [f"hablar «{SPOKEN[x]}»" for k in ("roleplays", "tasks") for x in refs.get(k, []) if x in SPOKEN]
            practice = [i for u in own for i in u["parts"]["practica"]]
            test = [i for u in own for i in u["parts"]["prueba"]]
            p, q = str(len(practice)) if own else "—", str(len(test)) if own else "—"
            ev = r.get("evidence", {})
            if own and ev.get("regex") and ev.get("in") == "sentences":
                rx = re.compile(ev["regex"], re.I)
                hits = count(practice, rx), count(test, rx)
                p, q = f"{p} ({hits[0]} con la forma)", f"{q} ({hits[1]} con la forma)"
                if r["status"] == "covered" and hits[1] == 0:
                    weak.append(f"- {name.upper()} {r['id']} · {r['text_es']}")
            print(f"| {r['id']} | {r['text_es'].replace('|', '/')} | {STATUS.get(r['status'], r['status'])} | {'; '.join(where) or r.get('how_es', '—').replace('|', '/')[:160]} | {p} | {q} |")
        print()
    print("## Cubiertos cuya prueba de lección no trae la forma\n\n" + ("\n".join(weak) or "Ninguno."))
    print("\n## Fuentes que no se leyeron o se leyeron en parte\n\n- *Nuovissimo Progetto italiano 1*: solo el prefacio y las unidades 0–2.\n- *Al dente 1* y *2*: no leídos; no se halló un índice público.\n"
          "- *Profilo della lingua italiana*: solo lo que citan otras fuentes.\n- Ejercicios H5P y Quizlet e imágenes de los libros abiertos: no se copiaron ni se revisaron uno por uno.")


if __name__ == "__main__":
    main()
