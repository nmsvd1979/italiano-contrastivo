"""Un alumno de verdad: progreso vacío, SIN modo de prueba, del primer módulo al examen A2, tocando solo lo que la app ofrece.

  LOOP_URL=http://localhost:4317/ /opt/anaconda3/bin/python scripts/loop/alumno.py SALIDA.json [--hasta m03] [--fotos CARPETA]

Sigue el botón principal de cada pantalla. Contesta con la respuesta que tiene la propia app (la lee del ejercicio en pantalla), salvo donde se le pide
fallar: reprueba a propósito la prueba de una lección de cada módulo (REPROBAR) y la prueba final de m02 y a2m02, para comprobar que después puede seguir.
Al terminar cada módulo pasan tres días y se hace lo que «Hoy» proponga primero. No juzga el italiano: comprueba que nadie se quede atascado.
El navegador usa un perfil vacío propio y no tiene salida a internet: es el camino sin IA.
"""
import argparse, datetime as dt, json, os, re, time

URL = os.environ.get("LOOP_URL", "http://localhost:4317/")
C = os.path.join(os.path.dirname(__file__), "..", "..", "web/public/content/")
REPROBAR_CIERRE = {"m02", "a2m02"}

# Una acción por llamada. Devuelve qué hizo, para poder contar y detectar atascos.
JUGAR = r"""({ mal, texto }) => {
  const vis = (e) => e.offsetParent !== null && !e.disabled && !e.closest('[inert]'), all = (q) => [...document.querySelectorAll(q)].filter(vis);
  const props = (e, key) => { const k = Object.keys(e).find((x) => x.startsWith('__reactFiber$')); for (let f = e[k]; f; f = f.return) if (f.memoizedProps && f.memoizedProps[key]) return f.memoizedProps; return null; };
  const set = (el, v) => { const p = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(p, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
  const txt = (b) => (b.innerText || '').trim().replace(/\s+/g, ' ');
  const btn = (re) => all('main button, main a.button, .feedback button, .feedback a').find((b) => re.test(txt(b)));
  const tap = (b, name) => { b.click(); return name; };
  const seguir = btn(/^(Continuar|Seguir|Siguiente|Entendido|Ahora sin mirar|A practicar|Terminar|Listo|Comenzar)/i);
  const fb = document.querySelector('.feedback');
  if (fb && vis(fb) && seguir) return tap(seguir, 'continuar');
  const anchor = all('main .item, main .options button, main input, main textarea, main .bank button')[0];
  const hasMatch = all('main [aria-label="Palabras en italiano"] button')[0];
  if (hasMatch) {
    const st = props(hasMatch, 'set').set, sel = hasMatch.closest('ul').querySelector('[aria-pressed=true]');
    if (!sel) return tap(hasMatch, 'empareja');
    const g = st.pairs.find(([it]) => it === txt(sel)); const b = all('main [aria-label="Significados"] button').find((x) => g && txt(x) === g[1].trim().replace(/\s+/g, ' '));
    if (b) return tap(b, 'empareja');
  }
  const box = all('main textarea, main input:not([type=checkbox]):not([type=radio]):not([type=range])').find((b) => !b.readOnly);
  const suena = [...document.querySelectorAll('main button')].some((b) => /^⏹/.test(txt(b)));   // soltura: se escucha entera, se contesta y se pasa a la siguiente
  if (suena) return 'escucha';
  const duda = all('main section[aria-label="Pregunta de comprensión"] .options button')[0]; if (duda) return tap(duda, 'contesta');
  const pasada = btn(/^(Pasada siguiente|Siguiente pasada|Pasada \d)/); if (pasada) return tap(pasada, 'pasada');
  const itp = anchor && props(anchor, 'item'), item = itp && itp.item;
  if (item && item.type) {
    if (item.type === 'choice_l1_distractor') { const o = item.options.findIndex((x) => x.correct === !mal); const b = all('main .options button')[o]; if (b) return tap(b, 'elige'); }
    if (item.type === 'cloze_text') {
      const g = all('main .gap-options')[0], n = g && +(/(\d+)/.exec(g.getAttribute('aria-label')) || [])[1] - 1;
      const c = btn(/^Comprobar/); if (c) return tap(c, 'comprueba');
      if (g) { const gap = item.gaps[n], k = mal ? (gap.answer + 1) % gap.options.length : gap.answer; const b = [...g.querySelectorAll('button')].find((x) => txt(x) === gap.options[k]); if (b) return tap(b, 'hueco'); }
      const h = all('main button.gap')[0]; if (h) return tap(h, 'abre hueco');
    }
    if (item.type === 'reorder') {
      const c = btn(/^Comprobar/); if (c) return tap(c, 'comprueba');
      const built = document.querySelectorAll('main .built button').length, want = mal ? [...item.answer].reverse() : item.answer;
      const b = all('main .bank button').find((x) => x.textContent === want[built]); if (b) return tap(b, 'ordena');
    }
    if (box && !box.value) { const v = mal ? 'il banana' : (item.accepted_it || item.answers || [])[0]; if (v) { set(box, v); return 'escribe'; } }
  }
  const dic = box && !box.value && props(box, 'sentence');
  if (dic && dic.sentence.it) {
    const boxes = all('main textarea, main input:not([type=checkbox])'); if (box.tagName === 'TEXTAREA') { set(box, mal ? 'boh' : dic.sentence.it); return 'dictado'; }
    const parts = dic.sentence.it.split(/(\s+)/), bare = (w) => w.replace(/^[^\p{L}']+|[^\p{L}']+$/gu, '');
    boxes.forEach((b) => set(b, mal ? 'boh' : bare(parts[[...b.closest('p').children].indexOf(b.parentElement)]))); return 'dictado con huecos';
  }
  if (box && !box.value) { const lex = props(box, 'lexeme'); set(box, lex ? lex.lexeme.form : texto); return 'escribe'; }
  const rd = anchor && props(anchor, 'reading');
  const opts = all('main .options button, main [role=radio]');
  if (rd && rd.reading.questions && opts.length) {
    const t = opts.map(txt), qs = rd.reading.questions.find((q) => (q.options || q.options_es || []).length === t.length && (q.options || q.options_es).every((o) => t.includes((typeof o === 'string' ? o : o.text || o.es).trim())));
    if (qs) { const os = qs.options || qs.options_es, a = os.findIndex((o, i) => o.correct || i === qs.answer), s = os[mal ? (a + 1) % os.length : a]; const b = opts.find((x) => txt(x) === (typeof s === 'string' ? s : s.text || s.es).trim()); if (b) return tap(b, 'lectura'); }
  }
  const chk = all('main input[type=checkbox]').find((c) => !c.checked && !/Tapar/.test(c.closest('label')?.innerText || '')); if (chk) { chk.click(); return 'marca'; }
  const rad = all('main input[type=radio]').filter((r) => !document.querySelector(`input[name="${r.name}"]:checked`))[0]; if (rad) { rad.click(); return 'marca'; }
  const si = all('main button, main [role=radio], main label').find((b) => txt(b) === 'Sì' && !b.closest('fieldset, li, div').querySelector('[aria-pressed=true], [aria-checked=true], :checked')); if (si) return tap(si, 'la pareja: sì');
  const bien = btn(/^Bien$/); if (bien) return tap(bien, 'se evalúa: bien');
  const mains = all('main button.primary, main a.button.primary, .actions-bottom button.primary').filter((b) => txt(b) && !/IA|Corregir/.test(txt(b))), main = mains.find((b) => !/^Escuchar/.test(txt(b))) || mains[0];
  if (main) return tap(main, 'principal:' + txt(main).slice(0, 50));
  if (seguir) return tap(seguir, 'sigue');
  if (opts.length) return tap(opts[Math.floor(Math.random() * opts.length)], 'elige al azar');
  const other = all('main button').filter((b) => !b.getAttribute('aria-label') && !/^(⏹|←|Escuchar|Más lento|Salir|Oír|Repetir|¿|Tapar|Copiar|Grabar|Corregir|‹|Deshacer|Ver las frases|Cambiar)/i.test(txt(b)) && !b.closest('details,.focus-head,.time,.wkstrip'));
  if (other.length) return tap(other[0], 'boton:' + txt(other[0]).slice(0, 50));
  return 'nada';
}"""


