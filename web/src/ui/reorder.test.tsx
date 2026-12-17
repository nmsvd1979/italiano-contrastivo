import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ItemRunner } from "./ItemRunner";

afterEach(cleanup);

// «Sono venute solo cinquanta persone» y «Solo cinquanta persone sono venute» son igual de naturales, pero solo hay un orden guardado.
const item = (id: string) => ({
  id, kind: "reorder" as const,
  item: { id, type: "reorder", prompt_es: "Ordena las palabras: «Solo vinieron cincuenta personas.»", tokens: ["Solo", "cinquanta", "persone", "sono", "venute."],
    answer: ["Solo", "cinquanta", "persone", "sono", "venute."], requires_server: false, review_status: "validated" } as never,
});
const build = (words: string[]) => { for (const w of words) fireEvent.click(screen.getByRole("button", { name: w })); fireEvent.click(screen.getByText("Comprobar")); };
const other = ["sono", "venute.", "Solo", "cinquanta", "persone"];

describe("ordenar palabras: «Mi orden también es correcto»", () => {
  it("en la prueba se puede usar una vez; la segunda cuenta como fallo", () => {
    const finished: boolean[][] = [];
    render(<ItemRunner items={[item("r1"), item("r2")]} overrideBudget={1} onFinish={(r) => finished.push(r.answers)} />);
    build(other);
    expect(screen.getByText(/Te queda 1 comodín en esta prueba/)).toBeTruthy();
    fireEvent.click(screen.getByText("Mi orden también es correcto"));
    fireEvent.click(screen.getByText("Continuar"));
    build(other);
    expect(screen.getByText(/Ya usaste el comodín de esta prueba/)).toBeTruthy();
    expect(screen.queryByText("Mi orden también es correcto")).toBeNull();
    fireEvent.click(screen.getByText("Continuar"));
    expect(finished).toEqual([[true, false]]);
  });
  it("en el examen (presupuesto 0) no se ofrece", () => {
    render(<ItemRunner items={[item("r1")]} overrideBudget={0} onFinish={() => undefined} />);
    build(other);
    expect(screen.queryByText("Mi orden también es correcto")).toBeNull();
  });
  it("si el orden coincide con el guardado no aparece el botón", () => {
    render(<ItemRunner items={[item("r1")]} onFinish={() => undefined} />);
    build(["Solo", "cinquanta", "persone", "sono", "venute."]);
    expect(screen.queryByText("Mi orden también es correcto")).toBeNull();
  });
});

// Fichas sin mayúscula inicial ni signo final (el signo va aparte, en `end`): ninguna ficha delata su lugar por la forma.
const plain = (id: string, extra: object = {}) => ({
  id, kind: "reorder" as const,
  item: { id, type: "reorder", prompt_es: "Ordena las palabras: «¿Hay muchas flores en el jardín?»", tokens: ["fiori", "nel", "ci", "giardino", "sono", "molti"],
    answer: ["ci", "sono", "molti", "fiori", "nel", "giardino"], end: "?", requires_server: false, review_status: "validated", ...extra } as never,
});

describe("ordenar palabras: signo aparte y órdenes atestiguados", () => {
  it("muestra el signo de cierre fuera de las fichas", () => {
    render(<ItemRunner items={[plain("p1")]} onFinish={() => undefined} />);
    expect(screen.getByLabelText("Tu orden").textContent).toBe("?");
    expect(screen.queryByRole("button", { name: "?" })).toBeNull();
  });
  it("acepta otro orden que existe como oración del corpus", () => {
    const finished: boolean[][] = [];
    render(<ItemRunner items={[plain("p1", { alt_answers: [["nel", "giardino", "ci", "sono", "molti", "fiori"]] })]} onFinish={(r) => finished.push(r.answers)} />);
    build(["nel", "giardino", "ci", "sono", "molti", "fiori"]);
    expect(screen.queryByText("Mi orden también es correcto")).toBeNull();
    fireEvent.click(screen.getByText("Continuar"));
    expect(finished).toEqual([[true]]);
  });
  it("al fallar muestra la oración bien escrita, con mayúscula y signo", () => {
    render(<ItemRunner items={[plain("p1")]} onFinish={() => undefined} />);
    build(["molti", "fiori", "ci", "sono", "nel", "giardino"]);
    expect(document.body.textContent).toContain("Ci sono molti fiori nel giardino?");
  });
});
