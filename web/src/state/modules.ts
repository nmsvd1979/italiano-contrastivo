import { INTERVIEW_ID } from "./interview";
import type { Course, CourseModule, Unit } from "../content/load";
import { emptyProgress, isOptional, nextStep, unitViews, type UnitView } from "./course";
import { hitoId } from "./milestone";
import { isPreview } from "./preview";
import type { Item } from "../generated/item";
import type { ContentPack } from "../content/load";
import type { UnitProgress } from "./store";
import { reserveChoiceItems, reserveItems, rotate, testItems } from "./steps";

/**
 * Módulos temáticos: una situación comunicativa (qué sabrás hacer) hecha de pasos propios y de lecciones (las unidades).
 * Orden dentro del módulo: Entrada → Lecciones → Salida → Fluidez → Cierre. El progreso de los pasos del módulo se guarda
 * en el mismo almacén de unidades con el id `mod:<id>` (como `hito:A1`).
 */
export type ModuleStepId = "entrada" | "textos" | "salida" | "fluidez" | "cierre";
export type ModuleNext = ModuleStepId | "capsulas";
export const MODULE_STEP_LABEL: Record<ModuleNext, string> = { entrada: "Entrada", capsulas: "Lecciones", textos: "Textos", salida: "Hablar y escribir", fluidez: "Soltura", cierre: "Prueba final" };
export const MODULE_PASS_RATIO = 0.8;
/** Forma de un id de módulo en las direcciones de la app: `m01` (A1), `a2m01` (A2)… */
export const MODULE_ID = String.raw`(?:[ab][12]m\d+|m\d+)`;
export const moduleProgressId = (m: CourseModule | string) => `mod:${typeof m === "string" ? m : m.id}`;

export type ModuleState = "completed" | "current" | "locked";
export type ModuleView = {
  module: CourseModule;
  /** Posición global en la ruta (0-based): mueve el tono, el dibujo y el sello; es estable mientras no se inserte un módulo antes. */
  index: number;
  /** Posición dentro de su nivel (1-based): «Módulo 1 de 10» de A2. */
  number: number;
  state: ModuleState;
  units: UnitView[];
  progress: UnitProgress;
  /** Siguiente paso del módulo (null si está completado o bloqueado). */
  next: ModuleNext | null;
  /** Estado de cada paso, en orden. */
  steps: { id: ModuleNext; done: boolean; open: boolean }[];
  /** Todo el módulo se saltó con la prueba de ubicación. */
  byPlacement: boolean;
  /** Lo dejaste atrás porque tu examen oficial cubre su nivel: sigue abierto, pero no es lo que toca. */
  aside?: boolean;
  preview?: boolean;
};

const hasProgress = (p: UnitProgress) => p.completed || Object.keys(p.done).length > 0;

/**
 * Estado de los módulos y de sus unidades. Las unidades de un módulo bloqueado, o de uno cuya Entrada aún no se hizo (si no empezaste ninguna
 * unidad suya), quedan bloqueadas; así el resto de la app (Hoy, pasos, ubicación) sigue usando solo vistas de unidad.
 */
