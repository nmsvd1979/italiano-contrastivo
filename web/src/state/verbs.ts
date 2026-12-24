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

export type DrillPrompt = { verb: Verb; tense: AnyTense; person: number; answer: string };
/** Tanda de «conjuga»: `n` preguntas que rotan verbo y persona, sin repetir la misma casilla. `seed` cambia la tanda. */
export function drill(verbs: Verb[], tense: AnyTense, n: number, seed: number, /** Para el passato hace falta la tabla entera (el auxiliar). */ all: Verb[] = verbs): DrillPrompt[] {
  const out: DrillPrompt[] = [];
  if (!verbs.length) return out;
  for (let k = 0; out.length < n && k < n * 4; k++) {
    const verb = verbs[(seed + k * 7) % verbs.length], person = (seed + k * 5 + Math.floor(k / 6)) % 6;
    if (!out.some((p) => p.verb === verb && p.person === person)) out.push({ verb, tense, person, answer: formsOf(verb, tense, all)[person] });
  }
  return out;
}
/** La forma es exacta: sin mayúsculas ni espacios de más, pero el acento cuenta (parlerò ≠ parlero). */
export const sameForm = (given: string, answer: string): boolean => given.trim().toLowerCase().replace(/’/g, "'") === answer;

export type AnyTense = Tense | "passato";
/** Las seis formas de un verbo en cualquier tiempo de la tabla (el passato se arma con el auxiliar). */
export const formsOf = (v: Verb, tense: AnyTense, all: Verb[]): string[] => (tense === "passato" ? passato(v, all) : v.tenses[tense]);
/** Como `sameForm`, pero con concordancia libre: «sono andato/a» acepta «sono andato» y «sono andata». */
export function sameVerbForm(given: string, answer: string): boolean {
  if (!answer.includes("/")) return sameForm(given, answer);
  return [answer.replace(/([oi])\/[ae]$/, "$1"), answer.replace(/[oi]\/([ae])$/, "$1")].some((a) => sameForm(given, a));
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
  u111: { verbs: ["dare", "dire", "sapere", "uscire", "bere"], tense: "presente" },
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
