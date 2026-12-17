import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack, Course, PackSentence } from "../content/load";
import { planSession } from "../state/dayplan";
import { planToday } from "../state/session";
import { localDate, memoryStore, type UnitProgress } from "../state/store";
import { DeferredScreen } from "./DeferredScreen";
import { AttemptsProvider } from "./kit/AttemptsContext";
import { nextAction } from "./TodayScreen";
import { isFocusRoute } from "./kit/TabBar";

afterEach(cleanup);
const dir = join(__dirname, "../../public/content");
const course: Course = JSON.parse(readFileSync(join(dir, "course.json"), "utf8"));
const sentences: PackSentence[] = JSON.parse(readFileSync(join(dir, "sentences.json"), "utf8"));
const pack = { course, sentences, capsules: [], lexemes: [], itemsByCode: {}, manifest: {} } as unknown as ContentPack;
const old = (unitId: string): UnitProgress => ({ unitId, done: {}, testBest: 1, completed: true, completedAt: new Date(Date.now() - 30 * 86_400_000).toISOString(), mastery: "prueba" });
const unitsOf = (n: number) => course.units.filter((u) => u.productive !== false).slice(0, n).map((u) => old(u.id));

describe("DeferredScreen", () => {
  it("es una pantalla concentrada: sin barra de pestañas encima del botón «Comprobar»", () => expect(isFocusRoute("#/diferida")).toBe(true));
  it("sin unidades de 14 días, lo explica y no pregunta nada", async () => {
    render(<DeferredScreen pack={pack} store={memoryStore()} />);
    expect(await screen.findByText(/Todavía no hay unidades/)).toBeTruthy();
  });

  it("20 frases escritas sin pista (dos por unidad con 10 unidades); al terminar, el resultado, las unidades para repasar y el registro del día", async () => {
    const store = memoryStore();
    for (const u of unitsOf(10)) await store.putUnit(u);
    render(<AttemptsProvider store={store}><DeferredScreen pack={pack} store={store} /></AttemptsProvider>);
    for (let i = 0; i < 20; i++) {
      fireEvent.change(await screen.findByLabelText("Tu traducción"), { target: { value: "zzz" } });
      fireEvent.click(screen.getByText("Comprobar"));
      expect(screen.queryByText(/Pista/)).toBeNull();            // es una prueba: sin pista ni segundo intento
      fireEvent.click(screen.getByText("Continuar"));
    }
    expect(await screen.findByText(/Acertaste 0 de 20 a la primera \(0 %\)/)).toBeTruthy();
    expect(screen.getByText(/Se está perdiendo bastante/)).toBeTruthy();
    expect(screen.getByText("Para repasar")).toBeTruthy();
    expect(screen.getAllByText("Abrir la unidad")).toHaveLength(10);
    await waitFor(async () => expect((await store.getDay(localDate(new Date()))).deferred).toEqual({ ok: 0, n: 20 }));
    const day = await store.getDay(localDate(new Date()));
    expect(Object.values(day.attempts ?? {}).reduce((a, x) => a + x.n, 0)).toBe(20);   // cada intento alimenta «Lo que más te cuesta»
  });
});

describe("Hoy ofrece la prueba diferida", () => {
  const day = { date: localDate(new Date()), reviewsDone: 0, capsulesDone: [] };
  const plan = planToday({ pack, cards: [], day, now: new Date(), units: [] });
  it("aparece como fila cuando toca, y desaparece como pendiente cuando se hizo", () => {
    expect(planSession({ plan, day, pack }).some((b) => b.href === "#/diferida")).toBe(false);
    const due = planSession({ plan, day, pack, deferredDue: true }).find((b) => b.href === "#/diferida")!;
    expect(due).toMatchObject({ label: "Prueba diferida", done: false });
    const hecha = planSession({ plan, day: { ...day, stepsDone: ["diferida"] }, pack }).find((b) => b.href === "#/diferida")!;
    expect(hecha.done).toBe(true);
  });
  it("«Continuar» la ofrece después del repaso y el refuerzo", () => {
    expect(nextAction({ ...plan, review: { ...plan.review, due: 0, newAvailable: 0 }, unit: undefined, module: undefined } as never, false, true)).toEqual({ href: "#/diferida", label: "Prueba diferida" });
    expect(nextAction({ ...plan, review: { ...plan.review, due: 2, newAvailable: 0 } } as never, false, true).label).toBe("Repaso");
    expect(nextAction({ ...plan, review: { ...plan.review, due: 0, newAvailable: 0 } } as never, true, true).label).toBe("Refuerzo");
  });
});
