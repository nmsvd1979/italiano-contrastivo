import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { TodayPlan } from "../state/session";
import type { WeekPlan, WeekRow } from "../state/weekplan";
import { nextAction, TodayScreen } from "./TodayScreen";

afterEach(cleanup);

const plan = (over: Partial<TodayPlan> = {}, due = 0): TodayPlan => ({
  review: { due, newAvailable: 0, doneToday: 0, cap: 30, seconds: due * 30, filler: 0 },
  unit: null, module: null, route: { done: 0, total: 73 }, stepsToday: 0, ...over,
});
const row = (over: Partial<WeekRow>): WeekRow => ({ id: "repaso", kind: "repasar", label: "Repaso", subtitle: "Lo que toca recordar hoy", minutes: 8, href: "#/repaso", done: false, ...over });
const ROWS = [row({}), row({ id: "escucha-nuevo", label: "Escucha", minutes: 15, href: "#/escucha/m02/m02-a1/nuevo" }), row({ id: "leccion", label: "Lección", minutes: 22, href: "#/unidad/u01/descubre" })];
const week = (over: Partial<WeekPlan> = {}): WeekPlan => ({ minutes: 45, rows: ROWS, today: 2, focus: { id: "m02" } as WeekPlan["focus"], week: ["done", "todo", "today", "todo", "todo", "todo", "todo"], finished: [], ...over });
const show = (p: TodayPlan, w: WeekPlan, over: Partial<Parameters<typeof TodayScreen>[0]> = {}) => render(<TodayScreen plan={p} today={w} onMinutes={() => undefined} {...over} />);
const moduleView = { module: { id: "m03", level: "A1", title: "Presentarte" }, index: 2, steps: [{ id: "entrada", done: true, open: true }, { id: "capsulas", done: false, open: true }, { id: "salida", done: false, open: false }],
  units: [{ unit: { id: "u01", title: "La primera" }, state: "current" }, { unit: { id: "u02", title: "La segunda" }, state: "locked" }] } as never;

describe("Hoy: el plan del día", () => {
  it("muestra las partes en orden, con sus minutos, y cada una se abre", () => {
    show(plan({}, 6), week());
    const items = within(screen.getByRole("list", { name: "Tu plan de hoy" })).getAllByRole("listitem");
    expect(items.map((li) => li.querySelector("b")!.textContent)).toEqual(["Repaso", "Escucha", "Lección"]);
    expect(items.map((li) => li.querySelector(".mins")!.textContent)).toEqual(["8 min", "15 min", "22 min"]);
    expect(items.map((li) => li.querySelector("a")!.getAttribute("href"))).toEqual(ROWS.map((r) => r.href));
    expect(items.map((li) => li.getAttribute("data-state"))).toEqual(["now", "todo", "todo"]);
  });
  it("«Empezar con» si hoy no hiciste nada; «Seguir con» va a la primera parte que falta", () => {
    show(plan({}, 6), week());
    expect(screen.getByText("Empezar con Repaso").getAttribute("href")).toBe("#/repaso");
    cleanup();
    show(plan({}, 6), week({ rows: [{ ...ROWS[0], done: true }, ...ROWS.slice(1)] }));
    expect(screen.getByText("Seguir con Escucha").getAttribute("href")).toBe("#/escucha/m02/m02-a1/nuevo");
  });
  it("todo hecho: lo dice y ofrece seguir sin exigirlo", () => {
    show(plan(), week({ rows: ROWS.map((r) => ({ ...r, done: true })) }));
    expect(screen.getByRole("status").textContent).toContain("Listo por hoy.");
    expect(screen.getAllByText("Ver todo el camino").some((el) => el.getAttribute("href") === "#/ruta")).toBe(true);
  });
  it("sin filas no falla y ofrece el siguiente paso", () => {
    show(plan(), week({ rows: [] }));
    expect(screen.getByText("Hoy no queda nada pendiente.")).toBeTruthy();
  });
  it("dice cuánto suma, cómo se reparte y, si no es lo elegido, por qué", () => {
    show(plan(), week({ rows: [{ ...ROWS[0], done: true }, ...ROWS.slice(1)], timeNote: "Son 5 min menos." }));
    expect(document.querySelector(".tsum")!.textContent).toBe("45 min en 3 sesiones, te quedan 37");
    expect(screen.getByRole("img", { name: /^Reparto del tiempo/ }).getAttribute("aria-label")).toContain("Repaso, 8 min, hecho; Escucha, 15 min");
    expect(screen.getByText("Son 5 min menos.")).toBeTruthy();
  });
  it("lo ya hecho de una lección a medias cuenta en el total", () => {
    show(plan(), week({ spent: 10 }));
    expect(document.querySelector(".tsum")!.textContent).toBe("55 min en 3 sesiones, te quedan 45");
  });
  it("una sesión que se abre después de otra no es un enlace todavía", () => {
    show(plan(), week({ rows: [...ROWS, row({ id: "sigue-u02", kind: "estudiar", label: "Otra", after: true })] }));
    expect(screen.getByText("Otra").closest("a")).toBeNull();
    expect(screen.getByText("Se abre al terminar la sesión anterior.")).toBeTruthy();
  });
  it("explica por qué cambió el plan cuando faltaste", () => {
    show(plan(), week({ note: "Pasaron 3 días." }));
    expect(screen.getByText("Pasaron 3 días.")).toBeTruthy();
  });
  it("no repite el acceso a Practicar, que está en la barra", () => {
    show(plan(), week());
    expect(document.querySelectorAll('a[href="#/practicar"]')).toHaveLength(0);
  });
});

