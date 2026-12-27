import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ContentPack, ListeningLinks } from "../content/load";
import { applyPractice, applyTest, canDoStep, emptyProgress, nextStep, unitViews } from "./course";
import { exportBackup, parseBackup, restoreBackup } from "./backup";
import { moduleProgressId } from "./modules";
import { chooseMinutes, finishListening, finishPartnerSession, finishStep, finishTest } from "./progress";
import { planToday, reviewQueue } from "./session";
import { newCard, review } from "./srs";
import { WORD_PREFIX } from "./words";
import { memoryStore, type DayMinutes, type DayProgress, type UnitProgress } from "./store";
import { catchingUp, missedDays, moduleWeek, pauseNewWords, linkMinutes, pickLink, WEEK_SHAPE, weekPlan, weekday } from "./weekplan";

const dir = join(__dirname, "../../public/content");
const read = <T,>(f: string): T => JSON.parse(readFileSync(join(dir, f), "utf8")) as T;
const pack = { course: read("course.json"), sentences: read("sentences.json"), capsules: read("capsules.json"), readings: read("readings.json"), lexemes: [], itemsByCode: {}, manifest: {}, links: read<ListeningLinks>("listening_links.json") } as unknown as ContentPack;
const mods = pack.course.modules!;
const MONDAY = "2026-12-21";
const dateAt = (i: number) => `2026-12-${21 + i}`;
const at = (date: string) => new Date(`${date}T12:00:00`);
const doneUnit = (unitId: string, when = "2026-12-10T10:00:00.000Z"): UnitProgress => ({ unitId, done: { prueba: when }, testBest: 1, completed: true, completedAt: when, mastery: "prueba" });
const doneModule = (id: string): UnitProgress => ({ ...emptyProgress(moduleProgressId(id)), done: { entrada: "2026-12-10T10:00:00.000Z" }, completed: true, completedAt: "2026-12-12T10:00:00.000Z" });
/** Módulo 1 completo y la primera lección del 2 hecha. */
const midway = (): UnitProgress[] => [doneModule("m01"), ...mods[0].units.map((u) => doneUnit(u)), { ...emptyProgress("mod:m02"), done: { entrada: "2026-12-18T10:00:00.000Z" } }, doneUnit(mods[1].units[0])];
const dueCards = () => [review(newCard({ kind: "error_code", ref: "ERR_AUX_ESSERE" }, "neutral", at("2026-12-01")), 3, at("2026-12-01")).card];
const studied = (...dates: string[]): DayProgress[] => dates.map((date) => ({ date, reviewsDone: 3, capsulesDone: [] }));
function run(date: string, minutes: DayMinutes, o: { units?: UnitProgress[]; day?: Partial<DayProgress>; days?: DayProgress[]; cards?: ReturnType<typeof dueCards> } = {}) {
  const units = o.units ?? midway(), cards = o.cards ?? dueCards();
  const day: DayProgress = { date, reviewsDone: 0, capsulesDone: [], minutes, ...o.day };
  const prev = new Date(at(date).getTime() - 86_400_000).toLocaleDateString("en-CA");
  const days = o.days ?? studied(prev);
  return weekPlan({ plan: planToday({ pack, cards, day, now: at(date), units }), day, days, units, pack });
}
const ids = (p: { rows: { id: string }[] }) => p.rows.map((r) => r.id);

