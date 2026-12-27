import type { Course, PackSentence, Unit } from "../content/load";
import type { Item } from "../generated/item";
import { isPlaced } from "./course";
import { lastDates } from "./strands";
import type { DayProgress, UnitProgress } from "./store";
import { writeItemOf } from "./write";

/**
 * Prueba diferida: el mismo curso, escrito desde el español, pero 14 días o más después de terminar cada unidad. Mide lo que queda en la
 * memoria, no lo que se acaba de ver (una prueba al cerrar la unidad mide sobre todo la memoria de trabajo). Escribe las frases que se
 * usaron en la prueba de la unidad y, cuando ya se vieron, las de su práctica, en otra tanda cada vez.
 */
export const DEFERRED_AFTER_DAYS = 14;   // una unidad entra a la prueba cuando lleva 14 días completada
export const DEFERRED_EVERY_DAYS = 14;   // y la prueba se ofrece de nuevo cada 14 días
export const DEFERRED_SIZE = 20;   // eran 10: con tan pocas, una frase movía la nota 10 puntos
export const DEFERRED_PER_UNIT = 2;
/** Marca en `DayProgress.stepsDone` de que hoy se hizo la prueba diferida (la fila del plan de Hoy). */
export const DIFERIDA_KEY = "diferida";

const DAY_MS = 86_400_000;
const eligible = (p: UnitProgress, now: Date) =>
  p.completed && !isPlaced(p) && !!p.completedAt && now.getTime() - new Date(p.completedAt).getTime() >= DEFERRED_AFTER_DAYS * DAY_MS;

/** Unidades que ya se pueden probar: completadas con la prueba (no por ubicación) hace 14 días o más y que se aprenden escribiendo. Las más antiguas primero. */
export function deferredUnits(course: Pick<Course, "units">, units: UnitProgress[], now: Date): Unit[] {
  const at = new Map(units.filter((p) => eligible(p, now)).map((p) => [p.unitId, p.completedAt!]));
  return course.units.filter((u) => at.has(u.id) && u.productive !== false).sort((a, b) => at.get(a.id)!.localeCompare(at.get(b.id)!));
}

/** Días con una prueba diferida hecha, en orden (para rotar las frases y para la tendencia). */
export const deferredDays = (days: DayProgress[]): DayProgress[] => days.filter((d) => (d.deferred?.n ?? 0) > 0).sort((a, b) => a.date.localeCompare(b.date));

/** Toca la prueba si hay unidades que probar y no se hizo una en los últimos 14 días. */
export function deferredDue(course: Pick<Course, "units">, units: UnitProgress[], days: DayProgress[], now: Date, today: string): boolean {
  if (deferredUnits(course, units, now).length === 0) return false;
  const recent = new Set(lastDates(today, DEFERRED_EVERY_DAYS));
  return !days.some((d) => recent.has(d.date) && (d.deferred?.n ?? 0) > 0);
}

/**
 * Hasta 20 frases para escribir, rotando entre las unidades: cada prueba arranca en otras unidades y otras frases que la anterior. Primero
 * una por unidad; si las unidades no alcanzan, una segunda frase de cada una (nunca más de dos). `nth` es el número de pruebas hechas antes.
 */
export function deferredItems(course: Pick<Course, "units">, sentences: PackSentence[], units: UnitProgress[], now: Date, nth: number, size = DEFERRED_SIZE): { item: Item; unit: Unit }[] {
  const pool = deferredUnits(course, units, now);
  if (!pool.length) return [];
  const byId = new Map(sentences.map((s) => [s.id, s]));
  const start = (nth * size) % pool.length;
  const out: { item: Item; unit: Unit }[] = [];
  const used = new Set<string>();
  for (let round = 0; round < DEFERRED_PER_UNIT && out.length < size; round++) {
    for (let i = 0; i < pool.length && out.length < size; i++) {
      const unit = pool[(start + i) % pool.length];
      const ids = [...unit.parts.prueba, ...unit.parts.practica];
      const s = ids.map((_, k) => byId.get(ids[(nth + k) % ids.length])).find((x): x is PackSentence => !!x?.es && !used.has(x.id));
      if (s) { used.add(s.id); out.push({ item: writeItemOf(s, unit.codes[0]), unit }); }
    }
  }
  return out;
}

/** Precisión de cada prueba diferida por fecha, para mostrar la tendencia. */
export const deferredTrend = (days: DayProgress[]): { date: string; ok: number; n: number; pct: number }[] =>
  deferredDays(days).map((d) => ({ date: d.date, ok: d.deferred!.ok, n: d.deferred!.n, pct: Math.round((100 * d.deferred!.ok) / d.deferred!.n) }));
