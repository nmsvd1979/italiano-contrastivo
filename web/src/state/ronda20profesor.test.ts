/** Ronda 20, informe del profesor (docs/loop/ronda-20-profesor.md). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readPack } from "../test/realPack";
import { tongueOf } from "../ui/kit/RulesContext";
import { diagnose } from "./diagnose";
import { equivalents } from "./equivalents";
import { ownRules } from "./ownRules";
import { taughtError, typicalErrors } from "./typicalErrors";
import type { VerbsDoc } from "./verbs";

const pack = { ...readPack(), verbs: JSON.parse(readFileSync("public/content/verbs.json", "utf8")) as VerbsDoc }, tongue = tongueOf(pack);
const why = (said: string, right: string, es: string) => [...diagnose(said, right, { verbs: pack.verbs, es, tongue }), ...typicalErrors(said, right, [right], { es, verbs: pack.verbs, tongue }).map((e) => e.text)].join(" | ");

describe("respuestas que valen y las que no", () => {
  it("G1: «dipendente» e «impiegato» cambian con su artículo", () => {
    expect(equivalents("il dipendente", "el empleado")).toContain("l'impiegato");
    expect(equivalents("i dipendenti", "los empleados")).toContain("gli impiegati");
    expect(equivalents("un dipendente", "un empleado")).toContain("un impiegato");
    for (const [a, b] of [["il dipendente", "el empleado"], ["Conosco il dipendente.", "Conozco al empleado."], ["i dipendenti", "los empleados"], ["Il salario dei dipendenti è basso.", "El salario de los empleados es bajo."]]) expect(equivalents(a, b).join(" | ")).not.toMatch(/(?<!\p{L})(?:il|i|del|dei|al|ai) impiegat/iu);
  });
  it("G2: «gente» en singular, con su verbo", () => {
    expect(equivalents("Poche persone vivono sull'isola.", "Poca gente vive en la isla.")).toContain("Poca gente vive sull'isola.");
    expect(equivalents("C'erano molte persone alla festa?", "¿Había mucha gente en la fiesta?")).toContain("C'era molta gente alla festa?");
    expect(equivalents("Odio le persone.", "Odio a la gente.")).toContain("Odio la gente.");
    expect(equivalents("Conosco molte persone.", "Conozco a mucha gente.")).toContain("Conosco molta gente.");
    for (const [x, es] of [["Mi piacciono le persone gentili.", "Me gusta la gente amable."], ["Mi piacciono le persone.", "Me gusta la gente."], ["Le persone sono gentili.", "La gente es amable."], ["Molte persone sono morte.", "Mucha gente murió."]]) expect(equivalents(x, es).join()).not.toContain("gente");
    expect(equivalents("Poche persone vivono qui.", "Pocas personas viven aquí.").join()).not.toContain("gente");
  });
  it("I5: «ma» por «sin embargo» y «dunque» por «entonces»", () => {
    expect(equivalents("Però non è lì.", "Sin embargo, no está ahí.")).toContain("Ma non è lì.");
    expect(equivalents("Allora andiamo!", "¡Entonces vamos!")).toContain("Dunque andiamo!");
    expect(equivalents("Da allora non l'ho più visto.", "Desde entonces no lo he vuelto a ver.").join()).not.toContain("dunque");
  });
  it("I2: «ancora» en sus otros dos lugares también vale", () => {
    const ok = equivalents("Non ho ancora mangiato.", "Todavía no he comido.");
    expect(ok).toContain("Ancora non ho mangiato."); expect(ok).toContain("Non ho mangiato ancora.");
    expect(equivalents("Non sono ancora completamente convinto.", "Aún no estoy totalmente convencido.").join()).not.toContain("completamente ancora");
  });
});

describe("explicaciones", () => {
  it.each([["Lei ha poce amiche.", "Lei ha poche amiche.", "Ella tiene pocas amigas.", "poche"], ["Ho poci amici.", "Ho pochi amici.", "Tengo pocos amigos.", "pochi"]])("I1: «%s» es la h", (said, right, es, good) => {
    expect(why(said, right, es)).toContain(`se escribe «${good}», con «h»`);
    expect(why(said, right, es)).not.toContain("Concordancia");
  });
  it.each([
    ["Non sei un bambino più.", "Non sei più un bambino.", "Ya no eres un niño.", "non sei più"], ["Lui non lavora qui più.", "Lui non lavora più qui.", "Él ya no trabaja aquí.", "non lavora più"],
    ["Ho finito il lavoro già.", "Ho già finito il lavoro.", "Ya terminé el trabajo.", "ho già finito"], ["Mai sei stato in India?", "Sei mai stato in India?", "¿Has estado en la India alguna vez?", "sei mai stato"],
  ])("I2: «%s» es el orden, y es lo que enseña la lección", (said, right, es, good) => {
    expect(why(said, right, es)).toMatch(/Orden de las palabras/); expect(why(said, right, es)).toContain(good);
    expect(taughtError(said, right, [right], { es, verbs: pack.verbs, tongue }, ["ERR_AVVERBI_PASSATO"])).toContain("Orden");
  });
  it("I2: en su lugar no dice nada", () => {
    for (const [a, es] of [["Non sei più un bambino.", "Ya no eres un niño."], ["Ho già finito il lavoro.", "Ya terminé el trabajo."], ["Non mi piace più.", "Ya no me gusta."]]) expect(typicalErrors(a, a, [a], { es, verbs: pack.verbs, tongue })).toEqual([]);
    for (const [said, right, es] of [["Ancora non ho mangiato.", "Non ho ancora mangiato.", "Todavía no he comido."], ["Hai cenato già?", "Hai già cenato?", "¿Ya cenaste?"], ["Non voglio giocare più.", "Non voglio più giocare.", "Ya no quiero jugar."]]) expect(typicalErrors(said, right, [right], { es, verbs: pack.verbs, tongue })).toEqual([]);
  });
  it("I4: «desayuno» como verbo es «faccio colazione», y como cosa «colazione»", () => {
    const fix = (t: string) => ownRules(t).find((r) => /desayuno/i.test(r.bad))?.good;
    expect(fix("Desayuno pane e burro.")).toBe("Faccio colazione con"); expect(fix("Desayuno alle otto.")).toBe("Faccio colazione"); expect(fix("Io desayuno sempre.")).toBe("faccio colazione");
    expect(fix("Il desayuno è alle otto.")).not.toContain("faccio");
  });
  it("menores: «ed» delante de consonante, «non ho già» y un solo aviso para «lei piace»", () => {
    expect(why("Ho fame ed sete.", "Ho fame e sete.", "Tengo hambre y sed.")).toContain("solo se usa delante de vocal");
    expect(why("Non ho già mangiato.", "Non ho ancora mangiato.", "Todavía no he comido.")).toContain("«todavía no» es «non… ancora»");
    expect(typicalErrors("Lei piace il gelato.", "A lei piace il gelato.", ["A lei piace il gelato."], { es: "A ella le gusta el helado.", verbs: pack.verbs, tongue })).toHaveLength(1);
    expect(why("Non è un pesco.", "Non è un pesce.", "No es un pez.")).not.toContain("Concordancia");
  });
});

describe("I3: la primera práctica no repite una sola forma", () => {
  const it_ = new Map(pack.sentences.map((s) => [s.id, s.it])), first = (id: string) => pack.course!.units.find((u) => u.id === id)!.parts!.practica.slice(0, 24).map((x) => it_.get(x)!);
  it.each([["u08", /(?<!\p{L})sei(?!\p{L})/iu], ["u78", /(?<!\p{L})più(?!\p{L})/iu], ["u59", /mezza/i]])("%s", (id, form) => { expect(first(id).filter((t) => form.test(t)).length).toBeLessThanOrEqual(14); });
});
