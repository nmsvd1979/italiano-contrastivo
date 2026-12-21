import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setAiOff, setTranscribe } from "../state/ai";
import { WhatISaid } from "./WhatISaid";

beforeEach(() => { localStorage.clear(); setAiOff(false); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const audio = new Blob(["abc"], { type: "audio/mp4" });

describe("«Lo que dijiste»: transcripción y corrección con IA", () => {
  it("apagada en Ajustes (o con la IA apagada): no aparece y no se envía nada", () => {
    const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
    setTranscribe(false);
    const { container } = render(<WhatISaid audio={audio} model="Ciao, come stai?" es="Hola, ¿cómo estás?" />);
    expect(container.textContent).toBe("");
    setTranscribe(true); setAiOff(true);
    cleanup();
    render(<WhatISaid audio={audio} model="Ciao, come stai?" />);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("encendida por defecto y sin clave: transcribe sola, muestra lo que entendió y la IA explica el error", async () => {
    const verdict = { verdict: "incorrecta", explanation: "Con «tú» es «stai».", issues: [{ kind: "error", fragment: "sta", fix: "stai", note: "n", why: "Usaste la forma de usted.", tip: "Tú → stai; Lei → sta." }] };
    const fetchMock = vi.fn(async (url: string) => new Response(JSON.stringify(url.endsWith("/transcribe") ? { text: "Ciao come sta" } : verdict), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<WhatISaid audio={audio} model="Ciao, come stai?" es="Hola, ¿cómo estás?" />);
    expect(await screen.findByText("Lo que entendí de tu voz")).toBeTruthy();
    expect(await screen.findByText("Usaste la forma de usted.")).toBeTruthy();
    expect(screen.getByText("Tú → stai; Lei → sta.")).toBeTruthy();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/transcribe$/);
    expect(JSON.parse(init.body as string)).toMatchObject({ audio: btoa("abc"), mime: "audio/mp4" });
    expect((init.headers as Record<string, string>)["X-App-Token"]).toBeUndefined();
    const check = fetchMock.mock.calls.find((c) => String(c[0]).endsWith("/check")) as unknown as [string, RequestInit];
    expect(JSON.parse(check[1].body as string)).toEqual({ es: "Hola, ¿cómo estás?", refs: ["Ciao, come stai?"], answer: "Ciao come sta" });
  });
  it("si la transcripción falla, lo dice y deja reintentar", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ error: "La IA no está disponible ahora" }), { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ text: "" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<WhatISaid audio={audio} model="Ciao" />);
    (await screen.findByRole("button", { name: "Reintentar" })).click();
    expect(await screen.findByText(/no entendí nada/)).toBeTruthy();
  });
});
