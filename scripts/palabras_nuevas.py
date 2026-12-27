"""Palabras que una oración trae y que la ruta todavía no enseñó (plan «aprender italiano a fondo», tarea 3).

Recorre las unidades en el orden de la ruta y lleva la cuenta de las palabras de contenido (sustantivos, adjetivos, adverbios y verbos,
por lema) que el estudiante ya vio: las de la lista «Palabras» de cada unidad y las de las oraciones de Descubre, Práctica y Escucha.
De cada oración apunta las que aún no aparecieron, con su glosa si existe (reading_words.json o las listas de vocabulario). La app las
muestra como ayuda al escribir («avestruz = struzzo»): así la prueba mide el tema de la unidad y no vocabulario que nadie enseñó.

No cambia qué oraciones se usan (la selección de A1 está congelada). El lema lo da spaCy, que se equivoca con algunas formas: por eso un
verbo solo se muestra si su lema parece un infinitivo, y lo demás se muestra en la forma en que aparece si el lema no es una palabra conocida.

La glosa se elige para la FRASE, no solo por la forma: «sole» es «solas» en «Loro sono sole» y «guida» es «maneja» en «Mio padre guida bene»
(barrido de la ronda 8). Si hay varias glosas para una forma, gana la que aparece en el español de la frase; lo que así no se resuelve va en
content/glosas_ayuda.json: `_por_frase` (id de oración → {palabra: glosa, o null para quitarla}) y `_expresiones` (varias palabras juntas).

Uso: .venv/bin/python scripts/palabras_nuevas.py [--medir] [--faltan]
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "web/public/content"
OUT = CONTENT / "new_words.json"
CONTENT_POS = {"NOUN", "ADJ", "ADV", "VERB"}
INFINITIVE = re.compile(r"(are|ere|ire|rre|rsi)$")
MAX_PER_SENTENCE = 4
# La práctica no muestra todas las frases de una unidad: la lección trae 12 ejercicios, uno por frase, y 3 dictados (web/src/state/steps.ts). Se
# cuentan como vistas solo esas (sin las de Descubre, que van al final, ni la reserva, que la app aparta al cargar). La práctica extra no se cuenta.
# Hasta la ronda 1 del loop se contaban 18 y toda la escucha: la prueba de la primera lección pedía «parla» sin haberlo enseñado ni explicado.
PRACTICE_SHOWN, DICTATIONS_SHOWN = 12, 3
# Hasta esta unidad no se ha enseñado a conjugar: la ayuda da la forma que va en la frase («chiami»), no el infinitivo.
VERBS_TAUGHT_AT = "u15"
RESERVE_SIZE, RESERVE_MAX_WORDS = 5, 9   # iguales a web/src/content/load.ts
# Lecciones que evalúan la FORMA del verbo: del verbo que nadie enseñó se da el infinitivo («chiedere = pedir»), que no es la respuesta. En las que
# evalúan qué verbo va (sapere o conoscere, avere o tenere) no, porque ahí sí lo sería (docs/loop/ronda-09-principiante.md, importante 2).
FORM_CODES = {"ERR_PRESENT_ERE_IRE", "ERR_PRESENT_IRREGULAR", "ERR_PRESENT_IRREGULAR_2", "ERR_PRESENT_IRREGULAR_3", "ERR_RIFLESSIVO_PRONOME", "ERR_STARE_GERUNDIO", "ERR_PARTICIPIO_ES", "ERR_AUX_ESSERE", "ERR_PP_PARTICIPI_IRREG",
              "ERR_REFLEXIVE_AUX", "ERR_IMPERATIVO_FORMA", "ERR_IMPERATIVO_VOI", "ERR_IMPERATIVO_LEI", "ERR_IMPERFETTO_FORMA", "ERR_FUTURO_RADICE", "ERR_CONDIZIONALE_PERSONA", "ERR_QUANDO_FUTURO"}
LEVEL_RANK = {"A1": 0, "A2": 1, "B1": 2, "B2": 3}
GLOSSES_FILE = ROOT / "content" / "glosas_ayuda.json"


REGULAR_PARTICIPLE = re.compile(r"(?:at|ut|it)[oaie]$")


def _plain(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")


def fits(gloss: str, es: str) -> bool:
    """¿La glosa es la palabra que usa el español de la frase? Por el comienzo («trabajar» y «trabajo»), sin tildes."""
    words = re.findall(r"[a-z]+", _plain(es))
    for sense in re.split(r"[,/;:=()]|\bo\b", _plain(gloss)):
        for w in re.findall(r"[a-z]+", re.sub(r"^\s*(?:el|la|los|las|un|una)\s+", "", sense)):
            for v in words:
                same = next((k for k, (a, b) in enumerate(zip(w, v)) if a != b), min(len(w), len(v)))
                if w == v or (same >= 4 and same >= min(len(w), len(v)) - 3) or (same == 3 and max(len(w), len(v)) <= 6):
                    return True
    return False


def ordered_units(course: dict) -> list[dict]:
    by_id = {u["id"]: u for u in course["units"]}
    order = [by_id[i] for m in course["modules"] for i in m["units"] if i in by_id]
    seen = {u["id"] for u in order}
    return order + [u for u in course["units"] if u["id"] not in seen]


def reserve(unit: dict, by_id: dict[str, dict]) -> set[str]:
    """Frases que la app aparta de la práctica para el Cierre (mismo cálculo que `reserveParts` en web/src/content/load.ts)."""
    parts = unit["parts"]
    skip = set(parts.get("descubre", [])) | set(parts.get("escucha", []))
    short = [i for i in parts.get("practica", []) if i not in skip and len(by_id[i]["it"].split()) <= RESERVE_MAX_WORDS]
    rank = LEVEL_RANK.get(unit["level"].rstrip("+"), 0)
    own = [i for i in short if LEVEL_RANK.get(by_id[i].get("cefr_estimate"), 99) <= rank]
    pool = own if len(own) >= RESERVE_SIZE else [i for i in short if LEVEL_RANK.get(by_id[i].get("cefr_estimate"), 99) <= rank + 1]
    if len(parts.get("practica", [])) < 20 or len(pool) < RESERVE_SIZE:
        return set()
    return {pool[int((k + 0.5) * len(pool) / RESERVE_SIZE)] for k in range(RESERVE_SIZE)}


def shown_in_practice(unit: dict, kept: set[str]) -> list[str]:
    seen = set(unit["parts"].get("descubre", []))
    return [i for i in unit["parts"].get("practica", []) if i not in seen and i not in kept][:PRACTICE_SHOWN]


def build(course: dict, sentences: list[dict], glosses: dict[str, str], nlp, extra: dict[str, str] | None = None, missing: list | None = None, entries: dict[str, set[str]] | None = None,
          options: dict[str, list[str]] | None = None, by_sentence: dict[str, dict] | None = None, expressions: dict[str, str] | None = None, tenses: list[dict] | None = None) -> dict[str, list[list]]:
    extra, options, by_sentence, expressions = extra or {}, options or {}, by_sentence or {}, expressions or {}
    by_id = {s["id"]: s for s in sentences}
    used = [i for u in course["units"] for part in u["parts"].values() for i in part]
    docs = dict(zip(dict.fromkeys(used), nlp.pipe([by_id[i]["it"] for i in dict.fromkeys(used)], batch_size=256)))

    def content(sid: str) -> list[tuple[str, str, str]]:
        """(lema, forma, categoría) de las palabras de contenido de la oración."""
        return [(t.lemma_.lower(), t.text.lower(), t.pos_) for t in docs[sid] if t.pos_ in CONTENT_POS and t.is_alpha and len(t.text) > 2 and not t.is_stop]

    def keys(sid: str) -> set[str]:
        return {x for lemma, form, _ in content(sid) for x in (lemma, form)}

    # Un lema de verbo solo se muestra si es una palabra que existe en el propio contenido (spaCy inventa infinitivos como «lavoravare»).
    real = set(glosses) | set(extra) | {t.text.lower() for d in docs.values() for t in d} | {t.text.lower() for d in nlp.pipe([s["it"] for s in sentences if s["id"] not in docs], batch_size=256) for t in d}
    def every(sid: str) -> set[str]:
        """Todas las palabras de la oración (también «chi», «che», «nel»), por lema y forma."""
        return {x for t in docs[sid] if t.is_alpha for x in (t.lemma_.lower(), t.text.lower())}

    def target(unit: dict, sid: str) -> set[str]:
        """Las palabras que la unidad está evaluando: darlas como ayuda sería dar la respuesta."""
        from pipeline.exercises.calques import find_calque
        hit = find_calque(unit["codes"][0], by_id[sid]["it"]) if unit.get("codes") else None
        return {w.lower() for w in re.findall(r"[^\W\d_]+", by_id[sid]["it"][hit.start:hit.end])} if hit else set()

    def fitted(word: str, form: str, gloss: str | None, sid: str) -> str | None:
        """La misma glosa, u otra que tengamos para esa palabra si la primera no es la del español de la frase."""
        es = by_id[sid].get("es", "")
        if gloss is None or fits(gloss, es):
            return gloss
        return next((g for w in (word, form) for g in options.get(w, []) if fits(g, es)), gloss)

    place = {u["id"]: k for k, u in enumerate(ordered_units(course))}

    def early_tenses(unit: dict, sid: str, aim: set[str]) -> list[list]:
        """Formas de un tiempo verbal que la ruta enseña más adelante («ho comprato» en la lección de la ropa: docs/loop/ronda-20-principiante.md, I3)."""
        text = by_id[sid]["it"].replace("’", "'")
        return [[form, g] for t in tenses or [] if t["hasta"] is None or place[unit["id"]] < place.get(t["hasta"], 0) for form, g in t["formas"].items()
                if not aim & set(form.split()) and re.search(rf"(?<![^\W\d_]){re.escape(form)}(?![^\W\d_])", text, re.I)]

    def finish(sid: str, new: list[list], level: str, asked: bool, early: list[list]) -> list[list]:
        """Expresiones y glosas escritas para esa frase; quitan las palabras sueltas que ya explican."""
        lemmas = {t.text.lower(): t.lemma_.lower() for t in docs[sid]}
        own = [[e, g] for e, g in expressions.items() if asked and e not in by_sentence.get(sid, {}) and level.startswith("A1") and re.search(rf"(?<![^\W\d_]){re.escape(e)}(?![^\W\d_])", by_id[sid]["it"].replace("’", "'"), re.I)]
        own = [[e, g] for e, g in own if not any(e != x and e in x for x, _ in own)] + [[w, g] for w, g in by_sentence.get(sid, {}).items()]
        taken = {w for e, _ in own for w in e.lower().split()}
        own = [x for x in early if not taken & set(x[0].split())] + own
        covered = {x for e, _ in own for w in re.findall(r"[^\W\d_]+", e.lower()) for x in (w, lemmas.get(w, w))}
        names = {t.text.lower(): t.text for prev, t in zip(list(docs[sid]), list(docs[sid])[1:]) if t.text[:1].isupper() and prev.text not in {".", "?", "!", "…", ":", '"', "«", "“"}}   # «Marocco», no «marocco»: la ayuda también enseña a escribirlo
        return [[names.get(w, w), g] for w, g in own if g] + [[names.get(w, w), g] for w, g in new if w not in covered and g != "nombre propio"]

    known: set[str] = set()
    met: set[str] = set()   # todo lo que ya se vio escrito, incluidas las palabras cortas
    out: dict[str, list[list]] = {}
    conjugates = False
    for u in ordered_units(course):
        parts = u["parts"]
        conjugates = conjugates or u["id"] == VERBS_TAUGHT_AT
        taught = {w["form"].lower() for w in u.get("words", [])}
        taught |= {t.lemma_.lower() for w in u.get("words", []) for t in nlp(w["form"])}
        base = known | taught | {k for sid in parts.get("descubre", []) for k in keys(sid)}
        kept = reserve(u, by_id) if all("it" in by_id[i] for i in parts.get("practica", [])) else set()
        shown = shown_in_practice(u, kept) + parts.get("escucha", [])[:DICTATIONS_SHOWN]
        practised = base | {k for sid in shown for k in keys(sid)}
        # Las formas de verbo, mientras no se enseñe a conjugar, solo cuentan como vistas si salieron en Descubre o en una lección anterior: qué frases
        # de la práctica le tocan a cada persona varía («state», «vado»: docs/loop/ronda-04-principiante.md, I3).
        met_before = met | taught | {t.text.lower() for sid in parts.get("descubre", []) for t in docs[sid]} | (entries or {}).get(u["id"], set())
        palatal = any("PALATAL" in c for c in u.get("codes", []))   # ahí se pregunta cómo se escribe: una forma con c o g sería la respuesta
        met |= taught | {k for sid in parts.get("descubre", []) + shown for k in every(sid)}
        for part in ("practica", "escucha", "prueba"):
            for sid in parts.get(part, []):
                asked = part == "prueba" or sid in kept   # se pide escribirla sin haberla practicado
                writes = part != "escucha"                # la práctica también pide escribir: ahí la ayuda da las formas y las palabras cortas igual que en la prueba
                # En la prueba de A1 solo se da por vista una palabra si salió en «Descubre», en la lista o en otra lección: qué frases de la práctica le
                # tocan a cada persona varía, y se suspendía por «cioccolata» o «quella» (docs/loop/ronda-15-profesor.md, I5).
                early = u["level"].startswith("A1")
                ref = practised if asked and not early else base
                seen_words = met_before if asked and early else met
                if sid in out:
                    continue
                new, listed = [], set()
                aim = target(u, sid) if writes else set()
                for lemma, form, pos in content(sid):
                    gives_infinitive = conjugates and pos == "VERB" and lemma != form and u.get("codes", [""])[0] in FORM_CODES
                    if lemma in ref or form in ref or (form in aim and not gives_infinitive):
                        continue
                    if pos == "VERB":
                        if not INFINITIVE.search(lemma) or lemma not in real:
                            continue
                        word = lemma if conjugates or not writes else form
                    else:
                        word = form if form in glosses or lemma not in glosses else lemma   # «signora», no «signore»
                    if word in listed:
                        continue
                    listed |= {word, form}
                    gloss = glosses.get(word) or (None if pos == "VERB" else glosses.get(form)) or extra.get(word) or extra.get(form)
                    if gloss is None and pos == "VERB" and word == form and (base_gloss := glosses.get(lemma) or extra.get(lemma)):
                        gloss = f"de {lemma}: {base_gloss}"
                    new.append([word, gloss if form in aim else fitted(word, form, gloss, sid)])   # la del infinitivo, no la de la forma («leggere = leer», no «leo»)
                # Un participio irregular no se deduce del infinitivo («perdere» → «perso»): se da la forma, con el verbo del que viene.
                for t in docs[sid] if writes else []:
                    form, lemma = t.text.lower(), t.lemma_.lower()
                    if t.pos_ == "VERB" and (morph := getattr(t, "morph", None)) and "Part" in morph.get("VerbForm") and not REGULAR_PARTICIPLE.search(form) and form not in met and form not in aim | target(u, sid) \
                            and INFINITIVE.search(lemma) and lemma in real and (base_gloss := glosses.get(lemma) or extra.get(lemma)):
                        new = [x for x in new if x[0] not in (lemma, form)] + [[form, f"de {lemma}: {base_gloss}"]]
                        listed |= {lemma, form}
                for t in docs[sid] if not conjugates else []:
                    form = t.text.lower()
                    if t.pos_ in ("VERB", "AUX") and form not in listed and form not in aim | target(u, sid) and form not in met_before and not (palatal and re.search("[cg]", form)) and (gloss := extra.get(form) or glosses.get(form)):
                        listed.add(form)
                        new.insert(0, [form, fitted(form, form, gloss, sid)])
                # Lo que el filtro de arriba no mira: palabras cortas o de función nunca vistas y formas que spaCy lematiza mal, si hay glosa.
                for t in docs[sid] if writes else []:
                    form = t.text.lower()
                    if t.is_alpha and form not in listed and form not in aim and form not in seen_words and (not conjugates or t.lemma_.lower() not in seen_words):
                        gloss = extra.get(form) or glosses.get(form)
                        if gloss is None:
                            if missing is not None and t.pos_ != "PROPN" and not any(form in re.findall(r"[^\W\d_]+", k.lower()) or k.startswith(form[:4]) for k in by_sentence.get(sid, {})):
                                missing.append((u["id"], form, by_id[sid]["it"], by_id[sid].get("es", "")))
                            continue
                        if gloss == form and len(form) < 4:   # «no» = «no»: no ayuda
                            continue
                        listed.add(form)
                        new.append([form, fitted(form, form, gloss, sid)])
                out[sid] = finish(sid, new, u["level"], writes, early_tenses(u, sid, aim | target(u, sid)) if writes else [])[:MAX_PER_SENTENCE]
        known = practised | {k for sid in parts.get("prueba", []) for k in keys(sid)}
        met |= {k for sid in parts.get("prueba", []) for k in every(sid)}
    # «maria = María»: un nombre propio no necesita ayuda (docs/loop/ronda-17-principiante.md, menor 13).
    out = {sid: [[w, g] for w, g in words if not (g and g[0].isupper() and _plain(w) == _plain(g))] for sid, words in out.items()}
    return {sid: words for sid, words in out.items() if words}


def load_glosses() -> dict[str, str]:
    import yaml
    glosses: dict[str, str] = {}
    for f in sorted((ROOT / "pipeline/vocab").glob("vocab_a*.yaml")):
        data = yaml.safe_load(f.read_text(encoding="utf8"))
        for entries in (data.get("topics") or {}).values() if isinstance(data, dict) else []:
            for e in entries if isinstance(entries, list) else []:
                bits = str(e).split("|")
                if len(bits) >= 4:
                    glosses.setdefault(bits[0].lower(), bits[3])
    for form, w in json.loads((CONTENT / "reading_words.json").read_text(encoding="utf8")).items():
        if not w["g"].endswith("(nombre)"):   # «Novella» era una persona de una lectura: la glosa del nombre no vale para la palabra común
            glosses[form.lower()] = w["g"]
    return glosses


def gloss_options() -> dict[str, list[str]]:
    """Todas las glosas que hay para cada forma (vocabulario, lecturas y ayuda), para elegir la que dice el español de la frase."""
    import yaml
    out: dict[str, list[str]] = {}
    for f in sorted((ROOT / "pipeline/vocab").glob("vocab_a*.yaml")):
        for rows in yaml.safe_load(f.read_text(encoding="utf8"))["topics"].values():
            for row in rows:
                form, _, _, gloss, *_ = row.split("|")
                out.setdefault(form.lower(), []).append(re.sub(r"\s*\([^)]*\)", "", gloss))
    for form, w in json.loads((CONTENT / "reading_words.json").read_text(encoding="utf8")).items():
        out.setdefault(form.lower(), []).append(w["g"])
    for form, gloss in json.loads(GLOSSES_FILE.read_text(encoding="utf8")).items():
        if not form.startswith("_"):
            out.setdefault(form, []).append(gloss)
    return out


def main() -> None:
    sys.path.insert(0, str(ROOT))
    from pipeline.nlp import get_nlp
    course = json.loads((CONTENT / "course.json").read_text(encoding="utf8"))
    sentences = json.loads((CONTENT / "sentences.json").read_text(encoding="utf8"))
    missing: list[tuple[str, str, str, str]] = []
    # Las palabras del texto de Entrada de cada módulo y sus frases clave ya se vieron al llegar a sus lecciones (el «è» de «c'è» no cuenta como «è»).
    texts = {r["id"]: {w.lower() for x in r["sentences"] for w in re.findall(r"(?<!['’])[^\W\d_]+", x["it"])} for r in json.loads((CONTENT / "readings.json").read_text(encoding="utf8"))}
    groups = {g["id"]: {w.lower() for p in g["items"][:6] for w in re.findall(r"(?<!['’])[^\W\d_]+", p["it"])} for g in (json.loads((CONTENT / "speaking.json").read_text(encoding="utf8")).get("phrases") or {}).get("groups", [])}
    entries = {uid: texts.get(m.get("entry_reading"), set()).union(*(groups.get(g, set()) for g in m.get("phrase_groups", []))) for m in course["modules"] for uid in m["units"]}
    help_file = json.loads(GLOSSES_FILE.read_text(encoding="utf8"))
    out = build(course, sentences, load_glosses(), get_nlp(), {k: v for k, v in help_file.items() if not k.startswith("_")}, missing, entries,
                gloss_options(), help_file.get("_por_frase"), help_file.get("_expresiones"), help_file.get("_tiempos"))
    OUT.write_text(json.dumps(out, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n", encoding="utf8")
    if "--medir" in sys.argv:
        for level in ("A1", "A2"):
            test = [i for u in course["units"] if u["level"] == level for i in u["parts"].get("prueba", [])]
            with_new = [i for i in test if i in out]
            no_gloss = [i for i in with_new if any(g is None for _, g in out[i])]
            print(f"{level}: {len(test)} oraciones de prueba; {len(with_new)} ({len(with_new) * 100 // max(1, len(test))} %) traen palabras no enseñadas; "
                  f"{len(no_gloss)} ({len(no_gloss) * 100 // max(1, len(test))} %) con alguna sin glosa")
    # A1 no puede pedir nada sin haberlo enseñado ni explicarlo: si falta una ayuda, no se publica.
    level = {u["id"]: u["level"] for u in course["units"]}
    a1 = [f"{uid}: «{form}» en «{it}»" for uid, form, it, _ in missing if level[uid].startswith("A1")]
    if a1 and "--faltan" not in sys.argv:
        sys.exit("Palabras de A1 sin enseñar ni explicar (agrégalas a content/glosas_ayuda.json):\n  " + "\n  ".join(a1))
    if "--faltan" in sys.argv:
        for uid, form, it, es in missing:
            print(f"{uid}\t{form}\t{it}\t{es}")
        for sid, words in out.items():
            for w, g in words:
                if g is None:
                    s = next(x for x in sentences if x["id"] == sid)
                    print(f"?\t{w}\t{s['it']}\t{s['es']}")
    print(f"  palabras nuevas: {len(out)} oraciones con ayuda → {OUT.name}")


if __name__ == "__main__":
    main()
