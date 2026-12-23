import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContentPack } from "../content/load";
import { setAiOff } from "../state/ai";
import { memoryStore } from "../state/store";
import { ChatScreen } from "./ChatScreen";

const pack = { course: { modules: [{ id: "m01", level: "A1", title: "Saludar y presentarte", can_do_es: ["Decir tu nombre."], units: [] }, { id: "a2m01", level: "A2", title: "En el bar", can_do_es: [], units: [] }] } } as unknown as ContentPack;
beforeEach(() => { localStorage.clear(); setAiOff(false); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("conversar con la IA", () => {
  it("sin módulo, ofrece elegir la situación", () => {
    render(<ChatScreen pack={pack} store={memoryStore()} />);
    expect(screen.getByRole("link", { name: "Saludar y presentarte" }).getAttribute("href")).toBe("#/conversar/m01");
    expect(screen.getByRole("link", { name: "En el bar" })).toBeTruthy();
  });
  it("la IA abre; tu mensaje vuelve corregido con por qué y cómo mejorarlo; al terminar, lo guardas para repasar", async () => {
    const bodies: { history: { who: string; it: string }[]; level: string; situation: string }[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_u: string, init: RequestInit) => {
      const b = JSON.parse(init.body as string); bodies.push(b);
      return new Response(JSON.stringify(b.history.length === 0
        ? { reply: "Ciao! Come ti chiami?", reply_es: "¡Hola! ¿Cómo te llamas?", errors: [], done: false }
        : { reply: "Piacere! Di dove sei?", reply_es: "¡Mucho gusto! ¿De dónde eres?", errors: [{ fragment: "di Cile", fix: "del Cile", why: "Los países llevan artículo.", tip: "Di «del Cile»." }], corrected: "Sono Ana, sono del Cile.", done: false }), { status: 200 });
    }));
    const store = memoryStore();
    render(<ChatScreen pack={pack} store={store} moduleId="m01" />);
    expect(await screen.findByText("Ciao! Come ti chiami?")).toBeTruthy();
    expect(screen.getByText(/Hablas con una IA, no con una persona/)).toBeTruthy();
    expect(bodies[0]).toMatchObject({ level: "A1", situation: "Saludar y presentarte", history: [] });
    fireEvent.change(screen.getByLabelText("Tu mensaje en italiano"), { target: { value: "Sono Ana, sono di Cile." } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(await screen.findByText("Piacere! Di dove sei?")).toBeTruthy();
    expect(bodies[1].history).toEqual([{ who: "ai", it: "Ciao! Come ti chiami?" }, { who: "me", it: "Sono Ana, sono di Cile." }]);
    expect(screen.getByText("Sono Ana, sono del Cile.")).toBeTruthy();
    expect(screen.getByText("Los países llevan artículo.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(screen.getByText("Conversación terminada")).toBeTruthy();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Guardar para repasar" })); });
    expect(screen.getByText("En tu repaso ✓")).toBeTruthy();
    expect((await store.allCards()).length).toBe(1);
  });
  it("si la IA falla, lo dice y ofrece reintentar", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ error: "La IA no está disponible ahora." }), { status: 503 })));
    render(<ChatScreen pack={pack} store={memoryStore()} moduleId="m01" />);
    expect(await screen.findByText(/La IA no está disponible ahora/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeTruthy();
  });
  it("con la IA apagada no envía nada y explica cómo encenderla", () => {
    const f = vi.fn(); vi.stubGlobal("fetch", f); setAiOff(true);
    render(<ChatScreen pack={pack} store={memoryStore()} moduleId="m01" />);
    expect(screen.getByText(/La IA de la app está apagada/)).toBeTruthy();
    expect(f).not.toHaveBeenCalled();
  });
});