class Alumno:
    def __init__(self, page, fotos):
        self.page, self.fotos, self.log, self.fallos, self.errores = page, fotos, [], [], []
        self.hoy = dt.datetime(2027, 1, 4, 9, 0)
        page.on("console", lambda m: self.errores.append(m.text[:300]) if m.type == "error" and not re.search("503|ERR_|Failed to load", m.text) else None)
        page.on("pageerror", lambda e: self.errores.append("EXCEPCION " + str(e)[:300]))

    def hash(self):
        return "#" + (self.page.url.split("#", 1) + ["/"])[1]

    def ir(self, h):
        self.page.evaluate("(h) => { location.hash = h; }", h)
        self.page.wait_for_timeout(180)

    def anota(self, tipo, **k):
        x = {"tipo": tipo, "donde": self.hash(), "dia": f"{self.hoy:%F}", **k}
        (self.fallos if tipo == "FALLO" else self.log).append(x)
        if tipo == "FALLO":
            print("FALLO", json.dumps(x, ensure_ascii=False)[:600], flush=True)
            if self.fotos:
                self.page.screenshot(path=f"{self.fotos}/fallo-{len(self.fallos):02d}.png", full_page=True)

    def dias(self, n):
        self.hoy += dt.timedelta(days=n)
        self.page.clock.set_system_time(self.hoy)
        self.page.goto(URL); self.page.wait_for_selector("main h1", timeout=20000)

    def jugar(self, mal=False, tope=400, hasta=None, texto="Ciao, mi chiamo Ana e sono cilena. Abito a Santiago con la mia famiglia. Mi piace il caffè e studio italiano ogni giorno."):
        """Avanza en la pantalla actual hasta que cambie la dirección (o se cumpla `hasta`). Devuelve cuántas acciones hizo."""
        inicio, antes, quieto, ultimas, t0 = self.hash(), "", 0, [], time.time()
        for n in range(tope):
            hizo = self.page.evaluate(JUGAR, {"mal": mal, "texto": texto})
            self.page.wait_for_timeout(30 if not hizo.startswith("principal") else 120)
            ultimas = (ultimas + [hizo])[-6:]
            if self.hash() != inicio or (hasta and hasta()):
                self.anota("tiempo", s=round(time.time() - t0, 1), acciones=n + 1); return n + 1
            if hizo == "nada" and "podrás terminar en" in self.page.inner_text("main"): self.page.clock.run_for(5000); continue   # cronómetro de hablar: se adelanta el reloj
            t = self.page.inner_text("body") + "|".join(self.page.eval_on_selector_all("main input, main textarea", "e => e.map((x) => x.value + x.checked)"))
            quieto = quieto + 1 if t == antes else 0
            antes = t
            if quieto > 2:
                self.page.wait_for_timeout(500)   # voces y relojes cortos
            if quieto > (90 if hizo == "escucha" else 12):
                self.anota("FALLO", motivo="atascado", acciones=ultimas, texto=t[:500]); return -1
        self.anota("FALLO", motivo="no termina", acciones=ultimas, texto=antes[:500])
        return -1

    def estado(self):
        """Lo guardado de verdad: unidades y módulos, leído de la base del navegador."""
        return self.page.evaluate(r"""async () => { const dbs = await indexedDB.databases(); const out = {}; for (const d of dbs) { const db = await new Promise((r) => { const q = indexedDB.open(d.name); q.onsuccess = () => r(q.result); }); for (const s of db.objectStoreNames) { const rows = await new Promise((r) => { const q = db.transaction(s).objectStore(s).getAll(); q.onsuccess = () => r(q.result); }); for (const x of rows) if (x && x.unitId) out[x.unitId] = { completed: x.completed, done: Object.keys(x.done || {}), tries: x.tries || 0 }; } db.close(); } return out; }""")


