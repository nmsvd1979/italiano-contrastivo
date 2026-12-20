"""Tarjeta de cada palabra del vocabulario: una frase de ejemplo y, si es algo concreto, una imagen (plan «aprender italiano a fondo», tarea 8).

La frase de ejemplo no se escribe: se elige entre las oraciones ya publicadas (la más corta que contiene la palabra tal cual; primero las de
la propia unidad, después las de cualquier unidad del mismo nivel o anterior). La imagen es un emoji de `pipeline/vocab/emoji.txt`.
Salida: web/public/content/word_cards.json  {forma: {"e": emoji, "ex": id de la oración}}

Uso: .venv/bin/python scripts/tarjetas_palabras.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "web/public/content"
OUT = CONTENT / "word_cards.json"
MAX_WORDS = 8
RANK = {"A1": 1, "A1+": 1, "A2": 2, "B1": 3, "B2": 4}


def load_emoji() -> dict[str, str]:
    out = {}
    for line in (ROOT / "pipeline/vocab/emoji.txt").read_text(encoding="utf8").splitlines():
        if line.strip() and not line.startswith("#"):
            form, emoji = line.split(None, 1)
            out[form] = emoji.strip()
    return out


def tokens(it: str) -> list[str]:
    return re.findall(r"[^\W\d_]+", it.lower())


def build(course: dict, sentences: list[dict], emoji: dict[str, str]) -> dict[str, dict]:
    by_id = {s["id"]: s for s in sentences}
    toks = {s["id"]: tokens(s["it"]) for s in sentences}
    pool: dict[int, list[str]] = {}
    for u in course["units"]:
        pool.setdefault(RANK.get(u["level"], 9), []).extend(i for part in ("descubre", "practica", "escucha") for i in u["parts"].get(part, []))
    out: dict[str, dict] = {}
    for u in course["units"]:
        own = [i for part in ("descubre", "practica", "escucha") for i in u["parts"].get(part, [])]
        rank = RANK.get(u["level"], 9)
        wider = [i for r in sorted(pool) if r <= rank for i in pool[r]]
        for w in u.get("words", []):
            form = w["form"]
            if form in out:
                continue
            key = form.lower()
            card: dict = {}
            if form in emoji:
                card["e"] = emoji[form]
            for ids in (own, wider):
                fit = [i for i in dict.fromkeys(ids) if key in toks[i] and len(toks[i]) <= MAX_WORDS and by_id[i].get("es")]
                if fit:
                    card["ex"] = min(fit, key=lambda i: (len(toks[i]), i))
                    break
            if card:
                out[form] = card
    return out


def main() -> None:
    course = json.loads((CONTENT / "course.json").read_text(encoding="utf8"))
    sentences = json.loads((CONTENT / "sentences.json").read_text(encoding="utf8"))
    out = build(course, sentences, load_emoji())
    OUT.write_text(json.dumps(out, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n", encoding="utf8")
    total = len({w["form"] for u in course["units"] for w in u.get("words", [])})
    print(f"  tarjetas de palabra: {total} palabras; {sum('ex' in c for c in out.values())} con frase de ejemplo, {sum('e' in c for c in out.values())} con imagen → {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
