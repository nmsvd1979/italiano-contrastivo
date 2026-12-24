import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { diagnose, registerNote } from "./diagnose";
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
    expect(d("Vado in Roma.", "Vado a Roma.")[0]).toMatch(/«in»: se dice «a»\. Con ciudades/);
    expect(d("Ti amo io.", "Mi amo io.")[0]).toMatch(/^Pronombre/);
  });
  it("acento, doble, terminación, ortografía", () => {
    expect(d("Lui e stanco.", "Lui è stanco.")[0]).toMatch(/^Falta el acento: se escribe «è»/);
    expect(d("Ho sete e fame.", "Ho sette e fame.")[0]).toMatch(/^Consonante doble: se escribe «sette»/);
    expect(d("La casa è bello.", "La casa è bella.")[0]).toBe("Concordancia: «casa» es femenino singular: «bella», no «bello».");
    expect(d("Prendo il trano.", "Prendo il treno.")[0]).toMatch(/^Ortografía: se escribe «treno»/);
  });
  it("lo que falta, lo que sobra, la «a» personal y el orden", () => {
    expect(d("Mio libro è qui.", "Il mio libro è qui.")[0]).toMatch(/^Falta el artículo: «il»/);
    expect(d("Vedo a Maria.", "Vedo Maria.")[0]).toMatch(/«a» personal/);
    expect(d("Bene sto.", "Sto bene.")[0]).toMatch(/^Son las mismas palabras en otro orden/);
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

describe("nunca una causa que no se puede saber", () => {
  it("tú / usted: es el trato, no la concordancia", () => {
    for (const [said, right] of [["Scusi, dov'è il bagno?", "Scusa, dov'è il bagno?"], ["Scusa, che ore sono?", "Scusi, che ore sono?"], ["Scusami, signora.", "Mi scusi, signora."]]) {
      expect(d(said, right)[0]).toMatch(/^Trato:.*usted/);
      expect(d(said, right).join(" ")).not.toMatch(/género/);
    }
    expect(registerNote("Ciao", "Salve", "Salve, signora.")).toMatch(/confianza/);
    expect(registerNote("Bene", "Male")).toBeUndefined();
  });
  it("imperativos: no afirma persona ni concordancia", () => {
    expect(d("Guarda, signore, il cielo è blu.", "Guardi, signore, il cielo è blu.")[0]).not.toMatch(/es la forma de|género/);
    expect(d("Scrivi il suo nome.", "Scriva il suo nome.")[0]).toBe("Terminación: «scriva», no «scrivi».");
  });
  it("concordancia solo tras «essere»", () => {
    expect(d("Sei bello.", "Sei bella.")[0]).toMatch(/Concuerda en género y número/);
    expect(d("Ho qualche amici.", "Ho qualche amico.")[0]).toBe("Terminación: «amico», no «amici».");
  });
  it("otra palabra no es una falta de ortografía", () => {
    expect(d("Il viso è lungo.", "Il naso è lungo.")[0]).not.toMatch(/Ortografía/);
    expect(d("Mi piace questo libro.", "Mi piace quello libro.")[0]).not.toMatch(/Ortografía/);
  });
  it("«lo» delante de un verbo es pronombre, no artículo", () => {
    expect(d("Lei gli aiuta.", "Lei lo aiuta.")[0]).toMatch(/^Pronombre/);
    expect(d("Prima che me il scordi.", "Prima che me lo scordi.")[0]).not.toMatch(/Artículo/);
  });
  it("auxiliar solo si el participio se conoce o el verbo es reflexivo", () => {
    expect(d("Mi ho alzato presto.", "Mi sono alzato presto.")[0]).toMatch(/^Auxiliar: con «mi» \(verbo reflexivo\)/);
    expect(d("Ha stanca.", "È stanca.")[0]).not.toMatch(/^Auxiliar/);
  });
  it("dobles: dice si falta, sobra o van en otro lugar", () => {
    expect(d("Il rubbineto è chiuso.", "Il rubinetto è chiuso.")[0]).toMatch(/van en otro lugar/);
  });
  it("«buon giorno» y «buongiorno» no son una diferencia", () => {
    expect(d("Buon giorno, Anna.", "Buongiorno, Anna.")).toEqual([]);
  });
});
