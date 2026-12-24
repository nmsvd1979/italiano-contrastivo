import { describe, expect, it } from "vitest";
import type { ContentPack, Course } from "../content/load";
import type { Item } from "../generated/item";
import type { DayProgress } from "./store";
import { readPack } from "../test/realPack";
import { recentlyRight, WEAK_ACCURACY, WEAK_MIN_ATTEMPTS, weakItems, weakSpots } from "./weak";

const TODAY = "2026-11-24";
const course = { units: [{ id: "u1", title: "Essere y avere", codes: ["ERR_A"] }, { id: "u2", title: "Il, lo, l'", codes: ["ERR_B"] }, { id: "u3", title: "Tener", codes: ["ERR_C"] }] } as unknown as Course;
const day = (date: string, attempts: DayProgress["attempts"]): DayProgress => ({ date, reviewsDone: 0, capsulesDone: [], attempts });

describe("puntos débiles", () => {
  it("el 80 % exacto no es débil y el 79 % sí", () => {
    expect(weakSpots([day(TODAY, { ERR_A: { ok: 8, n: 10 } })], course, TODAY).spots).toEqual([]);
    expect(weakSpots([day(TODAY, { ERR_A: { ok: 79, n: 100 } })], course, TODAY).spots).toHaveLength(1);
    expect(WEAK_ACCURACY).toBe(0.8);
  });
  it("con menos de 5 intentos no aparece y con 5 sí", () => {
    expect(weakSpots([day(TODAY, { ERR_A: { ok: 0, n: WEAK_MIN_ATTEMPTS - 1 } })], course, TODAY).spots).toEqual([]);
    expect(weakSpots([day(TODAY, { ERR_A: { ok: 0, n: WEAK_MIN_ATTEMPTS } })], course, TODAY).spots).toHaveLength(1);
  });
  it("suma varios días y solo cuenta las últimas 3 semanas", () => {
    const days = [day(TODAY, { ERR_A: { ok: 1, n: 3 } }), day("2026-11-10", { ERR_A: { ok: 1, n: 3 } }), day("2026-11-03", { ERR_A: { ok: 0, n: 50 } })]; // la ventana son 21 días contando hoy: el 4 de noviembre entra y el 3 ya no
    const r = weakSpots(days, course, TODAY);
    expect(r.spots[0]).toMatchObject({ code: "ERR_A", ok: 2, n: 6 });
    const old = weakSpots([day("2026-10-20", { ERR_A: { ok: 0, n: 50 } })], course, TODAY);
    expect(old.spots).toEqual([]);
    expect(old.attempts).toBe(0);
  });
  it("ordena por precisión y desempata por intentos; respeta el máximo", () => {
    const days = [day(TODAY, { ERR_A: { ok: 3, n: 10 }, ERR_B: { ok: 3, n: 10 }, ERR_C: { ok: 1, n: 10 } })];
    expect(weakSpots(days, course, TODAY).spots.map((s) => s.code)).toEqual(["ERR_C", "ERR_A", "ERR_B"]);
    expect(weakSpots([day(TODAY, { ERR_A: { ok: 3, n: 10 }, ERR_B: { ok: 3, n: 20 } })], course, TODAY).spots.map((s) => s.code)).toEqual(["ERR_B", "ERR_A"]);
    expect(weakSpots(days, course, TODAY, 2).spots).toHaveLength(2);
  });
  it("un tema sin unidad se omite y los datos de cada punto son los de su unidad", () => {
    const r = weakSpots([day(TODAY, { ERR_ZZ: { ok: 0, n: 10 }, ERR_B: { ok: 2, n: 10 } })], course, TODAY);
    expect(r.spots).toHaveLength(1);
    expect(r.spots[0]).toMatchObject({ code: "ERR_B", unitId: "u2", title: "Il, lo, l'", ok: 2, n: 10, accuracy: 0.2 });
  });
  it("attempts cuenta todos los intentos de la ventana, también los de temas que no son débiles", () => {
    const r = weakSpots([day(TODAY, { ERR_A: { ok: 10, n: 10 }, ERR_B: { ok: 1, n: 2 } })], course, TODAY);
    expect(r.attempts).toBe(12);
    expect(r.spots).toEqual([]);
  });
  it("evaluated cuenta los temas con intentos suficientes, débiles o no", () => {
    const r = weakSpots([day(TODAY, { ERR_A: { ok: 10, n: 10 }, ERR_B: { ok: 1, n: 4 }, ERR_C: { ok: 1, n: 5 } })], course, TODAY);
    expect(r.evaluated).toBe(2);   // ERR_B no llega a 5 intentos
    expect(weakSpots([day(TODAY, { ERR_A: { ok: 0, n: 4 }, ERR_B: { ok: 0, n: 4 }, ERR_C: { ok: 0, n: 4 } })], course, TODAY)).toMatchObject({ evaluated: 0, attempts: 12 });
  });
  it("ignora entradas dañadas sin lanzar", () => {
    const broken = [day(TODAY, { ERR_A: null, ERR_B: { ok: "x", n: 9 }, ERR_C: { ok: 1, n: 10 } } as unknown as DayProgress["attempts"])];
    expect(() => weakSpots(broken, course, TODAY)).not.toThrow();
    expect(weakSpots(broken, course, TODAY).spots.map((s) => s.code)).toEqual(["ERR_C"]);
  });
  it("sin días no falla", () => {
    expect(weakSpots([], course, TODAY)).toEqual({ spots: [], attempts: 0, evaluated: 0 });
  });
});

