import { cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { Course } from "../content/load";
import { paceSummary } from "../state/pace";
import { ProgressScreen } from "./ProgressScreen";

afterEach(cleanup);
const course: Course = JSON.parse(readFileSync("public/content/course.json", "utf8"));
const today = "2026-12-14";
const render1 = (days: { date: string; reviewsDone: number; capsulesDone: string[]; seconds?: Record<string, number> }[]) =>
  render(<ProgressScreen week={{}} days={days} today={today} modules={[]} weak={{ spots: [], attempts: 0, evaluated: 0 }} pace={paceSummary(days, today, course.levels, "A1")} />);

describe("las horas de referencia del curso", () => {
  it("una sola cifra por nivel: 100, 200, 400 y 600 h (Cambridge, extremo alto)", () => {
    const ref = Object.fromEntries(course.levels.filter((l) => l.ref_hours !== undefined).map((l) => [l.id, l.ref_hours]));
    expect(ref).toEqual({ A1: 100, A2: 200, B1: 400, B2: 600 });
    for (const l of course.levels.filter((x) => x.ref_hours)) expect(l.guided_hours).toContain(`${l.ref_hours} h`);
  });
});

describe("«Tu ritmo» en Progreso", () => {
  it("con estudio: horas reales, nivel con su referencia y lo que haría falta para B2 en 24 y 18 meses", () => {
    render1([{ date: "2026-12-10", reviewsDone: 0, capsulesDone: [], seconds: { foco: 5400 } }]);
    const card = screen.getByRole("region", { name: "Tu ritmo" });
    expect(card.textContent).toContain("1 h 30 min de estudio activo");
    expect(card.textContent).toContain("Nivel A1: referencia de ≈ 100 h");
    expect(card.textContent).toMatch(/en 24 meses harían falta unas 5,8 h por semana \(≈ 49 min al día\) y en 18 meses harían falta unas 7,7 h por semana \(≈ 66 min al día\)/);
    expect(card.textContent).toContain("no hay una cifra medida");
    expect(card.textContent).toContain("45 min diarios");
  });
  it("el plazo al ritmo reciente se dice en años cuando pasa de 3", () => {
    render1([{ date: "2026-11-28", reviewsDone: 0, capsulesDone: [], seconds: { foco: 3600 } }]);   // 0,25 h por semana en 4 semanas → décadas
    expect(screen.getByRole("region", { name: "Tu ritmo" }).textContent).toMatch(/serían unos \d+ años/);
  });
  it("con menos de dos semanas de uso no se proyecta un plazo", () => {
    render1([{ date: "2026-12-10", reviewsDone: 0, capsulesDone: [], seconds: { foco: 600 } }]);
    expect(screen.getByRole("region", { name: "Tu ritmo" }).textContent).not.toMatch(/serían/);
  });
  it("sin estudio todavía no hay tarjeta: una línea dice qué se verá", () => {
    render1([]);
    expect(screen.queryByRole("region", { name: "Tu ritmo" })).toBeNull();
    expect(screen.getByText(/Cuando estudies unos días.*tu ritmo/)).toBeTruthy();
  });
});

describe("«Tu ritmo» incluye lo leído en «Leer más»", () => {
  it("con lecturas terminadas muestra palabras y lecturas; cada lectura cuenta una vez", () => {
    render1([
      { date: "2026-12-10", reviewsDone: 0, capsulesDone: [], seconds: { entrada: 600 }, freeRead: [{ id: "lf_a1_casa", words: 58 }] } as never,
      { date: "2026-12-12", reviewsDone: 0, capsulesDone: [], seconds: { entrada: 600 }, freeRead: [{ id: "lf_a1_casa", words: 58 }, { id: "lf_a1_cena", words: 50 }] } as never,
    ]);
    const card = screen.getByRole("region", { name: "Tu ritmo" });
    expect(card.textContent).toContain("108 palabras leídas en 2 lecturas");
    expect(card.querySelector('a[href="#/leer"]')).toBeTruthy();
  });
  it("con estudio pero sin lecturas, invita a «Leer más»", () => {
    render1([{ date: "2026-12-10", reviewsDone: 0, capsulesDone: [], seconds: { foco: 600 } }]);
    expect(screen.getByRole("region", { name: "Tu ritmo" }).textContent).toContain("Leer mucho texto fácil también cuenta");
  });
});
