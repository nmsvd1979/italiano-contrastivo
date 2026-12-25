"""
Genera `words.ts` y `morph.ts` desde Morph-it! 0.4.8 (data/raw/morph-it; Baroni y Zanchetta, CC BY-SA 2.0 / LGPL), para que el corrector sepa
sin internet si una palabra existe en italiano y qué forma es. Uso, en la raíz: `.venv/bin/python web/src/state/lexicon/generar.py`

- words.ts: TODAS las palabras del diccionario (sin nombres propios ni verbos con el pronombre pegado), como un autómata: 387.000 en unos 200 KB.
- morph.ts: género y número de sustantivos y adjetivos, y persona y tiempo de los verbos, solo de las palabras que salen en los textos de la app.
"""
import collections, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = pathlib.Path(__file__).parent
CONTENT = ROOT / "web/public/content"
CLITIC = re.compile(r"\+(cela|cele|celi|celo|cene|ci|gli|gliela|gliele|glieli|glielo|gliene|la|le|li|lo|mela|mele|meli|melo|mene|mi|ne|sela|sele|seli|selo|sene|si|tela|tele|teli|telo|tene|ti|vela|vele|veli|velo|vene|vi)$")
LETTERS = "abcdefghijklmnopqrstuvwxyzàèéìòù"
B = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&()*+,-./:;<=>?@[]^_{|}~"  # cifras del autómata: nunca minúsculas
NOTE = "// Generado por generar.py desde Morph-it! 0.4.8 (Marco Baroni y Eros Zanchetta, CC BY-SA 2.0 / LGPL). No editar a mano.\n"

# Erratas de periódico que Morph-it! trae como lemas («messagio», «villagio»): si se quedan, el corrector las da por buenas (docs/loop/ronda-15-principiante.md, 2).
TYPOS = set("""messagio cafè dirittto rappporto programmma programa villagio bebé dibattitto commisione comissione appettito sfratare cioé provedimento giubotto
pulman pullmann approvigionamento trentatre ventitrè ventitre ottantatre colonello pressocché èlite anglossassone piéce tournèe oohh booh ballotaggio sovratassa
sopravissuto accellerare perche caffo""".split())
TYPO_FORMS = {"soddisfato", "soddisfata", "soddisfati"}

rows = []
for line in open(ROOT / "data/raw/morph-it/current_version/morph-it_048.txt", encoding="latin1"):
    r = line.rstrip("\n").split("\t")
    if len(r) == 3 and not r[2].startswith(("NPR", "PON", "SENT", "SMI", "SYM")) and not CLITIC.search(r[2]):
        w = r[0].lower()
        if re.fullmatch(f"[{LETTERS}]{{2,}}", w) and r[1].lower() not in TYPOS and w not in TYPO_FORMS:
            rows.append((w, r[1], r[2]))


def automaton(words: list[str]) -> str:
    """Autómata mínimo: cada nodo es «!» si ahí termina una palabra, y luego letra + número del nodo siguiente. Los más usados van primero."""
    sys.setrecursionlimit(10000)
    known: dict = {}
    nodes: list = []

    def build(lo: int, hi: int, depth: int) -> int:
        final, edges = False, []
        if len(words[lo]) == depth:
            final, lo = True, lo + 1
        while lo < hi:
            c, j = words[lo][depth], lo
            while j < hi and words[j][depth] == c:
                j += 1
            edges.append((c, build(lo, j, depth + 1)))
            lo = j
        key = (final, tuple(edges))
        if key not in known:
            known[key] = len(nodes)
            nodes.append(key)
        return known[key]

    root = build(0, len(words), 0)
    uses = collections.Counter(t for _, e in nodes for _, t in e)
    order = [root] + sorted((n for n in range(len(nodes)) if n != root), key=lambda n: -uses[n])
    at = {n: i for i, n in enumerate(order)}

    def num(n: int) -> str:
        s = ""
        while True:
            s = B[n % len(B)] + s
            n //= len(B)
            if not n:
                return s

    return " ".join(("'" if nodes[n][0] else "") + "".join(c + num(at[t]) for c, t in nodes[n][1]) for n in order)


words = sorted({w for w, _, _ in rows})
(OUT / "words.ts").write_text(f"{NOTE}export const DIGITS = {json.dumps(B)};\nexport const WORDS = {json.dumps(automaton(words), ensure_ascii=False)};\n", encoding="utf8")

# --- formas de las palabras de la app
seen: set[str] = set()
for name in ("sentences", "readings", "items_A1", "items_A2", "course", "new_words", "word_cards", "reading_words"):
    for t in re.findall(r"[^\W\d_]+", (CONTENT / f"{name}.json").read_text(encoding="utf8").lower()):
        seen.add(t)
TENSE = {"ind+pres": "p", "ind+impf": "i", "ind+fut": "f", "cond+pres": "c", "sub+pres": "s"}


def tag(t: str) -> str | None:
    if m := re.fullmatch(r"NOUN-([MF]):([sp])", t):
        return m[1] + m[2]
    if m := re.fullmatch(r"ADJ:pos\+([mf])\+([sp])", t):
        return "A" + m[1] + m[2]
    if t.startswith(("VER:", "AUX:", "MOD:", "CAU:", "ASP:")):
        k = t.split(":")[1]
        if m := re.fullmatch(r"(ind\+pres|ind\+impf|ind\+fut|cond\+pres|sub\+pres)\+([123])\+([sp])", k):
            return TENSE[m[1]] + str(int(m[2]) - 1 + (3 if m[3] == "p" else 0))
        if m := re.fullmatch(r"part\+past\+([sp])\+([mf])", k):
            return "P" + m[2] + m[1]
        if k == "inf+pres":
            return "n"
        if k == "ger+pres":
            return "g"
    return None


lemmas: dict[tuple[str, str], dict[str, set[str]]] = collections.defaultdict(lambda: collections.defaultdict(set))
for w, lemma, t in rows:
    if g := tag(t):
        kind = "N" + g[0] if g[0] in "MF" else "A" if g[0] == "A" else "V"
        lemmas[(kind, lemma)][w].add(g)
groups: dict[str, list[str]] = collections.defaultdict(list)
for (kind, lemma), forms in lemmas.items():
    if not any(f in seen for f in forms):
        continue
    stem = min(forms, key=len)
    while not all(f.startswith(stem) for f in forms):
        stem = stem[:-1]
    by_end: dict[str, set[str]] = {f[len(stem):]: g for f, g in forms.items()}
    sig = ",".join(f"{end}:{'/'.join(sorted(g))}" for end, g in sorted(by_end.items()))
    groups[sig].append(stem)
lines = [f"{sig}|{' '.join(sorted(set(stems)))}" for sig, stems in sorted(groups.items(), key=lambda x: -len(x[1])) if len(sig) < 90 or len(stems) > 2]
(OUT / "morph.ts").write_text(f"{NOTE}export const MORPH = {json.dumps(chr(10).join(lines), ensure_ascii=False)};\n", encoding="utf8")
print(len(words), "palabras ·", len(lines), "paradigmas ·", sum(len(s) for s in groups.values()), "lemas ·", sum(len(s) for g, s in groups.items() if not (len(g) < 90 or len(s) > 2)), "sin tabla")