describe("ejercicios de los puntos débiles", () => {
  const mk = (code: string, n: number, type = "cloze"): Item[] => Array.from({ length: n }, (_, i) => ({ id: `${code}_${i}`, type, requires_server: false, review_status: "validated", target_error_codes: [code] }) as unknown as Item);
  const pack = { itemsByCode: { ERR_A: mk("ERR_A", 30), ERR_B: mk("ERR_B", 30), ERR_C: [...mk("ERR_C", 2), ...mk("ERR_C", 3, "translate_es_it").map((x, i) => ({ ...x, id: `tr_${i}` }))] } } as unknown as Pick<ContentPack, "itemsByCode">;
  const spot = (code: string) => ({ code, unitId: "u", title: code, ok: 0, n: 10, accuracy: 0 });
  it("reparte por turnos, empezando por el más débil, sin repetir y hasta 10", () => {
    const out = weakItems([spot("ERR_A"), spot("ERR_B")], pack, TODAY);
    expect(out).toHaveLength(10);
    expect(new Set(out.map((i) => i.id)).size).toBe(10);
    expect((out[0] as { target_error_codes: string[] }).target_error_codes[0]).toBe("ERR_A");
    expect((out[1] as { target_error_codes: string[] }).target_error_codes[0]).toBe("ERR_B");
  });
  it("no junta frases casi iguales en una tanda (docs/loop/ronda-11-disenador.md, M6)", () => {
    const real = readPack(), it2 = new Map(real.sentences.map((x) => [x.id, new Set(x.it.toLowerCase().match(/\p{L}+/gu))])), twins: string[] = [];
    for (const code of real.course.units.flatMap((u) => u.codes)) for (const seed of ["a", "b"]) {
      const sets = weakItems([spot(code)], real, seed).flatMap((i) => it2.get((i as { sentence_id?: string }).sentence_id ?? "") ?? []);
      if (sets.length === 10) sets.forEach((x, i) => sets.slice(0, i).forEach((y) => { const both = [...x].filter((w) => y.has(w)).length; if (both / (x.size + y.size - both) >= 0.5) twins.push(`${code}: ${[...x].join(" ")} / ${[...y].join(" ")}`); }));
    }
    expect(twins).toEqual([]);
  });
  it("solo usa tipos permitidos y devuelve los que haya si son menos de 10", () => {
    const out = weakItems([spot("ERR_C")], pack, TODAY);
    expect(out.map((i) => i.type)).toEqual(["cloze", "cloze"]);
  });
  it("otra fecha cambia la tanda", () => {
    const a = weakItems([spot("ERR_A")], pack, "2026-11-24").map((i) => i.id).join();
    const b = weakItems([spot("ERR_A")], pack, "2026-11-25").map((i) => i.id).join();
    expect(a).not.toBe(b);
  });
  it("sin puntos débiles o sin ejercicios devuelve lista vacía", () => {
    expect(weakItems([], pack, TODAY)).toEqual([]);
    expect(weakItems([spot("ERR_NO")], pack, TODAY)).toEqual([]);
  });
});


