"""Recorridos completos con progreso de verdad (sin modo de prueba), cada uno en un navegador limpio.

  LOOP_URL=http://localhost:4324/ /opt/anaconda3/bin/python scripts/loop/personas.py CARPETA [--vieja http://localhost:4325/] [--solo nueva,reprueba,vuelve,copia]

  nueva     empieza de cero y hace la primera lección entera contestando bien, siempre desde el botón principal.
  reprueba  igual, pero falla la prueba; debe ver qué falló y poder seguir.
  vuelve    después de la primera lección pasan 20 días: Hoy debe abrir, sin acumular, y dejar repasar.
  copia     progreso hecho en la versión publicada (--vieja), guardado como copia y restaurado en la nueva: no se pierde nada.
"""
import argparse, json, os, re
from datetime import datetime, timedelta

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
C = os.path.join(ROOT, "web/public/content/")
URL = os.environ.get("LOOP_URL", "http://localhost:4317/")
plain = lambda t: re.sub(r"[^\w']+", " ", t.lower().replace("’", "'")).strip()


def claves():
    """Lo que hace falta para contestar bien: español → italiano, y qué opciones son correctas."""
    es, buenas, malas, huecos = {}, set(), set(), {}
    for s in json.load(open(C + "sentences.json")):
        es[re.sub(r"\s*\([^)]*\)\s*$", "", s["es"])] = s["it"]
    for u in json.load(open(C + "course.json"))["units"]:
        for w in u.get("words") or []:
            if w.get("gloss"): es.setdefault(w["gloss"], w["form"]); es.setdefault(re.sub(r"\s*\([^)]*\)\s*$", "", w["gloss"]), w["form"])
    def ver(x):
        if isinstance(x, dict):
            for o in x.get("options", []) if isinstance(x.get("options"), list) else []:
                if isinstance(o, dict) and "correct" in o: (buenas if o["correct"] else malas).add(plain(o["text"]))
            if x.get("type") == "cloze": huecos[plain(x["text"].replace("___", " "))] = x["answers"][0]
            for v in x.values(): ver(v)
        elif isinstance(x, list):
            for v in x: ver(v)
    for f in ("items_A1.json", "items_A2.json", "capsules.json", "reading_items.json"): ver(json.load(open(C + f)))
    oido = {s["audio"]: s["it"] for s in json.load(open(C + "sentences.json")) if s.get("audio")}
    return {"oido": oido, "es": es, "buenas": sorted(buenas), "malas": sorted(malas - buenas), "huecos": huecos}


