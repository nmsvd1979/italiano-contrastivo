"""Calcos mecánicos del español para los códigos de error con una transformación segura.

Cada generador busca un patrón en una oración italiana ya validada y devuelve el tramo que cambia y su versión
errónea. Todo usa listas cerradas: si el patrón no aparece, aparece dos veces o es ambiguo, devuelve None.
El resultado `wrong` es un error por construcción; nunca se genera italiano nuevo que pudiera ser válido.
"""
import json
import re
from functools import lru_cache
from pathlib import Path
from dataclasses import dataclass
from typing import Callable


from pipeline.exercises.calque_base import Calque, _cap, _only  # noqa: E402,F401  (se reexportan: otros módulos los importan de aquí)


CITIES = "Roma|Milano|Napoli|Torino|Firenze|Venezia|Bologna|Parigi|Londra|Madrid"
COUNTRIES = "Italia|Spagna|Francia|Germania|Cile|Argentina|Messico|Inghilterra|Portogallo"
PEOPLE_VERBS = ("vedo|vedi|vede|conosco|conosci|conosce|amo|ami|ama|aspetto|aspetti|aspetta|"
                "cerco|cerchi|cerca|chiamo|chiami|chiama")
KIN = {"padre", "madre", "fratello", "sorella", "figlio", "figlia", "nonno", "nonna", "zio", "zia", "marito", "moglie",
       "cugino", "cugina", "nipote", "papà", "mamma", "famiglia"}
SG_PLURAL_Q = {"due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci", "molti", "molte", "pochi",
               "poche", "tanti", "tante", "dei", "delle", "degli", "i", "le", "gli", "alcuni", "alcune"}
SG_DET = {"un", "una", "uno", "il", "la", "lo"}
# Tras una forma de essere el posesivo sin artículo es válido («è mio dovere», «sia nostro destino»).
COPULA = {"è", "era", "sia", "sono", "siano", "fu", "sarà", "sarebbe", "fosse", "essere", "stato", "stata", "siamo", "siete",
          "sei", "ero", "eri", "eravamo", "erano", "sarebbero", "saranno", "foste", "fossero",
          "diventato", "diventata", "diventati", "diventate", "diventare", "diventa", "diventava", "sembra", "sembrava", "sembrano",
          "resta", "restava", "restato", "rimane", "rimaneva", "rimasto", "rimasta"}

AUX_SWAP = {"è": "ha", "È": "Ha", "sei": "hai", "Sei": "Hai", "siamo": "abbiamo", "Siamo": "Abbiamo",
            "siete": "avete", "Siete": "Avete"}
TENERE = {"ho": "tengo", "hai": "tieni", "ha": "tiene", "abbiamo": "teniamo", "avete": "tenete", "hanno": "tengono"}
CONTRACTIONS = {
    "nel": "in il", "nello": "in lo", "nella": "in la", "nell'": "in l'", "negli": "in gli", "nelle": "in le", "nei": "in i",
    "sul": "su il", "sullo": "su lo", "sulla": "su la", "sull'": "su l'", "sugli": "su gli", "sulle": "su le", "sui": "su i",
    "dal": "da il", "dallo": "da lo", "dalla": "da la", "dall'": "da l'", "dagli": "da gli", "dalle": "da le",
    "del": "di il", "dello": "di lo", "della": "di la", "dell'": "di l'", "degli": "di gli", "delle": "di le",
    "al": "a il", "allo": "a lo", "alla": "a la", "all'": "a l'", "agli": "a gli", "alle": "a le",
}

ADVERBS = {"sempre", "ancora", "anche", "già", "solo", "proprio", "davvero", "ormai", "mai", "non", "più", "ora", "adesso"}


def _after_copula(before: str) -> bool:
    """¿La palabra que gobierna (saltando adverbios) es una forma de essere o un verbo copulativo?"""
    words = re.findall(r"[\w']+", before.lower())
    while words and words[-1] in ADVERBS:
        words.pop()
    return bool(words) and words[-1] in COPULA


_AUX = re.compile(r"\b(è|È|sei|Sei|siamo|Siamo|siete|Siete)(?= (?:andat|venut|arrivat|partit|uscit|entrat|nat|mort|salit|sces)[oaie]\b)")
_PLACE = re.compile(rf"\b(a|A) (?=(?:{CITIES})\b)|\b(in|In) (?=(?:{COUNTRIES})\b)")
_CE = re.compile(r"\b(Ci sono|ci sono|C['’]è|c['’]è) ([\w']+)")
_PERSONAL = re.compile(rf"\b({PEOPLE_VERBS}) ((?!(?:{CITIES}|{COUNTRIES}|New|San|Santa)\b)[A-Z]\w+)")
# Con estos pronombres delante el verbo es reflexivo («mi chiamo Ludwig») o el objeto ya está dicho («lo ama Mary»).
_CLITIC_BEFORE = {"mi", "ti", "si", "ci", "vi", "lo", "la", "li", "le", "ne", "gli"}
_POSS = re.compile(r"\b(il|Il|la|La|i|I|le|Le) ((?:mi|tu|su|nostr|vostr)[oaie]|miei|tuoi|suoi|loro|mie|tue|sue)(?= (\w+))")
_CONTR = re.compile(r"\b(" + "|".join(sorted(CONTRACTIONS, key=len, reverse=True)).replace("'", "['’]") + r")\b", re.I)
_COMP = re.compile(r"\b(?:più|meno) \w+ (di) (?=(?:me|te|lui|lei|noi|voi|loro|[A-Z]\w+)\b)")
_TENERE = re.compile(r"\b(ho|hai|ha|abbiamo|avete|hanno|Ho|Hai|Ha|Abbiamo|Avete|Hanno) (?=(?:fame|sete|sonno|freddo|caldo|paura|ragione|fretta|\d+ anni)\b)")


