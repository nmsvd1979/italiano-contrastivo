"""Mide cuántas frases A1/A2 publicadas tienen una palabra poco frecuente (wordfreq, Zipf) que no está en el vocabulario enseñado.
Uso: PYTHONPATH=. .venv/bin/python scripts/rareza_vocabulario.py   (escribe la lista en /tmp/rareza.json)"""
import json, yaml
from collections import Counter, defaultdict
from wordfreq import zipf_frequency
from pipeline.nlp import get_nlp
nlp=get_nlp()
s=json.load(open("web/public/content/sentences.json"))
# vocabulario enseñado (A1, A2) para no castigar palabras del tema
taught=set()
for f in ("vocab_a1","vocab_a2"):
    y=yaml.safe_load(open(f"pipeline/vocab/{f}.yaml"))
    for lst in y["topics"].values():
        for e in lst: taught.add(e.split("|")[0].lower())
res=defaultdict(list)
for x,doc in zip(s, nlp.pipe([x["it"] for x in s], batch_size=256)):
    if x["cefr_estimate"] not in ("A1","A2"): continue
    lem=[(t.lemma_.lower(),t.lower_) for t in doc if t.pos_ in ("NOUN","VERB","ADJ","ADV") and t.is_alpha]
    lem=[(l,f) for l,f in lem if f not in taught and l not in taught]
    if not lem: continue
    z=min((max(zipf_frequency(l,"it"),zipf_frequency(f,"it")),f) for l,f in lem)
    res[x["cefr_estimate"]].append((z[0],z[1],x["it"],x["id"]))
for lv in ("A1","A2"):
    r=res[lv]; n=len(r)
    for th in (3.0,3.5,4.0):
        k=sum(1 for z,*_ in r if z<th)
        print(lv,f"palabra más rara zipf<{th}: {k} de {n} ({100*k/n:.1f} %)")
    print("  ejemplos <3.0:", [ (round(z,2),w,it) for z,w,it,_ in sorted(r)[:12]])
json.dump({k:sorted(v) for k,v in res.items()},open("/tmp/rareza.json","w"),ensure_ascii=False)
