import json
from pathlib import Path

import pytest

from pipeline.exercises import readings
from pipeline.tts.generate import texts_for_pack
from pipeline.tts.ids import clip_id

SRC = Path(__file__).resolve().parents[2] / "content" / "readings"
COURSE = Path(__file__).resolve().parents[2] / "schemas" / "data" / "course.json"


def test_las_lecturas_del_repo_son_validas():
    rs = readings.load_readings(SRC)
    assert len(rs) >= 4
    for r in rs:
        assert r["translation"].startswith("IA")
        assert r.get("authored") or r["source"]["license"].startswith("CC BY")   # los textos propios (authored) lo declaran; los de libros, su licencia CC


def test_las_unidades_apuntan_a_lecturas_que_existen():
    ids = {r["id"] for r in readings.load_readings(SRC)}
    for u in json.loads(COURSE.read_text(encoding="utf8"))["units"]:
        assert set(u.get("readings", [])) <= ids


def test_validate_detecta_respuesta_fuera_de_rango():
    r = json.loads((SRC / "rd_zaino.json").read_text(encoding="utf8"))
    r["questions"][0]["answer"] = 9
    assert any("fuera de rango" in e for e in readings.validate(r))


def test_validate_exige_cuatro_preguntas():
    r = json.loads((SRC / "rd_zaino.json").read_text(encoding="utf8"))
    r["questions"] = r["questions"][:3]
    assert any("preguntas" in e for e in readings.validate(r))


def test_pack_tiene_audio_y_alimenta_el_tts(tmp_path):
    (tmp_path / "sentences.json").write_text("[]")
    (tmp_path / "lexemes.json").write_text("[]")
    rs = readings.build_pack(SRC, tmp_path)
    s = next(r["sentences"][0] for r in rs if r["sentences"] and r["sentences"][0].get("voice") != 2)   # los documentos no traen oraciones
    assert s["audio"] == clip_id(s["it"])
    assert s["it"] in texts_for_pack(tmp_path)


def test_cada_palabra_de_las_lecturas_tiene_glosa_y_tamiz(tmp_path):
    rs = readings.build_pack(SRC, tmp_path)
    words = json.loads((tmp_path / "reading_words.json").read_text(encoding="utf8"))
    used = {t for r in rs for s in r["sentences"] for t in readings.tokens(s["it"])}
    used |= {t for r in rs if r.get("table") for row in [r["table"]["head"], *r["table"]["rows"]] for c in row for t in readings.tokens(c)}   # documentos: sus palabras también se explican
    assert used == set(words)
    for w, v in words.items():
        assert v["g"] and v["k"] in {"transparente", "regular", "opaca"}, w
        assert (v["k"] == "regular") == bool(v.get("r")), w


def test_tokens_separa_las_elisiones():
    assert readings.tokens("L'amico è qui, Giuditta.") == ["l", "amico", "è", "qui", "giuditta"]


def test_las_lecturas_de_examen_no_las_usa_ninguna_unidad_y_el_documento_exige_tabla():
    rs = {r["id"]: r for r in readings.load_readings(SRC)}
    exam = {i for i, r in rs.items() if r.get("exam")}
    assert {"rd_valentina", "rd_orario", "rd_sms_esame", "rd_stazione"} <= exam
    used = {i for u in json.loads(COURSE.read_text(encoding="utf8"))["units"] for i in u.get("readings", [])}
    assert not exam & used, "una lectura de examen ya no sería «no vista»"
    d = dict(rs["rd_orario"], table={"head": ["a", "b"], "rows": [["x"]]})
    assert any("table" in e for e in readings.validate(d))


def test_el_paquete_baraja_las_opciones_y_conserva_la_correcta(tmp_path):
    """En la fuente la correcta suele escribirse primero (46 % en la posición 1 y 11 % en la 3): el paquete las baraja con semilla."""
    src = {r["id"]: r for r in readings.load_readings(SRC)}
    pack = readings.build_pack(SRC, tmp_path)
    pos, total = [0, 0, 0], 0
    for r in pack:
        for q, q0 in zip(r["questions"], src[r["id"]]["questions"]):
            assert sorted(q["options"]) == sorted(q0["options"])
            assert q["options"][q["answer"]] == q0["options"][q0["answer"]]      # la misma respuesta, en su nuevo lugar
            assert q.get("evidence") == q0.get("evidence")
            pos[q["answer"]] += 1
            total += 1
    assert all(0.27 <= p / total <= 0.40 for p in pos), pos
    assert readings.build_pack(SRC, tmp_path) == pack                                # determinista: reconstruir no cambia el orden