def main():
    from playwright.sync_api import sync_playwright
    p = argparse.ArgumentParser(); p.add_argument("salida"); p.add_argument("--hasta", default=""); p.add_argument("--desde", default="", help="da por completados los módulos anteriores; «examen» los da todos y va al último examen"); p.add_argument("--fotos", default=""); a = p.parse_args()
    curso = json.load(open(C + "course.json"))
    if a.fotos: os.makedirs(a.fotos, exist_ok=True)
    t0 = time.time()
    with sync_playwright() as pw:
        b = pw.chromium.launch(headless=True)
        ctx = b.new_context(viewport={"width": 375, "height": 812}, is_mobile=True, has_touch=True, locale="es-CL", reduced_motion="reduce")
        ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(URL) else r.abort())
        ctx.add_init_script("(() => { const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'playbackRate'); Object.defineProperty(HTMLMediaElement.prototype, 'playbackRate', { get: d.get, set() { d.set.call(this, 16); } }); const p = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { this.playbackRate = 16; return p.call(this); }; })()")   # el audio suena entero, pero rápido
        page = ctx.new_page()
        yo = Alumno(page, a.fotos)
        page.clock.install(time=yo.hoy); page.clock.resume()
        page.goto(URL); page.wait_for_selector("main h1", timeout=30000)
        nivel, previos = None, []
        if a.desde:
            previos = curso["modules"][:([m["id"] for m in curso["modules"]] + ["examen"]).index(a.desde)]; siembra(yo, previos); nivel = previos[-1]["level"]
        for m in curso["modules"]:
            mid = m["id"]
            if m in previos: continue
            if nivel and m["level"] != nivel:
                examen(yo, nivel)
            nivel = m["level"]
            modulo(yo, m)
            e = yo.estado()
            ok = e.get("mod:" + mid, {}).get("completed")
            print(f"{mid} {'completado' if ok else 'SIN COMPLETAR'} · {time.time() - t0:.0f} s · fallos {len(yo.fallos)}", flush=True)
            if not ok:
                yo.anota("FALLO", motivo=f"{mid} no se completó", estado=e.get("mod:" + mid)); break
            if mid == a.hasta: break
            repaso(yo)
        else:
            examen(yo, nivel)
        copia(yo, b)
        json.dump({"estado": yo.estado(), "fallos": yo.fallos, "errores": yo.errores, "log": yo.log}, open(a.salida, "w"), ensure_ascii=False, indent=1)
        print(f"fin · {len(yo.fallos)} fallos · {len(yo.errores)} errores de consola · {time.time() - t0:.0f} s")
        b.close()


