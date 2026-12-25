"""Formas que la meta de cada lección promete y que, por eso, la práctica y la prueba deben incluir.

Cada forma es (nombre, expresión regular). La expresión se busca en la frase en minúsculas con lo que se pregunta entre comillas angulares:
«ho» diciotto anni. Así se exige que el ejercicio pregunte la forma y no solo que aparezca de paso. Con el reparto por dificultad, «hace /
desde hace» se aprobaba sin un solo «da», y los partitivos sin «della» (barrido 08 de lecciones). Lo usa `course.assign_parts`; lo comprueba
`tests/py/test_barrido08_metas.py`."""
import re

from pipeline.exercises.calques import find_calque


def _w(*forms: str) -> str:
    return "«(?:" + "|".join(forms) + ") ?»"


def _each(*forms: str) -> tuple[tuple[str, str], ...]:
    return tuple((f, f"«{re.escape(f)}(?: [^»]*)?»") for f in forms)   # «una» o «una mela»: a veces se pregunta con su sustantivo


_KIN = r"(?:padre|madre|sorella|fratello|figlio|figlia|zio|zia|nonno|nonna|moglie|marito)"

PROMISED: dict[str, tuple[tuple[str, str], ...]] = {
    # A1
    "ERR_TENERE_AVERE": (("edad", r"».*\bann[io]\b"), ("fame", r"».*\bfame\b"), ("sete", r"».*\bsete\b"), ("sonno", r"».*\bsonno\b")),
    "ERR_ARTICLE_ALLOMORPH": _each("lo", "gli", "il", "l'", "i"),
    "ERR_INDEFINITE_ARTICLE": _each("un", "uno", "una", "un'"),
    "ERR_POSSESSIVE_ARTICLE": (("parentesco sin artículo", rf"«(?:mi[oa]|tu[oa]|su[oa])» {_KIN}\b"), ("con artículo", r"«(?:il|la|i|le) ")),
    "ERR_PREP_ARTICLE_CONTRACTION": _each("nel", "nella", "sul", "sulla", "dal"),
    "ERR_PRESENT_ERE_IRE": (("-ere", r"«(?:vedo|scriv\w+|leggo|legge|leggi|credete|risponde|viviamo|vive|vivono)»"),
                            ("-ire", r"«(?:dorm\w+|apr\w+|part\w+|sent\w+|segu\w+|offr\w+)»"), ("-isc-", r"«\w+isc(?:o|i|e|ono)»")),
    "ERR_ORA_ES": (("è l'una", r"«è l'una»"), ("e un quarto", r"«e un»"), ("mezza", r"«(?:mezza|mezzo)»"), ("meno", r"«meno un»")),
    "ERR_STARE_GERUNDIO": _each("sto", "stai", "sta", "stiamo", "stanno"),
    "ERR_ESSERE_STARE": (("essere", r"«(?:sono|sei|è|siamo|siete)»"), ("stare bene", r"«(?:sto|stai|sta|stiamo|state|stanno)» (?:bene|male|meglio)")),
    "ERR_VOC_DIMOSTRATIVI": _each("quel", "quell'", "quello", "quella", "quei", "quegli", "questo", "questa"),
    "ERR_PARTITIVO": _each("del", "dello", "della", "dell'", "dei", "degli", "delle"),
    "ERR_VOC_TEMPO": (("il primo", r"«il primo»"), ("ordinales", _w("secondo", "terza"))),
    "ERR_VOC_TEMPOLIBERO": (("giocare a", r"«a (?:calcio|tennis)»"), ("fare una passeggiata", r"«fare» una passeggiata")),
    "ERR_VOC_DIREZIONI": (("a destra, dritto", _w("a destra", "dritto")), ("a sinistra", _w("a sinistra"))),
    "ERR_VOC_TRASPORTI": (("in treno, in macchina", _w("in treno", "in macchina")), ("a piedi", _w("a piedi"))),
    "ERR_VOC_CUCINA": (("ceno", r"«cen(?:o|iamo)»"), ("pranzo (verbo)", r"«pranz(?:o» all|iamo»)")),
    "ERR_CONSONANTE_DOPPIA": (("sette / sete", _w("sette", "sete")), ("cappello", _w("cappello")), ("nonno", _w("nonno"))),
    "ERR_VOC_VORREI": _each("vorrei", "vorremmo", "prendo", "prendiamo"),
    "ERR_VOC_CONNETTIVI": _each("e", "ma", "perché", "quando", "poi", "però", "anche"),
    # A2
    "ERR_COMPARATIVE_DI": (("di me, di lui", r"«di» (?:me|te|lui|lei|noi|voi|loro)\b"), ("di + nombre", _w("di")), ("che", _w("che")), ("come, quanto", r"come «|«(?:come|quanto)»")),
    "ERR_AVVERBI_PASSATO": tuple((a, rf"«[^»]*\b{a}\b") for a in ("già", "ancora", "appena", "più", "mai")),
    "ERR_CE_IMPERFETTO": (("c'era", _w("era", "c'era")), ("c'erano", _w("erano", "c'erano")), ("c'è stato", r"«c'è stat[oa]»"), ("ci sono stati", r"«ci sono stat[ie]»")),
    "ERR_TEMPO_FA_DA": (("fa", r"\bfa»"), ("da", r"«da "), ("fra", r"«(?:fra|tra) "), ("per", _w("per"))),
    "ERR_PARTICIPLE_AGREEMENT_CLITIC": (("l'ho vista", r"\bl'h?\w+ «\w+a»"), ("li ho comprati", r"\bli h?\w+ «\w+i»"), ("le ho viste", r"\ble h?\w+ «\w+e»")),
    "ERR_RELATIVO_CHE": (("quello che", _w("quello", "ciò")), ("che", _w("che"))),
    "ERR_SPAZIO_PREP": (("di fronte a", r"\bdi fronte «"), ("accanto a", r"\baccanto «"), ("in fondo a", r"\bin fondo «")),
    "ERR_DATE_ORARI": (("fecha", r"«il (?:primo|due|tre|dieci)[^»]*»"), ("año", _w("nel")), ("dalle… alle…", r"«dalle \w+»"), ("hora", r"«alle \w+»")),
    "ERR_SI_IMPERSONALE": (("si", r"«si(?: \w+a)?»"), ("si vendono", r"«si \w+no»"), ("carteles", r"«vietato ")),
    "ERR_PREP_FIXED_GOV": (("smettere di", r"\b(?:smett\w+|smesso) «di»"), ("cercare di", r"\bcerc\w+ «di»"), ("pensare a", r"\bpens\w+ «a»")),
    "ERR_IMPERATIVO_PRONOMI": (("dammi", _w("dammi")), ("dimmi", _w("dimmi")), ("fallo", _w("falla", "fallo")), ("digli, vacci", _w("digli", "vacci", "dalle")), ("voi", _w("datemi", "chiamami"))
                               , ("non farlo", _w("farlo", "dirlo"))),
    "ERR_ACCENT_TRANSFER": (("più", _w("più")), ("può", _w("può")), ("perché", _w("perché")), ("po'", r"«po'»"), ("qual è", _w("qual è")), ("dobles", _w("bellissimo", "tutto"))),
    "ERR_CLITIC_CI": (("ci vuole", r"«ci v(?:uol|orr)\w+»"), ("ci vogliono", _w("ci vogliono")), ("ci metto", r"«ci mett\w+»"), ("ci vado", _w("ci vado", "ci va")), ("ci penso", _w("ci penso", "ci pensi"))),
    "ERR_OPINIONE": (("secondo me", _w("secondo me")), ("d'accordo", r"d'accordo»"), ("penso di sì", r"«di (?:sì|no)»"), ("penso di", _w("penso di"))),
    "ERR_SUBORDINATE": (("perché", _w("perché")), ("per + infinitivo", r"«per» \w+(?:are|ere|ire)\b"), ("per questo", _w("per questo"))),
    "ERR_COLLOCATION_CALQUE": (("rendersi conto", r"«(?:res[oaie]|rend\w+)» conto"), ("fare una passeggiata", r"«\w+» una passeggiata"), ("fare attenzione", r"«\w+» (?:più )?attenzione")),
    "ERR_MANCARE": (("mi manchi, ti manco", r"«(?:mi )?manchi»|«mancate»|«ti manco»"), ("manca", _w("manca")), ("mancano", _w("mancano"))),
    "ERR_CONDIZIONALE_PERSONA": (("vorrei", _w("vorrei")), ("dovresti", _w("dovresti")), ("vorrebbe", _w("vorrebbe")), ("potrebbe", _w("potrebbe")), ("vorremmo", _w("vorremmo", "dovremmo"))),
    "ERR_SAPERE_CONOSCERE": (("sapere", r"«s(?:o|ai|a|app\w+|anno|apev\w+|apete)»"), ("conoscere", r"«conosc\w+»")),
    "ERR_PLURALE_CO_CA": (("-ci", _w("amici", "nemici", "greci", "simpatici", "classici")), ("bianchi", _w("bianchi", "stanchi", "pochi", "tedeschi")), ("-che", _w("amiche", "poche", "stanche", "bianche", "tedesche", "antiche"))),
    "ERR_VOC_FALSI_CITTA": _each("pronto", "presto", "ufficio", "incinta", "fabbrica", "fattoria"),
    "ERR_VOC_VIAGGIO": _each("prenotare", "ostello", "guasto"),
    "ERR_VOC_CARATTERE": (("straniero/a", _w("straniero", "straniera")), ("vicina", _w("vicina"))),
    "ERR_VOC_CULTURA": _each("mostra", "spettacolo", "puntata", "scaricare"),
}
_COMPILED = {code: tuple((name, re.compile(rx)) for name, rx in forms) for code, forms in PROMISED.items()}


def promised_form(code: str, it: str) -> str | None:
    """La forma prometida que pregunta el ejercicio de esa frase, o None."""
    c = find_calque(code, it) if code in _COMPILED else None
    if not c:
        return None
    marked = f"{it[:c.start]}«{it[c.start:c.end]}»{it[c.end:]}".lower()
    return next((name for name, rx in _COMPILED[code] if rx.search(marked)), None)
