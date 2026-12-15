import type { DayProgress } from "./store";
import { readSummary } from "./leerMas";
import { totalSeconds, weekTotals } from "./strands";

/**
 * Ritmo de estudio frente a la meta. Las horas son una REFERENCIA (Cambridge English, guía del MCER 2013, para quien aprende inglés: A1 90–100,
 * A2 180–200, B1 350–400, B2 500–600 h guiadas acumuladas; el FSI da 600–750 h de clase para el italiano): no hay una cifra medida para hispanohablantes
 * con italiano. Se compara con las horas REALES de estudio activo de la app, no con las estimadas. El tiempo no es el nivel: lo decide el examen de hito.
 */
export const GOAL_MONTHS = [24, 18] as const;   // la meta del proyecto: B2 en 18–24 meses
const WEEKS_PER_MONTH = 52 / 12;
export const RECENT_WEEKS = 4;

export type Need = { months: number; hoursPerWeek: number; minutesPerDay: number };
export type Pace = {
  /** Horas reales de estudio activo en la app (todas las hebras, todos los días). */
  totalHours: number;
  /** Fecha del primer día con estudio. */
  since?: string;
  /** Promedio semanal de las últimas 4 semanas, en horas. */
  recentPerWeek: number;
  /** Lecturas terminadas en «Leer más» y sus palabras (cada lectura una vez). */
  read: { readings: number; words: number };
  /** Horas de referencia del nivel que estás cursando y de la meta (B2). */
  level?: { id: string; refHours: number };
  goal?: { id: string; refHours: number; needs: Need[]; /** Meses que faltarían al ritmo reciente (`undefined` si no estudiaste en 4 semanas). */ monthsAtRecentPace?: number };
};

/** Horas por semana que hacen falta para completar `remainingHours` en `months` meses. */
export function needFor(remainingHours: number, months: number): Need {
  const hoursPerWeek = Math.max(0, remainingHours) / (months * WEEKS_PER_MONTH);
  return { months, hoursPerWeek, minutesPerDay: (hoursPerWeek * 60) / 7 };
}

export function paceSummary(days: DayProgress[], today: string, levels: { id: string; ref_hours?: number }[], currentLevel: string, goalLevel = "B2"): Pace {
  const all: Record<string, number> = {};
  for (const d of days) for (const [k, v] of Object.entries(d.seconds ?? {})) all[k] = (all[k] ?? 0) + (v ?? 0);
  const totalHours = totalSeconds(all) / 3600;
  const studied = days.filter((d) => totalSeconds(d.seconds ?? {}) > 0).map((d) => d.date).sort();
  const recentPerWeek = totalSeconds(weekTotals(days, today, RECENT_WEEKS * 7)) / 3600 / RECENT_WEEKS;
  const ref = (id: string) => levels.find((l) => l.id === id)?.ref_hours;
  const lv = ref(currentLevel), goal = ref(goalLevel);
  const remaining = goal === undefined ? 0 : Math.max(0, goal - totalHours);
  const rs = readSummary(days);
  return {
    totalHours, since: studied[0], recentPerWeek, read: { readings: rs.ids.size, words: rs.words },
    level: lv === undefined ? undefined : { id: currentLevel, refHours: lv },
    goal: goal === undefined ? undefined : {
      id: goalLevel, refHours: goal, needs: GOAL_MONTHS.map((m) => needFor(remaining, m)),
      monthsAtRecentPace: recentPerWeek > 0 ? remaining / recentPerWeek / WEEKS_PER_MONTH : undefined,
    },
  };
}