IMPURE = r"(?:s[^\W\daeiou_]|z|gn|ps|x|y|pn)"
_ART = re.compile(rf"\b(lo|Lo) (?={IMPURE}\w*)|\b(gli|Gli) (?=(?:[aeiou]|{IMPURE})\w*)", re.I)
# Solo «siamo/siete» (plurales): con «sono/sei/è» el participio en -o puede ser válido (hablante masculino, impersonal).
_PART = re.compile(r"\b(?:[Ss]iamo|[Ss]iete) (?:non )?((?:andat|venut|arrivat|partit|uscit|nat|mort|rimast|stat|cadut|diventat|tornat|entrat)[ie])\b")
_SPELL = re.compile(r"\b(il|Il|la|La|i|I|le|Le|un|Un|una|Una) (mio|mia|miei|mie|tuo|tua|tuoi|tue|suo|sua|suoi|sue)\b")
SPELL_ES = {"mio": "mi", "mia": "mi", "miei": "mis", "mie": "mis", "tuo": "tu", "tua": "tu", "tuoi": "tus", "tue": "tus",
            "suo": "su", "sua": "su", "suoi": "sus", "sue": "sus"}
SUBJ_TO_IND = {"sia": "è", "siano": "sono", "abbia": "ha", "abbiano": "hanno", "faccia": "fa", "facciano": "fanno", "vada": "va", "vadano": "vanno",
               "venga": "viene", "vengano": "vengono", "possa": "può", "possano": "possono", "voglia": "vuole", "vogliano": "vogliono",
               "debba": "deve", "debbano": "devono", "sappia": "sa", "sappiano": "sanno", "stia": "sta", "stiano": "stanno", "dica": "dice", "dicano": "dicono"}
_OPINION = re.compile(r"\b(?:[Cc]redo|[Pp]enso|[Rr]itengo|[Cc]redi|[Pp]ensi|[Cc]rede|[Pp]ensa|[Rr]itiene|[Pp]are|[Ss]embra) che (?:non )?(" + "|".join(SUBJ_TO_IND) + r")\b")


def _article_allomorph(it: str):
    found = list(_ART.finditer(it))
    if len(found) != 1:
        return None
    m = found[0]
    g = 1 if m.group(1) else 2
    art = m.group(g)
    wrong = _cap("il" if g == 1 else "i", art)
    return Calque("ERR_ARTICLE_ALLOMORPH", m.start(g), m.end(g), art, wrong, "morphological")


def _participle_agreement(it: str):
    m = _only(_PART, it)
    if not m:
        return None
    return Calque("ERR_PARTICIPLE_AGREEMENT", m.start(1), m.end(1), m.group(1), m.group(1)[:-1] + "o", "morphological")


def _possessive_spelling(it: str):
    m = _only(_SPELL, it)
    if not m:
        return None
    poss = m.group(2)
    return Calque("ERR_POSSESSIVE_SPELLING", m.start(2), m.end(2), poss, SPELL_ES[poss], "morphological")


def _congiuntivo_opinion(it: str):
    m = _only(_OPINION, it)
    if not m:
        return None
    return Calque("ERR_CONGIUNTIVO_OPINION", m.start(1), m.end(1), m.group(1), SUBJ_TO_IND[m.group(1)], "l1_calque")


def _aux_essere(it: str):
    m = _only(_AUX, it)
    return m and Calque("ERR_AUX_ESSERE", m.start(1), m.end(1), m.group(1), AUX_SWAP[m.group(1)], "l1_calque")


def _prep_place(it: str):
    m = _only(_PLACE, it)
    if not m:
        return None
    g = 1 if m.group(1) else 2
    prep = m.group(g)
    wrong = _cap("in" if g == 1 else "a", prep)
    return Calque("ERR_PREP_PLACE", m.start(g), m.end(g), prep, wrong, "l1_calque")


def _ce_agreement(it: str):
    found = [m for m in _CE.finditer(it) if (m.group(1).lower().replace("’", "'") == "ci sono" and m.group(2) in SG_PLURAL_Q)
             or (m.group(1).lower().startswith("c") and "è" in m.group(1) and m.group(2) in SG_DET)]
    if len(found) != 1:
        return None
    m = found[0]
    plural = m.group(1).lower() == "ci sono"
    wrong = "C'è" if m.group(1)[0] == "C" and plural else "c'è" if plural else "Ci sono" if m.group(1)[0] == "C" else "ci sono"
    return Calque("ERR_CE_AGREEMENT", m.start(1), m.end(1), m.group(1), wrong, "l1_calque")


def _personal_a(it: str):
    found = [m for m in _PERSONAL.finditer(it) if (re.findall(r"[\w']+", it[:m.start(1)].lower()) or [""])[-1] not in _CLITIC_BEFORE]
    if len(found) != 1:
        return None
    m = found[0]
    return Calque("ERR_PERSONAL_A", m.start(2), m.end(2), m.group(2), "a " + m.group(2), "l1_calque")


def _possessive_article(it: str):
    found = [m for m in _POSS.finditer(it)
             if not (m.group(2) in ("mio", "mia", "tuo", "tua", "suo", "sua", "nostro", "nostra", "vostro", "vostra")
                     and m.group(3) in KIN)
             and m.group(3) not in KIN
             and not _after_copula(it[:m.start(1)])]
    if len(found) != 1:
        return None
    m = found[0]
    correct = it[m.start(1):m.end(2)]
    return Calque("ERR_POSSESSIVE_ARTICLE", m.start(1), m.end(2), correct, _cap(m.group(2), correct), "omission")


def _prep_article_contraction(it: str):
    m = _only(_CONTR, it)
    if not m:
        return None
    key = m.group(1).lower().replace("’", "'")
    wrong = _cap(CONTRACTIONS[key], m.group(1))
    return Calque("ERR_PREP_ARTICLE_CONTRACTION", m.start(1), m.end(1), m.group(1), wrong, "morphological")


