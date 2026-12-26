/** Un caso por tipo de falla de la lectura completa del 2026-12-26 (planes/2026-12-26-contenido-y-rediseno.md, tarea 4). */
import { describe, expect, it } from "vitest";
import { maskHelp } from "./help";
import { memoryStore, withSplits, type UnitProgress } from "./store";
import { dialogueSteps } from "./phraseLesson";
import { readPack } from "../test/realPack";

const pack = readPack();

describe("la ayuda tapa solo lo evaluado", () => {
  it("deja el resto de la expresión", () => expect(maskHelp([["ho bisogno di", "necesito"]], ["ho"])).toEqual([["___ bisogno di", "necesito"]]));
  it("quita la que da la respuesta entera o una parte", () => expect(maskHelp([["faremo", "haremos"], ["alle otto", "a las ocho"]], ["Faremo colazione"])).toEqual([["alle otto", "a las ocho"]]));
});

describe("la lección 33 se partió en dos", () => {
  const old = (completed?: string) => ({ unitId: "u111", completed, done: { prueba: "2026-12-01" } }) as unknown as UnitProgress;
  it("quien la completó tiene hechas las dos nuevas", async () => {
    const s = memoryStore(); await s.putUnit(old("2026-12-01"));
    expect((await s.getUnit("u129"))?.completed).toBe("2026-12-01");
    expect((await s.allUnits()).map((u) => u.unitId)).toEqual(["u111", "u129", "u130"]);
  });
  it("quien la dejó a medias empieza las nuevas", () => expect(withSplits([old()]).map((u) => u.unitId)).toEqual(["u111"]));
  it("no pisa el avance propio de la nueva", () => expect(withSplits([old("2026-12-01"), { ...old(), unitId: "u129" }]).filter((u) => u.unitId === "u129")).toHaveLength(1));
});

it("«Completa el diálogo» solo muestra a quienes hablan en ese turno", () => {
  const bad = (pack.readings ?? []).flatMap((r) => dialogueSteps(r)).filter((s) => s.kind === "dialogue" && new Set([...s.context.map((c) => c.speaker), s.speaker]).size > 2);
  expect(bad).toEqual([]);
});
