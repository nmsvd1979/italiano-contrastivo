"""Aplica a la base de autoría un archivo de content/audits/ hecho para que las lecciones practiquen lo que prometen: `etiquetar` (frases ya validadas que
sirven a otra lección), `validar` (frases reales de Tatoeba con el español revisado), `nuevas` (escritas por la IA), `quitar` (una frase deja una lección)
y `espanol` (traducción corregida). Idempotente y con una transacción por frase. Uso: .venv/bin/python scripts/metas_apply.py content/audits/ARCHIVO.json"""
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT)); sys.path.insert(0, str(ROOT / "scripts"))
from frases_propias import make_doc  # noqa: E402
from pipeline import filters  # noqa: E402
from pipeline.db import store  # noqa: E402
from pipeline.exercises.calques import find_calque  # noqa: E402
from pipeline.promote import ensure_catalog  # noqa: E402
from pipeline.review import batch  # noqa: E402

RULE = "metas"
auth = store.connect(ROOT / "data/work/authoring.db")
ensure_catalog(auth)
audit = json.loads(Path(sys.argv[1]).read_text(encoding="utf8"))
done: Counter = Counter()


def load(sid: str, it: str | None = None) -> dict:
    doc = json.loads(auth.execute("SELECT body FROM sentences WHERE id=?", (sid,)).fetchone()[0])
    if it is not None and doc["it"] != it:
        raise SystemExit(f"{sid}: el italiano no es el de la base")
    return doc


def tag(doc: dict, code: str, reason: str, level: str | None = None, count: str = "") -> None:
    if not find_calque(code, doc["it"]):
        raise SystemExit(f"«{doc['it']}» no muestra {code}")
    if doc["review_status"] == "rejected":   # la retiró otra revisión: no se rescata
        print("retirada, no se usa:", doc["it"])
        return
    if doc["review_status"] == "validated" and code in doc.get("error_codes", []):
        return
    store.upsert(auth, "sentences", {**doc, "error_codes": sorted({*doc.get("error_codes", []), code}), "tag_rules": {**doc.get("tag_rules", {}), code: RULE}})
    batch.record_decision(auth, doc["id"], {"action": "approve", "tags": {code: True}, "translation_ok": True, "reason": reason, **({"cefr": level} if level else {})}, reviewer="llm-audit")
    done[count] += 1


def spanish(doc: dict, es: str) -> dict:
    es = filters.normalize(es)
    if es == doc.get("es") and doc.get("translation_kind") != "pivot":   # la de pivote (vía inglés) no se exporta: aquí se tradujo de nuevo desde el italiano
        return doc
    kept = {k: v for k, v in doc.items() if k not in ("es_source_id", "pivot_via")}
    return {**kept, "es": es, "translation_kind": "llm", "es_author": "IA (Claude)", "qa_flags": sorted({*doc.get("qa_flags", []), "llm"})}


for r in audit["etiquetar"]:
    tag(load(r["id"], r["it"]), r["codigo"], "sirve a la meta de otra lección", count="etiquetadas")
for r in audit["validar"]:
    doc = load(r["id"], r["it"])
    if doc["review_status"] == "validated" and doc.get("translation_kind") == "pivot":
        store.upsert(auth, "sentences", doc := spanish(doc, r["es"]))
    elif doc["review_status"] == "needs_review":
        doc = {**spanish(doc, r["es"]), "error_codes": [], "tag_rules": {}}   # las etiquetas automáticas de una frase sin revisar no se dan por buenas
    tag(doc, r["codigo"], "frase de Tatoeba revisada para la meta de la lección", r["nivel"], "validadas")
for r in audit["nuevas"]:
    doc = make_doc(r["it"], r["es"], r["nivel"])
    if auth.execute("SELECT 1 FROM sentences WHERE id=?", (doc["id"],)).fetchone():
        doc = load(doc["id"], doc["it"])
    tag(doc, r["codigo"], "frase propia para la meta de la lección", r["nivel"], "nuevas")
for r in audit["quitar"]:
    if r["codigo"] in load(r["id"]).get("error_codes", []):
        batch.record_decision(auth, r["id"], {"action": "approve", "tags": {r["codigo"]: False}, "translation_ok": True, "reason": r["nota"]}, reviewer="llm-audit")
        done["quitadas"] += 1
    if r.get("rechazar") and load(r["id"])["review_status"] == "validated":   # sin lección y con una forma que otra lección corrige: sale del corpus
        batch.record_decision(auth, r["id"], {"action": "reject", "reason": r["nota"]}, reviewer="llm-audit")
        done["rechazadas"] += 1
for r in audit["espanol"]:
    doc = load(r["id"], r["it"])
    if (new := spanish(doc, r["es"])) is not doc:
        store.upsert(auth, "sentences", new)
        batch.record_decision(auth, r["id"], {"action": "approve", "translation_ok": True, "reason": "revisión del español"}, reviewer="llm-audit")
        done["español"] += 1
auth.commit()
print(dict(done))
