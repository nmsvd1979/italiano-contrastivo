"""Las oraciones ya validadas cuyo verbo cambió de lección cambian de código: el 2026-12-20, de ERR_PRESENT_IRREGULAR a _2 (dare, dire, sapere,
uscire, bere); el 2026-12-26, uscire y bere de _2 a _3. No se toca el italiano ni la revisión: solo la etiqueta del tema.
Uso: python scripts/retag_irregulares.py  (idempotente)."""
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from pipeline.db import store  # noqa: E402
from pipeline.exercises.calques import find_calque  # noqa: E402

OLD, NEW = "ERR_PRESENT_IRREGULAR_2", "ERR_PRESENT_IRREGULAR_3"
auth = store.connect(ROOT / "data" / "work" / "authoring.db")
from pipeline.promote import ensure_catalog  # noqa: E402
ensure_catalog(auth)
done = Counter()
for sid, body in auth.execute("SELECT id, body FROM sentences WHERE review_status='validated'").fetchall():
    d = json.loads(body)
    if OLD not in d.get("error_codes", []) or find_calque(OLD, d["it"]) or not find_calque(NEW, d["it"]):
        continue
    d["error_codes"] = [NEW if c == OLD else c for c in d["error_codes"]]
    d["tag_rules"] = {(NEW if k == OLD else k): v for k, v in d.get("tag_rules", {}).items()}
    store.upsert(auth, "sentences", d)
    done["reetiquetada"] += 1
auth.commit()
print(dict(done))