export function moduleViews(course: Course, all: UnitProgress[], unlockAll: boolean = isPreview()): { modules: ModuleView[]; units: UnitView[] } {
  const modules = course.modules ?? [];
  const byId = new Map(all.map((p) => [p.unitId, p]));
  const left = new Set(modules.filter((m) => byId.get(moduleProgressId(m))?.skipped).map((m) => m.id));
  const base = unitViews(course, all, unlockAll, new Set(modules.filter((m) => left.has(m.id)).flatMap((m) => m.units)));
  if (!modules.length) return { modules: [], units: base };
  const byUnit = new Map(base.map((v) => [v.unit.id, v]));
  const out: ModuleView[] = [];
  const replaced = new Map<string, UnitView>();
  let previousDone = true;
  let previousLevel: string | undefined;
  const perLevel = new Map<string, number>();
  const hitoPassed = (level: string) => !!byId.get(hitoId(level))?.completed;
  const levelHasMilestone = (level: string) => course.levels.find((l) => l.id === level)?.milestone === true;
  modules.forEach((module, index) => {
    // El primer módulo de un nivel solo se abre con el hito del nivel anterior aprobado (si ese nivel lo declara).
    const crossing = previousLevel !== undefined && previousLevel !== module.level;
    const levelGate = unlockAll || !crossing || !levelHasMilestone(previousLevel!) || hitoPassed(previousLevel!) || modules.some((m) => m.level === previousLevel && left.has(m.id));
    const number = (perLevel.get(module.level) ?? 0) + 1;
    perLevel.set(module.level, number);
    const units = module.units.map((id) => byUnit.get(id)).filter((v): v is UnitView => !!v);
    const progress = byId.get(moduleProgressId(module)) ?? emptyProgress(moduleProgressId(module));
    const byPlacement = units.length > 0 && units.every((v) => v.progress.mastery === "ubicacion");
    const capsulasDone = units.every((v) => v.progress.completed);
    const started = units.some((v) => hasProgress(v.progress) && v.progress.mastery !== "comprobada" && !v.progress.wanted && !v.progress.wantedDone);   // saber una lección, o estudiarla antes por tu examen, no salta la Entrada
    const entradaGates = !started && !progress.done.entrada;       // sin progreso previo, la Entrada abre las lecciones
    const skipped = left.has(module.id);
    const completed = (byPlacement || progress.completed || (skipped && capsulasDone)) && levelGate;   // un módulo de un nivel aún cerrado no cuenta como hecho aunque sus unidades se hayan saltado
    const unlocked = unlockAll || skipped || (previousDone && levelGate);
    const done = (id: ModuleNext) => (id === "capsulas" ? capsulasDone : !!progress.done[id as ModuleStepId]) || completed;
    const order: ModuleNext[] = ["entrada", "capsulas", ...((module.extra_readings ?? []).length > 0 ? ["textos" as const] : []), "salida", "fluidez", "cierre"];   // «Textos reales» solo en los módulos que traen textos
    const required = (id: ModuleNext) => id !== "entrada" || entradaGates || !!progress.done.entrada;   // si ya empezaste unidades, la Entrada es recomendada pero no bloquea
    const steps = order.map((id, i) => ({ id, done: done(id), open: unlockAll || (unlocked && (completed || order.slice(0, i).filter(required).every(done))) }));
    const state: ModuleState = completed ? "completed" : unlocked ? "current" : "locked";
    const next: ModuleNext | null = completed || !unlocked ? null : (steps.find((st) => !st.done && required(st.id))?.id ?? null);
    out.push({ module, index, number, state, units, progress, next, steps, byPlacement, preview: unlockAll, ...(skipped && !completed ? { aside: true } : {}) });
    // Gating de unidades: bloqueadas si el módulo está bloqueado o si falta la Entrada que las abre.
    for (const v of units) {
      if (v.progress.completed || v.aside) continue;
      if ((!unlocked && !unlockAll) || (entradaGates && !unlockAll)) replaced.set(v.unit.id, { ...v, state: "locked", next: null });
    }
    previousDone = completed || skipped;
    previousLevel = module.level;
  });
  // Con módulos definidos, una unidad que no está en ninguno (A2, B1…) no se ofrece: la ruta es el único camino. Las opcionales («A1+») siguen libres.
  const inModule = new Set(modules.flatMap((m) => m.units));
  if (!unlockAll) for (const v of base) if (!inModule.has(v.unit.id) && !v.progress.completed && !isOptional(v.unit)) replaced.set(v.unit.id, { ...v, state: "locked", next: null });
  // Tras bloquear unidades hay que mantener la regla «una sola unidad actual por cadena»: si la actual quedó bloqueada, ninguna otra del núcleo se abre.
  const units = base.map((v) => replaced.get(v.unit.id) ?? v);
  const firstLockedCurrent = base.findIndex((v) => replaced.has(v.unit.id) && v.state === "current" && !v.aside && !v.unit.level.endsWith("+"));
  const gated = firstLockedCurrent < 0 ? units : units.map((v, i) => (i > firstLockedCurrent && v.state === "current" && !v.aside && !v.unit.level.endsWith("+") && !unlockAll ? { ...v, state: "locked" as const, next: null } : v));
  // Las que pidió tu examen o tu prueba corta se abren aunque su módulo todavía no toque.
  const opened = gated.map((v) => (v.state === "locked" && v.progress.wanted ? { ...v, state: "current" as const, next: nextStep(v.progress, v.unit), aside: true } : v));
  const now = new Map(opened.filter((v) => v.aside).map((v) => [v.unit.id, v]));
  return { modules: now.size ? out.map((m) => ({ ...m, units: m.units.map((v) => now.get(v.unit.id) ?? v) })) : out, units: opened };
}

