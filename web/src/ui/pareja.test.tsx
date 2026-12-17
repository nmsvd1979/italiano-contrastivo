import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { moduleProgressId, moduleViews, parejaKey, parejaMissions } from "../state/modules";
import { memoryStore } from "../state/store";
import { PartnerTalk } from "./PartnerTalk";

afterEach(cleanup);
const course = JSON.parse(readFileSync("public/content/course.json", "utf8")) as ContentPack["course"];
const M1 = course.modules![0];

describe("«Para hablar con tu pareja»", () => {
  it("cada módulo tiene de 1 a 3 misiones sacadas de lo que el módulo enseña a hacer", () => {
    for (const m of course.modules!) {
      const ms = parejaMissions(m);
      expect(ms.length, m.id).toBeGreaterThan(0);
      expect(ms.length, m.id).toBeLessThanOrEqual(3);
      for (const t of ms) expect(m.can_do_es.some((c) => c.toLowerCase().startsWith(t.toLowerCase().slice(0, 12))), `${m.id}: ${t}`).toBe(true);
    }
  });
  it("es opcional y lo dice; marcar «Lo hice» se guarda en el módulo y no cambia sus etapas ni lo completa", async () => {
    const store = memoryStore();
    render(<PartnerTalk module={M1} store={store} done={{}} />);
    expect(screen.getByText(/opcional/i)).toBeTruthy();
    expect(screen.getByText(/no se mide/i)).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: /Lo hice/ })[0]);
    await waitFor(async () => expect((await store.getUnit(moduleProgressId(M1.id)))?.done[parejaKey(0)]).toBeTruthy());
    const p = (await store.getUnit(moduleProgressId(M1.id)))!;
    const v = moduleViews(course, [p], false).modules[0];
    expect(v.steps.filter((s) => s.done)).toHaveLength(0);
    expect(v.state).toBe("current");
    expect(screen.getAllByRole("button", { name: /Hecho/ })).toHaveLength(1);
  });
  it("anotar una corrección que te hicieron la manda al repaso como tarjeta", async () => {
    const store = memoryStore();
    render(<PartnerTalk module={M1} store={store} done={{}} />);
    fireEvent.change(screen.getByLabelText("Lo que dije"), { target: { value: "Io sono venti anni." } });
    fireEvent.change(screen.getByLabelText("Cómo se dice"), { target: { value: "Io ho venti anni." } });
    fireEvent.click(screen.getByRole("button", { name: "Mandar al repaso" }));
    await waitFor(async () => expect((await store.allCards()).filter((c) => c.subject.kind === "writing_fix")).toHaveLength(1));
    expect(screen.getByRole("status").textContent).toMatch(/repaso/);
  });
  it("si las dos frases son iguales no guarda nada y lo dice", async () => {
    const store = memoryStore();
    render(<PartnerTalk module={M1} store={store} done={{}} />);
    fireEvent.change(screen.getByLabelText("Lo que dije"), { target: { value: "Ciao." } });
    fireEvent.change(screen.getByLabelText("Cómo se dice"), { target: { value: "Ciao." } });
    fireEvent.click(screen.getByRole("button", { name: "Mandar al repaso" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toMatch(/iguales/));
    expect(await store.allCards()).toHaveLength(0);
  });
});
