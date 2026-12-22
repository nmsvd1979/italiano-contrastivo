import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clock, ExamClock } from "./kit/ExamClock";

beforeEach(() => vi.useFakeTimers());
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("cronómetro del examen", () => {
  it("formatea mm:ss y h:mm:ss", () => {
    expect(clock(0)).toBe("0:00");
    expect(clock(65)).toBe("1:05");
    expect(clock(3725)).toBe("1:02:05");
    expect(clock(-3)).toBe("0:00");
  });
  it("cuenta el tiempo y avisa al pasar el sugerido, sin cortar nada", () => {
    render(<ExamClock startedAt={Date.now()} suggestedSecs={120} />);
    expect(screen.getByRole("timer").textContent).toBe("Tiempo: 0:00 de unos 2 min");
    act(() => { vi.advanceTimersByTime(61_000); });
    expect(screen.getByRole("timer").textContent).toBe("Tiempo: 1:01 de unos 2 min");
    expect(screen.getByRole("timer").getAttribute("data-over")).toBeNull();
    act(() => { vi.advanceTimersByTime(70_000); });
    expect(screen.getByRole("timer").textContent).toMatch(/te pasaste del tiempo sugerido/);
    expect(screen.getByRole("timer").getAttribute("data-over")).toBe("true");
  });
});

import { SpeakClock } from "./kit/ExamClock";

describe("cronómetro de la tarea oral", () => {
  it("cuenta lo hablado y avisa al llegar a los minutos de la tarea (llegar es lo bueno)", () => {
    render(<SpeakClock startedAt={Date.now()} targetMinutes={1} />);
    expect(screen.getByRole("timer").textContent).toBe("Hablando: 0:00 de unos 1 min");
    act(() => { vi.advanceTimersByTime(61_000); });
    expect(screen.getByRole("timer").textContent).toMatch(/ya llegaste al tiempo del examen/);
    expect(screen.getByRole("timer").getAttribute("data-reached")).toBe("true");
  });
});
