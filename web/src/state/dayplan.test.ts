import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { BLOCK_OF_STEP, EXTERNA_KEY, HABLA_KEY, planSession, REFUERZO_KEY } from "./dayplan";
import type { WeakSpot } from "./weak";
import { emptyProgress, markStep, STEPS, stepsFor } from "./course";
import { planToday } from "./session";
import { newCard } from "./srs";
import type { DayProgress } from "./store";

import { readItems } from "../test/realPack";
import { freeReadings } from "./leerMas";
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { capsules: read("capsules.json"), itemsByCode: readItems(), lexemes: read("lexemes.json"), sentences: read("sentences.json"), manifest: read("manifest.json"), course: read("course.json") } as ContentPack;
const U1 = pack.course.units[0].id;
const NOW = new Date("2026-11-18T12:00:00.000Z");
const day: DayProgress = { date: "2026-11-18", reviewsDone: 0, capsulesDone: [] };
const M1 = pack.course.modules![0].id;
// Con la Entrada del primer módulo hecha, la primera cápsula es la actual; si no, «Hoy» propone la Entrada.
const entradaHecha = { ...emptyProgress(`mod:${M1}`), done: { entrada: NOW.toISOString() } };
const sessionFor = (units = [entradaHecha] as ReturnType<typeof emptyProgress>[], d: DayProgress = day, weak: WeakSpot[] = []) =>
  planSession({ plan: planToday({ pack, cards: [], day: d, now: NOW, units }), day: d, pack, weak, units });
const WEAK: WeakSpot[] = [{ code: pack.course.units[0].codes[0], unitId: U1, title: "Tema débil", ok: 2, n: 8, accuracy: 0.25 }];

/** El plan sin las dos filas de «Ganar fluidez» (que van al final, después de Italiano real). */
const core = <T extends { label?: string }>(b: T[]): T[] => b.filter((x) => x.label !== "Lectura fácil" && x.label !== "Habla");

