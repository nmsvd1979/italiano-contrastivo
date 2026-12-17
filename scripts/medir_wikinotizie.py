"""¿Sirven las noticias de Wikinotizie como lectura real para A2? (plan de mejoras 4.2; diagnóstico mejora 10).

Baja (solo lectura, por la API pública) el texto de las últimas noticias publicadas, quita fuentes y notas, y mide su cobertura con el
mismo criterio que scripts/cobertura_lecturas.py: qué parte de las palabras con contenido ya vio un alumno que terminó A2. Un texto es
apto si llega al 95 %. Wikinotizie se publica con CC BY 2.5 (hay que citar el título y el enlace). No cambia nada del proyecto.
Uso: python scripts/medir_wikinotizie.py [N]   → escribe docs/wikinotizie-cobertura-2026-12-17.md
"""
import json
import statistics
import sys
import time
import urllib.parse
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts"))
from cobertura_lecturas import coverage, seen_by_level  # noqa: E402
from pipeline import nlp  # noqa: E402

API = "https://it.wikinews.org/w/api.php"
UA = {"User-Agent": "italiano-app-lectura/1.0 (uso personal, solo lectura)"}


def get(params: dict) -> dict:
    req = urllib.request.Request(API + "?" + urllib.parse.urlencode({**params, "format": "json"}), headers=UA)
    for attempt in range(5):   # la API limita las ráfagas (429): se espera y se reintenta
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == 4:
                raise
            time.sleep(10 * (attempt + 1))
    return {}


def main() -> None:
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 40
    pages = get({"action": "query", "list": "categorymembers", "cmtitle": "Categoria:Pubblicati", "cmsort": "timestamp", "cmdir": "desc", "cmlimit": n})["query"]["categorymembers"]
    model = nlp.get_nlp()
    seen = seen_by_level(model)["A2"]
    rows = []
    texts = {}
    for p in pages:   # el texto completo viene de a una página por llamada; se espacian para no saturar la API
        res = get({"action": "query", "prop": "extracts", "explaintext": 1, "pageids": p["pageid"]})["query"]["pages"]
        texts.update({int(pid): v.get("extract", "") for pid, v in res.items()})
        time.sleep(2)
    for p in pages:
        text = texts.get(p["pageid"], "")
        body = text.split("\n==")[0].strip()          # sin «Fonti», «Note» ni secciones finales
        if len(body.split()) < 40:
            continue
        reading = {"sentences": [{"it": s} for s in body.split("\n") if s.strip()]}
        cov, unseen, total = coverage(model, reading, seen)
        rows.append((cov, len(body.split()), p["title"], unseen[:8]))
    rows.sort(reverse=True)
    covs = [r[0] for r in rows]
    lines = ["# Wikinotizie como lectura para A2: cobertura medida (2026-12-17)", "",
             "Medido con `scripts/medir_wikinotizie.py` (plan de mejoras 4.2). Cobertura = parte de las palabras con contenido que ya vio quien terminó A2 en la app",
             "(mismo criterio que `scripts/cobertura_lecturas.py`). Apta para leer sin diccionario: 95 % o más.", "",
             f"- Noticias medidas: {len(rows)} (las más recientes publicadas).",
             f"- Cobertura mediana: {statistics.median(covs):.1%}; la mejor: {max(covs):.1%}.",
             f"- Con 95 % o más: {sum(c >= 0.95 for c in covs)}. Con 90 % o más: {sum(c >= 0.90 for c in covs)}.", "",
             "Nota: Wikinotizie dejó de publicar en 2026 («Dopo 21 anni insieme, Wikinotizie vi saluta»); su archivo sigue con CC BY 2.5.", "",
             "| Cobertura | Palabras | Noticia | Palabras no vistas (muestra) |", "|---|---|---|---|"]
    lines += [f"| {c:.1%} | {w} | {t} | {', '.join(u)} |" for c, w, t, u in rows]
    out = ROOT / "docs/wikinotizie-cobertura-2026-12-17.md"
    out.write_text("\n".join(lines) + "\n", encoding="utf8")
    print("\n".join(lines[5:8]))


if __name__ == "__main__":
    main()
