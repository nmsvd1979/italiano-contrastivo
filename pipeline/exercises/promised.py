"""Formas que la meta de cada lección o la tabla de su regla prometen y que, por eso, la práctica y la prueba deben incluir.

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
    "ERR_ARTICLE_ALLOMORPH": (("lo ante gn, ps", r"«lo» (?:gn|ps)"), ("le", r"«le»")) + _each("lo", "gli", "il", "l'", "i"),
    "ERR_INDEFINITE_ARTICLE": _each("un", "uno", "una", "un'"),
    "ERR_POSSESSIVE_ARTICLE": (("vostro", r"«(?:il|la|i|le) vostr[oaie]»"), ("loro", r"«(?:il|la|i|le) loro»"), ("parentesco sin artículo", rf"«(?:mi[oa]|tu[oa]|su[oa])» {_KIN}\b"), ("con artículo", r"«(?:il|la|i|le) ")),
    "ERR_PREP_ARTICLE_CONTRACTION": _each("nel", "nella", "sul", "sulla", "dal"),
    "ERR_PRESENT_ERE_IRE": (("finire", r"«finisc\w+»"), ("preferire", r"«preferisc\w+»"),
        ("-ere", r"«(?:vedo|scriv\w+|leggo|legge|leggi|credete|risponde|viviamo|vive|vivono)»"),
                            ("-ire", r"«(?:dorm\w+|apr\w+|part\w+|sent\w+|segu\w+|offr\w+)»"), ("-isc-", r"«\w+isc(?:o|i|e|ono)»")),
    "ERR_ORA_ES": (("che ore sono", r"\bche «or[ea]»"), ("è l'una", r"«è l'una»"), ("e un quarto", r"«e un»"), ("mezza", r"«(?:mezza|mezzo)»"), ("meno", r"«meno(?: un)?»")),
    "ERR_AUX_ESSERE": (("ho camminato", r"«(?:ho|hai|ha|abbiamo|avete|hanno)»"),
        ("è", _w("è")), ("siamo", _w("siamo")), ("sei", _w("sei")), ("sono", _w("sono"))),   # la prueba era toda con «sei» (docs/loop/ronda-18-profesor.md, I3)
    "ERR_STARE_GERUNDIO": _each("sto", "stai", "sta", "stiamo", "state", "stanno"),
    "ERR_ESSERE_STARE": (("stiamo bene", r"«stiamo» (?:bene|male|meglio)"), ("state bene", r"«state» (?:bene|male|meglio)"), ("stanno bene", r"«stanno» (?:bene|male|meglio)"),
        ("essere", r"«(?:sono|sei|è|siamo|siete)»"), ("stare bene", r"«(?:sto|stai|sta|stiamo|state|stanno)» (?:bene|male|meglio)")),
    "ERR_VOC_DIMOSTRATIVI": _each("quelli", "quelle", "quel", "quell'", "quello", "quella", "quei", "quegli", "questo", "questa"),
    "ERR_PARTITIVO": _each("del", "dello", "della", "dell'", "dei", "degli", "delle"),
    "ERR_VOC_TEMPO": (("il primo", r"«il primo»"), ("ordinales", _w("secondo", "terza")), ("cuarto a décimo", _w("quarto", "ottavo")), ("fecha", r"«il (?:due|dieci) \w+»")),
    "ERR_VOC_TEMPOLIBERO": (("giocare a", r"«a (?:calcio|tennis)»"), ("fare una passeggiata", r"«fare» una passeggiata")),
    "ERR_VOC_DIREZIONI": (("giri (usted)", r"«giri»"), ("vada dritto (usted)", r"«vada»"),
        ("a destra, dritto", _w("a destra", "dritto")), ("a sinistra", _w("a sinistra"))),
    "ERR_VOC_TRASPORTI": (("in treno, in macchina", _w("in treno", "in macchina")), ("a piedi", _w("a piedi"))),
    "ERR_VOC_CUCINA": (("ceno", r"«cen(?:o|iamo)»"), ("pranzo (verbo)", r"«pranz(?:o» all|iamo»)")),
    "ERR_CONSONANTE_DOPPIA": (("palla / pala", r"«palla»"), ("penna / pena", r"«penna»"),
        ("sette / sete", _w("sette", "sete")), ("cappello", _w("cappello")), ("nonno", _w("nonno"))),
    "ERR_VOC_VORREI": _each("vorrei", "vorremmo", "prendo", "prendiamo", "mi dà"),
    "ERR_VOC_CONNETTIVI": _each("e", "ma", "perché", "quando", "poi", "però", "anche"),
    # Filas de la tabla de la regla que nadie preguntaba (revisión de todas las tablas, ronda 16).
    "ERR_CHIAMARSI": (("si chiamano", r"«si» chiamano\b"),
        ("ti chiami", _w("ti")), ("mi chiamo", _w("mi")), ("vi chiamate", _w("vi")), ("ci chiamiamo", r"«ci chiamiamo»")),
    "ERR_PLURAL_FORMA": (("-che, -ghe", r"«\w+[cg]he»"), ("-chi, -ghi", r"«\w+[cg]hi»"), ("arance", r"«\w+(?:nce|cce|gge)»"), ("no cambia", r"«(?:film|autobus|sport|bar|città)»")),
    "ERR_POSSESSIVE_SPELLING": (("miei, mie", _w("miei", "mie")), ("tuoi, tue", _w("tuoi", "tue")), ("suoi, sue", _w("suoi", "sue"))),
    "ERR_CLITICO_MI_TI": (("con me, con te", r"«con (?:me|te)»"), ("per me, per te", r"«per (?:me|te)»"), ("lo, la", _w("lo", "la"))),
    "ERR_PRESENT_IRREGULAR": (("ustedes", _w("andate", "fate", "state", "venite")), ("ellos", _w("vanno", "fanno", "stanno", "vengono")), ("andare", _w("vado", "vai", "va", "andiamo")), ("fare", _w("faccio", "fai", "fa", "facciamo")),
                              ("venire", _w("vengo", "vieni", "viene", "veniamo")), ("stare", _w("sto", "stai", "sta", "stiamo"))),
    "ERR_PRESENT_IRREGULAR_2": (("dare", _w("do", "dai", "dà")), ("diamo, date, danno", _w("diamo", "date", "danno")), ("dire", _w("dico", "dici", "dice")), ("diciamo, dite, dicono", _w("diciamo", "dite", "dicono")),
                                ("sapere", _w("so", "sai", "sa")), ("sappiamo, sapete, sanno", _w("sappiamo", "sapete", "sanno"))),
    "ERR_PRESENT_IRREGULAR_3": (("esco, esci, esce", _w("esco", "esci", "esce")), ("usciamo", _w("usciamo")), ("uscite", _w("uscite")), ("escono", _w("escono")), ("bevo, bevi, beve", _w("bevo", "bevi", "beve")), ("beviamo, bevete", _w("beviamo", "bevete")), ("bevono", _w("bevono"))),
    "ERR_CE_AGREEMENT": (("non c'è", r"\bnon «c'è»"), ("non ci sono", r"\bnon «ci sono»"), ("c'è", r"«c'è»"), ("ci sono", r"«ci sono»")),
    "ERR_PREP_PLACE": (("negli Stati Uniti", _w("negli", "nei")), ("da mia zia", _w("da", "dal", "dalla")), ("a", _w("a", "ad")), ("in", _w("in"))),
    "ERR_PIACERE_ACCORDO": (("a me piace", r"«me piac\w+»"),
        ("gli piace", r"«gli»|\bgli «piac"), ("le piace", r"«le»|\ble «piac"), ("ci piace, vi piace", r"«[cv]i»|«voi»|\b[cv]i «piac"), ("non mi piace", r"\bnon \w+ «piac")),
    "ERR_IMPERATIVO_FORMA": (("fare", _w("fai", "fa'")), ("andare", _w("vai", "va'")), ("stare", _w("stai", "sta'")), ("dire", _w("di'")), ("dare", _w("dai", "da'"))),
    "ERR_IMPERATIVO_NEG": (("ustedes", r"\bnon «\w+[aei]te»"),),
    "ERR_IMPERATIVO_VOI": (("siate", _w("siate")), ("abbiate", _w("abbiate")), ("no… (ustedes)", r"\bnon «\w+[aei]te»")),
    # A2
    "ERR_COMPARATIVE_DI": (("di + artículo", r"«(?:del|della|dello|dell'[^»]*|dei|degli|delle)»"), ("di me, di lui", r"«di» (?:me|te|lui|lei|noi|voi|loro)\b"), ("di + nombre", _w("di")), ("che", _w("che")), ("come, quanto", r"come «|«(?:come|quanto)»")),
    "ERR_AVVERBI_PASSATO": tuple((a, rf"«[^»]*\b{a}\b") for a in ("già", "ancora", "appena", "più", "mai")),
    "ERR_CE_IMPERFETTO": (("no había", r"\bnon «c'era(?:no)?»"), ("c'era", _w("era", "c'era")), ("c'erano", _w("erano", "c'erano")), ("c'è stato", r"«c'è stat[oa]»"), ("ci sono stati", r"«ci sono stat[ie]»")),
    "ERR_TEMPO_FA_DA": (("in due giorni", r"«in \w+ \w+»"),
        ("scorso", _w("scorso", "scorsa")), ("fa", r"\bfa»"), ("da", r"«da "), ("fra", r"«(?:fra|tra) "), ("per", _w("per"))),
    "ERR_PARTICIPLE_AGREEMENT_CLITIC": (("l'ho vista", r"\bl'h?\w+ «\w+a»"), ("li ho comprati", r"\bli h?\w+ «\w+i»"), ("le ho viste", r"\ble h?\w+ «\w+e»")),
    "ERR_RELATIVO_CHE": (("quello che", _w("quello", "ciò")), ("che", _w("che"))),
    "ERR_SPAZIO_PREP": (("di fronte a", r"\bdi fronte «"), ("accanto a", r"\baccanto «"), ("in fondo a", r"\bin fondo «"), ("intorno a", r"«intorno "), ("sotto", r"«sotto ")),
    "ERR_DATE_ORARI": (("año con letras", r"«duemila\w+»"), ("l'otto, l'undici", r"«l'(?:otto|undici) \w+»"), ("desde un año", r"«dal»"),
        ("fecha", r"«il (?:primo|due|tre|cinque|dieci|venti)[^»]*»"), ("año", _w("nel")), ("dalle… alle…", r"«dalle \w+»"), ("hora", r"«alle \w+»")),
    "ERR_SI_IMPERSONALE": (("non + verbo (cartel)", r"«non \w+re»"), ("obbligatorio, permesso", r"«(?:obbligatorio|permesso)»"),
        ("si dice", r"«si» dice"), ("si", r"«si(?: \w+a)?»"), ("si vendono", r"«si \w+no»"), ("carteles", r"«vietato ")),
    "ERR_PREP_FIXED_GOV": (("smettere di", r"\b(?:smett\w+|smesso) «di»"), ("cercare di", r"\bcerc\w+ «di»"), ("pensare a", r"\bpens\w+ «a»"), ("riuscire a", r"«ri(?:esc|usc)\w+ a»"), ("sognare di", r"«sogn\w+ di»"), ("interessato a", r"\binteressat\w «")),
    "ERR_IMPERATIVO_PRONOMI": (("dammi", _w("dammi")), ("dimmi", _w("dimmi")), ("fallo", _w("falla", "fallo")), ("digli, vacci", _w("digli", "vacci", "dalle")), ("voi", _w("datemi", "chiamami"))
                               , ("non farlo", _w("farlo", "dirlo"))),
    "ERR_ACCENT_TRANSFER": (("è (no e)", r"«è»"), ("vorremmo", r"«vorremmo»"),
        ("più", _w("più")), ("può", _w("può")), ("perché", _w("perché")), ("po'", r"«po'»"), ("qual è", _w("qual è")), ("dobles", _w("bellissimo", "tutto")), ("-remo / -remmo", r"«\w+rem?mo»")),
    "ERR_CLITIC_CI": (("ci vuole", r"«ci v(?:uol|orr)\w+»"), ("ci vogliono", _w("ci vogliono")), ("ci metto", r"«ci mett\w+»"), ("ci vado", _w("ci vado", "ci va")), ("ci penso", _w("ci penso", "ci pensi")), ("me ne vado", _w("me ne vado"))),
    "ERR_OPINIONE": (("secondo me", _w("secondo me")), ("secondo te", _w("secondo te")), ("d'accordo", r"d'accordo»"), ("penso di sì", r"«di (?:sì|no)»"), ("penso di", _w("penso di"))),
    "ERR_SUBORDINATE": (("non so perché", r"\b(?:so|sai|sa) «perché»"), ("perché", _w("perché")), ("per + infinitivo", r"«per» \w+(?:are|ere|ire)\b"), ("per questo", _w("per questo"))),
    "ERR_COLLOCATION_CALQUE": (("rendersi conto", r"«(?:res[oaie]|rend\w+)» conto"), ("fare una passeggiata", r"«\w+» una passeggiata"), ("fare attenzione", r"«\w+» (?:più )?attenzione"), ("fare un giro", r"«\w+» un giro")),
    "ERR_MANCARE": (("mi mancate", r"«(?:[mc]i )?mancate»"),
        ("mi manchi, ti manco", r"«(?:mi )?manchi»|«mancate»|«ti manco»"), ("manca", _w("manca")), ("mancano", _w("mancano"))),
    "ERR_CONDIZIONALE_PERSONA": (("vorrei", _w("vorrei")), ("dovresti", _w("dovresti")), ("vorrebbe", _w("vorrebbe")), ("potrebbe", _w("potrebbe")), ("vorremmo", _w("vorremmo", "dovremmo")), ("dovreste", _w("dovreste", "vorreste")), ("dovrebbero", _w("dovrebbero", "vorrebbero"))),
    "ERR_SAPERE_CONOSCERE": (("ho conosciuto", _w("conosciuto")), ("sapere", r"«s(?:o|ai|a|app\w+|anno|apev\w+|apete)»"), ("conoscere", r"«conosc\w+»")),
    "ERR_PLURALE_CO_CA": (("psicologi", r"«\w+ogi»"), ("-ghi, -ghe", r"«\w+gh[ie]»"), ("-ci", _w("amici", "nemici", "greci", "simpatici", "classici")), ("bianchi", _w("bianchi", "stanchi", "pochi", "tedeschi")), ("-che", _w("amiche", "poche", "stanche", "bianche", "tedesche", "antiche"))),
    # Filas de la tabla que nadie preguntaba, A2 (ronda 16).
    "ERR_DOVERE_PASSATO": (("ho potuto", _w("potuto")), ("potevo", r"«potev\w+»"), ("ho voluto, volevo", r"«vol(?:uto|ev\w+)»")),
    "ERR_PRIMA_DI": (("dopo essere uscito", r"«dopo essere \w+»"),
        ("dopo aver mangiato", r"«dopo aver \w+»"), ("prima di uscire", r"«prima di \w+»"), ("dopo la scuola", r"«dopo (?!aver\b)[^»]+»")),
    "ERR_COMPARATIVO_IRREG": (("è meglio", r"\bè «meglio»"),
        ("peggio", _w("peggio")), ("peggiore", _w("peggiore", "peggior"))),
    "ERR_INDEFINITI": (("nessuno studente", r"«nessuno»"), ("nessuna", r"«nessuna»"), ("nessun'amica", r"«nessun'\w+»"),
        ("niente di", r"«niente di \w+»"), ("dei", _w("dei"))),
    "ERR_SE_SI": (("si chiama, si mangia", r"«si»"),
        ("anche se", r"\banche «se»"),),
    "ERR_BISOGNA": (("non bisogna", _w("non bisogna")), ("non c'è bisogno di", r"«c'è bisogno di»"), ("si deve", _w("si deve"))),
    "ERR_STARE_PER": (("ustedes", _w("state", "stavate per")),),
    "ERR_CLITICO_POSIZIONE": (("cerco di farlo", r"«(?:di|a) \w+r(?:mi|ti|lo|la|ci|vi)»"),),
    "ERR_PP_AUSILIARE": (("è rimasto", r"«(?:è|sono) rimast\w»"), ("mi è piaciuto", r"«[mt]i è piaciut\w»"), ("con avere", r"«(?:ho|hai|ha|abbiamo|avete|hanno) ")),
    "ERR_CLITIC_NE": (("non ne ho nessuno", r"«ne ho» nessun"), ("ne ho comprate tre", r"(?i)«ne ho \w+[ie]»"), ("ne prendo sei", r"(?i)«ne prendo»")),
    # Tablas que enseñaban más de lo que se practicaba (ronda 21, docs/loop/ronda-21-profesor.md, I5).
    "ERR_CLITIC_DIRECT_INDIRECT": (("La ringrazio (usted)", r"(?i)«la» ringrazi"),
        ("gli / le telefono", r"(?i)«(?:gli|le)» telefon"), ("gli / le dico, chiedo, rispondo, scrivo", r"(?i)«(?:gli|le)» (?:dic|chied|rispond|scriv)"), ("gli ho dato, le ho mandato", r"(?i)«(?:gli|le) h[oa] \w+»"),
                                   ("la vedo", r"(?i)«la» (?:ved|chiam|conosc)"), ("li vedo", r"(?i)«li» (?:ved|aiut|conosc)"), ("le vedo (las)", r"(?i)«le» (?:ved|conosc)")),
    "ERR_IMPERFETTO_FORMA": (("tu", r"(?i)«\w+avi»|\btu «eri»"), ("noi", r"(?i)«(?:\w+[aei]vamo|eravamo)»"), ("voi", r"(?i)«(?:\w+[aei]vate|eravate)»"), ("loro", r"(?i)«(?:\w+[aei]vano|erano)»")),
    "ERR_FUTURO_RADICE": (("verrò", r"(?i)«verr\w+»"), ("vorrò", r"(?i)«vorr(?:ò|ai|à|emo|ete|anno)»"), ("farò", r"(?i)«far(?:ò|ai|à|emo|ete|anno)»"), ("saprò, vedrò", r"(?i)«(?:sapr|vedr)\w+»"),
                          ("tú", r"(?i)«\w+rai»"), ("nosotros", r"(?i)«\w+remo»"), ("ustedes", r"(?i)«\w+rete»"), ("ellos", r"(?i)«\w+ranno»")),
    "ERR_PP_VS_IMPERFETTO": (("costumbre", r"(?i)di solito.*«\w+(?:avo|avamo)»"), ("cómo era", r"(?i)«(?:era|ero|erano|aveva|avevo)»"), ("pasó", r"«(?:mi |ti |si |ci )?(?:ho|ha|hai|abbiamo|hanno|è|sono) ")),
    "ERR_VOC_FALSI_CITTA": _each("pronto", "presto", "ufficio", "incinta", "fabbrica", "fattoria") + (("salire", _w("salire", "saliamo")), ("fermare / firmare", _w("ferma", "si ferma", "firmi", "firmato"))),
    "ERR_VOC_VIAGGIO": _each("prenotare", "ostello", "guasto", "l'arrivo"),
    "ERR_VOC_CARATTERE": (("straniero/a", _w("straniero", "straniera")), ("vicina", _w("vicina"))),
    "ERR_VOC_CULTURA": _each("mostra", "spettacolo", "puntata", "scaricare", "caricare"),
    # Filas de la tabla de cada lección de vocabulario que nadie preguntaba: en la del dinero, «quanto costa» y «euro» (docs/loop/ronda-18-profesor.md, I4).
    "ERR_VOC_DENARO": (("quanto costa", _w("quanto costa")), ("quanto costano", _w("quanto costano")), ("euro", _w("euro")), ("in contanti", _w("in contanti")), ("fare la spesa", _w("fare la spesa")), ("sconto", _w("sconto")), ("affitto", _w("affitto"))),
    "ERR_VOC_CLIMA": (("ho caldo, ho freddo", r"«ho» (?:molto )?(?:caldo|freddo)"),
        ("piove", _w("piove")), ("nevica", _w("nevica")), ("fa bel tempo", r"\bfa (?:un )?«bel tempo»"), ("fa brutto tempo", r"\bfa «brutto tempo»"), ("c'è il sole", _w("c'è il sole")), ("c'è vento", _w("c'è vento")), ("ci sono nuvole", _w("ci sono nuvole")), ("c'è nebbia", _w("c'è nebbia"))),
    "ERR_VOC_INTERROG": _each("quanta", "quanti", "quante", "quale", "quali", "qual è"),
    "ERR_VOC_SALUTE": (("ho mal di", r"«mal di \w+»"), ("mi fa male", _w("mi fa male"))),
    "ERR_VOC_FALSI_CASA": (("costume", r"«costume»"), ("tenda", r"«tenda»"),
        ("lungo", _w("lungo", "lunghi")), ("bicchiere", _w("bicchiere")), ("brodo", _w("brodo")), ("negozio", _w("il negozio", "al negozio"))),
    "ERR_VOC_QUANTITA": (("abbastanza", r"«abbastanza»"),
        ("troppa, troppi, troppe", _w("troppa", "troppi", "troppe")), ("tanti", _w("tanti")), ("un po' di", r"«un po' d(?:i|')»")),
    "ERR_VOC_AGGETTIVI": (("largo (ancho)", r"«largo»"),
        ("alti, alte", _w("alti", "alte")), ("grandi", _w("grandi")), ("bel", _w("bel")), ("buon", _w("buon"))),
    "ERR_VOC_COLORI": (("rossi, rosse", _w("rossi", "rosse")), ("grigi, grigie", _w("grigi", "grigie"))),
    "ERR_VOC_NUMERI": (("sei, zero", r"«(?:sei|zero)»"),
        ("ventuno, ventitré, ventotto", _w("ventuno", "ventitré", "ventotto")), ("duemila", _w("duemila"))),
    "ERR_VOC_IGIENE": (("lavarsi i denti", r"«(?:mi|si) lav\w+ i denti»"),),
    "ERR_VOC_EMOZIONI": (("noioso", _w("noioso")),),
    "ERR_VOC_IMPIEGO": (("stipendio", _w("stipendio")), ("in pensione", r"in pensione»")),
    "ERR_VOC_PREPOSIZIONI": (("tra, fra", r"«(?:tra|fra)»"), ("senza", r"«senza»"), ("verso", r"«verso»"), ("contro", r"«contro»"),),
    "ERR_VOC_ABITI": (("lo stivale", r"«lo» stivale"), ("gli stivali, gli occhiali", r"«gli» (?:stivali|occhiali)"), ("il cappotto", r"«il» cappotto"),),
    "ERR_VOC_CORPO": (("mi fanno male", r"\bmi «fanno»"), ("mi fa male", r"\bmi «fa»"),),
    "ERR_VOC_ANIMALI": (("la tigre", r"«(?:la|una|le) tigr[ei]»"),),
    "ERR_VOC_NATURA": (("la valle", r"valle»"),),
    "ERR_VOC_FRUTTA": (("il miele, il sale", r"«il» (?:miele|sale)"),),
    "ERR_VOC_UFFICI": (("multa", r"«multa»"), ("fila", r"«fila»"), ("domanda", r"«domanda»"), ("versare", r"«versare»"), ("spedire", r"«spedire»"),),
    "ERR_PP_PARTICIPI_IRREG": (("fatto", r"«fatto»"), ("visto", r"«visto»"), ("detto, scritto", r"«(?:detto|scritto)»"), ("perso, aperto", r"«(?:perso|aperto)»"),),
    "ERR_AVVERBI_MENTE": (("lentamente (-o)", r"«\w+amente»"), ("velocemente (la -e se queda)", r"«\w+[^lr\W]emente»"), ("regolarmente (-re)", r"«(?:regolar|particolar)mente»"), ("facilmente (-le)", r"«\w+lmente»"),),
    "ERR_VOC_COMUNICAZIONE": (("schermo", r"«schermo»"), ("rete", r"«rete»"), ("linea", r"«linea»"),),
    "ERR_C_G_PALATAL": (("che, chi", r"«\w*ch[ei]\w*»"), ("ghe, ghi", r"«\w*gh[ei]\w*»"),),
    "ERR_SC_PALATAL": (("pesce / pesche", r"«pes(?:ce|che)»"), ("sche, schi", r"«\w*sch[ei]\w*»"),),
    "ERR_GLI_PALATAL": (("palabras de la lista", r"«(?:coniglio|luglio|tovaglia|foglio|aglio)»"),),
    "ERR_GENERE_ES": (("il sale, il miele", r"«(?:il|un)» (?:sale|miele)\b"), ("il sorriso", r"«(?:il|un)» sorriso\b"), ("la borsa", r"«(?:la|una)» borsa\b"),),
    "ERR_VOC_NAZIONALITA": (("deletrear", r"«(?:elle(?:, u, i, esse)?|acca)»"),),
}
_COMPILED = {code: tuple((name, re.compile(rx)) for name, rx in forms) for code, forms in PROMISED.items()}


# Lecciones cuya lista de arriba son solo las filas menos frecuentes de la tabla: los ejemplos del comienzo empiezan por lo básico («apri»), no por ellas («di'»).
TABLE_ROWS = frozenset({"ERR_PP_PARTICIPI_IRREG", "ERR_VOC_COMUNICAZIONE", "ERR_VOC_ABITI", "ERR_VOC_CORPO", "ERR_VOC_ANIMALI", "ERR_VOC_NATURA", "ERR_VOC_FRUTTA", "ERR_VOC_UFFICI", "ERR_VOC_PREPOSIZIONI", "ERR_VOC_DENARO", "ERR_VOC_CLIMA", "ERR_VOC_INTERROG", "ERR_VOC_SALUTE", "ERR_VOC_FALSI_CASA", "ERR_VOC_QUANTITA", "ERR_VOC_AGGETTIVI", "ERR_VOC_COLORI", "ERR_VOC_NUMERI", "ERR_VOC_IGIENE", "ERR_VOC_EMOZIONI", "ERR_VOC_IMPIEGO", "ERR_CHIAMARSI", "ERR_PLURAL_FORMA", "ERR_CLITICO_MI_TI", "ERR_IMPERATIVO_FORMA", "ERR_IMPERATIVO_NEG", "ERR_IMPERATIVO_VOI", "ERR_DOVERE_PASSATO", "ERR_PRIMA_DI",
                        "ERR_COMPARATIVO_IRREG", "ERR_INDEFINITI", "ERR_SE_SI", "ERR_BISOGNA", "ERR_STARE_PER", "ERR_CLITICO_POSIZIONE", "ERR_PP_AUSILIARE", "ERR_CLITIC_NE", "ERR_CLITIC_DIRECT_INDIRECT", "ERR_IMPERFETTO_FORMA", "ERR_FUTURO_RADICE", "ERR_PP_VS_IMPERFETTO"})


def promised_form(code: str, it: str) -> str | None:
    """La forma prometida que pregunta el ejercicio de esa frase, o None."""
    c = find_calque(code, it) if code in _COMPILED else None
    if not c:
        return None
    marked = f"{it[:c.start]}«{it[c.start:c.end]}»{it[c.end:]}".lower()
    return next((name for name, rx in _COMPILED[code] if rx.search(marked)), None)