def siembra(yo, modulos):
    """Avance ya hecho, para retomar un recorrido largo sin repetirlo."""
    at = "2026-12-20T10:00:00.000Z"; fila = lambda i, pasos: {"unitId": i, "done": {k: at for k in pasos}, "testBest": 1, "completed": True, "completedAt": at, "tries": 1}
    filas = [fila(u, ["descubre", "palabras", "lectura", "capsula", "practica", "dilo", "prueba"]) for m in modulos for u in m["units"]] + [fila("mod:" + m["id"], ["entrada", "textos", "salida", "fluidez", "cierre"]) for m in modulos]
    filas += [fila("hito:" + n, []) for n in sorted({m["level"] for m in modulos} - {modulos[-1]["level"]})]   # los exámenes de los niveles anteriores
    yo.page.evaluate("""async (rows) => { for (const d of await indexedDB.databases()) { const db = await new Promise((r) => { const q = indexedDB.open(d.name); q.onsuccess = () => r(q.result); }); const st = [...db.objectStoreNames].find((n) => /unit/i.test(n)); if (st) { const t = db.transaction(st, 'readwrite'); for (const x of rows) t.objectStore(st).put(x); await new Promise((r) => (t.oncomplete = r)); } db.close(); } }""", filas)
    yo.page.reload(); yo.page.wait_for_selector("main h1")


