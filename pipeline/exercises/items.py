"""Constructores deterministas de ítems (schemas/item.schema.json) a partir de una oración validada y su calco."""
import glob
import json
import random
import re
import unicodedata
import zlib
from collections import defaultdict
from functools import cache
from pathlib import Path

from pipeline.exercises.calques import Calque
from pipeline.exercises.orders import natural_orders


def item_id(kind: str, sentence_id: str, code: str) -> str:
    return f"it_{kind}_{sentence_id}_{code}"


EXTRA_FILE = Path(__file__).resolve().parents[2] / "content" / "respuestas_extra.json"


REVIEWED_ALTS_FILE = Path(__file__).resolve().parents[2] / "content" / "alt_revisadas.json"


@cache
def reviewed_alts() -> dict[str, list[str]]:
    """Otras traducciones correctas por id de oración, propuestas por un revisor IA y aprobadas por un segundo revisor independiente
    (2026-12-15). Solo sirven para ACEPTAR respuestas al escribir: no se enseñan."""
    if not REVIEWED_ALTS_FILE.exists():
        return {}
    return {k: v for k, v in json.loads(REVIEWED_ALTS_FILE.read_text(encoding="utf8")).items() if not k.startswith("_")}


@cache
def _extra() -> dict[str, list[str]]:
    """Respuestas correctas que la clave no traía, revisadas una por una (por id de ejercicio)."""
    if not EXTRA_FILE.exists():
        return {}
    return {k: v for k, v in json.loads(EXTRA_FILE.read_text(encoding="utf8")).items() if not k.startswith("_")}


@cache
def _cloze_notes() -> tuple[dict[str, str], frozenset[str]]:
    """(`_pistas`: qué añadir a la pista de un hueco cuya palabra nadie enseñó, `_sin_hueco`: huecos que no se pueden responder y no se hacen).
    El hueco no muestra la ayuda de palabras nuevas, y «El grifo está cerrado» no permite escribir «rubinetto» (barrido de la ronda 8)."""
    if not EXTRA_FILE.exists():
        return {}, frozenset()
    data = json.loads(EXTRA_FILE.read_text(encoding="utf8"))
    return data.get("_pistas", {}), frozenset(data.get("_sin_hueco", []))


def _with_extra(item: dict, key: str) -> dict:
    for a in _extra().get(item["id"], []):
        if a not in item[key]:
            item[key].append(a)
    return item


# «Vivir en» se dice abitare o vivere: las dos son correctas, y la clave trae solo la que usó el texto.
_ABITARE = {"abitare": "vivere", "abito": "vivo", "abiti": "vivi", "abita": "vive", "abitiamo": "viviamo", "abitate": "vivete", "abitano": "vivono"}
_VIVIR_ES = re.compile(r"\bviv(?:o|es|e|imos|en|ir)\b", re.IGNORECASE)


def _abitare_vivere(it: str) -> str | None:
    out = re.sub(r"\b(" + "|".join(_ABITARE) + r")\b", lambda m: (lambda w: w.capitalize() if m.group(1)[0].isupper() else w)(_ABITARE[m.group(1).lower()]), it, flags=re.IGNORECASE)
    return out if out != it else None


def _base(kind: str, sentence: dict, code: str | None) -> dict:
    d = {"id": item_id(kind, sentence["id"], code or "none"), "requires_server": False, "review_status": "validated",
         "sentence_id": sentence["id"]}
    if code:
        d["target_error_codes"] = [code]
    return d


def extra_wrong_text(it: str, calque: Calque) -> str | None:
    """Texto completo de un SEGUNDO distractor del mismo error (tercera opción), cuando el generador del código puede armar otro distinto del primero.
    Con dos opciones se acierta el 50 % por azar; con tres, el 33 %. Presente: otra persona del mismo verbo; vocabulario: otra palabra del tema;
    sonidos: otra grafía imposible. Los demás códigos quedan con dos opciones."""
    first = it[:calque.start] + calque.wrong + it[calque.end:]
    from pipeline.exercises import phonetics, present, vocab
    if calque.code in present.PRESENT_CODES:
        for f in present.FORMS.get(calque.correct.lower(), []):
            if f.code != calque.code:
                continue
            for step in (3, 1, 2, 4, 5):
                cand = f.forms[(f.person + step) % 6]
                if cand not in (f.forms[f.person], calque.wrong.lower()):
                    cand = cand.capitalize() if calque.correct[:1].isupper() else cand
                    return it[:calque.start] + cand + it[calque.end:]
        return None
    if calque.code in vocab.VOCAB_CODES:
        # Si lo que se pregunta no es la palabra del tema sino una expresión («fare la spesa»), otra palabra del tema da un disparate: «Vanno a moneta».
        topic = vocab.find_vocab(calque.code, it)
        if topic is None or tuple(topic[:2]) != (calque.start, calque.end):
            return None
        alt = vocab.second_replacement(calque.code, it)
        return it[:calque.start] + alt + it[calque.end:] if alt and alt.lower() != calque.wrong.lower() else None
    if calque.code in phonetics.RULES:
        text = phonetics.second_wrong(calque.code, it, calque.wrong)
        return text if text and text != first else None
    return None


