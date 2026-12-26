"""Banco de «¿Pregunta, afirmación u orden?»: frases grabadas por una persona (Tatoeba, licencia libre) en las que el tono hace el trabajo.

En italiano la pregunta de sí o no tiene las mismas palabras que la afirmación («Hai fame?» / «Hai fame.»): solo la entonación las separa.
La voz sintética no sirve para esto (scripts/medir_entonacion.py: Serena sube el tono en 7 de 10 preguntas), así que se usa voz humana y
además se mide cada grabación: entra una pregunta solo si el tono sube al final (≥ 2 semitonos en el último tramo) y una afirmación u orden
solo si no sube (≤ 0,5). Así el ejercicio nunca pide oír una subida que la grabación no tiene.

1. Candidatas: frases de Tatoeba con audio de licencia libre, de 2 a 6 palabras, que la base de autoría estima A1 o A2. Preguntas sin
   palabra interrogativa (dove, come, chi…), afirmaciones que empiezan por verbo o por «è» (se parecen a una pregunta) y órdenes elegidas
   a mano (ORDENES: imperativos, no exclamaciones).
2. Baja las grabaciones que falten (como scripts/voz_humana.py) y mide la pendiente final de F0 (medir_entonacion.f0_track).
3. Escribe content/entonacion.json (con la medición) y web/public/content/intonation.json (lo que usa la app). Después
   scripts/voz_humana.py recomprime los audios a web/public/audio/human/ porque lee intonation.json.
Uso: .venv/bin/python scripts/entonacion.py
"""
import csv
import json
import re
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.request
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
RAW = ROOT / "data" / "raw"
MP3 = RAW / "tatoeba_audio" / "mp3"
OK_LICENSES = {"CC BY 4.0", "CC BY-SA 4.0", "CC0 1.0"}
WH = re.compile(r"^(che|chi|cosa|come|com'|dove|dov'|quando|quand'|perché|quanto|quanti|quanta|quante|quale|quali|qual|di|a|da|con|per|ma|e)\b", re.I)
# Órdenes (imperativo) entre las frases con «!» grabadas; las exclamaciones («Che coincidenza!») no son órdenes.
ORDENES = {"Apri la bocca!", "Aprite la bocca!", "Chiama la polizia!", "Giochiamo a calcio!", "Tieni la porta chiusa!", "Non mi toccare!",
           "Andiamo a casa!", "Cominciamo la festa!", "Fai attenzione!", "Sta' zitto e ascolta!", "Non dire stupidaggini!",
           "Aiuta Tom a studiare!", "Non dimenticarti di noi!"}
PER_TYPE = 20   # máximo por tipo en el banco
SUBE, NO_SUBE = 2.0, 0.5


def f0_track(x: np.ndarray, sr: int, fmin: int = 70, fmax: int = 400, win: float = 0.04, hop: float = 0.01) -> np.ndarray:
    """F0 por autocorrelación, más estricto que medir_entonacion.f0_track (pensado para la voz sintética, sin ruido): un tramo cuenta
    como voz solo si tiene energía de habla (≥ 15 % de la del tramo más fuerte) y un pico de periodicidad claro que no esté en el borde
    del rango; si no, el ruido de fondo del final de una grabación se lee como un tono fijo en fmax."""
    n, h = int(sr * win), int(sr * hop)
    frames = [x[s : s + n] * np.hanning(n) for s in range(0, len(x) - n, h)]
    rms = np.array([np.sqrt((fr**2).mean()) for fr in frames])
    lo, hi = int(sr / fmax), int(sr / fmin)
    out = []
    for fr, e in zip(frames, rms):
        if e < 0.15 * rms.max():
            out.append(np.nan)
            continue
        ac = np.correlate(fr, fr, "full")[n - 1 :]
        k = lo + int(np.argmax(ac[lo:hi]))
        out.append(sr / k if lo < k < hi - 1 and ac[k] > 0.45 * ac[0] else np.nan)
    v = np.array(out)
    ok = ~np.isnan(v)   # mediana de 5 para quitar saltos de octava sueltos
    vals = v[ok]
    if len(vals) >= 5:
        v[ok] = np.array([np.median(vals[max(0, i - 2) : i + 3]) for i in range(len(vals))])
    return v


