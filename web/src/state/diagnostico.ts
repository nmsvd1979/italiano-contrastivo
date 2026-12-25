import type { ContentPack, CourseModule, PackSentence, Unit } from "../content/load";
import type { Item } from "../generated/item";
import { reserveAllItems } from "./steps";
import { writeItemOf, type WriteItem } from "./write";

/**
 * Diagnóstico «Qué sabes y qué no» (reemplaza la prueba de ubicación). Lógica pura: la pantalla la usa, no la define.
 * Por módulo: 6 preguntas de la reserva (frases que la práctica no usó), la mitad en producción (escribir desde el español),
 * para que no se acierte adivinando. Clasificación: ≥80 % = sabe (todas sus unidades quedan dominadas); <50 % = por estudiar;
 * lo demás = a medias (se revisa cada unidad con 2 preguntas). Se corta tras 3 módulos seguidos por estudiar.
 */
export const DIAG_PER_MODULE = 6;
export const DIAG_SABE = 0.8;
export const DIAG_POR_ESTUDIAR = 0.5;
export const DIAG_STOP_AFTER = 3;
export const DIAG_PER_UNIT = 2;

export type DiagClass = "sabe" | "a_medias" | "por_estudiar";

/** Clasifica un módulo por su proporción de aciertos. Sin preguntas (módulo vacío) no se puede medir: queda «a medias». */
export function classifyModule(correct: number, total: number): DiagClass {
  if (total <= 0) return "a_medias";
  const ratio = correct / total;
  if (ratio >= DIAG_SABE) return "sabe";
  if (ratio < DIAG_POR_ESTUDIAR) return "por_estudiar";
  return "a_medias";
}

/** Corta el diagnóstico tras `DIAG_STOP_AFTER` módulos seguidos por estudiar: si sigues así, ya sabemos dónde empezar. */
export function shouldStopDiagnostic(classes: DiagClass[]): boolean {
  if (classes.length < DIAG_STOP_AFTER) return false;
  return classes.slice(-DIAG_STOP_AFTER).every((c) => c === "por_estudiar");
}

/** Unidades de un módulo que sí existen en el paquete, en el orden del módulo. */
export function moduleUnits(module: CourseModule, pack: ContentPack): Unit[] {
  const byId = new Map(pack.course.units.map((u) => [u.id, u]));
  return module.units.map((id) => byId.get(id)).filter((u): u is Unit => !!u);
}

/**
 * Preguntas de un módulo: reparte las frases de reserva de sus unidades en vueltas (una por unidad), y en cada segunda pregunta
 * pide la frase escrita desde el español. Sin repetir frases. Si el módulo tiene menos de `DIAG_PER_MODULE`, da las que haya.
 * `attempt`: cuántas veces ya terminaste la prueba. Cada vez salen otras frases (docs/loop/ronda-11-disenador.md, M5).
 */
export function diagnosticItems(module: CourseModule, pack: ContentPack, perModule: number = DIAG_PER_MODULE, attempt = 0, shown: ReadonlySet<string> = new Set()): Item[] {
  return pickItems(moduleUnits(module, pack).map((u) => reserveAllItems(u, pack)), pack, perModule, attempt, shown);
}

/** Revisión de una unidad «a medias»: `DIAG_PER_UNIT` preguntas (una de elegir o completar, y una de escribir desde el español). */
export function unitDiagnosticItems(unit: Unit, pack: ContentPack, n: number = DIAG_PER_UNIT, attempt = 0, shown: ReadonlySet<string> = new Set()): Item[] {
  return pickItems([reserveAllItems(unit, pack)], pack, n, attempt, shown);
}

export type DiagBlock = { kind: "modulo"; module: CourseModule } | { kind: "unidad"; module: CourseModule; unit: Unit };

/**
 * Preguntas del último bloque de la lista, sin ninguna frase de los anteriores: al fallar, la app enseña la respuesta, y volver a preguntarla
 * un minuto después daba por sabida una lección que solo se recordaba (docs/loop/ronda-14-disenador.md, I1).
 */
export function blockItems(blocks: DiagBlock[], pack: ContentPack, attempt = 0): Item[] {
  const shown = new Set<string>();
  let items: Item[] = [];
  for (const b of blocks) {
    items = b.kind === "modulo" ? diagnosticItems(b.module, pack, undefined, attempt, shown) : unitDiagnosticItems(b.unit, pack, undefined, attempt, shown);
    for (const i of items) shown.add((i as Item & { sentence_id: string }).sentence_id);
  }
  return items;
}

function pickItems(poolsIn: Item[][], pack: ContentPack, perModule: number, attempt: number, shown: ReadonlySet<string>): Item[] {
  const sentences = new Map<string, PackSentence>(pack.sentences.map((s) => [s.id, s]));
  const pools = poolsIn.map((p) => p.filter((i) => i.type !== "translate_es_it"));
  const all = new Map<string, Item>();   // una por frase, en vueltas de una por unidad
  while (pools.some((p) => p.length)) for (const pool of pools) {
    const next = pool.shift(), sid = (next as (Item & { sentence_id?: string }) | undefined)?.sentence_id;
    if (next && sid && !all.has(sid) && !shown.has(sid)) all.set(sid, next);
  }
  // Cada vez se sigue por donde quedó la anterior; al acabarse las frases, se vuelve a empezar.
  const order = [...all], from = order.length ? (attempt * perModule) % order.length : 0;
  return [...order.slice(from), ...order.slice(0, from)].slice(0, perModule).map(([sid, item], k) => {
    const s = sentences.get(sid);
    return k % 2 === 1 && s ? (writeItemOf(s) as WriteItem as Item) : item;   // cada segunda pregunta es producción
  });
}

/** Unidades que quedan dominadas con un módulo «sabe». Las «a medias» se revisan una por una, con `DIAG_PER_UNIT` preguntas cada una. */
export function unitsToMaster(module: CourseModule, pack: ContentPack, klass: DiagClass): Unit[] {
  return klass === "sabe" ? moduleUnits(module, pack) : [];
}
