import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Item } from "../generated/item";
import { writeHint, gradeWrite } from "../state/write";
import { fromItems, ItemRunner } from "./ItemRunner";

afterEach(cleanup);
const write = (n: number): Item => ({ id: `w${n}`, type: "translate_es_it", source_es: "Yo tengo hambre.", accepted_it: ["Ho fame."], requires_server: false, review_status: "validated" }) as unknown as Item;
const type = (text: string) => { fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: text } }); fireEvent.click(screen.getByText("Comprobar")); };

describe("writeHint", () => {
  it("muestra la primera palabra y el largo de las demás, sin dar la respuesta", () => {
    expect(writeHint(gradeWrite("tengo fame", ["Ho fame."]))).toBe("Pista: «Ho ____».");
    expect(writeHint(gradeWrite("sono andato a casa", ["Sono andato a casa."]))).toBe("Pista: «Sono ______ __ ____».");
  });
  it("si solo falla el acento, lo dice", () => {
    expect(writeHint(gradeWrite("perche", ["Perché."]))).toMatch(/acento/);
  });
});

describe("Escribir en la práctica: pista y segundo intento", () => {
  it("el primer fallo da una pista y NO muestra la respuesta; la nota cuenta el primer intento", () => {
    const onFinish = vi.fn();
    render(<ItemRunner items={fromItems([write(1)])} requeueWrong onFinish={onFinish} />);
    type("tengo fame");
    expect(screen.getByText(/Todavía no\./)).toBeTruthy();
    expect(screen.getByText(/Pista: «Ho ____»/)).toBeTruthy();
    expect(screen.queryByText("Continuar")).toBeNull();                 // aún no hay hoja de corrección
    expect(screen.queryByText("Se dice")).toBeNull();
    // segundo intento correcto
    type("Ho fame");
    expect(screen.getByText("¡Correcto!")).toBeTruthy();
    expect(screen.getByText(/Con la pista salió/)).toBeTruthy();
    fireEvent.click(screen.getByText("Continuar"));
    // como el primer intento falló, vuelve al final (una vez); se contesta bien sin pista
    expect(onFinish).not.toHaveBeenCalled();
    type("Ho fame");
    fireEvent.click(screen.getByText("Continuar"));
    expect(onFinish).toHaveBeenCalledOnce();
    expect(onFinish.mock.calls[0][0]).toMatchObject({ correct: 0, total: 1 });   // el primer intento fue un fallo
  });
  it("«Ver la respuesta» permite rendirse y muestra la corrección", () => {
    render(<ItemRunner items={fromItems([write(1)])} requeueWrong onFinish={() => undefined} />);
    type("tengo fame");
    fireEvent.click(screen.getByText("Ver la respuesta"));
    expect(screen.getByText("Se dice")).toBeTruthy();
    expect(screen.getByText(/volverá al final/)).toBeTruthy();
  });
  it("un segundo fallo muestra la corrección", () => {
    render(<ItemRunner items={fromItems([write(1)])} requeueWrong onFinish={() => undefined} />);
    type("tengo fame");
    type("tengo hambre");
    expect(screen.getByText("Se dice")).toBeTruthy();
  });
  it("al volver al final (segunda pasada) ya no hay pista: se muestra la respuesta", () => {
    render(<ItemRunner items={fromItems([write(1)])} requeueWrong onFinish={() => undefined} />);
    type("tengo fame");
    fireEvent.click(screen.getByText("Ver la respuesta"));
    fireEvent.click(screen.getByText("Continuar"));
    type("tengo fame");
    expect(screen.queryByText(/Pista/)).toBeNull();
    expect(screen.getByText("Se dice")).toBeTruthy();
  });
  it("acertar a la primera no cambia nada", () => {
    render(<ItemRunner items={fromItems([write(1)])} requeueWrong onFinish={() => undefined} />);
    type("Ho fame");
    expect(screen.getByText("¡Correcto!")).toBeTruthy();
    expect(screen.queryByText(/Con la pista/)).toBeNull();
  });
});

describe("En las pruebas no hay pista", () => {
  it("sin práctica (sin requeueWrong) el fallo muestra la corrección de una vez", () => {
    render(<ItemRunner items={fromItems([write(1)])} onFinish={() => undefined} overrideBudget={1} />);
    type("tengo fame");
    expect(screen.queryByText(/Pista/)).toBeNull();
    expect(screen.getByText("Se dice")).toBeTruthy();
  });
});
