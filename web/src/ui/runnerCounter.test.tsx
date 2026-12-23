import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import type { Item } from "../generated/item";
import { setPreview } from "../state/preview";
import { memoryStore } from "../state/store";
import { fromItems, ItemRunner } from "./ItemRunner";
import { StepScreen } from "./StepScreen";
import { practiceItems } from "../state/steps";

import { readItems } from "../test/realPack";
afterEach(() => { cleanup(); localStorage.clear(); });
beforeEach(() => localStorage.clear());

const base = { requires_server: false, review_status: "validated" };
const cloze = (n: number): Item => ({ ...base, id: `z${n}`, type: "cloze", text: "Io ___ fame.", answers: ["ho"], hint_es: "Yo tengo hambre." }) as unknown as Item;
const answer = (text: string) => {
  fireEvent.change(screen.getByLabelText("Respuesta"), { target: { value: text } });
  fireEvent.click(screen.getByText("Comprobar"));
  const see = screen.queryByText("Ver la respuesta"); if (see) fireEvent.click(see);   // en la práctica el primer fallo da una pista: aquí se pasa directo a la respuesta
  fireEvent.click(screen.getByText("Continuar"));
};

describe("contador de ejercicios", () => {
  it("dice «1 / 2» y ya no estima el tiempo restante", () => {
    render(<ItemRunner items={fromItems([cloze(1), cloze(2)])} onFinish={() => undefined} />);
    expect(screen.getByText("1 / 2")).toBeTruthy();
    expect(screen.queryByText(/quedan/)).toBeNull();
    expect(screen.queryByText(/Ejercicio 1 de/)).toBeNull();
  });
  it("al fallar, el total no crece: lo fallado vuelve aparte como «Repaso»", () => {
    render(<ItemRunner items={fromItems([cloze(1), cloze(2)])} requeueWrong onFinish={() => undefined} />);
    answer("ho");
    expect(screen.getByText("2 / 2")).toBeTruthy();
    answer("hai");
    expect(screen.getByText("Repaso 1 / 1")).toBeTruthy();
  });
  it("en la práctica, el primer fallo de un hueco da una pista y un segundo intento, sin mostrar la respuesta", () => {
    const done: boolean[][] = [];
    render(<ItemRunner items={fromItems([{ ...cloze(1), text: "Io ___ a casa.", answers: ["vado"] } as Item])} requeueWrong onFinish={(r) => done.push(r.answers)} />);
    fireEvent.change(screen.getByLabelText("Respuesta"), { target: { value: "voy" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText(/Empieza con «v» y tiene 4 letras/)).toBeTruthy();
    expect(screen.queryByText("Se dice")).toBeNull();
    fireEvent.change(screen.getByLabelText("Respuesta"), { target: { value: "vado" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText(/Con la pista salió/)).toBeTruthy();
    fireEvent.click(screen.getByText("Continuar"));
    expect(screen.getByText("Repaso 1 / 1")).toBeTruthy();   // la nota cuenta el primer intento: vuelve al final igual
  });
  it("la pista no regala una palabra de una o dos letras", () => {
    render(<ItemRunner items={fromItems([cloze(1)])} requeueWrong onFinish={() => undefined} />);
    fireEvent.change(screen.getByLabelText("Respuesta"), { target: { value: "hai" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText(/palabra muy corta/)).toBeTruthy();
    expect(screen.queryByText(/Empieza con/)).toBeNull();
  });
  it("fuera de la práctica (prueba) el hueco no da segundo intento", () => {
    render(<ItemRunner items={fromItems([cloze(1)])} onFinish={() => undefined} />);
    fireEvent.change(screen.getByLabelText("Respuesta"), { target: { value: "hai" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText("Se dice")).toBeTruthy();
  });
  it("lo retomado lo dice", () => {
    const items = fromItems([cloze(1), cloze(2), cloze(3)]);
    const first = render(<ItemRunner items={items} persistKey="u01:practica" onFinish={() => undefined} />);
    answer("ho");
    first.unmount();
    render(<ItemRunner items={items} persistKey="u01:practica" onFinish={() => undefined} />);
    expect(screen.getByText("2 / 3")).toBeTruthy();
    expect(screen.getByText(/Retomado/)).toBeTruthy();
  });
});

describe("«Ver ficha» desde el ejercicio", () => {
  it("ItemRunner lo ofrece al fallar solo si recibe fichaHref", () => {
    const { unmount } = render(<ItemRunner items={fromItems([cloze(1)])} fichaHref="#/unidad/u01" onFinish={() => undefined} />);
    fireEvent.change(screen.getByLabelText("Respuesta"), { target: { value: "hai" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByRole("link", { name: "Ver ficha" }).getAttribute("href")).toBe("#/unidad/u01");
    unmount();
    render(<ItemRunner items={fromItems([cloze(1)])} onFinish={() => undefined} />);
    fireEvent.change(screen.getByLabelText("Respuesta"), { target: { value: "hai" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.queryByRole("link", { name: "Ver ficha" })).toBeNull();
  });
  it("la práctica de una unidad apunta a la ficha de esa unidad", async () => {
    const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
    const pack = { capsules: read("capsules.json"), itemsByCode: readItems(), lexemes: read("lexemes.json"), sentences: read("sentences.json"), manifest: read("manifest.json"), course: read("course.json") } as ContentPack;
    setPreview(true);   // modo de prueba: todos los pasos abiertos
    const U1 = pack.course.units.find((u) => !u.codes[0].startsWith("ERR_VOC_"))!.id;   // las de vocabulario empiezan con «Empareja»
    render(<StepScreen unitId={U1} step="practica" pack={pack} store={memoryStore()} />);
    const start = await screen.findByText(/^(Empezar|1 \/ \d+)$/);   // la mini clase «Antes de practicar», si sale
    if (start.textContent === "Empezar") fireEvent.click(start);
    // El primer ejercicio es de elegir: se falla a propósito para que aparezca la hoja de corrección.
    const first = practiceItems(pack.course.units.find((u) => u.id === U1)!, pack)[0] as unknown as { options: { text: string; correct: boolean }[] };
    fireEvent.click(await screen.findByText(first.options.find((o) => !o.correct)!.text));
    await waitFor(() => expect(screen.getByRole("link", { name: "Ver ficha" }).getAttribute("href")).toBe(`#/unidad/${U1}`));
  });
});
