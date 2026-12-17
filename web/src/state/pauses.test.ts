import { describe, expect, it } from "vitest";
import { measurePauses } from "./pauses";

const SR = 8000;
/** Voz simulada: un tono de amplitud 0,5; silencio: ruido de 0,005. */
const make = (spec: [("voz" | "pausa"), number][]): Float32Array => {
  const out: number[] = [];
  for (const [kind, secs] of spec) for (let i = 0; i < secs * SR; i++) out.push(kind === "voz" ? 0.5 * Math.sin(i / 3) : 0.005 * Math.sin(i * 7));
  return Float32Array.from(out);
};

describe("medidor de habla y pausas (3.1)", () => {
  it("cuenta los segundos de voz y las pausas de 1 s o más entre tramos de voz", () => {
    const r = measurePauses(make([["pausa", 1], ["voz", 3], ["pausa", 0.4], ["voz", 2], ["pausa", 1.5], ["voz", 2], ["pausa", 2]]), SR);
    expect(r.speechSeconds).toBeGreaterThanOrEqual(6.5);
    expect(r.speechSeconds).toBeLessThanOrEqual(7.5);
    expect(r.longPauses).toBe(1);                  // la de 0,4 s no cuenta; los silencios del principio y del final tampoco
    expect(r.longestPause).toBeCloseTo(1.5, 0);
    expect(r.totalSeconds).toBeCloseTo(11.9, 0);
  });
  it("sin voz: cero segundos hablados", () => {
    expect(measurePauses(make([["pausa", 3]]), SR).speechSeconds).toBe(0);
  });
});
