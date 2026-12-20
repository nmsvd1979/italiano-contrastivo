import { STEP_LABEL, stepsFor } from "./course";
import { STRAND_OF_STEP, type Strand } from "./strands";
import { MODULE_STEP_LABEL, moduleProgressId, type ModuleStepId } from "./modules";
import { NEW_WORDS_PER_DAY, REVIEW_CAP, type TodayPlan } from "./session";
import { localDate, type DayProgress, type StepId, type UnitProgress } from "./store";
import { stepSeconds } from "./steps";
import type { ContentPack } from "../content/load";
import { estimateSeconds, type Samples } from "./timing";
import type { WeakSpot } from "./weak";
import { LANG_LABEL, suggestExternal } from "./library";
import { DEFERRED_AFTER_DAYS, DIFERIDA_KEY, DEFERRED_SIZE } from "./deferred";
import { freeReadings, readingWordCount } from "./leerMas";

export type BlockKey = "repaso" | "lectura" | "gimnasio" | "voz";
export const BLOCKS: Record<BlockKey, { n: string; title: string; color: string }> = {
  repaso: { n: "①", title: "Repaso", color: "var(--b1)" },
  gimnasio: { n: "②", title: "Gimnasio sintáctico", color: "var(--b2)" },
  voz: { n: "③", title: "Sonidos y voz", color: "var(--b3)" },
  lectura: { n: "④", title: "Lectura y reconstrucción", color: "var(--b4)" },
};
/** Qué bloque de la sesión de las fuentes trabaja cada paso de la unidad. */
export const BLOCK_OF_STEP: Record<StepId, BlockKey> = { descubre: "lectura", palabras: "repaso", lectura: "lectura", capsula: "gimnasio", practica: "gimnasio", escucha: "voz", practica2: "gimnasio", prueba: "gimnasio" };

/** Qué bloque de la sesión trabaja cada paso propio de un módulo. */
export const BLOCK_OF_MODULE_STEP: Record<ModuleStepId, BlockKey> = { entrada: "lectura", textos: "lectura", salida: "voz", fluidez: "voz", cierre: "gimnasio" };

/** Hebra de cada paso propio de un módulo (el cierre es una prueba: produce). */
export const STRAND_OF_MODULE_STEP: Record<ModuleStepId, Strand> = { entrada: "entrada", textos: "entrada", salida: "salida", fluidez: "fluidez", cierre: "salida" };

/** Las tres secciones de «Hoy» (2026-12-17): aprender la lengua, entender italiano real y ganar fluidez. */
export type PlanSection = "aprender" | "entender" | "fluidez";
export const SECTION_LABEL: Record<PlanSection, string> = { aprender: "Aprender la lengua", entender: "Entender italiano real", fluidez: "Ganar fluidez" };
/** En qué sección va una fila del plan: lo que sigue la ruta (repaso, unidad, módulo) aprende; «Italiano real» entiende; lectura y habla dan fluidez. */
export const sectionOf = (b: { label: string }): PlanSection => (b.label === "Italiano real" ? "entender" : b.label === "Lectura fácil" || b.label === "Habla" ? "fluidez" : "aprender");

export type SessionBlock = { key: BlockKey; strand: Strand; label: string; title: string; subtitle: string; seconds: number; href: string; done: boolean; step?: StepId };

/** Marca en `DayProgress.stepsDone` del tiempo registrado hoy con italiano real (la fila «Italiano real» de Hoy). */
export const EXTERNA_KEY = "externa";
/** Minutos sugeridos de italiano real fuera de la app: la exposición a italiano auténtico es lo que más falta (to be, 2026-12-15). */
export const EXTERNA_MINUTES = 10;

/** Marca en `DayProgress.stepsDone` de «Hablar» de hoy (TalkRun con el tema de tu módulo). Sus segundos suman a «Fluidez» como siempre. */
export const HABLA_KEY = "habla-diaria";

