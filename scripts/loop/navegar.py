"""Recorre la app en un navegador de prueba, a tamaño de iPhone, paso a paso.

El navegador queda ABIERTO entre llamadas (así se puede avanzar dentro de una lección, que vive en memoria):

  1) Abrir (una vez por lector), en segundo plano:
       /opt/anaconda3/bin/python scripts/loop/navegar.py --servidor PUERTO PERFIL
  2) Mandar acciones (cuantas veces haga falta):
       /opt/anaconda3/bin/python scripts/loop/navegar.py --puerto PUERTO 'ACCIONES_JSON'
  3) Cerrar:
       /opt/anaconda3/bin/python scripts/loop/navegar.py --puerto PUERTO '[{"cerrar": true}]'

PERFIL es una carpeta propia del navegador de prueba: NO es el progreso real del usuario. ACCIONES_JSON es una lista:
  {"ir": "#/ruta"}                 abre esa pantalla
  {"clic": "Empezar"}              toca el primer botón o enlace con ese texto ("n": 1 para el segundo)
  {"clic_css": "button.primary"}   toca por selector
  {"escribir": "ciao", "en": 0}    escribe en el campo número N (0 = primero)
  {"tecla": "Enter"}
  {"espera": 800}                  milisegundos
  {"desplazar": 600}               baja (o sube, con negativo) esos píxeles
  {"foto": "nombre"}               captura de lo visible en CAPTURAS/nombre.png
  {"foto_completa": "nombre"}      captura de toda la página
  {"tema": "oscuro"}               «claro» u «oscuro»: cambia el tema de la app y recarga
  {"modo_prueba": true}            abre todas las lecciones (usa otra base de datos, vacía)
  {"cerrar": true}
Cada llamada imprime la dirección, el texto visible, los controles (con su tamaño) y los errores de consola nuevos.
El navegador no tiene salida a internet: nada de lo que se escriba llega a la IA, que responde «503» como si estuviera caída.
Variables: LOOP_URL (http://localhost:4317/), LOOP_CAPTURAS (carpeta de capturas; se lee al abrir el servidor).
"""
import json
import os
import sys
import urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer

URL = os.environ.get("LOOP_URL", "http://localhost:4317/")
SHOTS = os.environ.get("LOOP_CAPTURAS", "docs/loop/capturas")
THEME_KEY = "italiano-contrastivo.theme"


def estado(page, out):
    out.append("DIRECCION: " + page.url.split("/", 3)[-1])
    out.append("--- TEXTO ---")
    out.append(page.inner_text("body")[:6000])
    out.append("--- CONTROLES ---")
    ctrls = page.eval_on_selector_all(
        "button, a[href], input, textarea, select, [role=button], summary",
        """els => els.filter(e => e.offsetParent !== null).map(e => {
            const t = (e.innerText || e.value || e.getAttribute('aria-label') || e.placeholder || '').trim().replace(/\\s+/g, ' ').slice(0, 70);
            const r = e.getBoundingClientRect();
            return `${e.tagName.toLowerCase()}${e.disabled ? '[inactivo]' : ''} «${t}» ${Math.round(r.width)}x${Math.round(r.height)}`;
        })""",
    )
    out.extend(ctrls[:80])


def ejecutar(page, acciones, errores):
    out = []
    cerrar = False
    for a in acciones:
        try:
            if "ir" in a:
                page.goto(URL + a["ir"])
                page.wait_for_load_state("networkidle")
                page.wait_for_timeout(400)
            elif "clic" in a:
                loc = page.locator("button, a, [role=button], summary, label").filter(has_text=a["clic"])
                loc.nth(a.get("n", 0)).click(timeout=4000)
                page.wait_for_timeout(350)
            elif "clic_css" in a:
                page.locator(a["clic_css"]).nth(a.get("n", 0)).click(timeout=4000)
                page.wait_for_timeout(350)
            elif "escribir" in a:
                page.locator("input:not([type=checkbox]):not([type=radio]), textarea").nth(a.get("en", 0)).fill(a["escribir"])
            elif "tecla" in a:
                page.keyboard.press(a["tecla"])
                page.wait_for_timeout(300)
            elif "espera" in a:
                page.wait_for_timeout(a["espera"])
            elif "desplazar" in a:
                page.mouse.wheel(0, a["desplazar"])
                page.wait_for_timeout(250)
            elif "tema" in a:
                page.evaluate("([k, v]) => localStorage.setItem(k, v)", [THEME_KEY, a["tema"]])
                page.reload()
                page.wait_for_load_state("networkidle")
            elif "modo_prueba" in a:
                page.evaluate("(on) => on ? localStorage.setItem('italiano-contrastivo.preview', '1') : localStorage.removeItem('italiano-contrastivo.preview')", bool(a["modo_prueba"]))
                page.reload()
                page.wait_for_load_state("networkidle")
            elif "foto" in a:
                page.screenshot(path=f"{SHOTS}/{a['foto']}.png")
            elif "foto_completa" in a:
                page.screenshot(path=f"{SHOTS}/{a['foto_completa']}.png", full_page=True)
            elif "cerrar" in a:
                cerrar = True
        except Exception as e:  # la acción falló: se informa y se sigue
            out.append("FALLO " + json.dumps(a, ensure_ascii=False) + " -> " + str(e).split("\n")[0])
    if not cerrar:
        estado(page, out)
    if errores:
        out.append("--- ERRORES DE CONSOLA ---")
        out.extend(e[:300] for e in errores[:20])
        errores.clear()
    return "\n".join(out), cerrar


def servidor(puerto, perfil):
    from playwright.sync_api import sync_playwright

    os.makedirs(SHOTS, exist_ok=True)
    errores = []
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(
            perfil, headless=True, viewport={"width": 375, "height": 812},
            device_scale_factor=2, is_mobile=True, has_touch=True, locale="es-CL",
            args=["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost , EXCLUDE 127.0.0.1"],   # nada sale del computador
        )
        ctx.route(lambda u: not u.startswith(("http://localhost", "http://127.0.0.1", "data:", "blob:")), lambda route: route.fulfill(status=503, body="{}"))
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        page.on("console", lambda m: errores.append(m.text) if m.type == "error" and "503" not in m.text and "ERR_NAME_NOT_RESOLVED" not in m.text else None)
        page.on("pageerror", lambda e: errores.append("EXCEPCION: " + str(e)))
        page.goto(URL)
        page.wait_for_load_state("networkidle")
        fin = {"ya": False}

        class H(BaseHTTPRequestHandler):
            def do_POST(self):
                acciones = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                texto, cerrar = ejecutar(page, acciones, errores)
                fin["ya"] = cerrar
                body = texto.encode()
                self.send_response(200)
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def log_message(self, *a):
                pass

        srv = HTTPServer(("127.0.0.1", puerto), H)
        print(f"navegador listo en el puerto {puerto}", flush=True)
        while not fin["ya"]:
            srv.handle_request()
        ctx.close()


def cliente(puerto, acciones):
    req = urllib.request.Request(f"http://127.0.0.1:{puerto}/", data=acciones.encode(), method="POST")
    print(urllib.request.urlopen(req, timeout=120).read().decode())


if __name__ == "__main__":
    if len(sys.argv) == 4 and sys.argv[1] == "--servidor":
        servidor(int(sys.argv[2]), sys.argv[3])
    elif len(sys.argv) == 4 and sys.argv[1] == "--puerto":
        cliente(int(sys.argv[2]), sys.argv[3])
    else:
        print(__doc__)
        sys.exit(2)
