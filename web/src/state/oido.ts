import type { MinimalPair } from "../content/load";

/**
 * «Entrena el oído»: escuchas UNA palabra de un par mínimo (nono/nonno) y eliges cuál fue. Respuesta inmediata y comparación de las dos.
 * Entrenar la percepción con respuesta inmediata tiene efecto medio a grande y duradero (metaanálisis de entrenamiento perceptivo);
 * hablar mejor no viene solo de eso, por eso aquí no hay nota de pronunciación.
 */
export const ROUND_SIZE = 12;
export const OIDO_CODE = "ERR_CONSONANTE_DOPPIA";

export type Trial = { pair: MinimalPair; voice: string; play: "a" | "b" };

/** Generador determinista (mulberry32): la misma semilla arma la misma tanda, lo que permite probarla. */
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

/** Una tanda: pares distintos (repite solo si hay menos pares que preguntas), voz al azar entre las que distinguen el par, y la mitad de las veces la doble. */
export function buildRound(pairs: MinimalPair[], seed: number, size = ROUND_SIZE): Trial[] {
  const usable = pairs.filter((p) => p.clips.length > 0);
  if (!usable.length) return [];
  const r = rng(seed);
  const order = [...usable].sort(() => r() - 0.5);
  return Array.from({ length: size }, (_, i) => {
    const pair = order[i % order.length];
    return { pair, voice: pair.clips[Math.floor(r() * pair.clips.length)].voice, play: r() < 0.5 ? "a" : "b" };
  });
}

export const clipOf = (t: Trial, which: "a" | "b" = t.play): string => t.pair.clips.find((c) => c.voice === t.voice)![which];
export const wordOf = (t: Trial, which: "a" | "b" = t.play): string => t.pair[which];

/** Los tipos que más fallaste en la tanda (para decir en qué fijarte): oclusiva, nasal, lateral, vibrante. */
export function weakKinds(results: { trial: Trial; ok: boolean }[]): string[] {
  const by = new Map<string, { ok: number; n: number }>();
  for (const { trial, ok } of results) {
    const k = by.get(trial.pair.kind) ?? { ok: 0, n: 0 };
    by.set(trial.pair.kind, { ok: k.ok + (ok ? 1 : 0), n: k.n + 1 });
  }
  // Todos los grupos con algún fallo, primero el que más cuesta: el resumen callaba uno de los tres (docs/loop/ronda-16-disenador.md, menor 6).
  return [...by].filter(([, v]) => v.ok < v.n).sort(([, x], [, y]) => x.ok / x.n - y.ok / y.n).map(([k]) => k);
}