describe("la semana tipo", () => {
  it("lunes es 0 y domingo es 6", () => { expect(weekday(MONDAY)).toBe(0); expect(weekday(dateAt(6))).toBe(6); });
  it("las sumas de la tabla: 45 minutos de lunes a sábado y 30 el domingo", () => {
    const total = WEEK_SHAPE.map((s) => s.review + (s.listen?.[1] ?? 0) + s.lesson + s.use.reduce((n, [, m]) => n + m, 0));
    expect(total).toEqual([45, 45, 45, 45, 45, 45, 30]);
  });
  it("45 min: cada día trae sus partes y en su orden", () => {
    expect(ids(run(dateAt(0), 45))).toEqual(["repaso", "escucha-nuevo", "leccion"]);
    expect(ids(run(dateAt(1), 45))).toEqual(["repaso", "escucha-dictado", "leccion", "contar"]);
    expect(ids(run(dateAt(2), 45))).toEqual(["repaso", "escucha-video", "leccion"]);
    expect(ids(run(dateAt(3), 45))).toEqual(["repaso", "escucha-repetir", "leccion", "escribir"]);
    expect(ids(run(dateAt(4), 45))).toEqual(["repaso", "escucha-segundo", "leccion", "ia"]);
    expect(ids(run(dateAt(5), 45))).toEqual(["repaso", "escucha-cuento", "contar", "reescribir"]);
    expect(ids(run(dateAt(6), 45))).toEqual(["pareja"]);
  });
  it("15 min: repaso y reoír, cualquier día, y suman casi 15 con el repaso lleno", () => {
    for (let i = 0; i < 7; i++) { const p = run(dateAt(i), 15, { day: { reviewsDone: 19 } }); expect(ids(p)).toEqual(["repaso", "escucha-reoir"]); const sum = p.rows.reduce((n, r) => n + r.minutes, 0); expect(sum <= 16 && sum >= 12, `${sum}`).toBe(true); }
  });
  it("con una sola tarjeta el repaso no dice 8 minutos, y la lección usa el resto (ronda 13, menor 9)", () => {
    const one = run(MONDAY, 45), full = run(MONDAY, 45, { day: { reviewsDone: 19 } });
    const m = (p: typeof one, id: string) => p.rows.find((r) => r.id === id)!.minutes;
    expect(m(one, "repaso")).toBe(1); expect(m(full, "repaso")).toBe(8);
    expect(m(one, "leccion")).toBeGreaterThanOrEqual(m(full, "leccion"));
    // Ninguna lección a medias deja el día en menos de 35 de 45 minutos, si la lección tiene más pasos.
    const total = one.rows.reduce((n, r) => n + r.minutes, 0);
    expect(total).toBeGreaterThanOrEqual(35); expect(total).toBeLessThanOrEqual(55);
  });
  it("75 min: agrega conversar con la IA y audio fácil; el viernes alarga la conversación en vez de repetirla", () => {
    for (let i = 0; i < 6; i++) {
      const p = ids(run(dateAt(i), 75));
      expect(p.filter((x) => x === "ia"), String(i)).toHaveLength(1);
      expect(p.at(-1)).toBe("escucha-facil");
    }
    expect(run(dateAt(4), 75).rows.find((r) => r.id === "ia")!.minutes).toBe(25);
    expect(ids(run(dateAt(6), 75))).toEqual(["repaso", "pareja", "leccion", "escucha-facil"]);
  });
  it("cada plan suma lo elegido o dice por qué no", () => {
    for (let i = 0; i < 7; i++) for (const m of [15, 45, 75] as const) for (const u of [[], midway()]) {
      const p = run(dateAt(i), m, { units: u, day: { reviewsDone: 19 } }), total = (p.spent ?? 0) + p.rows.reduce((n, r) => n + r.minutes, 0);
      if (Math.abs(total - m) > 3) expect(p.timeNote, `${i} ${m} ${total}`).toBeTruthy(); else expect(p.timeNote).toBeUndefined();
    }
    expect(run(dateAt(6), 45).timeNote).toContain("domingos");
  });
  it("el día del examen no se le suma nada que no quepa, y se dice cuánto dura", () => {
    const all = mods.filter((m) => m.level === "A1").flatMap((m) => [doneModule(m.id), ...m.units.map((u) => doneUnit(u))]);
    const p = run(MONDAY, 15, { units: all });
    expect(ids(p)).toEqual(["examen"]); expect(p.timeNote).toContain("45 min");
    expect(ids(run(MONDAY, 45, { units: all }))).toEqual(["examen"]);
    expect(run(MONDAY, 75, { units: all }).rows.reduce((n, r) => n + r.minutes, 0)).toBeLessThanOrEqual(75);
  });
  it("ninguna fila se repite en ninguna combinación", () => {
    for (let i = 0; i < 7; i++) for (const m of [15, 45, 75] as const) for (const u of [[], midway()]) { const p = ids(run(dateAt(i), m, { units: u })); expect(new Set(p).size, `${i} ${m}`).toBe(p.length); expect(p.length).toBeGreaterThan(0); }
  });
  it("el primer día, sea cual sea, es entrar al módulo y después oír: la lección va antes del audio real, y no pide hablar ni escribir sin haber estudiado nada", () => {
    for (let i = 0; i < 7; i++) expect(ids(run(dateAt(i), 45, { units: [], cards: [], days: [] }))).toEqual(["leccion", "sigue-u37", "escucha-nuevo"]);
    const first = run(MONDAY, 45, { units: [], cards: [], days: [] }).rows.reduce((n, r) => n + r.minutes, 0); expect(first >= 38 && first <= 48, `${first}`).toBe(true);
    expect(run(MONDAY, 45, { units: [], cards: [], days: [] }).rows[0].href).toBe("#/modulo/m01/entrada");
    expect(ids(run(MONDAY, 75, { units: [], cards: [], days: [] })).slice(0, 2)).toEqual(["leccion", "sigue-u37"]);
  });
  it("recién abierto un módulo, se habla y se escucha sobre el anterior; con una lección hecha, sobre el nuevo", () => {
    const fresh = midway().slice(0, -1);
    expect(run(dateAt(6), 45, { units: fresh }).focus?.id).toBe("m01");
    expect(run(dateAt(6), 45).focus?.id).toBe("m02");
  });
  it("con todos los módulos del nivel hechos, el bloque de lección es el examen; no se pierde ni en 15 minutos ni el domingo", () => {
    const a1 = mods.filter((m) => m.level === "A1");
    const units = [...a1.map((m) => doneModule(m.id)), ...a1.flatMap((m) => m.units.map((u) => doneUnit(u)))];
    for (let i = 0; i < 7; i++) for (const m of [15, 45, 75] as const) expect(ids(run(dateAt(i), m, { units })), `${i} ${m}`).toContain("examen");
  });
});

