"""Sonidos por escucha: la grabación dice la frase correcta y el usuario elige entre ella y una versión con UNA palabra mal escrita.
Solo se ofrece como error una forma que NO es palabra italiana (frecuencia 0 en wordfreq): nunca se presenta una palabra real como error."""
import re

from wordfreq import zipf_frequency

RULES = {
    # ch/gh duros ante e/i frente a c/g suaves, y al revés
    "ERR_C_G_PALATAL": [(r"ch(?=[ei])", "c"), (r"(?<![scg])c(?=[ei])", "ch"), (r"gh(?=[ei])", "g"), (r"(?<![g])g(?=[ei])", "gh")],
    "ERR_SC_PALATAL": [(r"sch(?=[ei])", "sc"), (r"sc(?=[ei])", "sch")],
    "ERR_GLI_PALATAL": [(r"gli(?=[aeiou])", "li"), (r"gli(?=[aeiou])", "lli")],
    # gn suena [ɲ] (como la ñ) y se escribe gn; la z suena [ts]/[dz], no como la «z» española ni como «s»: el error es escribirlo como en español
    # (tercer valor True: la forma errónea puede ser una palabra española, que es justo el calco).
    "ERR_GN_Z_SPELLING": [(r"gn", "ñ", True), (r"zz", "z", False), (r"z(?=i[aeou])", "c", False), (r"z(?=e)", "c", False)],
    # Solo las geminadas que Serena distingue (medido con scripts/medir_serena.py): oclusivas, nasales, l y r. Sin ss, ff, zz ni vv.
    "ERR_CONSONANTE_DOPPIA": [(r"tt", "t", False), (r"pp", "p", False), (r"cc(?=[aou])", "c", False), (r"ll", "l", False), (r"nn", "n", False), (r"mm", "m", False),
                              (r"rr", "r", False), (r"bb", "b", False), (r"dd", "d", False), (r"gg(?=[aou])", "g", False)],
}
_WORD = re.compile(r"[A-Za-zÀ-ÿ']+")
MIN_LEN = 5


def is_word(w: str, es: bool = True) -> bool:
    return zipf_frequency(w.lower(), "it") > 0 or (es and zipf_frequency(w.lower(), "es") > 0)


def find_phonetic(code: str, it: str):
    """(start, end, palabra correcta, palabra mal escrita) de la primera palabra mangleable, o None."""
    for m in _WORD.finditer(it):
        word = m.group(0)
        if len(word) < MIN_LEN or "'" in word:
            continue
        for rule in RULES[code]:
            pattern, repl = rule[0], rule[1]
            allow_es = len(rule) > 2 and rule[2]
            wrong = re.sub(pattern, repl, word, count=1, flags=re.I)
            if wrong != word and not is_word(wrong, es=not allow_es):
                return m.start(), m.end(), word, wrong
    return None


def second_wrong(code: str, it: str, first_wrong: str) -> str | None:
    """Otra forma mal escrita para un tercer distractor: la misma palabra con otra regla o, si no, otra palabra de la oración. Siempre una no-palabra."""
    first = find_phonetic(code, it)
    if not first:
        return None
    start, end = first[0], first[1]
    for m in _WORD.finditer(it):
        word = m.group(0)
        if len(word) < MIN_LEN or "'" in word:
            continue
        for rule in RULES[code]:
            pattern, repl = rule[0], rule[1]
            allow_es = len(rule) > 2 and rule[2]
            wrong = re.sub(pattern, repl, word, count=1, flags=re.I)
            if wrong == word or is_word(wrong, es=not allow_es):
                continue
            if word[0].isupper():
                wrong = wrong[0].upper() + wrong[1:]
            text = it[:m.start()] + wrong + it[m.end():]
            if text != it[:start] + first_wrong + it[end:]:
                return text
    # Sin otra regla ni otra palabra: el MISMO sonido escrito de otra forma imposible, casi siempre «a la española»
    # (chi → qui, sci → shi, gn → ni, z → s). Sin esto, 8 de cada 10 preguntas de sonidos tenían dos opciones.
    word = first[2]
    for wrong in _alternatives(code, word):
        if wrong != word and wrong.lower() != first_wrong.lower() and not is_word(wrong):
            return it[:start] + (wrong[0].upper() + wrong[1:] if word[0].isupper() else wrong) + it[end:]
    return None


ALT_RULES = {
    "ERR_C_G_PALATAL": [(r"ch(?=[ei])", "qu"), (r"gh(?=[ei])", "gu"), (r"(?<![g])g(?=[ei])", "y"), (r"(?<![scg])c(?=[ei])", "tch")],
    "ERR_SC_PALATAL": [(r"sch(?=[ei])", "squ"), (r"sc(?=[ei])", "sh")],
    "ERR_GLI_PALATAL": [(r"gli(?=[aeiou])", "ll"), (r"gli(?=[aeiou])", "y")],
    "ERR_GN_Z_SPELLING": [(r"gn", "ni"), (r"gn", "ny"), (r"zz", "ts"), (r"z(?=i[aeou])", "s"), (r"z(?=e)", "s")],
}
_GEMINATE = re.compile(r"([bcdglmnprt])\1", re.I)
_SINGLE = re.compile(r"(?<=[aeiou])([bcdglmnprt])(?=[aeiou])", re.I)


def _alternatives(code: str, word: str) -> list[str]:
    if code == "ERR_CONSONANTE_DOPPIA":   # la doble en el lugar equivocado: «correre» → «corerre»
        g = _GEMINATE.search(word)
        if not g:
            return []
        flat = word[:g.start()] + g.group(1) + word[g.end():]
        return [flat[:m.start()] + m.group(1) * 2 + flat[m.end():] for m in _SINGLE.finditer(flat) if m.start() != g.start()]
    return [re.sub(pattern, repl, word, count=1, flags=re.I) for pattern, repl in ALT_RULES.get(code, [])]
