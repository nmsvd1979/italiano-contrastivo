import type { ContentPack, CourseModule, PackSentence, Unit } from "../content/load";
import type { Item } from "../generated/item";
import { reserveAllItems } from "./steps";
import { writeItemOf, type WriteItem } from "./write";

/**
 * Prueba corta de lecciones. Decide solo qué lecciones ya sabes; tu nivel lo dice el examen oficial (state/nivel.ts). Son dos preguntas por
 * lección, con frases que la práctica no usó: una de elegir o completar y otra que se escribe desde el español, para que no se acierte
 * adivinando. Una lección se da por sabida solo con las dos correctas (antes, 5 de 6 en el módulo daba por sabidas también las falladas).
 */
export const CHECK_PER_UNIT = 2;

/** Unidades de un módulo que sí existen en el paquete, en el orden del módulo. */
export function moduleUnits(module: CourseModule, pack: ContentPack): Unit[] {
  const byId = new Map(pack.course.units.map((u) => [u.id, u]));
  return module.units.map((id) => byId.get(id)).filter((u): u is Unit => !!u);
}

/** Las preguntas de una prueba corta, de dos en dos y en el orden de `units` (sin las lecciones que no tienen frases para preguntar). */
export function checkItems(units: Unit[], pack: ContentPack, /** Cuántas veces ya la hiciste: cada vez salen otras frases. */ attempt = 0): { units: Unit[]; items: Item[] } {
  const shown = new Set<string>(), asked: Unit[] = [], items: Item[] = [];
  for (const unit of units) {
    const two = pickItems(reserveAllItems(unit, pack), pack, attempt, shown);
    if (two.length < CHECK_PER_UNIT) continue;
    for (const i of two) shown.add((i as Item & { sentence_id: string }).sentence_id);   // al fallar se enseña la respuesta: ninguna frase se repite
    asked.push(unit);
    items.push(...two);
  }
  return { units: asked, items };
}

function pickItems(pool: Item[], pack: ContentPack, attempt: number, shown: ReadonlySet<string>): Item[] {
  const sentences = new Map<string, PackSentence>(pack.sentences.map((s) => [s.id, s]));
  const all = new Map<string, Item>();   // una por frase
  for (const i of pool) {
    const sid = (i as Item & { sentence_id?: string }).sentence_id;
    if (i.type !== "translate_es_it" && sid && sentences.get(sid)?.es && !all.has(sid) && !shown.has(sid)) all.set(sid, i);
  }
  // Cada vez se sigue por donde quedó la anterior; al acabarse las frases, se vuelve a empezar.
  const order = [...all], from = order.length ? (attempt * CHECK_PER_UNIT) % order.length : 0;
  return [...order.slice(from), ...order.slice(0, from)].slice(0, CHECK_PER_UNIT).map(([sid, item], k) => (k === 1 ? (writeItemOf(sentences.get(sid)!) as WriteItem as Item) : item));
}

export type LessonResult = { unit: Unit; right: number; known: boolean };
/** Resultado por lección, con las respuestas en el orden de `checkItems`. */
export const lessonResults = (units: Unit[], answers: boolean[]): LessonResult[] =>
  units.map((unit, i) => { const right = answers.slice(i * CHECK_PER_UNIT, (i + 1) * CHECK_PER_UNIT).filter(Boolean).length; return { unit, right, known: right === CHECK_PER_UNIT }; });
