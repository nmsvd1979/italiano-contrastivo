import type { Item } from "../generated/item";
import { localDate, type DayProgress, type ItemAnswer, type Store } from "./store";

/** Primeros intentos de un tema en un día: aciertos y total. */
export type Attempts = Record<string, { ok: number; n: number }>;

/** Suma un primer intento (acierto o fallo) de un tema al día. Pura: no muta. */
export function recordAttempt(day: DayProgress, code: string, correct: boolean): DayProgress {
  const prev = day.attempts?.[code];
  return { ...day, attempts: { ...day.attempts, [code]: { ok: (prev?.ok ?? 0) + (correct ? 1 : 0), n: (prev?.n ?? 0) + 1 } } };
}

/** Suma al día el primer intento de un ejercicio concreto. Pura: no muta. */
export function recordAnswer(day: DayProgress, item: Item, correct: boolean, seconds?: number): DayProgress {
  const options = (item as { options?: unknown[] }).options;
  const answer: ItemAnswer = { id: item.id, t: item.type ?? "", ok: correct,
    ...(seconds !== undefined ? { s: Math.round(seconds * 10) / 10 } : {}), ...(item.type === "choice_l1_distractor" && options ? { n: options.length } : {}) };
  return { ...day, answers: [...(day.answers ?? []), answer] };
}

const chains = new WeakMap<Store, Promise<void>>();

/**
 * Lee el día de `now`, le aplica `fn` y lo guarda. Las llamadas sobre el mismo almacén se encadenan, para que el tiempo medido y los
 * intentos (que escriben el mismo día) no se pisen. Un fallo de guardado no rompe el estudio ni la cola.
 */
export function updateDay(store: Store, now: Date, fn: (d: DayProgress) => DayProgress): Promise<void> {
  return updateDayStrict(store, now, fn).catch(() => undefined);   // sin almacenamiento: se pierde esta anotación, no el estudio
}

/** Igual que `updateDay` (misma cola, así que no se pisan), pero un fallo de guardado llega a quien llama. La cola sigue. */
export function updateDayStrict(store: Store, now: Date, fn: (d: DayProgress) => DayProgress): Promise<void> {
  const run = (chains.get(store) ?? Promise.resolve()).then(async () => { await store.putDay(fn(await store.getDay(localDate(now)))); });
  chains.set(store, run.catch(() => undefined));
  return run;
}

/** Anota un primer intento en un tema por su código de error. */
export function trackAttemptCode(store: Store, code: string, correct: boolean, now = new Date()): Promise<void> {
  return updateDay(store, now, (d) => recordAttempt(d, code, correct));
}

/** Anota el primer intento de un ejercicio: en su tema (`target_error_codes[0]`, si lo tiene) y en el registro por ejercicio del día. */
export function trackAttempt(store: Store, item: Item, correct: boolean, now = new Date(), seconds?: number): Promise<void> {
  const code = (item as { target_error_codes?: string[] }).target_error_codes?.[0];
  return updateDay(store, now, (d) => recordAnswer(code ? recordAttempt(d, code, correct) : d, item, correct, seconds));
}
