import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { Item } from "../generated/item";
import { diagnose, isCertain, isFormError } from "../state/diagnose";
import { fromItems, ItemRunner } from "./ItemRunner";

afterEach(() => { cleanup(); localStorage.clear(); });

describe("ronda 8 · primero el error que se ve en la frase, luego el sinónimo", () => {
  const cases: [string, string, RegExp][] = [
    ["Ti ho inviado una mail.", "Ti ho mandato una mail.", /inviado.*inviato/],
    ["Il bus si ferma davanti di casa mia.", "L'autobus si ferma di fronte a casa mia.", /davanti di.*davanti a/],
    ["Lui si sedette vicino di me.", "È seduta accanto a me.", /vicino di me.*vicino a me/],
    ["Il locale è davanti del cinema.", "Il bar è di fronte al cinema.", /davanti del.*davanti al/],
  ];
  it.each(cases)("%s", (said, right, cause) => {
    const [first] = diagnose(said, right);
    expect(first).toMatch(cause);
    expect(isCertain(first) && isFormError(first)).toBe(true);
  });
  it("no marca italiano correcto ni lo que también está en la guardada", () => {
    expect(diagnose("Il mio vicino di casa è gentile.", "Il vicino è simpatico.").some(isCertain)).toBe(false);
  });
});

describe("ronda 8 · ordenar: otro orden posible no se da por malo", () => {
  const item = (tokens: string[], answer: string[], end: string, es: string): Item => ({ id: "r1", type: "reorder", prompt_es: `Ordena las palabras: «${es}»`, tokens, answer, end, requires_server: false, review_status: "validated" }) as unknown as Item;
  it("«Oggi come ti senti» es una versión distinta, no «No es así»", () => {
    render(<ItemRunner items={fromItems([item(["ti", "oggi", "senti", "come"], ["come", "ti", "senti", "oggi"], ".", "Cómo te sientes hoy.")])} onFinish={() => undefined} />);
    for (const w of ["oggi", "come", "ti", "senti"]) fireEvent.click(screen.getAllByText(w).at(-1)!);
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.queryByText("Tu versión es distinta") ?? screen.queryByText("¡Correcto!")).toBeTruthy();
    expect(screen.queryByText(/No es así/)).toBeNull();
  });
});
