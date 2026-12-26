"""Otros órdenes naturales de una frase, con las mismas palabras, para «Ordena las palabras».

El italiano mueve el tiempo («Domani chiamo Francesca» / «Chiamo Francesca domani»), el lugar con c'è («Nel giardino ci sono molti fiori»), la parte
con «prima di», «dopo» o «mentre», lo que gusta («Il pane mi piace») y aquello por lo que se pregunta («Tua figlia come si chiama?»). El ejercicio
guardaba un solo orden y daba por malos los demás: 90 casos en el barrido de la ronda 8 (2026-12-23). Las reglas solo mueven un bloque de un extremo
al otro y solo con listas cerradas; un orden raro se bloquea en BLOCKED. Escritas por una IA, sin revisión de un hablante nativo."""
import re

_TIME = re.compile(
    r"(?:di solito|spesso|secondo me|di nuovo|oggi|domani|ieri|adesso|ora|stasera|stamattina|stanotte|all'improvviso|improvvisamente|d'estate|d'inverno|in (?:estate|inverno|autunno|primavera)"
    r"|ogni (?:giorno|mattina|sera|notte|settimana|mese|anno|domenica|lunedì|sabato)|tutti i (?:giorni|mesi|sabati)|tutte le (?:mattine|sere|settimane|domeniche|notti)"
    r"|quest[ao] (?:mattina|sera|settimana|notte|pomeriggio|mese)|(?:da|per) (?:un|due|tre|quattro|cinque|sei|sette|otto|dieci|molti|tanti) (?:anno|anni|mese|mesi|giorno|giorni)"
    r"|alle (?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici)(?: e (?:mezza|un quarto|dieci|venti))?(?: del (?:mattino|pomeriggio))?"
    r"|(?:lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica) prossim[oa]|dopo (?:la )?(?:scuola|cena|pranzo|colazione|lezione))", re.I)
_SUBORDINATE = {"che", "se", "quando", "perché", "mentre", "ma", "cui", "siccome", "finché", "appena"}
# Delante de estas palabras el tiempo no va suelto: «fino a oggi», «la partenza è adesso», «quello di ieri».
_ATTACHED = {"di", "da", "a", "per", "fino", "entro", "dopo", "prima", "e", "o", "non", "anche", "solo", "è", "sono", "era", "che", "mezza", "un", "del", "della", "già", "più", "quasi", "troppo", "così", "molto", "poco", "qualcosa"}
_COMPARED = {"me", "te", "lui", "lei", "noi", "voi", "loro", "solito"}   # «prima di me», «prima del solito»: comparan, no van sueltos
_LOOSE = re.compile(r"^(?:mi|ti|gli|le|ci|vi)$", re.I)
_LIKE = {"piace", "piacciono", "interessa", "interessano"}
_DETERMINER = re.compile(r"^(?:il|lo|la|i|gli|le|un|uno|una|quest[oaei]|quel|quell[oaei]|quei|quegli|mi[oae]|miei|tu[oae]|tuoi|su[oae]|suoi)$|^(?:l'|un'|quest'|quell')", re.I)
_ASK = (("come", "si", "chiama"), ("come", "si", "chiamano"), ("dov'è",), ("dove", "si", "trova"), ("dove", "si", "trovano"), ("quanto", "costa"), ("quanto", "costano"))
_THERE = (("c'è",), ("ci", "sono"), ("c'era",), ("c'erano",))
_PLACE = re.compile(r"^(?:qui|qua|lì|là|in|nel|nello|nella|nei|negli|nelle|nell'.+|sul|sullo|sulla|sui|sugli|sulle|sull'.+|sopra|sotto|vicino|accanto|davanti|dietro|su)$", re.I)
# Bloques que por las reglas se moverían, pero que en esa frase no se mueven bien.
BLOCKED: frozenset[str] = frozenset({"alle sei il negozio è aperto dalle nove", "ditegli di chiamarmi quando vedrete paolo", "prima di salire alla stazione bisogna convalidare il biglietto", "per un mese potresti non mentire", "alle cinque e mezza lavora dalle nove", "in francia durante l'estate andrò",
                                    "in macchina vada ad aspettare", "alle otto e mezza in ufficio bisogna arrivare", "alle sei vorrei prenotare per domani sera"})


