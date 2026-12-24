import type { Course, PackSentence, TransformPair } from "../content/load";
import { writeItemOf, type WriteItem } from "./write";

/**
 * «Transformar» (formato del CILS): ves una frase y la cambias para que diga lo que pide el español (otra persona, otro tiempo, otro género).
 * Las dos frases son reales y validadas (pipeline/exercises/transform.py); la consigna es la traducción de la de destino, no una etiqueta
 * gramatical (el análisis automático confunde «sono» de io y de loro). Solo entran pares de unidades que ya tienes abiertas.
 */
export const TRANSFORM_SIZE = 8;

export type TransformTrial = { pair: TransformPair; from: PackSentence; to: PackSentence; code?: string };

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Una tanda sin repetir el mismo par de frases (ni en el otro sentido), de las unidades abiertas. */
export function buildTransformRound(pairs: TransformPair[], sentences: PackSentence[], course: Course, open: Set<string>, seed: number, size = TRANSFORM_SIZE): TransformTrial[] {
  const byId = new Map(sentences.map((s) => [s.id, s]));
  const codeOf = new Map(course.units.map((u) => [u.id, u.codes[0]]));
  const r = rng(seed);
  const usable = pairs.filter((p) => open.has(p.unit) && byId.has(p.from) && byId.has(p.to)).sort(() => r() - 0.5);
  const seen = new Set<string>();
  const out: TransformTrial[] = [];
  for (const p of usable) {
    const key = [p.from, p.to].sort().join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ pair: p, from: byId.get(p.from)!, to: byId.get(p.to)!, code: codeOf.get(p.unit) });
    if (out.length === size) break;
  }
  return out;
}

/** El ejercicio: el mismo de «Escribe en italiano» (misma corrección, pista y explicación), con la frase de partida a la vista. */
export type TransformItem = WriteItem & { transform_from: string };
export const transformItem = (t: TransformTrial): TransformItem => ({ ...writeItemOf(t.to, t.code), transform_from: t.from.it }) as TransformItem;