_IGUAL = re.compile(r"\b(?:alt|brav|simpatic|veloc|comod)\w (come|quanto) (?=(?:me|te|lui|lei|noi|voi|loro|quello|[A-Z]\w+)\b)")


# «Más X que Y» entre dos cantidades, dos acciones o ante preposición sí es «che»: la lección lo enseña y ningún ejercicio lo pedía (docs/loop/ronda-16-profesor.md, I4).
_COMP_CHE = re.compile(r"\b(?:più|meno) (?:\w+ )?(che) (?=(?:in|a|con|per) \w|qui\b|\w+(?:are|ere|ire|rli)\b|(?:ragazzi|intelligente|triste|bene|gusto|bello)\b)")
_IGUAL_IO = re.compile(r"\b(?:alt|brav|simpatic|veloc|comod)\w come (me|te)\b")


def _comparative_di(it: str):
    che = _only(_COMP_CHE, it)
    if che:
        return Calque("ERR_COMPARATIVE_DI", che.start(1), che.end(1), "che", "di", "different_word")
    as_io = _only(_IGUAL_IO, it)   # «tan alta como yo» → «alta come io»: el calco de verdad
    if as_io:
        return Calque("ERR_COMPARATIVE_DI", as_io.start(1), as_io.end(1), as_io.group(1), {"me": "io", "te": "tu"}[as_io.group(1)], "l1_calque")
    same = _only(_IGUAL, it)   # igualdad: «alta come me», no «alta che me»
    if same:
        return Calque("ERR_COMPARATIVE_DI", same.start(1), same.end(1), same.group(1), "che", "different_word")
    m = _only(_COMP, it)
    return m and Calque("ERR_COMPARATIVE_DI", m.start(1), m.end(1), "di", "che", "l1_calque")


def _tenere_avere(it: str):
    m = _only(_TENERE, it)
    return m and Calque("ERR_TENERE_AVERE", m.start(1), m.end(1), m.group(1), _cap(TENERE[m.group(1).lower()], m.group(1)), "l1_calque")


def _present_for(code: str) -> Callable[[str], Calque | None]:
    from pipeline.exercises.present import find_present  # import local: present.py no depende de calques.py

    def gen(it: str) -> Calque | None:
        hit = find_present(code, it)
        return Calque(code, hit[0], hit[1], hit[2], hit[3], "morphological") if hit else None
    return gen


def _vocab_codes() -> tuple[str, ...]:
    from pipeline.exercises.vocab import VOCAB_CODES
    return VOCAB_CODES


def _vocab_for(code: str) -> Callable[[str], Calque | None]:
    from pipeline.exercises.vocab import find_vocab

    def gen(it: str) -> Calque | None:
        hit = find_vocab(code, it)
        return Calque(code, hit[0], hit[1], hit[2], hit[3], "different_word", listen=True) if hit else None
    return gen


def _phonetic_for(code: str) -> Callable[[str], Calque | None]:
    from pipeline.exercises.phonetics import find_phonetic

    def gen(it: str) -> Calque | None:
        hit = find_phonetic(code, it)
        return Calque(code, hit[0], hit[1], hit[2], hit[3], "morphological", listen=True) if hit else None
    return gen


_PIACE = re.compile(r"\b(piace|piacciono)\s+(?:(il|lo|la|un|uno|una|questo|questa|quel|quella|quello|mio|mia|tuo|tua|suo|sua|nostro|nostra|vostro|vostra)\b|(l')|"
                    r"(i|gli|le|questi|queste|quei|quelle|miei|tuoi|suoi|nostri|nostre|vostri|vostre|mie|tue|sue|molti|molte|tanti|tante)\b)", re.I)


def _piacere(it: str):
    """«Mi piace il gelato» / «mi piacciono i gatti»: el verbo concuerda con lo que gusta. El error es cambiar el número del verbo."""
    found = list(_PIACE.finditer(it))
    if len(found) != 1 or len(re.findall(r"\bpiac(?:e|ciono)\b", it, re.I)) != 1:
        return None
    m = found[0]
    singular = bool(m.group(2) or m.group(3))
    verb = m.group(1)
    wrong = "piacciono" if singular else "piace"
    if verb != ("piace" if singular else "piacciono"):  # ya está mal en el original: no es un buen ejemplo
        return None
    return Calque("ERR_PIACERE_ACCORDO", m.start(1), m.end(1), verb, wrong, "morphological")


# --- Plan corregido: génerо distinto del español, uno/un', pronombres reflexivos y participio calcado -------------------


def _genere(it: str):
    """El género de estas palabras no coincide con el español (la leche → il latte; el mapa → la mappa): el error es copiar el género español."""
    pats = [(re.compile(r"\b(il|un|uno)\s+(latte|sale|miele|sangue|fiore|naso|ginocchio|sorriso)\b", re.I), {"il": "la", "un": "una", "uno": "una"}),
            (re.compile(r"\b(i)\s+(fiori|nasi|sorrisi|ginocchi)\b", re.I), {"i": "le"}),
            (re.compile(r"\b(la|una)\s+(mappa|matita|penna|scarpa|borsa)\b", re.I), {"la": "il", "una": "un"}),
            (re.compile(r"\b(le)\s+(mappe|matite|penne|scarpe|borse)\b", re.I), {"le": "i"})]
    found = [(m, sw) for pat, sw in pats for m in pat.finditer(it)]
    if len(found) != 1:
        return None
    m, sw = found[0]
    art = m.group(1)
    return Calque("ERR_GENERE_ES", m.start(1), m.end(1), art, _cap(sw[art.lower()], art), "l1_calque")


_INDEF_UNO = re.compile(rf"\b(uno|Uno)\s+(?={IMPURE}\w*)", re.I)
_INDEF_UN_APOS = re.compile(r"\b(un')(?=[aeiouàèéìòù]\w*)", re.I)


