import type { ContentPack, Reading } from "../content/load";
import { updateDayStrict } from "./attempts";
import type { DayProgress, Store } from "./store";

/**
 * «Leer más»: lecturas cortas en italiano simple, hechas solo con palabras que el alumno ya vio (≥ 95 %; ver `scripts/cobertura_lecturas.py`).
 * No están ligadas a un módulo: es input fácil para leer más, y lo que cuenta son las palabras leídas (cada lectura suma una sola vez).
 */
export const FREE_PREFIX = "lf_";
export const isFreeReading = (r: Pick<Reading, "id">): boolean => r.id.startsWith(FREE_PREFIX);
export const freeReadings = (pack: Pick<ContentPack, "readings">): Reading[] => (pack.readings ?? []).filter(isFreeReading);

/** Palabras de italiano de una lectura (las de sus frases). */
export const readingWordCount = (r: Pick<Reading, "sentences">): number => r.sentences.reduce((n, s) => n + s.it.split(/\s+/).filter(Boolean).length, 0);

/** Lecturas libres terminadas (una vez cada una, aunque se relean) y las palabras que suman. */
export function readSummary(days: DayProgress[]): { ids: Set<string>; words: number } {
  const first = new Map<string, number>();
  for (const d of [...days].sort((a, b) => a.date.localeCompare(b.date))) for (const x of d.freeRead ?? []) if (!first.has(x.id)) first.set(x.id, x.words);
  return { ids: new Set(first.keys()), words: [...first.values()].reduce((a, b) => a + b, 0) };
}

/** Anota una lectura terminada. Devuelve las palabras que suma (0 si ya la habías terminado: releer no infla el contador). */
export async function finishFreeReading(store: Store, reading: Reading, now: Date): Promise<number> {
  const words = readingWordCount(reading);
  if (readSummary(await store.allDays()).ids.has(reading.id)) return 0;
  await updateDayStrict(store, now, (day) => ({ ...day, freeRead: [...(day.freeRead ?? []), { id: reading.id, words }] }));
  return words;
}
