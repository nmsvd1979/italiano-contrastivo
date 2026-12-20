import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { IntonationClip } from "../content/load";
import { INTONATION_SIZE, intonationId, intonationRound, isIntonation } from "../state/intonation";
import { IntonationRun } from "./IntonationRun";

afterEach(cleanup);
const bank = JSON.parse(readFileSync("public/content/intonation.json", "utf8")) as IntonationClip[];
const human = new Set((JSON.parse(readFileSync("public/audio/human.json", "utf8")) as { form: string }[]).map((r) => r.form));

describe("banco y tanda", () => {
  it("cada frase del banco suena con su grabación humana", () => {
    expect(bank.length).toBeGreaterThanOrEqual(40);
    for (const c of bank) expect(human.has(c.it)).toBe(true);
  });
  it("una tanda tiene 4 preguntas, 4 afirmaciones y 2 órdenes, distintas y estable por semilla", () => {
    const r = intonationRound(bank, 7);
    expect(r).toHaveLength(INTONATION_SIZE);
    expect(new Set(r.map((c) => c.it)).size).toBe(INTONATION_SIZE);
    expect(r.filter((c) => c.type === "pregunta")).toHaveLength(4);
    expect(r.filter((c) => c.type === "afirmacion")).toHaveLength(4);
    expect(r.filter((c) => c.type === "orden")).toHaveLength(2);
    expect(intonationRound(bank, 7)).toEqual(r);
  });
  it("sin grabación no entra: la voz sintética no sirve para oír el tono", () => {
    expect(intonationRound(bank, 7, () => false)).toEqual([]);
    expect(intonationId("m06")).toBe("en_m06");
    expect(isIntonation("en_m06")).toBe(true);
    expect(isIntonation("vh_m06")).toBe(false);
  });
});

describe("pantalla", () => {
  const round: IntonationClip[] = [
    { tatoeba: "1", it: "Hai fame?", es: "¿Tienes hambre?", type: "pregunta" },
    { tatoeba: "2", it: "È vero.", es: "", type: "afirmacion" },
  ];
  it("no muestra el texto antes de responder; al fallar dice qué era, muestra la frase y explica el tono", () => {
    const onFinish = vi.fn();
    render(<IntonationRun round={round} exitHref="#/" onFinish={onFinish} />);
    expect(screen.queryByText("Hai fame?")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Afirmación" }));
    expect(screen.getByText("Era pregunta")).toBeTruthy();
    expect(screen.getByText("Hai fame?")).toBeTruthy();
    expect(screen.getByText(/La voz sube al final/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    fireEvent.click(screen.getByRole("button", { name: "Afirmación" }));
    expect(screen.getByText("¡Bien oído!")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(onFinish).toHaveBeenCalledWith(1);
  });
});
