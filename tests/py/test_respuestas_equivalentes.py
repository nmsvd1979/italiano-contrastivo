"""Respuestas correctas que se marcaban como error (simulación 2026-12-23): alternativas guardadas, significados y glosas."""
import json
from pathlib import Path

from pipeline.exercises.vocab import VOCAB_CODES, _senses, find_vocab

CONTENT = Path(__file__).resolve().parents[2] / "web/public/content"


def _load(name: str):
    return json.loads((CONTENT / name).read_text(encoding="utf8"))


def test_racconti_vale_por_cuentos():
    s = next(x for x in _load("sentences.json") if x["id"] == "s_7824015")
    assert "Non ho letto tutti i suoi racconti." in s["alt_ia"]


def test_los_significados_falsos_no_comparten_sentido_con_el_correcto():
    checked = 0
    for s in _load("sentences.json"):
        for code in VOCAB_CODES:
            hit = find_vocab(code, s["it"])
            if hit:
                checked += 1
                assert not any(_senses(g) & _senses(hit[4]) for g in hit[5]), (s["id"], hit)
    assert checked > 1000


def test_la_ayuda_no_da_un_nombre_propio_como_significado():
    words = [w for ws in _load("new_words.json").values() for w in ws]
    assert not [w for w in words if w[1] and w[1].endswith("(nombre)")]
    assert any(w[0] == "novelle" and w[1].startswith("cuentos") for w in words)
