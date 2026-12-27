import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import examTopics from "../../../schemas/data/exam-topics.json";
import { readPack } from "../test/realPack";
import { exportBackup, parseBackup, restoreBackup } from "./backup";
import { emptyProgress, masterByCheck } from "./course";
import { moduleProgressId, moduleViews } from "./modules";
import { checksum, coveredLevel, nivelName, nivelOf, nivelText, readExamCode, topicsToCheck, BELOW_A1 } from "./nivel";
import { finishStep, finishTest, leaveLevel, placeUnits, wantFromReview, wantUnits } from "./progress";
import { planToday } from "./session";
import { type LevelRecord, localDate, memoryStore, type Store } from "./store";
import { weekPlan } from "./weekplan";

const pack = { ...readPack(), links: JSON.parse(readFileSync("public/content/listening_links.json", "utf8")) } as ReturnType<typeof readPack>, course = pack.course, NOW = new Date("2026-12-28T12:00:00");   // lunes: día con lección
const LATER = new Date("2026-12-29T12:00:00");
const code = (body: string) => `${body};K${checksum(body)}`;
const exam = (scores: LevelRecord["scores"], topics?: LevelRecord["topics"], id = "oficial-1", date = "2026-12-27"): LevelRecord => ({ id, date, kind: "oficial", scores, ...(topics ? { topics } : {}) });
const unit = (id: string) => course.units.find((u) => u.id === id)!;
const A1 = course.modules!.filter((m) => m.level === "A1"), A2 = course.modules!.filter((m) => m.level === "A2");
const complete = async (store: Store, mods: typeof A1) => { for (const m of mods) { for (const u of m.units) await finishTest(store, u, 10, 10, new Date("2026-12-27T12:00:00")); await store.putUnit({ ...emptyProgress(moduleProgressId(m)), completed: true }); } };
const plan = async (store: Store, now = NOW, minutes: 15 | 45 | 75 = 45, normal = false) => {
  const units = await store.allUnits(), day = { ...(await store.getDay(localDate(now))), minutes }, nivel = nivelOf(await store.allLevels());
  const today = planToday({ pack, cards: [], day, now, units, normal });
  return { today, week: weekPlan({ plan: today, day, days: await store.allDays(), units, pack, nivel: normal ? null : nivel }) };
};

describe("código del examen", () => {
  it("coincide con la suma de control de la página del examen", () => expect(checksum("ITA1;A1:L12/12,E12/12")).toBe("E1"));   // tomado de test-correccion.cjs
  it("lee puntajes con decimales y temas, aunque se corte en varias líneas", () => {
    const c = code("ITA1;A1:L11/12,E10/12,G9.4/12;A2:L9/12,E5/12;T:art2/10,pasav1/6");
    expect(readExamCode(` ${c.slice(0, 20)}\n ${c.slice(20)} `)).toEqual({ ok: true, exam: { scores: { A1: { lectura: 11, escucha: 10, gramatica: 9.4 }, A2: { lectura: 9, escucha: 5 } }, topics: { art: [2, 10], pasav: [1, 6] } } });
  });
  it.each([["", "Pega aquí"], ["hola", "no es el código"], [code("ITA2;A1:L1/12"), "otra versión"], [code("ITA1;A1:L11/12,E10/12").slice(0, -4), "incompleto"], [code("ITA1;A1:L11/12").replace("L11", "L12"), "incompleto"], [code("ITA1;A1:L13/12"), "incompleto"], [code("ITA1;A1:L1/12;T:nada1/2"), "incompleto"]])("rechaza «%s» con un mensaje claro", (raw, why) => {
    const r = readExamCode(raw); expect(r.ok).toBe(false); expect(!r.ok && r.error).toContain(why);
  });
  it("cada tema del examen apunta a lecciones que existen y están en un módulo", () => {
    const inModule = new Set(course.modules!.flatMap((m) => m.units));
    for (const [id, t] of Object.entries(examTopics.topics)) for (const u of t.units) expect(inModule.has(u), `${id}: ${u}`).toBe(true);
  });
});