/** Marca en `DayProgress.stepsDone` de la tanda de «Lo que más te cuesta» (el Refuerzo del plan de hoy). */
export const REFUERZO_KEY = "refuerzo";
/** Qué se hace en cada paso de la unidad, en pocas palabras (la fila de Hoy). */
export const STEP_HINT: Record<StepId, string> = {
  descubre: "Ejemplos reales y el punto clave", palabras: "El vocabulario de la lección", lectura: "Un texto corto para entender", capsula: "La regla en pocos minutos",
  practica: "Ejercicios de la lección", escucha: "Dictado y repetir en voz alta", practica2: "Más ejercicios, con otras frases", prueba: "Escribe las frases desde el español",
};

/**
 * El plan de hoy, por contenido y no por tiempo: el repaso, el refuerzo (si hay temas débiles) y TODOS los pasos que faltan de tu lección
 * (o el paso propio del módulo). Los pasos ya hechos hoy se muestran como hechos. El orden respeta el ciclo de la unidad
 * (descubrir → practicar → escuchar → probar). El tiempo no recorta nada: los minutos son solo una referencia.
 */
function planCore(input: { plan: TodayPlan; day: DayProgress; pack: ContentPack; samples?: Samples; weak?: WeakSpot[]; /** Toca la prueba diferida (hay unidades con 14 días o más y no se hizo una en 14 días). */ deferredDue?: boolean; /** Progreso guardado de unidades y módulos: para marcar con ✓ todo lo hecho hoy. */ units?: UnitProgress[] }): SessionBlock[] {
  const { plan, day, pack, samples = {}, weak = [], deferredDue = false } = input;
  const pending = plan.review.due + plan.review.newAvailable;
  const work = pending + plan.review.filler;
  const blocks: SessionBlock[] = [{
    key: "repaso", strand: "foco", label: "Repaso", title: BLOCKS.repaso.title, seconds: plan.review.seconds, href: "#/repaso", done: work === 0 || (day.reviewsDone > 0 && (pending === 0 || day.reviewsDone >= REVIEW_CAP)),   // una tanda completa (12) cierra el bloque aunque queden más vencidas: vuelven mañana
    subtitle: pending > 0 ? `Hay repaso pendiente${plan.review.filler ? " + práctica de unidades anteriores" : ""}${plan.review.waitingWords ? ` · ${plan.review.waitingWords} palabras nuevas esperan a los próximos días${plan.review.newWordsCap && plan.review.newWordsCap > NEW_WORDS_PER_DAY ? ` (hoy se abren hasta ${plan.review.newWordsCap}, porque tienes muchas esperando)` : ""}` : ""}` : plan.review.filler ? "Práctica de recuperación de unidades anteriores" : "No tienes repasos pendientes ahora.",
  }];
  if (weak.length > 0) {
    blocks.push({
      key: "gimnasio", strand: "foco", label: "Refuerzo", title: BLOCKS.gimnasio.title, seconds: 10 * estimateSeconds("choice", samples), href: "#/debiles",
      done: (day.stepsDone ?? []).includes(REFUERZO_KEY), subtitle: "Lo que más te cuesta: 10 frases",
    });
  }
  if (deferredDue || (day.stepsDone ?? []).includes(DIFERIDA_KEY)) {
    blocks.push({
      key: "gimnasio", strand: "salida", label: "Prueba diferida", title: BLOCKS.gimnasio.title, seconds: DEFERRED_SIZE * estimateSeconds("translate", samples), href: "#/diferida",
      done: (day.stepsDone ?? []).includes(DIFERIDA_KEY), subtitle: `${DEFERRED_SIZE} frases de unidades que terminaste hace ${DEFERRED_AFTER_DAYS} días o más`,
    });
  }
  blocks.push(...doneTodayBlocks(input));
  const unit = plan.unit?.view.unit;
  if (!unit && plan.module) {   // la sesión del día es un paso propio del módulo (Entrada, Salida, Fluidez o Cierre)
    const { view, step, seconds } = plan.module;
    blocks.push({ key: BLOCK_OF_MODULE_STEP[step], strand: STRAND_OF_MODULE_STEP[step], label: MODULE_STEP_LABEL[step], title: BLOCKS[BLOCK_OF_MODULE_STEP[step]].title, subtitle: `Módulo ${view.number} · ${MODULE_STEP_LABEL[step]}`, seconds, href: `#/modulo/${view.module.id}/${step}`, done: false });
    return blocks;
  }
  if (!unit && plan.milestone && !plan.milestone.passed) {   // todos los módulos hechos: el siguiente tramo del camino es el examen de hito
    blocks.push({ key: "gimnasio", strand: "salida", label: `Examen de nivel ${plan.milestone.level}`, title: BLOCKS.gimnasio.title, subtitle: "La prueba de todo el nivel", seconds: 30 * 60, href: `#/hito/${plan.milestone.level}`, done: false });
    return blocks;
  }
  if (!unit || !plan.unit) return blocks;
  const steps = stepsFor(unit);
  const start = steps.indexOf(plan.unit.step);
  for (const step of steps.slice(start)) {
    if (plan.unit.view.progress.done[step]) continue;
    blocks.push({ key: BLOCK_OF_STEP[step], strand: STRAND_OF_STEP[step], label: STEP_LABEL[step], step, title: BLOCKS[BLOCK_OF_STEP[step]].title, subtitle: STEP_HINT[step], seconds: stepSeconds(unit, step, pack, samples), href: `#/unidad/${unit.id}/${step}`, done: false });
  }
  return blocks;
}

