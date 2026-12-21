"""Mide qué tan bien corrige el intermediario de IA (worker/) con respuestas cuya solución ya conocemos.

Uso (con el Worker publicado; la clave va en una variable de entorno y no se imprime):
    AI_URL="https://italiano-corrector.TU-NOMBRE.workers.dev" AI_TOKEN="tu clave" python3 evaluacion/evalua_worker.py [--n 30]

Dos pruebas:
1. /check («¿mi traducción vale?»):
   - positivos: traducciones alternativas hechas por personas en Tatoeba (`alt` de sentences.json): la IA debería decir «correcta».
   - negativos: la frase con el error de un ejercicio de elegir (distractor construido a propósito): debería decir «incorrecta».
   Lo grave es aceptar un error (falsa aceptación): eso enseñaría algo mal.
2. /correct sobre evaluacion/gold-it.json: frases con error real (debe marcar algo) y correctas (no debe marcar nada).

Consume cuota gratuita del día (unas 60–90 consultas con --n 30). Solo biblioteca estándar.
"""
import argparse
import json
import os
import random
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "web/public/content"


def post(url: str, token: str, path: str, body: dict) -> dict:
    req = urllib.request.Request(url.rstrip("/") + path, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "X-App-Token": token, "Origin": "http://localhost:5173",
                                          "User-Agent": "italiano-contrastivo-evaluacion/1.0"})   # sin esto Cloudflare bloquea el de urllib (error 1010)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        return {"error": f"HTTP {e.code}: {e.read().decode(errors='replace')[:200]}"}
    except Exception as e:  # sin conexión, tiempo agotado
        return {"error": str(e)}


def check_cases(n: int, rng: random.Random) -> list[dict]:
    sentences = {s["id"]: s for s in json.loads((CONTENT / "sentences.json").read_text(encoding="utf8"))}
    import re
    norm = lambda t: re.sub(r"^(io|tu|noi|voi|lui|lei) ", "", re.sub(r"[^\w' ]+", "", t.lower()).strip())
    # Solo alternativas que difieren de verdad (no por el pronombre sujeto, que la app ya tolera sin IA).
    pos = [{"es": s["es"], "refs": [s["it"]], "answer": a, "want": "correcta"} for s in sentences.values() for a in s.get("alt", []) if norm(a) != norm(s["it"])]
    neg = []
    for f in sorted(CONTENT.glob("items_*.json")):
        for items in json.loads(f.read_text(encoding="utf8")).values():
            for it in items:
                if it.get("type") != "choice_l1_distractor" or it.get("listen") or "sentence_id" not in it or not it["id"].startswith("it_choice_"):
                    continue
                s = sentences.get(it["sentence_id"])
                wrong = next((o["text"] for o in it["options"] if not o["correct"]), None)
                if s and wrong:
                    neg.append({"es": s["es"], "refs": [s["it"]], "answer": wrong, "want": "incorrecta", "code": it.get("target_error_codes", ["?"])[0]})
    return rng.sample(pos, min(n, len(pos))) + rng.sample(neg, min(n, len(neg)))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--n", type=int, default=30, help="casos positivos y negativos de /check (cada uno)")
    ap.add_argument("--sin-correct", action="store_true", help="no probar /correct")
    args = ap.parse_args()
    url, token = os.environ.get("AI_URL"), os.environ.get("AI_TOKEN", "")   # vacío: la app publicada no necesita clave para corregir
    if not url:
        print("Falta AI_URL (ver worker/LEEME.md).")
        return 2
    ping = post(url, token, "/ping", {})
    if "error" in ping:
        print("No conecta:", ping["error"])
        return 1
    print("Modelo:", ping.get("model"))
    rng = random.Random(7)

    tally = {"correcta": {"correcta": 0, "incorrecta": 0, "dudosa": 0, "error": 0}, "incorrecta": {"correcta": 0, "incorrecta": 0, "dudosa": 0, "error": 0}}
    accepted_errors = []
    for c in check_cases(args.n, rng):
        r = post(url, token, "/check", {k: c[k] for k in ("es", "refs", "answer")})
        got = r.get("verdict", "error")
        tally[c["want"]][got] += 1
        if c["want"] == "incorrecta" and got == "correcta":
            accepted_errors.append(c)
        print(".", end="", flush=True)
    print()
    p, n = tally["correcta"], tally["incorrecta"]
    print(f"\n/check — traducciones correctas (Tatoeba): {p['correcta']} aceptadas, {p['dudosa']} dudosas, {p['incorrecta']} rechazadas, {p['error']} fallos")
    print(f"/check — frases con error a propósito:     {n['incorrecta']} rechazadas, {n['dudosa']} dudosas, {n['correcta']} ACEPTADAS (grave), {n['error']} fallos")
    for c in accepted_errors:
        print(f"   aceptó un error [{c['code']}]: «{c['answer']}» (bien: «{c['refs'][0]}»)")

    if not args.sin_correct:
        gold = json.loads((ROOT / "evaluacion/gold-it.json").read_text(encoding="utf8"))["items"]
        hit = miss = fp = ok = fail = 0
        for g in gold:
            r = post(url, token, "/correct", {"text": g["it"], "level": "A2"})
            if "error" in r:
                fail += 1
                continue
            flagged = bool(r.get("errors"))
            if g["label"] == "error":
                hit, miss = hit + flagged, miss + (not flagged)
            else:
                fp, ok = fp + flagged, ok + (not flagged)
        print(f"\n/correct — frases con error: {hit} detectadas, {miss} sin detectar; correctas: {ok} sin marcas, {fp} falsas alarmas; {fail} fallos")
    print("\nOjo: las etiquetas las puso una IA, no un nativo. Sirve para decidir si fiarse del modelo y para comparar modelos (MODEL en worker/wrangler.toml).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
