import { describe, expect, it } from "vitest";
import { reserveParts } from "../content/load";
import { readPack } from "../test/realPack";
import { CHECK_PER_UNIT, checkItems, lessonResults, moduleUnits } from "./diagnostico";

const pack = readPack();
reserveParts(pack.course, pack.sentences);   // igual que al cargar el contenido en la app
const sid = (i: unknown) => (i as { sentence_id: string }).sentence_id;

describe("prueba corta con el contenido real", () => {
  it.each([0, 1, 2])("cada lección de cada módulo tiene sus dos preguntas, la segunda escribiendo, sin repetir frases (vez %i)", (attempt) => {
    for (const module of pack.course.modules!) {
      const { units, items } = checkItems(moduleUnits(module, pack), pack, attempt);
      expect(units.map((u) => u.id), module.id).toEqual(module.units);
      expect(items.length, module.id).toBe(module.units.length * CHECK_PER_UNIT);
      expect(items.every((i, k) => (i.type === "translate_es_it") === (k % 2 === 1)), module.id).toBe(true);
      expect(new Set(items.map(sid)).size, module.id).toBe(items.length);
      const reserve = new Set(units.flatMap((u) => u.parts.reserva ?? []));
      expect(items.every((i) => reserve.has(sid(i))), `${module.id}: solo frases que la práctica no usó`).toBe(true);
    }
  }, 60_000);
  it("la segunda vez salen otras frases", () => {
    const same: string[] = [];
    for (const u of pack.course.modules!.flatMap((m) => moduleUnits(m, pack))) {
      const a = checkItems([u], pack, 0).items.map(sid);
      if (checkItems([u], pack, 1).items.some((i) => a.includes(sid(i)))) same.push(u.id);
    }
    expect(same).toEqual([]);
  });
  it("solo dos de dos cuenta como sabida", () => {
    const units = moduleUnits(pack.course.modules![0], pack).slice(0, 3);
    expect(lessonResults(units, [true, true, true, false, false, false]).map((r) => [r.right, r.known])).toEqual([[2, true], [1, false], [0, false]]);
  });
});
