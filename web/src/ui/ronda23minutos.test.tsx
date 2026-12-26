// Ronda 23, importante 1 del diseñador: el examen de nivel y los verbos no sumaban minutos de estudio (docs/loop/ronda-23-disenador.md).
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { reserveParts } from "../content/load";
import { setPreview } from "../state/preview";
import { memoryStore, type Store } from "../state/store";
import { totalSeconds } from "../state/strands";
import { readPack } from "../test/realPack";
import { AgendaRun } from "./AgendaRun";
import { MilestoneScreen } from "./MilestoneScreen";
import { PlacementScreen } from "./PlacementScreen";
import { VerbsScreen } from "./VerbsScreen";

const pack = readPack();
reserveParts(pack.course, pack.sentences);   // igual que al cargar el contenido en la app
const verbs = JSON.parse(readFileSync("public/content/verbs.json", "utf8")), speaking = JSON.parse(readFileSync("public/content/speaking.json", "utf8"));
afterEach(() => { cleanup(); vi.useRealTimers(); setPreview(false); localStorage.clear(); });

/** Pasa `n` segundos tocando la pantalla y dice cuántos quedaron anotados al salir. */
const spend = async (n: number) => { for (let i = 0; i < n; i++) { fireEvent.pointerDown(window); await act(async () => { vi.advanceTimersByTime(1000); }); } };
const seconds = async (store: Store) => { vi.useRealTimers(); await act(async () => { await new Promise((r) => setTimeout(r, 20)); }); return (await store.allDays()).reduce((t, d) => t + totalSeconds(d.seconds ?? {}), 0); };
const clockOn = () => vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });

describe("los minutos de estudio cuentan en todas las pantallas de práctica", () => {
  it("el examen de nivel, desde que se empieza; leer la portada no", async () => {
    clockOn(); setPreview(true);
    const store = memoryStore(), { unmount } = render(<MilestoneScreen pack={pack} store={store} level="A1" />);
    const start = await screen.findByText("Empezar");
    await spend(5);
    fireEvent.click(start);
    await spend(20);
    unmount();
    const s = await seconds(store);
    expect(s).toBeGreaterThanOrEqual(19); expect(s).toBeLessThanOrEqual(21);
  });
  it("una tanda de verbos; mirar la lista no", async () => {
    clockOn();
    const store = memoryStore(), { unmount } = render(<VerbsScreen doc={verbs} store={store} />);
    await spend(5);
    fireEvent.click(screen.getAllByRole("button", { name: /practicar/i })[0]);
    await spend(20);
    unmount();
    const s = await seconds(store);
    expect(s).toBeGreaterThanOrEqual(19); expect(s).toBeLessThanOrEqual(21);
  });
  it("la prueba de ubicación y la agenda", async () => {
    clockOn();
    const a = memoryStore(), one = render(<PlacementScreen pack={pack} store={a} />);
    await act(async () => { await new Promise((r) => setTimeout(r, 20)); });   // «Empezar» se activa al leer los intentos anteriores
    fireEvent.click(screen.getByText("Empezar"));
    await spend(20);
    one.unmount();
    expect(await seconds(a)).toBeGreaterThanOrEqual(19);
    clockOn();
    const b = memoryStore(), two = render(<AgendaRun store={b} agenda={speaking.agenda} seed={3} onExit={() => undefined} />);
    await spend(20);
    two.unmount();
    expect(await seconds(b)).toBeGreaterThanOrEqual(19);
  });
  it("ninguna pantalla con ejercicios se queda sin reloj", () => {
    // Quien pone ejercicios en pantalla mide su tiempo, o lo mide la pantalla que lo contiene.
    const inside: Record<string, string> = { "ReadingStep.tsx": "StepScreen, ModuleStepScreen, LeerMasScreen y MilestoneScreen", "PhraseLesson.tsx": "ModuleStepScreen", "WordsStep.tsx": "StepScreen", "DescubreStep.tsx": "StepScreen", "IntonationRun.tsx": "ModuleStepScreen", "ItemRunner.tsx": "quien lo usa", "PrepRun.tsx": "ModuleStepScreen" };
    const bare = readdirSync("src/ui").filter((f) => f.endsWith(".tsx") && !f.includes(".test.") && !(f in inside)).filter((f) => { const t = readFileSync(`src/ui/${f}`, "utf8"); return /<(?:ItemRunner|PhraseLesson|IntonationRun|VerbDrill|ReadingStep)\b/.test(t) && !/useStrandTimer\(/.test(t); });
    expect(bare).toEqual([]);
  });
});
