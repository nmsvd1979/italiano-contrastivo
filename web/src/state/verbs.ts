/**
 * Verbos: tablas de conjugación (formas de Morph-it!, `scripts/verbos.py`) y el ejercicio «conjuga» (pronombre + infinitivo → forma).
 * Es italiano «en sí»: no parte de un error del español.
 */
export type Tense = "presente" | "imperfetto" | "futuro";
export type Verb = { inf: string; es: string; level: string; group: string; aux: "essere" | "avere"; participio: string; tenses: Record<Tense, string[]>; irregular?: number[] };
export type VerbsDoc = { source: { name: string; authors: string; license: string; url: string; note_es: string }; persons: string[]; verbs: Verb[] };
export const TENSE_LABEL: Record<Tense, string> = { presente: "Presente", imperfetto: "Imperfetto", futuro: "Futuro" };
export const GROUP_ORDER = ["irregular", "-are", "-ere", "-ire", "-ire (-isc-)"];
export const GROUP_LABEL: Record<string, string> = { irregular: "Irregulares de uso diario", "-are": "Regulares en -are", "-ere": "En -ere (participio a menudo irregular)", "-ire": "Regulares en -ire", "-ire (-isc-)": "En -ire con -isc- (capisco)" };

/** Passato prossimo: auxiliar conjugado + participio. Con «essere» el participio concuerda (andato/a, andati/e). */
export function passato(v: Verb, all: Verb[]): string[] {
  const aux = all.find((x) => x.inf === v.aux)!.tenses.presente;
  if (v.aux === "avere") return aux.map((a) => `${a} ${v.participio}`);
  const stem = v.participio.slice(0, -1);
  return aux.map((a, i) => `${a} ${stem}${i < 3 ? "o/a" : "i/e"}`);
}

export type DrillPrompt = { verb: Verb; tense: Tense; person: number; answer: string };
/** Tanda de «conjuga»: `n` preguntas que rotan verbo y persona, sin repetir la misma casilla. `seed` cambia la tanda. */
export function drill(verbs: Verb[], tense: Tense, n: number, seed: number): DrillPrompt[] {
  const out: DrillPrompt[] = [];
  if (!verbs.length) return out;
  for (let k = 0; out.length < n && k < n * 4; k++) {
    const verb = verbs[(seed + k * 7) % verbs.length], person = (seed + k * 5 + Math.floor(k / 6)) % 6;
    if (!out.some((p) => p.verb === verb && p.person === person)) out.push({ verb, tense, person, answer: verb.tenses[tense][person] });
  }
  return out;
}
/** La forma es exacta: sin mayúsculas ni espacios de más, pero el acento cuenta (parlerò ≠ parlero). */
export const sameForm = (given: string, answer: string): boolean => given.trim().toLowerCase().replace(/’/g, "'") === answer;