TURNO = r"""([k, bien, fin]) => {
  const vis = (e) => e.offsetParent !== null && !e.disabled, all = (q) => [...document.querySelectorAll(q)].filter(vis), txt = (b) => (b.innerText || '').trim();
  const plain = (t) => t.toLowerCase().replace(/’/g, "'").replace(/[^\p{L}\p{N}_']+/gu, ' ').trim();
  const by = (re) => all('main button, main a.button').find((b) => re.test(txt(b)));
  const set = (b, v) => { Object.getOwnPropertyDescriptor(b.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value').set.call(b, v); b.dispatchEvent(new Event('input', { bubbles: true })); };
  const next = by(/^(Continuar|Siguiente|Seguir|Empezar|Entendido|Ya lo leí|Listo|Terminar|Ver el resultado|Ahora sin mirar|Comenzar|A practicar|Hacer la prueba|Repetirla sin grabar|Bien$|Repasar|Intentar)/i);
  const frases = [...document.querySelectorAll('main p, main h2, main .es, main .es-line, main .ask *')].map((e) => txt(e).replace(/^Ordena las palabras: /, '').replace(/\s*\([^)]*\)\s*$/, '').replace(/^«|»$/g, '').replace(/\s*\([^)]*\)\s*$/, '').trim());
  const enteras = [...document.querySelectorAll('main p, main h2, main .es')].map(txt), es = enteras.find((t) => k.es[t]) || frases.find((t) => k.es[t]), it = es ? k.es[es] : /[Ee]scucha|[Oo]ye/.test(frases.join(' ')) ? k.suena : '';
  const box = all('main textarea, main input:not([type]), main input[type=text]').find((b) => !b.readOnly);
  if (box && !document.querySelector('main .feedback')) {
    if (!box.value) {
      const gap = document.querySelector('main .cloze-text');
      let v = it || 'Buonasera, professoressa, come sta oggi? Io sto bene, grazie.';
      if (gap) { const g = plain([...gap.childNodes].filter((n) => n.nodeType === 3 || !n.querySelector?.('input') && n.tagName !== 'INPUT').map((n) => n.textContent).join(' ')); v = k.huecos[g] || 'e'; }
      set(box, bien ? v : 'non lo so'); return ['escribe', v];
    }
    const c = by(/^(Comprobar|Ver la respuesta|Ver la frase|Comparar|Ya está|Listo)/i); if (c) { c.click(); return ['comprueba', '']; }
  }
  const vacias = all('main input').filter((b) => !b.readOnly && !b.value); if (box && vacias.length) { vacias.forEach((b) => set(b, 'cane')); return ['escribe', 'varias']; }
  const bank = all('main .bank button');
  if (bank.length) {
    if (!bien || !it) { bank[0].click(); return ['ficha', '']; }
    const n = document.querySelectorAll('main .bank button').length, puestas = n - bank.length, w = it.replace(/[.,;:!?»«]/g, ' ').split(/\s+/).filter(Boolean)[puestas];
    (bank.find((b) => plain(txt(b)) === plain(w || '')) || bank[0]).click(); return ['ficha', w];
  }
  const c = by(/^Comprobar/i); if (c) { c.click(); return ['comprueba', '']; }
  if (next) { const t = txt(next); if (fin && new RegExp(fin).test(t)) return ['fin', t]; next.click(); return ['sigue', t]; }
  const opts = all('main .options button, main [role=radio], main .match button').filter((b) => !b.matches('[data-state=correct]'));
  if (opts.length) {
    const si = opts.filter((b) => k.buenas.includes(plain(txt(b)))), no = opts.filter((b) => k.malas.includes(plain(txt(b))));
    const sel = document.querySelector('main .match [aria-pressed=true]');
    const x = sel ? opts.filter((b) => !b.lang)[Math.floor(Math.random() * opts.filter((b) => !b.lang).length)] : bien ? si[0] || opts.find((b) => !no.includes(b)) : no[0] || opts[opts.length - 1];
    (x || opts[0]).click(); return ['elige', txt(x || opts[0])];
  }
  const m = all('main button.primary').find((b) => !/IA/.test(txt(b))); if (m) { const t = txt(m); m.click(); return ['principal', t]; }
  const a = all('main a.button.primary, main a.button')[0]; if (a) { const t = txt(a); if (fin && new RegExp(fin).test(t)) return ['fin', t]; a.click(); return ['enlace', t]; }
  return ['nada', ''];
}"""


class Persona:
    def __init__(self, pw, nombre, carpeta, url=URL, estado=None):
        self.nombre, self.carpeta, self.url, self.n, self.errores, self.pasos, self.prueba = nombre, carpeta, url, 0, [], [], []
        self.b = pw.chromium.launch(); self.c = self.b.new_context(viewport={"width": 375, "height": 812}, reduced_motion="reduce", is_mobile=True, has_touch=True, accept_downloads=True, storage_state=estado)
        self.p = self.c.new_page(); self.p.on("pageerror", lambda e: self.errores.append(str(e)[:200]))
        self.p.on("console", lambda m: m.type == "error" and "ERR_FAILED" not in m.text and self.errores.append(m.text[:200]))
        self.p.route("**/*", lambda r: r.continue_() if r.request.url.startswith(self.url) else r.abort())
        self.clip = ""; self.p.on("request", lambda r: "/audio/" in r.url and setattr(self, "clip", re.sub(r"\..*", "", r.url.split("/")[-1])))
        self.p.goto(self.url); self.p.wait_for_timeout(2500)

    def foto(self, t):
        self.n += 1; self.p.screenshot(path=os.path.join(self.carpeta, f"{self.nombre}-{self.n:02d}-{t}.png"))

    def ir(self, r): self.p.goto(self.url + "#/" + r); self.p.wait_for_timeout(700)

    def jugar(self, k, bien, hasta, tope=420, fin=""):
        """Contesta hasta que la dirección cumpla `hasta`. `bien` puede depender de la dirección."""
        antes, quieto = "", 0
        for i in range(tope):
            ruta = self.p.url.split("#")[-1]
            if re.search(hasta, ruta): return True
            if not self.pasos or self.pasos[-1] != ruta: self.pasos.append(ruta)
            t = self.p.inner_text("body"); quieto = quieto + 1 if t == antes else 0; antes = t
            if quieto >= (40 if "Empareja" in t else 6): self.foto("atascado"); self.errores.append(f"atascado {self.ultimo} en " + ruta + ": " + t.replace("\n", " ")[:200]); return False
            hizo = self.p.evaluate(TURNO, [{**k, "suena": k["oido"].get(self.clip, "")}, bien(ruta) if callable(bien) else bien, fin])
            self.ultimo = hizo
            if ruta.endswith("/prueba"): self.prueba.append([t.replace("\n", " ")[:170], *hizo])
            if hizo[0] == "fin": return True
            if hizo[0] == "nada": self.foto("sin-salida"); self.errores.append("sin salida en " + ruta); return False
            self.p.wait_for_timeout(40)
        self.foto("tope"); self.errores.append("tope en " + self.p.url.split("#")[-1]); return False

    def db(self):
        return self.p.evaluate("""async () => { const out = {}; for (const d of await indexedDB.databases()) { const db = await new Promise((r) => { const q = indexedDB.open(d.name); q.onsuccess = () => r(q.result); }); for (const s of db.objectStoreNames) out[d.name + '/' + s] = await new Promise((r) => { const q = db.transaction(s).objectStore(s).count(); q.onsuccess = () => r(q.result); }); db.close(); } return out; }""")

    def fin(self): self.b.close(); return {"errores": self.errores, "pasos": self.pasos, "prueba": self.prueba}


