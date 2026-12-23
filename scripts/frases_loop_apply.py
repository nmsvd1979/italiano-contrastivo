"""Aplica a la base de autoría las frases de un archivo de content/audits/: `nuevas` (escritas por la IA, ya auditadas; quedan con un solo código),
`de_tatoeba` (frases reales que ya estaban en la base sin revisar y entran con un solo código) y
`rechazadas` (salen del curso). Idempotente. Uso: .venv/bin/python scripts/frases_loop_apply.py content/audits/ARCHIVO.json"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT)); sys.path.insert(0, str(ROOT / "scripts"))
from frases_propias import make_doc  # noqa: E402
from pipeline.db import store  # noqa: E402
from pipeline.exercises.calques import find_calque  # noqa: E402
from pipeline.promote import ensure_catalog  # noqa: E402
from pipeline.review import batch  # noqa: E402

auth = store.connect(ROOT / "data/work/authoring.db")
ensure_catalog(auth)
audit = json.loads(Path(sys.argv[1]).read_text(encoding="utf8"))
added = rejected = 0
for r in audit.get("nuevas", []):
    if not find_calque(r["codigo"], r["it"]):
        raise SystemExit(f"«{r['it']}» no muestra {r['codigo']}")
    doc = make_doc(r["it"], r["es"], r["nivel"])
    if auth.execute("SELECT 1 FROM sentences WHERE id=?", (doc["id"],)).fetchone():
        continue
    store.upsert(auth, "sentences", {**doc, "error_codes": [r["codigo"]], "tag_rules": {r["codigo"]: "loop"}})
    batch.record_decision(auth, doc["id"], {"action": "approve", "tags": {r["codigo"]: True}, "cefr": r["nivel"], "reason": "frase propia auditada (loop)"}, reviewer="llm-audit")
    added += 1
for r in audit.get("de_tatoeba", []):
    doc = json.loads(auth.execute("SELECT body FROM sentences WHERE id=?", (r["id"],)).fetchone()[0])
    if doc["review_status"] == "validated" and doc.get("translation_kind") != "pivot":
        continue
    if doc["it"] != r["it"] or not find_calque(r["codigo"], r["it"]):
        raise SystemExit(f"{r['id']}: no es «{r['it']}» o no muestra {r['codigo']}")
    if doc["es"] != r["es"] or doc.get("translation_kind") == "pivot":   # español corregido, o que llegó por el inglés y no se exporta: se escribe de nuevo desde el italiano
        doc = {**{k: v for k, v in doc.items() if k not in ("es_source_id", "pivot_via")}, "es": r["es"], "translation_kind": "llm", "es_author": "IA (Claude)", "qa_flags": sorted(set(doc.get("qa_flags", [])) | {"llm"})}
    store.upsert(auth, "sentences", {**doc, "error_codes": [r["codigo"]], "tag_rules": {r["codigo"]: "loop"}})
    batch.record_decision(auth, r["id"], {"action": "approve", "tags": {r["codigo"]: True}, "cefr": r["nivel"], "translation_ok": True, "reason": "frase de Tatoeba que reemplaza a una retirada (loop)"}, reviewer="llm-audit")
    added += 1
for r in audit.get("rechazadas", []):
    status = auth.execute("SELECT json_extract(body, '$.review_status') FROM sentences WHERE id=?", (r["id"],)).fetchone()[0]
    if status != "rejected":
        batch.record_decision(auth, r["id"], {"action": "reject", "reason": r["nota"]}, reviewer="llm-audit")
        rejected += 1
auth.commit()
print(f"{added} frases nuevas, {rejected} retiradas")
