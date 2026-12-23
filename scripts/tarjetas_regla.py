"""Tarjeta de la regla de cada lección (ronda 2 del loop, 2026-12-23): una idea, una tabla corta, el error típico y la tarea de «Ahora tú».

La fuente son los JSON de content/lesson_cards/ (escritos por la IA, sin revisión de un nativo; auditados en content/audits/). Este script comprueba su
forma y los publica juntos en web/public/content/lesson_cards.json: {unidad: {lead, head, rows, trap, say, model}}.
Uso: .venv/bin/python scripts/tarjetas_regla.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content/lesson_cards"
CONTENT = ROOT / "web/public/content"
LEAD_MAX, SAY_MAX, ROWS = 140, 130, range(2, 10)


def problems(uid: str, card: dict, unit: dict) -> list[str]:
    """Qué está mal formado en una tarjeta (lista vacía = bien)."""
    out = []
    if not 0 < len(card["lead"]) <= LEAD_MAX:
        out.append(f"{uid}: la idea mide {len(card['lead'])} caracteres (máximo {LEAD_MAX})")
    if len(card["head"]) not in (2, 3) or any(len(r) != len(card["head"]) for r in card["rows"]):
        out.append(f"{uid}: las filas no tienen las columnas del encabezado")
    if len(card["rows"]) not in ROWS:
        out.append(f"{uid}: {len(card['rows'])} filas")
    if card["trap"] and card["trap"]["wrong"].strip() == card["trap"]["right"].strip():
        out.append(f"{uid}: el error y su corrección son iguales")
    produces = unit.get("productive", True)
    if produces != bool(card["say"] and card["model"]):
        out.append(f"{uid}: la tarea «Ahora tú» no corresponde a si la lección pide producir")
    if card["say"] and len(card["say"]) > SAY_MAX:
        out.append(f"{uid}: la tarea mide {len(card['say'])} caracteres (máximo {SAY_MAX})")
    return out


def load_cards() -> dict[str, dict]:
    cards: dict[str, dict] = {}
    for f in sorted(SRC.glob("*.json")):
        cards |= json.loads(f.read_text(encoding="utf8"))
    return cards


def main() -> None:
    units = {u["id"]: u for u in json.loads((CONTENT / "course.json").read_text(encoding="utf8"))["units"]}
    cards = load_cards()
    bad = [p for uid, c in cards.items() for p in (problems(uid, c, units[uid]) if uid in units else [f"{uid}: no es una lección"])]
    if bad:
        raise SystemExit("\n".join(bad))
    (CONTENT / "lesson_cards.json").write_text(json.dumps(cards, ensure_ascii=False, sort_keys=True, indent=1) + "\n", encoding="utf8")
    print(f"  tarjetas de regla: {len(cards)} lecciones")


if __name__ == "__main__":
    main()
