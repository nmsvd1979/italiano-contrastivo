import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ContentPack } from "../content/load";
import { emptyProgress } from "../state/course";
import { fluidezKey, moduleProgressId } from "../state/modules";
import { talkRounds } from "../state/fluency";
import { memoryStore, type UnitProgress } from "../state/store";
import { ModuleStepScreen } from "./ModuleStepScreen";
import { readItems } from "../test/realPack";

afterEach(() => { cleanup(); vi.useRealTimers(); });
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { capsules: read("capsules.json"), itemsByCode: readItems(), lexemes: read("lexemes.json"), sentences: read("sentences.json"), manifest: read("manifest.json"),
  course: read("course.json"), readings: read("readings.json"), readingWords: read("reading_words.json"), speaking: read("speaking.json"), library: read("library.json") } as ContentPack;
const m = pack.course.modules![0];
const at = "2026-12-15T10:00:00.000Z";
// Para llegar a la Fluidez el módulo debe tener hechas sus lecciones, la Entrada, los Textos reales y la Salida.
const prog = (done: Record<string, string>): UnitProgress => ({ ...emptyProgress(moduleProgressId(m.id)), done: { entrada: at, textos: at, salida: at, ...done } });
const doneUnit = (id: string): UnitProgress => ({ ...emptyProgress(id), completed: true, testBest: 1, mastery: "prueba" });
const open = async (store: ReturnType<typeof memoryStore>, done: Record<string, string> = {}) => { for (const u of m.units) await store.putUnit(doneUnit(u)); await store.putUnit(prog(done)); };

describe("Fluidez del módulo en dos partes", () => {
  it("empieza por releer y reescuchar (tres pasadas)", async () => {
    const store = memoryStore();
    await open(store);
    render(<ModuleStepScreen moduleId={m.id} step="fluidez" pack={pack} store={store} />);
    expect(await screen.findByText(/Pasada 1 de 3/)).toBeTruthy();
    expect(screen.queryByText("Cuéntalo tres veces")).toBeNull();
  });
  it("con la primera parte hecha, sigue con el 4/3/2 de A1 sobre lo que dice el módulo, sin repetir las pasadas", async () => {
    const store = memoryStore();
    await open(store, { [fluidezKey("escucha")]: at });
    render(<ModuleStepScreen moduleId={m.id} step="fluidez" pack={pack} store={store} />);
    expect(await screen.findByText("Cuéntalo tres veces")).toBeTruthy();
    expect(screen.queryByText(/Pasada 1 de 3/)).toBeNull();
    expect(talkRounds("A1")).toEqual([60, 45, 30]);
    expect(screen.getByText("1 min → 45 s → 30 s")).toBeTruthy();
    for (const c of m.can_do_es.slice(0, 3)) expect(screen.getByText(c)).toBeTruthy();
    expect((await store.getUnit(moduleProgressId(m.id)))?.done.fluidez).toBeUndefined();      // todavía no se completó el paso
  });
  it("el paso solo se completa al terminar las tres rondas del 4/3/2", async () => {
    const store = memoryStore();
    await open(store, { [fluidezKey("escucha")]: at });
    render(<ModuleStepScreen moduleId={m.id} step="fluidez" pack={pack} store={store} />);
    fireEvent.click(await screen.findByText("Empezar"));
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
    for (let i = 0; i < 3; i++) {
      fireEvent.click(screen.getByText("🎙 Empezar a hablar"));
      // «Terminé» se habilita a la mitad de la ronda: se avanza el reloj hasta entonces (sin llegar al final, que la cerraría sola).
      for (let k = 0; k < 120 && (screen.getByText("Terminé") as HTMLButtonElement).disabled; k++) await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
      fireEvent.click(await screen.findByText("Terminé"));
      fireEvent.click(await screen.findByText(i < 2 ? /Siguiente ronda/ : "Terminar"));
    }
    fireEvent.click(screen.getByText("Seguir"));
    expect(await screen.findByText("Soltura completada ✓")).toBeTruthy();
    await waitFor(async () => expect((await store.getUnit(moduleProgressId(m.id)))?.done.fluidez).toBeTruthy());
  });
});
