import type { StressWord } from "../content/load";

/**
 * «Entrena el acento»: oyes una palabra que en italiano lleva el acento en otra sílaba que en español (terapìa, no terápia)
 * y eliges dónde cayó. Una opción marca la sílaba italiana; la otra, la que pondría un hispanohablante.
 */
export const ACENTO_SIZE = 10;
export const ACENTO_CODE = "ERR_HETEROTONIC";

export type StressTrial = { word: StressWord; rightFirst: boolean };

/** Mismo generador determinista que «Entrena el oído» (mulberry32). */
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

/** Una tanda de palabras distintas (repite solo si hay menos palabras que preguntas); la opción correcta cambia de lado al azar. */
export function buildStressRound(words: StressWord[], seed: number, size = ACENTO_SIZE): StressTrial[] {
  if (!words.length) return [];
  const r = rng(seed);
  const order = [...words].sort(() => r() - 0.5);
  return Array.from({ length: size }, (_, i) => ({ word: order[i % order.length], rightFirst: r() < 0.5 }));
}