def _indefinite(it: str):
    """«uno studente» (no «un studente») y «un'amica» (no «un amica»): el indefinido cambia con la letra inicial del sustantivo."""
    a = list(_INDEF_UNO.finditer(it))
    b = list(_INDEF_UN_APOS.finditer(it))
    if len(a) + len(b) != 1:
        return None
    if a:
        m = a[0]
        return Calque("ERR_INDEFINITE_ARTICLE", m.start(1), m.end(1), m.group(1), _cap("un", m.group(1)), "morphological")
    m = b[0]
    end = m.end(1)
    return Calque("ERR_INDEFINITE_ARTICLE", m.start(1), end, m.group(1), _cap("un ", m.group(1)), "morphological")


REFL = {"mi": ("me", "o"), "ti": ("te", "i"), "si": ("se", "a"), "ci": ("nos", "iamo"), "vi": ("os", "ate")}
REFL_STEMS = ("svegli", "alz", "lav", "vest", "riposa", "ferm", "diverti", "annoi", "addormento", "senti", "preoccup", "trucc", "pettin", "rad")
_REFL = re.compile(r"\b(mi|ti|si|ci|vi)\s+((?:" + "|".join(REFL_STEMS) + r")\w*)\b", re.I)


def _riflessivo(it: str):
    """«mi sveglio» (no «me sveglio»): los pronombres reflexivos son mi, ti, si, ci, vi (el español usa me, te, se, nos, os)."""
    found = []
    for m in _REFL.finditer(it):
        pron, verb = m.group(1).lower(), m.group(2).lower()
        _, ending = REFL[pron]
        ok = verb.endswith(ending) or (pron == "si" and verb.endswith(("e", "ano", "ono")))
        if pron == "mi" and not verb.endswith("o"):
            ok = False
        if ok and not verb.endswith(("ando", "endo", "ato", "uto", "ito")):  # sin gerundios ni participios
            found.append(m)
    if len(found) != 1 or len(_REFL.findall(it)) != 1:
        return None
    m = found[0]
    p = m.group(1)
    return Calque("ERR_RIFLESSIVO_PRONOME", m.start(1), m.end(1), p, _cap(REFL[p.lower()][0], p), "l1_calque")


_AVERE = r"(?:ho|hai|ha|abbiamo|avete|hanno)"
_PARTICIPIO = re.compile(rf"\b{_AVERE}\s+(?:non\s+)?((?:\w{{3,}})(?:ato|uto|ito))\b", re.I)


def _participio(it: str):
    """«ho mangiato» (no «ho mangiado»): el participio italiano termina en -ato/-uto/-ito; el español, en -ado/-ido."""
    from wordfreq import zipf_frequency
    found = list(_PARTICIPIO.finditer(it))
    if len(found) != 1:
        return None
    m = found[0]
    word = m.group(1)
    wrong = word[:-3] + ("ado" if word.endswith("ato") else "ido")
    if zipf_frequency(wrong.lower(), "it") > 0 or zipf_frequency(word.lower(), "it") == 0:
        return None
    return Calque("ERR_PARTICIPIO_ES", m.start(1), m.end(1), word, wrong, "l1_calque")


# --- Unidades faltantes del currículo: hora, chiamarsi, pronombres tónicos e imperativo (fuente: Piacere!, caps. «L'ora», «I pronomi tonici», «Imperativo (tu, noi, voi)») ---
_ORA_MEZZA = re.compile(r"\b(?:sono le|è l'|all'|alle)\s*\w+\s+e\s+(mezza|mezzo)\b", re.I)
_ORA_QUARTO = re.compile(r"\b(?:sono le|è l'|all'|alle)\s*\w+\s+(e un|meno un)\s+(quarto)\b", re.I)
_ORA_UNA = re.compile(r"\b(è|a|all)(?:\s+l'|'| l')(una)\b", re.I)


def _ora(it: str):
    """La hora: «sono le due e mezza» (no «e media»), «e un quarto» / «meno un quarto» (no «e quarto»), «è l'una» (no «è la una»)."""
    found = []
    for m in _ORA_MEZZA.finditer(it):
        w = m.group(1)
        found.append((m.start(1), m.end(1), w, _cap("media" if w.lower() == "mezza" else "medio", w)))
    for m in _ORA_QUARTO.finditer(it):
        found.append((m.start(1), m.end(1), m.group(1), m.group(1).split()[0]))  # «e un» → «e»; «meno un» → «meno»
    for m in re.finditer(r"\b(?:[Èè]) (l')(?=una\b)", it):
        found.append((m.start(1), m.end(1), m.group(1), "la "))
    if len(found) != 1:
        return None
    s, e, c, w = found[0]
    return Calque("ERR_ORA_ES", s, e, c, w, "l1_calque")


_CHIAM = re.compile(r"\b(mi|ti|si|ci|vi)\s+(chiam(?:o|i|a|iamo|ate|ano))\b", re.I)
_CHIAM_OK = {"mi": ("o",), "ti": ("i",), "si": ("a", "ano"), "ci": ("iamo",), "vi": ("ate",)}
_CHIAM_ES = {"mi": "me", "ti": "te", "si": "se", "ci": "nos", "vi": "os"}


def _chiamarsi(it: str):
    """«mi chiamo» (no «me chiamo»): el pronombre reflexivo italiano es mi, ti, si, ci, vi y concuerda con el verbo."""
    found = [m for m in _CHIAM.finditer(it) if any(m.group(2).lower().endswith("chiam" + e) for e in _CHIAM_OK[m.group(1).lower()])]
    if len(found) != 1 or len(_CHIAM.findall(it)) != 1:
        return None
    m = found[0]
    p = m.group(1)
    return Calque("ERR_CHIAMARSI", m.start(1), m.end(1), p, _cap(_CHIAM_ES[p.lower()], p), "l1_calque")