/** El módulo actual: el primero con estado «current». */
export const currentModule = (views: ModuleView[]): ModuleView | undefined => views.find((m) => m.state === "current" && !m.aside);

/** Resultado del cierre: ≥80 % completa el módulo; si no, hay que repetir la Salida y la Fluidez antes de reintentar. */
export function applyModuleTest(p: UnitProgress, correct: number, total: number, now: Date): { progress: UnitProgress; passed: boolean } {
  const ratio = total ? correct / total : 0;
  const best = Math.max(p.testBest ?? 0, ratio);
  const at = now.toISOString();
  if (ratio >= MODULE_PASS_RATIO) return { passed: true, progress: { ...p, tries: (p.tries ?? 0) + 1, testBest: best, done: { ...p.done, cierre: at }, completed: true, completedAt: at, mastery: "prueba" } };
  return { passed: false, progress: { ...p, tries: (p.tries ?? 0) + 1, testBest: best } };
}

export const markModuleStep = (p: UnitProgress, step: ModuleStepId, now: Date): UnitProgress => ({ ...p, done: { ...p.done, [step]: p.done[step] ?? now.toISOString() } });

/** Resumen para la ruta: módulos completados y total. */
export const moduleSummary = (views: ModuleView[]) => ({ done: views.filter((m) => m.state === "completed").length, total: views.length });

/** Fluidez en dos partes: volver a oír el texto (`fluidez:escucha`) y contar el tema tres veces en menos tiempo (la marca del paso `fluidez`). */
export const fluidezKey = (part: "escucha") => `fluidez:${part}`;

/** Marca de un texto real leído, en el progreso del módulo (`done`); el paso «Textos reales» se completa con todas. */
export const textoKey = (id: string) => `texto:${id}`;
export const textosMissing = (m: CourseModule, p: UnitProgress): string[] => (m.extra_readings ?? []).filter((id) => !p.done[textoKey(id)]);

/** Partes de la Salida: al menos una práctica hablada (juego de roles o tarea oral, si el módulo la tiene) y un mensaje escrito tuyo. */
export type SalidaPart = "habla" | "escritura";
export const salidaKey = (part: SalidaPart | string) => `salida:${part}`;
/** Cada juego de rol o tarea oral del módulo tiene su marca; la parte «habla» se da por hecha (`salida:habla`) cuando están todas. */
export const hablaKey = (itemId: string) => `salida:habla:${itemId}`;
/** Juegos de rol, tareas orales y la ronda de preguntas por voz (auditoría 2026-11-25: interacción sin guion). */
/** Práctica hablada que se dio por hecha sin grabar nada: la app no puede saber si hablaste, y lo dice. */
export const unvoicedKey = (itemId: string) => `sinvoz:${itemId}`;
export const hablaItems = (m: CourseModule): string[] => [...m.roleplays, ...m.tasks, INTERVIEW_ID];
/** Juegos de rol y tareas orales que faltan (con la marca general `salida:habla` de antes, ninguno). */
export const hablaMissing = (m: CourseModule, p: UnitProgress): string[] => (p.done[salidaKey("habla")] ? [] : hablaItems(m).filter((id) => !p.done[hablaKey(id)]));
export function salidaMissing(m: CourseModule, p: UnitProgress): SalidaPart[] {
  const speaks = hablaItems(m).length > 0;
  const out: SalidaPart[] = [];
  if (speaks && hablaMissing(m, p).length > 0) out.push("habla");   // por práctica: así una marca suelta (p. ej. la ronda ya hecha) también cuenta
  if (!p.done[salidaKey("escritura")]) out.push("escritura");
  return out;
}

