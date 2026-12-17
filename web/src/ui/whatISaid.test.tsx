import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { saveAi, setTranscribe } from "../state/ai";
import { WhatISaid } from "./WhatISaid";

afterEach(() => { cleanup(); setTranscribe(false); saveAi(null); vi.unstubAllGlobals(); });
const audio = new Blob(["abc"], { type: "audio/mp4" });

describe("«Ver lo que dije» (Whisper, 3.11)", () => {
  it("apagado por defecto: no aparece y no se envía nada", () => {
    const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
    saveAi({ url: "https://w.example", token: "clave-larga" });
    const { container } = render(<WhatISaid audio={audio} model="Ciao, come stai?" />);
    expect(container.textContent).toBe("");
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("encendido: envía el audio al Worker y muestra lo que entendió frente al modelo", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ text: "Ciao come sta" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    saveAi({ url: "https://w.example", token: "clave-larga" });
    setTranscribe(true);
    render(<WhatISaid audio={audio} model="Ciao, come stai?" />);
    fireEvent.click(screen.getByText("Ver lo que dije"));
    expect(await screen.findByText("Lo que entendió la transcripción")).toBeTruthy();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://w.example/transcribe");
    expect(JSON.parse(init.body as string)).toMatchObject({ audio: btoa("abc"), mime: "audio/mp4" });
  });
});
