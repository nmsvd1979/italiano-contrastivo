import { describe, expect, it } from "vitest";
import { talkTopics, unlockedTopics } from "./fluency";

const m = { can_do_es: ["Decir de dónde eres.", "Decir tu edad con los números.", "Usar los verbos en -are.", "Deletrear."], units: ["u45", "u14", "u26", "u54", "u66", "u55"] };

describe("temas de habla según lo enseñado", () => {
  it("con una lección hecha solo se pide el primer tema, no los verbos ni los números", () => {
    expect(talkTopics(m, 1)).toEqual(["Decir de dónde eres."]);
  });
  it("se abren de a poco y con todas las lecciones están los tres", () => {
    expect(unlockedTopics(m, 3)).toBe(2);
    expect(talkTopics(m, 6)).toHaveLength(3);
  });
  it("sin dato (módulo completo, paso de Fluidez) están los tres", () => {
    expect(talkTopics(m)).toHaveLength(3);
  });
  it("con cero hechas igualmente se ofrece el primero (nunca queda vacío)", () => {
    expect(talkTopics(m, 0)).toHaveLength(1);
  });
});
