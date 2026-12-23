import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Item } from "../generated/item";
import { fromItems, ItemRunner } from "./ItemRunner";

afterEach(() => { cleanup(); localStorage.clear(); });
beforeEach(() => localStorage.clear());

const cloze = (text: string, answers: string[], hint_es: string, extra: object = {}): Item => ({ id: "z", type: "cloze", requires_server: false, review_status: "validated", text, answers, hint_es, ...extra }) as unknown as Item;
const answer = (item: Item, value: string, retry = false) => {
  render(<ItemRunner items={fromItems([item])} onFinish={() => undefined} {...(retry ? { retry: true } : {})} />);
  fireEvent.change(screen.getByLabelText("Respuesta"), { target: { value } });
  fireEvent.click(screen.getByText("Comprobar"));
};

describe("el hueco acepta lo que también es correcto", () => {
  it("«buon giorno» y «Salve» cuentan como acierto", () => {
    answer(cloze("___, signora!", ["Buongiorno"], "¡Buenos días, señora!"), "buon giorno");
    expect(screen.getByText("¡Correcto!")).toBeTruthy();
    cleanup();
    answer(cloze("___. Come state oggi?", ["Ciao"], "Hola. ¿Cómo están hoy?"), "Salve");
    expect(screen.getByText("¡Correcto!")).toBeTruthy();
  });
  it("de oído, no: hay que escribir lo que se oyó", () => {
    answer(cloze("___. Come state oggi?", ["Ciao"], "Hola. ¿Cómo están hoy?", { listen_text: "Ciao. Come state oggi?" }), "Salve");
    expect(screen.queryByText("¡Correcto!")).toBeNull();
  });
  it("«Scusi» por «Scusa»: dice que es el trato, no la concordancia", () => {
    answer(cloze("___, dov'è il bagno?", ["Scusa"], "Disculpa, ¿dónde está el baño?"), "Scusi");
    expect(document.body.textContent).toMatch(/usted \(Lei\)/);
    expect(document.body.textContent).not.toMatch(/género y número/);
  });
});
