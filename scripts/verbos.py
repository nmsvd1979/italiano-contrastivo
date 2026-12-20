"""Tablas de conjugación de los verbos más usados (plan «aprender italiano a fondo», tarea 13).

Las FORMAS no se escriben a mano: salen de Morph-it! (Zanchetta y Baroni, Universidad de Bolonia; CC BY-SA 2.0 y LGPL; licencia leída
en https://docs.sslmit.unibo.it/doku.php?id=resources:morph-it el 2026-12-20). El léxico se descarga una vez en data/raw/morph-it/.
A mano van solo: qué verbos se incluyen, su traducción al español y el auxiliar del passato prossimo (essere/avere), que Morph-it! no trae.
Cuando Morph-it! da dos formas para la misma persona («devo» / «debbo», «parlano» / «parlan») se toma la que más aparece en las
oraciones de la app; si empatan, la más larga (descarta las truncadas).

Salida: web/public/content/verbs.json. Uso: .venv/bin/python scripts/verbos.py
"""
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "web/public/content"
OUT = CONTENT / "verbs.json"
LEXICON = ROOT / "data/raw/morph-it/current_version/morph-it_048.txt"
PERSONS = [("1", "s"), ("2", "s"), ("3", "s"), ("1", "p"), ("2", "p"), ("3", "p")]
TENSES = {"presente": "ind+pres", "imperfetto": "ind+impf", "futuro": "ind+fut", "condizionale": "cond+pres"}
ENDINGS = {"are": ["o", "i", "a", "iamo", "ate", "ano"], "ere": ["o", "i", "e", "iamo", "ete", "ono"], "ire": ["o", "i", "e", "iamo", "ite", "ono"]}

