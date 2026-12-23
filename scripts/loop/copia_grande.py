"""Una copia antigua con TODO lo que podía existir en la versión publicada (origin/main) se restaura en la nueva: no se pierde nada y todo abre.
  LOOP_URL=http://localhost:4324/ /opt/anaconda3/bin/python scripts/loop/copia_grande.py CARPETA"""
import json, os, subprocess, sys
from datetime import datetime, timedelta, timezone

from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
URL = os.environ.get("LOOP_URL", "http://localhost:4317/"); out = sys.argv[1]; os.makedirs(out, exist_ok=True)
old = lambda f: json.loads(subprocess.check_output(["git", "-C", ROOT, "show", f"origin/main:web/public/content/{f}"]))
course, lex = old("course.json"), old("lexemes.json"); items = {i["id"]: i["type"] for f in ("items_A1.json", "items_A2.json") for v in old(f).values() for i in v}
now = datetime.now(timezone.utc); iso = lambda d: (now + timedelta(days=d)).isoformat().replace("+00:00", "Z")
STEPS = ["palabras", "descubre", "lectura", "capsula", "practica", "dilo", "prueba", "escucha", "practica2"]
half = [m["id"] for m in course["modules"]][: len(course["modules"]) // 2]   # la mitad de los módulos terminados; del siguiente, una lección a medias
units, done = [], [u for m in course["modules"] if m["id"] in half for u in m["units"]]
for u in done: units.append({"unitId": u, "done": {s: iso(-20) for s in STEPS}, "testBest": 0.9, "completed": True})
units.append({"unitId": course["modules"][len(half)]["units"][0], "done": {"palabras": iso(-1), "descubre": iso(-1)}, "testBest": None, "completed": False})
for m in half: units.append({"unitId": f"mod:{m}", "done": {s: iso(-19) for s in ("entrada", "textos", "salida", "fluidez", "cierre")}, "testBest": 0.9, "completed": True})
card = lambda kind, ref, i: {"id": f"{kind}:{ref}", "subject": {"kind": kind, "ref": ref}, "lexical_type": "neutral" if kind == "lexeme" else "not_applicable", "calibration": {"delta_d": 0, "gamma_s": 1},
                             "fsrs": {"due": iso(-1 if i % 4 else 5), "stability": 3.1, "difficulty": 5, "scheduled_days": 3, "reps": 2, "lapses": 0, "learning_steps": 0, "state": 2, "last_review": iso(-4)}}
cards = [card("lexeme", x["id"], i) for i, x in enumerate(lex)] + [card("error_code", c, i) for i, c in enumerate({u["codes"][0] for u in course["units"]})]
days, ids = [], list(items)
for d in range(20): days.append({"date": iso(-d)[:10], "reviewsDone": 20, "capsulesDone": [], "seconds": {"foco": 900}, "answers": [{"id": i, "t": items[i], "ok": n % 3 > 0, "s": 4} for n, i in enumerate(ids[d::20][:400])]})
for v, extra in ((1, {}), (3, {"units": units, "capsules": [], "levels": []})):
    json.dump({"app": "italiano-contrastivo", "version": v, "exportedAt": iso(0), "cards": cards, "logs": [], "days": days, **extra}, open(f"{out}/copia-v{v}.json", "w"))
print("tarjetas", len(cards), "lecciones hechas", len(done), "respuestas", sum(len(d["answers"]) for d in days))
COUNT = "async () => { const o = {}; const db = await new Promise((r) => { const q = indexedDB.open('italiano-contrastivo'); q.onsuccess = () => r(q.result); }); for (const s of db.objectStoreNames) o[s] = await new Promise((r) => { const q = db.transaction(s).objectStore(s).count(); q.onsuccess = () => r(q.result); }); db.close(); return o; }"
with sync_playwright() as p:
    for v in (1, 3):
        b = p.chromium.launch(); c = b.new_context(viewport={"width": 375, "height": 812}, reduced_motion="reduce"); pg = c.new_page(); err = []
        pg.on("pageerror", lambda e: err.append(str(e)[:200])); pg.on("dialog", lambda q: q.accept()); pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith(URL) else r.abort())
        pg.goto(URL + "#/ajustes"); pg.wait_for_timeout(3000); pg.set_input_files("#restore-file", f"{out}/copia-v{v}.json"); pg.wait_for_timeout(2500)
        for x in pg.query_selector_all("main button"):
            if x.inner_text().strip().startswith(("Sí", "Reemplazar", "Restaurar")): x.click(); pg.wait_for_timeout(2500); break
        pg.screenshot(path=f"{out}/v{v}-ajustes.png"); print("versión", v, pg.evaluate(COUNT))
        for r in ["", "ruta", "progreso", "repaso", "debiles", "practicar", "fichas", *[f"unidad/{u}" for u in done[:6]], f"modulo/{half[-1]}", f"unidad/{units[len(done)]['unitId']}/lectura"]:
            pg.goto(URL + "#/" + r); pg.wait_for_timeout(450); t = pg.inner_text("body")
            if len(t) < 60 or "undefined" in t or "NaN" in t or "Algo falló" in t: err.append(f"{r}: {t[:120]}")
            if r in ("", "progreso", "repaso"): pg.screenshot(path=f"{out}/v{v}-{r or 'hoy'}.png"); print("  ", r or "hoy", "·", t.replace("\n", " ")[:330])
        print("  errores", err); b.close()
