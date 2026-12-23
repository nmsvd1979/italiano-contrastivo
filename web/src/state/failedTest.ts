/** Frases que fallaron en la última prueba de cada lección: la práctica que sigue empieza por ellas. Vive en este teléfono; si falta, la práctica es la normal. */
const KEY = "italiano-contrastivo.failed-test";
const load = (): Record<string, string[]> => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? "{}"); return v && typeof v === "object" ? v : {}; } catch { return {}; } };
export const failedSentences = (unitId: string): string[] => load()[unitId] ?? [];
export function saveFailed(unitId: string, ids: string[]): void {
  const all = load();
  if (ids.length) all[unitId] = ids; else delete all[unitId];
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* sin espacio: la práctica será la normal */ }
}
