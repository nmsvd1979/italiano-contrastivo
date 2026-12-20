import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { type SessionBlock, sectionOf } from "../state/dayplan";
import type { TodayPlan } from "../state/session";
import type { DayProgress } from "../state/store";
import { nextAction, TodayScreen } from "./TodayScreen";
import { WeekBar } from "./kit/WeekBar";

afterEach(cleanup);

const plan = (over: Partial<TodayPlan> = {}, due = 0): TodayPlan => ({
  review: { due, newAvailable: 0, doneToday: 0, cap: 30, seconds: due * 30, filler: 0 },
  unit: null, module: null, route: { done: 0, total: 73 }, stepsToday: 0, ...over,
});
const day = (over: Partial<DayProgress> = {}): DayProgress => ({ date: "2026-11-24", reviewsDone: 0, capsulesDone: [], ...over });
const block = (over: Partial<SessionBlock>): SessionBlock => ({ key: "repaso", strand: "foco", label: "Repaso", title: "Repaso", subtitle: "", seconds: 180, href: "#/repaso", done: false, ...over });

describe("Hoy: la sesión", () => {
  const blocks = [
    block({ subtitle: "Tienes 6 para repasar" }),
    block({ key: "lectura", step: "descubre", label: "Descubre", title: "Lectura y reconstrucción", seconds: 420, href: "#/unidad/u01/descubre" }),
  ];
  it("cada fila de la sesión lleva su etiqueta de hebra", () => {
    render(<TodayScreen plan={plan({}, 6)} day={day()} blocks={blocks} />);
    expect(screen.getAllByText("Estudiar")).toHaveLength(2);
    expect(screen.getByText("Repaso")).toBeTruthy();
    expect(screen.getByText("Descubre")).toBeTruthy();
  });
  it("«Empezar» si hoy no se ha hecho nada y «Continuar» si ya se hizo algo", () => {
    const { unmount } = render(<TodayScreen plan={plan({}, 6)} day={day()} blocks={blocks} />);
    expect(screen.getByText(/^Empezar · Repaso/)).toBeTruthy();
    unmount();
    render(<TodayScreen plan={plan({}, 6)} day={day({ reviewsDone: 2 })} blocks={blocks} />);
    expect(screen.getByText(/^Continuar · Repaso/)).toBeTruthy();
  });
  it("todo hecho: ofrece «Ver la ruta» y no falla", () => {
    render(<TodayScreen plan={plan()} day={day({ reviewsDone: 3 })} blocks={[block({ done: true })]} />);
    const link = screen.getAllByText("Ver la ruta").find((el) => el.closest("a")?.getAttribute("href") === "#/ruta");
    expect(link).toBeTruthy();
  });
});

const moduleView = { module: { id: "m03", level: "A1", title: "Presentarte" }, index: 2, state: "current", units: [], progress: {}, next: "capsulas", byPlacement: false, steps: [{ id: "entrada", done: true, open: true }, { id: "capsulas", done: false, open: true }, { id: "salida", done: false, open: false }] } as unknown as import("../state/modules").ModuleView;

describe("Hoy: referencia diaria y plan por contenido", () => {
  it("no hay «Solo N min», «Elegir otra cosa» ni minutos por fila", () => {
    render(<TodayScreen plan={plan({}, 6)} day={day()} blocks={[block({ seconds: 180 }), block({ key: "lectura", step: "descubre", label: "Descubre", seconds: 420, href: "#/unidad/u01/descubre" })]} />);
    expect(screen.queryByText(/Solo \d+ min/)).toBeNull();
    expect(screen.queryByText("Elegir otra cosa")).toBeNull();
    expect(screen.queryByText(/≈|<1 min/)).toBeNull();
    expect(document.querySelectorAll(`a[href="#/practicar"]`).length).toBe(1);   // un solo acceso a Práctica extra, debajo del plan
  });
  it("muestra los minutos de hoy frente a los 30 de referencia", () => {
    render(<TodayScreen plan={plan()} day={day({ seconds: { foco: 5 * 60, fluidez: 4 * 60 + 30 } })} />);
    expect(screen.getByText("Hoy llevas 9 de 30 min recomendados")).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("9");
  });
  it("al llegar a 30 min dice que cumpliste lo recomendado", () => {
    render(<TodayScreen plan={plan()} day={day({ seconds: { foco: 31 * 60 } })} />);
    expect(screen.getByText("Hoy llevas 31 min: cumpliste los 30 recomendados")).toBeTruthy();
  });
  it("sin tiempo medido muestra 0 de 30", () => {
    render(<TodayScreen plan={plan()} day={day()} />);
    expect(screen.getByText("Hoy llevas 0 de 30 min recomendados")).toBeTruthy();
  });
  it("la meta no muestra código sin procesar", () => {
    render(<TodayScreen plan={plan()} day={day()} />);
    expect(document.body.textContent).not.toMatch(/[{}]/);
  });
  it("el botón principal pasa al Refuerzo cuando toca y no hay repaso vencido", () => {
    const refuerzo = block({ label: "Refuerzo", href: "#/debiles" });
    render(<TodayScreen plan={plan()} day={day()} blocks={[refuerzo]} />);
    expect(screen.getByText(/^Empezar · Refuerzo/).closest("a")?.getAttribute("href")).toBe("#/debiles");
  });
  it("el repaso vencido va antes que el Refuerzo", () => {
    expect(nextAction(plan({}, 4), true)).toEqual({ href: "#/repaso", label: "Repaso" });
    expect(nextAction(plan(), true)).toEqual({ href: "#/debiles", label: "Refuerzo" });
    expect(nextAction(plan(), false)).toEqual({ href: "#/ruta", label: "Ver la ruta" });
  });
  it("el encabezado dice módulo y lección i de k", () => {
    const unit = { view: { unit: { id: "u02", level: "A1", title: "Ser y estar" }, index: 1 }, step: "practica", seconds: 600 } as unknown as TodayPlan["unit"];
    render(<TodayScreen plan={plan({ unit, place: { level: "A1", module: 3, modules: 12, title: "Presentarte", capsule: 2, capsules: 5, view: moduleView } })} day={day()} />);
    expect(screen.getByText("A1 · Módulo 3 de 12 · Lección 2 de 5")).toBeTruthy();
    expect(screen.getByRole("list", { name: "Etapas del módulo" })).toBeTruthy();
  });
});

