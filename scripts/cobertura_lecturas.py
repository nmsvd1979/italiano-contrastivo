"""Cobertura de las lecturas: qué parte de sus palabras ya vio el alumno en la app (solo lee; no cambia nada).
«Vista» = aparece (por lema) en las frases de las unidades del mismo nivel o de uno anterior, o en su vocabulario de unidad.
Los nombres propios, los números y la puntuación no cuentan. Uso: python scripts/cobertura_lecturas.py [--min 0.95] [--json salida.json]"""
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from pipeline import nlp  # noqa: E402

PACK = ROOT / "web" / "public" / "content"
ORDER = ["A1", "A2", "B1", "B2"]


def _tokens(nlp_model, text: str) -> list[tuple[str, str]]:
    """(lema, forma) de cada palabra con contenido. El lematizador de spaCy falla con algunas conjugaciones («piaciutare»): por eso se
    guarda también la forma, y una palabra cuenta como vista si coincide cualquiera de las dos."""
    out = []
    for t in nlp_model(text):
        if t.is_punct or t.like_num or t.pos_ in ("PROPN", "SPACE", "SYM", "X") or not re.search(r"[a-zàèéìòù]", t.text.lower()):
            continue
        out.append((t.lemma_.lower(), t.text.lower()))
    return out


def _lemmas(nlp_model, text: str) -> list[str]:
    return [x for pair in _tokens(nlp_model, text) for x in pair]


def seen_by_level(nlp_model) -> dict[str, set[str]]:
    course = json.loads((PACK / "course.json").read_text(encoding="utf8"))
    sentences = {s["id"]: s["it"] for s in json.loads((PACK / "sentences.json").read_text(encoding="utf8"))}
    per: dict[str, set[str]] = {lv: set() for lv in ORDER}
    for u in course["units"]:
        lv = u["level"].rstrip("+")
        if lv not in per:
            continue
        ids = {i for part in u["parts"].values() for i in part}
        for sid in ids:
            if sid in sentences:
                per[lv].update(_lemmas(nlp_model, sentences[sid]))
        for w in u.get("words") or []:
            per[lv].update(_lemmas(nlp_model, w["form"]))
    acc: set[str] = set()
    out = {}
    for lv in ORDER:  # un nivel ve lo suyo y lo de los anteriores
        acc = acc | per[lv]
        out[lv] = set(acc)
    return out


def coverage(nlp_model, reading: dict, seen: set[str]) -> tuple[float, list[str], int]:
    text = " ".join(s["it"] for s in reading.get("sentences", []))
    if reading.get("table"):
        text += " " + " ".join(c for row in [reading["table"]["head"], *reading["table"]["rows"]] for c in row)
    toks = _tokens(nlp_model, text)
    unknown = [lemma for lemma, form in toks if lemma not in seen and form not in seen]
    return (1 - len(unknown) / len(toks) if toks else 1.0), sorted(set(unknown)), len(toks)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--min", type=float, default=0.95)
    ap.add_argument("--json", type=Path)
    a = ap.parse_args()
    model = nlp.get_nlp()
    seen = seen_by_level(model)
    rows = []
    for r in json.loads((PACK / "readings.json").read_text(encoding="utf8")):
        if r["level"] not in ("A1", "A2"):
            continue
        cov, unk, n = coverage(model, r, seen[r["level"]])
        rows.append({"id": r["id"], "nivel": r["level"], "tipo": r["kind"], "palabras": n, "cobertura": round(cov, 3), "desconocidas": unk, "pasa": cov >= a.min})
    for x in sorted(rows, key=lambda x: (x["nivel"], x["cobertura"])):
        print(f'{x["nivel"]} {x["id"]:<28} {x["tipo"]:<9} {x["palabras"]:>4} pal. {100 * x["cobertura"]:5.1f} %  {"ok " if x["pasa"] else "NO "} {", ".join(x["desconocidas"][:6])}')
    ok = sum(x["pasa"] for x in rows)
    print(f"\n{ok} de {len(rows)} lecturas A1/A2 llegan a {100 * a.min:.0f} %")
    if a.json:
        a.json.write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf8")


if __name__ == "__main__":
    main()