# infinitivo, español, nivel en que se presenta. Elegidos por uso diario y porque aparecen en las unidades de A1 y A2.
VERBS = [
    ("essere", "ser / estar", "A1"), ("avere", "tener / haber", "A1"), ("fare", "hacer", "A1"), ("andare", "ir", "A1"), ("stare", "estar / quedarse", "A1"),
    ("venire", "venir", "A1"), ("potere", "poder", "A1"), ("volere", "querer", "A1"), ("dovere", "deber / tener que", "A1"), ("sapere", "saber", "A1"),
    ("dire", "decir", "A1"), ("dare", "dar", "A1"), ("uscire", "salir", "A1"), ("bere", "beber", "A1"), ("piacere", "gustar", "A1"),
    ("parlare", "hablar", "A1"), ("abitare", "vivir (en un lugar)", "A1"), ("lavorare", "trabajar", "A1"), ("mangiare", "comer", "A1"), ("studiare", "estudiar", "A1"),
    ("comprare", "comprar", "A1"), ("guardare", "mirar", "A1"), ("ascoltare", "escuchar", "A1"), ("giocare", "jugar", "A1"), ("pagare", "pagar", "A1"),
    ("cercare", "buscar", "A1"), ("arrivare", "llegar", "A1"), ("tornare", "volver", "A1"), ("amare", "amar", "A1"), ("aspettare", "esperar", "A1"),
    ("prendere", "tomar / pedir", "A1"), ("leggere", "leer", "A1"), ("scrivere", "escribir", "A1"), ("vedere", "ver", "A1"), ("vivere", "vivir", "A1"),
    ("chiedere", "preguntar / pedir", "A1"), ("mettere", "poner", "A1"), ("conoscere", "conocer", "A1"), ("vendere", "vender", "A1"), ("rispondere", "responder", "A1"),
    ("dormire", "dormir", "A1"), ("partire", "partir / salir de viaje", "A1"), ("sentire", "oír / sentir", "A1"), ("aprire", "abrir", "A1"),
    ("capire", "entender", "A1"), ("finire", "terminar", "A1"), ("preferire", "preferir", "A1"), ("pulire", "limpiar", "A1"),
    ("rimanere", "quedarse", "A2"), ("tenere", "tener / sostener", "A2"), ("scegliere", "elegir", "A2"), ("salire", "subir", "A2"), ("nascere", "nacer", "A2"),
    ("perdere", "perder", "A2"), ("chiudere", "cerrar", "A2"), ("spendere", "gastar", "A2"), ("decidere", "decidir", "A2"), ("succedere", "suceder", "A2"),
    # Ampliación 2026-12-21 (plan A2): los verbos más frecuentes de las frases de la app que aún no tenían tabla.
    ("chiamare", "llamar", "A2"), ("pensare", "pensar", "A2"), ("aiutare", "ayudar", "A2"), ("trovare", "encontrar", "A2"), ("imparare", "aprender", "A2"),
    ("credere", "creer", "A2"), ("correre", "correr", "A2"), ("nuotare", "nadar", "A2"), ("lavare", "lavar", "A2"), ("smettere", "dejar de", "A2"),
    ("cominciare", "empezar", "A2"), ("alzare", "levantar", "A2"), ("suonare", "tocar (un instrumento) / sonar", "A2"), ("riuscire", "lograr", "A2"), ("sembrare", "parecer", "A2"),
    ("cantare", "cantar", "A2"), ("entrare", "entrar", "A2"), ("ballare", "bailar", "A2"), ("fumare", "fumar", "A2"), ("camminare", "caminar", "A2"),
    ("servire", "servir", "A2"), ("mancare", "faltar / extrañar", "A2"), ("iniziare", "iniciar", "A2"), ("restare", "quedarse", "A2"), ("portare", "llevar / traer", "A2"),
    ("cenare", "cenar", "A2"), ("incontrare", "encontrarse con", "A2"), ("preparare", "preparar", "A2"), ("lasciare", "dejar", "A2"), ("cambiare", "cambiar", "A2"),
    ("indossare", "llevar puesto", "A2"), ("pranzare", "almorzar", "A2"), ("insegnare", "enseñar", "A2"), ("funzionare", "funcionar", "A2"), ("togliere", "quitar", "A2"),
    ("diventare", "llegar a ser / volverse", "A2"), ("ricevere", "recibir", "A2"), ("ridere", "reír", "A2"), ("seguire", "seguir", "A2"), ("usare", "usar", "A2"),
    ("guidare", "manejar (un auto)", "A2"), ("sperare", "esperar (desear)", "A2"), ("scendere", "bajar", "A2"), ("cadere", "caer", "A2"), ("continuare", "continuar", "A2"),
    ("svegliare", "despertar", "A2"), ("risolvere", "resolver", "A2"), ("ripetere", "repetir", "A2"), ("cucinare", "cocinar", "A2"), ("firmare", "firmar", "A2"),
    ("attraversare", "cruzar", "A2"), ("provare", "probar / intentar", "A2"), ("piangere", "llorar", "A2"), ("visitare", "visitar", "A2"), ("mostrare", "mostrar", "A2"),
    ("aggiungere", "agregar", "A2"), ("girare", "girar / doblar", "A2"), ("mandare", "enviar", "A2"), ("morire", "morir", "A2"), ("viaggiare", "viajar", "A2"),
    ("controllare", "revisar", "A2"), ("tradurre", "traducir", "A2"), ("vincere", "ganar", "A2"), ("costruire", "construir", "A2"), ("affittare", "arrendar", "A2"),
    ("parcheggiare", "estacionar", "A2"), ("fermare", "detener", "A2"), ("regalare", "regalar", "A2"), ("spegnere", "apagar", "A2"), ("accendere", "encender", "A2"),
    ("accettare", "aceptar", "A2"), ("riposare", "descansar", "A2"), ("spiegare", "explicar", "A2"), ("sorridere", "sonreír", "A2"), ("disturbare", "molestar", "A2"),
    ("dimenticare", "olvidar", "A2"), ("ricordare", "recordar", "A2"), ("costare", "costar", "A2"), ("bastare", "bastar", "A2"), ("noleggiare", "alquilar", "A2"),
    ("prenotare", "reservar", "A2"), ("spedire", "enviar (por correo)", "A2"), ("raccontare", "contar (una historia)", "A2"), ("volare", "volar", "A2"), ("rompere", "romper", "A2"),
    ("offrire", "ofrecer", "A2"), ("accompagnare", "acompañar", "A2"), ("ordinare", "pedir (en un restaurante) / ordenar", "A2"), ("festeggiare", "celebrar", "A2"), ("salutare", "saludar", "A2"),
    ("telefonare", "llamar por teléfono", "A2"), ("ringraziare", "agradecer", "A2"), ("invitare", "invitar", "A2"), ("crescere", "crecer", "A2"), ("ritornare", "volver", "A2"),
    ("dipendere", "depender", "A2"), ("spostare", "mover", "A2"),
]
# Passato prossimo con «essere»: movimiento, cambio de estado y permanencia. El resto de la lista va con «avere». (Regla de gramática, no de Morph-it!.)
ESSERE = {"essere", "stare", "andare", "venire", "uscire", "arrivare", "tornare", "partire", "rimanere", "salire", "nascere", "piacere", "succedere",
          "riuscire", "sembrare", "entrare", "servire", "mancare", "restare", "diventare", "scendere", "cadere", "morire", "costare", "bastare",
          "crescere", "ritornare", "dipendere"}


