import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FichasExtraScreen } from "./FichasExtraScreen";

afterEach(cleanup);
describe("Fichas útiles (4.5 y 4.10)", () => {
  it("muestra la regla de género de los cognados y las muletillas, y declara que las escribió la IA", () => {
    render(<FichasExtraScreen />);
    expect(screen.getByRole("heading", { name: "El género de las palabras parecidas al español" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Palabras del italiano hablado" })).toBeTruthy();
    for (const w of ["-zione, -sione", "-ore", "cioè", "boh", "magari"]) expect(screen.getByText(w)).toBeTruthy();
    expect(screen.getByText(/Sin revisión de un nativo/)).toBeTruthy();
  });
});
