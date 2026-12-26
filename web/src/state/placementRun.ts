import type { ContentPack, Unit } from "../content/load";
import { type DiagBlock, type DiagClass } from "./diagnostico";
import { isPreview } from "./preview";
import { RUN_MAX_AGE_MS } from "./runState";

/**
 * «Qué sabes y qué no» a medias: son hasta 22 módulos, y salir o recargar obligaba a empezar otra vez (docs/loop/ronda-18-disenador.md, I1).
 * Se guarda en este dispositivo qué bloque toca y qué salió en los anteriores; las respuestas del bloque en curso las guarda ItemRunner.
 */
export type PlacementRun = { queue: DiagBlock[]; idx: number; mastered: Unit[]; classes: { module: DiagBlock["module"]; klass: DiagClass }[] };
type Saved = { attempt: number; at: number; idx: number; queue: [string, string?][]; mastered: string[]; classes: [string, DiagClass][] };

const key = () => `italiano-contrastivo.ubicacion${isPreview() ? ".prueba" : ""}`;
export const blockKey = (attempt: number, idx: number): string => `ubicacion${isPreview() ? ":prueba" : ""}:${attempt}:${idx}`;

export function savePlacement(run: PlacementRun, attempt: number, now = Date.now()): void {
  const s: Saved = { attempt, at: now, idx: run.idx, queue: run.queue.map((b) => (b.kind === "unidad" ? [b.module.id, b.unit.id] : [b.module.id])), mastered: run.mastered.map((u) => u.id), classes: run.classes.map((c) => [c.module.id, c.klass]) };
  try { localStorage.setItem(key(), JSON.stringify(s)); } catch { /* sin almacenamiento: no se podrá retomar */ }
}
export function clearPlacement(): void {
  try { localStorage.removeItem(key()); } catch { /* nada */ }
}
/** Lo guardado, si sigue valiendo: del mismo intento, de menos de 7 días y con módulos y lecciones que todavía existen. */
export function loadPlacement(pack: ContentPack, attempt: number, now = Date.now()): PlacementRun | null {
  try {
    const s = JSON.parse(localStorage.getItem(key()) ?? "null") as Saved | null;
    if (!s || s.attempt !== attempt || !(now - s.at < RUN_MAX_AGE_MS)) return null;
    const modules = new Map((pack.course.modules ?? []).map((m) => [m.id, m])), units = new Map(pack.course.units.map((u) => [u.id, u]));
    const queue = s.queue.map(([m, u]): DiagBlock | undefined => { const module = modules.get(m), unit = u ? units.get(u) : undefined; return !module || (u && !unit) ? undefined : unit ? { kind: "unidad", module, unit } : { kind: "modulo", module }; });
    const classes = s.classes.flatMap(([m, klass]) => { const module = modules.get(m); return module ? [{ module, klass }] : []; });
    if (queue.some((b) => !b) || !Number.isInteger(s.idx) || s.idx < 0 || s.idx >= queue.length) return null;
    return { queue: queue as DiagBlock[], idx: s.idx, mastered: s.mastered.flatMap((u) => units.get(u) ?? []), classes };
  } catch { return null; }
}
