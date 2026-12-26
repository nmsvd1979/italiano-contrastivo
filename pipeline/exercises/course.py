"""Ruta guiada: reparte las oraciones utilizables de cada unidad en los pasos del ciclo (descubre, práctica, escucha, prueba).
La prueba usa oraciones reservadas (no aparecen en Práctica); todo es determinista."""
import functools
import json
import re
from collections import Counter
from pathlib import Path

import yaml

from pipeline import config
from pipeline.audit_rules import _A2_CONGIUNTIVO, italian_issue, length_issue, spanish_issue
from pipeline.exercises import vocab
from pipeline.exercises.calques import find_calque
from pipeline.exercises.capsules import usable_sentences
from pipeline.exercises.difficulty import grammar_load
from pipeline.exercises.promised import PROMISED, TABLE_ROWS, promised_form

TEST_SIZE = 6
LARGE_TEST_SIZE = 8   # unidades con suficientes oraciones: una prueba de 6 frases deja pasar demasiado por azar o autoaprobación
LARGE_UNIT = 34
DISCOVER_SIZE = 4
LISTEN_SIZE = 8
MIN_USABLE = TEST_SIZE + 12  # prueba + práctica mínima


def load_course() -> dict:
    return json.loads((config.ROOT / "schemas" / "data" / "course.json").read_text(encoding="utf8"))


A1_LEVELS = ("A1", "A1+")
A2_B1_MAX_WORDS = 10   # una frase que el estimador marca B1 solo entra a una unidad A2 si es corta (el estimador marca B1 el `ne` y las frases largas)
# Lo que el filtro rechaza siempre (condicional, imperativo formal, combinados) pero que una cápsula concreta de A2 sí enseña.
ALLOW_BY_CODE = {
    "ERR_FUTURO_RADICE": {"condizionale"},
    "ERR_CONDIZIONALE_PERSONA": {"condizionale"},
    "ERR_VOC_VORREI": {"condizionale"}, "ERR_ACCENT_TRANSFER": {"condizionale"},   # «vorremmo» se enseña ahí como fórmula de cortesía
    "ERR_IMPERATIVO_LEI": {"imperativo_formale"}, "ERR_VOC_DIREZIONI": {"imperativo_formale"},   # «giri», «vada dritto»: así te indican el camino
    "ERR_CLITIC_CI": {"combinati"},
    "ERR_SI_IMPERSONALE": {"metalinguistica"}, "ERR_SE_SI": {"metalinguistica"},   # «Come si dice?» es de lo que la lección enseña
}


SOUND_CODES = {"ERR_C_G_PALATAL", "ERR_SC_PALATAL", "ERR_GLI_PALATAL", "ERR_GN_Z_SPELLING", "ERR_CONSONANTE_DOPPIA"}
SOUND_MAX_WORDS = 7  # las unidades de sonidos son lo primero que ve un principiante: frases cortas, sin gramática que aún no vio
_ENCLITIC = re.compile(r"\b\w{3,}(?:ar|er|ir|ur|rr)(?:ci|ne|lo|la|li|le|gli|ce|cela|cene|glielo)\b|\b(?:farcela|cela|cene)\b|\bce (?:la|ne)\b", re.I)  # «pensarci», «vederlo», «farcela» (sin los reflexivos -si/-mi, que sí se enseñan)
_AUX_ESSERE_PP = re.compile(r"\b(?:sono|sei|è|siamo|siete)\s+(?:stat[oiae]|andat[oiae]|venut[oiae]|nat[oiae]|arrivat[oiae]|usc[ie]t[oiae]|partit[oiae]|rimast[oiae]|diventat[oiae]|morti|morto|morta)\b|\b(?:mi|ti|si|ci|vi)\s+(?:sono|sei|è|siamo|siete)\s+\w+(?:at|it|ut)[oaie]\b", re.I)  # passato prossimo con essere: A2 (u08)


# Las unidades del primer módulo (saludos y el primer sonido, c/g) son lo que ve alguien que no sabe nada: solo palabras frecuentes y poca
# gramática (revisión 2026-12-21: «I ratti abbondano nella discarica municipale» en u18, «Grazie per quello che stai facendo!» en u37).
# Solo esas dos: en las demás unidades de sonidos el filtro quitaba justo las palabras que enseñan (scendi, scioglie) y u19 quedaba sin práctica.
BEGINNER_CODES = {"ERR_C_G_PALATAL", "ERR_VOC_SALUTI"}
BEGINNER_MAX_LOAD = 2
_WORD = re.compile(r"[a-zàèéìíòóùú]+", re.I)


@functools.cache
def _frequent() -> frozenset[str]:
    """Las 6.000 formas más frecuentes de Tatoeba y el vocabulario A1 que la app enseña («buonanotte» no es frecuente en Tatoeba)."""
    words = set(json.loads((config.ROOT / "pipeline" / "vocab" / "frecuentes_it.json").read_text(encoding="utf8")))
    for rows in yaml.safe_load((config.ROOT / "pipeline" / "vocab" / "vocab_a1.yaml").read_text(encoding="utf8"))["topics"].values():
        words |= {w.lower() for row in rows for w in _WORD.findall(row.split("|")[0])}
    return frozenset(words)


