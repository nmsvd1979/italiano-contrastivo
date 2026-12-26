/**
 * Un hueco contestado con otra palabra (docs/loop/ronda-23.md): la frase ya está escrita y el español dice qué va, así que casi siempre se sabe si lo
 * escrito cabe. «Questo è un parliamo» recibía «Tu versión es distinta… la app no sabe si lo tuyo también vale»: pasaba con 9 de cada 10 palabras
 * equivocadas. Aquí se dice por qué no va, y solo si es seguro: o es otra clase de palabra, o significa algo que la consigna no dice.
 */
import { FALSE_PAIR } from "./diagnose";
import { adjOf, isInfinitive, isItalian, nounOf, tagsOf, verbForms } from "./lexicon";
import { wordsOf } from "./equivalents";
import { synonymsOf } from "./synonyms";
import { verbIndex } from "./verbForms";
import type { VerbsDoc } from "./verbs";
import { sameSense } from "./wordLesson";

type Known = { gloss?: (w: string) => string | undefined; verbs?: VerbsDoc; tongue?: (w: string) => string | undefined };
const ARTICLE = /^(?:il|lo|la|l'|i|gli|le|un|uno|una|un')$/;
const PREP = /^(?:di|a|ad|da|in|con|su|per|tra|fra|d'|(?:al|del|dal|nel|sul)(?:l[oae]|l')?|(?:a|de|da|ne|su)(?:i|gli)|senza|verso|presso|lungo|durante|dopo|prima|sotto|sopra|dentro|fuori)$/;
const PRONOUN = /^(?:io|tu|lui|lei|noi|voi|loro|mi|ti|si|ci|vi|ne|me|te|sé|lo|la|li|le|gli|che|chi|cui|m'|t'|s'|c'|v'|qual|quale|quali|qualcuno|qualcosa|niente|nulla|nessuno|ognuno|ce|ve|glielo|gliela)$/;
const ADVERB = /^(?:sempre|mai|spesso|già|ancora|domani|ieri|oggi|adesso|ora|subito|presto|tardi|poi|qui|qua|lì|là|bene|male|meglio|peggio|anche|così|insieme|stamattina|stasera|quando|dove|come|perché|quanto|purtroppo|davvero|forse|quasi|appena|\p{L}{3,}mente)$/u;
const AMOUNT = /^(?:(?:molt|tant|tropp|poc|quant|altrettant)[oaie]|poch[ie]|più|meno|tutt[oaie]|qualche|ogni|alcun[ie]|parecch\p{L}+|abbastanza|solo|circa|cert[oaie]|vari[oaie]?|divers[oaie]|altr[oaie]|nessun[a']?)$/u;
const POINTER = /^(?:quest[oaie]|quest'|quell[oaie]|quell'|quel|quei|quegli)$/;
const OWNER = /^(?:mi[oae]|miei|tu[oae]|tuoi|su[oae]|suoi|nostr[oaie]|vostr[oaie]|loro)$/;
const NUMBER = /^(?:zero|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|(?:un|do|tre|quattor|quin|se)dici|dicia(?:ssette|nnove)|diciotto|(?:vent|trent|quarant|cinquant|sessant|settant|ottant|novant)(?:[ai]|\p{L}*(?:uno?|due|tré?|quattro|cinque|sei|sette|otto|nove))|cento|\p{L}*mila|mille|prim[oaie]|second[oaie]|terz[oaie])$/u;
/** «Dammi», «dimmelo», «fallo»: una orden con el pronombre pegado. */
const ORDER = /^(?:da|di|fa|sta|va)(?:mm|cc|ll|tt|gl)\p{L}+$|^\p{L}{2,}[aieo](?:mi|ti|ci|vi|lo|la|li|le|gli|ne)$/u;
/** Adverbios y preposiciones que también son una cosa: «l'ora», «il bene». */
const ALSO_THING = /^(?:ora|bene|male|presto|come|fine|dopo|sera|fuori|davanti|dietro)$/;
const JOINS = /^(?:e|ed|o|ma|però|pure|se|perché|quando|mentre|anche|non|né|che|quindi|allora)$/;
const PERSON = ["yo (io)", "tú (tu)", "él o ella (lui / lei)", "nosotros (noi)", "ustedes / vosotros (voi)", "ellos (loro)"];
/** Irregulares corrientes que el diccionario no trae con su persona. */
const IRREGULAR: Record<string, number> = Object.fromEntries(["ho hai ha abbiamo avete hanno", "sono sei è siamo siete sono", "vado vai va andiamo andate vanno", "faccio fai fa facciamo fate fanno", "sto stai sta stiamo state stanno", "do dai dà diamo date danno", "dico dici dice diciamo dite dicono", "so sai sa sappiamo sapete sanno", "posso puoi può possiamo potete possono", "voglio vuoi vuole vogliamo volete vogliono", "devo devi deve dobbiamo dovete devono"].flatMap((r) => r.split(" ").map((f, i) => [f, i])));

/** Palabras que se cambian una por otra según la frase: entre ellas no se afirma nada (sale de comparar traducciones humanas de Tatoeba). */
const NEAR: readonly (readonly string[])[] = [
  // Sustantivos, adjetivos y adverbios: en cualquier género y número (se compara sin la última vocal).
  ["fidanzata", "ragazza"], ["lavoro", "compito", "mestiere", "impiego"], ["blu", "azzurro", "celeste"], ["abbastanza", "sufficiente"], ["cibo", "piatto", "pasto", "pranzo", "cena"], ["minuto", "attimo", "momento", "secondo", "istante"], ["stazione", "fermata"], ["casa", "appartamento"],
  ["felice", "contento", "soddisfatto", "allegro"], ["caffè", "bar", "locale"], ["giovane", "piccolo"], ["buono", "bello", "gentile", "bravo", "ottimo"], ["cattivo", "brutto"], ["intelligente", "sveglio", "furbo"], ["piano", "progetto", "programma"], ["fuoco", "fornello"],
  ["amore", "tesoro", "caro"], ["calcio", "pallone", "palla"], ["spazio", "posto", "luogo"], ["scuola", "lezione", "classe"], ["mamma", "madre"], ["papà", "padre"], ["telefono", "cellulare"], ["donna", "signora"], ["uomo", "signore"], ["volo", "viaggio"], ["antico", "vecchio", "anziano"],
  ["nave", "barca"], ["accanto", "vicino"], ["come", "quanto"], ["questo", "oggi"], ["già", "mai"], ["ancora", "sempre"], ["rapido", "veloce", "presto"], ["salve", "ciao", "buongiorno", "buonasera"], ["scusi", "scusa", "permesso", "prego"], ["insegnante", "maestro", "professore"], ["bambino", "figlio", "ragazzo", "bimbo"], ["grande", "alto", "vecchio"], ["strada", "via"],
  ["andare", "partire", "uscire", "venire", "recarsi", "arrivare", "tornare"], ["tornare", "ritornare", "rientrare"], ["essere", "stare", "venire", "restare", "rimanere", "trovarsi", "costare", "viaggiare"], ["volere", "desiderare", "amare", "piacere", "adorare"], ["vivere", "abitare", "stare"],
  ["guardare", "vedere", "osservare", "controllare", "visitare", "incontrare"], ["sentire", "ascoltare", "udire", "avere"], ["studiare", "imparare"], ["prendere", "seguire"], ["scrivere", "annotare"], ["conservare", "tenere", "salvare"], ["noleggiare", "affittare"], ["mancare", "servire"], ["avere", "ottenere", "ricevere", "trovare"], ["alzare", "svegliare"], ["sapere", "conoscere", "potere"], ["fare", "preparare", "cucinare", "prendere", "dare"], ["cominciare", "iniziare"], ["finire", "terminare", "smettere"], ["avere", "tenere", "possedere", "portare"],
  ["prendere", "bere", "mangiare", "comprare", "portare"], ["parlare", "dire", "raccontare"], ["chiedere", "domandare"], ["dovere", "bisognare", "avere"], ["capire", "comprendere"], ["pensare", "credere", "ritenere"], ["ricevere", "avere", "prendere"], ["mettere", "porre"], ["mandare", "inviare", "spedire"], ["aspettare", "attendere"], ["chiamare", "telefonare"],
];
const root = (w: string) => (w.length > 3 ? w.replace(/[oaie]$/, "") : w);
const NEAR_ROOTS = NEAR.map((g) => new Set(g.map(root)));
const near = (a: string, b: string): boolean => a === b || NEAR_ROOTS.some((g) => g.has(root(a)) && g.has(root(b)));
/** «Curioso» y «curiosa», «provata» y «provato»: la misma palabra en otra forma. Eso lo explican la concordancia y la conjugación, no esta regla. */
const sameWord = (a: string, b: string): boolean => {
  const [x, y] = [a.replace(/['’]$/, ""), b.replace(/['’]$/, "")], n = Math.min(x.length, y.length);
  let k = 0;
  while (k < n && x[k] === y[k]) k++;
  return k >= Math.max(2, n - (n > 5 ? 3 : 2)) && (n > 3 || k >= n - 1);
};

type Kind = "verbo" | "infinitivo" | "gerundio" | "sustantivo" | "adjetivo" | "artículo" | "preposición" | "pronombre" | "adverbio" | "enlace" | "cantidad" | "demostrativo" | "posesivo" | "número" | "nombre" | "participio";
const NAME: Record<Kind, string> = { verbo: "un verbo conjugado", infinitivo: "un infinitivo", gerundio: "un gerundio", sustantivo: "un sustantivo", adjetivo: "un adjetivo", participio: "un participio", cantidad: "una palabra de cantidad", demostrativo: "un demostrativo (este, ese)", posesivo: "un posesivo", "número": "un número", nombre: "un nombre propio", "artículo": "un artículo", "preposición": "una preposición", pronombre: "un pronombre", adverbio: "un adverbio", enlace: "una palabra de enlace" };
type Word = { kinds: Map<Kind, Set<string>>; hits: { inf: string; es: string; person: number }[] };
const CLOSED: readonly (readonly [RegExp, Kind])[] = [[ARTICLE, "artículo"], [PREP, "preposición"], [PRONOUN, "pronombre"], [ADVERB, "adverbio"], [/^(?:ci|vi|ne)$/, "adverbio"], [/^circa$/, "preposición"], [JOINS, "enlace"], [AMOUNT, "cantidad"], [POINTER, "demostrativo"], [OWNER, "posesivo"], [NUMBER, "número"]];

function look(w: string, verbs?: VerbsDoc, name = false): Word {
  const kinds: Word["kinds"] = new Map(), put = (k: Kind, form = "") => kinds.set(k, (kinds.get(k) ?? new Set()).add(form));
  if (name) { put("nombre"); return { kinds, hits: [] }; }
  const whole = verbs?.verbs.find((v) => v.inf === w), hits = whole ? [{ inf: w, es: whole.es, person: -1 }] : (verbs && verbIndex(verbs).get(w)) ?? [];
  for (const [re, k] of CLOSED) if (re.test(w)) put(k);
  const small = kinds.size > 0 && !ALSO_THING.test(w);
  for (const h of hits) if (h.person >= 0) put("verbo", String(h.person));
  if (w in IRREGULAR) put("verbo", String(IRREGULAR[w]));
  if (w === "sono") put("verbo", "5");
  if (/^(?:del|dello|della|dell'|dei|degli|delle)$/.test(w)) put("artículo");   // «ha dei soldi»
  if (/^sol[oaie]$/.test(w)) put("adjetivo", w === "solo" ? "ms" : w === "sola" ? "fs" : w === "soli" ? "mp" : "fp");
  if (/^c['’](?:è|era|erano)$/.test(w)) put("verbo", /no$/.test(w) ? "5" : "2");
  if (/^(?:s?com|ap|s)?pare$/.test(w)) put("verbo", "2"); else if (isInfinitive(w)) put("infinitivo");
  if (/^(?:ri|com|s)?moss[oaie]$/.test(w)) put("participio");
  if (small) return { kinds, hits };
  for (const t of tagsOf(w)) {
    if (/^[pifcs]\d$/.test(t)) put("verbo", t[1]);
    else if (t === "g") put("gerundio");
    else if (/^[MF]/.test(t)) put("sustantivo", t[1]);
    else if (/^[AP]/.test(t)) put(t[0] === "A" ? "adjetivo" : "participio", t.slice(1));
  }
  if (nounOf(w)) put("sustantivo", nounOf(w)!.n ?? "");
  const adj = adjOf(w);
  if (adj?.kind === "P" && !kinds.has("participio")) put("participio", `${adj.g ?? ""}${adj.n ?? ""}`);
  // «Levati il cappello»: parece un participio y es una orden con «ti»; «previsione» no es un verbo aunque el diccionario no la traiga.
  if (/zione$/.test(w)) { kinds.delete("verbo"); put("sustantivo"); }
  if ((!kinds.size && ORDER.test(w)) || (kinds.has("participio") && /[aei]ti$/.test(w))) put("verbo", "*");
  return { kinds, hits };
}
/** Verbos que se cambian por casi cualquier otro («fare i piatti», «prendere l'ascensore»): por su significado no se tacha nada. */
const LIGHT = /^(?:essere|stare|avere|fare|andare|venire|dare|prendere|mettere|volere|potere|dovere|portare|tenere|vedere|dire|lasciare|trovare|usare|restare|rimanere|diventare)$/;
const LITTLE: Kind[] = ["artículo", "preposición", "pronombre", "enlace", "cantidad", "demostrativo", "posesivo", "número"];
/** Artículos y pronombres que van pegados a la palabra siguiente. */
const SHORT = /^(?:mi|ti|si|ci|vi|ne|lo|la|li|le|gli|l'|i|il|un|uno|una|un'|dei|degli|delle|ciò|se)$/;
/**
 * ¿Pueden ir en el mismo sitio? Se dice que no solo entre clases que nunca se cambian. Un adjetivo y un adverbio sí («corre forte / velocemente»),
 * y las palabras cortas entre ellas también («il / nessun», «per / secondo»).
 */
function fits(a: Word, b: Word): boolean {
  const has = (x: Word, ...ks: Kind[]) => ks.some((k) => x.kinds.has(k)), pair = (x: Kind[], y: Kind[]) => (has(a, ...x) && has(b, ...y)) || (has(a, ...y) && has(b, ...x));
  const [av, bv] = [a.kinds.get("verbo"), b.kinds.get("verbo")];
  if (av && bv && (av.has("*") || bv.has("*") || [...bv].some((f) => av.has(f) || ((f === "1" || f === "2") && (av.has("1") || av.has("2")) /* «conserva» y «tieni» son la misma orden */)))) return true;
  if ((["infinitivo", "gerundio", "sustantivo", "nombre", "adverbio"] as Kind[]).some((k) => has(a, k) && has(b, k))) return true;
  return pair(["adjetivo", "participio"], ["adjetivo", "participio"]) || pair(LITTLE, LITTLE) || pair(["adjetivo"], ["adverbio"]) || pair(["adjetivo", "participio"], ["cantidad", "número", "demostrativo", "posesivo", "artículo"]) || pair(["adverbio"], ["enlace", "cantidad"]) || pair(["sustantivo", "nombre"], ["pronombre", "número", "cantidad", "nombre"]);
}
/** Cómo se llama esa clase, si es una sola: «giapponese» es sustantivo y adjetivo, «perché» pregunta y une. */
function nameOf(x: Word, /** Su significado: «el teléfono» es un sustantivo, aunque «telefono» también sea «llamo». */ gloss?: string, partitive = false): string | undefined {
  const ks = [...x.kinds.keys()];
  if (partitive) return undefined;   // «ha dei soldi»: ahí «dei» no es una preposición
  if (ks.length === 1) return NAME[ks[0]];
  if (x.kinds.has("sustantivo") && /^(?:el|la|los|las)\s/.test(gloss ?? "")) return NAME.sustantivo;
  return ks.every((k) => k === "sustantivo" || k === "adjetivo") ? "un sustantivo o un adjetivo" : ks.every((k) => k === "adjetivo" || k === "participio") ? "un adjetivo o participio" : undefined;
}

const plain = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300\u0301\u0308]/g, "").normalize("NFC");
const clean = (g: string) => g.replace(/\s*\([^()]*\)/g, "").trim();
/** Verbos españoles cuya raíz cambia: «ir» en «vamos», «tener» en «tuve». */
const ES_FORMS: Record<string, RegExp> = {
  ir: /^(?:v(?:oy|as?|amos|ais|an|aya\p{L}*|e)|iba\p{L}*|fu[ei]\p{L}*|ir\p{L}*|yendo|ido)$/u, ser: /^(?:soy|eres|es|somos|sois|son|era\p{L}*|fu[ei]\p{L}*|se(?:r|a)\p{L}*|sido|sera\p{L}*)$/u, estar: /^est\p{L}+$/u, haber: /^(?:h[aeu]\p{L}*|habia\p{L}*)$/u,
  tener: /^(?:t(?:en|ien|uv)\p{L}+)$/u, hacer: /^h(?:ac|ag|ic|iz|ar|ech)\p{L}*$/u, decir: /^d(?:ec|ic|ig|ij|ir)\p{L}*$/u, venir: /^v(?:en|ien|in)\p{L}+$/u, poder: /^p(?:od|ued|ud)\p{L}+$/u, querer: /^qu(?:er|ier|is)\p{L}+$/u, saber: /^(?:se|sab\p{L}+|sup\p{L}+|sep\p{L}+)$/u, dar: /^d(?:oy|as?|amos|an|i\p{L}*|ar\p{L}*|ado|ando|e|en)$/u, ver: /^v(?:e\p{L}*|i\p{L}*)$/u, "oír": /^o(?:i|y)\p{L}*$/u, poner: /^p(?:on|us|uest)\p{L}+$/u, traer: /^tra\p{L}+$/u, gustar: /^gust\p{L}+$/u,
};
/** ¿La consigna dice esto? Por el comienzo de la palabra, admitiendo el cambio de vocal («dormir» en «duerme»). */
function saysIn(gloss: string, es: string): boolean {
  const said = plain(es).match(/\p{L}+/gu) ?? [];
  return clean(gloss).split(/\s*[,;/]\s*|\s+o\s+/).some((sense) => {
    const w = plain(sense).replace(/^(?:el|la|los|las|un|una|lo)\s+/, "").split(/\s+/)[0];
    if (!w) return false;
    const odd = ES_FORMS[sense.trim().split(/\s+/)[0].toLowerCase()] ?? ES_FORMS[w];
    if (odd) return said.some((x) => odd.test(x));
    const stem = w.slice(0, w.length <= 4 ? w.length - 1 : Math.min(5, w.length - 2)).replace(/ie|ue/g, "~").replace(/[eoiu]/g, "~").replace(/~+/g, "(?:ie|ue|[eoiu])");
    return said.some((x) => new RegExp(`^${stem}`, "u").test(x));
  });
}

export type Misfit = { /** Al corregir: dice qué es lo tuyo y qué va. */ why: string; /** Para el segundo intento: solo qué es lo tuyo. */ hint: string };
/** Por qué la palabra escrita no va en el hueco, si se sabe; `undefined` si puede ser otra manera de decirlo. */
export function gapMisfit(answers: readonly string[], value: string, es: string | undefined, { gloss, verbs, tongue }: Known): Misfit | undefined {
  const w = value.trim().toLowerCase(), all = answers.map((a) => a.trim().toLowerCase()), r = all[0];
  if (!es || !r || all.includes(w) || !/^\p{L}{2,}$/u.test(w) || !/^[\p{L}']+$/u.test(r) || (tongue && tongue(w) !== "it" && (tongue(w) === "es" || !isItalian(w)))) return undefined;
  if (all.some((a) => [...synonymsOf(a)].includes(w) || [...synonymsOf(w)].includes(a))) return undefined;
  const mine = look(w, verbs), good = answers.map((a) => a.trim()).filter((a) => /^[\p{L}']+$/u.test(a)).map((a) => look(a.toLowerCase(), verbs, /^\p{Lu}/u.test(a) && !/^\p{Lu}\p{Ll}*(?:mmi|cci|mi|ti|ci|lo|la|li|le)$/u.test(a) && !isItalian(a.toLowerCase()) && !tagsOf(a.toLowerCase()).length && !CLOSED.some(([re]) => re.test(a.toLowerCase())) && !gloss?.(a.toLowerCase())));
  if (all.some((a) => sameWord(a, w) || near(a, w))) return undefined;
  if (/^anch'$/.test(r) || (/\smás\s.+\s(?:es|son)\s/.test(es) && /^(?:fa|fanno|è|sono|uguale)$/.test(w))) return undefined;   // «cinque più tre fa / fanno / è / uguale otto»
  const infs = (x: string, k: Word) => [...k.hits.map((h) => h.inf), ...verbForms(x).map((h) => h.inf), ...(k.kinds.has("infinitivo") ? [x.replace(/r(?:mi|ti|si|ci|vi|lo|la|li|le|gli|ne)$/, "re")] : [])];
  const own = infs(w, mine);
  if (own.length && all.some((a) => infs(a, look(a, verbs)).some((x) => own.some((y) => near(x, y))))) return undefined;
  const asVerb = mine.kinds.has("verbo") && good.some((g) => g.kinds.has("verbo"));
  const meaning = (x: string, k: Word) => {
    const g = gloss?.(x), h = k.hits[0];   // «porta» es la puerta y también «lleva»: vale el sentido que cabe en el hueco
    if (g && !/^\(/.test(g) && !(h && (asVerb || k.kinds.size === 1) && /^(?:el|la|los|las)\s/.test(g))) return { es: clean(g), say: `«${clean(g)}»` };
    return h ? { es: h.es, say: h.person < 0 ? `«${h.es}»` : `de «${h.inf}» (${h.es})` } : undefined;
  };
  const mw = meaning(w, mine), mr = meaning(r, good[0]);
  const is = mw ? `«${w}» es ${mw.say}` : undefined, goes = `«${r}»${mr && !sameSense(mr.es, r) ? `, ${mr.say}` : ""}`;
  if (mw && saysIn(mw.es, es)) return undefined;   // la consigna lo dice: puede ser otra manera de armar la frase
  // «Sono presto per votare», «si alza pronto»: la pista decía «revisa las letras del medio» (docs/loop/ronda-23-profesor.md, I6).
  if (is && mr && (FALSE_PAIR[w] === r || FALSE_PAIR[r] === w)) return { why: `Falso amigo: ${is}. Aquí va ${goes}.`, hint: `Falso amigo: ${is}. No es lo que dice la frase.` };
  // «___ parla greco» con «tavolo»: donde va un artículo o un pronombre corto no cabe una cosa, una cualidad ni un verbo.
  const kind = [...mine.kinds.keys()].some((k) => LITTLE.includes(k) || k === "nombre" || k === "infinitivo" /* «lo sport» / «fare sport» */) ? undefined : nameOf(mine, gloss?.(w));
  if (kind && all.every((a) => SHORT.test(a))) return { why: `Tipo de palabra: aquí va una palabra corta, «${r}». ${is ? `${is}, ${kind}` : `«${w}» es ${kind}`}.`, hint: `${is ?? `«${w}» es ${kind}`}. Aquí va una palabra corta, no ${kind}.` };
  // Otra clase de palabra, o un verbo de otra persona.
  if (mine.kinds.size && good[0].kinds.size && !good.some((g) => fits(mine, g))) {
    const [kw, kr] = [nameOf(mine, gloss?.(w)), nameOf(good[0], gloss?.(r), /^(?:del|dello|della|dell'|dei|degli|delle)$/.test(r))], persons = [...good[0].kinds.get("verbo") ?? []];
    // «Ho un figlio»: «figlio» también es una forma de «figliare», y se explicaba «la forma de yo». Es la cosa si su significado es «el hijo» y la frase lo dice.
    const thing = good[0].kinds.has("sustantivo") && /^(?:el|la|los|las)\s/.test(gloss?.(r) ?? ""), said = thing && saysIn(gloss!(r)!, es);
    if (mine.kinds.has("verbo") && persons.length && thing && !said) return is ? { why: `Significado: ${is}. Aquí va «${r}».`, hint: `${is}: no es lo que dice la frase.` } : undefined;
    if (mine.kinds.has("verbo") && persons.length && !thing) return !is || persons.includes("*") ? undefined : persons.length > 1 ? { why: `Verbo equivocado: aquí va ${goes}. ${is}.`, hint: `${is}: no es lo que dice la frase.` } : { why: `Verbo equivocado: aquí va ${goes}, la forma de ${PERSON[+persons[0]]}. ${is}.`, hint: `${is}, y aquí va la forma de ${PERSON[+persons[0]]}.` };
    if (kw && kr && kw !== kr) return { why: `Tipo de palabra: aquí va ${kr}, ${goes}. ${is ? `${is}, ${kw}` : `«${w}» es ${kw}`}.`, hint: `${is ?? `«${w}» es ${kw}`}. Aquí va ${kr}.` };
    return is && mr && !sameSense(mw!.es, mr.es) ? { why: `Significado: ${is}. Aquí va ${goes}.`, hint: `${is}: no es lo que dice la frase.` } : undefined;
  }
  const little = (x: Word) => LITTLE.some((k) => x.kinds.has(k));
  if (little(mine) && good.some(little)) return undefined;   // «di / per», «che / quale», «mentre / quando»
  // Cabría, pero dice otra cosa: el español trae la palabra de la respuesta y no la tuya.
  if (mw && mr && !sameSense(mw.es, mr.es) && saysIn(mr.es, es) && !own.some((x) => LIGHT.test(x))) return { why: `Significado: ${is}. Aquí va ${goes}.`, hint: `${is}: no es lo que dice la frase.` };
  return undefined;
}

/** Se omiten sin que cambie nada, o con reglas propias: sujetos, artículos, pronombres y preposiciones (sale de comparar traducciones de Tatoeba). */
const OPTIONAL = /^(?:io|tu|lui|lei|noi|voi|loro|essi|egli|ella|che|cosa|tempo|cos'|e|ed|si|ci|ne|c'|mi|ti|vi|gli|li|le|la|lo|l'|un|uno|una|un'|il|i|di|a|ad|da|in|su|per|con|così|tanto|molto|poi|allora|pure|ormai|mica|via|giù|qui|qua|lì|là|alcun[ie]?|qualche|poter|aver|avere|fare|fatto|essere|quest[oaie]|quell[oaie]|quel|quei|(?:de|a|da|ne|su)(?:l|llo|lla|ll'|i|gli|lle))$/;
/** Al final de una frase no pueden quedar: piden algo detrás. */
const NEEDS_MORE = /^(?:il|i|gli|l'|un|uno|un'|un[ao]?|di|a|ad|da|in|con|su|per|tra|fra|(?:de|a|da|ne|su)(?:l|llo|lla|ll'|i|gli|lle)|mio|mia|miei|mie|tuo|tua|tuoi|tue|suo|sua|suoi|sue|nostr[oaie]|vostr[oaie]|quel|quei|quegli|quell'|quest'|dei|bei|bel|ho|hai|ha|abbiamo|hanno|è|sono|sei|siamo|siete|e|ma|più|non|d'|anch'|dov')$/;
export type LeftOut = { word: string; /** Al corregir. */ why: string; /** Para el segundo intento: lo que falta, en español. */ hint: string };
/**
 * «Ha tre.» por «Ha tre figlie»: quien no sabe una palabra la deja fuera, y la app respondía «no reconoce ningún error» sin contarlo como fallo
 * (docs/loop/ronda-23.md, barrido). Se dice solo si todo lo demás está igual y en el mismo orden, y el español trae esa palabra.
 */
export function leftOut(said: string, accepted: readonly string[], es: string | undefined, { gloss, verbs }: Known): LeftOut | undefined {
  const mine = wordsOf(said);
  if (!es || !mine.length) return undefined;
  for (const a of accepted) {
    const good = wordsOf(a);
    if (good.length <= mine.length || good.length > mine.length + 2) continue;
    let i = 0;
    const miss: number[] = [];
    good.forEach((w, k) => { if (mine[i] === w) i++; else miss.push(k); });
    if (i < mine.length) continue;
    const say = (w: string, means?: string): LeftOut => ({ word: w, why: means ? `Falta «${w}»: «${means}» está en la frase en español y no en la tuya.` : `Falta «${w}»: sin esa palabra, la frase queda a medias.`, hint: means ? `Te falta una palabra: revisa cómo dijiste «${means}».` : "A tu frase le falta una palabra: queda a medias." });
    // «Odia sua.», «La gente si è.», «Ho dei bei.»: termina en una palabra que pide otra detrás.
    if (miss.includes(good.length - 1) && !OPTIONAL.test(good.at(-1)!) && NEEDS_MORE.test(mine.at(-1)!) && !(/^(?:è|sono|i|il|la|le)$/.test(mine.at(-2) ?? "") && /^(?:mi|tu|su|nostr|vostr)/.test(mine.at(-1)!))) return say(good.at(-1)!);
    for (const w of miss.map((k) => good[k])) {
      if (OPTIONAL.test(w) || (w === "mentre" && mine.some((x) => /ndo$/.test(x)))) continue;
      // «Chi è che sta suonando?», «non è vero?»: ese «è» se quita y la frase queda entera.
      if (/^(?:è|sono|siamo|era|andare|come)$/.test(w) && mine.some((x) => look(x, verbs).kinds.has("verbo") && x !== w)) continue;
      const done = /[oaie]$/.test(w) ? verbs?.verbs.find((v) => v.participio && v.participio.length === w.length && v.participio.slice(0, -1) === w.slice(0, -1)) : undefined;
      const g = gloss?.(w), h = look(w, verbs).hits[0], means = g && !/^\(/.test(g) && saysIn(clean(g), es) ? clean(g) : h && saysIn(h.es, es) ? h.es : done && saysIn(done.es, es) ? done.es : undefined;
      if (means) return say(w, means);
    }
  }
  return undefined;
}