def _low(words: list[str]) -> list[str]:
    return [w.lower().replace("’", "'") for w in words]


def _time_orders(words: list[str]) -> list[list[str]]:
    low = _low(words)
    if any("," in w for w in words) or _SUBORDINATE & set(low):
        return []
    out = []
    for n in range(1, 6):
        if len(words) - n < 2:
            break
        if _TIME.fullmatch(" ".join(low[-n:])) and low[-n - 1] not in _ATTACHED and not _TIME.fullmatch(low[0]):
            out.append(words[-n:] + words[:-n])
        if _TIME.fullmatch(" ".join(low[:n])) and not _TIME.fullmatch(low[-1]) and low[n] not in {"pomeriggio", "mattina", "sera"}:
            out.append(words[n:] + words[:n])
    return out


def _tail_orders(words: list[str]) -> list[list[str]]:
    """«Bussa prima di entrare» → «Prima di entrare bussa»; «Leggevo mentre camminavo» → «Mentre camminavo leggevo»."""
    low = _low(words)
    for i in range(1, len(low) - 1):
        opens = low[i] == "mentre" or (low[i] == "prima" and low[i + 1] in ("di", "del", "della", "dell'")) or (low[i] == "dopo" and len(low) - i >= 3 and low[i + 1] != "di")
        if opens and low[i] != "mentre" and (low[-1] in _COMPARED and len(low) - i == 3 or low[i - 1] in {"viene", "arriva"}):
            continue
        if opens and not (_SUBORDINATE & set(low[:i])) and not (_SUBORDINATE - {"mentre"} & set(low[i:])) and low[i - 1] not in _ATTACHED | {"poco", "subito", "ora", "ore", "anni", "molto"}:
            return [words[i:] + words[:i]]
    return []


# Verbos que piden la frase detrás («odio quando…», «ti disturba se…»): ahí no se mueve.
_GOVERNS = {"odio", "piace", "disturba", "fastidio", "amo", "so", "sai", "sa", "chiedo", "specialmente", "anche", "solo", "da", "dopo", "di", "e", "ma", "meglio"}


def _clause_orders(words: list[str]) -> list[list[str]]:
    """«Quando vedrò Marta, le darò il regalo» / «Le darò il regalo quando vedrò Marta»; «Chiamami se trovi qualcosa» / «Se trovi qualcosa chiamami»."""
    low = _low(words)
    at = [i for i, w in enumerate(low) if w in _SUBORDINATE | {"però", "allora"}]
    commas = [i for i, w in enumerate(words) if w.endswith(",")]
    if len(at) != 1 or low[at[0]] not in ("quando", "se"):
        return []
    i = at[0]
    if i == 0 and len(commas) == 1 and commas[0] < len(words) - 1 and commas[0] >= 1:
        return [words[commas[0] + 1:] + words[:commas[0] + 1]]
    if i and not commas and low[i - 1] not in _GOVERNS and i < len(words) - 1:
        return [words[i:] + words[:i]]
    return []


_BLOCK_START = re.compile(r"^(?:in|a|al|allo|alla|all'.+|nel|nello|nella|nell'.+|per|dopo|prima|da|con|durante|qui|qua|una|l'anno)$", re.I)
_MOTION = re.compile(r"^(?:sono|sei|è|siamo|siete|vado|vai|va|andiamo|andate|vanno|andat[oaie]|andare|andremo|torn\w+|ritorn\w+|veng\w+|vien[ie]|veni\w+|rest\w+|abit\w+|viv\w+|lavor\w+|entr\w+)$", re.I)


# «in ritardo», «in comune», «in giapponese»: modos fijos o idiomas, no lugares ni fechas que se puedan adelantar.
_FIXED_IN = {"arrivo", "poi", "avanti", "ritardo", "pericolo", "comune", "punto", "piedi", "dio", "mare", "latino", "francese", "giapponese", "russo", "tedesco", "spagnolo", "inglese", "italiano",
             "tasca", "java", "mano", "stampatello", "anticipo", "orario", "silenzio"}