describe("el nivel", () => {
  it("es el de la habilidad más baja, y parcial sin escritura ni habla", () => {
    const n = nivelOf([exam({ A1: { lectura: 11, escucha: 10, gramatica: 9 }, A2: { lectura: 9, escucha: 5, gramatica: 6 } })])!;
    expect(n).toMatchObject({ general: { level: "A1" }, target: "A2", partial: true, missing: ["escritura", "habla"], weak: [{ skill: "escucha", points: 5, level: "A2" }] });
    expect(nivelText(n)).toEqual({ title: "Tienes A1 en lo que ya mediste", text: "En A2 ya apruebas lectura. Te faltan escucha y gramática." });
  });
  it("7 aprueba y 6,8 no", () => {
    expect(nivelOf([exam({ A1: { lectura: 7, escucha: 7, gramatica: 7 } })])!.general).toEqual({ level: "A1" });
    expect(nivelOf([exam({ A1: { lectura: 7, escucha: 7, gramatica: 6.8 } })])!.general).toEqual({ below: "A1" });
  });
  it("escritura y habla anotadas aparte se suman, y lo más reciente reemplaza a lo anterior", () => {
    const a = exam({ A1: { lectura: 9, escucha: 5, gramatica: 9 } }), prof: LevelRecord = { id: "oficial-2", date: "2026-12-28", kind: "oficial", skills: { escritura: "A1", habla: BELOW_A1 } };
    expect(nivelOf([prof, a])).toMatchObject({ general: { below: "A1" }, partial: false, weak: [{ skill: "escucha" }, { skill: "habla" }] });
    const again = exam({ A1: { escucha: 8 } }, undefined, "oficial-3", "2026-12-29");
    expect(nivelOf([a, prof, again])!.skills.escucha).toMatchObject({ level: "A1" });
  });
  it("sin medir una de las tres que corrige el examen, no da por cubierto ningún nivel; sin examen no hay nivel", () => {
    expect(coveredLevel(nivelOf([exam({ A1: { lectura: 12, escucha: 12 } })]))).toBeUndefined();
    expect(nivelOf([{ id: "d", date: "2026-12-27", kind: "diagnostico", scope: "m01", lessons: { sabe: 5, por_estudiar: 0 } }])).toBeNull();
  });
});

