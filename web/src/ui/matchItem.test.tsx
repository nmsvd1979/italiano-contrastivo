import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { matchSet } from "../state/match";
import { MatchItem } from "./MatchItem";

afterEach(cleanup);
const course = JSON.parse(readFileSync("public/content/course.json", "utf8"));

describe("Empareja (2.5)", () => {
  it("toda unidad de vocabulario con 4 palabras o más tiene un juego de 4 parejas distintas; las demás, ninguno", () => {
    for (const u of course.units) {
      const s = matchSet(u);
      if (u.codes[0].startsWith("ERR_VOC_") && (u.words ?? []).length >= 4) {
        expect(s, u.id).not.toBeNull();
        expect(new Set(s!.pairs.map((p) => p[1])).size, u.id).toBe(4);
      } else expect(s, u.id).toBeNull();
    }
  });
  it("sin errores es un acierto; con un error, un fallo", () => {
    const set = { pairs: [["il gatto", "el gato"], ["il cane", "el perro"]] as [string, string][] };
    const done = vi.fn();
    render(<MatchItem set={set} onAnswer={done} />);
    fireEvent.click(screen.getByRole("button", { name: "il gatto" }));
    fireEvent.click(screen.getByRole("button", { name: "el perro" }));   // error
    expect(screen.getByRole("status").textContent).toMatch(/«el perro» no es il gatto/);   // el error se dice con palabras, no solo con color
    fireEvent.click(screen.getByRole("button", { name: "el gato" }));
    fireEvent.click(screen.getByRole("button", { name: "il cane" }));
    fireEvent.click(screen.getByRole("button", { name: "el perro" }));
    fireEvent.click(screen.getByText("Continuar"));
    expect(done).toHaveBeenCalledWith(false);
  });
});
