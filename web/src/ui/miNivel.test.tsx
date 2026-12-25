import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { memoryStore } from "../state/store";
import { MiNivel } from "./MiNivel";

afterEach(cleanup);

describe("Mi nivel", () => {
  it("sin resultados, lo dice", async () => {
    render(<MiNivel store={memoryStore()} now={new Date("2026-12-15T12:00:00")} />);
    expect(await screen.findByText("Todavía no hay resultados.")).toBeTruthy();
  });

  it("no guarda un resultado sin ninguna habilidad anotada", async () => {
    const store = memoryStore();
    render(<MiNivel store={store} now={new Date("2026-12-15T12:00:00")} />);
    fireEvent.click(screen.getByText("Guardar resultado"));
    await new Promise((r) => setTimeout(r, 10));
    expect((await store.allLevels()).length).toBe(0);
  });

  it("guarda el examen con sus habilidades y lo muestra, sin guardar las que quedaron en «Sin anotar»", async () => {
    const store = memoryStore();
    render(<MiNivel store={store} now={new Date("2026-12-15T12:00:00")} />);
    fireEvent.change(screen.getByLabelText("Escucha"), { target: { value: "B1" } });
    fireEvent.click(screen.getByText("Guardar resultado"));
    await waitFor(async () => expect((await store.allLevels()).length).toBe(1));
    const [saved] = await store.allLevels();
    expect(saved.kind).toBe("oficial");
    expect(saved.examen).toBe("CILS A2");
    expect(saved.skills).toEqual({ escucha: "B1" });
    expect(await screen.findByText(/Escucha B1/)).toBeTruthy();
  });

  it("muestra el resumen del diagnóstico guardado", async () => {
    const store = memoryStore();
    await store.putLevel({ id: "diagnostico-1", date: "2026-12-15", kind: "diagnostico", modules: { sabe: 6, a_medias: 3, por_estudiar: 13 } });
    render(<MiNivel store={store} now={new Date("2026-12-15T12:00:00")} />);
    expect(await screen.findByText(/«Qué sabes y qué no»: 6 módulos sabidos, 3 a medias, 13 por estudiar/)).toBeTruthy();
  });
});
