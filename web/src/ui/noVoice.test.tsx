import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { InterviewQuestion, Reading } from "../content/load";
import { memoryStore } from "../state/store";

// Sin clip y sin voz italiana en el teléfono: todo intento de audio devuelve «no_voice».
vi.mock("./speech", async (orig) => ({ ...(await orig<typeof import("./speech")>()), say: vi.fn(async () => "no_voice"), stopSay: vi.fn(), waitCurrentEnd: async () => undefined }));

const { FluencyRun } = await import("./SpeakingScreen");
const { InterviewRun } = await import("./InterviewRun");

afterEach(cleanup);
const reading = {
  id: "r1", title: "Al bar", level: "A1", kind: "dialogo", source: { book: "x", authors: "x", url: "x", license: "x" }, translation: "",
  sentences: [{ id: "s1", it: "Un caffè, per favore.", es: "Un café, por favor." }], questions: [],
} as unknown as Reading;

describe("sin audio la práctica no se bloquea", () => {
  it("Fluidez: avisa, muestra el texto y deja hacer cada pasada leyendo en voz alta", async () => {
    const done = vi.fn();
    render(<FluencyRun reading={reading} store={memoryStore()} onExit={() => {}} onComplete={done} />);
    for (let k = 0; k < 3; k++) {
      fireEvent.click(screen.getByText("🔊 Escuchar esta pasada"));
      fireEvent.click(await screen.findByText("Ya la leí en voz alta"));
      expect(screen.getByText(/No sonó el audio/)).toBeTruthy();
      expect(screen.getByText("Un caffè, per favore.")).toBeTruthy();   // también en la pasada sin texto
      if (k < 2) fireEvent.click(screen.getByText("Siguiente pasada →"));
    }
    expect(done).toHaveBeenCalledOnce();
  });

  it("Preguntas por voz: si no suena, muestra la pregunta escrita", async () => {
    const qs: InterviewQuestion[] = [{ id: "a", module: "m01", it: "Come ti chiami?", es: "¿Cómo te llamas?" }];
    render(<InterviewRun questions={qs} store={memoryStore()} onExit={() => {}} />);
    fireEvent.click(screen.getByText("🎧 Empezar"));
    await waitFor(() => expect(screen.getByText("«Come ti chiami?»")).toBeTruthy());
    expect(screen.getByText(/No sonó el audio/)).toBeTruthy();
  });
});