describe("Hoy: encabezado", () => {
  it("dice módulo, semana y meta", () => {
    show(plan({ place: { level: "A1", module: 3, modules: 12, title: "Presentarte", capsule: 2, capsules: 5, view: moduleView } }), week(), { goal: "dices quién eres", week: { n: 1, of: 2 } });
    expect(screen.getByText("A1, módulo 3 de 12")).toBeTruthy();
    expect(screen.getByText("1 de 5 días esta semana")).toBeTruthy();
    expect(screen.getByText("Meta de estas 2 semanas: dices quién eres.")).toBeTruthy();
  });
  it("después de lo de hoy dice qué queda del módulo, sin repetir lo que ya está en el plan", () => {
    show(plan({ place: { level: "A1", module: 3, modules: 12, title: "Presentarte", capsule: 2, capsules: 5, view: moduleView } }), week());
    const later = within(screen.getByRole("list", { name: "Después, en este módulo", hidden: true })).getAllByRole("listitem", { hidden: true });
    expect(later.map((li) => li.querySelector("b")!.textContent)).toEqual(["La segunda", "Hablar y escribir"]);
  });
  it("pasado el plazo del módulo no cuenta semanas de atraso", () => {
    show(plan({ place: { level: "A1", module: 3, modules: 12, title: "Presentarte", capsule: 2, capsules: 5, view: moduleView } }), week(), { goal: "dices quién eres", week: { n: 3 } });
    expect(screen.getByText("Meta de esta semana: dices quién eres.")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/Semana 3|atras/);
  });
  it("con los módulos hechos muestra el examen y, aprobado, que el nivel está completo", () => {
    show(plan({ milestone: { level: "A2", passed: false } as TodayPlan["milestone"] }), week({ rows: [] }));
    expect(screen.getByText("Ensayo final de A2")).toBeTruthy();
    cleanup();
    show(plan({ milestone: { level: "A2", passed: true } as TodayPlan["milestone"] }), week({ rows: [] }));
    expect(screen.getByText(/Terminaste los módulos de A2/)).toBeTruthy();
  });
});

describe("Hoy: tiempo y semana", () => {
  it("se elige el tiempo y queda marcado el actual", () => {
    const onMinutes = vi.fn();
    show(plan(), week(), { onMinutes });
    const group = screen.getByRole("group", { name: "¿Cuánto tiempo tienes hoy?" });
    expect(within(group).getAllByRole("button").map((b) => b.getAttribute("aria-pressed"))).toEqual(["false", "true", "false"]);
    fireEvent.click(within(group).getByRole("button", { name: /15 min/ }));
    expect(onMinutes).toHaveBeenCalledWith(15);
  });
  it("la semana dice en texto qué días estudiaste y qué toca cada día", () => {
    show(plan(), week());
    expect(screen.getByRole("button", { name: "Lunes, estudiaste" })).toBeTruthy();
    expect(screen.getByText("Miércoles, hoy")).toBeTruthy();
    expect(screen.queryByText("Ver el guion")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Domingo" }));
    expect(screen.getByText("30 minutos en italiano con tu pareja")).toBeTruthy();
    expect(screen.getByText("Ver el guion").getAttribute("href")).toBe("#/pareja/m02");
  });
});

describe("siguiente paso sin filas", () => {
  it("el repaso vencido va antes que el Refuerzo, y este antes que la prueba diferida", () => {
    expect(nextAction(plan({}, 4), true)).toEqual({ href: "#/repaso", label: "Repaso" });
    expect(nextAction(plan(), true, true)).toEqual({ href: "#/debiles", label: "Refuerzo" });
    expect(nextAction(plan(), false, true)).toEqual({ href: "#/diferida", label: "Prueba diferida" });
    expect(nextAction(plan())).toEqual({ href: "#/ruta", label: "Ver todo el camino" });
  });
});
