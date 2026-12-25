import { conjugate, GERUND_WHY, gerundFix, isItalian } from "./lexicon";
import { spanishVerbs } from "./spanish";
import { formsOf, type AnyTense, type VerbsDoc } from "./verbs";

/**
 * Formas de verbo que no existen y se entienden: «andarò» → andrò, «leggeto» → letto, «scriviendo» → scrivendo, «vadiamo» → andiamo, «ayudare» →
 * aiutare. No son una errata: son la regla de la lección aplicada a un verbo que tiene la suya (docs/loop/ronda-14.md).
 */
export type MadeUp = { good: string; why: string };
const FUTURE = ["ò", "ai", "à", "emo", "ete", "anno", "ei", "esti", "ebbe", "emmo", "este", "ebbero"];
const PRESENT: Record<string, [string, string]> = {
  vamo: ["andiamo", "andare"], vadiamo: ["andiamo", "andare"], vadete: ["andate", "andare"], ando: ["vado", "andare"], andono: ["vanno", "andare"], andano: ["vanno", "andare"], uscio: ["esco", "uscire"], esciamo: ["usciamo", "uscire"], escite: ["uscite", "uscire"], esciate: ["uscite", "uscire"], usce: ["esce", "uscire"], usciono: ["escono", "uscire"], esco: ["esco", "uscire"],
  leendo: ["leggendo", "leggere"], faccie: ["fai", "fare"], face: ["fa", "fare"], faci: ["fai", "fare"], faciamo: ["facciamo", "fare"], facete: ["fate", "fare"], facono: ["fanno", "fare"], facciono: ["fanno", "fare"], bero: ["bevo", "bere"], bere_: ["beve", "bere"], dicete: ["dite", "dire"], diciono: ["dicono", "dire"], dono: ["danno", "dare"], sapo: ["so", "sapere"], sape: ["sa", "sapere"], sapiamo: ["sappiamo", "sapere"], sapono: ["sanno", "sapere"],
  vollo: ["voglio", "volere"], voliamo_: ["vogliamo", "volere"], volono: ["vogliono", "volere"], poto: ["posso", "potere"], potiamo: ["possiamo", "potere"], potono: ["possono", "potere"], devemo: ["dobbiamo", "dovere"], doviamo: ["dobbiamo", "dovere"], dovono: ["devono", "dovere"], veno: ["vengo", "venire"], veniamo_: ["veniamo", "venire"], venono: ["vengono", "venire"], stiamo_: ["stiamo", "stare"], scelgie: ["sceglie", "scegliere"],
};
delete PRESENT.esco; delete PRESENT.dono; delete PRESENT.ando;   // «esco» está bien, «dono» es un regalo y «ando» lo explican las reglas del presente
const cache = new WeakMap<VerbsDoc, Map<string, MadeUp>>();
/** Todas las formas inventadas que salen de aplicar la regla a los verbos de las tablas. */
function table(verbs: VerbsDoc): Map<string, MadeUp> {
  const hit = cache.get(verbs);
  if (hit) return hit;
  const m = new Map<string, MadeUp>(), put = (bad: string, good: string, why: string) => { if (bad !== good && !m.has(bad) && !isItalian(bad)) m.set(bad, { good, why }); };
  for (const v of verbs.verbs) {
    const stem = v.inf.slice(0, -3), root = formsOf(v, "futuro", verbs.verbs)[0]?.slice(0, -1), end = v.inf.slice(-3);
    if (root) for (const naive of [v.inf.slice(0, -1), `${stem}er`, `${stem}ar`, `${stem}ir`, ...(v.inf === "volere" ? ["voglier"] : [])]) for (const e of FUTURE) {
      const own = root !== `${stem}${end === "are" ? "er" : end.slice(0, 2)}`;
      put(naive + e, root + e, own ? `En futuro y condicional, «${v.inf}» tiene raíz propia, «${root}-».` : end === "are" ? "En futuro y condicional, los verbos en «-are» cambian la «a» por «e»." : `El futuro y el condicional salen del infinitivo: «${v.inf}».`);
    }
    const p = v.participio;
    if (p && /o$/.test(p) && !/^(?:essere|stare)$/.test(v.inf)) for (const e of ["at", "ut", "it", "et", "iut", "ist"]) for (const last of "oaie") {
      const regular = p === stem + { are: "ato", ere: "uto", ire: "ito" }[end]!;
      put(stem + e + last, p.slice(0, -1) + last, regular ? "Los verbos en -are hacen el participio en «-ato», los en -ire en «-ito» y muchos en -ere, en «-uto»." : `El participio de «${v.inf}» tiene una forma propia: «${p}».`);
    }
  }
  cache.set(verbs, m);
  return m;
}
const SP_WHY = (es: string, it: string) => `Sale del español «${es}»: en italiano es «${it}».`;
/** «Ayudare», «jugavo», «volverò», «despertata»: el verbo español con terminación italiana. */
function fromSpanishStem(w: string, verbs?: VerbsDoc): MadeUp | undefined {
  for (const [es, it] of spanishVerbs) {
    const stem = es.slice(0, -2), rest = w.startsWith(stem) && stem.length > 2 ? w.slice(stem.length) : undefined;
    if (rest === undefined || / /.test(it)) continue;
    const v = verbs?.verbs.find((x) => x.inf === it), form = (t: AnyTense, p: number) => (v ? formsOf(v, t, verbs!.verbs)[p] : conjugate(it, `${t[0]}${p}`));
    const inf = /^[aei]re?(l[oaie]|mi|ti|ci|vi)?$/.exec(rest), past = /^[aei]v(o|i|a|amo|ate|ano)$/.exec(rest), part = /^[aeiu][td]([oaie])$/.exec(rest), fut = /^[aei]r(ò|ai|à|emo|ete|anno|ei|esti|ebbe|emmo|este|ebbero)$/.exec(rest);
    const i = fut ? FUTURE.indexOf(fut[1]) : -1;
    const good = inf ? (inf[1] ? it.slice(0, -1) + inf[1] : it) : past ? form("imperfetto", ["o", "i", "a", "amo", "ate", "ano"].indexOf(past[1])) : part ? (v?.participio ? v.participio.slice(0, -1) + part[1] : undefined) : fut ? form(i < 6 ? "futuro" : "condizionale", i % 6) : undefined;
    if (good && good !== w) return { good, why: SP_WHY(es, it) };
  }
  return undefined;
}
export function madeUpVerb(word: string, verbs?: VerbsDoc): MadeUp | undefined {
  const w = word.toLowerCase();
  if (isItalian(w)) return Object.hasOwn(PRESENT, w) && w === "uscio" ? { good: "esco", why: "«Uscire» cambia la raíz: esco, esci, esce, usciamo, uscite, escono." } : undefined;
  if (Object.hasOwn(PRESENT, w)) return { good: PRESENT[w][0], why: `«${PRESENT[w][1][0].toUpperCase() + PRESENT[w][1].slice(1)}» es irregular, y esa persona tiene su forma.` };
  const ger = gerundFix(w);
  if (ger) return { good: ger.good, why: GERUND_WHY(ger.inf, ger.good) };
  return (verbs && table(verbs).get(w)) ?? fromSpanishStem(w, verbs);
}
