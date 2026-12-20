import json
from pathlib import Path

import pytest

from pipeline.exercises import speaking
from pipeline.tts.ids import clip_id

PACK = Path(__file__).resolve().parents[2] / "web/public/content"


def _readings():
    return [{"id": "rd_x", "sentences": [
        {"id": "a", "it": "Ciao.", "es": "Hola.", "speaker": "A"}, {"id": "b", "it": "Ciao!", "es": "¡Hola!", "speaker": "B"},
        {"id": "c", "it": "Come stai?", "es": "¿Cómo estás?", "speaker": "A"}, {"id": "d", "it": "Bene.", "es": "Bien.", "speaker": "B"},
        {"id": "e", "it": "Una frase de narración.", "es": "Narración."}]}]


def _doc(**rp):
    base = {"id": "rp1", "reading": "rd_x", "from": 0, "to": 3, "after": ["u1"]}
    return {"roleplays": [{**base, **rp}], "tasks": [], "alphabet": {"letters": []}}


def test_un_juego_de_roles_valido_pasa():
    assert speaking.validate(_doc(), _readings(), {"u1"}) == []


@pytest.mark.parametrize("rp,fragmento", [
    ({"reading": "no_existe"}, "no existe"),
    ({"to": 9}, "fuera de la lectura"),
    ({"to": 4}, "sin hablante"),                       # incluye la narración
    ({"to": 1}, "dos voces"),                           # un solo turno de cada voz
    ({"after": ["u99"]}, "la unidad u99 no existe"),
])
def test_rechaza_juegos_de_roles_mal_armados(rp, fragmento):
    assert any(fragmento in e for e in speaking.validate(_doc(**rp), _readings(), {"u1"}))


def test_las_tareas_exigen_fuente_rubrica_y_adaptacion():
    doc = {"roleplays": [], "alphabet": {"letters": []}, "tasks": [{"id": "t", "questions": [{"it": "a?"}] * 3, "after": ["u1"], "source": {}, "intro_es": "x", "checklist_es": [], "adaptation": ""}]}
    errs = speaking.validate(doc, [], {"u1"})
    assert any("source" in e for e in errs) and any("checklist_es" in e for e in errs) and any("adaptation" in e for e in errs)


def test_el_paquete_real_trae_audio_de_cada_pregunta_y_letra_y_los_dialogos_son_los_de_las_lecturas():
    sp = json.loads((PACK / "speaking.json").read_text(encoding="utf8"))
    readings = {r["id"]: r for r in json.loads((PACK / "readings.json").read_text(encoding="utf8"))}
    for t in sp["tasks"]:
        for q in t["questions"]:
            assert q["audio"] == clip_id(q["it"])
    assert all(x["audio"] == clip_id(x["name"]) for x in sp["alphabet"]["letters"])
    for rp in sp["roleplays"]:
        assert rp["reading"] in readings  # no hay italiano propio: todo es de un diálogo de libro abierto
    index = {r["id"] for r in json.loads((PACK / "../audio/index.json").read_text(encoding="utf8"))}
    texts = speaking.texts(sp)
    assert all(clip_id(t) in index for t in texts), "falta el audio de alguna pregunta o letra (python -m pipeline tts)"


def test_preguntas_por_voz_del_paquete():
    """Auditoría 2026-11-25: cada módulo A1 tiene al menos 4 preguntas por voz de su tema, con audio y sin variantes «A / B»."""
    import json
    from pathlib import Path
    pack = Path(__file__).resolve().parents[2] / "web/public/content"
    sp = json.loads((pack / "speaking.json").read_text(encoding="utf8"))
    course = json.loads((pack / "course.json").read_text(encoding="utf8"))
    audio = {e["id"] for e in json.loads((pack.parent / "audio/index.json").read_text(encoding="utf8"))}
    bank = sp["interview"]["questions"]
    assert len({q["it"] for q in bank}) == len(bank)
    for m in course["modules"]:
        if m["level"] == "A1":
            mine = [q for q in bank if q["module"] == m["id"]]
            assert len(mine) >= 4, m["id"]
    for q in bank:
        assert q["audio"] in audio and " / " not in q["it"], q["id"]
        assert q.get("authored") or q.get("task"), q["id"]          # o es de la IA (declarado) o viene de una tarea del libro


def test_ninguna_tarea_de_habla_pide_unidades_de_un_modulo_posterior():
    """Una tarea o juego de rol de la Salida de un módulo no puede apoyarse (`after`) en una unidad que la ruta enseña después."""
    import json
    from pathlib import Path
    root = Path(__file__).resolve().parents[2]
    course = json.loads((root / "schemas/data/course.json").read_text(encoding="utf8"))
    speaking = json.loads((root / "schemas/data/speaking.json").read_text(encoding="utf8"))
    order = [u for m in course["modules"] for u in m["units"]]
    pos = {u: i for i, u in enumerate(order)}
    late = []
    for kind in ("roleplays", "tasks"):
        for x in speaking[kind]:
            module = next((m for m in course["modules"] if x["id"] in m.get(kind, [])), None)
            if module is None:
                continue
            last = max(pos[u] for u in module["units"])
            late += [(x["id"], module["id"], u) for u in x.get("after", []) if pos.get(u, -1) > last]
    assert late == []
