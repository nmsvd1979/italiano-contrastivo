import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { reserveParts } from "../content/load";
import { checkItems } from "../state/diagnostico";
import { moduleViews } from "../state/modules";
import { checksum } from "../state/nivel";
import { memoryStore, type Store } from "../state/store";
import { answerRight } from "../test/answerItem";
import { readPack } from "../test/realPack";
import { NivelCard, NivelScreen } from "./NivelScreen";
import { PlacementScreen } from "./PlacementScreen";

const pack = readPack();
reserveParts(pack.course, pack.sentences);
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
beforeEach(() => { localStorage.clear(); window.location.hash = ""; });
afterEach(cleanup);
const BODY = "ITA1;A1:L11/12,E10/12,G9/12;A2:L9/12,E5/12,G6.4/12;T:art2/10,aux1/2,voc3/5", CODE = `${BODY};K${checksum(BODY)}`;
const paste = async (store: Store, code: string) => {
  render(<NivelScreen pack={pack} store={store} view="pegar" />);
  fireEvent.change(await screen.findByLabelText("Código del examen"), { target: { value: code } });
  fireEvent.click(screen.getByText("Leer resultado"));
};
const text = () => document.body.textContent!;

describe("Mi nivel", () => {
  it("sin medir lo dice y explica cómo", async () => {
    render(<NivelScreen pack={pack} store={memoryStore()} />);
    expect(await screen.findByText(/Todavía sin medir/)).toBeTruthy(); expect(screen.getByText("Pegar mi resultado").getAttribute("href")).toBe("#/nivel/pegar");
  });
  it("un código cortado no guarda nada; pegar dos veces el mismo guarda uno solo", async () => {
    const store = memoryStore();
    await paste(store, CODE.slice(0, -6)); expect((await screen.findByRole("alert")).textContent).toContain("incompleto"); expect(await store.allLevels()).toEqual([]); cleanup();
    await paste(store, CODE); await waitFor(() => expect(window.location.hash).toBe("#/nivel")); cleanup(); window.location.hash = "";
    await paste(store, CODE); await waitFor(() => expect(window.location.hash).toBe("#/nivel"));
    expect(await store.allLevels()).toHaveLength(1);
  });
  it("muestra el resultado por habilidad y qué hacer; comprobar arma el plan y no se repite", async () => {
    const store = memoryStore();
    await paste(store, CODE); await waitFor(async () => expect(await store.allLevels()).toHaveLength(1)); cleanup();
    render(<NivelScreen pack={pack} store={store} />);
    expect(await screen.findByText("nivel parcial")).toBeTruthy();
    expect(screen.getByRole("row", { name: /Escucha/ }).textContent).toBe("Escucha10 de 12Aprobado5 de 12No aprobado");
    expect(screen.getByRole("row", { name: /Gramática/ }).textContent).toContain("6,4 de 12No aprobado");
    expect(screen.getByRole("row", { name: /Habla/ }).textContent).toBe("HablaSin evaluar"); cleanup();

    render(<NivelScreen pack={pack} store={store} view="hacer" />);
    expect(await screen.findByText("Comprobar 2 lecciones")).toBeTruthy();
    expect(text()).toContain("Fallaste 2 de 10"); expect(text()).toContain("5 de 12 en A2");
    fireEvent.click(screen.getByRole("button", { name: "Seguir en A2" }));
    expect(await screen.findByText("Dejaste A1 atrás")).toBeTruthy();
    expect(moduleViews(pack.course, await store.allUnits(), false).modules.find((m) => m.state === "current" && !m.aside)!.module.level).toBe("A2"); cleanup();

    render(<PlacementScreen pack={pack} store={store} scope="examen" />);
    const { items } = checkItems(["u07", "u76"].map((id) => pack.course.units.find((u) => u.id === id)!), pack);
    fireEvent.click(await screen.findByText("Empezar, 4 preguntas"));
    fireEvent.click(await screen.findByText("No lo sé")); fireEvent.click(await screen.findByText("Continuar"));
    for (const i of items.slice(1)) await answerRight(i);
    expect(await screen.findByText("1 lección por estudiar, 1 sabida")).toBeTruthy();
    await waitFor(async () => expect((await store.allLevels()).some((l) => l.scope === "examen")).toBe(true));
    expect((await store.getUnit("u07"))!.wanted?.by).toBe("examen"); expect((await store.getUnit("u76"))!.mastery).toBe("comprobada"); cleanup();

    render(<NivelScreen pack={pack} store={store} view="hacer" />);
    expect(await screen.findByText("Entra primero en tu plan")).toBeTruthy(); expect(screen.queryByText(/^Comprobar \d/)).toBeNull();
  });
  it("Progreso dice el nivel en una línea", async () => {
    const store = memoryStore(); render(<NivelCard store={store} />); expect(await screen.findByText(/Sin medir/)).toBeTruthy();
  });
});
