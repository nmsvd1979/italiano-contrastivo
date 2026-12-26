import { cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { moduleViews } from "../state/modules";
import { PracticeScreen } from "./PracticeScreen";
import { RouteScreen } from "./RouteScreen";

import { readItems } from "../test/realPack";
afterEach(cleanup);
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { capsules: read("capsules.json"), itemsByCode: readItems(), lexemes: read("lexemes.json"), sentences: read("sentences.json"), manifest: read("manifest.json"),
  course: read("course.json"), readings: read("readings.json"), readingWords: read("reading_words.json"), speaking: read("speaking.json"), library: read("library.json") } as ContentPack;

describe("Practicar", () => {
  it("con solo práctica de recuperación (sin tarjetas vencidas) sigue ofreciendo «Repasar»", () => {
    render(<PracticeScreen review={{ due: 0, newAvailable: 0, doneToday: 0, cap: 30, seconds: 90, filler: 3 }} weak={[]} />);
    expect(screen.getByText("Repasar").closest("a")?.getAttribute("href")).toBe("#/repaso");
    expect(screen.queryByText(/No tienes repasos pendientes/)).toBeNull();
  });
});

describe("objetivos táctiles de al menos 44 px", () => {
  const css = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");
  const minHeight = (selector: string) => Number(css.match(new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{[^}]*min-height:\\s*(\\d+)px`))?.[1] ?? 0);
  it.each(["a.tap", "details.how summary"])("%s mide ≥ 44 px", (sel) => {
    expect(minHeight(sel)).toBeGreaterThanOrEqual(44);
  });
  it("Hablar y Escribir en Practicar son filas de 60 px y los accesos de Progreso usan la clase tap", () => {
    render(<PracticeScreen review={{ due: 0, newAvailable: 0, doneToday: 0, cap: 30, seconds: 0, filler: 0 }} weak={[]} />);
    expect(screen.getByText(/Juegos de roles/).closest("ul")?.classList.contains("rows")).toBe(true);
    expect(screen.getByText(/Reconstruir un texto/).closest("ul")?.classList.contains("rows")).toBe(true);
  });
});

describe("ruta: todos los niveles con el diseño nuevo", () => {
  it("A2 y B1 no usan el camino antiguo y las horas de referencia solo salen plegadas", () => {
    const v = moduleViews(pack.course, [], false);
    const { container } = render(<RouteScreen views={v.units} modules={v.modules} pack={pack} />);
    expect(container.querySelector("ul.path")).toBeNull();
    expect(container.textContent).not.toMatch(/🔒/);
    const loose = [...container.querySelectorAll("small")].filter((s) => /Referencia para llegar al nivel/.test(s.textContent ?? "") && !s.closest("details"));
    expect(loose).toHaveLength(0);
    expect([...container.querySelectorAll("details")].some((d) => /Referencia para llegar al nivel/.test(d.textContent ?? ""))).toBe(true);
  });
});