def _verb_block_orders(words: list[str]) -> list[list[str]]:
    """«Per andare al lavoro ci metto mezz'ora», «Qui bisogna togliersi le scarpe», «In macelleria compro la carne»: el bloque de lugar, de tiempo
    o de finalidad va delante o detrás del resto."""
    low = _low(words)
    if any("," in w for w in words) or _SUBORDINATE & set(low):
        return []
    core = next((i for i, w in enumerate(low) if re.match(r"bisogn(?:a|ava|erà|erebbe)$", w) or (w == "ci" and i + 1 < len(low) and re.match(r"(?:vuole|vogliono|vorrà|vorranno|mett\w+)$", low[i + 1]))), None)
    if core:
        return [words[core:] + words[:core]] if _BLOCK_START.match(low[0]) else []
    if core == 0 and low[0] == "ci":
        i = next((k for k in range(3, len(low) - 1) if low[k] in ("per", "a", "ad") and re.search(r"(?:are|ere|ire)$", low[k + 1])), None)
        return [words[i:] + words[:i]] if i else []
    if low[0] == "in" and len(low) >= 4 and not _DETERMINER.match(low[1]) and not _BLOCK_START.match(low[2]) and low[2] not in ("e", "di"):
        return [words[2:] + words[:2]]
    if len(low) >= 5 and low[-2] == "in" and low[-1] not in _FIXED_IN and not any(_MOTION.match(w) for w in low) and not re.match(r"(?:di|a|e|in)$", low[-3]):
        return [words[-2:] + words[:-2]]
    return []


def _like_orders(words: list[str]) -> list[list[str]]:
    low = _low(words)
    head = 1 if low[0] == "non" else 0
    if len(low) >= head + 4 and _LOOSE.match(low[head]) and low[head + 1] in _LIKE and _DETERMINER.match(low[head + 2]) and len(low) <= head + 5 and not _SUBORDINATE & set(low) and not any("," in w for w in words):
        return [words[head + 2:] + words[:head + 2]]
    if len(low) >= 4 and low[-1] in _LIKE and _LOOSE.match(low[-2]) and _DETERMINER.match(low[0]) and len(low) <= 6 and not _SUBORDINATE & set(low):   # «il suo lavoro gli piace»
        cut = -3 if low[-3] == "non" else -2
        return [words[cut:] + words[:cut]]
    return []


def _best_orders(words: list[str]) -> list[list[str]]:
    """«il mio migliore amico» / «il mio amico migliore»."""
    low = _low(words)
    return [words[:i] + [words[i + 1], words[i]] + words[i + 2:] for i in range(len(low) - 1) if low[i] == "migliore" and low[i - 1] != "il" and re.match(r"(?:amic|amore)", low[i + 1])]


def _ask_orders(words: list[str]) -> list[list[str]]:
    low = _low(words)
    skip = 1 if words[0].endswith(",") else 0
    for ask in _ASK:
        n = len(ask)
        body = low[skip:]
        if tuple(body[:n]) == ask and len(body) > n and _DETERMINER.match(body[n]) and not _SUBORDINATE & set(body):
            return [words[:skip] + words[skip + n:] + words[skip:skip + n]]
        if tuple(body[-n:]) == ask and len(body) > n and _DETERMINER.match(body[0]):
            return [words[:skip] + words[-n:] + words[skip:-n]]
    return []


def _there_orders(words: list[str]) -> list[list[str]]:
    low = _low(words)
    if any("," in w for w in words) or _SUBORDINATE & set(low):
        return []
    for there in _THERE:
        n = len(there)
        for at in range(len(low) - n):
            if tuple(low[at:at + n]) != there:
                continue
            start = at - 1 if at and low[at - 1] == "non" else at
            if start == 0:   # c'è + cosa + lugar
                i = next((k for k in range(at + n + 1, len(low)) if _PLACE.match(low[k])), None)
                return [words[i:] + words[:i]] if i else []
            if _PLACE.match(low[0]) and len(low) - at - n >= 1:   # lugar + c'è + cosa
                return [words[start:] + words[:start]]
    return []


def natural_orders(words: list[str]) -> list[list[str]]:
    if len(words) < 3:
        return []
    out: list[list[str]] = []
    for rule in (_time_orders, _tail_orders, _clause_orders, _verb_block_orders, _like_orders, _best_orders, _ask_orders, _there_orders):
        for order in rule(words):
            if order != words and order not in out and " ".join(_low(order)) not in BLOCKED:
                out.append(order)
    return out
