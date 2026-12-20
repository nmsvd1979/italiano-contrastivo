import type { ContentPack, Reading } from "../content/load";

/** Releer y reescuchar a velocidad creciente: la misma lectura tres veces, cada vez más rápido y con menos apoyo (fluidez, no estudio nuevo). */
export type Pass = { rate: number; label: string; showText: boolean; help: string };
export const PASSES: Pass[] = [
  { rate: 0.8, label: "Despacio", showText: true, help: "Sigue el texto con los ojos mientras lo oyes." },
  // Sombreo (tarea 3.13): decir el texto a la vez que la voz, al mismo ritmo, leyéndolo. Entrena ritmo y entonación sin pausas.
  { rate: 1, label: "Sombreo", showText: true, help: "Di el texto en voz alta a la vez que la voz, leyéndolo, sin pararte. Si te quedas atrás, sigue desde donde va la voz." },
  { rate: 1.15, label: "Rápido", showText: false, help: "Sin mirar el texto: solo escucha y entiende. Si te pierdes, míralo." },
];

/** Lecturas de las unidades que ya completaste (lo que ya entiendes: la fluidez se entrena con material fácil). */
export function fluencyReadings(pack: ContentPack, done: Set<string>): Reading[] {
  const ids = new Set(pack.course.units.filter((u) => done.has(u.id)).flatMap((u) => u.readings ?? []));
  return (pack.readings ?? []).filter((r) => ids.has(r.id) && r.sentences.every((s) => s.audio));
}

/**
 * 4/3/2 (Nation): contar lo MISMO tres veces, cada vez en menos tiempo. Repetir el contenido y acortar el plazo obliga a hablar con menos
 * pausas. El original usa 4, 3 y 2 minutos (nivel intermedio); a niveles bajos se escalan para que se pueda sostener hablando en italiano.
 */
export const TALK_ROUNDS: Record<string, number[]> = { A1: [60, 45, 30], A2: [120, 90, 60], B1: [240, 180, 120], B2: [240, 180, 120] };
export const talkRounds = (level: string): number[] => TALK_ROUNDS[level] ?? TALK_ROUNDS.A2;

/**
 * Cuántos de los (hasta tres) temas del módulo ya se pueden pedir: sin saber qué lección enseña cada «sé hacer», se abren de a poco según
 * las lecciones terminadas (la primera, con al menos una; todos, con todas). Antes se pedía desde el primer día «usa los verbos en -are y
 * los números» cuando solo se habían visto los artículos. `doneUnits` ausente = el módulo está completo.
 */
export function unlockedTopics(module: { can_do_es: string[]; units?: string[] }, doneUnits?: number): number {
  const n = Math.min(3, module.can_do_es.length);
  const total = module.units?.length ?? 0;
  if (doneUnits === undefined || total === 0) return n;
  return Math.min(n, Math.max(1, Math.ceil((n * doneUnits) / total)));
}
/** De qué hablar: lo que el módulo dice que sabrás hacer (hasta tres cosas), solo lo que ya se fue enseñando. */
export const talkTopics = (module: { can_do_es: string[]; units?: string[] }, doneUnits?: number): string[] => module.can_do_es.slice(0, unlockedTopics(module, doneUnits));
