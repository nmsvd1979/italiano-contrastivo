import { describe, expect, it } from "vitest";
import { readPack } from "../test/realPack";
import { testItems, TEST_WORDS } from "./steps";
import { personHint } from "./write";

const pack = readPack();
const word = (unitId: string, form: string) => {
  const unit = pack.course.units.find((u) => u.id === unitId)!;
  for (let t = 0; t < 40; t += 1) { const x = testItems(unit, pack, t).find((i) => i.id === `word_${unitId}_${form}`); if (x) return (x as unknown as { accepted_it: string[] }).accepted_it; }
  throw new Error(`no se pregunta ${form} (${TEST_WORDS} por prueba)`);
};
describe("la aclaración entre paréntesis manda (barrido de la ronda 8)", () => {
  it.each([["u32", "grigia", "grigio"], ["u121", "coraggiosa", "coraggioso"]])("%s: «%s» no acepta «%s»", (u, ask, other) => expect(word(u, ask)).not.toContain(other));
  it("«ringraziarvi» es de voi", () => expect(personHint("No sabemos cómo agradecerles a ustedes.", ["Non sappiamo come ringraziarvi."])).toBe("(ustedes = voi)"));
  it("«(usted)» no se repite", () => { expect(personHint("¡Pregúntele a un policía! (usted)", ["Chieda a un poliziotto!"])).toBe(""); expect(personHint("¿Usted fuma?", ["Lei fuma?"])).toBe("(usted = Lei)"); });
});