_TONICO = re.compile(r"\b(con|per|da|di|a|su|senza|tra|fra|verso|contro)\s+(me|te)\b", re.I)


def _tonico(it: str):
    """Tras preposición se usan los pronombres tónicos: «con me», «per te» (no «con io», «per tu»)."""
    found = list(_TONICO.finditer(it))
    if len(found) != 1:
        return None
    m = found[0]
    w = m.group(2)
    return Calque("ERR_PRONOME_TONICO", m.start(2), m.end(2), w, _cap("io" if w.lower() == "me" else "tu", w), "morphological")


IMPER_3SG = {"apri": "apre", "chiudi": "chiude", "leggi": "legge", "scrivi": "scrive", "prendi": "prende", "dormi": "dorme", "vendi": "vende",
             "ripeti": "ripete", "senti": "sente", "vieni": "viene", "finisci": "finisce", "rispondi": "risponde", "metti": "mette",
             "spegni": "spegne", "accendi": "accende", "corri": "corre", "bevi": "beve", "ascolti": None}
_IMPER = re.compile(r"^\s*(?:(?:Per favore|Ti prego|Su|Dai),\s*)?(" + "|".join(k for k, v in IMPER_3SG.items() if v) + r")\b(?=[^?]*[.!]\s*$)", re.I)


def _imperativo(it: str):
    """Imperativo de tú en -ere/-ire = forma de «tu» del presente: «Apri la porta!» (no «Apre la porta!», que sería «él abre»)."""
    m = _IMPER.match(it)
    if not m or len(re.findall(r"\w+", it)) > 9:
        return None
    if re.search(r"\b(io|tu|lui|lei|noi|voi|loro)\b", it, re.I):  # con sujeto expreso no es un mandato
        return None
    w = m.group(1)
    return Calque("ERR_IMPERATIVO_FORMA", m.start(1), m.end(1), w, _cap(IMPER_3SG[w.lower()], w), "l1_calque")   # «beve» existe (él bebe): es el calco de «bebe (tú)», no una forma inexistente


# Imperativo de «voi» = forma de voi del presente (Aprite la porta!). El «ustedes» de América usa el subjuntivo («¡Abran la puerta!»)
# y su calco es la 3.ª plural del congiuntivo: «Aprano la porta!» (que en italiano es el mandato formal de «Loro», raro y no lo que se pide).
IMPER_VOI = {"parlate": "parlino", "guardate": "guardino", "ascoltate": "ascoltino", "aspettate": "aspettino", "mangiate": "mangino", "portate": "portino",
             "chiamate": "chiamino", "lasciate": "lascino", "provate": "provino", "entrate": "entrino", "girate": "girino", "cercate": "cerchino",
             "continuate": "continuino", "restate": "restino", "studiate": "studino", "lavorate": "lavorino", "pensate": "pensino", "giocate": "giochino",
             "pagate": "paghino", "tornate": "tornino", "prendete": "prendano", "mettete": "mettano", "aprite": "aprano", "chiudete": "chiudano",
             "leggete": "leggano", "scrivete": "scrivano", "bevete": "bevano", "rispondete": "rispondano", "ripetete": "ripetano", "spegnete": "spengano",
             "scegliete": "scelgano", "seguite": "seguano", "dormite": "dormano", "sentite": "sentano", "venite": "vengano", "andate": "vadano",
             "fate": "facciano", "dite": "dicano", "state": "stiano", "date": "diano", "tenete": "tengano", "rimanete": "rimangano", "chiedete": "chiedano",
             "aggiungete": "aggiungano"}
_IMPER_VOI = re.compile(r"^\s*(?:(?:Per favore|Su|Dai|Ragazzi|Bambini),\s*)?(" + "|".join(IMPER_VOI) + r")\b", re.I)


def _imperativo_voi(it: str):
    """Mandato de «voi»: «Aprite la porta!» (no «Aprano», calco de «¡Abran!»). Solo si es claramente un mandato: termina en «!» o lleva «per favore»."""
    m = _IMPER_VOI.match(it)
    if not m or len(re.findall(r"\w+", it)) > 9 or re.search(r"\b(io|tu|lui|lei|noi|voi|loro)\b", it, re.I):
        return None
    if not (it.rstrip().endswith("!") or re.search(r"per favore", it, re.I)):
        return None
    if re.match(r"\s+\w+(?:ando|endo)\b", it[m.end(1):]):   # «State scherzando!» es stare + gerundio (afirmación), no un mandato
        return None
    w = m.group(1)
    return Calque("ERR_IMPERATIVO_VOI", m.start(1), m.end(1), w, _cap(IMPER_VOI[w.lower()], w), "l1_calque")


_SUB_RX = re.compile(r"(?:(?<=\w )|(?<=\w, )|^)(perché|quando)(?=\s+\w)|(?<=\w )(per)(?=\s+([a-zàèéìòù]+(?:are|ere|ire|arlo|erlo|irlo|arla|erla|irla|armi|ermi|irmi|arti|erti|irti|arsi|ersi|irsi|arci|erci|irci))\b)", re.I)
_SUB_ES = {"perché": "porque", "quando": "cuando", "per": "para"}
_NOT_INF = {"mare", "piacere", "carattere", "potere", "dovere", "sapere", "volere", "essere", "avere", "favore", "amore", "ore"}