describe("refuerzo con producción (5.5)", () => {
  it("withWriting: uno de cada dos se pide escribiendo, con la frase del ejercicio", async () => {
    const { withWriting } = await import("./weak");
    const sentences = new Map([["s1", { id: "s1", it: "Ho fame.", es: "Tengo hambre.", cefr_estimate: "A1" }], ["s2", { id: "s2", it: "Ho sete.", es: "Tengo sed.", cefr_estimate: "A1" }]]) as never;
    const items = [{ id: "a", type: "cloze", sentence_id: "s1" }, { id: "b", type: "cloze", sentence_id: "s2", target_error_codes: ["ERR_TENERE_AVERE"] }] as never;
    const out = withWriting(items, sentences);
    expect(out[0]).toBe((items as unknown[])[0]);
    expect(out[1].type).toBe("translate_es_it");
    expect((out[1] as unknown as { source_es: string }).source_es).toBe("Tengo sed.");
  });
});

describe("lo que más te cuesta: curarse, no repetir", () => {
  it("un tema sale de la lista cuando esta semana ya va bien (≥5 intentos y ≥80 %), aunque las 3 semanas sigan bajas", () => {
    const days = [day("2026-11-05", { ERR_A: { ok: 0, n: 20 } }), day(TODAY, { ERR_A: { ok: 5, n: 5 } })];
    expect(weakSpots(days, course, TODAY).spots).toEqual([]);
    const poco = [day("2026-11-05", { ERR_A: { ok: 0, n: 20 } }), day(TODAY, { ERR_A: { ok: 3, n: 3 } })];   // solo 3 intentos esta semana: aún no se puede decir
    expect(weakSpots(poco, course, TODAY).spots).toHaveLength(1);
  });
  const mk = (id: string, sentence: string): Item => ({ id, type: "cloze", sentence_id: sentence, text: "a ___ b", answers: ["x"], requires_server: false, review_status: "validated" }) as unknown as Item;
  const pack = { itemsByCode: { ERR_A: [mk("a1", "s1"), mk("a2", "s1"), mk("a3", "s2"), mk("a4", "s3"), mk("a5", "s4")] } } as unknown as ContentPack;
  const spot = { code: "ERR_A", unitId: "u1", title: "t", ok: 1, n: 10, accuracy: 0.1 };
  it("una oración aparece una sola vez por tanda, aunque tenga varios formatos", () => {
    const out = weakItems([spot], pack, "x", 10);
    expect(out.map((i) => (i as unknown as { sentence_id: string }).sentence_id).sort()).toEqual(["s1", "s2", "s3", "s4"]);
  });
  it("las oraciones que acertaste esta semana descansan mientras haya otras", () => {
    const days = [{ ...day(TODAY, {}), answers: [{ id: "a3", ok: true }, { id: "a4", ok: true }, { id: "a5", ok: false }] }] as DayProgress[];
    const rested = recentlyRight(days, TODAY);
    expect([...rested].sort()).toEqual(["a3", "a4"]);
    const out = weakItems([spot], pack, "x", 10, rested);
    expect(out.map((i) => (i as unknown as { sentence_id: string }).sentence_id)).not.toContain("s2");
  });
  it("otra semilla da otra tanda (no es siempre la misma)", () => {
    const many = { itemsByCode: { ERR_A: Array.from({ length: 30 }, (_, i) => mk(`b${i}`, `s${i}`)) } } as unknown as ContentPack;
    const ids = (seed: string) => weakItems([spot], many, seed, 5).map((i) => i.id).join();
    expect(new Set([ids("a"), ids("b"), ids("c"), ids("d")]).size).toBeGreaterThan(1);
  });
});
