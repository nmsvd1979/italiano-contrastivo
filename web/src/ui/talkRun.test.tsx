import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { finishFluidezEscucha } from "../state/progress";
import { talkRounds, talkTopics } from "../state/fluency";
import { fluidezKey } from "../state/modules";
import { localDate, memoryStore } from "../state/store";
import { TalkRun } from "./TalkRun";
import { isFocusRoute } from "./kit/TabBar";

beforeEach(() => vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] }));
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("la Fluidez es una pantalla concentrada", () => {
  it("sin barra de pestañas tapando los botones", () => {
    expect(isFocusRoute("#/modulo/m01/fluidez")).toBe(true);
    expect(isFocusRoute("#/modulo/a2m03/fluidez")).toBe(true);
    expect(isFocusRoute("#/modulo/m01/salida")).toBe(false);   // la Salida sigue con menú
  });
});

describe("talkRounds", () => {
  it("el tiempo baja en cada ronda y se escala al nivel (A1 más corto que A2 y B1)", () => {
    for (const level of ["A1", "A2", "B1", "B2"]) {
      const r = talkRounds(level);
      expect(r).toHaveLength(3);
      expect(r[0] > r[1] && r[1] > r[2], level).toBe(true);
    }
    expect(talkRounds("B1")).toEqual([240, 180, 120]);   // el 4/3/2 original
    expect(talkRounds("A1")[0]).toBeLessThan(talkRounds("A2")[0]);
    expect(talkRounds("X9")).toEqual(talkRounds("A2"));
  });
  it("habla de lo que el módulo dice que sabrás hacer (hasta tres cosas)", () => expect(talkTopics({ can_do_es: ["a", "b", "c", "d"] })).toEqual(["a", "b", "c"]));
});

describe("TalkRun (4/3/2)", () => {
  it("explica, pasa por tres rondas con menos tiempo cada una, suma el tiempo hablado a Fluidez y avisa al terminar", async () => {
    const store = memoryStore();
    const done = vi.fn();
    render(<TalkRun topics={["Saludar", "Decir tu nombre"]} rounds={[3, 2, 1]} store={store} exitHref="#/" onComplete={done} />);
    expect(screen.getByText("3 s → 2 s → 1 s")).toBeTruthy();                // la explicación dice el plan
    expect(screen.getByText("Saludar")).toBeTruthy();
    fireEvent.click(screen.getByText("Empezar"));
    for (const [i, total] of [3, 2, 1].entries()) {
      expect(screen.getByText(`Ronda ${i + 1} de 3 · ${total} s`)).toBeTruthy();
      fireEvent.click(screen.getByText("🎙 Empezar a hablar"));
      await act(async () => { await vi.advanceTimersByTimeAsync(total * 1000 + 500); });      // se acaba el tiempo solo
      expect(await screen.findByText(`Ronda ${i + 1} lista.`)).toBeTruthy();
      fireEvent.click(screen.getByText(i < 2 ? /Siguiente ronda/ : "Terminar"));
    }
    expect(screen.getByText("Tres rondas hechas")).toBeTruthy();
    expect(done).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Seguir"));
    expect(done).toHaveBeenCalledOnce();
    expect((await store.getDay(localDate(new Date()))).seconds?.fluidez).toBe(6);              // 3 + 2 + 1 s hablados
  });

  it("«Terminé» no cierra la ronda antes de la mitad; después sí y solo cuenta el tiempo hablado", async () => {
    const store = memoryStore();
    render(<TalkRun topics={["Saludar"]} rounds={[60, 45, 30]} store={store} exitHref="#/" onComplete={() => {}} />);
    fireEvent.click(screen.getByText("Empezar"));
    fireEvent.click(screen.getByText("🎙 Empezar a hablar"));
    await act(async () => { await vi.advanceTimersByTimeAsync(10_000); });
    expect(screen.getByRole("timer").textContent).toBe("0:50");
    expect((screen.getByText("Terminé") as HTMLButtonElement).disabled).toBe(true);   // a los 10 s de 60 no se puede cerrar
    expect(screen.getByText(/podrás terminar en 0:20/)).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(25_000); });
    fireEvent.click(screen.getByText("Terminé"));
    expect(await screen.findByText("Ronda 1 lista.")).toBeTruthy();
    expect((await store.getDay(localDate(new Date()))).seconds?.fluidez).toBe(35);
  });

  it("sin micrófono sigue funcionando: avisa y deja hablar igual", async () => {
    render(<TalkRun topics={["Saludar"]} rounds={[2, 1]} store={memoryStore()} exitHref="#/" onComplete={() => {}} />);   // jsdom no tiene MediaRecorder
    fireEvent.click(screen.getByText("Empezar"));
    fireEvent.click(screen.getByText("🎙 Empezar a hablar"));
    await act(async () => { await vi.advanceTimersByTimeAsync(2500); });
    expect(await screen.findByText("Ronda 1 lista.")).toBeTruthy();
    expect(screen.getByText(/no puede grabar/)).toBeTruthy();
  });
});

describe("finishFluidezEscucha", () => {
  it("marca la primera parte de la Fluidez sin completar el paso", async () => {
    const store = memoryStore();
    const p = await finishFluidezEscucha(store, "m01", new Date("2026-12-15T10:00:00Z"));
    expect(p.done[fluidezKey("escucha")]).toBe("2026-12-15T10:00:00.000Z");
    expect(p.done.fluidez).toBeUndefined();
    expect(p.completed).toBe(false);
  });
});
