"""Palabras que una oración trae y que la ruta todavía no enseñó (plan «aprender italiano a fondo», tarea 3).

Recorre las unidades en el orden de la ruta y lleva la cuenta de las palabras de contenido (sustantivos, adjetivos, adverbios y verbos,
por lema) que el estudiante ya vio: las de la lista «Palabras» de cada unidad y las de las oraciones de Descubre, Práctica y Escucha.
De cada oración apunta las que aún no aparecieron, con su glosa si existe (reading_words.json o las listas de vocabulario). La app las
muestra como ayuda al escribir («avestruz = struzzo»): así la prueba mide el tema de la unidad y no vocabulario que nadie enseñó.

No cambia qué oraciones se usan (la selección de A1 está congelada). El lema lo da spaCy, que se equivoca con algunas formas: por eso un
verbo solo se muestra si su lema parece un infinitivo, y lo demás se muestra en la forma en que aparece si el lema no es una palabra conocida.

Uso: .venv/bin/python scripts/palabras_nuevas.py [--medir]
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "web/public/content"
OUT = CONTENT / "new_words.json"
CONTENT_POS = {"NOUN", "ADJ", "ADV", "VERB"}
INFINITIVE = re.compile(r"(are|ere|ire|rre|rsi)$")
MAX_PER_SENTENCE = 4


def ordered_units(course: dict) -> list[dict]:
    by_id = {u["id"]: u for u in course["units"]}
    order = [by_id[i] for m in course["modules"] for i in m["units"] if i in by_id]
    seen = {u["id"] for u in order}
    return order + [u for u in course["units"] if u["id"] not in seen]


def build(course: dict, sentences: list[dict], glosses: dict[str, str], nlp) -> dict[str, list[list]]:
    by_id = {s["id"]: s for s in sentences}
    used = [i for u in course["units"] for part in u["parts"].values() for i in part]
    docs = dict(zip(dict.fromkeys(used), nlp.pipe([by_id[i]["it"] for i in dict.fromkeys(used)], batch_size=256)))

    def content(sid: str) -> list[tuple[str, str, str]]:
        """(lema, forma, categoría) de las palabras de contenido de la oración."""
        return [(t.lemma_.lower(), t.text.lower(), t.pos_) for t in docs[sid] if t.pos_ in CONTENT_POS and t.is_alpha and len(t.text) > 2 and not t.is_stop]

    def keys(sid: str) -> set[str]:
        return {x for lemma, form, _ in content(sid) for x in (lemma, form)}

    # Un lema de verbo solo se muestra si es una palabra que existe en el propio contenido (spaCy inventa infinitivos como «lavoravare»).
    real = set(glosses) | {t.text.lower() for d in docs.values() for t in d} | {t.text.lower() for d in nlp.pipe([s["it"] for s in sentences if s["id"] not in docs], batch_size=256) for t in d}
    known: set[str] = set()
    out: dict[str, list[list]] = {}
    for u in ordered_units(course):
        parts = u["parts"]
        taught = {w["form"].lower() for w in u.get("words", [])}
        taught |= {t.lemma_.lower() for w in u.get("words", []) for t in nlp(w["form"])}
        base = known | taught | {k for sid in parts.get("descubre", []) for k in keys(sid)}
        practised = base | {k for part in ("practica", "escucha") for sid in parts.get(part, []) for k in keys(sid)}
        for part in ("practica", "escucha", "prueba"):
            ref = practised if part == "prueba" else base
            for sid in parts.get(part, []):
                if sid in out:
                    continue
                new, shown = [], set()
                for lemma, form, pos in content(sid):
                    if lemma in ref or form in ref:
                        continue
                    if pos == "VERB":
                        if not INFINITIVE.search(lemma) or lemma not in real:
                            continue
                        word = lemma
                    else:
                        word = lemma if lemma in glosses else form
                    if word in shown:
                        continue
                    shown.add(word)
                    new.append([word, glosses.get(word) or (None if pos == "VERB" else glosses.get(form))])
                out[sid] = new[:MAX_PER_SENTENCE]
        known = practised | {k for sid in parts.get("prueba", []) for k in keys(sid)}
    return {sid: words for sid, words in out.items() if words}


def load_glosses() -> dict[str, str]:
    import yaml
    glosses: dict[str, str] = {}
    for f in sorted((ROOT / "pipeline/vocab").glob("vocab_a*.yaml")):
        data = yaml.safe_load(f.read_text(encoding="utf8"))
        for entries in (data.get("themes") or data.get("codes") or {}).values() if isinstance(data, dict) else []:
            for e in entries if isinstance(entries, list) else []:
                bits = str(e).split("|")
                if len(bits) >= 4:
                    glosses.setdefault(bits[0].lower(), bits[3])
    for form, w in json.loads((CONTENT / "reading_words.json").read_text(encoding="utf8")).items():
        glosses[form.lower()] = w["g"]
    return glosses


def main() -> None:
    sys.path.insert(0, str(ROOT))
    from pipeline.nlp import get_nlp
    course = json.loads((CONTENT / "course.json").read_text(encoding="utf8"))
    sentences = json.loads((CONTENT / "sentences.json").read_text(encoding="utf8"))
    out = build(course, sentences, load_glosses(), get_nlp())
    OUT.write_text(json.dumps(out, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n", encoding="utf8")
    if "--medir" in sys.argv:
        for level in ("A1", "A2"):
            test = [i for u in course["units"] if u["level"] == level for i in u["parts"].get("prueba", [])]
            with_new = [i for i in test if i in out]
            no_gloss = [i for i in with_new if any(g is None for _, g in out[i])]
            print(f"{level}: {len(test)} oraciones de prueba; {len(with_new)} ({len(with_new) * 100 // max(1, len(test))} %) traen palabras no enseñadas; "
                  f"{len(no_gloss)} ({len(no_gloss) * 100 // max(1, len(test))} %) con alguna sin glosa")
    print(f"  palabras nuevas: {len(out)} oraciones con ayuda → {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