describe("los cuatro casos", () => {
  it("A1 aprobado con lecciones de A1 falladas: sigue en A2 y las estudia de a una por día", async () => {
    const store = memoryStore();
    await store.putLevel(exam({ A1: { lectura: 10, escucha: 9, gramatica: 8 } }, { art: [3, 10], pasav: [2, 6] }));
    await leaveLevel(store, course, "A1", true, NOW);
    await wantUnits(store, [unit("u58"), unit("u07")], "examen", NOW);
    const v = moduleViews(course, await store.allUnits(), false);
    expect(v.modules.find((m) => m.state === "current" && !m.aside)!.module.id).toBe(A2[0].id);
    expect(v.units.filter((u) => u.unit.level === "A1").every((u) => u.state === "current" && u.aside)).toBe(true);   // todas abiertas
    const one = await plan(store);
    expect(one.today.place!.level).toBe("A2");
    expect(one.today.first!.unit.id).toBe("u07");
    expect(one.week.rows.find((r) => r.id === "leccion")).toMatchObject({ subtitle: `${unit("u07").title}, por tu examen` });
    await finishTest(store, "u07", 10, 10, NOW);
    expect((await store.getUnit("u07"))).toMatchObject({ completed: true, mastery: "prueba" });
    expect((await store.getUnit("u07"))!.wanted).toBeUndefined();
    expect((await plan(store)).today.first).toBeUndefined();              // hoy ya hizo una: el resto del tiempo sigue A2
    expect((await plan(store, LATER)).today.first!.unit.id).toBe("u58");
    await leaveLevel(store, course, "A1", false, NOW);
    expect((await plan(store, LATER)).today.place!.level).toBe("A1");   // se puede volver
  });
  it("sabe las lecciones y no aprueba A1: no repite nada y suma escucha", async () => {
    const store = memoryStore();
    await complete(store, A1);
    await store.putLevel(exam({ A1: { lectura: 9, escucha: 4, gramatica: 10 } }));
    const n = nivelOf(await store.allLevels())!;
    expect([nivelName(n), nivelText(n).title]).toEqual(["Aún no A1", "Lo que falta es escucha"]);
    const units = await store.allUnits();
    expect(units.every((u) => u.completed && !u.wanted)).toBe(true);
    const row = (await plan(memoryStoreWith(units.filter((u) => u.unitId !== moduleProgressId(A1[11])), await store.allLevels()))).week.rows.find((r) => r.id === "refuerzo-escucha");
    expect(row!.subtitle).toBe("Por tu examen: 4 de 12 en escucha de A1");
  });
  it("aprueba A2 sin hacer A1 en la app: nada se da por hecho y puede buscar vacíos", async () => {
    const store = memoryStore();
    await store.putLevel(exam({ A1: { lectura: 12, escucha: 11, gramatica: 12 }, A2: { lectura: 11, escucha: 9, gramatica: 10 } }));
    const n = nivelOf(await store.allLevels())!;
    expect([coveredLevel(n), n.target, n.weak]).toEqual(["A2", "B1", []]);
    expect((await store.allUnits()).length).toBe(0);
    await leaveLevel(store, course, "A1", true, NOW);
    expect(moduleViews(course, await store.allUnits(), false).units.filter((u) => u.state === "completed")).toEqual([]);
  });
  it("sin examen el plan es el de siempre", async () => {
    const store = memoryStore();
    expect(nivelOf(await store.allLevels())).toBeNull();
    const { week, today } = await plan(store);
    expect(today.first).toBeUndefined(); expect(week.rows.some((r) => r.id.startsWith("refuerzo-"))).toBe(false);
  });
});
function memoryStoreWith(units: Awaited<ReturnType<Store["allUnits"]>>, levels: LevelRecord[]): Store {
  const s = memoryStore(); for (const u of units) void s.putUnit(u); for (const l of levels) void s.putLevel(l); return s;
}

describe("temas fallados", () => {
  const topics: LevelRecord["topics"] = { art: [2, 10], aux: [1, 2], pasirr: [1, 2], voc: [3, 5] };
  it("con A1 en gramática ofrece las lecciones de A1 y A2", () => {
    const t = topicsToCheck(nivelOf([exam({ A1: { gramatica: 9 }, A2: { gramatica: 5 } }, topics)]), course, [], new Set());
    expect(t.check.flatMap((c) => c.units.map((u) => u.id))).toEqual(["u07", "u76", "u75"]); expect(t.words).toEqual([3, 5]);
  });
  it("a quien empieza no le adelanta lecciones que el curso enseñará después", () => {
    const n = nivelOf([exam({ A1: { gramatica: 3 } }, topics)]);
    const t = topicsToCheck(n, course, [], new Set(["u07"]));
    expect(t.check.flatMap((c) => c.units.map((u) => u.id))).toEqual(["u07"]); expect(t.later.map((u) => u.id)).toEqual(["u76", "u75"]);
  });
  it("lo ya comprobado o ya en el plan no se vuelve a ofrecer", () => {
    const e = { ...exam({ A1: { gramatica: 9 } }, topics), checked: ["u07", "u76"] };
    expect(topicsToCheck(nivelOf([e]), course, [{ ...emptyProgress("u75"), wanted: { at: "x", by: "examen" } }], new Set()).check).toEqual([]);
  });
});