def leccion(x, k, bien, desde=""):
    """Toda la primera lección desde Hoy, por el botón principal."""
    x.ir(""); x.foto("hoy"); x.ir(desde)
    x.jugar(k, bien, r"/unidad/u\w+/palabras|/unidad/u\w+/(descubre|capsula)")
    x.foto("empieza-leccion")


def main():
    from playwright.sync_api import sync_playwright
    p = argparse.ArgumentParser(); p.add_argument("carpeta"); p.add_argument("--vieja"); p.add_argument("--solo", default="nueva,reprueba,vuelve,copia"); a = p.parse_args()
    os.makedirs(a.carpeta, exist_ok=True); k = claves(); out = {}
    course = json.load(open(C + "course.json")); u = course["modules"][0]["units"][0]
    with sync_playwright() as pw:
        for quien in a.solo.split(","):
            if quien in ("nueva", "reprueba", "vuelve"):
                x = Persona(pw, quien, a.carpeta); leccion(x, k, True)
                mal = quien == "reprueba"
                if mal: x.jugar(k, True, r"/prueba$")
                x.jugar(k, (lambda r: not (mal and r.endswith("/prueba"))), r"^/?$|/ruta$" if not mal else r"^/?$|/ruta$|/practica$", fin="" if not mal else r"^(Practicar|Repasar|Volver a)")
                x.foto("despues-de-la-prueba"); texto = x.p.inner_text("main")[:600]
                x.ir(""); x.foto("hoy-despues"); r = {"final": texto, "hoy": x.p.inner_text("main")[:700], "guardado": x.db()}
                if quien == "vuelve":
                    x.p.clock.install(time=datetime.now() + timedelta(days=20)); x.p.reload(); x.p.wait_for_timeout(2500); x.foto("hoy-20-dias")
                    r["hoy_20_dias"] = x.p.inner_text("main")[:900]
                out[quien] = {**r, **x.fin()}
            if quien == "copia" and a.vieja:
                x = Persona(pw, "copia-vieja", a.carpeta, a.vieja); leccion(x, k, True, "modulo/m01/entrada"); x.jugar(k, True, r"^/?$|/ruta$"); antes = x.db()
                x.ir("ajustes"); x.foto("ajustes")
                with x.p.expect_download() as d: x.p.get_by_role("button", name=re.compile("Guardar copia")).click()
                f = os.path.join(a.carpeta, "copia.json"); d.value.save_as(f); viejo = x.fin()
                y = Persona(pw, "copia-nueva", a.carpeta); y.ir("ajustes"); y.p.once("dialog", lambda q: q.accept())
                y.p.set_input_files("#restore-file", f); y.p.wait_for_timeout(1500); y.foto("restaurada")
                for b in y.p.query_selector_all("main button"):
                    if re.match(r"(Sí|Reemplazar|Restaurar)", b.inner_text().strip()): b.click(); y.p.wait_for_timeout(1500); break
                despues = y.db(); y.ir(""); y.foto("hoy"); hoy = y.p.inner_text("main")[:700]; y.ir("progreso"); y.foto("progreso"); y.ir(f"unidad/{u}"); y.foto("leccion")
                out[quien] = {"antes": antes, "despues": despues, "hoy": hoy, "viejo": viejo, **y.fin()}
            json.dump(out, open(os.path.join(a.carpeta, "personas.json"), "w"), ensure_ascii=False, indent=1); print(quien, json.dumps({c: v for c, v in out.get(quien, {}).items() if c in ("errores", "pasos", "antes", "despues", "guardado")}, ensure_ascii=False)[:1500], flush=True)


if __name__ == "__main__":
    main()
