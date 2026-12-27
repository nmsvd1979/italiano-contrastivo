import type { Course, Unit } from "../content/load";
import { isPreview } from "./preview";
import type { StepId, UnitProgress } from "./store";

/**
 * La lección (forma del 2026-12-23, ronda 1 del loop): palabras → ejemplos → regla → una práctica corta y mezclada → «Ahora tú» → prueba.
 * Antes eran ocho pasos y unos 100 ejercicios, con 15 huecos para escribir antes de enseñar nada (docs/loop/ronda-00.md).
 */
export const STEPS: StepId[] = ["palabras", "descubre", "lectura", "capsula", "practica", "dilo", "prueba"];
/** Práctica de más, fuera de la lección: nunca hace falta para avanzar. La repetición en días distintos la dan el repaso y el refuerzo. */
export const EXTRA_STEPS: StepId[] = ["escucha", "practica2"];
const applies = (unit: Unit, s: StepId): boolean =>
  (s !== "lectura" || (!!unit.readings?.length && !unit.reading_is_entry)) && (s !== "palabras" || !!unit.words?.length) && (s !== "dilo" || unit.productive !== false);
/** Los pasos de una lección: «Lectura» solo si tiene un texto asignado, «Palabras» solo si es de vocabulario y «Ahora tú» solo si la lección pide producir. */
export const stepsFor = (unit?: Unit): StepId[] => (unit ? STEPS.filter((s) => applies(unit, s)) : STEPS);
/** Los pasos de la lección más los de práctica extra (para saber si una dirección existe). */
export const allStepsFor = (unit?: Unit): StepId[] => [...stepsFor(unit), ...EXTRA_STEPS];
export const STEP_LABEL: Record<StepId, string> = {
  descubre: "Ejemplos", palabras: "Palabras", lectura: "Lectura", capsula: "Regla", practica: "Práctica", dilo: "Ahora tú", escucha: "Dictado y voz", practica2: "Más práctica", prueba: "Prueba de la lección",
};
export const PASS_RATIO = 0.8;
/** Con esto o más al primer intento en la primera práctica, la segunda es opcional. Criterio propio, no medido. */
export const SKIP_PRACTICE2_RATIO = 0.9;
/** Si hoy hace falta este paso para seguir: la segunda práctica deja de hacer falta cuando la primera salió con 90 % o más. */
export const needed = (p: UnitProgress, s: StepId) => !p.done[s] && !EXTRA_STEPS.includes(s);
/** Cierra la primera práctica: decide si la segunda es opcional. Repetirla no lo cambia, y si ya fallaste la prueba de la lección hacen falta las dos. */
export const applyPractice = (p: UnitProgress, correct: number, total: number): UnitProgress => ({ ...p, practica2Optional: !p.tries && total > 0 && correct / total >= SKIP_PRACTICE2_RATIO });

export const emptyProgress = (unitId: string): UnitProgress => ({ unitId, done: {}, testBest: null, completed: false });

/** Siguiente paso pendiente de una unidad (los pasos van en orden); null si está completada. */
export function nextStep(p: UnitProgress, unit?: Unit): StepId | null {
  if (p.completed) return null;
  return stepsFor(unit).find((s) => needed(p, s)) ?? null;
}

/** Tras terminar `step`, el paso que falta: tras reprobar la prueba y rehacer la práctica se vuelve a la prueba, no a «Ahora tú», que ya está hecho. */
export function followingStep(p: UnitProgress, step: StepId, unit: Unit): StepId | undefined {
  const steps = stepsFor(unit);
  if (!steps.includes(step)) return undefined;   // la práctica extra no lleva a ningún paso
  const rest = steps.slice(steps.indexOf(step) + 1);
  return rest.find((s) => needed(p, s)) ?? rest[0];
}

/** Unidad opcional (vocabulario ampliado): no cuenta para el examen de hito ni bloquea las demás. */
export const isOptional = (unit: Unit): boolean => unit.level.endsWith("+");

/** Dada por sabida con una prueba, sin estudiarla en la app. */
export const isPlaced = (p: UnitProgress): boolean => p.mastery === "ubicacion" || p.mastery === "comprobada";
/** La lección que entró primero al plan ya se estudió. */
export const closeWanted = (p: UnitProgress, now: Date): UnitProgress => { const { wanted, ...rest } = p; return wanted ? { ...rest, wantedDone: now.toISOString() } : p; };

export type UnitState = "completed" | "current" | "locked";
export type UnitView = { unit: Unit; state: UnitState; progress: UnitProgress; next: StepId | null; index: number; preview?: boolean; /** Abierta fuera del orden del camino (la pidió tu examen o es de un módulo que dejaste atrás): no bloquea nada. */ aside?: boolean };

