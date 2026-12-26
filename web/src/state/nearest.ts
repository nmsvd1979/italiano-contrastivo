import { isItalian } from "./lexicon";

/** ¿Hay una sola letra de diferencia (de más, de menos, cambiada o dos cruzadas)? */
export function oneAway(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, k = 0;
  while (i < a.length && a[i] === b[i]) i++;
  while (k < a.length - i && k < b.length - i && a[a.length - 1 - k] === b[b.length - 1 - k]) k++;
  const x = a.slice(i, a.length - k), y = b.slice(i, b.length - k);
  return (x.length <= 1 && y.length <= 1) || (x.length === 2 && y.length === 2 && x[0] === y[1] && x[1] === y[0]);
}
/**
 * La palabra que alguien quiso escribir: primero las de la lección, luego las que enseña la app, y solo si hay una candidata («filia» → figlia).
 * Con dos posibles no se elige (docs/loop/ronda-14.md).
 */
export function nearest(w: string, lesson: Iterable<string>, app: Iterable<string> = []): string | undefined {
  if (w.length < 4) return undefined;
  // «Ñocchi» se parece a «occhi», pero esa letra en italiano es «gn» (docs/loop/ronda-18-profesor.md, I7).
  if (w.includes("ñ")) { const gn = w.replace(/ñ/g, "gn"); if (isItalian(gn) || [...lesson, ...app].includes(gn)) return gn; }
  const pick = (words: Iterable<string>, min: number) => { const hits = new Set<string>(); if (w.length >= min) for (const x of words) if (x.length > 3 && oneAway(w, x)) hits.add(x); return [...hits]; };
  const own = pick(lesson, 4);
  if (own.length) return own.length === 1 ? own[0] : own.find((x) => x[0] === w[0] && x.slice(-1) === w.slice(-1));
  const all = pick(app, 5);
  return all.length === 1 ? all[0] : undefined;
}
