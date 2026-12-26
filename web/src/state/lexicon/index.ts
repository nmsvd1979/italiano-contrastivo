/**
 * Diccionario italiano dentro de la app (Morph-it!, ver generar.py): si una palabra existe y qué forma es. Con él se puede afirmar «eso no es
 * italiano» o «modulo es masculino» sin preguntarle a la IA. Se prepara la primera vez que hace falta.
 */
import { MORPH } from "./morph";
import { DIGITS, WORDS } from "./words";

let nodes: string[] | undefined;
/** Recorre el autómata letra por letra: cada nodo es «'» si ahí termina una palabra, y luego letra + número del nodo siguiente. */
function inDictionary(w: string): boolean {
  nodes ??= WORDS.split(" ");
  let node = nodes[0];
  for (const c of w) {
    let k = node.indexOf(c);
    if (k < 0) return false;
    let n = 0;
    for (k++; k < node.length && DIGITS.includes(node[k]); k++) n = n * DIGITS.length + DIGITS.indexOf(node[k]);
    node = nodes[n];
  }
  return node[0] === "'";
}
/** El verbo sin el pronombre pegado: «vederla» → «vedere», «leggetelo» → «leggete», «dimmi» → «di'». */
const STUCK = /^(.+?)(?:(?:glie|me|te|se|ce|ve)(?:lo|la|li|le|ne)|mi|ti|si|ci|vi|lo|la|li|le|ne|gli)$/;
/** Siempre con la consonante doble: sin ella pasaban por italiano «vamo» y «face» (docs/loop/ronda-15-profesor.md, I3). */
const SHORT_ORDER = /^(?:di|da|fa|sta|va)(?:mm[ie]|tt[ie]|ll[aoie]|cc[ie]|nne)(?:lo|la|li|le|ne)?$|^(?:di|da|fa|sta|va)(?:gli|glie(?:lo|la|li|le|ne))$/;
export function isItalian(word: string): boolean {
  const w = word.toLowerCase().normalize("NFC").replace(/'$/, "");
  if (w.length < 2 || inDictionary(w) || SHORT_ORDER.test(w) || w === "buonanotte" || w === "cucchiaia" /* existe: es un cucharón (Treccani) */) return true;
  // Oficios en femenino que el diccionario no trae: «programmatrice», «ingegnera», «avvocata» (docs/loop/ronda-14.md, G).
  if ((/trice$/.test(w) && inDictionary(w.replace(/trice$/, "tore"))) || /^(?:ingegner|avvocat|architett|chirurg|ministr|sindac|deputat|notai|psicolog|consiglier|magistrat|assessor)[ae]$/.test(w)) return true;
  const base = STUCK.exec(w)?.[1];
  return !!base && base.length > 2 && ((/[aeio]r$|ur$/.test(base) && (inDictionary(`${base}e`) || inDictionary(`${base}re`))) || (/[aeiou]$/.test(base) && !/[aeiou]re$/.test(base) && inDictionary(base)));
}

/** Etiquetas: M/F + s/p (sustantivo), A + m/f + s/p (adjetivo), P + m/f + s/p (participio), p/i/f/c/s + persona 0-5 (verbo), n (infinitivo), g (gerundio). */
type Entry = { tag: string; ends: [string, string[]][]; stem: string };
let morph: Map<string, Entry[]> | undefined;
const entries = (w: string): Entry[] => {
  if (!morph) {
    morph = new Map();
    for (const line of MORPH.split("\n")) {
      const [sig, stems] = line.split("|"), ends = sig.split(",").map((x): [string, string[]] => { const [end, tags] = x.split(":"); return [end, tags.split("/")]; });
      for (const stem of stems.split(" ")) for (const [end, tags] of ends) {
        const key = stem + end, list = morph.get(key) ?? [];
        for (const tag of tags) list.push({ tag, ends, stem });
        morph.set(key, list);
      }
    }
  }
  return morph.get(w) ?? [];
};
export const tagsOf = (w: string): string[] => entries(w).map((e) => e.tag);
/** La misma palabra en otra forma: inflect("puliti", "Afp") → «pulite». */
export const inflect = (w: string, tag: string): string | undefined => {
  for (const e of entries(w)) if (e.tag[0] === tag[0] || (/[MF]/.test(e.tag[0]) && /[MF]/.test(tag[0]))) { const hit = e.ends.find(([, tags]) => tags.includes(tag)); if (hit) return e.stem + hit[0]; }
  return undefined;
};
/** Otra forma del mismo verbo: conjugate("cenando", "p2") → «cena». */
export const conjugate = (w: string, tag: string): string | undefined => {
  for (const e of entries(w)) if (/^(?:[gn]$|[pifcs]\d)/.test(e.tag)) { const hit = e.ends.filter(([end, tags]) => tags.includes(tag) && (tag !== "n" || /re$/.test(e.stem + end))).sort((a, b) => b[0].length - a[0].length)[0]; if (hit) return e.stem + hit[0]; }   // «dormono», no «dormon»
  return undefined;
};
const OWN_GERUND: Record<string, string> = { dicendo: "dire", facendo: "fare", bevendo: "bere" };
/** «cenendo» → «cenando», «tossando» → «tossendo»: el gerundio con la vocal del otro grupo de verbos. Nada si lo escrito existe o si el arreglo no. */
export function gerundFix(w: string): { good: string; inf: string } | undefined {
  if (isItalian(w)) return undefined;
  // «Scriviendo», «apriendo»: la «i» del gerundio español.
  const ie = /^(\p{L}{2,}?)iendo$/u.exec(w), plain = ie && [`${ie[1]}endo`, `${ie[1].replace(/([^g])g$/, "$1gg")}endo`].find((x) => isItalian(x));
  if (plain) { const inf = OWN_GERUND[plain] ?? conjugate(plain, "n") ?? ["ere", "ire"].map((e) => plain.slice(0, -4) + e).find((x) => inDictionary(x)); if (inf) return { good: plain, inf }; }
  const m = /^(\p{L}{2,}?)([ae])ndo$/u.exec(w);
  if (!m) return undefined;
  const good = `${m[1]}${m[2] === "a" ? "e" : "a"}ndo`;
  if (!isItalian(good)) return undefined;
  const inf = OWN_GERUND[good] ?? conjugate(good, "n") ?? (m[2] === "e" ? [`${m[1]}are`] : [`${m[1]}ere`, `${m[1]}ire`]).find((x) => inDictionary(x));
  return inf ? { good, inf } : undefined;
}
export const GERUND_WHY = (inf: string, good: string): string => (/^(?:dire|fare|bere)$/.test(inf) ? `«${inf[0].toUpperCase() + inf.slice(1)}» hace «${good}».` : `«${inf[0].toUpperCase() + inf.slice(1)}» termina en «-${inf.slice(-3)}», y esos verbos hacen «-${good.slice(-4)}».`);
/** El infinitivo del verbo de esta forma, con su persona y tiempo. */
export const verbForms = (w: string): { inf: string; tense: string; person: number }[] =>
  entries(w).flatMap((e) => { const inf = /^[pifcs]\d$/.test(e.tag) ? e.ends.find(([end, tags]) => tags.includes("n") && /re$/.test(e.stem + end)) : undefined; return inf ? [{ inf: e.stem + inf[0], tense: e.tag[0], person: +e.tag[1] }] : []; });

export type Gender = "m" | "f";
export type Num = "s" | "p";
/** Personas que valen para él y para ella y que el diccionario trae solo en masculino: «la prof» está bien (docs/loop/ronda-15-profesor.md, G1). */
const EITHER_SEX = /^(?:prof|autista|dentista|tassista|ciclista|camionista|pilota|vigile|chef|designer)$/;
/** Género y número de un sustantivo, si son seguros: «fine» o «capitale» tienen dos géneros y no se dice nada. `n` falta si no cambia («città»). */
export function nounOf(w: string): { g: Gender; n?: Num } | undefined {
  if (/iere$/.test(w) && w.length > 5) return undefined;   // «cassiere» es el cajero y las cajeras
  if (EITHER_SEX.test(w)) return undefined;
  const t = tagsOf(w).filter((x) => /^[MF]/.test(x)), g = new Set(t.map((x) => x[0])), n = new Set(t.map((x) => x[1]));
  return g.size === 1 ? { g: [...g][0].toLowerCase() as Gender, n: n.size === 1 ? ([...n][0] as Num) : undefined } : undefined;
}
/** Participios que la tabla no trae: los de verbos irregulares, por su raíz, y los regulares si existe el infinitivo («uscito» ← «uscire»). */
const PARTICIPLE = /^(?:fatt|dett|lett|scritt|vist|mess|pres|chius|apert|mort|nat|rimast|rispost|chiest|success|pers|cors|decis|divis|sces|spes|offert|scopert|rott|vint|pint|dipint|spint|tolt|scelt|accolt|sces|promess|permess|perdut|volut|dovut|potut|stat|sedut|tenut|bevut|vissut|conclus|distrutt|tradott|condott|iscritt|descritt|appres|sorpres|compres|incins|fritt|cott|accort|spars|rimess|smess|ammess|commess|soffert|espress|pers)[oaie]$/;
const participle = (w: string): boolean => {
  if (PARTICIPLE.test(w)) return true;
  const m = /^(.{2,})([aiu])t[oaie]$/.exec(w);
  return !!m && inDictionary(`${m[1]}${m[2]}to`) && (m[2] === "a" ? inDictionary(`${m[1]}are`) : m[2] === "i" ? inDictionary(`${m[1]}ire`) : inDictionary(`${m[1]}ere`) || inDictionary(`${m[1].replace(/i$/, "")}ere`) || inDictionary(`${m[1]}ire`));
};
/** Género y número de un adjetivo o participio («facile» no dice el género). Nada si no lo es. */
export function adjOf(w: string): { g?: Gender; n?: Num; kind: "A" | "P" } | undefined {
  const t = tagsOf(w).filter((x) => /^[AP]/.test(x));
  if (!t.length) return participle(w) ? { g: /[oi]$/.test(w) ? "m" : "f", n: /[oa]$/.test(w) ? "s" : "p", kind: "P" } : undefined;
  const g = new Set(t.map((x) => x[1])), n = new Set(t.map((x) => x[2]));
  return { g: g.size === 1 ? ([...g][0] as Gender) : undefined, n: n.size === 1 ? ([...n][0] as Num) : undefined, kind: t.some((x) => x[0] === "A") ? "A" : "P" };
}
export const isVerbForm = (w: string): boolean => tagsOf(w).some((x) => /^[pifcs]\d$/.test(x));
/** ¿Es un infinitivo, solo o con el pronombre pegado? «Mare» y «cellulare» terminan igual y no lo son. */
/** Presentes irregulares: el diccionario los conoce como palabras, pero sin su persona. */
const IRREGULAR = /^(?:è|ho|hai|ha|abbiamo|avete|hanno|sto|stai|sta|stiamo|state|stanno|faccio|fai|fa|facciamo|fate|fanno|voglio|vuoi|vuole|vogliamo|volete|vogliono|posso|puoi|può|possiamo|potete|possono|devo|devi|deve|dobbiamo|dovete|devono|so|sai|sa|sappiamo|sapete|sanno|dico|dici|dice|diciamo|dite|dicono|do|dai|dà|diamo|bevo|bevi|beve|beviamo|bevete|bevono|vado|vai|va|andiamo|andate|vanno|vengo|vieni|viene|veniamo|venite|vengono|tengo|tieni|tiene|teniamo|tenete|tengono|esco|esci|esce|usciamo|uscite|escono|scelgo|scegli|sceglie|scelgono|traduco|traduci|traduce|traducono|rimango|rimani|rimane|rimangono|avevo|avevi|aveva|avevano|facevo|facevi|faceva|facevano)$/;
/** «Io» de verbos corrientes que no son también una cosa. El diccionario no sabe que «controllo», «disegno» o «guadagno» lo son: lista cerrada. */
const ONLY_IO = /^(?:vedo|conosco|prendo|compro|mangio|leggo|guardo|scrivo|trovo|chiamo|metto|sento|chiedo|perdo|aiuto|ascolto|apro|chiudo|vendo|preparo|pulisco|finisco|capisco|preferisco|pago|cucino|ricordo|dimentico|aspetti|mangi|guardi|prendi|vedi|compri|leggi|conosci|scrivi|trovi|vede|prende|conosce|compra|mangia|guarda|legge|scrive|trova|vedono|prendono|comprano|mangiano|guardano|leggono|conoscono|capiscono|scrivono|trovano)$/;
/** ¿Solo puede ser un verbo conjugado? «Studio», «aspetto» y «uso» también son cosas: no. */
export const onlyVerb = (w: string): boolean => (IRREGULAR.test(w) || ONLY_IO.test(w) || (isVerbForm(w) && /(?:iamo|isco|isci|isce|iscono)$/.test(w) && !/^(?:richiamo|chiamo)$/.test(w))) && !nounOf(w) && !adjOf(w);
export function isInfinitive(w: string): boolean {
  if (tagsOf(w).includes("n") || /^(?:ri)?(?:essere|avere|fare|dire|stare|dare|andare|bere|sapere|potere|dovere|volere|venire|tenere|piacere|uscire)$/.test(w)) return true;
  if (/^[MFA]/.test(tagsOf(w)[0] ?? "")) return false;
  const base = STUCK.exec(w)?.[1];
  return (/(?:[aei]re|rre)$/.test(w) && w.length > 4 && inDictionary(w)) || (!!base && /[aeiou]r$/.test(base) && base.length > 2 && !tagsOf(w).length && (inDictionary(`${base}e`) || inDictionary(`${base}re`)));
}
