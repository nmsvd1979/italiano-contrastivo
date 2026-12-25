import type { Resource, ResourceKind } from "../content/load";

export const KIND_LABEL: Record<ResourceKind, string> = {
  video: "Video", podcast: "Podcast", audio: "Audio", lectura: "Lectura", diccionario: "Diccionario", pronunciacion: "Pronunciación", curso: "Curso o libro", examen: "Exámenes de práctica", referencia: "Referencia",
};
export const LANG_LABEL: Record<Resource["lang"], string> = { it: "explica en italiano", es: "explica en español", en: "explica en inglés", mixto: "explica en varios idiomas" };
export type LevelFilter = Resource["levels"][number] | "todos";
export const LEVEL_FILTERS: LevelFilter[] = ["A1", "A2", "B1", "B2", "todos"];

/** Recursos de un nivel (o todos), los gratuitos primero y luego por tipo y título: orden estable. */
export function pick(library: Resource[], level: LevelFilter, kind: ResourceKind | "todos" = "todos"): Resource[] {
  const cost = { gratis: 0, freemium: 1, pago: 2 } as const;
  // Dentro de cada costo y tipo, primero lo que explica en español (diagnóstico L-5, tarea 4.9); luego italiano, varios idiomas e inglés.
  const lang = { es: 0, it: 1, mixto: 2, en: 3 } as const;
  // Primero lo pensado para empezar en ese nivel (su nivel más bajo es el elegido); luego lo que sirve desde antes.
  const starts = (r: Resource) => (level !== "todos" && r.levels[0] === level ? 0 : 1);
  return library
    .filter((r) => (level === "todos" || r.levels.includes(level)) && (kind === "todos" || r.kind === kind))
    .sort((a, b) => starts(a) - starts(b) || cost[a.cost] - cost[b.cost] || a.kind.localeCompare(b.kind) || lang[a.lang] - lang[b.lang] || a.title.localeCompare(b.title));
}
export const kindsIn = (library: Resource[]): ResourceKind[] => [...new Set(library.map((r) => r.kind))].sort();

const EXPOSURE: ResourceKind[] = ["video", "podcast", "audio", "lectura"];
/**
 * La propuesta de «Italiano real» de un día: un recurso para oír o leer, de tu nivel y gratuito (o con parte gratuita). Cambia cada día
 * y es la misma durante todo el día. Null si no hay ninguno para ese nivel.
 */
export function suggestExternal(library: Resource[], level: string, date: string): Resource | null {
  const lv = level.replace("+", "");
  const all = library.filter((r) => r.strand === "entrada" && r.cost !== "pago" && EXPOSURE.includes(r.kind) && (r.levels as string[]).includes(lv)).sort((a, b) => a.id.localeCompare(b.id));
  // Si hay recursos pensados para empezar en tu nivel, la propuesta sale de ellos (no un canal de nivel más alto el primer día).
  const forLevel = all.filter((r) => r.levels[0] === lv), base = forLevel.length ? forLevel : all;
  const inItalian = base.filter((r) => r.lang !== "en");   // «Italiano real» no propone un curso explicado en inglés si hay otra cosa (docs/loop/ronda-14-disenador.md, menor 20)
  const list = inItalian.length ? inItalian : base;
  if (!list.length) return null;
  const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  return list[((day % list.length) + list.length) % list.length];
}
/** Las demás propuestas del nivel, para «Prefiero otro recurso»: primero las que están en italiano, después las explicadas en inglés. */
export function otherExternal(library: Resource[], level: string, first: string): Resource[] {
  const lv = level.replace("+", "");
  return library.filter((r) => r.id !== first && r.strand === "entrada" && r.cost !== "pago" && EXPOSURE.includes(r.kind) && (r.levels as string[]).includes(lv))
    .sort((a, b) => Number(a.lang === "en") - Number(b.lang === "en") || a.id.localeCompare(b.id));
}
