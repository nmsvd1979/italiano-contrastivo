"""Compara revisores IA de italiano con el conjunto de prueba gold-it.json.

Uso (desde la raíz del repo):
  export ANTHROPIC_API_KEY=...   # la pones tú en tu terminal; el script no la guarda ni la muestra
  python3 evaluacion/evalua_ia.py --modelos claude-haiku-5-5 claude-sonnet-5-5
  python3 evaluacion/evalua_ia.py --solo-ver      # no llama a la API: muestra el encargo

Mide dos cosas: cuántos errores reales detecta (recall) y cuántas frases correctas marca como error
(falsos positivos). Lo segundo pesa tanto como lo primero: un falso positivo nos costó tiempo hoy.
Solo usa la biblioteca estándar. Cada modelo recibe todas las frases en una sola llamada.
"""
import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

GOLD = Path(__file__).with_name("gold-it.json")
API = "https://api.anthropic.com/v1/messages"

ENCARGO = """Eres revisor de gramática italiana para estudiantes hispanohablantes de nivel A1-A2.
Para cada frase, decide si contiene un error gramatical en italiano estándar.
Reglas:
- Marca error solo si estás seguro de que es agramatical o incorrecto en el italiano estándar.
- No marques preferencias de estilo, registros ni variantes regionales válidas.
- Si es correcta, di correcta aunque te parezca poco frecuente.
Responde SOLO con JSON: una lista de objetos {"id": ..., "error": true|false, "correccion": "..."}.
La corrección va vacía si no hay error.

Frases:
"""


def encargo(items):
    lineas = "\n".join(f'{i["id"]}: {i["it"]}' for i in items)
    return ENCARGO + lineas


def llamar(modelo, texto, clave):
    cuerpo = json.dumps({"model": modelo, "max_tokens": 2000, "messages": [{"role": "user", "content": texto}]}).encode()
    req = urllib.request.Request(API, data=cuerpo, headers={"x-api-key": clave, "anthropic-version": "2023-06-01", "content-type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            data = json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"{modelo}: error {e.code} de la API (revisa el nombre del modelo y la llave)")
    return "".join(b.get("text", "") for b in data.get("content", []))


def leer_respuesta(texto):
    m = re.search(r"\[.*\]", texto, re.S)
    if not m:
        return {}
    try:
        return {str(x["id"]): x for x in json.loads(m.group(0))}
    except (json.JSONDecodeError, KeyError, TypeError):
        return {}


def puntuar(items, respuestas):
    errores = [i for i in items if i["label"] == "error"]
    correctas = [i for i in items if i["label"] == "correcta"]
    detectados = sum(1 for i in errores if respuestas.get(i["id"], {}).get("error") is True)
    falsos = [i["id"] for i in correctas if respuestas.get(i["id"], {}).get("error") is True]
    sin_respuesta = [i["id"] for i in items if i["id"] not in respuestas]
    return {"detecta": f"{detectados}/{len(errores)}", "falsos_positivos": f"{len(falsos)}/{len(correctas)}",
            "falsos_ids": falsos, "sin_respuesta": sin_respuesta}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--modelos", nargs="*", default=["claude-haiku-5-5", "claude-sonnet-5-5"])
    ap.add_argument("--solo-ver", action="store_true")
    args = ap.parse_args()
    items = json.loads(GOLD.read_text(encoding="utf8"))["items"]
    texto = encargo(items)
    if args.solo_ver:
        print(texto)
        print(f"\n{len(items)} frases; {sum(1 for i in items if i['label'] == 'error')} con error")
        return
    clave = os.environ.get("ANTHROPIC_API_KEY")
    if not clave:
        sys.exit("Falta ANTHROPIC_API_KEY en el entorno. Ponla en tu terminal antes de correr el script.")
    for modelo in args.modelos:
        respuesta = llamar(modelo, texto, clave)
        resultados = puntuar(items, leer_respuesta(respuesta))
        print(f"{modelo}: detecta {resultados['detecta']} errores; falsos positivos {resultados['falsos_positivos']}")
        if resultados["falsos_ids"]:
            print(f"  falsos positivos en: {', '.join(resultados['falsos_ids'])}")
        if resultados["sin_respuesta"]:
            print(f"  sin respuesta utilizable en: {', '.join(resultados['sin_respuesta'])}")


if __name__ == "__main__":
    main()
