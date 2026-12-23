import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Item } from "../../generated/item";
import { setAiOff } from "../../state/ai";
import { fromItems, ItemRunner } from "../ItemRunner";
import { oneBlockMoved } from "./Reorder";
import { diffWords } from "../kit/diff";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); setAiOff(true); localStorage.clear(); });
const right = ["lui", "mi", "ha", "aiutato", "a", "traslocare"];
const item = { id: "r1", type: "reorder", prompt_es: "Ordena las palabras: «Él me ayudó a mudarme.»", tokens: right, answer: right, end: ".", requires_server: false, review_status: "validated" } as unknown as Item;
const play = (order: string[]) => {
  render(<ItemRunner items={fromItems([item])} overrideBudget={1} onFinish={() => undefined} />);
  for (const t of order) fireEvent.click(screen.getAllByText(t).find((b) => !(b as HTMLButtonElement).disabled)!);
  fireEvent.click(screen.getByText("Comprobar"));
};
const ai = (verdict: string) => { vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ verdict, explanation: "x", issues: [] }), { status: 200 }))); setAiOff(false); };

describe("Ordenar: otro orden", () => {
  it("un orden imposible no se puede aceptar y se marca lo que va en otro lugar", () => {
    setAiOff(true);
    play(["lui", "mi", "aiutato", "traslocare", "a", "ha"]);
    expect(screen.queryByText("Mi orden también es correcto")).toBeNull();
    expect(document.querySelectorAll(".feedback mark").length).toBeGreaterThan(0);
  });
  it("un solo bloque movido se puede aceptar, y dice que lo aceptaste tú", () => {
    setAiOff(true);
    play(["a", "traslocare", "lui", "mi", "ha", "aiutato"]);
    fireEvent.click(screen.getByText("Mi orden también es correcto"));
    expect(screen.getByText("Aceptada por ti")).toBeTruthy();
  });
  it("si la IA lo da por correcto, cuenta sin gastar el comodín", async () => { ai("correcta"); play(["a", "traslocare", "lui", "mi", "ha", "aiutato"]); await waitFor(() => expect(screen.getByText("¡Correcto!")).toBeTruthy()); });
  it("si la IA ve un error, no se ofrece aceptarlo", async () => { ai("incorrecta"); play(["a", "traslocare", "lui", "mi", "ha", "aiutato"]); await waitFor(() => expect(screen.getByText("Continuar")).toBeTruthy()); expect(screen.queryByText("Mi orden también es correcto")).toBeNull(); });
  it("oneBlockMoved", () => { expect(oneBlockMoved(["ieri", "ho", "dormito"], ["ho", "dormito", "ieri"])).toBe(true); expect(diffWords("Ho dormito ieri", "Ieri ho dormito").filter((x) => x.changed).map((x) => x.text)).toEqual(["ieri"]); });
});
