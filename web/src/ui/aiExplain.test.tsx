import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AudioProvider } from "../audio/AudioContext";
import type { Item } from "../generated/item";
import { DEFAULT_AI_URL, setAiOff } from "../state/ai";
import { ItemView } from "./items/ItemView";

const sentences = [{ id: "s1", it: "Ho uno zio ricco.", es: "Tengo un tío rico.", cefr_estimate: "A1", audio: "aaaaaaaaaaaa" }];
const pack = { sentences, lexemes: [], readings: [] };
const item = { id: "c1", type: "choice_l1_distractor", prompt_es: "¿Cuál es la frase correcta en italiano?", sentence_id: "s1", target_error_codes: ["ERR_X"], requires_server: false, review_status: "validated",
  options: [{ text: "Ho uno zio ricco.", correct: true }, { text: "Ho un zio ricco.", correct: false, error_code: "ERR_INDEFINITE_ARTICLE", distractor_kind: "morphological" }] } as unknown as Item;
const verdict = { verdict: "incorrecta", explanation: "Ante z se usa «uno».", issues: [{ kind: "error", fragment: "un", fix: "uno", note: "z pide uno" }] };
/** Abre «¿Por qué?»: la IA se consulta solo entonces (ronda 2 del loop). */
const open = () => { const d = screen.getByText("¿Por qué?").closest("details")!; d.open = true; fireEvent(d, new Event("toggle")); };
const view = () => render(<AudioProvider pack={pack} index={new Set()}><ItemView item={item} onAnswer={() => undefined} /></AudioProvider>);

beforeEach(() => { localStorage.clear(); localStorage.setItem("italiano-contrastivo.readaloud", "0"); setAiOff(false); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("la IA explica cada error", () => {
  it("al fallar, abrir «¿Por qué?» consulta a la IA sin configurar nada, y la segunda vez no vuelve a preguntar", async () => {
    const f = vi.fn(async () => new Response(JSON.stringify(verdict), { status: 200 }));
    vi.stubGlobal("fetch", f);
    view();
    fireEvent.click(screen.getByText("Ho un zio ricco."));
    expect(f).not.toHaveBeenCalled();   // con el error ya explicado no se gasta la cuota
    open();
    expect(screen.getByText(/La IA está analizando tu respuesta/)).toBeTruthy();
    expect(await screen.findByText(/La IA dice: ve un posible error/)).toBeTruthy();
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`${DEFAULT_AI_URL}/check`);
    expect(JSON.parse(init.body as string)).toEqual({ es: "Tengo un tío rico.", refs: ["Ho uno zio ricco."], answer: "Ho un zio ricco." });
    cleanup();
    view();
    fireEvent.click(screen.getByText("Ho un zio ricco."));
    open();
    expect(await screen.findByText(/La IA dice: ve un posible error/)).toBeTruthy();
    expect(f).toHaveBeenCalledTimes(1);
  });
  it("al acertar, o con la IA apagada en Ajustes, no llama a nadie", async () => {
    const f = vi.fn(); vi.stubGlobal("fetch", f);
    view();
    fireEvent.click(screen.getByText("Ho uno zio ricco."));
    cleanup();
    setAiOff(true);
    view();
    fireEvent.click(screen.getByText("Ho un zio ricco."));
    await new Promise((r) => setTimeout(r, 50));
    expect(f).not.toHaveBeenCalled();
  });
  it("explica por qué te equivocaste y cómo mejorarlo; si falla, deja reintentar", async () => {
    const full = { ...verdict, issues: [{ ...verdict.issues[0], why: "En español no cambia el artículo ante z.", tip: "Ante z, s+consonante, gn, ps: uno." }] };
    const f = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ error: "La IA no está disponible ahora" }), { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(full), { status: 200 }));
    vi.stubGlobal("fetch", f);
    view();
    fireEvent.click(screen.getByText("Ho un zio ricco."));
    open();
    fireEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("En español no cambia el artículo ante z.")).toBeTruthy();
    expect(screen.getByText("Ante z, s+consonante, gn, ps: uno.")).toBeTruthy();
    expect(screen.getByText("Por qué:")).toBeTruthy();
    expect(screen.getByText("Cómo mejorarlo:")).toBeTruthy();
    expect(f).toHaveBeenCalledTimes(2);
  });
});