describe("el bloque de lección", () => {
  it("queda hecho cuando el siguiente paso ya no cabe, y mientras tanto ofrece lo que sigue", () => {
    const before = run(dateAt(1), 45).rows.find((r) => r.id === "leccion")!;
    expect(before.done).toBe(false);
    const unit = mods[1].units[1];
    const units = [...midway(), { ...emptyProgress(unit), done: { descubre: "x", capsula: "x", practica: "x", palabras: "x" } }];
    const after = run(dateAt(1), 45, { units, day: { reviewsDone: 19, stepsDone: [`${unit}:descubre`, `${unit}:capsula`, `${unit}:practica`] } }).rows.find((r) => r.id === "leccion")!;
    expect(after).toMatchObject({ done: true, subtitle: "Hecho hoy" });
  });
  it("el refuerzo le quita minutos a la lección, no se suma", () => {
    const units = midway(), day: DayProgress = { date: MONDAY, reviewsDone: 0, capsulesDone: [], minutes: 45 };
    const plan = planToday({ pack, cards: dueCards(), day, now: at(MONDAY), units });
    const p = weekPlan({ plan, day, days: [], units, pack, weak: [{} as never] });
    expect(ids(p)).toEqual(["repaso", "escucha-nuevo", "refuerzo", "leccion"]);
  });
});

