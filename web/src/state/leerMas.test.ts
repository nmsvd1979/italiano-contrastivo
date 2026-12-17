// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Reading } from "../content/load";
import { finishFreeReading, freeReadings, isFreeReading, readingWordCount, readSummary } from "./leerMas";
import { memoryStore } from "./store";

const readings: Reading[] = JSON.parse(readFileSync(join(__dirname, "../../public/content/readings.json"), "utf8"));
const NOW = new Date("2026-12-15T10:00:00");
const next = (n: number) => new Date(NOW.getTime() + n * 86_400_000);

describe("lecturas libres", () => {
  it("son las lf_* del paquete real: al menos 6 de A1 y 3 de A2; cada una, escrita por la IA o tomada de un libro abierto con su licencia", () => {
    const list = freeReadings({ readings });
    expect(list.filter((r) => r.level === "A1").length).toBeGreaterThanOrEqual(6);
    expect(list.filter((r) => r.level === "A2").length).toBeGreaterThanOrEqual(3);
    for (const r of list) { expect(isFreeReading(r)).toBe(true); expect(r.authored || (r.id.startsWith("lf_libro_") && /CC BY/.test(r.source.license))).toBe(true); expect(["A1", "A2"]).toContain(r.level); }
    expect(list.filter((r) => r.id.startsWith("lf_libro_")).length).toBeGreaterThanOrEqual(3);   // lecturas reales de libros abiertos (plan de mejoras 4.1)
    expect(readings.filter((r) => !isFreeReading(r)).every((r) => !r.id.startsWith("lf_"))).toBe(true);
  });
  it("cuenta las palabras de las frases de italiano", () => {
    expect(readingWordCount({ sentences: [{ id: "a", it: "Mi chiamo Anna.", es: "" }, { id: "b", it: "  Ho   venti anni.  ", es: "" }] })).toBe(6);
    for (const r of freeReadings({ readings })) expect(readingWordCount(r)).toBeGreaterThan(30);
  });
});

describe("terminar una lectura suma sus palabras una sola vez", () => {
  const r = freeReadings({ readings })[0];
  it("la primera vez suma; releerla, el mismo día o después, no", async () => {
    const store = memoryStore();
    const w = readingWordCount(r);
    expect(await finishFreeReading(store, r, NOW)).toBe(w);
    expect(await finishFreeReading(store, r, NOW)).toBe(0);
    expect(await finishFreeReading(store, r, next(3))).toBe(0);
    const s = readSummary(await store.allDays());
    expect(s.words).toBe(w);
    expect([...s.ids]).toEqual([r.id]);
  });
  it("lecturas distintas en días distintos se acumulan", async () => {
    const store = memoryStore();
    const [a, b] = freeReadings({ readings });
    await finishFreeReading(store, a, NOW);
    await finishFreeReading(store, b, next(1));
    expect(readSummary(await store.allDays()).words).toBe(readingWordCount(a) + readingWordCount(b));
  });
  it("no pisa otras anotaciones del día (misma cola)", async () => {
    const { trackAttemptCode } = await import("./attempts");
    const store = memoryStore();
    await Promise.all([trackAttemptCode(store, "ERR_X", true, NOW), finishFreeReading(store, r, NOW), trackAttemptCode(store, "ERR_X", false, NOW)]);
    const day = await store.getDay("2026-12-15");
    expect(day.attempts?.ERR_X).toEqual({ ok: 1, n: 2 });
    expect(day.freeRead).toHaveLength(1);
  });
});
