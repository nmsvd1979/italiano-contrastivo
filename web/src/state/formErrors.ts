import { DETS } from "./typicalErrors";
import { adjOf, conjugate, inflect, isInfinitive, nounOf, verbForms, type Gender, type Num } from "./lexicon";
import { NEEDS } from "./ownVerbRules";

/**
 * La frase es la guardada salvo una o dos palabras, y la distinta es OTRA FORMA de la misma palabra: infinitivo por persona, género, número, «stare» por
 * «essere», «tengo trovato». Con el diccionario se puede nombrar el error aunque nadie lo haya previsto; antes la app decía «puede ser otra forma
 * correcta o un error que no reconozco» en una de cada cuatro (barrido de gramática de la ronda 12, docs/loop/ronda-12.md). Si la palabra escrita sale
 * en alguna respuesta aceptada, no se afirma nada.
 */
export type FormError = { text: string; of: string[] };
const words = (t: string) => t.toLowerCase().normalize("NFC").replace(/[’`´]/g, "'").match(/\p{L}+'?/gu) ?? [];
const PEOPLE = ["io", "tu", "lui, lei", "noi", "voi", "loro"];
const table = (rows: string[][]) => new Map(rows.flatMap((r, p) => r.map((w) => [w, p] as const)));
const HAVE = table([["ho", "avevo", "avrò"], ["hai", "avevi", "avrai"], ["ha", "aveva", "avrà"], ["abbiamo", "avevamo", "avremo"], ["avete", "avevate", "avrete"], ["hanno", "avevano", "avranno"]]);
const BE = table([["sono", "ero", "sarò"], ["sei", "eri", "sarai"], ["è", "era", "sarà"], ["siamo", "eravamo", "saremo"], ["siete", "eravate", "sarete"], ["erano", "saranno"]]);
const STAY = new Set("sto stai sta stiamo state stanno stavo stavi stava stavamo stavate stavano starò starai starà staremo starete staranno".split(" "));
const HOLD = new Set("tengo tieni tiene teniamo tenete tengono tenevo tenevi teneva tenevamo tenevate tenevano".split(" "));
const PARTICIPLE = /(?:[aiu]t|tt|s|st|rt|lt|nt)[oaie]$/, isPart = (w = "") => PARTICIPLE.test(w) && (adjOf(w)?.kind === "P" || !!adjOf(w));
/** Llevan los dos auxiliares según el sentido: ahí no se afirma nada. */
export const BOTH_AUX = /^(?:cambiat|finit|cominciat|iniziat|passat|cors|salit|sces|saltat|vissut|piovut|nevicat|aumentat|continuat|guarit|volat|migliorat|terminat|suonat|dovut|potut|volut)[oaie]$/;
/** «Far colazione», «aver detto»: estos sí se cortan. */
const SHORTENED = /^(?:far|aver|voler|poter|dover|saper|andar|star|dar|dir|esser|venir|lasciar)$/;
const PLACE = /^(?:in|a|ad|al|allo|alla|ai|agli|alle|all'|nel|nello|nella|nei|nelle|nell'|sul|sulla|sui|sulle|sull'|su|dal|dalla|da|dall'|qui|qua|lì|là|accanto|vicino|lontano|davanti|dietro|sopra|sotto|dentro|fuori|di|bene|male|meglio|peggio|per|zitt[oaie]|ferm[oaie]|attent[oaie]|tranquill[oaie]|calm[oaie]|insieme|con|senza|sempre|ancora|tutt[oaie]|nascost[oaie]|sedut[oaie]|sdraiat[oaie]|appes[oaie])$/;
/** Combinaciones hechas: la preposición no se elige. */
const FIXED_WITH: Record<string, string> = {
  a: "scuola letto teatro destra sinistra piedi dieta tavola pranzo cena colazione nord sud est ovest mezzogiorno mezzanotte volte memoria mano sufficienza causa",
  in: "ritardo anticipo centro città ufficio montagna campagna banca piscina palestra vacanza macchina treno aereo autobus moto bicicletta bici metropolitana taxi fondo imbarazzo orario italiano inglese francese spagnolo tedesco portoghese russo cinese giapponese classe biblioteca basso alto grado",
  di: "notte solito nuovo fretta fianco sicuro",
};
const MODAL = /^(?:(?:dev|dobb|dovut|dovre|dovev|dovr|poss|puo|può|pote|potre|potev|potr|sa(?:i|nno|ppiamo|pete)?$|so$)\p{L}*)$/u;
const kindOf = (g?: Gender, n?: Num) => [g === "f" ? "femenino" : g === "m" ? "masculino" : "", n === "p" ? "plural" : n === "s" ? "singular" : ""].filter(Boolean).join(" ");

export function formErrors(said: string, ref: string, accepted: readonly string[]): FormError[] {
  const a = words(said), b = words(ref);
  // «Ha parlato il presidente» por «ha parlato con il presidente». Las demás no: «vive (da) solo» y «parla (in) inglese» valen sin ella.
  if (a.length + 1 === b.length && a.length > 1) {
    const i = b.findIndex((x, k) => x !== a[k]), rest = b.slice(i + 1);
    return i > 0 && b[i] === "con" && rest.length > 0 && rest.join(" ") === a.slice(i).join(" ") ? [{ text: `Falta la preposición «${b[i]}»: «${b.slice(i - (b[i - 2] === "d'" ? 2 : 1), i + 2).join(" ").replace(/' /g, "'")}».`, of: [] }] : [];
  }
  if (a.length !== b.length || a.length < 2) return [];
  const at = a.flatMap((w, i) => (w !== b[i] ? [i] : []));
  if (!at.length || at.length > 2 || (at.length === 2 && at[1] - at[0] < 2)) return [];   // «alcuni amici» por «qualche amico» es otra manera de decirlo
  const stops = new Set<number>();   // tras qué palabra hay una coma: «il secchio, rapida!» no concuerda con «secchio»
  { let k = -1; for (const m of ref.normalize("NFC").replace(/[’`´]/g, "'").matchAll(/\p{L}+'?|[,;:.!?]/gu)) if (/\p{L}/u.test(m[0])) k++; else stops.add(k); }
  const known = accepted.map(words), other = (i: number) => known.some((x) => x.some((y, k) => y === a[i] && ((x[k - 1] ?? "") === (a[i - 1] ?? "") || (x[k + 1] ?? "") === (a[i + 1] ?? ""))));
  const found = at.flatMap((i) => { const text = other(i) ? undefined : one(a, b, i, stops); return text ? [{ text, of: [a[i]] }] : []; });
  return found.length === at.length ? found : [];   // si una de las dos no se explica, puede ser otra manera de decirlo («ha più pazienza» por «è più paziente»)
}

/** «Per due settimane siamo stati»: un sustantivo con preposición no es el sujeto. */
const afterPrep = (b: string[], k: number): boolean => { for (let j = k - 1; j >= 0; j--) { if (/^(?:a|ad|di|da|in|con|su|per|tra|fra|dopo|prima|durante|senza)$/.test(b[j]) || DETS.get(b[j])?.prep) return true; if (!DETS.has(b[j]) && !adjOf(b[j]) && !/^(?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|mi[oae]|miei|tu[oae]|tuoi|su[oae]|suoi)$/.test(b[j])) return false; } return false; };
function one(a: string[], b: string[], i: number, stops: ReadonlySet<number>): string | undefined {
  const w = a[i], r = b[i], p = b[i - 1], n = b[i + 1], same = (k: number) => a[k] === b[k];
  const vr = verbForms(r), vw = verbForms(w), solid = !nounOf(r) && !adjOf(r);
  // «Non i piace», «tu il capisci»: un artículo donde va el pronombre.
  if (/^(?:il|i)$/.test(w) && /^(?:lo|la|li|le|gli|l')$/.test(r) && n && !nounOf(n) && !adjOf(n) && (verbForms(n).length || /^(?:ho|hai|ha|abbiamo|avete|hanno)$/.test(n))) return `Pronombre: «${w}» es un artículo. Delante del verbo va el pronombre «${r}».`;
  if (n && BOTH_AUX.test(n) && (BE.has(r) || HAVE.has(r)) && (BE.has(w) || HAVE.has(w))) return undefined;
  if (BE.has(r) && STAY.has(w)) {
    if (p === "ci" || p === "c'") return `Verbo equivocado: «hay» es «c'è» o «ci sono», con «essere».`;
    return n && !PLACE.test(n) && !/^(?:simpatic|antipatic)[oaie]$|^(?:simpatici|antipatici|simpatiche|antipatiche)$/.test(n) && !/^dove?'?$/.test(p ?? "") ? `Verbo equivocado: «ser» y «estar» son casi siempre «essere»: «${r}», no «${w}».` : undefined;
  }
  if (HAVE.has(r) && HOLD.has(w)) return b.some((x) => /^(?:mano|mani|braccio|braccia)$/.test(x)) ? undefined : isPart(n) || (/^(?:già|ancora|mai|sempre|appena|solo)$/.test(n ?? "") && isPart(b[i + 2])) ? `Auxiliar: el pasado se hace con «avere»: «${r} ${n}», no «${w} ${n}».` : `Verbo equivocado: «tener» casi siempre es «avere»: «${r}», no «${w}». «Tenere» es sujetar o guardar algo.`;
  if (HAVE.has(r) && BE.has(w)) return isPart(n) ? `Auxiliar: este verbo hace el pasado con «avere»: «${r} ${n}», no «${w} ${n}».` : `Verbo equivocado: «tener» es «avere»: «${r}», no «${w}», que es de «essere» (ser).`;
  // «Hai mai stato»: el participio va detrás del adverbio (barrido de la ronda 19).
  if (BE.has(r) && HAVE.has(w) && /^(?:già|ancora|mai|sempre|appena|più)$/.test(n ?? "") && /^(?:stat|andat|venut|arrivat|partit|uscit|tornat|rimast|nat)[oaie]$/.test(b[i + 2] ?? "")) return `Auxiliar: este pasado se hace con «essere», no con «avere»: «${r} ${n} ${b[i + 2]}», no «${w} ${n} ${b[i + 2]}».`;
  if (BE.has(r) && HAVE.has(w)) return n && isPart(n) && adjOf(n)?.kind !== "A" ? `Auxiliar: aquí va «essere»: «${r} ${n}», no «${w} ${n}».` : `Verbo equivocado: «ser» y «estar» son «essere»: «${r}», no «${w}», que es de «avere» (tener).`;
  if (/[ae]ndo$/.test(r) && p && STAY.has(p) && !/[ae]ndo$/.test(w.replace(/^comprendo$|^prendo$|^vendo$|^rendo$/, "")) && verbForms(w).length) return `Forma del verbo: detrás de «${p}» va el gerundio: «${p} ${r}», no «${p} ${w}».`;
  if (`${w}e` === r && isInfinitive(r)) return SHORTENED.test(w) ? undefined : `Forma del verbo: el infinitivo termina en «-e»: «${r}», no «${w}».`;
  // Infinitivo donde va una persona, y al revés.
  if (solid && vr.length && isInfinitive(w) && (vr.some((v) => v.inf === w) || conjugate(r, "n") === w)) {
    const v = vr.find((x) => x.inf === w) ?? vr[0];
    if (i === 0 && [1, 2, 4].includes(v.person) && v.tense === "p") return undefined;   // «Guardare le note»: una instrucción escrita también puede ir en infinitivo
    return `Forma del verbo: «${w}» es el infinitivo; aquí va «${r}», la forma de «${PEOPLE[v.person]}».`;
  }
  if (isInfinitive(r) && !isInfinitive(w) && (vw.some((v) => v.inf === r) || conjugate(w, "n") === r) && p && p !== "non") {
    const prep = /^(?:di|a|ad|da|per|senza|prima|invece)$/.test(p), modal = MODAL.test(p);
    return (!nounOf(w) || modal || (prep && !/^(?:pranzo|cena|colazione|passeggio|pesca|caccia|spasso)$/.test(w)) || (/^(?:vogl|vuo|vol|vorr)/.test(p) && DETS.has(n ?? ""))) && same(i - 1) ? `Forma del verbo: detrás de «${p}» va el infinitivo: «${r}», no «${w}».` : undefined;
  }
  // La misma persona no: «Non i conoscete» por «conosce». Solo si cambia de uno a varios, que el español sí dice.
  const person = vr.flatMap((x) => vw.filter((y) => y.inf === x.inf && y.tense === x.tense && y.person > 2 !== x.person > 2).map((y) => [x, y] as const))[0];
  if (person && solid && !vw.some((y) => vr.some((x) => x.inf === y.inf && x.person === y.person)) && !nounOf(w)) return `Conjugación: «${w}» es la forma de «${PEOPLE[person[1].person]}»; aquí va la de «${PEOPLE[person[0].person]}»: «${r}».`;
  // Preposiciones que no se eligen.
  if (/^(?:a|ad|in|di|da)$/.test(w) && /^(?:a|ad|in|di|da)$/.test(r) && w[0] + (w === "da" || w === "di" || w === "in" ? w[1] : "") !== r[0] + (r === "da" || r === "di" || r === "in" ? r[1] : "") && n && same(i + 1)) {
    const base = r === "ad" ? "a" : r;
    if (FIXED_WITH[base]?.split(" ").includes(n) && !(w === "in" && n === "fretta") && !(w === "di" && p && nounOf(p))) return `Preposición: se dice «${r} ${n}», siempre con «${r}».`;
    if ((n === "che" && /^(?:ora|mese|anno|piano)$/.test(b[i + 2] ?? "")) || (p === "fino" && base === "a")) return `Preposición: se dice «${p === "fino" ? "fino a" : `${r} che ${b[i + 2]}`}».`;
    if (n === "quando" && r === "da") return "Preposición: «desde que» es «da quando».";
    const gov = p && same(i - 1) ? [verbForms(p).map((v) => v.inf), /^(?:riesc|riusc)/.test(p) ? ["riuscire"] : [], /^(?:andando|venendo|vado|vai|va|vanno)$/.test(p) ? ["andare"] : []].flat().find((x) => Object.hasOwn(NEEDS, x) && NEEDS[x] === base) : undefined;
    if (gov && isInfinitive(n)) return `Preposición: «${gov}» pide «${base}» delante de otro verbo: «${p} ${r} ${n}».`;
    if (r === "da" && /^(?:noi|voi|me|te|lui|lei|loro)$/.test(n) && p && /^(?:ven|vien|verr|and|vad|va$)/.test(p)) return `Preposición: «a mi casa», «a casa de alguien» se dice con «da»: «${p} da ${n}».`;
    if (r === "da" && p && /^(?:ven(?:ut|g|i)|vien|arriv|verr|torn)/.test(p) && w === "di") return `Preposición: de dónde se viene va con «da»: «${p} da».`;
    if (n === "casa" && base === "a" && b.slice(0, i).some((x) => /^(?:and|vad|vai$|va$|vann|torn|ven|vien|verr)/.test(x))) return "Preposición: ir, venir o volver a casa es «a casa». «In casa» es dentro de ella.";
  }
  const stem = (x: string) => x.replace(/h?i?[aeio]$/, "");
  if (stem(w) !== stem(r) || w.length < 3) return undefined;
  if (r === "cosa" && w === "cose") return "Expresión: para preguntar se dice «cosa», siempre en singular.";
  if (r === "quanto" && n && !nounOf(n)) return "Concordancia: «quanto» delante de un verbo no cambia.";
  if (p && /^(?:a|in|di|per)$/.test(p) && /^(?:destra|sinistra|basso|alto|sotto|sopra|favore|esempio|fianco|centro|montagna|disaccordo|casa|scuola|piedi)$/.test(r)) return `Expresión: se dice «${p} ${r}»; esa forma no cambia.`;
  const det = p && same(i - 1) ? DETS.get(p) : undefined, nr = nounOf(r), nw = nounOf(w), ar = adjOf(r), aw = adjOf(w);
  if (det?.g && det.n && !ar && (nr ? nr.g === det.g && (!nr.n || nr.n === det.n) : false) && nw && (nw.g !== det.g || (nw.n && nw.n !== det.n))) return `Concordancia: «${p}» es ${kindOf(det.g, det.n)} y «${w}» es ${kindOf(nw.g, nw.n)}. Va «${p} ${r}».`;
  if (nr?.n === "p" && !nw && !ar) { const single = inflect(r, `${nr.g.toUpperCase()}s`); if (single && single !== w) return `Número: el plural de «${single}» es «${r}», no «${w}».`; }
  // El participio con «avere» no concuerda con quien lo hace.
  if (/[tsn]o$/.test(r) && isPart(r) && p && HAVE.has(p) && !/^(?:l'|lo|la|li|le|ne|mi|ti|ci|vi|che)$/.test(b[i - 2] ?? "")) return `Participio: con «avere» no cambia: «${p} ${r}», no «${p} ${w}».`;
  if (/^(?:vicin|lontan)/.test(r)) return undefined;   // «è vicino al mare» no concuerda, o sí
  if (ar && (aw || adjOf(inflect(w, "Ams") ?? "")) && (aw?.g !== ar.g || aw?.n !== ar.n)) {
    const mine: { g?: Gender; n?: Num } = aw ?? {}, fits = (x?: { g?: Gender; n?: Num }) => !!x?.g && !!x.n && (!ar.g || x.g === ar.g) && (!ar.n || x.n === ar.n) && ((!!mine.g && mine.g !== x.g) || (!!mine.n && mine.n !== x.n));
    if (n && isInfinitive(n) && ar.g === "m" && ar.kind === "A" && b.slice(Math.max(0, i - 3), i).some((x) => /^(?:è|era|sarà|sembra)$/.test(x))) return `Concordancia: delante de un verbo va en masculino singular: «${r} ${n}», no «${w} ${n}».`;
    if (b.slice(0, i).some((x, k) => /^(?:qualcosa|niente|nulla)$/.test(x) && b[k - 1] !== "per") && ar.g === "m" && ar.n === "s") return `Concordancia: con «qualcosa», «niente» y «nulla» el adjetivo va en masculino singular: «${r}», no «${w}».`;
    const near = [i + 1, i - 1, i - 2, i - 3, i - 4].filter((k) => k >= 0 && k < b.length && same(k) && (k > i ? ar.kind === "A" && !stops.has(i) && !BE.has(p ?? "") && p !== "sono" : !b.slice(k, i).some((_x, j) => stops.has(k + j)) && (i - k === 1 || !afterPrep(b, k)))).find((k) => { const x = nounOf(b[k]); return !!x?.n && (!verbForms(b[k]).length || DETS.has(b[k - 1] ?? "")) && !BE.has(b[k]) && !/^(?:essere|stia)$/.test(b[k]) && (Math.abs(k - i) === 1 || b.slice(k + 1, i).some((y) => (x.n === "s" ? /^(?:è|era|sarà|sembra)$/ : /^(?:sono|erano|saranno|sembrano)$/).test(y))) && (Math.abs(k - i) === 1 || b.slice(Math.min(k, i) + 1, Math.max(k, i)).every((y) => BE.has(y) || y === "sono" || /^(?:non|molto|più|così|troppo|sempre|già|stat[oaie]|meno|tanto|davvero|e|sembra|completamente)$/.test(y) || !!adjOf(y))); });
    const head = near === undefined ? undefined : nounOf(b[near]);
    if (head && fits(head)) return `Concordancia: «${b[near!]}» es ${kindOf(head.g, head.n)}: «${r}», no «${w}».`;
    if (det && fits(det) && !/^(?:molt|poc|tant|tropp|quant|altr)o$/.test(p!)) return `Concordancia: con «${p}» va ${kindOf(det.g, det.n)}: «${r}», no «${w}».`;
  }
  return undefined;
}
