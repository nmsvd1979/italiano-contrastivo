"""Tarjeta de cada palabra del vocabulario: una frase de ejemplo y, si es algo concreto, una imagen (plan «aprender italiano a fondo», tarea 8).

La frase de ejemplo no se escribe: se elige entre las oraciones ya publicadas (la más corta que contiene la palabra tal cual; primero las de
la propia unidad, después las de cualquier unidad del mismo nivel o anterior). Si ninguna la trae tal cual, vale otra forma de la misma
palabra («piangere» → «Il bambino piangeva»), reconocida por su lema. La imagen es un emoji de `pipeline/vocab/emoji.txt`.
Si aun así no hay ninguna, la frase viene de content/ejemplos_palabras.json (Tatoeba, elegida a mano) o de EJEMPLOS_PALABRAS (la escribió la IA) y
va entera en la tarjeta: esas frases no entran en ejercicios ni exámenes.
Salida: web/public/content/word_cards.json  {forma: {"e": emoji, "ex": id de la oración}} o {forma: {"e", "it", "es", "id" y "by" (Tatoeba)}}

Uso: .venv/bin/python scripts/tarjetas_palabras.py
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "web/public/content"
OUT = CONTENT / "word_cards.json"
EXTRA = ROOT / "content/ejemplos_palabras.json"
sys.path.insert(0, str(ROOT))
MAX_WORDS = 8
MAX_WORDS_LEMMA = 11   # con otra forma de la palabra se acepta una frase algo más larga
# Frases donde la palabra tiene otro sentido y el analizador no lo distingue: se escribe el comienzo de la frase que no sirve.
WRONG_SENSE = {"stretto": ("Ha stretto",), "appena": ("Tom parla appena", "Mia figlia ha appena"), "intorno": ("Ho guardato",), "attenzione": ("Fai attenzione, un cane", "Fate attenzione, un cane"), "salutare": ("Il tè nero",), "legge": ("Legge ",), "invito": ("Quanti amici inviti",), "parte": ("Prenderai parte",), "mettere": ("Quanto ci mettete",), "crescere": ("La disoccupazione",)}
# Al revés: palabras cuya frase más corta la usa en otro sentido, otro género o como otra categoría («la calma» con «Io sono calma»). Se escribe la
# frase que sí muestra lo que la tarjeta enseña (barrido 08); si deja de publicarse, se vuelve a la regla general.
BEST = {"borsa": "Questa non è la mia borsa.", "calma": "Mi piace la calma.", "dispiaciuto": "Sono molto dispiaciuto.", "soddisfatto": "Io sono molto soddisfatto.", "invitato": "Gli invitati sono arrivati.",
        "invitati": "Gli invitati sono arrivati.", "sbaglio": "È uno sbaglio.", "festa": "Per chi è la festa?", "lungo": "Lei ha il naso lungo.", "influenza": "Ha l'influenza.",
        "quello": "Quello zaino è mio.", "gioco": "Come si chiama questo gioco?", "copertina": "La copertina del libro è rossa.", "bisogno": "Ho bisogno di amici.",
        "carne": "In macelleria compro la carne.", "latte": "Mi piace il latte.", "mail": "Ti ho mandato una e-mail."}   # antes «È carne di ratto» y «I mammiferi producono latte» (docs/loop/ronda-12-principiante.md, menor 6)
RANK = {"A1": 1, "A1+": 1, "A2": 2, "B1": 3, "B2": 4}


def load_emoji() -> dict[str, str]:
    out = {}
    for line in (ROOT / "pipeline/vocab/emoji.txt").read_text(encoding="utf8").splitlines():
        if line.strip() and not line.startswith("#"):
            form, emoji = line.split(None, 1)
            out[form] = emoji.strip()
    return out


def tokens(it: str) -> list[str]:
    return re.findall(r"[^\W\d_]+", it.lower())


def build(course: dict, sentences: list[dict], emoji: dict[str, str], extra: dict[str, dict] = {}) -> dict[str, dict]:
    forms = {w["form"] for u in course["units"] for w in u.get("words", [])}
    by_id = {s["id"]: s for s in sentences}
    toks = {s["id"]: tokens(s["it"]) for s in sentences}
    pool: dict[int, list[str]] = {}
    for u in course["units"]:
        pool.setdefault(RANK.get(u["level"], 9), []).extend(i for part in ("descubre", "practica", "escucha") for i in u["parts"].get(part, []))
    out: dict[str, dict] = {}
    pending: list[tuple[dict, list[str], list[str]]] = []
    for u in course["units"]:
        own = [i for part in ("descubre", "practica", "escucha") for i in u["parts"].get(part, [])]
        rank = RANK.get(u["level"], 9)
        wider = [i for r in sorted(pool) if r <= rank for i in pool[r]]
        for w in u.get("words", []):
            form = w["form"]
            if form in out:
                continue
            key = form.lower()
            card: dict = {}
            if form in emoji:
                card["e"] = emoji[form]
            if rank == RANK["A2"]:   # A1 está congelado: sus tarjetas no cambian
                pending.append((w, own, wider))
            else:
                for ids in (own, wider):
                    fit = [i for i in dict.fromkeys(ids) if key in toks[i] and len(toks[i]) <= MAX_WORDS and by_id[i].get("es")]
                    if fit:
                        card["ex"] = min(fit, key=lambda i: (len(toks[i]), i))
                        break
            if card or rank == RANK["A2"]:
                out[form] = card
    add_by_lemma(out, pending, by_id, toks)
    ids = {s["it"]: s["id"] for s in sentences}
    for form, it in BEST.items():
        if form in out and it in ids:
            out[form]["ex"] = ids[it]
    for form, card in extra.items():
        if form in forms and "ex" not in out.get(form, {}):
            published = ids.get(card["it"])
            out[form] = {**out.get(form, {}), **({"ex": published} if published else card)}
    return {form: card for form, card in out.items() if card}


def load_extra() -> dict[str, dict]:
    """Ejemplos elegidos a mano: primero lo ya publicado, luego Tatoeba y al final lo que escribió la IA (sin «id» ni «by»)."""
    from autorales import EJEMPLOS_PALABRAS
    doc = json.loads(EXTRA.read_text(encoding="utf8"))
    out = {form: {"it": it, "es": es} for form, (it, es) in EJEMPLOS_PALABRAS.items()}
    out.update({form: {"it": s["it"], "es": s["es"], "id": s["id"], "by": f"{s['author']}, {s['es_author']}"} for form, s in doc["tatoeba"].items()})
    out.update({form: {"it": it} for form, it in doc["publicadas"].items()})
    return out


def word_class(w: dict) -> set[str] | None:
    """Categoría que debe tener la palabra en la frase: «il gioco» no se ilustra con «io gioco», ni «salutare» con «il tè è salutare»."""
    if w.get("art"):
        return {"NOUN", "PROPN"}
    if w["gender"] == "x":
        return {"VERB", "AUX"} if re.search(r"(are|ere|ire|rre)$", w["form"]) else None
    return {"ADJ", "VERB", "DET", "PRON", "NOUN"} if w["gender"] == "-" else {"ADJ", "DET", "PRON"}


def add_by_lemma(out: dict[str, dict], pending: list[tuple[dict, list[str], list[str]]], by_id: dict[str, dict], toks: dict[str, list[str]]) -> None:
    if not pending:
        return
    from pipeline.nlp import get_nlp
    stems = tuple({w["form"].lower()[:3] for w, _, _ in pending})
    ids = {i for _, _, wider in pending for i in wider}
    near = [i for i in sorted(ids) if by_id[i].get("es") and len(toks[i]) <= MAX_WORDS_LEMMA and any(t.startswith(stems) for t in toks[i])]
    seen = {i: [(t.text.lower(), t.lemma_.lower().split()[0], t.pos_) for t in d if t.is_alpha] for i, d in zip(near, get_nlp().pipe([by_id[i]["it"] for i in near], batch_size=256))}
    for w, own, wider in pending:
        key, kind = w["form"].lower(), word_class(w)

        def has(i: str, exact: bool, any_class: bool) -> bool:
            if by_id[i]["it"].startswith(WRONG_SENSE.get(key, ("\0",))):
                return False
            return any(key == text if exact else key == lemma for text, lemma, pos in seen.get(i, ()) if any_class or kind is None or pos in kind)

        # Primero la palabra tal cual, luego otra forma suya; al final, la forma exacta aunque el analizador le dé otra categoría («innamorata»).
        # Un infinitivo no llega a ese último intento: «salutare» también es «saludable».
        tries = [(True, False), (False, False)] + ([] if kind and "VERB" in kind and w["gender"] == "x" else [(True, True)])
        fit = next((f for exact, free in tries for group in (own, wider) if (f := [i for i in dict.fromkeys(group) if has(i, exact, free)])), [])
        if fit:
            out[w["form"]]["ex"] = min(fit, key=lambda i: (len(toks[i]), i))


def main() -> None:
    course = json.loads((CONTENT / "course.json").read_text(encoding="utf8"))
    sentences = json.loads((CONTENT / "sentences.json").read_text(encoding="utf8"))
    out = build(course, sentences, load_emoji(), load_extra())
    OUT.write_text(json.dumps(out, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n", encoding="utf8")
    total = len({w["form"] for u in course["units"] for w in u.get("words", [])})
    print(f"  tarjetas de palabra: {total} palabras; {sum('ex' in c or 'it' in c for c in out.values())} con frase de ejemplo ({sum('it' in c for c in out.values())} fuera de los ejercicios), {sum('e' in c for c in out.values())} con imagen → {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
