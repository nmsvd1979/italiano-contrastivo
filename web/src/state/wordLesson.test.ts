import { describe, expect, it } from "vitest";
import { groupSteps, sameSense, type Word } from "./wordLesson";

const w = (form: string, gloss: string) => ({ form, gloss }) as Word;
describe("«¿qué significa?»: una sola opción correcta", () => {
  it("dos glosas que comparten un sentido no se ofrecen juntas (ciao / salve)", () => {
    expect(sameSense("hola o chao (informal)", "hola (neutro)")).toBe(true);
    expect(sameSense("el auto", "el tren")).toBe(false);
    const group = [w("ciao", "hola o chao (informal)"), w("salve", "hola (neutro)"), w("grazie", "gracias"), w("prego", "de nada")];
    for (const s of groupSteps(group, group)) if (s.kind === "meaning") {
      expect(s.options).toContain(s.word.gloss);
      expect(s.options.filter((o) => o !== s.word.gloss && sameSense(o, s.word.gloss))).toEqual([]);
      expect(s.options).toHaveLength(3);
    }
  });
});
