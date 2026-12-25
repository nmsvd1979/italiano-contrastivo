/** Ronda 15 (docs/loop/ronda-15-principiante.md, I1 e I2; ronda-15-disenador.md): lo que el texto propio dejaba pasar. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readPack } from "../test/realPack";
import { tongueOf } from "../ui/kit/RulesContext";
import { clozeHint } from "../ui/items/Cloze";
import type { ContentPack } from "../content/load";
import { diagnose, hNote, isFormError } from "./diagnose";
import { isItalian, nounOf } from "./lexicon";
import { ownNotes } from "./ownNotes";
import { drill, type VerbsDoc } from "./verbs";
import { gradeWrite, writeHint } from "./write";

const verbs = JSON.parse(readFileSync("public/content/verbs.json", "utf8")) as VerbsDoc;
const tongue = tongueOf({ ...readPack(), verbs } as unknown as ContentPack);
const notes = (text: string) => ownNotes(text, verbs, undefined, { tongue }).join(" | ");

describe("«la» con una cosa masculina que también es verbo", () => {
  it.each([
    ["Ho rotto la schermo del telefono.", "se dice «lo schermo»"], ["La schermo del telefono è rotta.", "se dice «Lo schermo»"], ["Mi piace la gioco.", "se dice «il gioco»"], ["Ho perso la telefono.", "se dice «il telefono»"],
    ["Ho comprato la libro.", "se dice «il libro»"], ["La lavoro è difficile.", "se dice «Il lavoro»"], ["Uso la internet.", "va sin artículo"],
  ])("%s", (text, good) => expect(notes(text)).toContain(good));
  it("primero el artículo y después el adjetivo", () => expect(notes("La schermo è nuova.")).toMatch(/«Lo schermo».*«nuovo»/));
  it.each(["Quando la vedo la saluto.", "Se lo trovo la bacio.", "La controllo domani.", "La regalo a Maria.", "Quale auto è la meno piena?", "La mia stanza è la numero cinque.", "Chiamo Anna e la aiuto.", "La disegno io."])("calla con «%s»", (text) => expect(notes(text)).toBe(""));
});

describe("erratas que el diccionario de origen trae como palabras", () => {
  it("no existen", () => { for (const w of ["messagio", "villagio", "programa", "comissione", "cafè", "giubotto", "soddisfato"]) expect(isItalian(w), w).toBe(false); });
  it("y las buenas siguen", () => { for (const w of ["messaggio", "villaggio", "programma", "commissione", "caffè", "perché", "giubbotto", "soddisfatto", "obbiezione"]) expect(isItalian(w), w).toBe(true); });
  it.each([["Ti mando un messagio domani.", "messaggio"], ["Ho roto il piato.", "rotto"], ["Prendo un caffe.", "caffè"], ["Domani ti diro tutto.", "dirò"], ["Il mio capotto è nuovo.", "cappotto"]])("%s", (text, good) => expect(notes(text)).toContain(`«${good}»`));
});

describe("la explicación nombra la causa", () => {
  const why = (said: string, right: string, es: string) => diagnose(said, right, { verbs, es } as Parameters<typeof diagnose>[2]).join(" ");
  it("la orden de usted por la de tú", () => {
    expect(why("Lasci un messaggio.", "Lascia un messaggio.", "Deja un mensaje.")).toContain("también la orden a usted (Lei)");
    expect(why("Spenga la radio.", "Spegni la radio.", "Apaga la radio.")).toContain("es la orden para usted (Lei)");
  });
  it("la pista del hueco dice que falta una doble, no cuántas letras son", () => { expect(clozeHint("messaggio", "messagio")).toContain("consonante es doble"); expect(clozeHint("casa", "cassa")).toContain("Sobra una letra"); expect(clozeHint("tastiera", "teclado")).toContain("8 letras"); });
});

it("«Conjuga» no pide «siamo morti»", () => {
  const morire = verbs.verbs.filter((v) => v.inf === "morire");
  for (let seed = 0; seed < 12; seed++) for (const p of drill(morire, "passato", 6, seed, verbs.verbs)) expect([2, 5]).toContain(p.person);
});

/** Hallazgos del profesor (docs/loop/ronda-15-profesor.md). */
describe("«Ahora tú» ve los errores de la lección", () => {
  it.each([
    ["Quello che mi piace di più è la gente chi abita qui.", "«che»"], ["Kobe è la città chi preferisco.", "«che»"], ["Marco conosce la ragazza chi canta.", "«che»"], ["Conosco il ragazzo con chi parli.", "«con cui»"],
    ["Mia madre era preoccupato.", "«preoccupata»"], ["Quando ero piccola mia madre era preoccupato per me.", "«preoccupata»"], ["Sono in ritraso per la lezione.", "«ritardo»"], ["Domani noi vamo al cinema.", "«andiamo»"],
    ["Poi lei face una festa.", "«fa»"], ["Vado in il cinema.", "«al»"], ["Vado a Parighi domani.", "«Parigi»"], ["Il gatto è nel ghiardino.", "«giardino»"], ["Mi piace lo zuccero.", "«zucchero»"], ["Bevo la latte.", "«la latte»: se dice «il latte»"],
  ])("%s", (text, good) => expect(notes(text)).toContain(good));
  it.each(["Vince il premio chi arriva primo.", "Paga il conto chi perde.", "Ho chiesto al professore chi aveva vinto.", "Racconta a mia madre chi hai visto.", "Racconta la storia a chi ascolta.", "Condivido la casa con chi amo.", "Ha ragione chi dice di no.",
    "Il problema è che non ho tempo.", "Con mia madre era simpatico.", "Mia sorella è medico.", "La mia prof è molto simpatica.", "La mia dentista è brava.", "Vado al cinema."])("calla con «%s»", (text) => expect(notes(text)).toBe(""));
});
it("«la prof» está bien, y vale por «la professoressa»", () => {
  expect(nounOf("prof")).toBeUndefined();
  expect(gradeWrite("la prof", ["la professoressa"], "la profesora").result).toBe("ok");
  expect(gradeWrite("il prof", ["la professoressa"], "la profesora").result).toBe("wrong");
});
describe("«Parighi» y «fachile»", () => {
  it.each([["Vado a Parighi domani.", "Vado a Parigi domani.", "sin «h»: «gi» suena suave"], ["È fachile.", "È facile.", "sin «h»: «ci» suena como «chi» en español"], ["Mangio gli spagetti.", "Mangio gli spaghetti.", "con «h»: «ghe» suena «gue»"]])("%s", (said, right, text) => {
    const [first] = diagnose(said, right, { verbs } as Parameters<typeof diagnose>[2]);
    expect(first).toContain(text); expect(isFormError(first)).toBe(true);
  });
  it("no toca dos palabras que existen", () => expect(hNote("cuoci", "cuochi")).toBeUndefined());
});
it("«vamo» y «face» no son italiano; «dammi», «vacci» y «dille» sí", () => {
  for (const w of ["vamo", "face", "dami", "vaci", "dile"]) expect(isItalian(w), w).toBe(false);
  for (const w of ["dammi", "vacci", "dille", "fallo", "stammi", "dammelo", "vattene", "digli", "daglielo"]) expect(isItalian(w), w).toBe(true);
});
it("la pista de una sola palabra no es la respuesta", () => {
  const hint = (best: string, said: string) => writeHint(gradeWrite(said, [best], ""), said);
  expect(hint("arrabbiato", "felice")).toBe("Pista: «a_________».");
  expect(hint("l'avvocato", "il dottore")).not.toContain("avvocato");
});
it("lo que pide la prueba de c y g y no se ha visto lleva ayuda", () => {
  const words = JSON.parse(readFileSync("public/content/new_words.json", "utf8")) as Record<string, [string, string][]>, has = (id: string) => (words[id] ?? []).map(([w]) => w);
  expect(has("s_2023105")).toEqual(expect.arrayContaining(["so", "avete"]));
  expect(has("s_379726")).toContain("cioccolata"); expect(has("s_2860164")).toContain("quella"); expect(has("s_2749378")).toContain("bicchiere");
});
