"""Mide en el contenido exportado lo que delata la respuesta de un ejercicio (línea base del plan de mejoras, 2026-12-17).

Uso:  python scripts/medir_ejercicios.py [--json] [carpeta de contenido]
Lee `web/public/content/items_*.json` y `readings.json`; no cambia nada. Sirve para comparar antes y después de cada arreglo.
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORD = re.compile(r"[\wàèéìíòóùú']+", re.UNICODE)


def _pct(n: int, total: int) -> float:
    return round(100 * n / total, 1) if total else 0.0


def _words(text: str) -> list[str]:
    return [w.lower() for w in WORD.findall(text)]


def solvable_by_shape(tokens: list[str]) -> bool:
    """Ordenar se resuelve a medias sin saber italiano si una sola ficha empieza con mayúscula y una sola termina en signo de cierre."""
    caps = sum(1 for t in tokens if t[:1].isupper())
    ends = sum(1 for t in tokens if t[-1:] in ".?!")
    return caps == 1 and ends == 1


def hint_gives_answer(item: dict) -> bool:
    """La pista en español contiene, como palabra suelta, la misma palabra que hay que escribir."""
    hint = set(_words(item.get("hint_es", "")))
    return any(all(w in hint for w in _words(a)) and _words(a) for a in item["answers"])


def measure_items(items: list[dict]) -> dict:
    choice = [i for i in items if i["type"] == "choice_l1_distractor"]
    cloze = [i for i in items if i["type"] == "cloze"]
    reorder = [i for i in items if i["type"] == "reorder"]
    kinds = Counter(o.get("distractor_kind", "sin_tipo") for i in choice for o in i["options"] if not o["correct"])
    wrong = sum(kinds.values())
    return {
        "ejercicios": len(items),
        "elegir": len(choice),
        "elegir_con_2_opciones_pct": _pct(sum(1 for i in choice if len(i["options"]) == 2), len(choice)),
        "opciones_falsas_por_tipo_pct": {k: _pct(v, wrong) for k, v in sorted(kinds.items())},
        "huecos": len(cloze),
        "huecos_una_sola_respuesta_pct": _pct(sum(1 for i in cloze if len(i["answers"]) == 1), len(cloze)),
        "huecos_pista_con_la_respuesta": sum(1 for i in cloze if hint_gives_answer(i)),
        "huecos_pista_con_la_respuesta_pct": _pct(sum(1 for i in cloze if hint_gives_answer(i)), len(cloze)),
        "ordenar": len(reorder),
        "ordenar_resuelto_por_forma_pct": _pct(sum(1 for i in reorder if solvable_by_shape(i["tokens"])), len(reorder)),
    }


def measure_readings(readings: list[dict]) -> dict:
    out = {}
    for level in sorted({r["level"] for r in readings}):
        qs = [q for r in readings if r["level"] == level for q in r.get("questions", [])]
        pos = Counter(q["answer"] for q in qs)
        longest = 0
        for q in qs:
            lens = [len(o) for o in q["options"]]
            if lens[q["answer"]] == max(lens) and lens.count(max(lens)) == 1:
                longest += 1
        out[level] = {"preguntas": len(qs), "correcta_es_la_mas_larga_pct": _pct(longest, len(qs)),
                      "posicion_de_la_correcta_pct": [_pct(pos.get(k, 0), len(qs)) for k in range(max(pos, default=0) + 1)]}
    return out


def measure(content_dir: Path) -> dict:
    out = {"ejercicios": {}, "lecturas": {}}
    for f in sorted(content_dir.glob("items_*.json")):
        data = json.loads(f.read_text(encoding="utf8"))
        items = [i for v in data.values() for i in v] if isinstance(data, dict) else data
        out["ejercicios"][f.stem.removeprefix("items_")] = measure_items(items)
    readings = content_dir / "readings.json"
    if readings.exists():
        out["lecturas"] = measure_readings(json.loads(readings.read_text(encoding="utf8")))
    return out


def main(argv: list[str]) -> int:
    args = [a for a in argv if a != "--json"]
    result = measure(Path(args[0]) if args else ROOT / "web" / "public" / "content")
    if "--json" in argv:
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return 0
    for level, m in result["ejercicios"].items():
        print(f"== Ejercicios {level} ({m['ejercicios']})")
        print(f"  Elegir con 2 opciones:            {m['elegir_con_2_opciones_pct']} % de {m['elegir']}")
        print(f"  Opciones falsas por tipo:         {m['opciones_falsas_por_tipo_pct']}")
        print(f"  Huecos con una sola respuesta:    {m['huecos_una_sola_respuesta_pct']} % de {m['huecos']}")
        print(f"  Huecos con la respuesta en pista: {m['huecos_pista_con_la_respuesta']} ({m['huecos_pista_con_la_respuesta_pct']} %)")
        print(f"  Ordenar resuelto por forma:       {m['ordenar_resuelto_por_forma_pct']} % de {m['ordenar']}")
    for level, m in result["lecturas"].items():
        print(f"== Lecturas {level} ({m['preguntas']} preguntas)")
        print(f"  La correcta es la más larga:      {m['correcta_es_la_mas_larga_pct']} %")
        print(f"  Posición de la correcta:          {m['posicion_de_la_correcta_pct']}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
