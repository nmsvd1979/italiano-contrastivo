import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setAiOff, setTranscribe } from "../state/ai";
import { memoryStore } from "../state/store";
import { SpokenFeedback } from "./SpokenFeedback";

beforeEach(() => { localStorage.clear(); setAiOff(false); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const audio = new Blob(["abc"], { type: "audio/mp4" });

describe("habla libre corregida con IA (tareas orales, entrevista, examen oral)", () => {
  it("transcribe, corrige sola lo que dijiste y, al ver la solución, explica por qué y cómo mejorarlo", async () => {
    const correction = { errors: [{ fragment: "ho andato", fix: "sono andato", rule: "Piensa en el auxiliar.", why: "En español siempre es «he».", tip: "Movimiento: essere." }], corrected: "Ieri sono andato al mare." };
    const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
      if (url.endsWith("/transcribe")) return new Response(JSON.stringify({ text: "Ieri ho andato al mare." }), { status: 200 });
      expect(JSON.parse(init.body as string)).toMatchObject({ text: "Ieri ho andato al mare.", level: "A2", task: "Le vacanze" });
      return new Response(JSON.stringify(correction), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<SpokenFeedback audio={audio} level="A2" task="Le vacanze" store={memoryStore()} />);
    expect(await screen.findByText("Ieri ho andato al mare.")).toBeTruthy();
    expect(await screen.findByText(/La IA ve 1 posible error/)).toBeTruthy();
    expect(screen.getByText("Piensa en el auxiliar.")).toBeTruthy();
    expect(screen.queryByText("En español siempre es «he».")).toBeNull();     // primero piensas tú
    fireEvent.click(screen.getByRole("button", { name: "Ver la solución" }));
    expect(screen.getByText("En español siempre es «he».")).toBeTruthy();
    expect(screen.getByText("Movimiento: essere.")).toBeTruthy();
  });
  it("con la transcripción apagada no envía nada", () => {
    const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
    setTranscribe(false);
    const { container } = render(<SpokenFeedback audio={audio} level="A1" task="x" store={memoryStore()} />);
    expect(container.textContent).toBe("");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
