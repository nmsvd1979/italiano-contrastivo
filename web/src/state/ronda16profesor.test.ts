/** Ronda 16 (docs/loop/ronda-16-profesor.md): «la papa», las tiendas con «in», «fare la doccia» y «più… che». */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { readPack } from "../test/realPack";
import { tongueOf } from "../ui/kit/RulesContext";
import { diagnose, isCertain } from "./diagnose";
import { acceptedForms, gradeWrite, showsTarget } from "./write";
import { clauseOrder, usualIn } from "./equivalents";
import { ownNotes } from "./ownNotes";
import type { VerbsDoc } from "./verbs";

const verbs = JSON.parse(readFileSync("public/content/verbs.json", "utf8")) as VerbsDoc, pack = readPack();
const tongue = tongueOf({ ...pack, verbs } as unknown as ContentPack);
const notes = (text: string, codes: string[] = []) => ownNotes(text, verbs, undefined, { tongue, codes }).join(" | ");
const why = (said: string, right: string, es: string) => diagnose(said, right, { verbs, es, tongue } as Parameters<typeof diagnose>[2]);
const ok = (said: string, stored: string, es: string) => gradeWrite(said, [stored], es, false, undefined, tongue).result;

describe("palabras españolas que en italiano son otra cosa", () => {
  it.each(["Metto la papa nell'insalata.", "Vorrei una papa."])("«la papa» es la patata, no «il papa»: %s", (t) => { expect(notes(t)).toContain("patata»"); expect(notes(t)).not.toContain("se dice «il papa"); });
  it.each(["Il papa vive a Roma.", "Ho visto il papa."])("el Papa sigue siendo el Papa: %s", (t) => expect(notes(t)).toBe(""));
  it.each([["la papa", "la patata", "la papa"], ["la foglia", "il foglio", "la hoja (de papel)"], ["Il platano è dolce.", "La banana è dolce.", "El plátano es dulce."]])("en la corrección: «%s»", (said, right, es) => expect(why(said, right, es).join(" ")).toContain("Falso amigo"));
});

describe("tiendas", () => {
  it("la palabra española y «in», en un solo aviso", () => {
    const said = notes("Vado a la panaderia e alla carnicería.");
    expect(said).toContain("se dice «in panificio»"); expect(said).toContain("se dice «in macelleria»"); expect(said).not.toContain("in panaderia»");
  });
  it("«alla lavanderia» y «nella libreria» valen, y se dice lo habitual", () => {
    expect(ok("Porto i vestiti alla lavanderia.", "Porto i vestiti in lavanderia.", "Llevo la ropa a la lavandería.")).toBe("ok");
    expect(ok("Sta comprando libri nella libreria.", "Sta comprando libri in libreria.", "Está comprando libros en la librería.")).toBe("ok");
    expect(usualIn("Porto i vestiti alla lavanderia.", "Porto i vestiti in lavanderia.")).toContain("«in lavanderia»");
    expect(usualIn("La lavanderia è alla fine.", "Porto i vestiti in lavanderia.")).toBeUndefined();
  });
  it("«a libreria»: se dice qué preposición va", () => expect(why("Sta comprando dei libri a libreria.", "Sta comprando dei libri in libreria.", "Está comprando libros en la librería.").join(" ")).toContain("«in libreria», no «a libreria»"));
  it("«a la lavanderia» no: la preposición es parte de la lección", () => expect(showsTarget("Porto i vestiti a la lavanderia.", "Porto i vestiti in lavanderia.", "lavanderia", ["ERR_VOC_NEGOZI"])).toBe(false));
});