# Correcciones a mano, donde Morph-it! 0.48 trae un hueco o una etiqueta equivocada (anotadas en docs/dudas-italiano.md):
# - «vedere»: el participio de uso corriente es «visto» (Morph-it! solo da «veduto» como participio y «visto» como otra cosa).
PARTICIPIO = {"vedere": "visto"}
# - Futuro de «io»: en prendere, rispondere, scegliere y spendere Morph-it! etiqueta como 1.ª persona la forma en -à (que es la 3.ª) y no
#   trae la forma en -ò. La 1.ª persona del futuro termina siempre en -ò: se arma desde la 3.ª (prenderà → prenderò).


def load_lexicon() -> dict[str, dict[str, set[str]]]:
    wanted = {v[0] for v in VERBS}
    out: dict[str, dict[str, set[str]]] = {v: {} for v in wanted}
    for line in LEXICON.read_text(encoding="latin1").splitlines():
        bits = line.split("\t")
        if len(bits) == 3 and bits[1] in wanted and bits[2].startswith("VER:"):
            out[bits[1]].setdefault(bits[2][4:], set()).add(bits[0])
    return out


def build(lexicon: dict[str, dict[str, set[str]]], freq: Counter) -> list[dict]:
    def pick(forms: set[str]) -> str:
        # la más usada en las oraciones de la app; si empatan, sin acento interno («dai», no «dài») y la más larga (no la truncada)
        return max(forms, key=lambda f: (freq[f], not re.search(r"[àèéìòù].", f), len(f), f))

    verbs = []
    for inf, es, level in VERBS:
        slots = lexicon[inf]
        tenses = {}
        for name, tag in TENSES.items():
            tenses[name] = [pick(slots[f"{tag}+{p}+{n}"]) for p, n in PERSONS]
        if not tenses["futuro"][0].endswith("ò"):
            tenses["futuro"][0] = tenses["futuro"][2][:-1] + "ò"
        ending = inf[-3:]
        stem = inf[:-3]
        # ajustes de escritura que no son irregularidad: mangi+i → mangi; gioc+i → giochi; pag+iamo → paghiamo
        def join(e: str) -> str:
            if ending == "are" and stem[-1] in "cg" and e[0] in "ie":
                return stem + "h" + e
            return stem[:-1] + e if stem.endswith("i") and e.startswith("i") else stem + e
        regular = [join(e) for e in ENDINGS.get(ending, [])]
        present = tenses["presente"]
        isc = ending == "ire" and present[0].endswith("isco")
        irregular = [i for i, (a, b) in enumerate(zip(present, regular)) if a != b] if not isc else []
        group = "-ire (-isc-)" if isc else ("irregular" if irregular or not regular else f"-{ending}")
        verbs.append({"inf": inf, "es": es, "level": level, "group": group, "aux": "essere" if inf in ESSERE else "avere",
                      "participio": PARTICIPIO.get(inf) or pick(slots["part+past+s+m"]), "tenses": tenses, **({"irregular": irregular} if irregular else {})})
    return verbs


def main() -> None:
    sentences = json.loads((CONTENT / "sentences.json").read_text(encoding="utf8"))
    freq = Counter(w for s in sentences for w in re.findall(r"[^\W\d_]+", s["it"].lower()))
    verbs = build(load_lexicon(), freq)
    doc = {"source": {"name": "Morph-it! (v. 0.48)", "authors": "Eros Zanchetta y Marco Baroni, Universidad de Bolonia", "license": "CC BY-SA 2.0 / LGPL",
                      "url": "https://docs.sslmit.unibo.it/doku.php?id=resources:morph-it",
                      "note_es": "Las formas vienen de Morph-it!. La lista de verbos, las traducciones y el auxiliar (essere/avere) son del proyecto, sin revisar por un hablante nativo."},
           "persons": ["io", "tu", "lui / lei", "noi", "voi", "loro"], "verbs": verbs}
    OUT.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
    print(f"  verbos: {len(verbs)} ({Counter(v['group'] for v in verbs).most_common()}) → {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
