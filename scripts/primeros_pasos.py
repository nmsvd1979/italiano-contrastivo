"""Publica «Primeros pasos» (content/primeros_pasos.json) en el paquete de la app y comprueba que nada se pida antes de enseñarlo.
El audio lo genera la etapa tts (pipeline/tts/generate.py lee first_steps.json). Uso: python scripts/primeros_pasos.py"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from pipeline.tts.ids import clip_id  # noqa: E402


def texts(doc: dict) -> list[str]:
    """Todos los textos italianos que se oyen."""
    out: list[str] = []
    for lesson in doc["lessons"]:
        for s in lesson["steps"]:
            out += [w[0] for g in s.get("groups", []) for w in g["words"]] + [w[0] for w in s.get("words", [])] + [x[1] for x in s.get("sides", [])]
            out += [x[1] for x in s.get("lines", [])] + [x for t in s.get("turns", []) for x in t[:2]] + ([s["it"]] if "it" in s else [])
    return sorted(set(out))


def not_taught(doc: dict) -> list[str]:
    """Lo que una pregunta pide (la respuesta y, si las opciones están en italiano, también ellas) sin haberse mostrado antes, en orden."""
    seen: set[str] = set()
    bad = []
    for lesson in doc["lessons"]:
        for n, s in enumerate(lesson["steps"], 1):
            if s["t"] == "pick":
                for x in [s["it"], *([o[1] for o in s["options"]] if s["ask"] == "say" else [])]:
                    if x not in seen and x.rstrip("?!.") not in seen and not any(x in y for y in seen):
                        bad.append(f"{lesson['id']} {n}: «{x}»")
                continue
            for t in [t[1] for t in s.get("turns", [])] + [x[1] for x in s.get("lines", [])]:
                if t not in seen and t.rstrip("!").lower() not in seen and not any(t in y or t.rstrip(".") in y for y in seen):
                    bad.append(f"{lesson['id']} {n}: «{t}»")
            seen |= {w[0] for g in s.get("groups", []) for w in g["words"]} | {w[0] for w in s.get("words", [])} | {x[1] for x in s.get("sides", [])}
    return bad


if __name__ == "__main__":
    doc = json.loads((ROOT / "content" / "primeros_pasos.json").read_text(encoding="utf8"))
    bad = not_taught(doc)
    assert not bad, bad
    for lesson in doc["lessons"]:
        for s in lesson["steps"]:
            assert s["t"] != "pick" or 0 <= s["answer"] < len(s["options"]), s
    doc["audio"] = {t: clip_id(t) for t in texts(doc)}
    (ROOT / "web" / "public" / "content" / "first_steps.json").write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
    print("primeros pasos:", len(doc["lessons"]), "lecciones,", len(doc["audio"]), "audios")
