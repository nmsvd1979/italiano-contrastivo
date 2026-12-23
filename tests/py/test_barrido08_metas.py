"""Barrido 08: cada lección practica y evalúa las formas que promete su meta. Lee el contenido publicado (pasa tras `scripts/regenerar.sh`)."""
import json
import re
from functools import lru_cache
from pathlib import Path

import pytest

from pipeline.exercises.promised import PROMISED, promised_form

ROOT = Path(__file__).resolve().parents[2]
PACK = ROOT / "web/public/content"
FIRST_SESSION = 24


@lru_cache(maxsize=1)
def pack():
    course = json.loads((PACK / "course.json").read_text(encoding="utf8"))
    sentences = {s["id"]: s for s in json.loads((PACK / "sentences.json").read_text(encoding="utf8"))}
    return {u["codes"][0]: u for u in course["units"]}, sentences


def forms(code: str, ids: list[str]) -> list[str | None]:
    return [promised_form(code, pack()[1][i]["it"]) for i in ids]


@pytest.mark.parametrize("code", sorted(PROMISED))
def test_la_practica_trae_cada_forma_prometida(code):
    missing = {name for name, _ in PROMISED[code]} - set(forms(code, pack()[0][code]["parts"]["practica"][:FIRST_SESSION]))
    assert not missing, f"{pack()[0][code]['id']}: no se practica {missing}"


@pytest.mark.parametrize("code", sorted(PROMISED))
def test_la_prueba_pregunta_las_formas_prometidas(code):
    """Todas las que caben: con más formas que preguntas, cada pregunta es de una distinta o de lo que ya había."""
    test = pack()[0][code]["parts"]["prueba"]
    asked = {f for f in forms(code, test) if f}
    assert len(asked) >= min(len(PROMISED[code]), len(test) - 2), f"{pack()[0][code]['id']}: la prueba solo pregunta {asked}"


def test_ninguna_prueba_repite_lo_que_se_practica_en_espanol():
    key = lambda i: " ".join(re.findall(r"\w+", pack()[1][i]["es"].lower()))   # noqa: E731
    for u in pack()[0].values():
        test = {key(i) for i in u["parts"]["prueba"]}
        if len({key(i) for i in u["parts"]["practica"]} - test) >= FIRST_SESSION + 4:   # si faltan frases, alguna se repite
            assert not test & {key(i) for i in u["parts"]["practica"][:FIRST_SESSION]}, u["id"]


def test_las_metas_dicen_que_se_podra_hacer():
    """Repetir el título (u75: «Reflexivos en pasado») no dice para qué sirve la lección."""
    course = json.loads((PACK / "course.json").read_text(encoding="utf8"))
    assert not [u["id"] for u in course["units"] if u["goal_es"].strip() == u["title"].strip()]
