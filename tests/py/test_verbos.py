"""Tablas de verbos: las formas salen del léxico (Morph-it!); solo se corrige lo anotado en scripts/verbos.py."""
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
import verbos  # noqa: E402


def lexicon_of(inf, present, impf, fut, part, cond=None):
    slots = {}
    cond = cond or [f"{inf[:-3]}e{e}" for e in ("rei", "resti", "rebbe", "remmo", "reste", "rebbero")]   # el condicional no es lo que se prueba aquí
    for tag, forms in (("ind+pres", present), ("ind+impf", impf), ("ind+fut", fut), ("cond+pres", cond)):
        for (p, n), f in zip(verbos.PERSONS, forms):
            slots[f"{tag}+{p}+{n}"] = set(f) if isinstance(f, (set, list)) else {f}
    slots["part+past+s+m"] = {part}
    return {inf: slots}


def test_elige_la_forma_usada_marca_irregulares_y_repara_el_futuro(monkeypatch):
    monkeypatch.setattr(verbos, "VERBS", [("parlare", "hablar", "A1"), ("andare", "ir", "A1")])
    lex = lexicon_of("parlare", ["parlo", "parli", "parla", "parliamo", "parlate", ["parlano", "parlan"]],
                     ["parlavo", "parlavi", "parlava", "parlavamo", "parlavate", "parlavano"],
                     ["parlerà", "parlerai", "parlerà", "parleremo", "parlerete", "parleranno"], "parlato")
    lex.update(lexicon_of("andare", ["vado", "vai", "va", "andiamo", "andate", "vanno"], ["andavo"] * 6, ["andrò", "andrai", "andrà", "andremo", "andrete", "andranno"], "andato"))
    out = {v["inf"]: v for v in verbos.build(lex, Counter())}
    assert out["parlare"]["tenses"]["presente"][5] == "parlano"          # no la truncada
    assert out["parlare"]["tenses"]["futuro"][0] == "parlerò"            # 1.ª persona reparada desde la 3.ª
    assert out["parlare"]["group"] == "-are" and "irregular" not in out["parlare"]
    assert out["andare"]["group"] == "irregular" and out["andare"]["irregular"] == [0, 1, 2, 5]
    assert out["andare"]["aux"] == "essere" and out["parlare"]["aux"] == "avere"