def rare_words(it: str) -> list[str]:
    """Palabras fuera de las 6.000 más frecuentes de Tatoeba. Los nombres propios (mayúscula que no abre la frase) no cuentan."""
    out = []
    for m in _WORD.finditer(it):
        w = m.group()
        if w[0].isupper() and m.start() > 0 and it[:m.start()].rstrip()[-1:] not in ".?!\"«":
            continue
        if w.lower() not in _frequent():
            out.append(w)
    return out


_OPENER = re.compile(r"^(?:(?:mi\s+)?scus[ia]|grazie|ciao|salve|buongiorno|buonasera|prego)\W+", re.I)


def beginner_ok(it: str) -> bool:
    """Sin palabras raras, sin «stare + gerundio» y con poca gramática. La fórmula que abre la frase («Scusi,», «Grazie,») y las
    comas no suman: «Scusi, dove sono le uova?» es una frase de principiante."""
    body = _OPENER.sub("", it)
    return not rare_words(it) and grammar_load(body) - body.count(",") <= BEGINNER_MAX_LOAD and not _PROGRESSIVE.search(it)


_PROGRESSIVE = re.compile(r"\b(?:sto|stai|sta|stiamo|state|stanno)\s+\w+(?:ando|endo)\b", re.I)
REPEATED_NAMES = re.compile(r"\b(Tom|Mary)\b")
_IMPF_ARE = re.compile(r"\b(?!schiava\b)\w{4,}(?:ava|avano|avamo)\b", re.I)   # imperfetto de verbos en -are con raíz de 4 letras o más (no «brava», «lava», «ottava»)


def fit_for_level(s: dict, level: str, code: str | None = None) -> bool:
    """En unidades A1 solo entran oraciones que pasan el prefiltro de auditoría (sin tiempos de A2+, demasiado largas, temas
    inadecuados). Antes la prueba tomaba las oraciones más largas y difíciles, y a A1 llegaban imperfetto, congiuntivo y frases de 20 palabras."""
    if level == "A2":
        if s.get("cefr_estimate") in ("B2", "C1", "C2"):
            return False
        if s.get("cefr_estimate") == "B1" and len(s["it"].split()) > A2_B1_MAX_WORDS:
            return False
        return not (italian_issue(s["it"], "A2", ALLOW_BY_CODE.get(code or "", set())) or spanish_issue(s.get("es")) or length_issue(s["it"], s.get("es")))
    if level not in A1_LEVELS:
        return True
    if _ENCLITIC.search(s["it"]) or (_AUX_ESSERE_PP.search(s["it"]) and code != "ERR_AUX_ESSERE") or (code in SOUND_CODES and len(s["it"].split()) > SOUND_MAX_WORDS):  # «pensarci», «farcela»: pronombres enclíticos y ci/ne son de A2+
        return False
    if code in BEGINNER_CODES and not beginner_ok(s["it"]):
        return False
    if _A2_CONGIUNTIVO.search(s["it"]):   # presente de subjuntivo («benché sia», «prima che»): B1, el prefiltro de A1 solo veía el imperfecto
        return False
    if _IMPF_ARE.search(s["it"]):         # «portava», «abbreviavano»: el prefiltro solo conoce el imperfetto de una lista de verbos
        return False
    return not (italian_issue(s["it"], "A1", ALLOW_BY_CODE.get(code or "", set())) or spanish_issue(s.get("es")) or length_issue(s["it"], s.get("es")))


def test_rank(s: dict, level: str) -> int | None:
    """Aptitud de una frase para la PRUEBA de una unidad A1: 0 = A1 (preferida), 1 = A2 (solo para completar, p. ej. en u58, donde el estimador
    marca A2 el propio passato prossimo), None = B1 o más (nunca). La práctica admite algo de A2 como entrada, pero la prueba mide lo que la
    unidad enseñó (auditoría 2026-11-25: 65 frases A2/B1 en las pruebas A1, como «Io ne ho visti tantissimi di concerti»)."""
    if level == "A2":   # en A2 la prueba prefiere frases A1/A2; B1 corto solo para completar; nunca B2
        est = s.get("cefr_estimate", "A1")
        return 0 if est in ("A1", "A2") else 1 if est == "B1" and len(s["it"].split()) <= A2_B1_MAX_WORDS else None
    if level not in A1_LEVELS:
        return 0
    return {"A1": 0, "A2": 1}.get(s.get("cefr_estimate", "A1"))


def _target_form(code: str, s: dict) -> str:
    """Lo que la lección enseña dentro de la frase («ci», «chiuso», «accanto a»), en minúsculas."""
    c = find_calque(code, s["it"])
    if not c:
        return ""
    if code == "ERR_SPAZIO_PREP":   # lo marcado es solo «a»; lo que varía es la expresión: accanto, di fronte, in fondo…
        return " ".join(s["it"][:c.start].split()[-1:]).lower() + " " + s["it"][c.start:c.end].lower()
    return s["it"][c.start:c.end].lower().strip()


_SUBJECT = re.compile(r"\b(?:io|tu|lui|lei|noi|voi|loro)\b ?", re.I)


