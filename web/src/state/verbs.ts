/**
 * Verbos: tablas de conjugación (formas de Morph-it!, `scripts/verbos.py`) y el ejercicio «conjuga» (pronombre + infinitivo → forma).
 * Es italiano «en sí»: no parte de un error del español.
 */
export type Tense = "presente" | "imperfetto" | "futuro" | "condizionale";
export type Verb = { inf: string; es: string; level: string; group: string; aux: "essere" | "avere"; participio: string; tenses: Record<Tense, string[]>; irregular?: number[] };
export type VerbsDoc = { source: { name: string; authors: string; license: string; url: string; note_es: string }; persons: string[]; verbs: Verb[] };
export const TENSE_LABEL: Record<Tense, string> = { presente: "Presente", imperfetto: "Imperfetto", futuro: "Futuro", condizionale: "Condizionale" };
export const GROUP_ORDER = ["irregular", "-are", "-ere", "-ire", "-ire (-isc-)"];
export const GROUP_LABEL: Record<string, string> = { irregular: "Irregulares de uso diario", "-are": "Regulares en -are", "-ere": "En -ere (participio a menudo irregular)", "-ire": "Regulares en -ire", "-ire (-isc-)": "En -ire con -isc- (capisco)" };

/** Passato prossimo: auxiliar conjugado + participio. Con «essere» el participio concuerda (andato/a, andati/e). */
export function passato(v: Verb, all: Verb[]): string[] {
  const aux = all.find((x) => x.inf === v.aux)!.tenses.presente;
  if (v.aux === "avere") return aux.map((a) => `${a} ${v.participio}`);
  const stem = v.participio.slice(0, -1);
  return aux.map((a, i) => `${a} ${stem}${i < 3 ? "o/a" : "i/e"}`);
}

/** Verbos que se usan casi siempre en tercera persona: el sujeto es la cosa («mi piace», «succede», «costa»). */
export const THIRD_ONLY = /^(?:piacere|mancare|servire|bastare|sembrare|interessare|dispiacere|succedere|costare)$/;

export type DrillPrompt = { verb: Verb; tense: AnyTense; person: number; answer: string };
/** Tanda de «conjuga»: `n` preguntas que rotan verbo y persona, sin repetir la misma casilla. `seed` cambia la tanda. */
export function drill(verbs: Verb[], tense: AnyTense, n: number, seed: number, /** Para el passato hace falta la tabla entera (el auxiliar). */ all: Verb[] = verbs): DrillPrompt[] {
  const out: DrillPrompt[] = [];
  if (!verbs.length) return out;
  for (let k = 0; out.length < n && k < n * 4; k++) {
    const verb = verbs[(seed + k * 7) % verbs.length], any = (seed + k * 5 + Math.floor(k / 6)) % 6;
    const person = THIRD_ONLY.test(verb.inf) ? (any < 3 ? 2 : 5) : any;   // «io piaccio», «noi succediamo»: casi nadie los dice
    if (verb.inf === "morire" && tense === "passato" && person !== 2 && person !== 5) continue;   // «siamo morti»
    if (!out.some((p) => p.verb === verb && p.person === person)) out.push({ verb, tense, person, answer: formsOf(verb, tense, all)[person] });
  }
  return out;
}
/** La forma es exacta: sin mayúsculas ni espacios de más, pero el acento cuenta (parlerò ≠ parlero). */
export const sameForm = (given: string, answer: string): boolean => given.trim().toLowerCase().replace(/’/g, "'") === answer;