describe("barra de la semana", () => {
  it("sin datos muestra el texto vacío", () => {
    render(<WeekBar week={{}} />);
    expect(screen.getByText(/aquí verás cuánto tiempo real/)).toBeTruthy();
  });
  it("con datos da los minutos por hebra y señala la que va corta", () => {
    render(<WeekBar week={{ foco: 25 * 60, entrada: 5 * 60, salida: 60 }} />);
    expect(screen.getByText(/Estudiar 25/)).toBeTruthy();
    expect(screen.getByText(/Fluidez va corto esta semana/)).toBeTruthy();
    expect(screen.getByText(/va corto/).closest("p")?.querySelector("a")).toBeNull();
  });
});

describe("Hoy: el plan en tres secciones", () => {
  const rows = [
    block({ key: "repaso", label: "Repaso", href: "#/repaso", done: true }),
    block({ key: "lectura", step: "descubre", label: "Descubre", strand: "entrada", href: "#/unidad/u01/descubre" }),
    block({ key: "lectura", label: "Italiano real", strand: "entrada", href: "#/real/lf_x", seconds: 600 }),
    block({ key: "voz", label: "Lectura fácil", strand: "fluidez", href: "#/leer/lf_x", seconds: 120 }),
    block({ key: "voz", label: "Habla", strand: "fluidez", href: "#/habla/m01", seconds: 180 }),
  ];
  it("agrupa cada fila en aprender, entender o fluidez", () => {
    expect(rows.map(sectionOf)).toEqual(["aprender", "aprender", "entender", "fluidez", "fluidez"]);
  });
  it("muestra las tres secciones con sus títulos y el total de tareas por hacer", () => {
    render(<TodayScreen plan={plan()} day={day()} blocks={rows} />);
    expect(screen.getByRole("region", { name: "Entender italiano real" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Ganar fluidez" })).toBeTruthy();
    expect(screen.getByText("Plan completo de hoy: 4 tareas, unos 18 min.")).toBeTruthy();
    expect(screen.getByText("Todo cabe en lo recomendado.")).toBeTruthy();
  });
  it("dice cuánto es el total y cuánto lo recomendado, y marca «Extra» lo que pasa de los 30 min", () => {
    render(<TodayScreen plan={plan()} day={day({ seconds: { foco: 25 * 60 } })} blocks={rows} />);
    expect(screen.getByText("Plan completo de hoy: 4 tareas, unos 18 min.")).toBeTruthy();
    expect(screen.getByText(/Recomendado: las 2 primeras \(unos 13 min\)\. 2 tareas marcadas «Extra» si te sobra tiempo\./)).toBeTruthy();
    const extras = [...document.querySelectorAll("ol.pathlist small")].filter((x) => x.textContent?.startsWith("Extra"));
    expect(extras.length).toBe(2);
  });
  it("con los 30 min cumplidos, lo que queda es extra", () => {
    render(<TodayScreen plan={plan()} day={day({ seconds: { foco: 31 * 60 } })} blocks={rows} />);
    expect(screen.getByText(/Todo lo que hagas ahora es extra/)).toBeTruthy();
  });
  it("«Continuar» va a la primera fila que falta, no a la sección del repaso", () => {
    render(<TodayScreen plan={plan()} day={day({ stepsDone: ["x"] })} blocks={rows} />);
    expect(screen.getByText(/^(Empezar|Continuar) · Descubre/).closest("a")?.getAttribute("href")).toBe("#/unidad/u01/descubre");
  });
  it("cada fila sin hacer se puede abrir, en el orden que quieras (sin pasar por Continuar)", () => {
    render(<TodayScreen plan={plan()} day={day()} blocks={rows} />);
    expect(screen.getAllByRole("link").find((a) => a.textContent?.startsWith("Italiano real"))!.getAttribute("href")).toBe("#/real/lf_x");
    expect(screen.getAllByRole("link").find((a) => a.textContent?.startsWith("Habla"))!.getAttribute("href")).toBe("#/habla/m01");
    expect(screen.getAllByRole("link").find((a) => a.textContent?.startsWith("Descubre"))!.getAttribute("href")).toBe("#/unidad/u01/descubre");
  });
  it("cada sección tiene su «toca ahora»: Italiano real y Lectura fácil no parecen cerradas", () => {
    const { container } = render(<TodayScreen plan={plan()} day={day()} blocks={rows} />);
    const state = (label: string) => [...container.querySelectorAll(".pathlist li")].find((li) => li.textContent?.startsWith(label))!.getAttribute("data-state");
    expect(state("Descubre")).toBe("now");
    expect(state("Italiano real")).toBe("now");
    expect(state("Lectura fácil")).toBe("now");
    expect(state("Habla")).toBe("todo");
    expect(screen.getAllByText(/en cualquier orden/).length).toBe(2);   // bajo «Entender italiano real» y «Ganar fluidez»
  });
});
