import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { diagnose } from "./diagnose";
import type { VerbsDoc } from "./verbs";

const verbs: VerbsDoc = JSON.parse(readFileSync("public/content/verbs.json", "utf8"));
const d = (said: string, right: string) => diagnose(said, right, { verbs, gloss: (w) => ({ casa: "casa", treno: "tren" } as Record<string, string>)[w] });

describe("«Tu error»: el error concreto", () => {
  it("conjugación: dice el verbo, la persona que escribiste y la que va", () => {
    const [m] = d("Loro sta bene.", "Loro stanno bene.");
    expect(m).toContain("stare");
    expect(m).toContain("él o ella");
    expect(m).toContain("ellos");
    expect(m).toContain("«stanno»");
  });
  it("auxiliar: avere en vez de essere", () => {
    expect(d("Ho andato al mare.", "Sono andato al mare.")[0]).toMatch(/Auxiliar.*essere/);
  });
  it("tiempo verbal", () => {
    expect(d("Ieri parlo con Marco.", "Ieri parlavo con Marco.")[0]).toMatch(/Tiempo verbal.*presente.*imperfetto/);
  });
  it("artículo, preposición, pronombre", () => {
    expect(d("Il zaino è nuovo.", "Lo zaino è nuovo.")[0]).toMatch(/^Artículo: delante de «zaino» va «lo»/);
    expect(d("Vado in Roma.", "Vado a Roma.")[0]).toMatch(/^Preposición: aquí va «a»/);
    expect(d("Ti amo io.", "Mi amo io.")[0]).toMatch(/^Pronombre/);
  });
  it("acento, doble, terminación, ortografía", () => {
    expect(d("Lui e stanco.", "Lui è stanco.")[0]).toMatch(/^Falta el acento: se escribe «è»/);
    expect(d("Ho sete e fame.", "Ho sette e fame.")[0]).toMatch(/^Consonante doble: se escribe «sette»/);
    expect(d("La casa è bello.", "La casa è bella.")[0]).toMatch(/^Terminación: «bella»/);
    expect(d("Prendo il trano.", "Prendo il treno.")[0]).toMatch(/^Ortografía: se escribe «treno»/);
  });
  it("lo que falta, lo que sobra, la «a» personal y el orden", () => {
    expect(d("Mio libro è qui.", "Il mio libro è qui.")[0]).toMatch(/^Falta el artículo: «il»/);
    expect(d("Vedo a Maria.", "Vedo Maria.")[0]).toMatch(/«a» personal/);
    expect(d("Bene sto.", "Sto bene.")[0]).toMatch(/^Las palabras están bien, pero el orden no/);
  });
  it("igual o vacío: nada; muy distinto: no inventa una causa", () => {
    expect(d("Sto bene.", "sto bene")).toEqual([]);
    expect(d("", "Sto bene.")).toEqual([]);
    expect(d("non lo so", "Voi state bene oggi.")[0]).toMatch(/no se parece/);
  });
  it("como mucho tres causas", () => {
    expect(d("Lui e stanco e io e felice e tu e triste.", "Lui è stanco e io è felice e tu è triste.").length).toBeLessThanOrEqual(3);
  });
});