describe("sesión de hoy", () => {
  it("cada paso de la unidad pertenece a un bloque de las fuentes", () => {
    expect(BLOCK_OF_STEP).toEqual({ descubre: "lectura", palabras: "repaso", lectura: "lectura", capsula: "gimnasio", practica: "gimnasio", escucha: "voz", practica2: "gimnasio", prueba: "gimnasio" });
  });
  it("empieza con el repaso y sigue el ciclo de la unidad (lectura primero)", () => {
    const b = sessionFor();
    expect(b[0].key).toBe("repaso");
    expect(b[1]).toMatchObject({ key: "lectura", step: "descubre", done: false });
    expect(b.map((x) => x.step)).toContain("capsula"); // las unidades de vocabulario y de sonidos intercalan «Palabras» antes
  });
  it("no se corta por tiempo: trae todos los pasos que faltan de la cápsula, en orden", () => {
    const b = sessionFor();
    const unit = pack.course.units[0];
    expect(b.filter((x) => x.step).map((x) => x.step)).toEqual(stepsFor(unit));
    expect(b.filter((x) => x.step).every((x) => x.subtitle.length > 0)).toBe(true);
  });
  it("sin temas débiles no hay fila de Refuerzo", () => {
    expect(sessionFor().some((x) => x.label === "Refuerzo")).toBe(false);
  });
  it("con temas débiles el Refuerzo va después del repaso y antes de los pasos", () => {
    const b = sessionFor(undefined, day, WEAK);
    expect(b[1]).toMatchObject({ label: "Refuerzo", href: "#/debiles", done: false, strand: "foco" });
    expect(b[2].step).toBe("descubre");
  });
  it("el Refuerzo queda hecho cuando hoy se anotó la tanda", () => {
    const b = sessionFor(undefined, { ...day, stepsDone: [REFUERZO_KEY] }, WEAK);
    expect(b.find((x) => x.label === "Refuerzo")).toMatchObject({ done: true });
  });
  it("cada bloque lleva su hebra y su etiqueta", () => {
    const b = sessionFor();
    expect(b[0]).toMatchObject({ strand: "foco", label: "Repaso" });
    expect(b[1]).toMatchObject({ strand: "foco", label: "Descubre" });
    const m = sessionFor([]); // sin la Entrada hecha, hoy toca un paso propio del módulo
    expect(m[1]).toMatchObject({ strand: "entrada", label: "Entrada" });
  });
  it("los pasos hechos hoy aparecen como hechos y los demás continúan", () => {
    const u = markStep(emptyProgress(U1), "descubre", NOW);
    const d = { ...day, stepsDone: [`${U1}:descubre`] };
    const b = sessionFor([u], d);
    expect(b.find((x) => x.step === "descubre")).toMatchObject({ done: true });
    expect(b.find((x) => x.step === "capsula")).toMatchObject({ done: false });
  });
  it("la Entrada terminada hoy queda con ✓ aunque el plan ya esté en la primera cápsula", () => {
    const b = sessionFor([entradaHecha], { ...day, stepsDone: [`mod:${M1}:entrada`] });
    expect(b.find((x) => x.label === "Entrada")).toMatchObject({ done: true, href: `#/modulo/${M1}/entrada` });
    expect(b.find((x) => x.step === "descubre")).toMatchObject({ done: false });
  });
  it("una cápsula terminada hoy queda con ✓ (una sola fila) cuando el plan pasa a la siguiente", () => {
    const unit = pack.course.units[0];
    const full = { ...stepsFor(unit).reduce((p, s) => markStep(p, s, NOW), emptyProgress(U1)), completed: true };
    const d = { ...day, stepsDone: [`mod:${M1}:entrada`, ...stepsFor(unit).map((s) => `${U1}:${s}`)] };
    const b = sessionFor([entradaHecha, full], d);
    const hechos = b.filter((x) => x.done && x.href.startsWith(`#/unidad/${U1}/`));
    expect(hechos).toHaveLength(1);
    expect(hechos[0]).toMatchObject({ label: "Cápsula terminada", subtitle: `Hecho hoy · ${unit.title}` });
    expect(b.some((x) => !x.done && x.href.startsWith("#/unidad/") && !x.href.startsWith(`#/unidad/${U1}/`))).toBe(true);   // y sigue la siguiente cápsula
  });
  it("lo que salta la prueba de ubicación no sale como hecho hoy", () => {
    const unit = pack.course.units[0];
    const placed = { ...stepsFor(unit).reduce((p, s) => markStep(p, s, NOW), emptyProgress(U1)), completed: true };
    const b = sessionFor([entradaHecha, placed], day);   // sin registro de hoy en esa unidad
    expect(b.some((x) => x.done && x.href.startsWith(`#/unidad/${U1}/`))).toBe(false);
  });
  it("con todos los módulos hechos Hoy ofrece el hito y, aprobado, solo el repaso", () => {
    const all = pack.course.units.map((u: { id: string }) => STEPS.reduce((p, s) => markStep({ ...p, completed: true }, s, NOW), emptyProgress(u.id)));
    const mods = pack.course.modules!.map((m) => ({ ...emptyProgress(`mod:${m.id}`), completed: true }));   // y todos los módulos cerrados
    const route = (b: { href: string }[]) => core(b as ReturnType<typeof sessionFor>).filter((x) => x.href !== "#/real");   // sin Italiano real ni fluidez, que van al final
    const b = route(sessionFor([...all, ...mods]));   // sin hito aprobado, el siguiente tramo del camino es el examen de hito
    expect(b.map((x) => x.href)).toEqual(["#/repaso", "#/hito/A1"]);
    const h1 = { ...emptyProgress("hito:A1"), completed: true };
    expect(route(sessionFor([...all, ...mods, h1])).map((x) => x.href)).toEqual(["#/repaso", "#/hito/A2"]);   // con el hito A1 aprobado y A2 abierto, el siguiente tramo es el hito A2
    const passed = route(sessionFor([...all, ...mods, h1, { ...emptyProgress("hito:A2"), completed: true }])) as ReturnType<typeof sessionFor>;   // con los dos hitos aprobados solo queda el repaso: no se ofrece ninguna unidad de otro nivel
    expect(passed.map((x) => x.key)).toEqual(["repaso"]);
  });
  it("al empezar (sin Entrada hecha) la sesión propone la Entrada del primer módulo", () => {
    const b = core(sessionFor([]));
    expect(b.map((x) => x.key)).toEqual(["repaso", "lectura", "lectura"]);
    expect(b[1]).toMatchObject({ href: `#/modulo/${M1}/entrada`, done: false });
    expect(b[1].subtitle).toContain("Entrada");
  });
  it("termina con 10 minutos de italiano real de la Biblioteca, que se marcan al registrar tiempo", () => {
    const b = core(sessionFor([]));
    expect(b.at(-1)).toMatchObject({ label: "Italiano real", href: "#/real", strand: "entrada", done: false, seconds: 600 });
    expect(core(sessionFor([], { ...day, stepsDone: [EXTERNA_KEY] })).at(-1)).toMatchObject({ done: true });
  });
  it("«Italiano real» propone un recurso concreto de tu nivel, gratuito o con parte gratuita, y lo cambia de un día a otro", () => {
    const library = read("library.json") as NonNullable<ContentPack["library"]>;
    const withLib = { ...pack, library } as ContentPack;
    const on = (date: string) => core(planSession({ plan: planToday({ pack: withLib, cards: [], day: { ...day, date }, now: NOW, units: [] }), day: { ...day, date }, pack: withLib })).at(-1)!;
    const names = new Set<string>();
    for (let d = 1; d <= 14; d++) {
      const b = on(`2026-12-${String(d).padStart(2, "0")}`);
      const r = library.find((x) => b.subtitle.includes(x.title))!;
      expect(r, b.subtitle).toBeTruthy();
      expect(r.levels).toContain("A1");
      expect(r.strand).toBe("entrada");
      expect(r.cost).not.toBe("pago");
      expect(b.href).toBe(`#/real/${r.id}`);
      names.add(r.id);
    }
    expect(names.size).toBeGreaterThan(2);
    expect(on("2026-12-01").subtitle).toBe(on("2026-12-01").subtitle);   // el mismo día, la misma propuesta
  });
  it("sin biblioteca cargada, «Italiano real» lleva a su pantalla", () => {
    expect(core(sessionFor([])).at(-1)!.href).toBe("#/real");
  });
  it("«Ganar fluidez» cierra el plan: una lectura fácil de tu nivel que no hayas leído y «Habla» con el tema de tu módulo", () => {
    const withReads = { ...pack, readings: read("readings.json") } as ContentPack;
    const b = planSession({ plan: planToday({ pack: withReads, cards: [], day, now: NOW, units: [entradaHecha] }), day, pack: withReads, readIds: new Set() });
    const [lect, habla] = b.slice(-2);
    expect(lect).toMatchObject({ label: "Lectura fácil", strand: "fluidez", done: false });
    expect(habla).toMatchObject({ label: "Habla", strand: "fluidez", href: `#/habla/${M1}`, done: false });
    expect(lect.href).toMatch(/^#\/leer\/lf_/);
    const free = freeReadings(withReads);
    expect(free.map((r) => `#/leer/${r.id}`)).toContain(lect.href);
  });
  it("la lectura de hoy es la siguiente que no has leído; si ya leíste todas, vuelve a una", () => {
    const withReads = { ...pack, readings: read("readings.json") } as ContentPack;
    const free = freeReadings(withReads);
    const first = (readIds: Set<string>, d: DayProgress = day) => planSession({ plan: planToday({ pack: withReads, cards: [], day: d, now: NOW, units: [entradaHecha] }), day: d, pack: withReads, readIds }).slice(-2)[0].href;
    expect(first(new Set())).toBe(`#/leer/${free[0].id}`);
    expect(first(new Set([free[0].id]))).toBe(`#/leer/${free[1].id}`);
    expect(first(new Set(free.map((r) => r.id)))).toMatch(/^#\/leer\/lf_/);
  });
  it("cada fila de fluidez se marca como hecha con su registro de hoy", () => {
    const withReads = { ...pack, readings: read("readings.json") } as ContentPack;
    const lectura = freeReadings(withReads)[0];
    const d = { ...day, freeRead: [{ id: lectura.id, words: 40 }], stepsDone: [HABLA_KEY] };
    const b = planSession({ plan: planToday({ pack: withReads, cards: [], day: d, now: NOW, units: [entradaHecha] }), day: d, pack: withReads, readIds: new Set([lectura.id]) });
    expect(b.find((x) => x.label === "Lectura fácil")).toMatchObject({ done: true });
    expect(b.find((x) => x.label === "Habla")).toMatchObject({ done: true });
  });
});

describe("Repaso en Hoy", () => {
  const cards = Array.from({ length: 15 }, (_, i) => newCard({ kind: "error_code", ref: `ERR_T${i}` }, "not_applicable", new Date("2026-11-17T12:00:00.000Z")));
  const repaso = (reviewsDone: number) => {
    const d: DayProgress = { ...day, reviewsDone };
    return planSession({ plan: planToday({ pack, cards, day: d, now: NOW, units: [entradaHecha] }), day: d, pack, weak: [], units: [entradaHecha] })[0];
  };
  it("sin repasar nada, el repaso está pendiente", () => expect(repaso(0).done).toBe(false));
  it("a mitad de la tanda sigue pendiente; con una tanda completa (12) queda con ✓ aunque sobren vencidas", () => {
    expect(repaso(5).done).toBe(false);
    expect(repaso(12).done).toBe(true);
  });
});