export const MODULE_TEST_MAX = 20;
export const MODULE_TEST_PER_UNIT = 2;
export const MODULE_TEST_OWN = 16;
export const MODULE_TEST_REVIEW = 4;
/**
 * Prueba de cierre: de cada lección, frases de su reserva (que no viste practicando ni escribiste en la prueba de la lección), mezcladas entre
 * unidades; se escribe desde el español. Son 20 en total (con 8 frases, una sola falla ya decidía el 80 %): hasta 16 del módulo y, desde el segundo módulo
 * del nivel, hasta 4 de los dos módulos anteriores: lo visto vuelve. Solo si la reserva no alcanza se completa con frases de la prueba de la
 * lección. Cada reintento (`attempt`) empieza en otra frase.
 */
export function moduleTestItems(view: ModuleView, pack: ContentPack, attempt = 0): Item[] {
  const mods = pack.course.modules ?? [], at = mods.findIndex((m) => m.id === view.module.id);
  const before = mods.slice(0, Math.max(0, at)).filter((m) => m.level === view.module.level).slice(-2);
  // El primer módulo de un nivel no tiene qué repasar: sus 20 frases son propias. Un módulo de 2 o 3 lecciones necesita más de 4 por lección
  // para acercarse a 16 (antes se quedaba en 12): toma la reserva entera (5), sin tocar las frases ya escritas en la prueba de la lección.
  const own = MODULE_TEST_OWN + (before.length ? 0 : MODULE_TEST_REVIEW);
  const perUnit = Math.min(5, Math.max(MODULE_TEST_PER_UNIT, Math.ceil(own / Math.max(1, view.units.length))));
  const reserveOf = (unit: Unit) => (unit.productive === false ? reserveChoiceItems(unit, pack) : reserveItems(unit, pack));
  const pools = view.units.map((v) => [...rotate(reserveOf(v.unit), attempt), ...rotate(testItems(v.unit, pack), attempt)].slice(0, perUnit));
  const out: Item[] = [];
  for (let round = 0; round < perUnit && out.length < own; round++) {
    for (const pool of pools) if (pool[round] && out.length < own) out.push(pool[round]);
  }
  // Repaso: una frase de la reserva de cada una de las últimas lecciones de los dos módulos anteriores del mismo nivel (la que el Cierre de ese
  // módulo no trajo en su primer intento).
  const units = new Map(pack.course.units.map((u) => [u.id, u]));
  const used = new Set(out.map((i) => i.id));
  const review: Item[] = [];
  for (let k = 0; review.length < MODULE_TEST_REVIEW && k < 4; k++) {
    for (const m of before) {
      const unit = units.get(m.units[m.units.length - 1 - k] ?? "");
      const reserved = unit ? reserveOf(unit) : [];
      const pool = reserved.length || !unit ? reserved : testItems(unit, pack);   // sin reserva (unidad corta), una frase de su prueba
      const pick = pool.length ? pool[(pool.length - 1 - attempt % pool.length + pool.length) % pool.length] : undefined;
      if (pick && !used.has(pick.id) && review.length < MODULE_TEST_REVIEW) { review.push(pick); used.add(pick.id); }
    }
  }
  out.push(...review);
  // El Cierre de un módulo con relatos incluye uno (cambia en cada reintento): mide el contraste passato prossimo / imperfetto en un texto.
  const relatos = view.units.flatMap((v) => pack.readingItems?.[`${v.unit.id}:relatos`] ?? []);
  if (relatos.length) out.push(relatos[attempt % relatos.length]);
  return out;
}

/** Marca de un audio o video externo ya oído, en el progreso del módulo. No abre ni cierra nada. */
export const audioKey = (linkId: string) => `audio:${linkId}`;
export const linksHeard = (links: { id: string }[], p: UnitProgress): number => links.filter((l) => p.done[audioKey(l.id)]).length;
