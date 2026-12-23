import type { ContentPack } from "../content/load";

/**
 * ¿Un texto propio está escrito en italiano? Se compara con las palabras que la app muestra en italiano y en español: medido el 2026-12-22 con
 * frases que no entraron en la lista, los textos en italiano reconocen el 45 % o más de sus palabras y los escritos en español, casi ninguna.
 * No juzga la calidad: solo evita que un texto en español o la misma palabra repetida den el paso por hecho.
 */
export type OwnTextProblem = "español" | "irreconocible" | "repetido";
type Counts = { it: Map<string, number>; es: Map<string, number> };
const MIN_ITALIAN = 0.3, MIN_DISTINCT = 0.4, MIN_WORDS = 8, MIN_KNOWN = 0.6;

const fold = (t: string): string[] => t.toLowerCase().replace(/ñ/g, "\u0001").normalize("NFD").replace(/\p{M}/gu, "").replace(/\u0001/g, "ñ").split(/[^a-zñ]+/).filter((w) => w.length > 1);
const cache = new WeakMap<object, Counts>();
function counts(pack: Pick<ContentPack, "sentences" | "readings">): Counts {
  let c = cache.get(pack.sentences);
  if (c) return c;
  c = { it: new Map(), es: new Map() };
  const add = (m: Map<string, number>, t?: string | null) => { for (const w of fold(t ?? "")) m.set(w, (m.get(w) ?? 0) + 1); };
  for (const s of [...pack.sentences, ...(pack.readings ?? []).flatMap((r) => r.sentences)]) { add(c.it, s.it); add(c.es, s.es); }
  cache.set(pack.sentences, c);
  return c;
}

/** Qué le pasa al texto, o `null` si sirve. Con menos de 8 palabras no se dice nada: aún se está escribiendo. */
export function ownTextProblem(text: string, pack: Pick<ContentPack, "sentences" | "readings">): OwnTextProblem | null {
  const words = fold(text);
  if (words.length < MIN_WORDS) return null;
  const { it, es } = counts(pack), n = (m: Map<string, number>, w: string) => m.get(w) ?? 0;
  const italian = words.filter((w) => n(it, w) > 3 * n(es, w)).length, spanish = words.filter((w) => n(es, w) > 3 * n(it, w)).length;
  if (spanish > italian) return "español";
  if (new Set(words).size / words.length < MIN_DISTINCT) return "repetido";
  // «cara», «la» y «mi» existen en las dos lenguas: con ellas no se decide, pero tampoco vuelven irreconocible una frase italiana.
  const known = words.filter((w) => n(it, w) > 0).length;
  return italian / words.length < MIN_ITALIAN && !(italian > spanish && known / words.length >= MIN_KNOWN) ? "irreconocible" : null;
}
export const PROBLEM_ES: Record<OwnTextProblem, string> = {
  español: "Este texto parece escrito en español. Escríbelo en italiano, aunque sea con frases cortas: si no, este paso no cuenta.",
  irreconocible: "Reconozco muy pocas palabras en italiano. Revisa cómo están escritas: si no, este paso no cuenta.",
  repetido: "Repites casi siempre las mismas palabras. Escribe frases distintas: si no, este paso no cuenta.",
};

/** Borrador en este teléfono: escribir 25 minutos y perderlo porque el sistema cerró la app desanima. Se borra al terminar. */
const DRAFT = (k: string) => `italiano-contrastivo.borrador.${k}`;
export type Draft = { text: string; sent?: { words: number; errors: number; late: boolean } };
export const loadDraft = (k: string): Draft | null => { try { const v = JSON.parse(localStorage.getItem(DRAFT(k)) ?? "null"); return v && typeof v.text === "string" ? v : null; } catch { return null; } };
export const saveDraft = (k: string, d: Draft): void => { try { localStorage.setItem(DRAFT(k), JSON.stringify(d)); } catch { /* sin espacio: queda sin borrador */ } };
export const clearDraft = (k: string): void => { try { localStorage.removeItem(DRAFT(k)); } catch { /* nada */ } };
