import { describe, expect, it } from "vitest";
import { needFor, paceSummary } from "./pace";
import type { DayProgress } from "./store";

const levels = [{ id: "A1", ref_hours: 100 }, { id: "A2", ref_hours: 200 }, { id: "B2", ref_hours: 600 }, { id: "A1+" }];
const day = (date: string, seconds: DayProgress["seconds"]): DayProgress => ({ date, reviewsDone: 0, capsulesDone: [], seconds });
const H = 3600;

describe("needFor: horas por semana para llegar a una meta", () => {
  it("600 h en 24 meses ≈ 5,8 h por semana (≈ 49 min al día); en 18 meses ≈ 7,7 h (≈ 66 min)", () => {
    const a = needFor(600, 24), b = needFor(600, 18);
    expect(a.hoursPerWeek).toBeCloseTo(5.77, 1);
    expect(a.minutesPerDay).toBeCloseTo(49.5, 0);
    expect(b.hoursPerWeek).toBeCloseTo(7.69, 1);
    expect(b.minutesPerDay).toBeCloseTo(65.9, 0);
  });
  it("lo que ya hiciste se resta; nunca sale negativo", () => {
    expect(needFor(300, 24).hoursPerWeek).toBeCloseTo(needFor(600, 24).hoursPerWeek / 2, 5);
    expect(needFor(-5, 24).hoursPerWeek).toBe(0);
  });
});

describe("paceSummary: horas reales de estudio frente a la referencia", () => {
  const days = [
    day("2026-10-20", { foco: 2 * H, entrada: 1 * H }),
    day("2026-12-10", { foco: 1 * H, salida: 0.5 * H }),
    day("2026-12-14", { fluidez: 0.5 * H }),
  ];
  const p = paceSummary(days, "2026-12-14", levels, "A1");
  it("suma todas las hebras de todos los días y recuerda desde cuándo estudias", () => {
    expect(p.totalHours).toBeCloseTo(5, 5);
    expect(p.since).toBe("2026-10-20");
  });
  it("el promedio reciente son las últimas 4 semanas (28 días) entre 4: el 20 de octubre ya no cuenta", () => {
    expect(p.recentPerWeek).toBeCloseTo((1 + 0.5 + 0.5) / 4, 5);
  });
  it("trae la referencia del nivel que cursas y la meta B2 con lo que falta", () => {
    expect(p.level).toEqual({ id: "A1", refHours: 100 });
    expect(p.goal!.refHours).toBe(600);
    expect(p.goal!.needs.map((n) => n.months)).toEqual([24, 18]);
    expect(p.goal!.needs[0].hoursPerWeek).toBeCloseTo((600 - 5) / (24 * 52 / 12), 5);
    // a 0,5 h por semana: (600 − 5) / 0,5 = 1.190 semanas ≈ 274 meses
    expect(p.goal!.monthsAtRecentPace).toBeCloseTo(595 / 0.5 / (52 / 12), 3);
  });
  it("sin estudio reciente no inventa un plazo", () => {
    const q = paceSummary([day("2026-10-01", { foco: H })], "2026-12-14", levels, "A1");
    expect(q.recentPerWeek).toBe(0);
    expect(q.goal!.monthsAtRecentPace).toBeUndefined();
  });
  it("sin días: ceros, y la meta completa", () => {
    const q = paceSummary([], "2026-12-14", levels, "A1");
    expect(q.totalHours).toBe(0);
    expect(q.since).toBeUndefined();
    expect(q.goal!.needs[0].hoursPerWeek).toBeCloseTo(600 / (24 * 52 / 12), 5);
  });
  it("un nivel sin referencia (A1+) no la muestra", () => expect(paceSummary(days, "2026-12-14", levels, "A1+").level).toBeUndefined());
});
