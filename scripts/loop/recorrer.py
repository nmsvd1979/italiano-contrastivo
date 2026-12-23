"""Recorre TODAS las pantallas de A1–A2 a tamaño de iPhone y mide fallos objetivos: errores, algo que se sale, texto cortado,
botones de menos de 44 px, contraste bajo y textos rotos (undefined, NaN). No juzga si el italiano está bien.

  LOOP_URL=http://localhost:4324/ /opt/anaconda3/bin/python scripts/loop/recorrer.py SALIDA.json [--tema claro|oscuro] [--jugar] [--ancho 375] [--solo u01,m01]

Sin --jugar abre cada pantalla. Con --jugar, además, contesta los ejercicios de cada paso (a veces bien, a veces mal) hasta el final.
Usa el modo de prueba (todo abierto, otra base de datos): no toca ningún progreso real.
"""
import argparse, glob, json, os, time
from collections import defaultdict

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
C = os.path.join(ROOT, "web/public/content/")
URL = os.environ.get("LOOP_URL", "http://localhost:4317/")
STEPS = ["palabras", "descubre", "lectura", "capsula", "practica", "dilo", "prueba", "escucha", "practica2"]
MEDIR = r"""() => {
  const out = [], W = document.documentElement.clientWidth, seen = new Set();
  const add = (tipo, e, extra) => { const t = (e.innerText || e.getAttribute?.('aria-label') || '').trim().replace(/\s+/g,' ').slice(0,60); const k = tipo + '|' + e.tagName + '.' + (typeof e.className === 'string' ? e.className : '') + '|' + t; if (!seen.has(k)) { seen.add(k); out.push([tipo, e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : ''), t, extra || '']); } };
  if (document.documentElement.scrollWidth > W + 1) out.push(['desborda_pagina', 'html', '', document.documentElement.scrollWidth + '>' + W]);
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgb = (c) => { cx.clearRect(0,0,1,1); cx.fillStyle = c; cx.fillRect(0,0,1,1); const d = cx.getImageData(0,0,1,1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = (c) => { const f = c.slice(0,3).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126*f[0] + .7152*f[1] + .0722*f[2]; };
  const bg = (e) => { const st = []; for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== 'none') return null; const c = rgb(s.backgroundColor); if (c[3] > 0) { st.push(c); if (c[3] >= .99) break; } } let b = [255,255,255]; for (const c of st.reverse()) b = b.map((v,i) => c[i]*c[3] + v*(1-c[3])); return b; };
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (!r.width || !r.height || s.visibility === 'hidden' || +s.opacity === 0 || e.closest('svg') || r.width <= 1 || r.height <= 1) continue;
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (own) {
      const t = e.textContent;
      if (/\bundefined\b|\bNaN\b|\[object |\bnull\b/.test(t)) add('texto_roto', e);
      if (r.right > W + 1 || r.left < -1) { let p = e.parentElement, scroll = false; while (p) { if (/auto|scroll|hidden/.test(getComputedStyle(p).overflowX)) scroll = true; p = p.parentElement; } if (!scroll) add('se_sale', e, Math.round(r.left) + '–' + Math.round(r.right)); }
      if (/hidden|clip/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1) add('cortado', e, e.scrollWidth + '>' + e.clientWidth);
      if (parseFloat(s.fontSize) < 12) add('letra_chica', e, s.fontSize);
      const b = bg(e); if (b && rgb(s.color)[3] > .02 && !e.closest('[disabled],[aria-disabled=true]')) { let f = rgb(s.color); let op = f[3]; for (let n = e; n; n = n.parentElement) op *= +getComputedStyle(n).opacity; f = f.slice(0,3).map((v,i) => v*op + b[i]*(1-op)); const a = lum(f), c = lum(b), k = (Math.max(a,c)+.05)/(Math.min(a,c)+.05), big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && +s.fontWeight >= 700); if (k < (big ? 3 : 4.5) - .03) add('contraste', e, k.toFixed(2)); }
    }
    if (e.matches('button, a[href], input, textarea, select, summary, [role=button]') && !e.matches('p a, li > a:not(.tap):not(.button), small a')) {
      const box = e.matches('input[type=checkbox], input[type=radio]') ? (e.closest('label') || e).getBoundingClientRect() : r;
      if (box.height < 43.5 || box.width < 43.5) add('boton_chico', e, Math.round(box.width) + 'x' + Math.round(box.height));
    }
  }
  if (document.body.innerText.trim().length < 20) out.push(['vacia', 'body', document.body.innerText.trim(), '']);
  return out;
}"""


