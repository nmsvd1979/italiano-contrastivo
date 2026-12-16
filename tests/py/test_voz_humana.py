"""Voz humana de Tatoeba en la app: cada audio tiene licencia y atribución, y cada módulo A1 tiene su dictado con voz humana."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
AUDIO = ROOT / "web/public/audio"
PACK = ROOT / "web/public/content"


def test_cada_audio_humano_existe_y_tiene_licencia_y_atribucion():
    rows = json.loads((AUDIO / "human.json").read_text(encoding="utf8"))
    attr = (AUDIO / "ATTRIBUZIONI-voz-humana.md").read_text(encoding="utf8")
    assert len(rows) > 250
    for r in rows:
        assert (AUDIO / "human" / r["file"]).exists(), r["file"]
        assert r["license"] in ("CC BY 4.0", "CC BY-SA 4.0", "CC0 1.0") and r["speaker"], r
        assert f"human/{r['file']}" in attr, r["file"]
    assert len({r["form"] for r in rows}) == len(rows)


def test_banco_del_dictado_aprobado_y_con_audio():
    bank = json.loads((PACK / "listening_human.json").read_text(encoding="utf8"))
    audit = {v["id"]: v for f in ("2026-11-25-voz-humana.json", "2026-11-26-voz-humana-a2.json") for v in json.loads((ROOT / "content/audits" / f).read_text(encoding="utf8"))["veredictos"]}
    voiced = {r["form"] for r in json.loads((AUDIO / "human.json").read_text(encoding="utf8"))}
    course = json.loads((PACK / "course.json").read_text(encoding="utf8"))
    for s in bank:
        assert audit[s["id"]]["v"] == "keep" and s["it"] in voiced, s["id"]
    for m in course["modules"]:
        if m["level"] == "A1":
            assert f"vh_{m['id']}" in m.get("extra_readings", []), m["id"]
            assert any(s["module"] == m["id"] for s in bank), m["id"]


def test_clips_de_common_voice_son_comunitarios_y_no_nativos():
    rows = json.loads((AUDIO / "human.json").read_text(encoding="utf8"))
    mapeo = json.loads((ROOT / "content/voz_comunitaria.json").read_text(encoding="utf8"))
    cv = [r for r in rows if r.get("common_voice_clip")]
    assert {m["form"] for m in mapeo} <= {r["form"] for r in rows}   # toda frase del mapeo tiene voz humana (Tatoeba gana si ya la tenía)
    assert len(cv) >= 10   # una frase ya tenía grabación de Tatoeba y no se duplica
    for r in cv:
        assert r["file"].startswith("cv_") and r["license"] == "CC0 1.0" and r["tatoeba"] is None
        assert "Common Voice" in r["speaker"] and "nativo" not in r["speaker"]
    attr = (AUDIO / "ATTRIBUZIONI-voz-humana.md").read_text(encoding="utf8")
    assert "no verificados como nativos" in attr
