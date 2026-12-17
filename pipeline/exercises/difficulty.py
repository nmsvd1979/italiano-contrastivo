"""Carga gramatical de una oración italiana: cuánta gramática hay que manejar para entenderla, aparte de su largo.

Sirve para ordenar las frases de una unidad de la más fácil a la más difícil. Antes el orden era por largo (dentro de cada nivel
estimado), y «Vado a casa perché sono stanco» quedaba antes que «La mia amica italiana studia medicina»: más corta, pero con
más gramática (diagnóstico 2026-12-17, D-1). Es determinista y solo mira el texto: no usa spaCy.
"""
import re

_PP = re.compile(r"\b(?:ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete)\s+(?:\w+\s+)?\w+(?:at|ut|it)[oaie]\b|"
                 r"\b(?:ho|hai|ha|abbiamo|avete|hanno)\s+(?:\w+\s+)?(?:fatto|detto|visto|preso|messo|scritto|letto|aperto|chiuso|perso|rotto|risposto|scelto|deciso|speso)\b", re.I)
_SUBORD = re.compile(r"\b(?:che|perché|quando|mentre|se|dove|siccome|finché|anche se|prima di|dopo aver\w*|dopo esser\w*)\b", re.I)
_CLITIC = re.compile(r"\b(?:mi|ti|ci|vi|si|ne|gli)\b", re.I)
_NEG = re.compile(r"\bnon\b", re.I)
_MODAL = re.compile(r"\b(?:posso|puoi|può|possiamo|potete|possono|devo|devi|deve|dobbiamo|dovete|devono|voglio|vuoi|vuole|vogliamo|volete|vogliono)\b", re.I)
_PREP_ART = re.compile(r"\b(?:a|de|ne|da|su)(?:l|llo|lla|i|gli|lle)\b|\b(?:all|dell|nell|dall|sull)['’]", re.I)
_TENSE = re.compile(r"\b\w{3,}(?:erò|erai|erà|eremo|erete|eranno|irò|irà|erei|eresti|erebbe|avo|avi|ava|avamo|avano|evo|evi|eva|evamo|evano)\b", re.I)


def grammar_load(it: str) -> int:
    """0 = una frase simple en presente. Suma puntos por cada cosa que complica: pasado compuesto, otro tiempo, subordinada,
    clíticos, negación, verbo modal, preposición articulada y comas. La palabra interrogativa que abre la frase no cuenta."""
    body = re.sub(r"^\W*\w+", "", it)   # «Quando parti?», «Dove abiti?»: la primera palabra no es una subordinada
    return (2 * bool(_PP.search(it)) + 2 * bool(_TENSE.search(it)) + 2 * len(_SUBORD.findall(body)) + len(_CLITIC.findall(it))
            + bool(_NEG.search(it)) + bool(_MODAL.search(it)) + bool(_PREP_ART.search(it)) + it.count(","))
