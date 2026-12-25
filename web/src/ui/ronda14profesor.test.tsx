/** Hallazgos del profesor de la ronda 14 (docs/loop/ronda-14-profesor.md): la corrección real de «Escribe en italiano», con las tablas de verbos. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { diagnose, isCertain } from "../state/diagnose";
import { quandoTense } from "../state/equivalents";
import { ownPatterns } from "../state/ownPatterns";
import { acceptedForms, gradeWrite } from "../state/write";
import { clozeHint } from "./items/Cloze";

const verbs = JSON.parse(readFileSync("public/content/verbs.json", "utf8"));
const why = (said: string, right: string, es: string) => diagnose(said, right, { verbs, es, accepted: acceptedForms([right], es) } as Parameters<typeof diagnose>[2]);

describe("la explicación dice la causa", () => {
  it.each<[string, string, string, string]>([
    ["Non ci pensa troppo.", "Non ci pensi troppo.", "No piense demasiado en eso.", "para usted es «pensi»"],
    ["Non ci pensare troppo.", "Non ci pensi troppo.", "No piense demasiado en eso.", "para usted es «pensi»"],
    ["Ci vuole tre giorni per finire il lavoro.", "Ci vogliono tre giorni per finire il lavoro.", "Se necesitan tres días para terminar el trabajo.", "«tre giorni» son varios"],
    ["Quanto si tarderà a finire il lavoro?", "Quanto ci vorrà per finire il lavoro?", "¿Cuánto se tardará en terminar el trabajo?", "se dice con «volerci»"],
    ["Non pensi ci troppo.", "Non ci pensi troppo.", "No piense demasiado en eso.", "va delante del verbo"],
    ["Per favore, dategli da mangiare al cane ogni giorno.", "Per favore, date da mangiare al cane ogni giorno.", "Por favor, denle de comer al perro todos los días.", "«date» + «gli»"],
    ["Ascoltatemi tutti!", "Ascoltate tutti!", "¡Escuchen todos!", "«ascoltate» + «mi»"],
    ["Per favore, date di mangiare al cane ogni giorno.", "Per favore, date da mangiare al cane ogni giorno.", "Por favor, denle de comer al perro todos los días.", "«dare da mangiare»"],
    ["Dagli questa lettera quando viene.", "Dalle questa lettera quando viene.", "Dale esta carta cuando venga. (a ella)", "a ella es «dalle»"],
    ["Scusa, dove il bar?", "Scusa, dov'è il bar?", "Disculpa, ¿dónde está el bar?", "Falta «è»"],
    ["Mi robot si chiama Multi.", "Il mio robot si chiama Multi.", "Mi robot se llama Multi.", "«il mio robot»"],
  ])("%s", (said, right, es, text) => { const c = why(said, right, es); expect(c[0], c.join(" | ")).toContain(text); expect(isCertain(c[0])).toBe(true); expect(c.join(" ")).not.toContain("la de tú"); });
  it("no define la palabra con ella misma", () => expect(why("Quando venga a trovarci, la nonna porterà i dolci.", "Quando verrà a trovarci, la nonna porterà i dolci.", "Cuando venga a visitarnos, la abuela traerá los dulces.")[0]).toContain("detrás de «quando» no va «venga»"));
});

describe("«quando» con idea de futuro: presente y futuro valen igual en todas las frases", () => {
  it.each<[string, string, string]>([
    ["Quando venite da noi, portate le foto.", "Quando verrete da noi, portate le foto.", "Cuando vengan a nuestra casa, traigan las fotos."],
    ["Quando può, il dottore ti chiamerà.", "Quando potrà, il dottore ti chiamerà.", "Cuando pueda, el doctor te llamará."],
    ["Quando vedo Marta, le do il tuo regalo.", "Quando vedrò Marta, le darò il tuo regalo.", "Cuando vea a Marta, le daré tu regalo."],
    ["Togliti il cappello quando entrerai.", "Togliti il cappello quando entri.", "Quítate el sombrero cuando entres."],
  ])("%s", (said, stored, es) => expect(gradeWrite(said, [stored], es).result).toBe("ok"));
  it("no toca lo que pasa siempre, las preguntas ni «quando sarò grande»", () => {
    for (const [it_, es] of [["Quando piove si sente triste.", "Cuando llueve se siente triste."], ["Odio quando capita questo.", "Odio cuando pasa esto."], ["Quando sarai a Londra?", "¿Cuándo estarás en Londres?"], ["Quando sarò grande giocherò a basket.", "Cuando sea grande voy a jugar al baloncesto."]]) expect(quandoTense(it_, es)).toEqual([]);
  });
});

it("«menu» y «menù» son la misma palabra", () => expect(gradeWrite("Cosa c'è nel menu?", ["Cosa c'è nel menù?"], "¿Qué hay en el menú?").result).toBe("ok"));
it("la pista de «tè» habla del acento", () => { expect(clozeHint("tè", "te")).toContain("acento"); expect(clozeHint("tè", "a")).toContain("muy corta"); });

it("«Ahora tú» reconoce los errores que enseñan estas lecciones", () => {
  const good = (t: string) => ownPatterns(t, { verbs }).map((x) => x.good);
  expect(good("Mi sono dato conto che è tardi.")).toContain("Mi sono reso conto");
  expect(good("Voglio viaggiare quando sia grande.")).toContain("sarò");
  expect(good("Ti chiamo quando venga Marco.")).toContain("verrà");
  expect(good("Per arrivare a casa si vogliono due ore.")).toContain("ci vogliono");
  for (const t of ["Non so quando sia la festa.", "Resto qui fino a quando non sia tutto finito.", "Mi sono reso conto dell'errore."]) expect(good(t), t).toEqual([]);
});
