/**
 * Respuestas que la IA dio por correctas, para no volver a marcarlas como fallo. Viven solo en este dispositivo (como la
 * configuración de la IA) y no cambian el contenido del curso. Si se borran, solo significa volver a preguntar.
 */
const KEY = "italiano-contrastivo.ai-accepted";
const MAX = 500;
type Entry = { es: string; it: string };

function load(): Entry[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}

/** Las versiones que la IA aceptó para esta frase en español. */
export function aiAccepted(es: string): string[] {
  return load().filter((e) => e.es === es).map((e) => e.it);
}

export function rememberAiAccepted(es: string, it: string): void {
  const all = load().filter((e) => !(e.es === es && e.it === it));
  all.push({ es, it: it.trim() });
  try { localStorage.setItem(KEY, JSON.stringify(all.slice(-MAX))); } catch { /* sin espacio o bloqueado: se vuelve a preguntar */ }
}