def respuestas():
    """Español → italiano correcto, para contestar bien parte de los ejercicios de escribir."""
    out = {}
    for s in json.load(open(C + "sentences.json")):
        out[s["es"]] = s["it"]
    return out


def rutas(solo):
    c = json.load(open(C + "course.json"))
    mods = c["modules"]
    dentro = [u for m in mods for u in m["units"]]
    niveles = {u["id"]: u["level"] for u in c["units"]}
    r = [f"#/unidad/{u}{p}" for u in dentro if niveles.get(u, "")[:2] in ("A1", "A2") for p in ["", *("/" + s for s in STEPS)]]
    for m in mods:
        i = m["id"]
        r += [f"#/modulo/{i}{p}" for p in ["", "/entrada", "/textos", "/salida", "/fluidez", "/cierre"]]
        r += [f"#/modulo/{i}/texto/{t}" for t in m.get("extra_readings", [])] + [f"#/habla/{i}", f"#/pareja/{i}", f"#/escribir/{i}", f"#/conversar/{i}"]
    r += [f"#/leer/{x['id']}" for x in json.load(open(C + "readings.json"))]
    r += ["#/" + x for x in ["", "ruta", "progreso", "practicar", "repaso", "debiles", "diferida", "oido", "transformar", "real", "acento", "leer", "fichas", "verbos", "conversar", "hablar", "biblioteca", "prueba-dictado", "escribir", "ajustes", "acerca", "ubicacion", "hito/A1", "hito/A2"]]
    return [x for x in dict.fromkeys(r) if not solo or any(f"/{s}" == x[-len(s) - 1:] or f"/{s}/" in x for s in solo)]


def jugar(page, clave, medir, tope=45):
    """Avanza por el paso tocando lo que haya. Devuelve cuántas pantallas vio y si llegó al final."""
    antes, quieto, inicio = "", 0, page.url.split("#")[-1]
    for n in range(tope):
        txt = page.inner_text("body")
        quieto = quieto + 1 if txt == antes else 0
        if quieto >= 3:
            return n, "atascado: " + txt.replace("\n", " ")[:160]
        antes = txt
        hizo = page.evaluate(r"""([n, clave]) => {
          const vis = (e) => e.offsetParent !== null && !e.disabled, all = (q) => [...document.querySelectorAll(q)].filter(vis);
          const by = (re) => all('main button, main a.button, .feedback button, .feedback a').find((b) => re.test((b.innerText || '').trim()));
          const next = by(/^(Continuar|Siguiente|Seguir|Empezar|Entendido|Ya lo leí|Listo|Terminar|Ver el resultado|Ahora sin mirar|Comenzar|A practicar)/i);
          const box = all('main textarea, main input:not([type]), main input[type=text]').find((b) => !b.readOnly);
          if (box) {
            if (!box.value) {
              const es = [...document.querySelectorAll('main .es, main .es-line, main p, main h2')].map((e) => e.innerText.replace(/[«»]/g, '').split('\n')[0].trim()).find((t) => clave[t]);
              const v = n % 2 && es ? clave[es] : (es ? clave[es].split(' ').slice(0, -1).join(' ') + ' el casa' : 'Mi chiamo Ana e parlo italiano. Io ho un libro nuovo.');
              const set = Object.getOwnPropertyDescriptor(box.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value').set; set.call(box, v); box.dispatchEvent(new Event('input', { bubbles: true })); return 'escribe';
            }
            const c = by(/^(Comprobar|Ver la respuesta|Comparar|Ya está|Listo)/i) || next; if (c) { c.click(); return 'comprueba'; }
          }
          const c = by(/^Comprobar/i); if (c) { c.click(); return 'comprueba'; }
          if (next) { next.click(); return 'sigue'; }
          const opts = all('main button:not([aria-label]), main [role=radio]').filter((b) => !/^(Escuchar|Más lento|▶|Salir|Pausa|Lento|Oír|Deshacer|Borrar|¿Por qué\?|¿Está bien igual)/i.test((b.innerText || '').trim()) && !b.closest('.bar,.focus-head,nav,details'));
          if (opts.length) { opts[(n * 7) % opts.length].click(); return 'elige'; }
          const a = all('main a.button')[0]; return a ? 'fin' : 'nada';
        }""", [n, clave])
        page.wait_for_timeout(25)
        medir()
        if page.url.split("#")[-1] != inicio:
            return n, "terminó y siguió a " + page.url.split("#")[-1]
        if hizo in ("fin", "nada"):
            return n, hizo
    return tope, "tope"