def _subordinata(it: str):
    """Unir dos frases: perché (causa), quando (tiempo), per + infinitivo (finalidad). El calco es la palabra española: «porque», «cuando»,
    «para studiare». Solo una unión por frase, en medio de la frase y no en preguntas (ahí «perché» es «por qué»)."""
    if it.rstrip().endswith("?"):
        return None
    found = [m for m in _SUB_RX.finditer(it) if not (m.group(2) and m.group(3).lower() in _NOT_INF)]
    if len(found) != 1:
        return None
    m = found[0]
    if m.group(1) and m.start() == 0 and m.group(1).lower() == "perché":
        return None   # «Perché…» al comienzo responde a una pregunta: la unión va en medio («Studio perché…»)
    if m.group(1) and re.search(r"\b(so|sai|sa|sappiamo|sapete|sanno|sapevo|capisco|capisci|capisce|chiedo|chiede|dimmi|ditemi|dica|dimmelo|spiega|spieghi|spiegami|spiegatemi|domanda|sapere|capire|chiedere|detto|ecco|da)\b(\s+\w+)?[ ,]*$", it[: m.start()], re.I):
        return None   # «So perché…», «Dimmi quando…»: pregunta indirecta (por qué, cuándo), no causa ni tiempo
    if m.group(2) and re.search(r"\b(grazie|scusa|scusi|scusate|ringrazio|ringraziamo)\b", it[: m.start()], re.I):
        return None   # «Grazie per restare»: «per» de causa (gracias por), no de finalidad
    if m.group(2) and re.match(r"(aver|esser)", m.group(3), re.I):
        return None   # «Grazie per avermi aiutato»: causa con infinitivo compuesto, no finalidad
    w = m.group(1) or m.group(2)
    if m.group(2) and re.search(r"\b(sto|stai|sta|stiamo|state|stanno|stavo|stava|stavano|stavamo|stare)\s+$", it[: m.start(2)], re.I):
        return None   # «sto per uscire» es «estar a punto de», no finalidad
    return Calque("ERR_SUBORDINATA_ES", m.start(), m.end(), w, _cap(_SUB_ES[w.lower()], w), "l1_calque")


_PLURAL_ART = r"(?:i|gli|le|dei|degli|delle|questi|queste|quei|quelle)"
_POSS_PL = r"(?:miei|tuoi|suoi|nostri|vostri|loro|mie|tue|sue|nostre|vostre)"
_PLURAL_RX = re.compile(rf"\b({_PLURAL_ART})\s+(?:{_POSS_PL}\s+)?([a-zàèéìòù]{{3,}})([ie])\b", re.I)
_NO_PLURAL = {"piace", "vuole", "serve", "dice", "parte", "viene", "sente", "legge", "prende", "mette", "vive", "vede", "scrive", "chiede", "chiude", "apre", "dorme", "pare", "deve", "sembre", "troppe", "tutte", "altre", "molte", "poche", "quante", "tante", "alcune", "queste", "quelle", "stesse", "solite", "dopo", "prima", "ieri"}
_MASC_FROM_E = ("nt", "or", "on", "al", "er", "ar", "ur", "ir")  # studenti, fiori, leoni, animali: vienen de -e; el error español (-es) es otro


def _plural(it: str):
    """El plural italiano cambia la vocal final (libro → libri, casa → case); el español agrega -s. Error: «i libros», «le casas»."""
    from wordfreq import zipf_frequency
    found = [m for m in _PLURAL_RX.finditer(it) if m.group(2).lower() + m.group(3).lower() not in _NO_PLURAL]
    if len(found) != 1:
        return None
    m = found[0]
    art, stem, end = m.group(1).lower(), m.group(2), m.group(3).lower()
    fem = art in {"le", "delle", "queste", "quelle"}
    if fem and end != "e" or not fem and end != "i":
        return None
    if not fem and stem.lower().endswith(_MASC_FROM_E):
        return None
    wrong = stem + ("as" if fem else "os")
    if zipf_frequency(wrong, "it") >= zipf_frequency(stem + end, "it") - 1.0 or zipf_frequency(wrong, "it") >= 3.5:   # el error no puede ser una palabra italiana usual (wordfreq trae «casas» por textos con español)
        return None
    return Calque("ERR_PLURAL_FORMA", m.start(2), m.end(3), stem + end, _cap(wrong, stem + end), "morphological")


_NEG = re.compile(r"^\s*Non\s+(\w+(?:are|ere|ire))\b(?=[^?]*[.!]\s*$)", re.I)


@lru_cache(maxsize=1)
def _tu_forms() -> dict[str, str]:
    from pipeline.exercises import present
    return {f.lemma: f.forms[1] for lst in present.FORMS.values() for f in lst}


def _imperativo_neg(it: str):
    """Mandato negativo de «tu»: non + infinitivo («Non parlare!»), no «Non parli!» (que es «tú no hablas»)."""
    m = _NEG.match(it)
    if not m or len(re.findall(r"\w+", it)) > 7 or re.search(r"\b(io|tu|lui|lei|noi|voi|loro)\b", it, re.I):
        return None
    tu = _tu_forms().get(m.group(1).lower())
    if not tu or tu == m.group(1).lower():
        return None
    return Calque("ERR_IMPERATIVO_NEG", m.start(1), m.end(1), m.group(1), tu, "l1_calque")   # «non guardi» existe (no miras; mandato de usted): es el calco de «no mires»


_STARE = re.compile(r"\b(sto|stai|sta|stiamo|state|stanno)\s+(\w+(?:ando|endo))\b", re.I)
_STARE_ESSERE = {"sto": "sono", "stai": "sei", "sta": "è", "stiamo": "siamo", "state": "siete", "stanno": "sono"}


def _stare_gerundio(it: str):
    """«Sto mangiando» (no «sono mangiando»): la acción en curso es stare + gerundio; el español usa «estar», pero «estar» no es «essere» aquí."""
    found = [m for m in _STARE.finditer(it) if not m.group(2).lower().startswith("stand")]
    if len(found) != 1:
        return None
    m = found[0]
    w = m.group(1)
    return Calque("ERR_STARE_GERUNDIO", m.start(1), m.end(1), w, _cap(_STARE_ESSERE[w.lower()], w), "l1_calque")


