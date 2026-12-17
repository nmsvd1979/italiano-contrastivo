import type { Unit } from "../content/load";

/**
 * «Empareja»: 4 palabras italianas de la unidad con su significado (plan de mejoras 2.5). Se toma de la lista de palabras de la unidad de
 * vocabulario, rotando por tanda para que no salgan siempre las mismas. Solo palabras con glosa distinta (dos «el amigo» no se emparejan).
 */
export type MatchSet = { pairs: [string, string][] };
export function matchSet(unit: Unit, round = 0, size = 4): MatchSet | null {
  const words = (unit.words ?? []).filter((w, i, all) => all.findIndex((x) => x.gloss === w.gloss) === i && all.findIndex((x) => x.form === w.form) === i);
  if (!unit.codes[0].startsWith("ERR_VOC_") || words.length < size) return null;
  const start = (round * size) % words.length;
  const picked = [...words.slice(start), ...words.slice(0, start)].slice(0, size);
  return { pairs: picked.map((w) => [w.art ? `${w.art}${w.art.endsWith("'") ? "" : " "}${w.form}` : w.form, w.gloss.replace(/\s*\((?:no |eso ).*\)$/, "")]) };
}
