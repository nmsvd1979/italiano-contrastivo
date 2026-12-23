"""Tarjetas de palabra: la frase de ejemplo es una oración publicada que contiene la palabra; la imagen sale del mapa hecho a mano."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
import tarjetas_palabras  # noqa: E402


def test_elige_la_frase_mas_corta_de_la_unidad_que_contiene_la_palabra():
    sentences = [{"id": "a", "it": "Il pane è molto buono oggi.", "es": "x"}, {"id": "b", "it": "Mangio il pane.", "es": "x"}, {"id": "c", "it": "Il panettone è buono.", "es": "x"}]
    course = {"units": [{"id": "u1", "level": "A1", "words": [{"form": "pane"}, {"form": "vino"}], "parts": {"descubre": ["a"], "practica": ["b", "c"], "escucha": []}}]}
    out = tarjetas_palabras.build(course, sentences, {"pane": "🍞", "vino": "🍷"})
    assert out["pane"] == {"e": "🍞", "ex": "b"}      # «panettone» no cuenta: se busca la palabra entera
    assert out["vino"] == {"e": "🍷"}                 # sin frase publicada no se inventa una


def test_el_archivo_publicado_apunta_a_oraciones_reales_con_la_palabra():
    content = ROOT / "web/public/content"
    cards = json.loads((content / "word_cards.json").read_text(encoding="utf8"))
    by_id = {s["id"]: s for s in json.loads((content / "sentences.json").read_text(encoding="utf8"))}
    course = json.loads((content / "course.json").read_text(encoding="utf8"))
    forms = {w["form"] for u in course["units"] for w in u.get("words", [])}
    assert set(cards) <= forms
    a1 = {w["form"] for u in course["units"] if u["level"].startswith("A1") for w in u.get("words", [])}
    for form, card in cards.items():
        if "ex" in card:
            words = tarjetas_palabras.tokens(by_id[card["ex"]]["it"])
            # A1: la palabra tal cual. A2: vale otra forma suya («piangere» → «piangeva»), así que se comprueba la raíz.
            irregular = {"rimanere": "rimast", "nascere": "nat", "rompere": "rott", "decidere": "decis", "dipingere": "dipint", "distruggere": "distrutt", "spendere": "spes", "raggiungere": "raggiunt"}
            stem = irregular.get(form, form.lower()[:4])
            assert form.lower() in words if form in a1 else any(w == form.lower() or w.startswith(stem) for w in words), form
    assert set(tarjetas_palabras.load_emoji()) <= forms