const MODULE_STEPS: ModuleStepId[] = ["entrada", "textos", "salida", "fluidez", "cierre"];

/**
 * Todo paso de lección o de módulo terminado hoy, con ✓ y en el orden en que se hizo (también los de una lección o un módulo que ya
 * quedó atrás: antes desaparecían de Hoy al pasar al siguiente). Cuenta como de hoy si se registró hoy en `stepsDone` (`unidad:paso`,
 * también al repetirlo) o si su fecha es de hoy y hoy se trabajó en esa unidad o módulo (así no salen las que salta la ubicación).
 */
function doneTodayBlocks(input: { plan: TodayPlan; day: DayProgress; pack: ContentPack; samples?: Samples; units?: UnitProgress[] }): SessionBlock[] {
  const { plan, day, pack, samples = {} } = input;
  const progs = new Map((input.units ?? []).map((p) => [p.unitId, p] as const));
  if (plan.unit) progs.set(plan.unit.view.unit.id, plan.unit.view.progress);
  if (plan.module) progs.set(moduleProgressId(plan.module.view.module), plan.module.view.progress);
  const keys = new Set(day.stepsDone ?? []);
  const touched = (id: string) => [...keys].some((k) => k.startsWith(`${id}:`));
  const today = (iso?: string) => !!iso && localDate(new Date(iso)) === day.date;
  const isDone = (id: string, step: string, p: UnitProgress) => !!p.done[step] && (keys.has(`${id}:${step}`) || (today(p.done[step]) && touched(id)));
  const rows: { at: string; b: SessionBlock }[] = [];
  for (const [id, p] of progs) {
    if (id.startsWith("mod:")) {
      const m = pack.course.modules?.find((x) => moduleProgressId(x) === id);
      if (!m) continue;
      for (const step of MODULE_STEPS) {
        if (!isDone(id, step, p)) continue;
        const key = BLOCK_OF_MODULE_STEP[step];
        rows.push({ at: p.done[step]!, b: { key, strand: STRAND_OF_MODULE_STEP[step], label: MODULE_STEP_LABEL[step], title: BLOCKS[key].title, subtitle: `Hecho hoy · ${m.title}`, seconds: 0, href: `#/modulo/${m.id}/${step}`, done: true } });
      }
      continue;
    }
    const u = pack.course.units.find((x) => x.id === id);
    if (!u) continue;
    const doneSteps = stepsFor(u).filter((s) => isDone(id, s, p));
    if (p.completed && u.id !== plan.unit?.view.unit.id && doneSteps.length > 0) {   // lección terminada que ya quedó atrás: una sola fila, no una por paso
      const at = doneSteps.map((s) => p.done[s]!).sort().at(-1)!;
      rows.push({ at, b: { key: "gimnasio", strand: "salida", label: "Lección terminada", title: BLOCKS.gimnasio.title, subtitle: `Hecho hoy · ${u.title}`, seconds: 0, href: `#/unidad/${u.id}/prueba`, done: true } });
      continue;
    }
    for (const step of doneSteps) {
      rows.push({ at: p.done[step]!, b: { key: BLOCK_OF_STEP[step], strand: STRAND_OF_STEP[step], label: STEP_LABEL[step], step, title: BLOCKS[BLOCK_OF_STEP[step]].title, subtitle: u.id === plan.unit?.view.unit.id ? "Hecho hoy" : `Hecho hoy · ${u.title}`, seconds: stepSeconds(u, step, pack, samples), href: `#/unidad/${u.id}/${step}`, done: true } });
    }
  }
  return rows.sort((a, b) => a.at.localeCompare(b.at)).map((r) => r.b);
}