def f0_slope(mp3: Path) -> float | None:
    with tempfile.TemporaryDirectory() as d:
        wav = Path(d) / "x.wav"
        subprocess.run(["lame", "--quiet", "--decode", str(mp3), str(wav)], check=True)
        with wave.open(str(wav)) as w:
            sr, ch = w.getframerate(), w.getnchannels()
            x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
    if ch > 1:
        x = x.reshape(-1, ch).mean(axis=1)
    v = f0_track(x, sr)
    v = v[~np.isnan(v)]
    if len(v) < 12:
        return None
    last = v[-12:]
    return round(float(12 * np.log2(last[-4:].mean() / last[:4].mean())), 2)


def main() -> None:
    csv.field_size_limit(10**7)
    ita = {}
    with open(RAW / "ita_sentences_detailed.tsv", encoding="utf8") as f:
        for line in f:
            p = line.rstrip("\n").split("\t")
            ita[p[0]] = p[2]
    rec = {}
    with open(RAW / "tatoeba_audio" / "sentences_with_audio.csv", encoding="utf8") as f:
        for r in csv.reader(f, delimiter="\t"):
            if r[0] in ita and len(r) >= 4 and r[3] in OK_LICENSES:
                rec.setdefault(r[0], {"audio": r[1], "user": r[2], "license": r[3]})
    spa = {}
    with open(RAW / "spa_sentences_detailed.tsv", encoding="utf8") as f:
        for line in f:
            p = line.rstrip("\n").split("\t")
            spa[p[0]] = p[2]
    es_of = {}
    with open(RAW / "ita-spa_links.tsv", encoding="utf8") as f:
        for line in f:
            a, b = line.split()[:2]
            if a in rec and b in spa:
                es_of.setdefault(a, spa[b])   # enlace directo italiano-español (no por pivote)
    auth = sqlite3.connect(f"file:{ROOT / 'data/work/authoring.db'}?mode=ro", uri=True)
    level = {}
    for body, in auth.execute("SELECT body FROM sentences WHERE review_status != 'rejected'"):
        d = json.loads(body)
        if d.get("source_id"):
            level[str(d["source_id"])] = d.get("cefr_estimate")

    cands = []
    for sid in sorted(rec, key=int):
        t = ita[sid].strip()
        if not 2 <= len(t.split()) <= 6 or "?" in t[:-1] or "!" in t[:-1]:
            continue
        if t in ORDENES or re.match(r"^non (\w+')?(ti |mi |ci |vi )?\w+(are|ere|ire|arti|erti|irti)\b[^?]*\.$", t, re.I):
            cands.append((sid, t, "orden"))   # «Non giocare qua.»: mandato negativo (non + infinitivo), aunque acabe en punto
        elif level.get(sid) not in ("A1", "A2"):
            continue
        elif t.endswith("?") and not WH.search(t):
            cands.append((sid, t, "pregunta"))
        elif t.endswith(".") and re.match(r"^(è|sei|hai|ha|vuoi|vuole|puoi|può|sai|parli|ti|vi|non)\b", t, re.I):
            cands.append((sid, t, "afirmacion"))

    MP3.mkdir(parents=True, exist_ok=True)
    bank, counts, downloaded = [], {"pregunta": 0, "afirmacion": 0, "orden": 0}, 0
    for sid, t, typ in cands:
        if counts[typ] >= PER_TYPE:
            continue
        r = rec[sid]
        src = MP3 / f"{r['audio']}.mp3"
        if not src.exists():
            req = urllib.request.Request(f"https://tatoeba.org/audio/download/{r['audio']}", headers={"User-Agent": "Mozilla/5.0 (compatible; personal-script)"})
            with urllib.request.urlopen(req, timeout=30) as resp:
                if resp.headers.get("Content-Type", "").split(";")[0] != "audio/mpeg":
                    raise SystemExit(f"{sid}: no es mp3")
                src.write_bytes(resp.read())
            downloaded += 1
            time.sleep(0.3)
        slope = f0_slope(src)
        if slope is None or (typ == "pregunta" and slope < SUBE) or (typ != "pregunta" and slope > NO_SUBE):
            continue
        counts[typ] += 1
        bank.append({"tatoeba": sid, "it": t, "es": es_of.get(sid, ""), "type": typ, "slope_st": slope, "speaker": r["user"], "license": r["license"]})
    (ROOT / "content" / "entonacion.json").write_text(json.dumps(bank, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
    pack = [{k: b[k] for k in ("tatoeba", "it", "es", "type")} for b in bank]
    (ROOT / "web" / "public" / "content" / "intonation.json").write_text(json.dumps(pack, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
    print(f"candidatas: {len(cands)}; bajadas ahora: {downloaded}; banco: {counts}")


if __name__ == "__main__":
    main()
