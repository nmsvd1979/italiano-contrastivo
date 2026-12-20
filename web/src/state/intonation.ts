import type { IntonationClip } from "../content/load";

/**
 * «¿Pregunta, afirmación u orden?»: oyes una frase grabada por una persona y dices qué es por el tono. En italiano la pregunta de sí o no
 * tiene las mismas palabras que la afirmación («Hai fame?» / «Hai fame.»): solo la entonación las separa (requisito p02 de CILS A1).
 */
export type IntonationType = IntonationClip["type"];
export const INTONATION_SIZE = 10;
/** Id de la actividad de un módulo dentro de «Textos reales» (`extra_readings`): no es una lectura. */
export const intonationId = (moduleId: string) => `en_${moduleId}`;
export const isIntonation = (id: string) => id.startsWith("en_");

export const INTONATION_LABEL: Record<IntonationType, string> = { pregunta: "Pregunta", afirmacion: "Afirmación", orden: "Orden" };
export const INTONATION_WHY: Record<IntonationType, string> = {
  pregunta: "La voz sube al final. Las palabras son las mismas que en una afirmación: solo el tono la convierte en pregunta.",
  afirmacion: "La voz baja al final, tranquila: informa, no pregunta.",
  orden: "La voz baja al final con fuerza, y el verbo manda: imperativo (apri, chiudete, andiamo) o «non» + infinitivo (non giocare).",
};

function shuffle<T>(xs: T[], seed: number): T[] {
  const out = [...xs];
  let s = (seed * 2654435761) >>> 0 || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Una tanda: 4 preguntas, 4 afirmaciones y 2 órdenes, en orden al azar (estable por semilla). Solo frases que suenan con la grabación
 * (`playable`): con la voz sintética el tono no es fiable y el ejercicio enseñaría mal.
 */
export function intonationRound(bank: IntonationClip[], seed: number, playable: (text: string) => boolean = () => true): IntonationClip[] {
  const ok = bank.filter((c) => playable(c.it));
  const pick = (t: IntonationType, n: number) => shuffle(ok.filter((c) => c.type === t), seed + t.length).slice(0, n);
  return shuffle([...pick("pregunta", 4), ...pick("afirmacion", 4), ...pick("orden", 2)], seed);
}
