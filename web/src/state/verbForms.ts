/**
 * Qué forma del verbo es lo escrito, para explicar un error sin inventar: las tablas de «Verbos», el congiuntivo (que no se enseña en A1–A2, pero
 * existe: «portino» no es una forma inventada) y, para los verbos que no están en las tablas, la terminación (barrido de la ronda 8).
 */
import { formsOf, type AnyTense, type VerbsDoc } from "./verbs";

export type VerbHit = { inf: string; es: string; tense: AnyTense; person: number };
const cached = <T>(build: (doc: VerbsDoc) => T) => { const c = new WeakMap<VerbsDoc, T>(); return (doc: VerbsDoc): T => { let v = c.get(doc); if (!v) c.set(doc, (v = build(doc))); return v; }; };
const push = <T>(m: Map<string, T[]>, k: string, v: T) => m.set(k, [...(m.get(k) ?? []), v]);

/** Cada forma conjugada de las tablas (una palabra; el passato cuenta por su auxiliar) → qué verbo, tiempo y persona es. */
export const verbIndex = cached((doc) => {
  const m = new Map<string, VerbHit[]>();
  for (const v of doc.verbs) for (const tense of ["presente", "imperfetto", "futuro", "condizionale"] as const) formsOf(v, tense, doc.verbs).forEach((f, person) => push(m, f.toLowerCase(), { inf: v.inf, es: v.es, tense, person }));
  return m;
});

const SUBJUNCTIVE: Record<string, string> = { essere: "sia", avere: "abbia", sapere: "sappia", dare: "dia", stare: "stia", dovere: "debba" };
/** Congiuntivo presente: sale de la forma de «io» (vado → vada, finisco → finisca; en -are, parlo → parli) y de la de «noi». */
export const congiuntivo = cached((doc) => {
  const m = new Map<string, { inf: string; person: number }[]>();
  for (const v of doc.verbs) {
    const [io, , , noi] = formsOf(v, "presente", doc.verbs), own = SUBJUNCTIVE[v.inf];
    if (!io || !noi) continue;
    const regular = v.inf.endsWith("are") && !own && io.slice(0, -1).replace(/i$/, "") === v.inf.slice(0, -3).replace(/i$/, "");
    const one = own ?? (regular ? noi.replace(/amo$/, "") : `${io.slice(0, -1)}a`), many = noi.replace(/mo$/, "te");
    [one, one, one, noi, many, `${one}no`].forEach((f, person) => push(m, f, { inf: v.inf, person }));
  }
  return m;
});

type Kind = "inf" | "ger" | "part" | "impf" | "noi" | "voi" | "loro" | "sing";
const LABEL: Record<Kind, string> = {
  inf: "el infinitivo", ger: "el gerundio", part: "el participio", impf: "el imperfetto (lo que pasaba antes)", noi: "la forma de nosotros (noi)",
  voi: "la forma de ustedes / vosotros (voi)", loro: "la forma de ellos (loro)", sing: "la forma de una sola persona, en presente",
};
const ENDINGS: [Kind, RegExp][] = [["inf", /^(.+?)[aei]re$/], ["ger", /^(.+?)(?:ando|endo)$/], ["impf", /^(.+?)[aei]v(?:[oia]|amo|ate|ano)$/], ["noi", /^(.+?)iamo$/], ["voi", /^(.+?)[aei]te$/], ["part", /^(.+?)[aiu]t[oaie]$/], ["loro", /^(.+?)[ao]no$/], ["sing", /^(.+?)[oaie]$/]];
const kindOf = (w: string, afterAux: boolean): { kind: Kind; stem: string } | undefined => {
  for (const [kind, re] of ENDINGS) { const m = re.exec(w); if (m && !(kind === "voi" && afterAux)) return { kind, stem: m[1].replace(/[ih]$/, "") }; }
  return undefined;
};
/** Dos formas del mismo verbo reconocidas por su terminación: «svuota» / «svuotate», «mangiato» / «mangiando». Nada si no se puede saber. */
export function endingNote(w: string, r: string, at: { prev?: string; prev2?: string }, /** El verbo está en las tablas y «w» no: no es la forma de ninguna persona («stano»). */ inTable = false): string | undefined {
  const aux = /^(?:ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete|stat[oaie])$/.test(at.prev ?? ""), a = kindOf(w, aux), b = kindOf(r, aux);
  if (/iamo$/.test(r) && /[^i][aei]mo$/.test(w) && w.slice(0, 3) === r.slice(0, 3)) return `Forma del verbo: con «noi» el presente termina siempre en «-iamo»: «${r}», no «${w}».`;
  if (/[aei]te$/.test(r) && /[aeáé]is$/.test(w) && w.slice(0, 3) === r.slice(0, 3)) return `Forma del verbo: «-${w.slice(-3)}» es una terminación del español; con «voi» se dice «${r}».`;
  if (w.includes("'") || !a || !b || a.kind === b.kind || a.stem !== b.stem || a.stem.length < 2 || b.kind === "sing") return undefined;
  if (inTable && !/^(?:inf|ger|part)$/.test(a.kind)) return undefined;
  if (b.kind === "inf" && a.kind === "sing" && (at.prev === "non" || (at.prev2 === "non" && /^(?:mi|ti|si|ci|vi|lo|la|li|le|gli|ne)$/.test(at.prev ?? "")))) return `Forma del verbo: para decirle a alguien (tú) que no haga algo se usa «non» + infinitivo: «${r}».`;
  if (a.kind === "inf" && b.kind === "voi" && at.prev === "non") return `Forma del verbo: «non ${w}» se le dice a una persona (tú); a varias (voi), «non ${r}».`;
  return `Forma del verbo: «${w}» es ${LABEL[a.kind]}; aquí va ${LABEL[b.kind]}: «${r}».`;
}

const FUTURE = /(?:ò|ai|à|emo|ete|anno|ei|esti|ebbe|emmo|este|ebbero)$/;
/** «Tornarò», «anderò», «devrei»: la raíz del futuro y del condicional. */
export function futureNote(w: string, r: string, doc?: VerbsDoc): string | undefined {
  const end = FUTURE.exec(r)?.[0], root = end && r.slice(0, -end.length);
  if (!root?.endsWith("r") || !w.endsWith(end!) || w[0] !== r[0] || (doc && verbIndex(doc).has(w))) return undefined;
  if (w === `${root.slice(0, -2)}ar${end}` && root.endsWith("er")) return `Futuro y condicional: los verbos en «-are» cambian la «a» por «e»: «${r}», no «${w}».`;
  const hit = doc && verbIndex(doc).get(r)?.find((h) => h.tense === "futuro" || h.tense === "condizionale");
  if (!hit || hit.inf.slice(0, -1).replace(/ar$/, "er") === root) return undefined;
  return `Futuro y condicional: «${hit.inf}» (${hit.es}) tiene raíz propia, «${root}-»: «${r}», no «${w}».`;
}
