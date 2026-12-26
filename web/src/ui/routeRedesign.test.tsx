import { cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { emptyProgress } from "../state/course";
import { moduleViews } from "../state/modules";
import type { UnitProgress } from "../state/store";
import { RouteScreen } from "./RouteScreen";

import { readItems } from "../test/realPack";
afterEach(cleanup);
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { capsules: read("capsules.json"), itemsByCode: readItems(), lexemes: read("lexemes.json"), sentences: read("sentences.json"), manifest: read("manifest.json"),
  course: read("course.json"), readings: read("readings.json"), readingWords: read("reading_words.json"), speaking: read("speaking.json"), library: read("library.json") } as ContentPack;
const mods = pack.course.modules!.filter((m) => m.level === "A1");   // el módulo a2m01 existe en el paquete: estas pruebas son de A1
const placed = (id: string): UnitProgress => ({ ...emptyProgress(id), completed: true, testBest: 1, mastery: "ubicacion" });

describe("ruta rediseñada", () => {
  it("un solo botón, el del módulo en curso, que además dice «Vas aquí»", () => {
    const v = moduleViews(pack.course, [], false);
    render(<RouteScreen views={v.units} modules={v.modules} pack={pack} />);
    expect(screen.getAllByText("Vas aquí")).toHaveLength(1);
    const go = screen.getByText("Seguir con Entrada") as HTMLAnchorElement;
    expect(go.getAttribute("href")).toBe(`#/modulo/${mods[0].id}/entrada`);
  });
  it("un módulo bloqueado no es un enlace y lo dice en texto para quien no ve el dibujo", () => {
    const v = moduleViews(pack.course, [], false);
    render(<RouteScreen views={v.units} modules={v.modules} pack={pack} />);
    expect(screen.getByText((_, e) => e?.tagName === "SPAN" && !!e.textContent?.startsWith(`2. ${mods[1].title}`)).closest("a")).toBeNull();
    expect(screen.getByText((_, e) => e?.tagName === "SPAN" && !!e.textContent?.startsWith(`2. ${mods[1].title}`)).textContent).toContain("bloqueado");
  });
  it("con los módulos de A1 hechos y el examen sin aprobar, el botón y el nivel abierto son los del examen", () => {
    const v = moduleViews(pack.course, mods.flatMap((m) => m.units.map(placed)), false);
    expect(v.modules.filter((m) => m.module.level === "A1").every((m) => m.state === "completed")).toBe(true);
    render(<RouteScreen views={v.units} modules={v.modules} pack={pack} />);
    expect(screen.getByText("Seguir con el examen de nivel A1").getAttribute("href")).toBe("#/hito/A1");
    expect(screen.getByText("Examen de nivel A1").closest("details")).toBeNull();   // no queda escondido en un nivel plegado
    expect(screen.getByText("Examen de nivel A1").closest("a")?.getAttribute("href")).toBe("#/hito/A1");
  });
  it("el método y las horas de referencia siguen disponibles, plegados", () => {
    const v = moduleViews(pack.course, [], false);
    render(<RouteScreen views={v.units} modules={v.modules} pack={pack} />);
    const summary = screen.getByText("Cómo funciona");
    expect(summary.tagName).toBe("SUMMARY");
    expect(summary.closest("details")?.textContent).toMatch(/Referencia para llegar al nivel/);
  });
  it("Hablar y Escribir ya no cuelgan de la ruta", () => {
    const v = moduleViews(pack.course, [], false);
    render(<RouteScreen views={v.units} modules={v.modules} pack={pack} />);
    expect(screen.queryByText("Práctica libre")).toBeNull();
  });
});

describe("ruta: un solo botón y niveles plegados", () => {
  it("con todos los módulos abiertos solo el primero trae botón grande; los demás dicen «En curso»", () => {
    const v = moduleViews(pack.course, [], true);
    render(<RouteScreen views={v.units} modules={v.modules} pack={pack} />);
    expect(document.querySelectorAll("main a.button.primary").length).toBe(1);
    expect(screen.getAllByText("En curso").length).toBeGreaterThan(0);
  });
  it("al empezar, A1 se ve abierto y A2 queda plegado con su conteo", () => {
    const v = moduleViews(pack.course, [], false);
    const { container } = render(<RouteScreen views={v.units} modules={v.modules} pack={pack} />);
    const folds = [...container.querySelectorAll("details.level-fold")];
    expect(folds.some((d) => /A2/.test(d.querySelector("summary")?.textContent ?? "") && !(d as HTMLDetailsElement).open)).toBe(true);
    expect(folds.some((d) => /A1/.test(d.querySelector("summary")?.textContent ?? ""))).toBe(false);
  });
});
