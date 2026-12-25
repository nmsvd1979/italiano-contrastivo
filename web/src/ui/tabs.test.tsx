import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PracticeScreen } from "./PracticeScreen";
import { ProgressScreen } from "./ProgressScreen";
import { TabBar } from "./kit/TabBar";

afterEach(cleanup);

const review = (due: number) => ({ due, newAvailable: 0, doneToday: 0, cap: 30, seconds: due * 30, filler: 0 });

describe("barra de pestañas", () => {
  it("hay tres pestañas en orden: la Biblioteca salió de la barra (vive en Práctica extra)", () => {
    render(<TabBar hash="#/" />);
    const links = screen.getByRole("navigation").querySelectorAll("a");
    expect([...links].map((a) => a.textContent)).toEqual(["Hoy", "Ruta", "Progreso"]);
  });
  it.each(["#/practicar", "#/hablar", "#/escribir", "#/biblioteca"])("Hoy está activa en la práctica extra (%s), que se abre desde Hoy", (hash) => {
    render(<TabBar hash={hash} />);
    expect(screen.getByText("Hoy").closest("a")?.getAttribute("aria-current")).toBe("page");
  });
  it.each(["#/progreso", "#/ajustes", "#/acerca"])("Progreso está activa en %s", (hash) => {
    render(<TabBar hash={hash} />);
    expect(screen.getByText("Progreso").closest("a")?.getAttribute("aria-current")).toBe("page");
  });
  it("con el teclado abierto (escribiendo en un campo) la barra se oculta y vuelve al salir", async () => {
    render(<><textarea aria-label="texto" /><input type="checkbox" aria-label="casilla" /><TabBar hash="#/escribir" /></>);
    expect(screen.queryByRole("navigation")).not.toBeNull();
    act(() => screen.getByLabelText("texto").focus());
    expect(screen.queryByRole("navigation")).toBeNull();
    act(() => screen.getByLabelText("casilla").focus());   // una casilla no abre el teclado
    expect(screen.queryByRole("navigation")).toBeNull();   // todavía no: si vuelve antes de soltar el dedo, tapa el botón que se está tocando
    await act(() => new Promise((r) => setTimeout(r, 300)));
    expect(screen.queryByRole("navigation")).not.toBeNull();
  });
  it("cada pestaña lleva un icono SVG y ningún emoji", () => {
    render(<TabBar hash="#/" />);
    for (const a of screen.getByRole("navigation").querySelectorAll("a")) {
      expect(a.querySelector("svg")).not.toBeNull();
      expect(a.textContent).not.toMatch(/\p{Extended_Pictographic}/u);
    }
  });
});

describe("Practicar", () => {
  it("con repasos pendientes muestra el conteo y enlaza al repaso", () => {
    render(<PracticeScreen review={review(6)} weak={[]} />);
    expect(screen.getByText(/6 tarjetas/)).toBeTruthy();
    expect(screen.getByText("Repasar").closest("a")?.getAttribute("href")).toBe("#/repaso");
  });
  it("sin repasos pendientes lo dice", () => {
    render(<PracticeScreen review={review(0)} weak={[]} />);
    expect(screen.getByText(/No tienes repasos pendientes ahora/)).toBeTruthy();
  });
  it("enlaza a Hablar y a Escribir", () => {
    render(<PracticeScreen review={review(0)} weak={[]} />);
    expect(screen.getByText(/Juegos de roles/).closest("a")?.getAttribute("href")).toBe("#/hablar");
    expect(screen.getByText(/Reconstruir un texto/).closest("a")?.getAttribute("href")).toBe("#/escribir");
  });
});

describe("Progreso", () => {
  it("enlaza a Ajustes y a Acerca de", () => {
    render(<ProgressScreen week={{}} days={[]} today="2026-11-24" modules={[]} weak={{ spots: [], attempts: 0, evaluated: 0 }} />);
    expect(screen.getByRole("heading", { name: "Progreso" })).toBeTruthy();
    expect(screen.getByText("Ajustes").closest("a")?.getAttribute("href")).toBe("#/ajustes");
    expect(screen.getByText(/Acerca de la app/).closest("a")?.getAttribute("href")).toBe("#/acerca");
  });
});