describe("si faltas días", () => {
  it("cuenta los días sin estudiar antes de hoy", () => {
    expect(missedDays([], MONDAY)).toBe(0);
    expect(missedDays(studied("2026-12-20"), MONDAY)).toBe(0);
    expect(missedDays(studied("2026-12-19"), MONDAY)).toBe(1);
    expect(missedDays(studied("2026-12-13"), MONDAY)).toBe(7);
  });
  it("1 día: el plan de hoy, sin aviso", () => { const p = run(dateAt(1), 45, { days: studied("2026-12-20") }); expect(p.note).toBeUndefined(); expect(ids(p)).toEqual(ids(run(dateAt(1), 45))); });
  it("de 2 a 6: mismo plan, aviso, y ninguna palabra nueva mientras quede repaso", () => {
    const days = studied("2026-12-17");
    const p = run(MONDAY, 45, { days });
    expect(p.note).toContain("Pasaron 3 días");
    expect(ids(p)).toEqual(ids(run(MONDAY, 45)));
    const word = newCard({ kind: "lexeme", ref: `${WORD_PREFIX}casa` }, "neutral", at("2026-12-01"));
    const cards = [...dueCards(), word];
    expect(pauseNewWords(days, MONDAY, cards, at(MONDAY))).toBe(true);
    expect(pauseNewWords(days, MONDAY, [word], at(MONDAY))).toBe(false);   // terminado el repaso, vuelven a entrar
    expect(pauseNewWords(studied("2026-12-20"), MONDAY, cards, at(MONDAY))).toBe(false);
    const queue = (pauseNew: boolean) => reviewQueue({ pack, cards, now: at(MONDAY), day: { date: MONDAY, reviewsDone: 0, capsulesDone: [] }, pauseNew }).length;
    expect([queue(true), queue(false)]).toEqual([1, 2]);
  });
  it("la pausa de palabras sigue los días siguientes a la vuelta, y termina a la semana", () => {
    expect(catchingUp(studied("2026-12-16", "2026-12-20"), MONDAY)).toBe(true);
    expect(catchingUp(studied("2026-12-01", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"), MONDAY)).toBe(false);
  });
  it("7 o más: repaso y repetir la última lección, sin lección nueva; al día siguiente vuelve el plan normal", () => {
    const p = run(MONDAY, 45, { days: studied("2026-12-10") });
    expect(ids(p).slice(0, 2)).toEqual(["repaso", "repetir-leccion"]);
    expect(ids(p)).not.toContain("leccion");
    expect(ids(run(dateAt(1), 45, { days: studied("2026-12-10", MONDAY) }))).toContain("leccion");
  });
});

describe("escucha del día", () => {
  const links = pack.links!.modules.m02;
  const p = (...h: string[]): UnitProgress => ({ ...emptyProgress("mod:m02"), done: Object.fromEntries(h.map((x, i) => [`audio:${x}`, `2026-12-1${i}`])) });
  it("nuevo va al primero sin oír; reoír, al último oído; sin nada oído, reoír es oír por primera vez", () => {
    expect(pickLink(links, p(), "nuevo")).toMatchObject({ link: { id: "m02-a1b" }, mode: "nuevo" });
    expect(pickLink(links, p("m02-a1b"), "segundo")).toMatchObject({ link: { id: "m02-a2b" } });
    expect(pickLink(links, p("m02-a2b", "m02-a1b"), "dictado")).toMatchObject({ link: { id: "m02-a1b" }, mode: "dictado" });
    expect(pickLink(links, p(), "repetir")).toMatchObject({ link: { id: "m02-a1b" }, mode: "nuevo" });
    expect(pickLink(links, p("m02-a1b", "m02-a2b"), "nuevo")).toMatchObject({ mode: "reoir" });
  });
  it("un módulo sin video ofrece un audio", () => expect(pickLink(pack.links!.modules.a2m08, undefined, "video")!.link.id).toBe("a2m08-a1b"));
  it("los minutos salen de lo que dura el material, no de un valor fijo", () => {
    const v = links.listen[0], pod = pack.links!.modules.m11.listen[0];
    expect(linkMinutes(v, "nuevo", 15)).toBe(Math.ceil((2 * (v.end! - v.start!)) / 60 + v.words!.length * 0.2 + 1.5));
    expect(linkMinutes(v, "reoir", 7)).toBeLessThan(linkMinutes(v, "nuevo", 15));
    expect(linkMinutes(pod, "facil", 15)).toBeLessThanOrEqual(5);   // un episodio de un minuto no son 15
    expect(linkMinutes({ id: "x", title: "x", url: "https://x", source: "x" }, "nuevo", 15)).toBe(15);
  });
  it("semana orientativa: 1 de 2, 2 de 2 y luego solo «3»", () => {
    const u = [{ ...emptyProgress("mod:m02"), done: { entrada: "2026-12-07T12:00:00.000Z" } }];
    expect(moduleWeek(mods[1], [], MONDAY, 2)).toEqual({ n: 1, of: 2 });
    expect(moduleWeek(mods[1], u, "2026-12-14", 2)).toEqual({ n: 2, of: 2 });
    expect(moduleWeek(mods[1], u, MONDAY, 2)).toEqual({ n: 3 });
  });
});

describe("lo que se guarda (opcional: no cambia lo anterior)", () => {
  it("tiempo elegido, audio oído y sesión con la pareja van y vuelven en la copia; nada de eso completa pasos", async () => {
    const store = memoryStore();
    await store.putUnit({ ...emptyProgress("mod:m02"), done: { entrada: "x", "pareja:0": "y" } });
    await chooseMinutes(store, 15, at(MONDAY));
    await finishListening(store, "m02", "m02-a1b", "nuevo", 10, at(MONDAY));
    await finishPartnerSession(store, "m02", { at: at(MONDAY).toISOString(), seconds: 1500, achieved: "ayuda" });
    const u = (await store.getUnit("mod:m02"))!;
    expect(u).toMatchObject({ completed: false, sessions: [{ seconds: 1500, achieved: "ayuda" }] });
    expect(Object.keys(u.done).sort()).toEqual(["audio:m02-a1b", "entrada", "pareja:0"]);
    expect(await store.getDay(MONDAY)).toMatchObject({ minutes: 15, stepsDone: ["escucha-real:nuevo", "pareja"], seconds: { entrada: 600, salida: 1500 } });
    const other = memoryStore();
    await restoreBackup(other, parseBackup(JSON.stringify(await exportBackup(store, at(MONDAY)))));
    expect(await other.allUnits()).toEqual(await store.allUnits());
    expect(await other.allDays()).toEqual(await store.allDays());
  });
});

describe("la práctica extra (dictado y voz, más práctica) nunca hace falta para avanzar", () => {
  const unit = pack.course.units.find((u) => u.id === mods[0].units[0])!;
  const until = (score: { correct: number; total: number }) => async () => {
    const store = memoryStore();
    for (const s of ["palabras", "descubre", "lectura", "capsula"] as const) await finishStep(store, unit.id, s, at(MONDAY));
    await finishStep(store, unit.id, "practica", at(MONDAY), score);
    return { store, p: (await store.getUnit(unit.id))! };
  };
  it("tras la práctica viene «Ahora tú» y luego la prueba, con cualquier nota", async () => {
    for (const score of [{ correct: 9, total: 10 }, { correct: 1, total: 10 }]) {
      const { store, p } = await until(score)();
      expect(nextStep(p, unit)).toBe("dilo");
      await finishStep(store, unit.id, "dilo", at(MONDAY));
      expect(nextStep((await store.getUnit(unit.id))!, unit)).toBe("prueba");
    }
  });
  it("la práctica extra se abre al terminar la práctica y no antes", async () => {
    const { p } = await until({ correct: 10, total: 10 })();
    const v = unitViews({ ...pack.course, units: [unit] }, [p], false)[0];
    expect(canDoStep(v, "practica2")).toBe(true);
    expect(canDoStep(v, "escucha")).toBe(true);
    expect(canDoStep(v, "prueba")).toBe(false);   // falta «Ahora tú»
    const fresh = unitViews({ ...pack.course, units: [unit] }, [emptyProgress(unit.id)], false)[0];
    expect(canDoStep(fresh, "practica2")).toBe(false);
  });
  it("si fallas la prueba hay que rehacer la práctica, no la práctica extra", async () => {
    const { store } = await until({ correct: 10, total: 10 })();
    await finishStep(store, unit.id, "dilo", at(MONDAY));
    await finishTest(store, unit.id, 1, 10, at(MONDAY));
    expect(nextStep((await store.getUnit(unit.id))!, unit)).toBe("practica");
    await finishStep(store, unit.id, "practica", at(MONDAY), { correct: 10, total: 10 });
    expect(nextStep((await store.getUnit(unit.id))!, unit)).toBe("prueba");
  });
  it("una lección a medias con la forma anterior sigue: lo hecho vale y lo que era obligatorio ya no bloquea", async () => {
    const old = { ...emptyProgress(unit.id), done: { descubre: "x", palabras: "x", lectura: "x", capsula: "x", practica: "x", escucha: "x" } };
    expect(nextStep(old, unit)).toBe("dilo");
    expect(applyTest(applyPractice(emptyProgress(unit.id), 10, 10), 10, 10, at(MONDAY)).progress.completed).toBe(true);
  });
});

describe("solo se pide repetir lo que consta (docs/loop/ronda-22-disenador.md, I1)", () => {
  const skipped = (id: string): UnitProgress => ({ ...doneUnit(id), done: {}, mastery: "ubicacion" });
  const row = (p: ReturnType<typeof run>, id: string) => p.rows.find((r) => r.id === id);
  it("tras la prueba de ubicación el día empieza por la lección, sin «otra vez», y con el módulo que toca", () => {
    const units = [{ ...emptyProgress(moduleProgressId("m01")), completed: true, completedAt: at(dateAt(5)).toISOString() }, ...mods[0].units.map(skipped)];
    for (const m of [15, 45, 75] as DayMinutes[]) {
      const p = run(dateAt(5), m, { units, days: [] });
      expect(p.rows[0].id).toBe("leccion"); expect(row(p, "contar")).toBeUndefined(); expect(row(p, "reescribir")).toBeUndefined(); expect(p.focus?.id).toBe("m02");
    }
  });
  it("sin registro, el sábado se cuenta y se escribe por primera vez; con registro, se repite y se dice qué día fue", () => {
    const none = run(dateAt(5), 45);
    expect(row(none, "contar")!.subtitle).toBe("Tres veces, sobre el tema de tu módulo"); expect(row(none, "reescribir")!.label).toBe("Escribir");
    const days: DayProgress[] = [{ date: dateAt(2), reviewsDone: 3, capsulesDone: [], stepsDone: ["habla-diaria"] }, { date: dateAt(3), reviewsDone: 3, capsulesDone: [], stepsDone: ["mod:m01:salida:escritura"] }, ...studied(dateAt(4))];
    const some = run(dateAt(5), 45, { days });
    expect(row(some, "contar")!.subtitle).toContain("el miércoles"); expect(row(some, "reescribir")!.label).toBe("Escribirlo otra vez");
  });
});