describe("otras formas de decirlo", () => {
  it.each([["Sto per fare la doccia.", "Sto per fare una doccia.", "Estoy por ducharme."], ["Sto per farmi la doccia.", "Sto per fare una doccia.", "Estoy por ducharme."], ["Mi sto facendo la doccia.", "Mi sto facendo una doccia.", "Me estoy duchando."],
    ["Parla se vuoi parlare.", "Se vuoi parlare, parla.", "Si quieres hablar, habla."], ["Compro la carne in macelleria.", "In macelleria compro la carne.", "En la carnicería compro la carne."]])("%s", (said, stored, es) => expect(ok(said, stored, es)).toBe("ok"));
  it("«no sé si viene» no se da vuelta", () => expect(clauseOrder("Non so se viene.")).toEqual([]));
  it("«me ducho» no vale por «te duchas»", () => expect(acceptedForms(["Fai la doccia ogni giorno?"], "¿Te duchas todos los días?")).not.toContain("Mi fai la doccia ogni giorno?"));
  it("la tilde española en medio se perdona con aviso; el acento final, no", () => { expect(ok("il teléfono", "il telefono", "el teléfono")).toBe("typo"); expect(ok("il papa", "il papà", "el papá")).toBe("accent"); expect(gradeWrite("il teléfono", ["il telefono"], "el teléfono", true).result).toBe("accent"); });
});

describe("comparar: «di» y «che»", () => {
  const C = ["ERR_COMPARATIVE_DI"];
  it("la lección practica las dos y la prueba pregunta «che»", () => {
    const u = pack.course.units.find((x) => x.id === "u11")!, che = (ids: readonly string[]) => ids.filter((id) => /(?:più|meno)\s.*\sche\s/.test(pack.sentences.find((s) => s.id === id)!.it)).length;
    expect(che(u.parts.practica.slice(0, 24))).toBeGreaterThanOrEqual(6); expect(che(u.parts.prueba)).toBeGreaterThanOrEqual(2);
  });
  it.each([["Leggo più libri di riviste.", "più libri che riviste"], ["È più facile leggere di scrivere.", "leggere che scrivere"], ["Mia sorella è più simpatica di bella.", "«che»"], ["Fa più caldo a Roma di a Milano.", "«che»"]])("%s", (t, x) => expect(notes(t, C)).toContain(x));
  it.each(["Leggo più libri di storia.", "Ho più amici di Marco.", "È più facile smettere di fumare.", "Oggi sono più stanco di ieri.", "Lui è più bello di prima.", "È più intelligente di tutti."])("no se queja: %s", (t) => expect(notes(t, C)).toBe(""));
  it.each([["Ci sono più ragazze di ragazzi.", "Ci sono più ragazze che ragazzi.", "Hay más chicas que chicos.", "entre dos cantidades va «che»"], ["Mi piace di più sciare di nuotare.", "Mi piace di più sciare che nuotare.", "Me gusta más esquiar que nadar.", "entre dos acciones va «che»"], ["Anna è alta come io.", "Anna è alta come me.", "Anna es alta como yo.", "etrás de «come», al comparar, va «me»"], ["È più forte di ella.", "È più forte di lei.", "Es más fuerte que ella.", "«Ella» existe"]])("%s", (said, right, es, x) => { const d = why(said, right, es); expect(d.join(" ")).toContain(x); expect(d.some(isCertain)).toBe(true); });
});

describe("avisos en textos propios", () => {
  it.each([["Uso lo spazzola e la spazzolino.", "la spazzola"], ["Uso lo spazzola e la spazzolino.", "lo spazzolino"], ["Compro il lattuga.", "la lattuga"], ["Metto el olio.", "l'olio"], ["Il cena è pronta.", "La cena"], ["Dov'è la cellulare?", "il cellulare"], ["Mangio la panino.", "il panino"], ["Lavoro nel cucina.", "nella"],
    ["Se voi parlare, parla.", "«vuoi»"], ["Quel è il mio dizionario.", "Quello è"], ["Quel è il tuo nome?", "Qual è"]])("%s → %s", (t, x) => expect(notes(t)).toContain(x));
  it.each(["Per voi mangiare è importante.", "Voi parlate bene.", "La mostra è bella.", "Il guida parla.", "Quel libro è mio.", "Lui la porta a scuola.", "Lo sveglia alle sette."])("no se queja: %s", (t) => expect(notes(t)).toBe(""));
  it("«è migliore» por «está mejor» nombra el verbo", () => expect(why("Mia madre è migliore.", "Mia madre sta meglio.", "Mi madre está mejor.").join(" ")).toContain("«sta meglio»"));
});