def modulo(yo, m):
    """Pide siempre a la Ruta qué sigue; nunca abre una dirección que la app no haya ofrecido."""
    mid, reprobada, cierre_malo = m["id"], False, m["id"] not in REPROBAR_CIERRE
    for _ in range(40 + 12 * len(m["units"])):
        e = yo.estado()
        if e.get("mod:" + mid, {}).get("completed"): return
        yo.ir("#/ruta")
        boton = yo.page.locator(".actions-bottom a.button.primary")
        if boton.count() != 1:
            yo.anota("FALLO", motivo="el camino no ofrece un único paso siguiente", cuantos=boton.count()); return
        href = boton.first.get_attribute("href")
        if f"/{mid}" not in href:
            yo.anota("FALLO", motivo=f"el camino manda a {href} y tocaba {mid}"); return
        boton.first.click(); yo.page.wait_for_timeout(180)
        for _k in range(3):   # portada del módulo y portada de la lección: su botón principal
            h = yo.hash()
            if re.fullmatch(r"#/(modulo|unidad)/\w+", h):
                q = yo.page.locator("main a.button.primary:visible, .actions-bottom a.button.primary:visible")
                if not q.count():
                    yo.anota("FALLO", motivo="portada sin botón principal", texto=yo.page.inner_text("main")[:300]); return
                q.first.click(); yo.page.wait_for_timeout(180)
        h = yo.hash(); yo.anota("paso", paso=h)
        mt = re.fullmatch(r"#/modulo/\w+/(\w+)", h)
        if mt and mt[1] == "textos":
            links = yo.page.eval_on_selector_all("main ul.library li", "ls => ls.filter((l) => !/✓/.test(l.querySelector('h3').innerText)).map((l) => l.querySelector('a.button').getAttribute('href'))")
            for x in links:
                yo.ir(x)
                if yo.jugar(hasta=lambda: yo.page.locator("main.center").count() > 0) < 0: return
        elif mt and mt[1] == "fluidez":   # tiene pantallas centradas a mitad de camino: termina solo con su título
            if yo.jugar(tope=1500, hasta=lambda: "Soltura completada" in yo.page.inner_text("main")) < 0: return
        elif mt and mt[1] == "salida":
            if not salida(yo, h): return
        elif mt and mt[1] == "cierre":
            mal, cierre_malo = not cierre_malo, True
            fin = lambda: yo.page.locator("main.center.fin").count() > 0
            if yo.jugar(mal=mal, hasta=fin) < 0: return
            t = yo.page.inner_text("main")
            if mal and "Módulo completado" in t: yo.anota("FALLO", motivo="aprobó la prueba final contestando mal")
            if mal: yo.anota("reprobada", que=mid, pantalla=t[:300])
        elif h.endswith("/prueba"):
            mal, reprobada = not reprobada, True
            if yo.jugar(mal=mal, hasta=lambda: yo.page.locator("main.center.fin").count() > 0) < 0: return
            t = yo.page.inner_text("main")
            if mal:
                yo.anota("reprobada", que=h, pantalla=t[:300])
                if "Practicar otra vez" not in t: yo.anota("FALLO", motivo="al reprobar no ofrece practicar", texto=t[:300])
        else:
            if yo.jugar(hasta=lambda: yo.page.locator("main.center").count() > 0) < 0: return
    yo.anota("FALLO", motivo=f"{mid}: demasiadas vueltas", estado=yo.estado().get("mod:" + mid))