export type AnyTense = Tense | "passato";
/** Las seis formas de un verbo en cualquier tiempo de la tabla (el passato se arma con el auxiliar). */
export const formsOf = (v: Verb, tense: AnyTense, all: Verb[]): string[] => (tense === "passato" ? passato(v, all) : v.tenses[tense]);
/** Pronombres con los que se puede escribir cada persona. */
const PRONOUNS = [["io"], ["tu"], ["lui/lei", "lui", "lei", "egli", "ella"], ["noi"], ["voi"], ["loro", "essi", "esse"]];
/** La forma sin el pronombre de esa persona: «io vado» es «vado». Con otro pronombre («tu vado») se deja: eso sí es un error. */
export function withoutPronoun(given: string, person: number): { form: string; pronoun?: string } {
  const text = given.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, " ").replace(/[.!]+$/, "");
  const pronoun = PRONOUNS[person].find((p) => text.startsWith(`${p} `));
  return pronoun ? { form: text.slice(pronoun.length + 1), pronoun } : { form: text };
}
/** Las dos lecturas de «sono andato/a»: la masculina y la femenina. */
export const bothGenders = (answer: string): [string, string] => [answer.replace(/([oi])\/[ae]$/, "$1"), answer.replace(/[oi]\/([ae])$/, "$1")];
/**
 * ¿Es la forma pedida? Vale con el pronombre delante («io vado») y con la barra de la tabla («sono andato/a»). «Sono andato/a» acepta las dos
 * concordancias, salvo que el pronombre diga cuál: «lei è andato» no (docs/loop/ronda-14.md, barrido de pantallas, G1).
 */
export function sameVerbForm(given: string, answer: string, person: number): boolean {
  const { form, pronoun } = withoutPronoun(given, person);
  if (!answer.includes("/")) return sameForm(form, answer);
  const [m, f] = bothGenders(answer);
  return sameForm(form, answer) || (!/^(?:lei|ella|esse)$/.test(pronoun ?? "") && sameForm(form, m)) || (!/^(?:lui|egli|essi)$/.test(pronoun ?? "") && sameForm(form, f));
}

/**
 * Las unidades que enseñan verbos y qué tabla muestran en su ficha. Se fija a mano (no se deduce del texto: «piacere» aparece en los
 * saludos y no es una unidad de verbos). Son también los verbos que entran al repaso como «conjuga».
 */
export const UNIT_VERBS: Record<string, { verbs: string[]; tense: AnyTense }> = {
  u04: { verbs: ["avere"], tense: "presente" },
  u13: { verbs: ["essere", "avere"], tense: "presente" },
  u14: { verbs: ["parlare", "studiare", "lavorare", "mangiare"], tense: "presente" },
  u15: { verbs: ["leggere", "dormire", "capire", "finire"], tense: "presente" },
  u16: { verbs: ["andare", "fare", "stare", "venire"], tense: "presente" },
  u129: { verbs: ["dare", "dire", "sapere"], tense: "presente" },
  u130: { verbs: ["uscire", "bere"], tense: "presente" },
  u17: { verbs: ["volere", "potere", "dovere"], tense: "presente" },
  u108: { verbs: ["essere", "stare"], tense: "presente" },
  u58: { verbs: ["mangiare", "parlare", "fare"], tense: "passato" },
  u08: { verbs: ["andare", "venire", "arrivare"], tense: "passato" },
  u09: { verbs: ["andare", "partire", "tornare"], tense: "passato" },
  u75: { verbs: ["prendere", "leggere", "mettere", "chiedere"], tense: "passato" },
  u76: { verbs: ["dormire", "andare"], tense: "passato" },
  u79: { verbs: ["essere", "avere", "fare", "parlare"], tense: "imperfetto" },
  u97: { verbs: ["parlare", "essere", "andare", "fare"], tense: "futuro" },
  u115: { verbs: ["volere", "potere", "dovere", "essere"], tense: "condizionale" },
};

/** Tarjeta de repaso «conjuga»: referencia `v:<infinitivo>:<tiempo>`; cada vuelta pide otra persona. */
export const VERB_PREFIX = "v:";
export const verbRef = (inf: string, tense: AnyTense): string => `${VERB_PREFIX}${inf}:${tense}`;
export function parseVerbRef(ref: string): { inf: string; tense: AnyTense } | undefined {
  if (!ref.startsWith(VERB_PREFIX)) return undefined;
  const [inf, tense] = ref.slice(VERB_PREFIX.length).split(":");
  return inf && tense ? { inf, tense: tense as AnyTense } : undefined;
}
/** La persona que pregunta la vuelta `reps` de una tarjeta: rota por las seis y no empieza siempre en «io». */
export const verbPerson = (ref: string, reps: number): number => ([...ref].reduce((h, ch) => h + ch.charCodeAt(0), 0) + reps * 5) % 6;