/** Estado de cada unidad: la primera sin completar es la actual; las siguientes quedan bloqueadas. */
export function unitViews(course: Course, all: UnitProgress[], unlockAll: boolean = isPreview(), /** Lecciones de módulos que dejaste atrás. */ aside: ReadonlySet<string> = new Set()): UnitView[] {
  const byId = new Map(all.map((p) => [p.unitId, p]));
  const found = { core: false, optional: false };  // las unidades opcionales (nivel «A1+») van en su propia cadena y nunca bloquean el camino principal
  return course.units.map((unit, index) => {
    const progress = byId.get(unit.id) ?? emptyProgress(unit.id);
    const chain = isOptional(unit) ? "optional" : "core";
    let state: UnitState;
    if (!progress.completed && aside.has(unit.id)) return { unit, state: "current", progress, next: nextStep(progress, unit), index, preview: unlockAll, aside: true };
    if (progress.completed) state = "completed";
    else if (!found[chain] || unlockAll) { state = "current"; found[chain] = true; }
    else state = "locked";
    return { unit, state, progress, next: state === "current" ? nextStep(progress, unit) : null, index, preview: unlockAll };
  });
}

export const currentView = (views: UnitView[]): UnitView | undefined => views.find((v) => v.state === "current" && !v.aside && !isOptional(v.unit)) ?? views.find((v) => v.state === "current" && !v.aside);

/** Un paso solo se puede hacer si es el siguiente de la unidad actual (o repetir uno ya hecho de una unidad desbloqueada). */
export function canDoStep(view: UnitView, step: StepId): boolean {
  if (view.preview) return true; // modo de prueba: cualquier paso de cualquier unidad
  if (view.state === "locked") return false;
  if (view.state === "completed") return true;
  if (EXTRA_STEPS.includes(step)) return !!view.progress.done.practica;   // la práctica extra se abre al terminar la práctica de la lección
  const steps = stepsFor(view.unit);
  const idx = steps.indexOf(step);
  return idx >= 0 && steps.slice(0, idx).every((s) => !needed(view.progress, s));
}

export function markStep(p: UnitProgress, step: StepId, now: Date): UnitProgress {
  return { ...p, done: { ...p.done, [step]: p.done[step] ?? now.toISOString() } };
}

/**
 * Resultado de la prueba: ≥80 % completa la unidad; si no, hay que rehacer la práctica antes de reintentar. Cómo se completó la unidad
 * (`mastery`) no cambia al repasar: una unidad saltada por la prueba de ubicación sigue contando como saltada, para que su módulo no deje de
 * darse por saltado (y se bloqueen los siguientes) solo por haber vuelto a aprobar su prueba.
 */
export function applyTest(p: UnitProgress, correct: number, total: number, now: Date): { progress: UnitProgress; passed: boolean } {
  const ratio = total ? correct / total : 0;
  const best = Math.max(p.testBest ?? 0, ratio);
  if (ratio >= PASS_RATIO) {
    return { passed: true, progress: { ...closeWanted(p, now), tries: (p.tries ?? 0) + 1, testBest: best, done: { ...p.done, prueba: now.toISOString() }, completed: true, completedAt: now.toISOString(), mastery: p.mastery === "ubicacion" ? "ubicacion" : "prueba" } };
  }
  // Una lección ya aprobada no vuelve a «Prueba · pendiente» por repetirla y fallar (docs/loop/ronda-19-disenador.md, M1).
  if (p.completed) return { passed: false, progress: { ...p, tries: (p.tries ?? 0) + 1, testBest: best } };
  const { practica: _a, practica2: _b, prueba: _t, ...rest } = p.done;  // hay que rehacer la práctica
  return { passed: false, progress: { ...p, tries: (p.tries ?? 0) + 1, testBest: best, done: rest, practica2Optional: false } };
}

export function masterByPlacement(p: UnitProgress, now: Date): UnitProgress {
  const at = now.toISOString();
  return { ...p, done: Object.fromEntries([...STEPS, ...EXTRA_STEPS].map((s) => [s, at])), testBest: 1, completed: true, completedAt: at, mastery: "ubicacion" };
}

/** Comprobada con la prueba corta: cuenta como hecha y vuelve en los repasos. Sin pasos marcados: si después la fallas, se estudia entera. */
export const masterByCheck = (p: UnitProgress, now: Date): UnitProgress => ({ ...closeWanted(p, now), done: {}, testBest: p.testBest, completed: true, completedAt: now.toISOString(), mastery: "comprobada" });

export function summary(views: UnitView[]): { done: number; total: number; current?: UnitView } {
  const core = views.filter((v) => !isOptional(v.unit));
  return { done: core.filter((v) => v.state === "completed").length, total: core.length, current: currentView(views) };
}
