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


def test_sin_frase_publicada_se_usa_la_elegida_a_mano_y_si_ya_esta_publicada_se_apunta_a_ella():
    sentences = [{"id": "a", "it": "Mangio il pane.", "es": "x"}, {"id": "z", "it": "Dammi la pala.", "es": "x"}]
    course = {"units": [{"id": "u1", "level": "A1", "words": [{"form": "pane"}, {"form": "uva"}, {"form": "pala"}], "parts": {"descubre": ["a"], "practica": [], "escucha": []}}]}
    out = tarjetas_palabras.build(course, sentences, {"uva": "🍇"}, {"pane": {"it": "Il pane è buono.", "es": "y"}, "uva": {"it": "Mangio l'uva.", "es": "y"}, "pala": {"it": "Dammi la pala."}, "otra": {"it": "Altra.", "es": "y"}})
    assert out == {"pane": {"ex": "a"}, "uva": {"e": "🍇", "it": "Mangio l'uva.", "es": "y"}, "pala": {"ex": "z"}}


def test_toda_palabra_ensenada_tiene_frase_de_ejemplo_y_la_frase_la_trae():
    content = ROOT / "web/public/content"
    cards = json.loads((content / "word_cards.json").read_text(encoding="utf8"))
    course = json.loads((content / "course.json").read_text(encoding="utf8"))
    forms = {w["form"] for u in course["units"] for w in u.get("words", [])}
    assert [f for f in sorted(forms) if not ({"ex", "it"} & set(cards.get(f, {})))] == []
    for form, card in cards.items():
        if "it" in card:
            assert card["es"], form
            root = form.lower()[:-1] if len(form) > 3 else form.lower()   # «pomodoro» vale con «pomodori»
            assert any(w == form.lower() or w.startswith(root) for w in tarjetas_palabras.tokens(card["it"])), form


def test_el_archivo_publicado_apunta_a_oraciones_reales_con_la_palabra():
    content = ROOT / "web/public/content"
    cards = json.loads((content / "word_cards.json").read_text(encoding="utf8"))
    by_id = {s["id"]: s for s in json.loads((content / "sentences.json").read_text(encoding="utf8"))}
    course = json.loads((content / "course.json").read_text(encoding="utf8"))
    forms = {w["form"] for u in course["units"] for w in u.get("words", [])}
    assert set(cards) <= forms
    chosen = set(tarjetas_palabras.load_extra())   # elegidas a mano: «fulmine» con «dei fulmini»
    a1 = {w["form"] for u in course["units"] if u["level"].startswith("A1") for w in u.get("words", [])} - chosen
    for form, card in cards.items():
        if "ex" in card:
            words = tarjetas_palabras.tokens(by_id[card["ex"]]["it"])
            # A1: la palabra tal cual. A2: vale otra forma suya («piangere» → «piangeva»), así que se comprueba la raíz.
            irregular = {"rimanere": "rimast", "nascere": "nat", "rompere": "rott", "decidere": "decis", "dipingere": "dipint", "distruggere": "distrutt", "spendere": "spes", "raggiungere": "raggiunt"}
            stem = irregular.get(form, form.lower()[:4 if form not in chosen else max(3, min(4, len(form) - 1))])
            assert form.lower() in words if form in a1 else any(w == form.lower() or w.startswith(stem) for w in words), form
    assert set(tarjetas_palabras.load_emoji()) <= forms


def test_dos_palabras_distintas_de_una_leccion_no_comparten_imagen():
    """👩 era «madre» y «donna» en la misma lección (docs/loop/ronda-17-principiante.md, menor 5). El plural, el femenino y los sinónimos sí la comparten."""
    content = ROOT / "web/public/content"
    cards = json.loads((content / "word_cards.json").read_text(encoding="utf8"))
    bad = []
    for u in json.loads((content / "course.json").read_text(encoding="utf8"))["units"]:
        first: dict[str, str] = {}
        for w in u.get("words", []):
            e = cards.get(w["form"], {}).get("e")
            if e and first.setdefault(e, w["form"])[:3] != w["form"][:3] and {first[e], w["form"]} != {"macchina", "automobile"} and {first[e], w["form"]} != {"macchine", "automobile"}:
                bad.append((u["id"], e, first[e], w["form"]))
    assert bad == []
