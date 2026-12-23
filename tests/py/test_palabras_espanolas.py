"""«Es una palabra del español» solo se dice de lo que no existe en italiano (docs/loop/ronda-06-principiante.md, I1)."""
import json
import re
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
MORPH = ROOT / "data/raw/morph-it/current_version/morph-it_048.txt"
CONTENT = ROOT / "web/public/content"


@pytest.mark.skipif(not MORPH.exists(), reason="Morph-it! no está descargado")
def test_ninguna_palabra_italiana_pasa_por_espanola():
    italian = {line.split("\t")[0].lower() for line in MORPH.read_text(encoding="latin-1").splitlines()}
    listed = set(re.search(r"`(.*?)`", (ROOT / "web/src/state/alsoItalian.ts").read_text(encoding="utf8").split("new Set(")[1], re.S).group(1).split())
    sentences = json.loads((CONTENT / "sentences.json").read_text(encoding="utf8"))
    word = re.compile(r"[^\W\d_]+")
    seen = {w for s in sentences for t in [s["it"], *s.get("alt", []), *s.get("alt_ia", [])] for w in word.findall(t.lower())}
    seen |= set(json.loads((CONTENT / "reading_words.json").read_text(encoding="utf8")))
    units = json.loads((CONTENT / "course.json").read_text(encoding="utf8"))["units"]
    seen |= {w["form"].lower() for u in units for w in u.get("words") or []} | {x["form"].lower() for x in json.loads((CONTENT / "lexemes.json").read_text(encoding="utf8"))}
    seen |= {w for w in word.findall((CONTENT / "verbs.json").read_text(encoding="utf8").lower())}
    spanish = {w for s in sentences for w in word.findall(s["es"]) if w.islower()} | {w for u in units for x in u.get("words") or [] for w in word.findall((x.get("gloss") or "").lower())}
    assert sorted(w for w in spanish if len(w) > 2 and w in italian and w not in seen and w not in listed) == []
