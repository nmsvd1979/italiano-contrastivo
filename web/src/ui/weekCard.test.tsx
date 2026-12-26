import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { localDate, memoryStore } from "../state/store";
import { useStrandTimer } from "./kit/useStrandTimer";
import { WeekCard } from "./WeekCard";

afterEach(() => { cleanup(); vi.useRealTimers(); });

function Probe({ store }: { store: ReturnType<typeof memoryStore> }) { useStrandTimer(store, "salida"); return <p>probe</p>; }

describe("Tu semana", () => {
  it("sin datos explica qué verás; con datos muestra minutos por hebra frente a la guía de la semana", () => {
    const { rerender } = render(<WeekCard week={{}} />);
    expect(screen.getByText(/aquí verás cuánto tiempo real/)).toBeTruthy();
    rerender(<WeekCard week={{ foco: 95 * 60, entrada: 18 * 60, salida: 22 * 60, fluidez: 10 * 60 }} />);
    expect(screen.getByText(/145 de 300 min de guía/)).toBeTruthy();
    const row = (label: string) => screen.getByText(label).closest("li")!;
    expect(row("Estudiar la lengua").textContent).toContain("95 min ✓");
    expect(row("Entender").textContent).toContain("18 de ~75 min");
    expect(row("Entender").querySelector("a")!.getAttribute("href")).toBe("#/real");
    expect(row("Entender").textContent).toContain("Te faltan ~57 min");
    expect(row("Soltura").textContent).toContain("Te faltan ~65 min");
    expect(row("Escribir y hablar").querySelector("a")!.getAttribute("href")).toBe("#/hablar");
  });
  it("el cronómetro cuenta solo tiempo activo: con toques suma, sin toques en 2 min deja de contar", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-22T10:00:00"));
    const store = memoryStore();
    const { unmount } = render(<Probe store={store} />);
    for (let i = 0; i < 10; i++) { fireEvent.pointerDown(window); await act(async () => { vi.advanceTimersByTime(1000); }); }
    await act(async () => { vi.advanceTimersByTime(200_000); }); // 200 s sin tocar: solo cuentan los primeros 120 s tras el último toque
    unmount();
    await vi.runAllTimersAsync();
    const s = (await store.getDay(localDate(new Date()))).seconds?.salida ?? 0;
    expect(s).toBeGreaterThanOrEqual(9);
    expect(s).toBeLessThanOrEqual(135);
  });
});
