import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { stepsFor } from "../state/course";
import { memoryStore } from "../state/store";
import { readPack } from "../test/realPack";
import { DiloStep, diloModels } from "./DiloStep";
import { fromDictations, fromItems } from "./ItemRunner";
import { withDictations } from "./StepScreen";

afterEach(cleanup);
const pack = readPack();
const unit = pack.course.units.find((u) => u.productive !== false && !u.words?.length)!;

describe("«Ahora tú»: producción propia antes de la prueba", () => {
  it("va justo antes de la prueba en las lecciones que piden producir, y no existe en las que solo se reconocen", () => {
    expect(stepsFor(unit).slice(-2)).toEqual(["dilo", "prueba"]);
    const recognise = pack.course.units.find((u) => u.productive === false);
    if (recognise) expect(stepsFor(recognise)).not.toContain("dilo");
  });
  it("el modelo no usa frases de la prueba y solo se muestra después de escribir", () => {
    const models = diloModels(unit, pack);
    expect(models.length).toBeGreaterThan(0);
    const reserved = new Set([...unit.parts.prueba, ...(unit.parts.reserva ?? [])]);
    expect(models.some((m) => reserved.has(m.id))).toBe(false);
    let finished = false;
    render(<DiloStep unit={unit} pack={pack} store={memoryStore()} exitHref="#/" onFinish={() => { finished = true; }} />);
    expect(screen.queryByText("Compara con un modelo")).toBeNull();
    expect((screen.getByText("Listo") as HTMLButtonElement).disabled).toBe(true);   // con menos de 4 palabras no se puede seguir
    fireEvent.change(screen.getByLabelText("Tus frases en italiano"), { target: { value: "Mi chiamo Anna. Sono di Roma." } });
    fireEvent.click(screen.getByText("Listo"));
    expect(screen.getByText("Compara con un modelo")).toBeTruthy();
    expect(screen.getByText(models[0].it)).toBeTruthy();
    fireEvent.click(screen.getByText("Seguir a la prueba"));
    expect(finished).toBe(true);
  });
  it("un texto en español no cuenta", () => {
    render(<DiloStep unit={unit} pack={pack} store={memoryStore()} exitHref="#/" onFinish={() => undefined} />);
    fireEvent.change(screen.getByLabelText("Tus frases en italiano"), { target: { value: "Me llamo Ana y vivo en una casa grande con mis hermanos y mis padres desde hace muchos años." } });
    fireEvent.click(screen.getByText("Listo"));
    expect(screen.getByRole("alert").textContent).toMatch(/español/);
    expect(screen.queryByText("Compara con un modelo")).toBeNull();
  });
});

describe("dictados dentro de la práctica", () => {
  it("van repartidos tras el 4.º y el 8.º ejercicio y al final, sin perder ninguno", () => {
    const items = fromItems(Array.from({ length: 12 }, (_, i) => ({ id: `i${i}`, type: "cloze" }) as never));
    const dicts = fromDictations(["a", "b", "c"].map((id) => ({ id, it: id, es: id }) as never));
    const out = withDictations(items, dicts);
    expect(out).toHaveLength(15);
    expect(out.map((r, i) => (r.dictation ? i : -1)).filter((i) => i >= 0)).toEqual([4, 9, 14]);
    expect(withDictations(items.slice(0, 2), dicts)).toHaveLength(5);   // lección con muy pocos ejercicios: los dictados van al final
  });
});
