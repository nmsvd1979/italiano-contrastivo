import { describe, expect, it } from "vitest";
import { dueCards, newCard, review } from "./srs";

const NOW = new Date("2026-12-19T15:00:00");

describe("repaso del día", () => {
  it("una tarjeta repasada hoy no vuelve hoy, aunque FSRS la deje vencer en minutos", () => {
    const card = newCard({ kind: "error_code", ref: "ERR_X" }, "not_applicable", new Date("2026-12-19T09:00:00"));
    const { card: seen } = review(card, 2, new Date("2026-12-19T14:40:00"));   // «Difícil» sobre una tarjeta nueva: vence en minutos
    expect(new Date(seen.fsrs.due).getTime()).toBeLessThanOrEqual(NOW.getTime());
    expect(dueCards([seen], NOW, 12)).toHaveLength(0);
  });
  it("mañana sí vuelve, y las que nunca se vieron hoy siguen entrando", () => {
    const card = newCard({ kind: "error_code", ref: "ERR_X" }, "not_applicable", new Date("2026-12-18T09:00:00"));
    const { card: seen } = review(card, 1, new Date("2026-12-18T14:55:00"));
    expect(dueCards([seen], NOW, 12)).toHaveLength(1);
    expect(dueCards([card], NOW, 12)).toHaveLength(1);
  });
});