def _state_adjectives() -> dict[str, str]:
    """Adjetivos de estado que en español van con «estar» y en italiano con essere: forma → «s» (singular) o «p» (plural).
    Fuera quedan los que con stare forman italiano válido: stai tranquillo, state pronti, stai sicuro, sta' zitto, stare seduto, stare attento,
    stare fermo, stare comodo, stare calmo, stare sveglio, stare (da) solo, stai buono, stare chiuso/aperto («quedarse encerrado»)."""
    four = ("stanc", "malat", "content", "arrabbiat", "occupat", "preoccupat", "sposat", "nervos", "rott", "pien",
            "vuot", "sporc", "pulit", "ubriac", "bagnat", "innamorat", "stressat", "annoiat", "fidanzat")
    out: dict[str, str] = {}
    for stem in four:
        hard = stem.endswith("c")   # stanco → stanchi, stanche
        out |= {stem + "o": "s", stem + "a": "s", stem + ("hi" if hard else "i"): "p", stem + ("he" if hard else "e"): "p"}
    return out | {"triste": "s", "tristi": "p", "incinta": "s", "d'accordo": ""}


STATE_ADJ = _state_adjectives()
_ESSERE_STATE = re.compile(r"\b(sono|sei|è|siamo|siete)\s+(?:(?:molto|troppo|già|ancora|così|sempre|proprio|davvero|tanto|tutto|tutta|un po')\s+)?("
                           + "|".join(sorted(map(re.escape, STATE_ADJ), key=len, reverse=True)) + r")(?![\w'])", re.I)
_ESSERE_TO_STARE = {"sei": "stai", "è": "sta", "siamo": "stiamo", "siete": "state"}


def _essere_stare(it: str):
    """«Sono stanco», «il negozio è chiuso», «sono d'accordo» (no «sto stanco», «sta chiuso», «sto d'accordo»): el estado se dice con essere;
    el «estar» del español no es stare. Lista cerrada de adjetivos; «sono» se resuelve por el número del adjetivo (o por «io»/«loro» si es invariable)."""
    found = [m for m in _ESSERE_STATE.finditer(it) if not re.search(r"\b(?:si|mi|ti|ci|vi)\s+$", it[:m.start(1)], re.I)]
    if len(found) != 1:
        return None
    m = found[0]
    w = m.group(1)
    if w.lower() == "sono":
        num = STATE_ADJ[m.group(2).lower()]
        if not num:
            subj = re.search(r"\b(io|loro)\s+(?:non\s+)?$", it[:m.start(1)], re.I)
            num = {"io": "s", "loro": "p"}.get(subj.group(1).lower()) if subj else ""
        if not num:
            return None
        wrong = "sto" if num == "s" else "stanno"
    else:
        wrong = _ESSERE_TO_STARE[w.lower()]
    return Calque("ERR_ESSERE_STARE", m.start(1), m.end(1), w, _cap(wrong, w), "l1_calque")


_MI_TI = re.compile(r"\b(mi|ti)\s+(amo|ami|ama|vedo|vedi|vede|sento|senti|sente|capisco|capisci|capisce|aiuto|aiuti|aiuta|conosco|conosci|conosce|chiami|chiama|chiamo|voglio|vuoi|vuole)\b", re.I)
_MI_TI_ES = {"mi": "me", "ti": "te"}


def _mi_ti(it: str):
    """«Ti amo», «mi vedi» (no «te amo», «me ves»): los pronombres átonos de 1.ª y 2.ª persona son mi y ti; me y te son del español."""
    found = [m for m in _MI_TI.finditer(it) if not (m.group(2).lower().startswith("chiam") and m.group(1).lower() == "mi")]   # «mi chiamo» es otra unidad
    if len(found) != 1:
        return None
    m = found[0]
    p = m.group(1)
    return Calque("ERR_CLITICO_MI_TI", m.start(1), m.end(1), p, _cap(_MI_TI_ES[p.lower()], p), "l1_calque")



# ── ERR_PARTITIVO: «Ho visto dei ragazzi» → *«Ho visto uni ragazzi» (calco de «unos chicos») ─────────────────────────────────────
# Solo tras un verbo de una lista cerrada (o «ci sono»): tras un sustantivo, «dei» es «de los» («il libro dei ragazzi»), no partitivo.
_PART_VERBS = (
    "ho|hai|ha|abbiamo|avete|hanno|sono|sei|siamo|siete|vedo|vedi|vede|vediamo|compro|compri|compra|compriamo|comprano|voglio|vuoi|vuole|"
    "vogliamo|vorrei|vorresti|mangio|mangi|mangia|mangiamo|bevo|bevi|beve|prendo|prendi|prende|prendiamo|cerco|cerchi|cerca|conosco|conosci|"
    "conosce|leggo|leggi|legge|scrivo|scrivi|scrive|porto|porti|porta|servono|vende|vendono|visto|comprato|conosciuto|trovato|mangiato|letto|"
    r"preso|fatto|ricevuto|scritto|portato|incontrato|regalato|invitato|ci\s+sono|c'erano|ci\s+saranno")
_PARTITIVO = re.compile(r"(?:^|[\s,])(?:" + _PART_VERBS + r")\s+(?:anche\s+|ancora\s+|sempre\s+)?(dei|degli|delle)\s+\w", re.I)


def _partitivo(it: str):
    """El partitivo plural (dei, degli, delle = unos, unas) no se traduce con «uni/une»: el español «unos libros» lleva a *«uni libri»."""
    found = list(_PARTITIVO.finditer(it))
    if len(found) != 1:
        return None
    m = found[0]
    art = m.group(1)
    return Calque("ERR_PARTITIVO", m.start(1), m.end(1), art, _cap("une" if art.lower() == "delle" else "uni", art), "l1_calque")