def main():
    from playwright.sync_api import sync_playwright
    p = argparse.ArgumentParser(); p.add_argument("salida"); p.add_argument("--tema", default="claro"); p.add_argument("--jugar", action="store_true"); p.add_argument("--ancho", type=int, default=375); p.add_argument("--solo", default=""); p.add_argument("--sin-red", action="store_true"); p.add_argument("--parte", default="0/1", help="i/n: reparte la lista entre n procesos")
    a = p.parse_args(); solo = [x for x in a.solo.split(",") if x]
    clave = respuestas() if a.jugar else {}
    hallado, finales, errores = defaultdict(list), {}, []
    with sync_playwright() as pw:
        b = pw.chromium.launch(headless=True)
        ctx = b.new_context(viewport={"width": a.ancho, "height": 812}, device_scale_factor=1, is_mobile=True, has_touch=True, locale="es-CL", reduced_motion="reduce")
        ctx.add_init_script(f"localStorage.setItem('italiano-contrastivo.theme','{a.tema}'); localStorage.setItem('italiano-contrastivo.preview','1');")
        page = ctx.new_page()
        ext = lambda r: not r.request.url.startswith(URL)
        page.route("**/*", lambda r: r.abort() if ext(r) else r.continue_())   # nada sale a internet: también prueba el camino sin IA
        page.on("console", lambda m: errores.append(m.text) if m.type == "error" and "ERR_FAILED" not in m.text else None)
        page.on("pageerror", lambda e: errores.append("EXCEPCION " + str(e)))
        page.goto(URL); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1500)
        if a.sin_red: ctx.set_offline(True)
        i0, n0 = map(int, a.parte.split('/')); lista, t0 = rutas(solo)[i0::n0], time.time()
        if a.jugar: lista = [r for r in lista if r.count('/') >= 3 and '/texto/' not in r]
        for i, r in enumerate(lista):
            def medir():
                for tipo, sel, txt, extra in page.evaluate(MEDIR):
                    hallado[(tipo, sel)].append((r, txt, extra))
                while errores: hallado[("consola", errores.pop(0)[:200])].append((r, "", ""))
            try:
                page.evaluate("(h) => { location.hash = h; }", r); page.wait_for_timeout(130); medir()
                if a.jugar and r.count("/") >= 3 and "/texto/" not in r: finales[r] = jugar(page, clave, medir)
            except Exception as e:
                hallado[("fallo_recorrido", str(e).split("\n")[0][:160])].append((r, "", ""))
                page.goto(URL); page.wait_for_timeout(800)
            if i % (20 if a.jugar else 100) == 0: print(f"{i}/{len(lista)} · {time.time() - t0:.0f} s", flush=True)
        b.close()
    filas = sorted(({"tipo": k[0], "donde": k[1], "veces": len(v), "pantallas": len({x[0] for x in v}), "ejemplos": list(dict.fromkeys(v))[:4]} for k, v in hallado.items()), key=lambda x: (x["tipo"], -x["pantallas"]))
    json.dump({"tema": a.tema, "ancho": a.ancho, "recorridas": len(lista), "hallazgos": filas, "finales": finales}, open(a.salida, "w"), ensure_ascii=False, indent=1)
    print(f"{len(lista)} pantallas, {len(filas)} grupos de hallazgos → {a.salida}")


if __name__ == "__main__":
    main()
