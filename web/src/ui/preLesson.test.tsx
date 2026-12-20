import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Course } from "../content/load";
import { PreLesson, topicsOf } from "./PreLesson";
import { introSeen, markIntroSeen } from "../state/intro";
import { AudioProvider } from "../audio/AudioContext";

const course = { units: [{ id: "u55", title: "Un, uno, una, un'", codes: ["ERR_INDEFINITE_ARTICLE"], goal_es: "Un amico, uno zio.", explanation_es: "Uno ante z y s+consonante." }, { id: "u1", title: "Essere", codes: ["ERR_B"], goal_es: "g", explanation_es: "r" }] } as unknown as Course;
beforeEach(() => localStorage.setItem("italiano-contrastivo.intro.off", "0"));
afterEach(cleanup);

describe("antes de empezar", () => {
  it("arma los temas sin repetir, con título, ejemplos y regla, y respeta el máximo", () => {
    const t = topicsOf(["ERR_INDEFINITE_ARTICLE", "ERR_INDEFINITE_ARTICLE", "ERR_B", "ERR_NO_EXISTE"], course, 4);
    expect(t.map((x) => x.code)).toEqual(["ERR_INDEFINITE_ARTICLE", "ERR_B"]);
    expect(topicsOf(["ERR_INDEFINITE_ARTICLE", "ERR_B"], course, 1)).toHaveLength(1);
  });
  it("muestra la mini clase y empieza al tocar «Empezar»", () => {
    let started = false;
    render(<PreLesson heading="Antes de repasar" topics={topicsOf(["ERR_INDEFINITE_ARTICLE"], course)} howto={["Una sola oportunidad."]} onStart={() => { started = true; }} />);
    expect(screen.getByText("Un amico, uno zio.")).toBeTruthy();
    expect(screen.getByText("Uno ante z y s+consonante.")).toBeTruthy();
    expect(screen.getByText("Una sola oportunidad.")).toBeTruthy();
    fireEvent.click(screen.getByText("Empezar"));
    expect(started).toBe(true);
  });
  it("con frases de muestra, cada una trae su audio y su traducción", () => {
    const topics = [{ ...topicsOf(["ERR_INDEFINITE_ARTICLE"], course)[0], examples: [{ it: "Ho uno zio ricco.", es: "Tengo un tío rico." }] }];
    render(<AudioProvider pack={{ sentences: [], lexemes: [], readings: [] }} index={new Set()}><PreLesson heading="Antes de practicar" topics={topics} howto={["x"]} onStart={() => undefined} /></AudioProvider>);
    expect(screen.getByText("Ho uno zio ricco.")).toBeTruthy();
    expect(screen.getByText("Tengo un tío rico.")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /Escuchar/ }).length).toBeGreaterThan(0);
  });
  it("se muestra una vez por día y por tipo de tanda", () => {
    expect(introSeen("repaso", "2026-12-19")).toBe(false);
    markIntroSeen("repaso", "2026-12-19");
    expect(introSeen("repaso", "2026-12-19")).toBe(true);
    expect(introSeen("refuerzo", "2026-12-19")).toBe(false);
    expect(introSeen("repaso", "2026-12-20")).toBe(false);
  });
});

describe("la regla no se repite entera en cada paso", () => {
  it("con foldRule la regla queda plegada en «Repasar la regla»; sin él, a la vista", () => {
    const topics = [{ code: "X", title: "Tema", goal: "Meta del tema", rule: "Regla del tema" }];
    const { unmount } = render(<PreLesson heading="Antes de practicar" topics={topics} howto={["x"]} foldRule onStart={() => undefined} />);
    expect(screen.getByText("Repasar la regla").closest("details")?.open).toBe(false);
    expect(screen.getByText("Regla del tema").closest("details")).not.toBeNull();
    unmount();
    render(<PreLesson heading="Antes de la regla" topics={topics} howto={["x"]} onStart={() => undefined} />);
    expect(screen.getByText("Regla del tema").closest("details")).toBeNull();
  });
});