/** Módulo que contiene una unidad (para el tema de «Hablar» de hoy). */
const moduleOf = (course: { modules?: { id: string; units: string[] }[] }, unitId?: string) => (unitId ? course.modules?.find((m) => m.units.includes(unitId))?.id : undefined);

/**
 * «Ganar fluidez» de cada día (plan de Hoy, 2026-12-17): una lectura fácil de tu nivel (la siguiente que no hayas leído; si ya las leíste
 * todas, vuelves a una) y «Hablar» con el tema de tu módulo. Solo lo que se mide dentro de la app; hablar fuera no se cuenta aquí.
 */
export function fluidezBlocks(input: { pack: ContentPack; day: DayProgress; level: string; moduleId?: string; readSet: Set<string> }): SessionBlock[] {
  const { pack, day, level, moduleId, readSet } = input;
  const free = freeReadings(pack).filter((r) => r.level === level.replace("+", ""));
  const todayRead = new Set((day.freeRead ?? []).map((x) => x.id));
  const pool = free.length ? free : freeReadings(pack);
  // La de hoy es la que ya leíste hoy (queda hecha) o, si no, la siguiente que no has leído; si ya leíste todas, vuelves a una.
  const readToday = pool.find((r) => todayRead.has(r.id));
  const next = readToday ?? pool.find((r) => !readSet.has(r.id)) ?? pool[0];
  const out: SessionBlock[] = [];
  if (next) {
    out.push({ key: "lectura", strand: "fluidez", label: "Lectura fácil", title: BLOCKS.lectura.title, seconds: Math.round(readingWordCount(next) / 100 * 60), href: `#/leer/${next.id}`,
      done: todayRead.has(next.id), subtitle: `«${next.title}» · ${readingWordCount(next)} palabras que ya conoces` });
  }
  if (moduleId) {
    out.push({ key: "voz", strand: "fluidez", label: "Habla", title: BLOCKS.voz.title, seconds: 3 * 60, href: `#/habla/${moduleId}`,
      done: (day.stepsDone ?? []).includes(HABLA_KEY), subtitle: "Cuenta en voz alta el tema de tu módulo: se graba y se mide" });
  }
  return out;
}

/**
 * El plan de hoy (ver `planCore`), más 10 minutos de italiano real (oír o leer) y las dos filas de «Ganar fluidez». Cada fila se marca
 * como hecha al registrar su tiempo dentro de la app. Hablar fuera de la app no se cuenta.
 */
export function planSession(input: Parameters<typeof planCore>[0] & { /** Ids de las lecturas fáciles ya terminadas (para elegir la siguiente). */ readIds?: Set<string> }): SessionBlock[] {
  const blocks = planCore(input);
  const level = input.plan.place?.level ?? input.plan.unit?.view.unit.level ?? "A1";
  const pick = suggestExternal(input.pack.library ?? [], level, input.day.date);   // una propuesta concreta del día
  blocks.push({
    key: "lectura", strand: "entrada", label: "Italiano real", title: BLOCKS.lectura.title, seconds: EXTERNA_MINUTES * 60, href: pick ? `#/real/${pick.id}` : "#/real",
    done: (input.day.stepsDone ?? []).includes(EXTERNA_KEY),
    subtitle: pick ? `Hoy: ${pick.title} · ${EXTERNA_MINUTES} min (${LANG_LABEL[pick.lang]})` : `${EXTERNA_MINUTES} minutos de oír o leer italiano de verdad`,
  });
  const moduleId = input.plan.place?.view.module.id ?? input.plan.module?.view.module.id ?? moduleOf(input.pack.course, input.plan.unit?.view.unit.id);
  blocks.push(...fluidezBlocks({ pack: input.pack, day: input.day, level, moduleId, readSet: input.readIds ?? new Set() }));
  return blocks;
}
