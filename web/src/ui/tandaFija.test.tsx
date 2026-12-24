import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import type { ContentPack, MinimalPair, StressWord } from "../content/load";
import { memoryStore } from "../state/store";
import { AcentoScreen } from "./AcentoScreen";
import { OidoScreen } from "./OidoScreen";

/**
 * La tanda se sortea una vez, al abrir. Con «seed = Date.now()» como valor por defecto se volvía a sortear en cada repintado: la app preguntaba
 * por «sera/serra» y corregía sobre «bruto/brutto» (docs/loop/ronda-08-disenador.md, G1). Las pruebas no lo veían porque siempre daban la semilla.
 */
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const read = <T,>(f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8")) as T;
const pack = { minimalPairs: read<MinimalPair[]>("minimal_pairs.json"), stressWords: read<StressWord[]>("stress_words.json") } as unknown as ContentPack;
const ticking = () => { let t = 1_000_000; vi.spyOn(Date, "now").mockImplementation(() => (t += 1000)); };
const options = (c: HTMLElement) => [...c.querySelectorAll(".options button")].map((b) => b.textContent);

it("Entrena el oído: lo que se corrige es lo que se preguntó", () => {
  ticking();
  const { container } = render(<OidoScreen pack={pack} store={memoryStore()} />);
  for (let k = 0; k < 12; k++) {
    const asked = options(container);
    fireEvent.click(container.querySelector(".options button")!);
    expect(options(container)).toEqual(asked);
    fireEvent.click(screen.getByText("Continuar"));
  }
  expect(screen.getByText("Tanda terminada")).toBeTruthy();
  fireEvent.click(screen.getByText("Otra tanda"));
  expect(container.querySelectorAll(".options button")).toHaveLength(2);
});
it("Entrena el acento: igual", () => {
  ticking();
  const { container } = render(<AcentoScreen pack={pack} store={memoryStore()} />);
  fireEvent.click(screen.getByText("Empezar"));
  const asked = options(container);
  fireEvent.click(container.querySelector(".options button")!);
  expect(options(container)).toEqual(asked);
});
it("ninguna pantalla toma la hora o el azar como valor por defecto de una propiedad", () => {
  const bad = (readdirSync("src/ui", { recursive: true }) as string[]).filter((f) => /\.tsx$/.test(f) && !/\.test\./.test(f))
    .filter((f) => /function \w+\(\{[^}]*=\s*(?:Date\.now\(\)|Math\.random\(\))/.test(readFileSync(`src/ui/${f}`, "utf8")));
  expect(bad).toEqual([]);
});