# Errores que lo son por su forma, en cualquier frase: «in la», «piu», «cuginos», «giocado», «con io», «i occhi», «un spazzolino»,
# «esseranno», «ho andato», «mi ho alzato». Sirven de tercera opción en frases de otro tema. Quedan fuera los que en otra lectura
# dan italiano válido (otra persona del verbo, el imperativo, otra palabra del tema, el posesivo sin artículo).
CROSS_SAFE = ("ERR_PREP_ARTICLE_CONTRACTION", "ERR_ACCENT_TRANSFER", "ERR_PLURAL_FORMA", "ERR_PARTICIPIO_ES", "ERR_PP_PARTICIPI_IRREG",
              "ERR_PRONOME_TONICO", "ERR_ARTICLE_ALLOMORPH", "ERR_INDEFINITE_ARTICLE", "ERR_FUTURO_RADICE", "ERR_AUX_ESSERE", "ERR_REFLEXIVE_AUX")


def _no_accents(text: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", text.lower()) if unicodedata.category(c) != "Mn")


@cache
def _places() -> dict[str, int]:
    """Código → lugar de su lección en la ruta."""
    c = json.loads((Path(__file__).resolve().parents[2] / "schemas/data/course.json").read_text(encoding="utf8"))
    code = {u["id"]: u["codes"][0] for u in c["units"] if u.get("codes")}
    return {code[i]: k for k, i in enumerate(i for m in c["modules"] for i in m["units"]) if i in code}


def cross_wrong(it: str, calque: Calque) -> dict | None:
    """Tercera opción para los códigos sin segunda variante propia: la misma frase con OTRO error real del hispanohablante, en otro tramo.
    Con dos opciones se acierta el 50 % por azar. Devuelve la opción entera (con su código) o None si la frase no admite ninguno."""
    from pipeline.exercises.calques import find_calque
    for code in CROSS_SAFE:
        if code == calque.code:
            continue
        # «Poterei» en una lección anterior a la del futuro: había que adivinar una forma que nadie enseñó (lectura completa, 2026-12-26).
        if code == "ERR_FUTURO_RADICE" and _places().get(calque.code, 999) < _places()[code]:
            continue
        other = find_calque(code, it)
        # «Perché è stanco?» / «Perchè è stanco?» con «Fíjate en el verbo»: solo cambia la tilde, y la consigna mandaba a mirar a otro lado.
        if other and _no_accents(other.wrong) == _no_accents(it[other.start:other.end]):
            continue
        if other and not other.manual and not other.listen and (other.end <= calque.start or other.start >= calque.end):
            return {"text": it[:other.start] + other.wrong + it[other.end:], "correct": False, "error_code": code, "distractor_kind": other.kind}
    return None


# Palabritas que el hispanohablante escribe «a la española» sin darse cuenta. Ninguna de las formas españolas existe en italiano
# con ese uso; «no» solo vale como respuesta («No, grazie»), por eso no se toca al inicio de la frase.
_SPANISH_TWINS = (("non", "no"), ("di", "de"), ("in", "en"), ("il", "el"), ("che", "que"))
# Segunda tanda (2026-12-17): estas sí pueden abrir o cerrar la frase («Io sto venendo» → «Yo sto venendo»). Ninguna gemela es palabra
# italiana; quedan fuera «ma → pero» (pero es el peral), «dove → donde» (donde existe, literario), «sono → son» (son es apócope válida)
# y «mio → mi» (mi es el pronombre, y ese error tiene su propia unidad).
_SPANISH_TWINS_ANYWHERE = (("io", "yo"), ("è", "es"), ("e", "y"), ("per", "por"), ("anche", "también"), ("i", "los"), ("le", "las"),
                           ("quando", "cuando"), ("oggi", "hoy"), ("sempre", "siempre"), ("bene", "bien"), ("questo", "este"), ("questa", "esta"))


def sound_wrong(it: str, calque: Calque) -> str | None:
    """La frase con la palabra del tema escrita como suena mal (doble/simple, c/ch, g/gh, gn/ñ, gli/li): nunca una palabra real."""
    from pipeline.exercises import phonetics
    word = it[calque.start:calque.end]
    for code in ("ERR_CONSONANTE_DOPPIA", "ERR_C_G_PALATAL", "ERR_GN_Z_SPELLING", "ERR_GLI_PALATAL", "ERR_SC_PALATAL"):
        hit = phonetics.find_phonetic(code, word)
        if hit and hit[3].lower() != calque.wrong.lower():
            return it[:calque.start] + word[:hit[0]] + hit[3] + word[hit[1]:] + it[calque.end:]
    return None


def same_slot_spanish(it: str, calque: Calque) -> dict | None:
    """Tercera opción en el MISMO tramo: la palabra española tal cual. «Vivo a Roma» / «Vivo in Roma» / «Vivo en Roma»."""
    if calque.code == "ERR_PREP_PLACE" and calque.correct.lower() in ("a", "in") and calque.wrong.lower() != "en":
        twin = "En" if calque.correct[:1].isupper() else "en"
        return {"text": it[:calque.start] + twin + it[calque.end:], "correct": False, "error_code": "ERR_PAROLA_SPAGNOLA", "distractor_kind": "l1_calque"}
    return None


def spanish_word_wrong(it: str, calque: Calque) -> dict | None:
    """Último recurso de tercera opción: la misma frase con una sola palabrita cambiada por su gemela española, fuera del tramo del error."""
    def option(m: re.Match, twin: str) -> dict | None:
        if not (m.end() <= calque.start or m.start() >= calque.end):
            return None
        twin = twin.capitalize() if m.group(0)[:1].isupper() else twin
        return {"text": it[:m.start()] + twin + it[m.end():], "correct": False, "error_code": "ERR_PAROLA_SPAGNOLA", "distractor_kind": "l1_calque"}

    for word, twin in _SPANISH_TWINS:
        found = list(re.finditer(rf"(?<= ){word}(?= )", it))
        if len(found) == 1 and not re.search(rf"\b{twin}\b", it, re.IGNORECASE) and (opt := option(found[0], twin)):
            return opt
    for word, twin in _SPANISH_TWINS_ANYWHERE:
        found = list(re.finditer(rf"(?<![\w'’]){word}(?![\w'’])", it, re.IGNORECASE))
        if len(found) == 1 and not re.search(rf"(?<!\w){twin}(?!\w)", it, re.IGNORECASE) and (opt := option(found[0], twin)):
            return opt
    return None


# A quién se da la orden. Sin decirlo, la opción «falsa» es italiano válido: «Vengano giù!» es la orden a personas de usted y
# «Beve il tuo vino.» es «él bebe» (revisión simulada 2026-12-22: 74 órdenes de voi, 34 de tu y 16 negativas).
ORDER_TO = {"ERR_IMPERATIVO_VOI": "Es una orden a varios amigos (voi).", "ERR_IMPERATIVO_FORMA": "Es una orden a un amigo (tu).",
            "ERR_IMPERATIVO_NEG": "Es una orden a un amigo (tu)."}


def _choice_prompt(calque: Calque, it: str = "") -> str:
    if calque.listen:
        return "Escucha la frase y elige cómo se escribe."
    # Con otra palabra del tema («gatto» / «cane») las dos frases son italiano correcto: se pregunta cuál dice lo del español.
    # «Non piove ancora» («todavía no llueve») también: solo lo descarta lo que se quiere decir.
    if calque.kind in ("different_word", "aspect_mismatch"):
        return "¿Cuál dice esto en italiano?" + (f" {ORDER_TO[calque.code]}" if calque.code in ORDER_TO else "")
    from pipeline.exercises.focus import FOCUS
    if calque.code == "ERR_IMPERATIVO_NEG" and re.search(r"[aei]te$", it[calque.start:calque.end]):   # «Non parlate!»
        return f"¿Cuál es la frase correcta en italiano? {ORDER_TO['ERR_IMPERATIVO_VOI']}"
    focus = FOCUS.get(calque.code)   # dónde mirar, sin decir la regla
    return "¿Cuál es la frase correcta en italiano?" + (f" {ORDER_TO[calque.code]}" if calque.code in ORDER_TO else f" Fíjate en {focus}." if focus else "")


def build_choice(sentence: dict, calque: Calque, seed: int) -> dict | None:
    it = sentence["it"]
    # «C'era una volta...»: la frase queda abierta y «C'erano una volta...» también puede seguir bien («… tre fratelli»).
    if calque.kind == "morphological" and it.rstrip().endswith(("...", "…")):
        return None
    good = {"text": it, "correct": True}
    bad = {"text": it[:calque.start] + calque.wrong + it[calque.end:], "correct": False,
           "error_code": calque.code, "distractor_kind": calque.kind}
    options = [bad, good] if seed % 2 else [good, bad]
    extra = extra_wrong_text(it, calque)
    if calque.listen and calque.kind == "different_word" and (sound := sound_wrong(it, calque)):
        # Escuchar y elegir: la tercera opción es la MISMA palabra mal escrita según cómo suena, no otra palabra del tema. Con dos palabras
        # distintas se elegía por el significado sin oír bien (diagnóstico 2026-12-17, H-3; tarea 3.9).
        options.insert((seed + 1) % 3, {"text": sound, "correct": False, "error_code": calque.code, "distractor_kind": "morphological"})
    elif extra:
        # «Mangio quindi leggo» es italiano correcto que dice otra cosa: como «otra palabra», la app muestra el español y se puede decidir
        # (barrido de la ronda 19). Con la etiqueta del calco pedía «la frase correcta» entre dos correctas.
        kind = "different_word" if calque.code.startswith("ERR_VOC_") else calque.kind
        options.insert((seed + 1) % 3, {"text": extra, "correct": False, "error_code": calque.code, "distractor_kind": kind})
    elif not calque.listen and calque.kind != "different_word":   # al oír, o entre dos palabras del tema, un error de otro tipo se descarta solo
        third = cross_wrong(it, calque) or same_slot_spanish(it, calque) or spanish_word_wrong(it, calque)
        if third:
            options.insert((seed + 1) % 3, third)
    # Dos opciones que solo cambian en la mayúscula («schenda» / «Schenda») son la misma: queda una.
    seen: set[str] = set()
    options = [o for o in options if o["text"].lower() not in seen and not seen.add(o["text"].lower())]
    # Lugar al azar, fijo por ejercicio: con el turno por `seed`, en alguna prueba la correcta caía casi siempre primera (u84: 8 de 10).
    random.Random(zlib.crc32(f"{calque.code}:{sentence['id']}".encode())).shuffle(options)
    item = {**_base("choice", sentence, calque.code), "type": "choice_l1_distractor",
            "prompt_es": _choice_prompt(calque, it), "options": options}
    if calque.listen:
        item["listen"] = True
    return item


def build_cloze(sentence: dict, calque: Calque) -> dict | None:
    if re.search(rf"(?<!\w){re.escape(calque.correct)}(?!\w)", calque.wrong):  # el calco solo agrega palabras («a Maria»): el hueco no evaluaría el error (manca → mancano sí sirve)
        return None
    it = sentence["it"]
    answers = [calque.correct]
    if calque.correct.lower() == "quello" and re.match(r"\s+che\b", it[calque.end:]):   # «lo que» → quello che o ciò che
        answers.append("ciò")
    if hint_gives_answer(sentence["es"], answers):   # «Mi piace il ___ brasiliano» con la pista «Me gusta el clima…»: se copia sin saber italiano
        return None
    hints, unanswerable = _cloze_notes()
    base = _base("cloze", sentence, calque.code)
    if base["id"] in unanswerable:
        return None
    hint = f"{sentence['es']} · {hints[base['id']]}" if base["id"] in hints else sentence["es"]
    return _with_extra({**base, "type": "cloze",
                        "text": it[:calque.start] + "___" + it[calque.end:], "answers": answers, "hint_es": hint}, "answers")


_WORD = re.compile(r"[^\W\d_]+")


def _words(text: str) -> list[str]:
    return [w.lower() for w in _WORD.findall(text)]


def hint_gives_answer(hint_es: str, answers: list[str]) -> bool:
    """La pista en español trae, como palabra suelta, lo mismo que hay que escribir (cognado idéntico o palabra igual en los dos idiomas):
    copiarla acierta sin saber italiano, así que ese hueco no mide nada."""
    hint = set(_words(hint_es))
    return any(w and all(x in hint for x in w) for w in map(_words, answers))


def _same(a: str, b: str) -> bool:
    return a.strip().replace("’", "'").lower() == b.strip().replace("’", "'").lower()


def widen_cloze(items: list[dict], alts: dict[str, list[str]]) -> list[dict]:
    """Amplía la clave de los huecos solo con respuestas atestiguadas (no inventa): (1) la palabra que pone en ese mismo marco otra
    traducción de la oración (Tatoeba o la lista revisada); (2) la de otro hueco con el mismo marco y la misma pista
    («___? C'è nessuno?» → Ciao / Salve). Devuelve la lista sin los huecos cuya pista pasa a traer una respuesta."""
    def add(item: dict, answer: str) -> None:
        if not any(_same(answer, a) for a in item["answers"]):
            item["answers"].append(answer.strip())

    groups: dict[tuple[str, str], list[dict]] = defaultdict(list)
    for it in items:
        if it.get("type") != "cloze":
            continue
        before, after = it["text"].split("___")
        frame = re.compile(re.escape(before) + r"(.+)" + re.escape(after))
        for alt in alts.get(it.get("sentence_id", ""), []):
            m = frame.fullmatch(alt.replace("’", "'"))
            if m and len(m.group(1).split()) <= 3 and not re.search(r"\d", m.group(1)):   # «18» por «diciotto» no: hay que escribir la palabra
                add(it, m.group(1))
        groups[(it["text"], it.get("hint_es", ""))].append(it)
    for group in groups.values():
        own = [list(it["answers"]) for it in group]
        for it in group:
            for answers in own:
                for a in answers:
                    add(it, a)
    return [it for it in items if it.get("type") != "cloze" or not hint_gives_answer(it.get("hint_es", ""), it["answers"])]


_COURTESY = {"Lei", "La", "Le", "Suo", "Sua", "Suoi", "Sue", "Loro", "Voi", "Vi", "Ella"}   # el trato de usted se escribe a veces con mayúscula en medio de la frase: no son nombres propios
_CLOSE = re.compile(r"[.?!…]+$")
_BARE = re.compile(r"^[\W_]+|[\W_]+$")


def _proper_from(texts) -> set[str]:
    """Palabras que aparecen con mayúscula en medio de una oración (Tom, Roma, Italia): al ordenar conservan la mayúscula aunque vayan primero."""
    out: set[str] = set()
    for t in texts:
        prev = ""
        for i, tok in enumerate(t.split()):
            bare = _BARE.sub("", tok)
            if i and len(bare) > 1 and bare[:1].isupper() and tok[:1].isalpha() and prev[-1:] not in ".?!…:\"»“":
                out.add(bare)
            prev = tok
    return out


@cache
def proper_words() -> frozenset[str]:
    root = Path(__file__).resolve().parents[2] / "content"
    texts = [s["it"] for f in sorted(glob.glob(str(root / "sentences" / "*.json"))) for s in json.loads(Path(f).read_text(encoding="utf8"))]
    for f in sorted(glob.glob(str(root / "readings" / "*.json"))):
        data = json.loads(Path(f).read_text(encoding="utf8"))
        texts += [s["it"] for r in (data if isinstance(data, list) else [data]) for s in r.get("sentences", []) if s.get("it")]
    return frozenset(_proper_from(texts))


def reorder_parts(it: str, proper=None) -> tuple[list[str], str] | None:
    """Fichas para «ordena las palabras» y signo de cierre aparte. La primera palabra va en minúscula (salvo nombre propio o sigla) y el
    signo final se quita de la última: así ninguna ficha delata su lugar por la forma. None si el texto trae dos oraciones."""
    words = it.split()
    end = ""
    if len(words) > 1 and _CLOSE.fullmatch(words[-1]):   # signo separado por un espacio («… bianca ?»)
        end = words.pop()
    if not words or any(_CLOSE.search(w.rstrip("\"»”")) for w in words[:-1]):
        return None
    proper = proper_words() if proper is None else proper
    m = _CLOSE.search(words[-1])
    if m and m.start() and not end:
        end, words[-1] = m.group(0), words[-1][:m.start()]
    first = words[0]
    acronym = first.isupper() and sum(c.isalpha() for c in first) > 1
    if first[:1].isupper() and not acronym and (_BARE.sub("", first) not in proper or first in _COURTESY):
        words[0] = first[0].lower() + first[1:]
    return words, end


def attested_orders(sentences: list[dict], proper=None) -> dict[tuple[str, ...], list[list[str]]]:
    """Órdenes de palabras que existen como oración del corpus, agrupados por su conjunto de fichas: «Ci sono molti fiori nel giardino» y
    «Nel giardino ci sono molti fiori» son la misma bolsa de palabras, así que cada ejercicio acepta también el otro orden."""
    out: dict[tuple[str, ...], list[list[str]]] = defaultdict(list)
    for s in sentences:
        parts = reorder_parts(s["it"], proper)
        if parts and parts[0] not in out[tuple(sorted(parts[0]))]:
            out[tuple(sorted(parts[0]))].append(parts[0])
    return {k: v for k, v in out.items() if len(v) > 1}


def _same_tokens(words: list[str], answer: list[str]) -> list[str] | None:
    """`words` escrito con las fichas de `answer`, o None si no son las mismas palabras. No cuentan la mayúscula ni la coma: «A Londra tutto è caro»
    y «Oggi fa molto caldo, no?» no se reconocían porque la ficha era «a» o «oggi,»."""
    key = lambda w: w.lower().rstrip(",").replace("’", "'")   # noqa: E731
    left, out = list(answer), []
    for w in words:
        token = next((t for t in left if t == w), None) or next((t for t in left if key(t) == key(w)), None)
        if token is None:
            return None
        left.remove(token)
        out.append(token)
    return None if left else out


def build_reorder(sentence: dict, seed: int, code: str | None = None, proper=None, orders: dict | None = None, alts: list[str] | None = None) -> dict | None:
    parts = reorder_parts(sentence["it"], proper)
    if not parts:
        return None
    answer, end = parts
    if not 3 <= len(answer) <= 9 or len(set(answer)) < 2:
        return None
    rng = random.Random(zlib.crc32(f"{seed}:{sentence['id']}".encode()))
    tokens = answer[:]
    while tokens == answer:
        rng.shuffle(tokens)
    alt = [o for o in (orders or {}).get(tuple(sorted(answer)), []) if o != answer]
    # Las traducciones que ya se aceptan al escribir valen también al ordenar, si usan las mismas fichas («Ieri ho conosciuto Ken»).
    for text in alts or []:
        other = reorder_parts(text, proper)
        order = _same_tokens(other[0], answer) if other else None
        if order and order != answer and order not in alt:
            alt.append(order)
    alt += [o for o in natural_orders(answer) if o not in alt]
    return {**_base("reorder", sentence, code), "type": "reorder",
            "prompt_es": f"Ordena las palabras: «{sentence['es']}»", "tokens": tokens, "answer": answer, "end": end,
            **({"alt_answers": alt} if alt else {})}


def build_translate(sentence: dict, code: str | None = None) -> dict:
    accepted = [sentence["it"]]
    if _VIVIR_ES.search(sentence["es"]) and (alt := _abitare_vivere(sentence["it"])):
        accepted.append(alt)
    accepted += [a for a in reviewed_alts().get(sentence["id"], []) if a not in accepted]
    return _with_extra({**_base("translate", sentence, code), "type": "translate_es_it",
                        "source_es": sentence["es"], "accepted_it": accepted}, "accepted_it")


_GLOSS_NOTE = re.compile(r"\s*\((?:no |eso ).*\)$")   # «ancho (no es «largo»: eso es lungo)»: la aclaración delataba la respuesta


def build_meaning(sentence: dict, correct_text: str, code: str, gloss: str, others: tuple[str, str], seed: int) -> dict:
    """Vocabulario: «¿qué significa X?» con la glosa correcta y dos de otras palabras del tema (errores por construcción).
    Si la palabra es un falso amigo, una de las dos falsas es lo que el hispanohablante cree que significa (burro → «el burro»)."""
    from pipeline.exercises.vocab import gloss_in, still_wrong, traps
    gloss = _GLOSS_NOTE.sub("", gloss_in(correct_text, sentence.get("es", ""), gloss))
    others = tuple(_GLOSS_NOTE.sub("", g) for g in still_wrong(others, gloss, code))
    trap = traps().get(correct_text.lower())
    wrong = [{"text": g, "correct": False, "error_code": code, "distractor_kind": "different_word"} for g in others if g != gloss]
    if trap and trap != gloss:
        wrong = [w for w in wrong if w["text"] != trap][:1] + [{"text": trap, "correct": False, "error_code": code, "distractor_kind": "l1_calque"}]
    options = [{"text": gloss, "correct": True}] + wrong
    rng = random.Random(zlib.crc32(f"{seed}:{sentence['id']}".encode()))
    rng.shuffle(options)
    return {**_base("meaning", sentence, code), "type": "choice_l1_distractor",
            "prompt_es": f"En «{sentence['it']}», ¿qué significa «{correct_text.lower()}»?", "options": options}
