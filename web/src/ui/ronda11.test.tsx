/** Ronda 11 del loop (docs/loop/ronda-11-principiante.md): respuestas correctas que la app tachaba. */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ContentPack } from "../content/load";
import { memoryStore } from "../state/store";
import { readPack } from "../test/realPack";
import { SpeakingScreen } from "./SpeakingScreen";
import { equivalents, gapAccepts } from "../state/equivalents";
import { gradeWrite } from "../state/write";
import { Cloze, clozeHint } from "./items/Cloze";

afterEach(cleanup);
describe("formas igual de correctas", () => {
  it("«a casa» e «in casa» al quedarse o estar; no al ir ni con «casa mia»", () => {
    expect(gradeWrite("Sono rimasta in casa tutto il giorno.", ["Sono rimasto a casa tutto il giorno.", "Sono rimasta a casa tutto il giorno."], "Me quedé en casa todo el día.").result).toBe("ok");
    expect(gradeWrite("Restate in casa. Non uscite!", ["Restate a casa. Non uscite!"], "Quédense en casa. ¡No salgan!").result).toBe("ok");
    expect(equivalents("Vado a casa.", "Voy a casa.")).toEqual(["Vado a casa."]);
    expect(equivalents("Sono a casa mia.", "Estoy en casa.")).toEqual(["Sono a casa mia."]);
  });
  it("«sempre» antes o después del participio; «mai» solo en preguntas; «già» y «più» no se mueven", () => {
    expect(gapAccepts("___ così.", ["È sempre stato"], "È stato sempre", "Así ha sido siempre.")).toBe(true);
    expect(gapAccepts("___ in Asia?", ["Sei mai stato", "Sei mai stata"], "Sei stata mai", "¿Has estado alguna vez en Asia?")).toBe(true);
    expect(gapAccepts("___.", ["Non beve più"], "Non più beve", "Él ya no bebe.")).toBe(false);
    expect(gapAccepts("___ finito il lavoro.", ["Ho già"], "Già ho", "Ya terminé el trabajo.")).toBe(false);
  });
});
describe("huecos de varias palabras", () => {
  it("se avisa desde el principio", () => {
    render(<Cloze item={{ type: "cloze", id: "c", text: "___ così.", answers: ["È sempre stato"], hint_es: "Así ha sido siempre." } as never} onAnswer={() => undefined} />);
    expect(screen.getByText("En el hueco van 3 palabras.")).toBeTruthy();
  });
  it("la pista no repite lo que ya cumples", () => {
    expect(clozeHint("Non beve più", "Non più beve")).toMatch(/revisa el orden/);
    expect(clozeHint("Non beve più", "Non beva più")).toMatch(/revisa las demás/);
    expect(clozeHint("Non beve più", "Beve")).toMatch(/Son 3 palabras/);
  });
});

it("Hablar: cada subpantalla abre arriba y al volver la lista queda donde estaba (docs/loop/ronda-11-disenador.md, I1)", () => {
  const scrollTo = vi.fn(); window.scrollTo = scrollTo as never;
  const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
  render(<SpeakingScreen pack={{ ...readPack(), speaking: read("speaking.json"), readings: read("readings.json") } as ContentPack} store={memoryStore()} />);
  expect(scrollTo).not.toHaveBeenCalled();
  for (const name of ["Ver las frases", "Abrir", "¿Qué día nos vemos?"]) {
    Object.defineProperty(window, "scrollY", { value: 1975, configurable: true });
    fireEvent.click(screen.getByRole("button", { name }));
    expect(scrollTo).toHaveBeenLastCalledWith(0, 0);
    fireEvent.click(screen.getAllByRole("button", { name: "‹ Volver" })[0]);
    expect(scrollTo).toHaveBeenLastCalledWith(0, 1975);
  }
});
