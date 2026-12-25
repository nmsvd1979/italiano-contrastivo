/** Ronda 16 (docs/loop/ronda-16-disenador.md): el examen con una sola autoevaluación, y «Italiano real» que se puede deshacer. */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ContentPack, Speaking } from "../content/load";
import { memoryStore } from "../state/store";
import { readPack } from "../test/realPack";
import { FichasExtraScreen } from "./FichasExtraScreen";
import { Reorder, type ReorderItem } from "./items/Reorder";
import { RealScreen } from "./RealScreen";
import { TaskRun } from "./SpeakingScreen";

const speaking = JSON.parse(readFileSync("public/content/speaking.json", "utf8")) as Speaking;
const task = speaking.tasks.find((t) => t.checklist_es.length >= 3)!;
afterEach(() => { cleanup(); localStorage.clear(); });

const toCheck = async (exam: boolean, onComplete = vi.fn()) => {
  render(<TaskRun exam={exam || undefined} task={task} store={memoryStore()} onExit={vi.fn()} onComplete={onComplete} />);
  fireEvent.click(await screen.findByRole("button", { name: /Empezar a hablar/ }));
  fireEvent.click(await screen.findByRole("button", { name: "Terminé" }));
  await screen.findByText("Marca lo que sí cumpliste");
  return onComplete;
};
describe("autoevaluación oral", () => {
  it("en el examen hay una sola, y con puntos de menos avisa antes de cerrar", async () => {
    const done = await toCheck(true);
    expect(screen.queryByRole("button", { name: "A medias" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ver mi resultado" }));
    expect(done).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("Marcaste 0 de");
    for (const box of screen.getAllByRole("checkbox")) fireEvent.click(box);
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ver mi resultado" }));
    expect(done).toHaveBeenCalledTimes(1);
  });
  it("si de verdad salió mal, se puede cerrar igual", async () => {
    const done = await toCheck(true);
    fireEvent.click(screen.getByRole("button", { name: "Ver mi resultado" }));
    fireEvent.click(screen.getByRole("button", { name: /Está bien así/ }));
    expect(done.mock.calls[0][0]).toBe(0);
  });
  it("fuera del examen siguen las tres preguntas", async () => { await toCheck(false); expect(screen.getAllByRole("button", { name: "A medias" })).toHaveLength(3); });
});

describe("Italiano real", () => {
  it("el encabezado sigue a los minutos elegidos, dice cuánto suma y se deshace", async () => {
    const store = memoryStore();
    render(<RealScreen pack={{ ...readPack(), library: JSON.parse(readFileSync("public/content/library.json", "utf8")) } as unknown as ContentPack} store={store} />);
    fireEvent.click(await screen.findByRole("button", { name: "20 min" }));
    expect(screen.getByText("Italiano real · 20 min")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Ya lo hice/ }));
    expect(await screen.findByText(/llevas 20 min en los últimos 7 días/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /deshacer/ }));
    await waitFor(() => expect(screen.getByText("Italiano real · 20 min")).toBeTruthy());
    expect(Object.values((await store.allDays())[0].seconds ?? {})).toEqual([0]);
  });
});

it("ordenar: dice cuántas faltan y el punto va con la última ficha", () => {
  const item = { id: "r1", type: "reorder", tokens: ["chiamo", "mi", "Luis"], answer: ["mi", "chiamo", "Luis"], end: ".", prompt_es: "Ordena las palabras: «Me llamo Luis.»", target_error_codes: [] } as unknown as ReorderItem;
  render(<Reorder item={item} onAnswer={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: "mi" }));
  expect(screen.getByText("Úsalas todas: faltan 2.")).toBeTruthy();
  expect(document.querySelector(".lastchip")!.textContent).toBe("mi.");
});
it("las fichas dan los ejemplos con su traducción y su audio", () => {
  render(<FichasExtraScreen />);
  expect(screen.getByText("Allora, cosa prendi?").getAttribute("lang")).toBe("it");
  expect(screen.getByText("¡Anda, ven con nosotros!")).toBeTruthy();
  expect(screen.getByLabelText("Escuchar: Dai, vieni con noi!")).toBeTruthy();
});
