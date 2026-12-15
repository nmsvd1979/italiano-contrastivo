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
 */
export function diagnosticItems(module: CourseModule, pack: ContentPack, perModule: number = DIAG_PER_MODULE): Item[] {
  return pickItems(moduleUnits(module, pack).map((u) => reserveAllItems(u, pack)), pack, perModule);
}

/** Revisión de una unidad «a medias»: `DIAG_PER_UNIT` preguntas (una de elegir o completar, y una de escribir desde el español). */
export function unitDiagnosticItems(unit: Unit, pack: ContentPack, n: number = DIAG_PER_UNIT): Item[] {
  return pickItems([reserveAllItems(unit, pack)], pack, n);
}

function pickItems(poolsIn: Item[][], pack: ContentPack, perModule: number): Item[] {
  const sentences = new Map<string, PackSentence>(pack.sentences.map((s) => [s.id, s]));
  const pools = poolsIn.map((p) => p.filter((i) => i.type !== "translate_es_it"));
  const seen = new Set<string>();
  const out: Item[] = [];
  while (out.length < perModule && pools.some((p) => p.length)) {
    for (const pool of pools) {
      if (out.length >= perModule) break;
      const next = pool.shift();
      if (!next) continue;
      const sid = (next as Item & { sentence_id?: string }).sentence_id ?? "";
      if (!sid || seen.has(sid)) continue;
      seen.add(sid);
      const s = sentences.get(sid);
      const wantsProduction = out.length % 2 === 1 && !!s;   // cada segunda pregunta es producción
      out.push(wantsProduction ? (writeItemOf(s!) as WriteItem as Item) : next);
    }
  }
  return out;
}

/** Unidades que quedan dominadas con un módulo «sabe». Las «a medias» se revisan una por una, con `DIAG_PER_UNIT` preguntas cada una. */
export function unitsToMaster(module: CourseModule, pack: ContentPack, klass: DiagClass): Unit[] {
  return klass === "sabe" ? moduleUnits(module, pack) : [];
}
