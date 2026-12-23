"""Recorre la app en un navegador de prueba, a tamaño de iPhone, paso a paso.

Uso:  /opt/anaconda3/bin/python scripts/loop/navegar.py PERFIL 'ACCIONES_JSON'

PERFIL es una carpeta propia del navegador de prueba: guarda el progreso entre
llamadas y NO es el progreso real del usuario. ACCIONES_JSON es una lista:
  {"ir": "#/ruta"}                 abre esa pantalla
  {"clic": "Empezar"}              toca el primer botón o enlace con ese texto
  {"clic_css": "button.primary"}   toca por selector
  {"escribir": "ciao", "en": 0}    escribe en el campo número N (0 = primero)
  {"tecla": "Enter"}
  {"espera": 800}                  milisegundos
  {"foto": "nombre"}               captura en CAPTURAS/nombre.png
  {"foto_completa": "nombre"}      captura de toda la página
  {"oscuro": true}                 esquema de color oscuro o claro
Al final imprime la dirección, el texto visible y los controles de la pantalla.
Variables: LOOP_URL (http://localhost:4317/), LOOP_CAPTURAS (carpeta de capturas).
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

URL = os.environ.get("LOOP_URL", "http://localhost:4317/")
SHOTS = os.environ.get("LOOP_CAPTURAS", "docs/loop/capturas")


def estado(page):
    print("DIRECCION:", page.url.split("/", 3)[-1])
    print("--- TEXTO ---")
    print(page.inner_text("body")[:6000])
    print("--- CONTROLES ---")
    ctrls = page.eval_on_selector_all(
        "button, a[href], input, textarea, select, [role=button], summary",
        """els => els.filter(e => e.offsetParent !== null).map((e, i) => {
            const t = (e.innerText || e.value || e.getAttribute('aria-label') || e.placeholder || '').trim().replace(/\\s+/g, ' ').slice(0, 70);
            const r = e.getBoundingClientRect();
            return `${e.tagName.toLowerCase()}${e.disabled ? '[inactivo]' : ''} «${t}» ${Math.round(r.width)}x${Math.round(r.height)}`;
        })""",
    )
    for c in ctrls[:80]:
        print(c)


def main():
    perfil, acciones = sys.argv[1], json.loads(sys.argv[2])
    os.makedirs(SHOTS, exist_ok=True)
    errores = []
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(
            perfil, headless=True, viewport={"width": 375, "height": 812},
            device_scale_factor=2, is_mobile=True, has_touch=True, locale="es-CL",
        )
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        page.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errores.append("EXCEPCION: " + str(e)))
        if not page.url.startswith(URL):
            page.goto(URL)
            page.wait_for_load_state("networkidle")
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
                elif "oscuro" in a:
                    page.emulate_media(color_scheme="dark" if a["oscuro"] else "light")
                elif "foto" in a:
                    page.screenshot(path=f"{SHOTS}/{a['foto']}.png")
                elif "foto_completa" in a:
                    page.screenshot(path=f"{SHOTS}/{a['foto_completa']}.png", full_page=True)
            except Exception as e:  # la acción falló: se informa y se sigue
                print("FALLO", json.dumps(a, ensure_ascii=False), "->", str(e).split("\n")[0])
        estado(page)
        if errores:
            print("--- ERRORES DE CONSOLA ---")
            for e in errores[:20]:
                print(e[:300])
        ctx.close()


if __name__ == "__main__":
    main()
