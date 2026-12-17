"""Arma las fichas de las unidades de A2 a partir de sus fuentes: la explicación del código (error-codes / topic-codes) y la ficha del
programa (`calco_es` y `formas_validas_es` de schemas/data/syllabus-a2.json). Solo cambia `ficha_es`; lo demás de course.json queda igual.
Las tres unidades reutilizadas de antes (u09, u10, u11) tienen ficha propia y no se tocan.
Uso: python scripts/fichas_a2.py"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REUSE = {"a2c04", "a2c13", "a2c17"}


def compose_ficha(e: dict, c: dict) -> str:
    """Explicación + el error o las palabras de la unidad + lo que también es correcto. Sin rótulos internos del sílabo."""
    calco = c["calco_es"].rstrip(".")
    if c["code"].startswith("ERR_VOC") and "→" not in calco:
        label = "Palabras de la unidad"       # una lista de palabras no es un «error típico»
    elif "*" in calco or "→" in calco:
        label = "Error típico"
    else:
        label = "Clave"
    out = e["explanation_es"] + f"\n\n{label}: {calco}."
    if c.get("formas_validas_es"):
        out += "\n\nTambién es correcto: " + "; ".join(c["formas_validas_es"]) + "."
    return out


def fichas() -> dict[str, str]:
    syl = json.loads((ROOT / "schemas/data/syllabus-a2.json").read_text(encoding="utf8"))
    course = json.loads((ROOT / "schemas/data/course.json").read_text(encoding="utf8"))
    catalog = {e["code"]: e for f in ("error-codes", "topic-codes") for e in json.loads((ROOT / f"schemas/data/{f}.json").read_text(encoding="utf8"))}
    unit_of = {u["codes"][0]: u["id"] for u in course["units"] if u["level"] == "A2"}
    return {unit_of[c["code"]]: compose_ficha(catalog[c["code"]], c)
            for m in syl["modulos_planificados"] for c in m["capsulas"] if c["id"] not in REUSE and c["code"] in unit_of}


if __name__ == "__main__":
    path = ROOT / "schemas/data/course.json"
    course = json.loads(path.read_text(encoding="utf8"))
    new = fichas()
    for u in course["units"]:
        if u["id"] in new:
            u["ficha_es"] = new[u["id"]]
    path.write_text(json.dumps(course, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    print(len(new), "fichas de A2 escritas")
