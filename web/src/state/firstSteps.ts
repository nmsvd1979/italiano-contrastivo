import type { FirstSteps } from "../content/load";
import { emptyProgress } from "./course";
import { updateDayStrict } from "./attempts";
import { type DayMinutes, localDate, type Store, type UnitProgress } from "./store";
import type { WeekRow } from "./weekplan";

/** «Primeros pasos»: lo que va antes del módulo 1 para quien no sabe nada. Su avance es una unidad más, con una marca por lección. */
export const FIRST_ID = "inicio";
export const VIDEO_PART = "video";
export const VIDEO_MINUTES = 6;

export type FirstPart = { id: string; title: string; sub: string; minutes: number };
export const firstParts = (first: FirstSteps, video?: { title: string; about_es?: string }): FirstPart[] => [
  ...first.lessons.map(({ id, title, sub, minutes }) => ({ id, title, sub, minutes })),
  ...(video ? [{ id: VIDEO_PART, title: `Video: ${video.title}`, sub: video.about_es ?? "", minutes: VIDEO_MINUTES }] : []),
];

/** ¿Hoy toca «Primeros pasos»? Solo si no hay otro avance: a quien ya empezó el curso no se le cierra nada. */
export const firstStepsPending = (units: UnitProgress[], first?: FirstSteps | null): boolean =>
  !!first && !units.some((u) => u.unitId === FIRST_ID && u.completed) && units.every((u) => u.unitId === FIRST_ID);

/** Marca una lección (o el video). Con todas hechas, la etapa queda terminada y se abre el módulo 1. */
export async function finishFirstPart(store: Store, parts: FirstPart[], id: string, now: Date): Promise<void> {
  const p = (await store.getUnit(FIRST_ID)) ?? emptyProgress(FIRST_ID), at = now.toISOString();
  const done = { ...p.done, [id]: p.done[id] ?? at };
  const all = parts.every((x) => done[x.id]);
  await store.putUnit({ ...p, done, completed: p.completed || all, ...(all && !p.completed ? { completedAt: at } : {}) });
  await updateDayStrict(store, now, (day) => { const k = `${FIRST_ID}:${id}`, s = day.stepsDone ?? []; return s.includes(k) ? day : { ...day, stepsDone: [...s, k] }; });
}
/** «Ya sé saludar y presentarme»: se abre el módulo 1 sin contar nada como estudiado. */
export const skipFirstSteps = async (store: Store, now: Date): Promise<void> =>
  store.putUnit({ ...((await store.getUnit(FIRST_ID)) ?? emptyProgress(FIRST_ID)), completed: true, completedAt: now.toISOString(), mastery: "ubicacion" });

/** Las sesiones de hoy: lo hecho hoy y, en orden, lo que cabe en el tiempo elegido (siempre al menos una). Lo demás va en `later`. */
export function firstRows(parts: FirstPart[], p: UnitProgress | undefined, minutes: DayMinutes, today: string): { rows: WeekRow[]; later: FirstPart[] } {
  const at = (id: string) => p?.done[id], rows: WeekRow[] = [], later: FirstPart[] = [];
  let total = 0, open = 0;
  for (const x of parts) {
    const done = !!at(x.id);
    if (done && localDate(new Date(at(x.id)!)) !== today) continue;
    if (!done && (later.length || (open > 0 && total + x.minutes > minutes + 2))) { later.push(x); continue; }
    total += x.minutes;
    rows.push({ id: x.id, kind: x.id === VIDEO_PART ? "entender" : x.id === "dialogo" ? "producir" : "estudiar", label: x.title, subtitle: done ? "Hecho hoy" : x.sub, minutes: x.minutes, href: `#/primeros-pasos/${x.id}`, done, ...(!done && open > 0 ? { after: true } : {}) });
    if (!done) open++;
  }
  return { rows, later };
}
