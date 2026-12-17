"""Aplica correcciones del ESPAÑOL de frases ya validadas (el italiano no cambia). Entrada: JSON con
{"veredictos": [{"id", "it", "es", "nota"}]}. Comprueba que el italiano sea el mismo que en la base; la frase pasa a
translation_kind="llm" (su español ya no es de Tatoeba) y queda registrada como revisión «llm-audit». Idempotente.
Uso: python scripts/espanol_apply.py content/audits/ARCHIVO.json"""
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from pipeline import filters  # noqa: E402
from pipeline.db import store  # noqa: E402
from pipeline.review import batch  # noqa: E402

auth = store.connect(ROOT / "data" / "work" / "authoring.db")
audit = json.loads(Path(sys.argv[1]).read_text(encoding="utf8"))
summary = Counter()
for v in audit["veredictos"]:
    doc = json.loads(auth.execute("SELECT body FROM sentences WHERE id=?", (v["id"],)).fetchone()[0])
    if doc["it"] != v["it"]:
        raise SystemExit(f"{v['id']}: el italiano cambió desde la revisión")
    if doc["es"] == filters.normalize(v["es"]):
        summary["ya_corregida"] += 1
        continue
    new = {k: val for k, val in doc.items() if k not in ("es_source_id", "pivot_via")}
    new.update(es=filters.normalize(v["es"]), translation_kind="llm", es_author="IA (Claude)", qa_flags=sorted(set(doc.get("qa_flags", [])) | {"llm"}))
    store.upsert(auth, "sentences", new)
    batch.record_decision(auth, v["id"], {"action": "approve", "reason": "revisión del español 2026-12-17: " + v["nota"]}, reviewer="llm-audit")
    summary["español_corregido"] += 1
auth.commit()
print(dict(summary))
