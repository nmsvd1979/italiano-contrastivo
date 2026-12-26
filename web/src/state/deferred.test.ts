// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Course, PackSentence } from "../content/load";
import { deferredDue, deferredItems, deferredTrend, deferredUnits, DIFERIDA_KEY } from "./deferred";
import { finishDeferred } from "./progress";
import { memoryStore, type UnitProgress } from "./store";

const dir = join(__dirname, "../../public/content");
const course: Course = JSON.parse(readFileSync(join(dir, "course.json"), "utf8"));
const sentences: PackSentence[] = JSON.parse(readFileSync(join(dir, "sentences.json"), "utf8"));
const NOW = new Date("2026-12-15T10:00:00");
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86_400_000).toISOString();
const done = (unitId: string, completedAt: string, mastery: UnitProgress["mastery"] = "prueba"): UnitProgress => ({ unitId, done: {}, testBest: 1, completed: true, completedAt, mastery });
const ids = course.units.filter((u) => u.productive !== false).map((u) => u.id);

describe("deferredUnits", () => {
  it("solo las completadas con la prueba hace 14 días o más; no las recientes, ni las de ubicación, ni las que solo se reconocen", () => {
    const reco = ids[4], some = { ...course, units: course.units.map((u) => (u.id === reco ? { ...u, productive: false } : u)) };   // desde la ronda 23 todas piden escribir
    const got = deferredUnits(some, [done(ids[0], daysAgo(20)), done(ids[1], daysAgo(13)), done(ids[2], daysAgo(30), "ubicacion"), done(reco, daysAgo(30)), { unitId: ids[3], done: {}, testBest: null, completed: false }], NOW);
    expect(got.map((u) => u.id)).toEqual([ids[0]]);
  });
  it("las más antiguas primero", () => {
    const got = deferredUnits(course, [done(ids[0], daysAgo(15)), done(ids[1], daysAgo(40)), done(ids[2], daysAgo(25))], NOW);
    expect(got.map((u) => u.id)).toEqual([ids[1], ids[2], ids[0]]);
  });
});

describe("deferredDue", () => {
  const units = [done(ids[0], daysAgo(20))];
  it("toca si hay una unidad con 14 días y no se hizo una prueba en 14 días", () => expect(deferredDue(course, units, [], NOW, "2026-12-15")).toBe(true));
  it("no toca sin unidades antiguas", () => expect(deferredDue(course, [done(ids[0], daysAgo(5))], [], NOW, "2026-12-15")).toBe(false));
  it("no toca si ya se hizo una hace menos de 14 días; vuelve a tocar pasado ese plazo", () => {
    const hecha = (date: string) => [{ date, reviewsDone: 0, capsulesDone: [], deferred: { ok: 6, n: 10 } }];
    expect(deferredDue(course, units, hecha("2026-12-08"), NOW, "2026-12-15")).toBe(false);
    expect(deferredDue(course, units, hecha("2026-11-30"), NOW, "2026-12-15")).toBe(true);
  });
});

describe("deferredItems", () => {
  const many = ids.slice(0, 14).map((id, i) => done(id, daysAgo(20 + i)));
  it("hasta 20 frases para escribir: una por unidad y, si no alcanzan, una segunda; sin repetir frase", () => {
    const list = deferredItems(course, sentences, many, NOW, 0);
    expect(list).toHaveLength(20);
    expect(new Set(list.map((x) => x.unit.id)).size).toBe(14);
    expect(new Set(list.slice(0, 14).map((x) => x.unit.id)).size).toBe(14);   // primero una de cada unidad
    expect(new Set(list.map((x) => x.item.id)).size).toBe(20);
    for (const { item, unit } of list) {
      expect(item.type).toBe("translate_es_it");
      const s = sentences.find((x) => x.id === (item as { sentence_id: string }).sentence_id)!;
      expect([...unit.parts.prueba, ...unit.parts.practica]).toContain(s.id);
      expect((item as { source_es: string }).source_es).toBe(s.es);
    }
  });
  it("cada prueba empieza en otras unidades y otras frases que la anterior", () => {
    const a = deferredItems(course, sentences, many, NOW, 0).map((x) => x.item.id);
    const b = deferredItems(course, sentences, many, NOW, 1).map((x) => x.item.id);
    expect(a.filter((x) => b.includes(x)).length).toBeLessThan(a.length);
    expect(b.slice(0, 4)).not.toEqual(a.slice(0, 4));
  });
  it("con pocas unidades, dos frases de cada una; sin unidades, ninguna", () => {
    expect(deferredItems(course, sentences, many.slice(0, 3), NOW, 0)).toHaveLength(6);
    expect(deferredItems(course, sentences, [], NOW, 0)).toEqual([]);
  });
});

describe("finishDeferred y la tendencia", () => {
  it("anota el resultado del día, marca el plan y la tendencia lo muestra", async () => {
    const store = memoryStore();
    await finishDeferred(store, 7, 10, NOW);
    const day = await store.getDay("2026-12-15");
    expect(day.deferred).toEqual({ ok: 7, n: 10 });
    expect(day.stepsDone).toContain(DIFERIDA_KEY);
    await finishDeferred(store, 3, 5, NOW);   // repetida el mismo día: se suma
    expect((await store.getDay("2026-12-15")).deferred).toEqual({ ok: 10, n: 15 });
    expect(deferredTrend(await store.allDays())).toEqual([{ date: "2026-12-15", ok: 10, n: 15, pct: 67 }]);
  });
});

describe("las escrituras del día no se pisan", () => {
  it("un intento, el tiempo, un paso y la prueba diferida lanzados a la vez quedan todos guardados", async () => {
    const { trackAttemptCode } = await import("./attempts");
    const { finishRefuerzo, finishStep } = await import("./progress");
    const store = memoryStore();
    await Promise.all([
      trackAttemptCode(store, "ERR_X", true, NOW),
      finishDeferred(store, 4, 10, NOW),
      finishRefuerzo(store, NOW),
      finishStep(store, ids[0], "descubre", NOW),
      trackAttemptCode(store, "ERR_X", false, NOW),
    ]);
    const day = await store.getDay("2026-12-15");
    expect(day.attempts?.ERR_X).toEqual({ ok: 1, n: 2 });
    expect(day.deferred).toEqual({ ok: 4, n: 10 });
    expect(day.stepsDone).toEqual(expect.arrayContaining([DIFERIDA_KEY, "refuerzo", `${ids[0]}:descubre`]));
  });
  it("un fallo de guardado llega a quien llama pero no rompe la cola", async () => {
    const { trackAttemptCode } = await import("./attempts");
    const store = memoryStore();
    const real = store.putDay;
    let fail = true;
    store.putDay = async (d) => { if (fail) { fail = false; throw new Error("sin espacio"); } return real(d); };
    await expect(finishDeferred(store, 1, 2, NOW)).rejects.toThrow("sin espacio");
    await trackAttemptCode(store, "ERR_Y", true, NOW);   // la siguiente escritura sigue funcionando
    expect((await store.getDay("2026-12-15")).attempts?.ERR_Y).toEqual({ ok: 1, n: 1 });
  });
});
