"""Publica las palabras de «Entrena el acento» (content/acento.json) en el paquete de la app con el id de su clip.
El clip lo genera la etapa tts (pipeline/tts/generate.py lee stress_words.json). Uso: python scripts/acento.py"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from pipeline.tts.ids import clip_id  # noqa: E402

src = json.loads((ROOT / "content" / "acento.json").read_text(encoding="utf8"))
words = [{**w, "audio": clip_id(w["it"])} for w in src["words"]]
for w in words:
    assert "".join(w["right"]) == w["it"] == "".join(w["wrong"]) and w["right"] != w["wrong"], w["it"]
(ROOT / "web" / "public" / "content" / "stress_words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
print("palabras:", len(words))