def same_sentence(it: str) -> str:
    """La frase sin sujeto, signos ni mayúsculas, para reconocer dos que son la misma."""
    return " ".join(re.findall(r"\w+", _SUBJECT.sub("", it).lower()))


PRACTICE_POOL_MIN = 25   # frases que la práctica de una lección debe tener para dos tandas y la reserva


def spread_forms(items: list[dict], code: str) -> list[dict]:
    """Reordena sin quitar nada: da vueltas por las formas que enseña la lección, y en cada vuelta toma la frase más fácil de cada una. Con el
    orden por dificultad, «participios irregulares» mostraba cuatro veces «chiesto» y la rutina casi no traía «ci» ni «vi», aunque la prueba los
    pedía (docs/loop/ronda-00-profesor.md, C2)."""
    groups: dict[str, list[dict]] = {}
    for s in items:
        groups.setdefault(_target_form(code, s), []).append(s)
    order = sorted(groups.values(), key=len, reverse=True)   # las formas más frecuentes primero: si hay más formas que ejercicios, que falten las raras
    return [g[k] for k in range(max(map(len, order), default=0)) for g in order if k < len(g)]


def _test_by_word(rest: list[dict], code: str, level: str, late: frozenset[str], n_test: int) -> set[int]:
    """Prueba de una lección de vocabulario: una frase por palabra del tema, empezando por las que tienen más frases (así la palabra también se
    practica). Repartida solo por dificultad, la de saludos preguntaba tres veces «grazie» y ningún «ciao» ni «buonasera»
    (docs/loop/ronda-02-principiante.md, G1)."""
    groups: dict[str, list[int]] = {}
    for i, s in enumerate(rest):
        if test_rank(s, level) == 0 and s["id"] not in late:   # las de un nivel más solo completan, como en las demás lecciones
            groups.setdefault(_target_form(code, s), []).append(i)
    words = sorted((g for g in groups.values() if len(g) >= 2), key=len, reverse=True)   # con una sola frase no quedaría ninguna para practicarla
    return {g[len(g) // 2] for g in words[:n_test]}


FIRST_SESSION = 24   # ejercicios que hace casi todo el mundo; el segundo intento de la prueba toma las últimas frases de la práctica


def _by_form(items: list[dict], code: str) -> dict[str, list[dict]]:
    """Forma prometida → sus frases, en el orden de `PROMISED`."""
    found = [(promised_form(code, s["it"]), s) for s in items]
    return {name: group for name, _ in PROMISED.get(code, ()) if (group := [s for f, s in found if f == name])}


AT_LEAST = {"ERR_AUX_ESSERE": {"ho camminato": 2}, "ERR_COMPARATIVE_DI": {"che": 2}, "ERR_COLLOCATION_CALQUE": {"rendersi conto": 2},
            # Con una de ocho se aprobaba usando siempre la otra forma (docs/loop/ronda-22-profesor.md, I4).
            "ERR_PP_AUSILIARE": {"con avere": 3}, "ERR_PP_VS_IMPERFETTO": {"pasó": 3}, "ERR_POSSESSIVE_ARTICLE": {"parentesco sin artículo": 2}, "ERR_PRIMA_DI": {"prima di uscire": 3}}   # da nombre a la lección y salía en una de ocho preguntas (docs/loop/ronda-14-profesor.md, I11)


def cover_promised(chosen: list[dict], spare: list[dict], code: str, practised: list[dict] = (), sole: frozenset[str] = frozenset()) -> list[dict]:
    """Cambia lo mínimo de `chosen` (una prueba) para que pregunte cada forma que promete la meta y que ninguna ocupe más de la mitad si hay otras.
    `spare`: frases que se pueden usar en su lugar. De cada forma queda siempre alguna para practicarla, en `spare` o en `practised` («Descubre»)."""
    if code not in PROMISED:
        return chosen
    out, spare = list(chosen), list(spare)
    kept = Counter(promised_form(code, s["it"]) for s in practised)
    key = lambda s: promised_form(code, s["it"]) or "otra: " + _target_form(code, s)   # noqa: E731

    def full() -> bool:
        """Dos frases de A2 en una prueba de A1: por variar más la forma no entra una tercera."""
        levels = Counter(s.get("cefr_estimate") for s in out)
        return levels["A2"] >= 2 and levels["A1"] > len(out) // 2

    def swap(name: str, victims: list[dict]) -> None:
        old = victims[-1]
        fine = [s for s in groups[name] if s["id"] not in sole] or groups[name]
        if full():
            fine = [s for s in fine if s.get("cefr_estimate") == old.get("cefr_estimate")] or fine
        new = fine[len(fine) // 2]
        out[out.index(old)] = new
        spare[spare.index(new)] = old

    for name, _ in PROMISED[code]:
        groups = _by_form(spare, code)
        if any(key(s) == name for s in out) or not groups.get(name) or len(groups[name]) + kept[name] < 2:
            continue
        count = Counter(map(key, out))
        extra = [s for s in out if key(s).startswith("otra: ") or count[key(s)] > 1]
        if not extra:
            break
        swap(name, [s for s in extra if count[key(s)] == max(count[key(x)] for x in extra)])
    for name, least in AT_LEAST.get(code, {}).items():
        while (count := Counter(map(key, out)))[name] < least and len(out) >= 2 * least and len(_by_form(spare, code).get(name, ())) + kept[name] >= 2 and _by_form(spare, code).get(name):
            top, groups = next(f for f, _ in count.most_common() if f != name), _by_form(spare, code)
            swap(name, [s for s in out if key(s) == top])
    for name, _ in PROMISED[code]:   # si la prueba se quedó con todas las de una forma, una vuelve a la práctica: no se pregunta lo que no se practicó
        count, groups = Counter(map(key, out)), _by_form(spare, code)
        others = [f for f, g in groups.items() if f != name and len(g) + kept[f] >= 2]
        if count[name] >= 2 and not groups.get(name) and others:
            swap(min(others, key=lambda f: count[f]), [s for s in out if key(s) == name])
    while True:
        count, groups = Counter(map(key, out)), _by_form(spare, code)
        top, n = count.most_common(1)[0]
        others = [f for f, g in groups.items() if f != top and len(g) + kept[f] >= 2 and count[f] + 1 < n and (not full() or any(s.get("cefr_estimate") == "A1" and s["id"] not in sole for s in g))]
        if n <= max(2, len(out) // 2) or not others:
            return out
        swap(min(others, key=lambda f: count[f]), [s for s in out if key(s) == top])


MOST = 0.4   # de la primera sesión, lo más que ocupa una sola forma si hay frases de las otras


def _balanced(window: list[dict], pool: list[dict], code: str, seen: Counter) -> list[dict]:
    """Ninguna forma llena la primera sesión mientras otra que pregunta la prueba casi no sale: en «sono andato» 18 de 24 ejercicios eran con «sei»,
    y en «già, ancora, appena» 17 eran «non… più» (docs/loop/ronda-20-profesor.md, I3). Se cambia la última de la forma que sobra por una de la que falta."""
    out, inside, groups = list(window), {s["id"] for s in window}, _by_form(pool, code)
    form = lambda s: promised_form(code, s["it"])   # noqa: E731
    while True:
        count = Counter(filter(None, map(form, out)))
        if not count:
            return out
        top, n = count.most_common(1)[0]
        ready = {f: free for f, g in groups.items() if f != top and count[f] + seen[f] + 1 < n and (free := [s for s in g if s["id"] not in inside])}
        if n <= MOST * len(out) or not ready:
            return out
        new = ready[min(ready, key=lambda f: count[f] + seen[f])][0]
        at = max(i for i, s in enumerate(out) if form(s) == top)
        inside = inside - {out[at]["id"]} | {new["id"]}
        out[at] = new


def promised_first(pool: list[dict], code: str, late: frozenset[str], n_test: int) -> list[dict]:
    """Práctica en la que cada forma prometida sale dos veces (o las que haya) entre los primeros ejercicios, y en la que las últimas frases, que son
    el segundo intento de la prueba, también las cubren."""
    if code not in PROMISED:
        return pool
    head, rest = pool[:DISCOVER_SIZE], pool[DISCOVER_SIZE:]
    seen = Counter(promised_form(code, s["it"]) for s in head)
    room = FIRST_SESSION - DISCOVER_SIZE
    groups = _by_form([s for s in rest if s["id"] not in late], code)
    per_form = 2 if 2 * len(groups) <= room else 1
    must = [g[k] for k in range(per_form) for f, g in groups.items() if k < len(g) and seen[f] + k < per_form]
    window = rest[:room]
    missing = [s for s in must if s not in window]
    if missing:
        keep = [s for s in window if s in must]
        window = [s for s in window if s in must or (len(keep) + len(missing) < room and not keep.append(s))]
        for k, s in enumerate(missing):   # repartidas, no todas al final
            window.insert(min(len(window), 1 + k * max(2, room // len(missing))), s)
    window = _balanced(window, [s for s in rest if s["id"] not in late], code, seen)
    used = {s["id"] for s in window}
    after = [s for s in rest if s["id"] not in used]
    ready = [s for s in after if s["id"] not in late]
    if len(ready) > n_test:
        tail = cover_promised(ready[-n_test:], ready[:-n_test], code, head + window)
        last = {s["id"] for s in tail}
        after = [s for s in after if s["id"] not in last] + tail
    return head + window + after


def _es_key(s: dict) -> str:
    return " ".join(re.findall(r"\w+", (s.get("es") or s["id"]).lower()))


def assign_parts(usable: list[dict], codes: list[str], level: str = "A1", late: frozenset[str] = frozenset(), sole: frozenset[str] = frozenset(),
                 shown: frozenset[str] = frozenset()) -> dict:
    """`usable` viene de la más fácil a la más difícil. «Descubre» = las más fáciles; la prueba (reservada) se reparte
    de forma pareja por todo el resto (solo entre las aptas para prueba), para medir la dificultad real de la unidad y no solo su extremo más duro."""
    n_test = LARGE_TEST_SIZE if len(usable) >= LARGE_UNIT else TEST_SIZE
    usable = [s for s in usable if s["id"] not in late] + [s for s in usable if s["id"] in late]   # `late`: usan algo que aún no se enseñó
    if codes[0] in PROMISED:   # los ejemplos del comienzo muestran formas distintas: con las cuatro más cortas, «un» se gastaba entero ahí
        first, forms = [], set()
        if codes[0] in TABLE_ROWS:   # dos de lo básico, con palabras distintas si se puede
            base = [s for s in usable if s["id"] not in late and not promised_form(codes[0], s["it"])]
            first = base[:1] + ([s for s in base[1:] if _target_form(codes[0], s) != _target_form(codes[0], base[0])] or base[1:])[:1]
        typical = TYPICAL_WRONG.get(codes[0], {})   # primero las que muestran un error que de verdad sale del español («viengo»)
        for s in sorted(usable, key=lambda s: bool(typical) and _target_form(codes[0], s) not in typical):
            form = promised_form(codes[0], s["it"]) if s["id"] not in late else None
            if form and form not in forms and len(first) < DISCOVER_SIZE:
                first.append(s)
                forms.add(form)
        lead = {s["id"] for s in first}
        many = Counter(promised_form(codes[0], s["it"]) for s in usable)
        others = [s for s in usable if s["id"] not in lead]
        others.sort(key=lambda s: many[promised_form(codes[0], s["it"])] <= 3)   # lo que se repite completa los ejemplos; lo escaso queda para la prueba
        take = DISCOVER_SIZE - len(first)
        filler = {s["id"] for s in others[:take]}
        usable = first + others[:take] + [s for s in usable if s["id"] not in lead and s["id"] not in filler]
    rest = usable[DISCOVER_SIZE:]
    picked: set[int] = set()
    if codes[0] in vocab.VOCAB_CODES:
        picked = _test_by_word(rest, codes[0], level, late, n_test)
    for rank in (0, 1):  # primero se reparte entre las A1; si no alcanzan, se completa con A2
        eligible = [i for i, s in enumerate(rest) if i not in picked and test_rank(s, level) == rank and s["id"] not in late]
        want = min(n_test - len(picked), len(eligible))
        if want > 0:
            step = len(eligible) / want
            picked |= {eligible[int(step * k + step / 2)] for k in range(want)}
    test, taken = [], set()
    fallback = [i for i, s in enumerate(rest) if i not in picked and test_rank(s, level) == 0 and s["id"] not in late]
    for i in sorted(picked):   # dos frases con el mismo español («Tengo hambre»: Ho fame / Io ho fame) son la misma pregunta
        if _es_key(rest[i]) in taken:
            near = [j for j in sorted(fallback, key=lambda j: abs(j - i)) if _es_key(rest[j]) not in taken and _target_form(codes[0], rest[j]) == _target_form(codes[0], rest[i])]
            if near:
                i = near[0]
                fallback.remove(i)
        taken.add(_es_key(rest[i]))
        test.append(rest[i])
    for k, s in enumerate(test):   # `shown`: la tabla de la regla ya la da resuelta; se pregunta otra con la misma forma si la hay
        if s["id"] in shown:
            free = [x for x in rest if x["id"] not in shown | {y["id"] for y in test} and test_rank(x, level) is not None and x["id"] not in late and _es_key(x) not in taken]
            free = [x for x in free if test_rank(x, level) == 0] or free
            same = [x for x in free if _target_form(codes[0], x) == _target_form(codes[0], s)] or free
            if same:
                test[k] = same[len(same) // 2]
                taken.add(_es_key(test[k]))
    ids = {s["id"] for s in test}
    if codes[0] in PROMISED:   # `sole`: la única frase de la lección con una palabra que se enseña; si va a la prueba, la tarjeta se queda sin ejemplo
        spare = [s for s in rest if s["id"] not in ids | sole | shown and test_rank(s, level) == 0 and s["id"] not in late]
        for k, s in enumerate(test):
            same = [x for x in spare if s["id"] in sole and _target_form(codes[0], x) == _target_form(codes[0], s) and _es_key(x) not in taken]
            if same:
                test[k] = same[len(same) // 2]
                taken.add(_es_key(test[k]))
                spare.remove(test[k])
        ids = {s["id"] for s in test}
    test = cover_promised(test, [s for s in rest if s["id"] not in ids | shown and test_rank(s, level) is not None and s["id"] not in late], codes[0],
                          usable[:DISCOVER_SIZE] + [s for s in rest if s["id"] in shown], sole)
    ids = {s["id"] for s in test}
    pool = usable[:DISCOVER_SIZE] + [s for s in rest if s["id"] not in ids]
    # «Mi sveglio alle sei» y «Io mi sveglio alle sei» son la misma frase: si una está en la prueba, la otra no se practica (la prueba dice que son nuevas).
    # Si solo coinciden en español («Ho fame» / «Io ho fame»), la otra queda para después de la primera tanda.
    asked, asked_es = {same_sentence(s["it"]) for s in test}, {_es_key(s) for s in test}
    known = {s["id"] for s in pool if same_sentence(s["it"]) in asked}
    unseen, twins, met = [], [], set()
    for s in pool:
        if s["id"] in known:
            continue
        (twins if _es_key(s) in met | asked_es else unseen).append(s)   # la segunda con el mismo español no repite la pregunta en la misma tanda
        met.add(_es_key(s))
    repeats = [s for s in pool if s["id"] in known][: max(0, PRACTICE_POOL_MIN - len(unseen) - len(twins))]   # solo si faltan frases, y al final
    pool = unseen
    ready = spread_forms([s for s in pool if s["id"] not in late and (test_rank(s, level) or 0) == 0], codes[0])
    first = {s["id"] for s in ready}
    if codes[0] in PROMISED:   # se conservan delante, en el mismo orden
        opening = [s for s in usable[:DISCOVER_SIZE] if s["id"] in {x["id"] for x in unseen}]
        lead = {s["id"] for s in opening}
        ready = opening + [s for s in ready if s["id"] not in lead]
        first |= lead
    pool = ready + spread_forms([s for s in pool if s["id"] not in first and s["id"] not in late], codes[0])
    like_test = [s for s in twins if _es_key(s) in asked_es]   # al final, las que en español coinciden con la prueba
    behind = [s for s in twins if _es_key(s) not in asked_es] + [s for s in unseen if s["id"] in late] + like_test + repeats
    pool = promised_first(pool, codes[0], late, n_test)
    cut = len(pool) - n_test if len(pool) >= FIRST_SESSION + n_test else len(pool)   # si alcanzan, el segundo intento no lleva repetidas ni frases adelantadas
    pool = pool[:cut] + behind + pool[cut:]
    step = max(1, len(pool) // LISTEN_SIZE)
    listen = [pool[i] for i in range(0, len(pool), step)][:LISTEN_SIZE]
    return {
        "descubre": [s["id"] for s in pool[:DISCOVER_SIZE]],
        "practica": [s["id"] for s in pool],
        "escucha": [s["id"] for s in listen],
        "prueba": [s["id"] for s in test],
    }


# En los verbos, lo que de verdad sale del español: «Io veniamo» no lo dice nadie que venga del español (docs/loop/ronda-15-profesor.md, menor 2).
TYPICAL_WRONG = {
    "ERR_PRESENT_IRREGULAR": {"vengo": "viengo", "vado": "ando", "fa": "face", "faccio": "fago", "andiamo": "vamo", "vanno": "vano"},
    "ERR_PRESENT_IRREGULAR_2": {"so": "sapo", "sa": "sape", "sai": "sapi"},
    "ERR_PRESENT_IRREGULAR_3": {"esco": "uscio", "esce": "usce", "usciamo": "esciamo", "uscite": "escite", "escono": "uscono"},
    "ERR_PRESENT_ESSERE_AVERE": {"è": "es", "ha": "a", "ho": "o"},
}


def _divergence(code: str, s: dict) -> dict:
    c = find_calque(code, s["it"])
    return {"id": s["id"], "start": c.start, "end": c.end, "wrong": TYPICAL_WRONG.get(code, {}).get(s["it"][c.start:c.end], c.wrong)}


def _with_contrast(w: dict) -> dict:
    """Artículo italiano del sustantivo, y avisos: género distinto del español (il latte / la leche) y falso amigo (fuentes leídas)."""
    out = dict(w)
    art = vocab.it_article(w["form"], w["gender"], w["num"], w["gloss"])
    if art:
        out["art"] = art
    if vocab.gender_differs(w["form"], w["gender"], w["gloss"]):
        out["gdiv"] = True
    s = vocab.sieves().get(w["form"])
    if s:
        out["sieve"] = s["k"]
        if s.get("r"):
            out["rule"] = s["r"]
        if s.get("n"):
            out["note"] = s["n"]
    if w["form"].lower() in vocab.false_friend_forms() or (s or {}).get("ff"):
        out["ff"] = True
    return out


_CONTRAST = re.compile(r"español|no es\b|\bojo\b|\(no\b|cuidado|se parece|parece|distinto|diferente|a diferencia|en cambio", re.I)


def _with_spanish_contrast(ficha: str, code: str, words: list[dict]) -> str:
    """Si la ficha de vocabulario no dice en qué se diferencia del español, añade «Ojo con el español: …» con las palabras de género distinto
    y los falsos amigos de la unidad (datos ya revisados); si no hay, la línea escrita a mano (plan de mejoras 4.7; diagnóstico E-2)."""
    if _CONTRAST.search(ficha):
        return ficha
    gen = [f"{w.get('art', '')}{'' if w.get('art', '').endswith("'") else ' '}{w['form']}".strip() for w in words if w.get("gdiv")]
    glos = [w["gloss"] for w in words if w.get("gdiv")]
    parts = []
    if gen:
        parts.append(f"{', '.join(gen)} {'tiene' if len(gen) == 1 else 'tienen'} otro género que en español ({', '.join(glos)})")
    parts += [(w["note"] if w["note"].startswith(f"{w['form']} =") else f"{w['form']}: {w['note']}").rstrip(".") for w in words if w.get("ff") and w.get("note")]
    if not parts:
        manual = json.loads((config.ROOT / "pipeline/vocab/contraste_manual.json").read_text(encoding="utf8"))["lineas"]
        if code not in manual:
            return ficha
        parts = [manual[code].rstrip(".")]
    return (ficha + "\n\n" if ficha else "") + "Ojo con el español: " + "; ".join(parts) + "."


KEEP_PER_FORM = 4   # de cada forma prometida se conservan estas frases aunque la palabra pase el tope o traigan un nombre repetido


def _promised_keep(items: list[dict], code: str) -> set[str]:
    """Con el tope se iban justo las formas escasas («usciamo», «escono») y quedaban doce de «esco» (lectura completa, 2026-12-26)."""
    return {s["id"] for group in _by_form(items, code).values() for s in group[:KEEP_PER_FORM]}


CAP_BY_CODE = {"ERR_PRESENT_IRREGULAR_3": 20}   # solo enseña dos verbos
MAX_PER_WORD = 12  # una palabra del tema no debe dominar la unidad (u42 tenía 28 de 35 oraciones con «soldi»)


# Irregulares del presente: el tope va por verbo (u16 tenía 32 de 72 frases con sapere y 27 con stare, y una sola con fare).
IRREGULAR_BY_VERB = ("ERR_PRESENT_IRREGULAR", "ERR_PRESENT_IRREGULAR_2", "ERR_PRESENT_IRREGULAR_3")


def _verb_of(code: str, it: str) -> str:
    from pipeline.exercises.present import FORMS, find_present
    hit = find_present(code, it)
    if not hit:
        return ""
    lemmas = [f.lemma for f in FORMS.get(it[hit[0]:hit[1]].lower(), []) if f.code == code]
    return lemmas[0] if lemmas else ""


def balance_by_word(usable: list[dict], code: str, cap: int = MAX_PER_WORD, floor: int = MIN_USABLE) -> list[dict]:
    """En unidades de vocabulario (y en las de irregulares, por verbo), como mucho `cap` oraciones por palabra del tema (las más fáciles). Si así quedan menos de `floor`,
    se reponen las descartadas hasta llegar a `floor`: mejor una unidad algo desbalanceada que ninguna."""
    if code not in vocab.VOCAB_CODES and code not in IRREGULAR_BY_VERB:
        return usable
    seen: dict[str, int] = {}
    keep, spare = [], []
    cap, forced = CAP_BY_CODE.get(code, cap), _promised_keep(usable, code)
    for s in usable:
        w = _verb_of(code, s["it"]) if code in IRREGULAR_BY_VERB else ((hit := vocab.find_vocab(code, s["it"])) and hit[2].lower()) or ""
        seen[w] = seen.get(w, 0) + 1
        (keep if seen[w] <= cap or s["id"] in forced else spare).append(s)
    keep += spare[: max(0, floor - len(keep))]
    keep_ids = {s["id"] for s in keep}
    return [s for s in usable if s["id"] in keep_ids]


A2_MIN_SENTENCES = 30
A1_MIN_SENTENCES = 32


def _without_repeated_names(level: str, usable: list[dict], code: str = "") -> list[dict]:
    if level != "A2" and level not in A1_LEVELS:
        return usable
    plain = [s for s in usable if not REPEATED_NAMES.search(s["it"])]
    few = {f for f, g in _by_form(usable, code).items() if sum(s in g for s in plain) < 3}   # sin ellas la forma prometida no alcanza para practicarla y preguntarla
    kept = [s for s in usable if not REPEATED_NAMES.search(s["it"]) or promised_form(code, s["it"]) in few]
    # En A1 la app pide 25 frases de práctica además de las 6 de la prueba: con 30 justas una unidad (u01) se quedaba en 24.
    return kept if len(kept) >= (A2_MIN_SENTENCES if level == "A2" else A1_MIN_SENTENCES) else usable


# Passato prossimo con avere («ho capito»): se enseña en u58. Antes salía en 28 frases de ejercicios de lecciones anteriores (revisión simulada
# 2026-12-22). Si una
# unidad se quedaría corta sin ellas, se conservan al final de la práctica, nunca en Descubre ni en la prueba.
PASSATO_UNIT = "u58"
_AVERE_PP = re.compile(r"\b(?:ho|hai|ha|abbiamo|avete|hanno)\s+(?:(?:già|mai|sempre|appena|anche|solo|ancora|proprio|molto)\s+)?(?!tutt|molt|sett|ott|dicio|solt|affatt|frett|mat|sonn|quatt|gust|post)"
                        r"(?:\w+(?:ato|uto|ito|ata|ati|ate|uta|uti|ute|ita|iti|ite)|\w*(?:etto|atto|itto|otto|isto|osto|erto|erso|orso|eso|iso|usto|into|anto|unto))\b", re.I)


def before_passato(units: list[dict], modules: list[dict]) -> set[str]:
    order = [x for m in modules for x in m["units"]]
    return set(order[: order.index(PASSATO_UNIT)]) if PASSATO_UNIT in order else set()


def _sole_carriers(items: list[dict], taught: set[str]) -> frozenset[str]:
    """Frases que son las únicas de la lección con alguna palabra que el curso enseña."""
    where: dict[str, list[str]] = {}
    for s in items:
        for w in taught & set(re.findall(r"[^\W\d_]+", s["it"].lower())):
            where.setdefault(w, []).append(s["id"])
    return frozenset(ids[0] for ids in where.values() if len(ids) == 1)


@functools.lru_cache(maxsize=1)
def _rule_cards() -> dict[str, frozenset[str]]:
    """Unidad → frases de la tarjeta de su regla (tabla, trampa y modelo), sin signos ni mayúsculas."""
    out = {}
    for f in sorted((config.ROOT / "content/lesson_cards").glob("*.json")):
        for uid, c in json.loads(f.read_text(encoding="utf8")).items():
            texts = [x for row in c["rows"] for x in row] + ([c["trap"]["right"]] if c.get("trap") else []) + ([c["model"]["it"]] if c.get("model") else [])
            out[uid] = frozenset(_plain(x) for x in texts)
    return out


def _plain(text: str) -> str:
    return " ".join(re.findall(r"\w+", text.lower()))


def _in_rule_card(items: list[dict], uid: str) -> frozenset[str]:
    return frozenset(s["id"] for s in items if _plain(s["it"]) in _rule_cards().get(uid, ()))


def build_course(sentences: list[dict], catalog: dict[str, dict]) -> dict:
    """Devuelve el curso para la app. Una unidad sin oraciones suficientes baja a `planned` con la razón (nunca se inventa)."""
    raw = load_course()
    units, planned = [], [dict(p) for p in raw["planned"]]
    early = before_passato(raw["units"], raw.get("modules", []))
    taught = {w["form"].lower() for u in raw["units"] for w in u.get("words", [])} | {e.form.lower() for t in vocab.topics().values() for e in t if e.target}
    for u in raw["units"]:
        # Se evitan los nombres repetidos (Tom, Mary), que llegaban al 9 % de la práctica de A2 y al 4,8 % de la de A1. Solo si la unidad
        # conserva al menos A2_MIN_SENTENCES frases sin ellos; si no, se queda como estaba. A1 se reabrió a propósito el 2026-12-17 (plan de mejoras, 2.12).
        usable = {c: _without_repeated_names(u["level"], balance_by_word([s for s in usable_sentences(c, sentences) if fit_for_level(s, u["level"], c)], c), c) for c in u["codes"]}
        if u["id"] in early:
            clean = {c: [s for s in v if not _AVERE_PP.search(s["it"])] for c, v in usable.items()}
            usable = {c: clean[c] if len(clean[c]) >= A1_MIN_SENTENCES else usable[c] for c in usable}
        total = sum(len(v) for v in usable.values())
        if len(u["codes"]) != 1 or total < MIN_USABLE:  # una unidad = un objetivo atómico (un código)
            planned.append({"level": u["level"], "title": u["title"], "reason": f"Solo {total} oraciones validadas utilizables (se necesitan {MIN_USABLE})."})
            continue
        code = u["codes"][0]
        late = frozenset(s["id"] for s in usable[code] if u["id"] in early and _AVERE_PP.search(s["it"]))
        parts = assign_parts(usable[code], u["codes"], u["level"], late, _sole_carriers(usable[code], taught), _in_rule_card(usable[code], u["id"]))
        by_id = {s["id"]: s for s in usable[code]}
        from pipeline.tts.ids import clip_id
        verbal = code in ("ERR_VOC_VORREI",)  # formas verbales: sin género ni número que mostrar
        words = [{"form": e.form, "gender": "x" if verbal else e.gender, "num": "x" if verbal else e.num, "gloss": e.gloss, "audio": clip_id(e.form)} for e in vocab.topics().get(code, []) if e.target]
        words = words or [{**w, "audio": clip_id(w["form"])} for w in u.get("words", [])]  # unidades de sonidos: palabras clave definidas en el curso
        words = [_with_contrast(w) for w in words]
        if code.startswith("ERR_VOC_"):
            u = {**u, "ficha_es": _with_spanish_contrast(u.get("ficha_es", ""), code, words)}
        units.append({**u, **({"words": words} if words else {}), "status": "active", "explanation_es": catalog[code]["explanation_es"], "parts": parts,
                      "divergences": [_divergence(code, by_id[i]) for i in parts["descubre"]]})
    active = {u["id"] for u in units}
    modules = [{**m, "units": [x for x in m["units"] if x in active]} for m in raw.get("modules", [])]  # una unidad que baja a `planned` sale de su módulo (nunca se inventa)
    # La ruta sigue el orden de los módulos: primero las unidades de módulos, en ese orden; después las demás (A2, B1…) en su orden original.
    position = {u: i for i, u in enumerate(x for m in modules for x in m["units"])}
    in_modules = sorted((u for u in units if u["id"] in position), key=lambda u: position[u["id"]])
    units[:] = in_modules + [u for u in units if u["id"] not in position]
    entry = {x: m["entry_reading"] for m in modules for x in m["units"]}
    for u in units:  # si la lectura de la unidad es el texto de entrada de su módulo, el paso «Lectura» no se repite en la unidad
        if u.get("readings") and u["readings"][0] == entry.get(u["id"]):
            u["reading_is_entry"] = True
    return {"version": raw["version"], "levels": raw["levels"], "modules": modules, "units": units, "planned": planned}


def write_course(out_dir: Path, sentences: list[dict], catalog: dict[str, dict]) -> dict:
    course = build_course(sentences, catalog)
    (Path(out_dir) / "course.json").write_text(json.dumps(course, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    return course