def salida(yo, h):
    """Hablar y escribir: hace todas las prácticas que siguen pendientes."""
    for _ in range(12):
        yo.ir("#/ruta"); yo.ir(h)
        n = yo.page.evaluate(r"""() => { const v = [...document.querySelectorAll('main ul.library li button')].find((b) => /^(Practicar|Empezar|Hacer|Responder)/.test(b.innerText)); if (v) { v.click(); return 'habla'; }
          const e = [...document.querySelectorAll('main button')].find((b) => /^Escribir mi mensaje/.test(b.innerText)), done = [...document.querySelectorAll('main h2')].some((x) => /^Escribir.*✓/.test(x.innerText)); if (e && !done) { e.click(); return 'escribe'; } return ''; }""")
        if not n: return True
        yo.page.wait_for_timeout(150)
        menu = lambda: yo.page.locator("main h1").filter(has_text="Hablar y escribir").count() > 0
        antes = json.dumps(yo.estado())
        if n == "escribe":
            texto = "Ciao Anna, come stai? Io sono Ana e abito a Santiago con la mia famiglia. Mi piace molto il caffè e la mattina studio italiano a casa. Il sabato vado al mercato con mia madre e la sera leggo un libro. E tu, che cosa fai? Scrivimi presto. Un abbraccio, Ana. Vorrei sapere come stai tu e come sta la tua famiglia. Domani lavoro, ma la sera sono libera. A presto!"
            r = yo.jugar(hasta=lambda: json.dumps(yo.estado()) != antes, texto=texto)
        else:
            r = yo.jugar(hasta=lambda: menu() or json.dumps(yo.estado()) != antes)
        if r < 0: return False
    yo.anota("FALLO", motivo="Hablar y escribir no se completa"); return False


def repaso(yo):
    """Tres días después: «Hoy» tiene que ofrecer algo que se pueda hacer; si es repaso, se hace entero."""
    yo.dias(3); yo.ir("#/")
    b = yo.page.locator(".actions-bottom a.button.primary")
    if b.count() != 1: yo.anota("FALLO", motivo="Hoy no ofrece un paso"); return
    href = b.first.get_attribute("href"); yo.anota("hoy", ofrece=href, filas=yo.page.inner_text("section[aria-label='Tu plan de hoy']")[:300])
    if href in ("#/repaso", "#/debiles", "#/diferida"):
        b.first.click(); yo.page.wait_for_timeout(200)
        yo.jugar(hasta=lambda: yo.page.locator("main.center").count() > 0)


def copia(yo, navegador):
    """Guarda la copia con el botón de Ajustes y la repone en otro navegador vacío: tiene que volver el mismo progreso."""
    yo.ir("#/ajustes")
    with yo.page.expect_download() as d: yo.page.get_by_role("button", name="Guardar copia").click()
    ruta = d.value.path()
    ctx = navegador.new_context(viewport={"width": 375, "height": 812}, locale="es-CL"); otra = Alumno(ctx.new_page(), yo.fotos)
    otra.page.on("dialog", lambda x: x.accept())
    otra.page.goto(URL + "#/ajustes"); otra.page.wait_for_selector("main h1"); otra.page.set_input_files("#restore-file", ruta); otra.page.wait_for_timeout(1500)
    igual = otra.estado() == yo.estado()
    yo.anota("copia" if igual else "FALLO", motivo="copia de seguridad restaurada" + ("" if igual else ": el progreso no coincide"), texto=otra.page.inner_text("main")[-500:])
    ctx.close()


def examen(yo, nivel):
    yo.dias(1); yo.ir("#/ruta")
    link = yo.page.locator(f"a[href='#/hito/{nivel}']")
    if not link.count(): yo.anota("FALLO", motivo=f"la Ruta no abre el examen {nivel}"); return
    link.first.click(); yo.page.wait_for_timeout(250)
    texto = "Cara Anna, ti scrivo da Santiago. Sabato scorso sono andata al mare con la mia famiglia e abbiamo mangiato il pesce in un ristorante. Il tempo era bello e la gente era simpatica. La prossima settimana vorrei venire a Firenze, perché ho una settimana di vacanza. Possiamo andare al museo insieme? La sera, poi, vorrei mangiare una pizza vicino al fiume e parlare con te, perché non ti vedo da molto tempo. Scrivimi presto. Un abbraccio, Ana"
    yo.jugar(tope=900, texto=texto, hasta=lambda: re.search(r"Nivel A\d completado|Todavía no", yo.page.inner_text("main h1") if yo.page.locator("main h1").count() else "") is not None)
    t = yo.page.inner_text("main")
    yo.anota("examen", nivel=nivel, pantalla=t[:900])
    if "completado" not in t: yo.anota("FALLO", motivo=f"examen {nivel} no aprobado con respuestas correctas", texto=t[:900])
    print(f"examen {nivel}: {t[:120]!r}", flush=True)


if __name__ == "__main__":
    main()