describe("lecciones que entran primero", () => {
  it("una comprobada que se falla en un repaso vuelve entera; una estudiada no se toca", async () => {
    const store = memoryStore(), u = unit("u01"), other = unit("u02");
    await placeUnits(store, [u], NOW); await finishTest(store, other.id, 10, 10, NOW);
    await wantFromReview(store, course, u.codes[0], NOW); await wantFromReview(store, course, other.codes[0], NOW);
    expect((await store.getUnit("u01"))!.wanted?.by).toBe("repaso"); expect((await store.getUnit("u02"))!.wanted).toBeUndefined();
    const { week } = await plan(store);
    expect(week.rows.find((r) => r.id === "leccion")).toMatchObject({ label: "Lección", subtitle: `${u.title}, la fallaste en un repaso` });
    await finishStep(store, "u01", "practica", NOW); expect((await store.getUnit("u01"))!.wanted).toBeDefined();   // falta su prueba
    await finishTest(store, "u01", 10, 10, NOW); expect((await store.getUnit("u01"))!).toMatchObject({ mastery: "prueba", wantedDone: NOW.toISOString() });
  });
  it("una ya estudiada se recupera con su práctica", async () => {
    const store = memoryStore();
    await finishTest(store, "u01", 10, 10, new Date("2026-12-27T12:00:00")); await wantUnits(store, [unit("u01")], "examen", NOW);
    expect((await plan(store)).week.rows.find((r) => r.id === "leccion")).toMatchObject({ label: "Repetir una lección", href: "#/unidad/u01/practica" });
    await finishStep(store, "u01", "practica", NOW, { correct: 5, total: 10 });
    expect((await store.getUnit("u01"))!.wanted).toBeUndefined(); expect((await store.getUnit("u01"))!.completed).toBe(true);
  });
  it("comprobar todas las lecciones de un módulo no salta su Entrada, su salida ni su cierre", () => {
    const m = moduleViews(course, A1[0].units.map((id) => masterByCheck(emptyProgress(id), NOW)), false).modules;
    expect(m[0].steps.filter((s) => s.done).map((s) => s.id)).toEqual(["capsulas"]); expect(m[0].next).toBe("entrada"); expect(m[1].state).toBe("locked");
  });
  it("el plan normal deja el camino en su orden", async () => {
    const store = memoryStore(); await wantUnits(store, [unit("u07")], "examen", NOW);
    const { today, week } = await plan(store, NOW, 45, true);
    expect(today.first).toBeUndefined(); expect(week.rows.some((r) => r.subtitle?.includes("por tu examen"))).toBe(false); expect(today.place!.view.module.id).toBe(A1[0].id);
  });
  it.each([45, 75] as const)("la sesión extra no alarga el día (%i min)", async (minutes) => {
    const store = memoryStore(); await complete(store, A1.slice(0, 2));
    const before = (await plan(store, NOW, minutes)).week.rows.reduce((n, r) => n + r.minutes, 0);
    await store.putLevel(exam({ A1: { lectura: 9, escucha: 4, gramatica: 10 } }));
    const { rows } = (await plan(store, NOW, minutes)).week;
    expect(rows.some((r) => r.id === "refuerzo-escucha")).toBe(true);
    expect(rows.reduce((n, r) => n + r.minutes, 0)).toBeLessThanOrEqual(Math.max(before, minutes) + 8);
    expect(new Set(rows.map((r) => r.href)).size).toBe(rows.length);   // ningún audio dos veces el mismo día
  });
});

describe("copia de seguridad", () => {
  it("guarda y repone el resultado, las lecciones comprobadas y las que entran primero", async () => {
    const a = memoryStore(), b = memoryStore();
    await a.putLevel({ ...exam({ A1: { lectura: 9 } }, { art: [1, 10] }), checked: ["u07"] });
    await placeUnits(a, [unit("u01")], NOW); await wantUnits(a, [unit("u07")], "examen", NOW); await leaveLevel(a, course, "A1", true, NOW);
    await restoreBackup(b, parseBackup(JSON.stringify(await exportBackup(a, NOW))));
    expect(await b.allLevels()).toEqual(await a.allLevels()); expect(await b.allUnits()).toEqual(await a.allUnits());
  });
  it("una copia antigua sigue sirviendo y un resultado dañado se rechaza", () => {
    const old = { app: "italiano-contrastivo", version: 2, exportedAt: "x", cards: [], logs: [], days: [], units: [{ ...emptyProgress("u01"), completed: true, mastery: "ubicacion" }] };
    expect(parseBackup(JSON.stringify(old)).units).toHaveLength(1);
    expect(() => parseBackup(JSON.stringify({ ...old, version: 3, levels: [{ id: "a", date: "b", kind: "oficial", scores: { A1: { lectura: "9" } } }] }))).toThrow(/nivel/);
  });
});
