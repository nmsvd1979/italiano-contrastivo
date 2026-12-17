"""«Transformar» (plan de mejoras 2.5): pares de frases validadas que solo difieren en una forma del mismo verbo (Ho un figlio. / Ha un figlio.).

No se inventa italiano: las dos frases ya pasaron la revisión y tienen su traducción. La consigna no sale del análisis gramatical de spaCy
(se equivoca con «sono», que puede ser io o loro), sino de la traducción al español de la frase destino: «Cámbiala para que diga: …».
Por eso se descartan los pares cuya traducción es igual (Tu vuoi farlo? / Tu vuoi farla? → ¿Quieres hacerlo?).
Cada par lleva la unidad más tardía de las dos frases: la app solo lo ofrece cuando esa unidad ya está abierta.
"""
import json
import re
from pathlib import Path

from pipeline import nlp

_NORM = re.compile(r"[^\wáéíóúüñ]+")


def _norm_es(es: str) -> str:
    return _NORM.sub(" ", es.lower()).strip()


def unit_of_sentences(course: dict, items_by_code: dict) -> dict[str, tuple[int, str]]:
    """Primera unidad (en el orden de la ruta) cuyos ítems usan la frase: (posición, id de unidad)."""
    order = [u for m in course.get("modules", []) for u in m["units"]]
    units = {u["id"]: u for u in course["units"]}
    out: dict[str, tuple[int, str]] = {}
    for pos, uid in enumerate(order):
        for code in units[uid]["codes"]:
            for it in items_by_code.get(code, []):
                sid = it.get("sentence_id")
                if sid and sid not in out:
                    out[sid] = (pos, uid)
    return out


def build_pairs(sentences: list[dict], unit_of: dict[str, tuple[int, str]]) -> list[dict]:
    model = nlp.get_nlp()
    usable = [s for s in sentences if s["id"] in unit_of]
    docs = {s["id"]: model(s["it"]) for s in usable}
    by_frame: dict[tuple, list[tuple[str, int]]] = {}
    for sid, d in docs.items():
        toks = [t.text.lower() for t in d]
        for i in range(len(toks)):
            by_frame.setdefault((tuple(toks[:i]), tuple(toks[i + 1:])), []).append((sid, i))
    sent = {s["id"]: s for s in usable}
    pairs, seen = [], set()
    for lst in by_frame.values():
        for a in range(len(lst)):
            for b in range(a + 1, len(lst)):
                (s1, i1), (s2, i2) = lst[a], lst[b]
                t1, t2 = docs[s1][i1], docs[s2][i2]
                if t1.lemma_ != t2.lemma_ or t1.pos_ not in ("VERB", "AUX") or t1.text.lower() == t2.text.lower():
                    continue
                if _norm_es(sent[s1]["es"]) == _norm_es(sent[s2]["es"]):   # sin diferencia en español la consigna no dice qué cambiar
                    continue
                key = tuple(sorted((s1, s2)))
                if key in seen:
                    continue
                seen.add(key)
                unit = max(unit_of[s1], unit_of[s2])[1]
                for src, dst in ((s1, s2), (s2, s1)):
                    pairs.append({"id": f"tr_{src}_{dst}", "from": src, "to": dst, "unit": unit})
    return sorted(pairs, key=lambda p: p["id"])


def write_pack(pack_dir: Path) -> int:
    course = json.loads((pack_dir / "course.json").read_text(encoding="utf8"))
    items: dict = {}
    for f in sorted(pack_dir.glob("items_*.json")):
        for code, lst in json.loads(f.read_text(encoding="utf8")).items():
            items.setdefault(code, []).extend(lst)
    sentences = json.loads((pack_dir / "sentences.json").read_text(encoding="utf8"))
    pairs = build_pairs(sentences, unit_of_sentences(course, items))
    (pack_dir / "transform.json").write_text(json.dumps(pairs, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf8")
    return len(pairs)
