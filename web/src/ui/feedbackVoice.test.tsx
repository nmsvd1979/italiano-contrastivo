import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AudioProvider } from "../audio/AudioContext";
import type { Item } from "../generated/item";
import type { Capsule } from "../generated/capsule";
import { ItemView } from "./items/ItemView";
import { RulesProvider } from "./kit/RulesContext";

const srcs: string[] = [];
class FakeAudio {
  playbackRate = 1; ended = false; private _s = "";
  get src() { return this._s; } set src(v: string) { this._s = v; srcs.push(v); }
  play() { return Promise.resolve(); } pause() {} addEventListener() {} removeEventListener() {}
}
beforeEach(() => { srcs.length = 0; vi.stubGlobal("Audio", FakeAudio); localStorage.setItem("italiano-contrastivo.readaloud", "1"); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const sentences = [{ id: "s1", it: "Ho uno zio ricco.", es: "Tengo un tío rico.", cefr_estimate: "A1", audio: "aaaaaaaaaaaa" }];
const pack = { sentences, lexemes: [], readings: [] };
const item = { id: "c1", type: "choice_l1_distractor", prompt_es: "¿Cuál es la frase correcta en italiano?", sentence_id: "s1", target_error_codes: ["ERR_X"], requires_server: false, review_status: "validated",
  options: [{ text: "Ho uno zio ricco.", correct: true }, { text: "Ho un zio ricco.", correct: false, error_code: "ERR_INDEFINITE_ARTICLE", distractor_kind: "morphological" }] } as unknown as Item;
const capsules = [{ target_error_codes: ["ERR_INDEFINITE_ARTICLE"], explanation: { text_es: "Antes de z, s+consonante se usa uno." } }] as unknown as Capsule[];

describe("hoja de corrección: voz, traducción y regla", () => {
  it("al fallar, la frase correcta suena sola, se ve su traducción y la regla del error elegido, sin tocar nada", async () => {
    render(<AudioProvider pack={pack} index={new Set(["aaaaaaaaaaaa"])}><RulesProvider capsules={capsules}><ItemView item={item} onAnswer={() => undefined} /></RulesProvider></AudioProvider>);
    fireEvent.click(screen.getByText("Ho un zio ricco."));
    await waitFor(() => expect(srcs.some((s) => s.endsWith("aaaaaaaaaaaa.mp3"))).toBe(true));
    const sheet = screen.getByRole("status");
    expect(sheet.textContent).toContain("Tengo un tío rico.");
    expect(screen.getByLabelText("La regla").textContent).toContain("se usa uno");
    expect(screen.getByRole("button", { name: "Escuchar más lento" })).toBeTruthy();
  });
  it("con el ajuste apagado no suena solo", async () => {
    localStorage.setItem("italiano-contrastivo.readaloud", "0");
    render(<AudioProvider pack={pack} index={new Set(["aaaaaaaaaaaa"])}><ItemView item={item} onAnswer={() => undefined} /></AudioProvider>);
    fireEvent.click(screen.getByText("Ho un zio ricco."));
    await new Promise((r) => setTimeout(r, 500));
    expect(srcs).toHaveLength(0);
  });
});