_GENERATORS: dict[str, Callable[[str], Calque | None]] = {
    "ERR_AUX_ESSERE": _aux_essere,
    "ERR_PARTITIVO": _partitivo,
    "ERR_PREP_PLACE": _prep_place,
    "ERR_CE_AGREEMENT": _ce_agreement,
    "ERR_PERSONAL_A": _personal_a,
    "ERR_POSSESSIVE_ARTICLE": _possessive_article,
    "ERR_PREP_ARTICLE_CONTRACTION": _prep_article_contraction,
    "ERR_COMPARATIVE_DI": _comparative_di,
    "ERR_TENERE_AVERE": _tenere_avere,
    "ERR_ARTICLE_ALLOMORPH": _article_allomorph,
    "ERR_PARTICIPLE_AGREEMENT": _participle_agreement,
    "ERR_POSSESSIVE_SPELLING": _possessive_spelling,
    "ERR_CONGIUNTIVO_OPINION": _congiuntivo_opinion,
    "ERR_PIACERE_ACCORDO": _piacere,
    "ERR_GENERE_ES": _genere,
    "ERR_INDEFINITE_ARTICLE": _indefinite,
    "ERR_RIFLESSIVO_PRONOME": _riflessivo,
    "ERR_PARTICIPIO_ES": _participio,
    "ERR_ORA_ES": _ora,
    "ERR_CHIAMARSI": _chiamarsi,
    "ERR_PRONOME_TONICO": _tonico,
    "ERR_IMPERATIVO_FORMA": _imperativo,
    "ERR_PLURAL_FORMA": _plural,
    "ERR_STARE_GERUNDIO": _stare_gerundio,
    "ERR_ESSERE_STARE": _essere_stare,
    "ERR_CLITICO_MI_TI": _mi_ti,
    "ERR_IMPERATIVO_NEG": _imperativo_neg,
    "ERR_IMPERATIVO_VOI": _imperativo_voi,
    "ERR_SUBORDINATA_ES": _subordinata,
    **{c: _vocab_for(c) for c in _vocab_codes()},
    **{c: _phonetic_for(c) for c in ("ERR_C_G_PALATAL", "ERR_SC_PALATAL", "ERR_GLI_PALATAL", "ERR_GN_Z_SPELLING", "ERR_CONSONANTE_DOPPIA")},
    **{c: _present_for(c) for c in ("ERR_PRESENT_ARE", "ERR_PRESENT_ERE_IRE", "ERR_PRESENT_ESSERE_AVERE", "ERR_PRESENT_IRREGULAR", "ERR_PRESENT_IRREGULAR_2", "ERR_PRESENT_IRREGULAR_3", "ERR_PRESENT_MODAL")},
}
# ── A2: generadores de calques_a2.py (importado aquí al final porque ese módulo usa Calque y helpers de este) ──────────────────
from pipeline.exercises import calques_a2 as _a2  # noqa: E402

_GENERATORS.update(_a2.GENERATORS)
for _code, _ext in _a2.EXTENSIONS.items():   # generadores que ya existían (u09, u10): el original manda y el de A2 completa
    _GENERATORS[_code] = (lambda base, ext: lambda it: base(it) or ext(it))(_GENERATORS[_code], _ext)


# ── Variantes erróneas escritas a mano (cápsulas sin generador seguro: pasado vs imperfetto, ci, adverbios…) ─────────────────────
MANUAL_FILE = Path(__file__).with_name("manual_calques.json")
PROMISED_FILE = Path(__file__).with_name("promised_calques.json")   # variantes para las formas que prometen las metas (barrido 08)
MANUAL_KINDS = {"l1_calque", "hypercorrection", "morphological", "omission", "tense_mismatch", "aspect_mismatch", "different_word"}


@lru_cache(maxsize=1)
def manual_table() -> dict[str, dict[str, dict]]:
    """código → {oración italiana: entrada}. Cada entrada: it, correct (tramo que aparece UNA vez), wrong, kind, audit2.
    Si una oración está en los dos archivos, manda el de las metas."""
    table: dict[str, dict[str, dict]] = {}
    for file in (MANUAL_FILE, PROMISED_FILE):
        for code, entries in (json.loads(file.read_text(encoding="utf8")) if file.exists() else {}).items():
            table.setdefault(code, {}).update({e["it"]: e for e in entries})
    return table


def manual_codes() -> tuple[str, ...]:
    return tuple(manual_table())


def validate_manual_entry(e: dict) -> list[str]:
    """Defectos de una entrada manual (vacío = válida): la segunda auditoría es obligatoria y el tramo correcto debe aparecer una sola vez."""
    errs = []
    if not all(k in e for k in ("it", "correct", "wrong", "kind", "audit2")):
        return ["faltan campos"]
    if e["audit2"] not in ("ok", "otra-ia", "cambiada-tras-auditoria", "misma-ia"):   # «otra-ia»: la confirmó un auditor independiente; las dos últimas no pasaron por él tal como están (se declara)
        errs.append("sin segunda auditoría (audit2 != ok)")
    if e["kind"] not in MANUAL_KINDS:
        errs.append(f"kind desconocido: {e['kind']}")
    if e["it"].count(e["correct"]) != 1:
        errs.append("el tramo correcto no aparece exactamente una vez")
    if e["wrong"] == e["correct"] or not e["wrong"].strip():
        errs.append("la variante errónea es igual al tramo correcto o está vacía")
    return errs


def _manual(code: str, it: str) -> Calque | None:
    e = manual_table().get(code, {}).get(it)
    if not e or validate_manual_entry(e):
        return None
    i = it.index(e["correct"])
    return Calque(code, i, i + len(e["correct"]), e["correct"], e["wrong"], e["kind"], listen=e.get("listen", False), manual=True)


CALQUE_CODES: tuple[str, ...] = tuple(dict.fromkeys([*_GENERATORS, *manual_codes()]))


def find_calque(code: str, it: str) -> Calque | None:
    """Primero la variante a mano (si la hay para esa oración), luego el generador del código."""
    c = _manual(code, it)
    if c:
        return c
    gen = _GENERATORS.get(code)
    return gen(it) if gen else None
