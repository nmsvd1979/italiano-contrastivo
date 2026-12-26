import type { Unit } from "../content/load";

/**
 * «Palabras» como lección (plan «aprender italiano a fondo», tareas 8–9): en vez de una lista de 20–30 palabras, se aprenden de a pocas.
 * Cada grupo se PRESENTA (imagen, palabra, audio, significado y una frase de ejemplo) y se practica enseguida: emparejar, reconocer el
 * significado y reconocer la palabra de oído. Escribirla se pide después, en el repaso espaciado. Todo sale de la lista de la unidad.
 */
export type Word = NonNullable<Unit["words"]>[number];
/** `ex`: oración publicada. Si no hay, la frase va aquí (`it`, `es`); con `id` y `by` es de Tatoeba y sin ellos la escribió la IA. */
export type WordCard = { e?: string; ex?: string; it?: string; es?: string; id?: number; by?: string };
export const GROUP_SIZE = 5;

export type LessonStep =
  | { kind: "card"; word: Word }
  | { kind: "match"; pairs: [string, string][] }
  | { kind: "meaning"; word: Word; options: string[] }   // ves y oyes la palabra: eliges qué significa
  | { kind: "listen"; word: Word; options: string[] };   // solo la oyes: eliges cuál es

/** Sin la aclaración entre paréntesis («largo = ancho (no es «largo»…)»): para opciones cortas. */
export const shortGloss = (g: string): string => g.replace(/\s*\((?:no |eso |(?:di|a|in|da) [^):]+: ).*\)$/, "");

/** Grupos de hasta `size` palabras; el último no queda con una o dos sueltas (se reparten). */
export function lessonGroups(words: Word[], size = GROUP_SIZE): Word[][] {
  const n = Math.max(1, Math.ceil(words.length / size));
  const base = Math.floor(words.length / n), extra = words.length % n;
  const out: Word[][] = [];
  for (let i = 0, at = 0; i < n; i++) { const len = base + (i < extra ? 1 : 0); if (len) out.push(words.slice(at, at + len)); at += len; }
  return out;
}

/** Los sentidos de una glosa: «hola o chao (informal)» → hola, chao. */
const senses = (g: string): string[] => g.toLowerCase().replace(/\([^)]*\)/g, " ").split(/\s*[/,;]\s*|\s+o\s+/).map((x) => x.trim().replace(/^(?:el|la|los|las|un|una)\s+/, "")).filter(Boolean);
/** ¿Dos glosas comparten un sentido? («hola o chao (informal)» y «hola (neutro)»). Juntas, las dos opciones serían correctas. */
export const sameSense = (a: string, b: string): boolean => { const B = new Set(senses(b)); return senses(a).some((x) => B.has(x)); };

const rotate = <T,>(xs: T[], k: number): T[] => xs.map((_, i) => xs[(i + k) % xs.length]);
/** Tres opciones: la buena y dos del propio grupo (o del resto de la unidad), en un orden que depende de la posición. */
function options(right: string, pool: string[], k: number, clash: (a: string, b: string) => boolean = () => false, /** Las del grupo, si alcanzan: con palabras ya estudiadas de otro grupo, la única nueva era siempre la buena (docs/loop/ronda-12-principiante.md, menor 4). */ near: string[] = []): string[] {
  const fit = (xs: string[]) => [...new Set(xs)].filter((x) => x !== right && !clash(x, right)), own = fit(near);
  const others = rotate(own.length >= 2 ? own : fit(pool), k).slice(0, 2);
  return rotate([right, ...others], k % (others.length + 1));
}

export function groupSteps(group: Word[], all: Word[]): LessonStep[] {
  const cards: LessonStep[] = group.map((word) => ({ kind: "card", word }));
  const distinct = group.filter((w, i) => group.findIndex((x) => shortGloss(x.gloss) === shortGloss(w.gloss)) === i);
  const match: LessonStep[] = distinct.length >= 3 ? [{ kind: "match", pairs: distinct.map((w) => [w.form, shortGloss(w.gloss)]) }] : [];
  const glosses = [...group, ...all].map((w) => shortGloss(w.gloss)), forms = [...group, ...all].map((w) => w.form);
  const same = (w: Word) => shortGloss(w.gloss).toLowerCase() === w.form.toLowerCase();   // «internet» = «internet»: preguntar qué significa es regalar la respuesta
  const quiz: LessonStep[] = group.map((word, i) => (i % 2 === 0 && !same(word)
    ? { kind: "meaning", word, options: options(shortGloss(word.gloss), glosses, i + 1, sameSense, group.map((w) => shortGloss(w.gloss))) }
    : { kind: "listen", word, options: options(word.form, forms, i + 1, undefined, group.map((w) => w.form)) }));
  // En otro orden que las tarjetas: si no, se acertaba «escucha y elige» sin escuchar (docs/loop/ronda-07-principiante.md, M5).
  const turned = rotate(quiz, 2), mixed = turned.map((_, i) => turned[i % 2 === 0 ? Math.min(i + 1, turned.length - 1) : i - 1]);
  return [...cards, ...match, ...mixed];
}

/** Hasta qué grupo llegaste en esta unidad (para seguir otro día). Solo en este dispositivo. */
const key = (unitId: string) => `italiano-contrastivo.words.${unitId}`;
export function savedGroup(unitId: string): number {
  try { return Math.max(0, Number(localStorage.getItem(key(unitId)) ?? 0) || 0); } catch { return 0; }
}
export function saveGroup(unitId: string, group: number): void {
  try { localStorage.setItem(key(unitId), String(group)); } catch { /* sin almacenamiento: se empieza de nuevo */ }
}

/**
 * Repaso de una palabra reciente: hasta acertarla dos veces se RECONOCE (primero su significado, después de oído) y solo después se
 * pide escribirla. Recordar escribiendo fija más, pero pedirlo el primer día con 12 palabras nuevas era puro fallo. `null` = ya toca escribir.
 */
export function recognitionStep(form: string, /** Veces que la acertaste: con un fallo no se pasa a algo más difícil (docs/loop/ronda-14.md, barrido de pantallas, I3). */ reps: number, units: Unit[]): Extract<LessonStep, { kind: "meaning" | "listen" }> | null {
  if (reps >= 2) return null;
  const unit = units.find((u) => u.words?.some((w) => w.form === form));
  const word = unit?.words?.find((w) => w.form === form);
  if (!unit || !word || (unit.words?.length ?? 0) < 3) return null;
  const at = unit.words!.indexOf(word), near = [...unit.words!.slice(at + 1), ...unit.words!.slice(0, at)];
  return reps === 0
    ? { kind: "meaning", word, options: options(shortGloss(word.gloss), near.map((w) => shortGloss(w.gloss)), at + 1, sameSense) }
    : { kind: "listen", word, options: options(word.form, near.map((w) => w.form), at + 1) };
}
