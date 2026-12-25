import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DictationItem, partialBlanks } from "./DictationItem";

afterEach(cleanup);
const sentence = { id: "s1", it: "Domani vado al mercato con mia sorella.", es: "Mañana voy al mercado con mi hermana.", cefr_estimate: "A1" } as never;

describe("dictado parcial (3.8)", () => {
  it("deja en blanco una de cada tres palabras", () => {
    const { parts, blanks } = partialBlanks("Domani vado al mercato con mia sorella.");
    expect(blanks.map((i) => parts[i])).toEqual(["vado", "con"]);   // palabras 2.ª y 5.ª de 7
  });
  it("se escriben solo los huecos; acertar todos es correcto, ignorando mayúsculas", () => {
    const done = vi.fn();
    render(<DictationItem sentence={sentence} partial onAnswer={done} />);
    expect(screen.getByText("Escucha la frase y escribe las palabras que faltan.")).toBeTruthy();
    for (const [k, w] of ["Vado", "con"].entries()) fireEvent.change(screen.getByLabelText(`Palabra ${k + 1}`), { target: { value: w } });
    fireEvent.click(screen.getByText("Comprobar"));
    fireEvent.click(screen.getByText("Continuar"));
    expect(done).toHaveBeenCalledWith(true);
  });
  it("un hueco mal es un fallo; sin la marca, el dictado es completo", () => {
    const done = vi.fn();
    const { unmount } = render(<DictationItem sentence={sentence} partial onAnswer={done} />);
    for (const [k, w] of ["vado", "kon"].entries()) fireEvent.change(screen.getByLabelText(`Palabra ${k + 1}`), { target: { value: w } });
    fireEvent.click(screen.getByText("Comprobar"));
    fireEvent.click(screen.getByText("Continuar"));
    expect(done).toHaveBeenCalledWith(false);
    unmount();
    render(<DictationItem sentence={sentence} onAnswer={() => undefined} />);
    expect(screen.getByLabelText("Lo que escuchaste")).toBeTruthy();
  });
});

describe("el dictado muestra lo que escribiste (auditoría 2026-12-20, A6)", () => {
  it("parcial: al fallar se ve «Dijiste» con tu frase y «Se dice» con la correcta", () => {
    render(<DictationItem sentence={sentence} partial onAnswer={() => undefined} />);
    for (const [k, w] of ["vado", "kon"].entries()) fireEvent.change(screen.getByLabelText(`Palabra ${k + 1}`), { target: { value: w } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText("Dijiste")).toBeTruthy();
    expect(document.querySelector("dl.cmp dd")?.textContent).toBe("Domani vado al mercato kon mia sorella.");
    expect(screen.getByText("Se dice")).toBeTruthy();
  });
  it("completo: al fallar se ve lo que escribiste; al acertar, no", () => {
    const { unmount } = render(<DictationItem sentence={sentence} onAnswer={() => undefined} />);
    fireEvent.change(screen.getByLabelText("Lo que escuchaste"), { target: { value: "Domani vado al mare" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText("Dijiste")).toBeTruthy();
    expect(document.querySelector("dl.cmp dd")?.textContent).toBe("Domani vado al mare");
    unmount();
    render(<DictationItem sentence={sentence} onAnswer={() => undefined} />);
    fireEvent.change(screen.getByLabelText("Lo que escuchaste"), { target: { value: "Domani vado al mercato con mia sorella" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.queryByText("Dijiste")).toBeNull();
  });
});
