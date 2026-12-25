import type { StressWord } from "../content/load";

/**
 * «Entrena el acento»: oyes una palabra y eliges dónde cayó el golpe de voz. La mayoría lo lleva en otra sílaba que en español (terapìa, no terápia)
 * y una de cada tres, en la misma (commedia, energìa): si todas cambiaran, se acertaría sin oír (docs/loop/ronda-13-disenador.md, I7).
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
  const mix = [...words].sort(() => r() - 0.5), same = mix.filter((w) => w.same), other = mix.filter((w) => !w.same), few = Math.min(same.length, Math.floor(size / 3));
  const order = other.length ? [...same.slice(0, few), ...other.slice(0, Math.max(1, size - few))].sort(() => r() - 0.5) : mix;
  return Array.from({ length: size }, (_, i) => ({ word: order[i % order.length], rightFirst: r() < 0.5 }));
}
