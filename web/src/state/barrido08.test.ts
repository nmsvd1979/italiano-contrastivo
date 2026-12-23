/**
 * Barrido de la ronda 8: la explicación de un error no enseña nada falso. Casos representativos de los 493 que marcaron los revisores.
 * Regla: solo se nombra una causa que se sabe; si no, se muestra la diferencia.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readPack } from "../test/realPack";
import { glossesOf, tongueOf } from "../ui/kit/RulesContext";
import type { ContentPack } from "../content/load";
import { diagnose, isCertain } from "./diagnose";
import { acceptedForms, gradeWrite } from "./write";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), verbs: read("verbs.json"), readingWords: read("reading_words.json"), testTargets: read("test_targets.json"), lexemes: read("lexemes.json") } as ContentPack;
const g = glossesOf(pack), tables = { verbs: pack.verbs, tongue: tongueOf(pack), gloss: (w: string) => g.get(w) };
const why = (said: string, ...stored: string[]) => diagnose(said, gradeWrite(said, stored).best, { ...tables, accepted: acceptedForms(stored) });
const text = (said: string, ...stored: string[]) => why(said, ...stored).join(" · ").replace(/\u2060/g, "");

describe("nombra la causa que se sabe", () => {
  it.each<[string, string[], RegExp]>([
    ["Io so lo che faccio.", ["Io so quello che faccio."], /«lo che»: se dice «quello che»/],
    ["Crede a tutto lo che dico.", ["Crede a tutto ciò che dico."], /«lo che»/],
    ["Vado a la scuola.", ["Vado a scuola."], /«a» va sin artículo: «a scuola»/],
    ["Voglio andare a la luna.", ["Voglio andare sulla luna."], /aquí va «sulla»/],
    ["Lui ha accesso a la ambasciata.", ["Lui ha accesso all'ambasciata."], /«all'ambasciata»/],
    ["Prendo il té.", ["Prendo il tè."], /^El acento va hacia el otro lado: «tè», no «té»/],
    ["la pátria", ["la patria"], /^Sobra el acento/],
    ["È molta lenta.", ["È molto lenta."], /«molto» no cambia delante de un adjetivo/],
    ["Ho molto fame.", ["Ho molta fame."], /delante de un sustantivo «molta» cambia/],
    ["Si vuoi, vieni.", ["Se vuoi, vieni."], /^Condición: .*es «se»/],
    ["Non è un buon idea.", ["Non è una buona idea."], /con «buona» va «una»/],
    ["Ho bisogno di un aspirina.", ["Ho bisogno di un'aspirina."], /femenino y empieza por vocal: va «un'»/],
    ["la computer", ["il computer", "computer"], /delante de «computer» va «il», no «la»/],
    ["Quando arrivi lui, cominciamo.", ["Quando arriva lui, cominciamo."], /^Modo verbal: .*«quando»/],
    ["Camminino sul marciapiede.", ["Camminate sul marciapiede."], /^Modo verbal: .*«voi»: «camminate»/],
    ["Compro gli uovi.", ["Compro le uova."], /^Plural irregular: «uovo» hace «uova»/],
    ["Tom os insegna l'italiano.", ["Tom vi insegna l'italiano."], /sale «os», pero aquí en italiano es «vi»/],
    ["Anderò a casa.", ["Andrò a casa."], /raíz propia, «andr-»/],
    ["Sono parlando.", ["Io sto parlando."], /se usa «stare» \+ gerundio/],
    ["Beve jugo.", ["Beve del succo."], /«jugo» no es italiano. Aquí va «succo»/],
    ["La Tierra è la nostra casa.", ["La Terra è la nostra casa."], /Aquí va «Terra»/],
    ["Il banco è chiuso.", ["La banca è chiusa."], /^Falso amigo: «banco»/],
  ])("«%s»", (said, stored, re) => { expect(text(said, ...stored)).toMatch(re); expect(why(said, ...stored).some(isCertain)).toBe(true); });
});

describe("no afirma lo que no sabe", () => {
  it.each<[string, string[], RegExp]>([
    ["Parlo italiano molto male.", ["Io parlo molto male l'italiano."], /Falta «io»|Falta el artículo/],
    ["Posso mostrarti i documenti.", ["Posso mostrarvi i documenti."], /Ortografía/],
    ["Ha bevito molto.", ["Ha bevuto molto."], /los verbos en «-ere» no lo forman/],
    ["Sei venito in treno?", ["Sei venuto in treno?"], /-ere/],
    ["Non volono andare.", ["Non vogliono andare."], /no existe/],
    ["Portami con lei.", ["Mi porti con lei."], /Falta «mi»/],
    ["Parlo dieci lingue.", ["Parla dieci lingue."], /al final del verbo/],
    ["Perché me fai soffrire?", ["Perché mi fai soffrire?"], /no va/],
    ["Il palazzo crollava all'improvviso.", ["Il palazzo è crollato all'improvviso."], /Ortografía/],
    ["Apri la porta e lasci entrare il cane.", ["Apri la porta e lascia entrare il cane."], /él o ella/],
    ["Ho tarea.", ["Ho dei compiti da fare."], /va «fare»/],
    ["Giocare è divertido.", ["Giocare è divertente."], /Participio/],
    ["Questa cosa è impossibile da capire.", ["Non si può comprendere."], /oírla/],
  ])("«%s»", (said, stored, re) => expect(text(said, ...stored)).not.toMatch(re));
  it("no culpa a una palabra ni a un orden que otra respuesta aceptada trae", () => expect(text("Voglio un teléfono nuovo.", "Voglio un nuovo telefono.", "Voglio un telefono nuovo.")).toBe("Sobra el acento: se escribe «telefono», sin tilde."));
  it("compara con la aceptada más parecida", () => expect(text("Beve suco.", "Beve del succo.", "Beve succo.")).toMatch(/^Consonante doble: se escribe «succo»/));
});

describe("«Hablaba» puede ser yo o él, pero el sujeto escrito manda", () => {
  const both = ["Parlavo con lui.", "Parlava con lui."];
  it.each(["Parlavo con lui.", "Parlava con lui.", "Io parlavo con lui."])("vale: %s", (said) => expect(gradeWrite(said, both, "Hablaba con él.").result).toBe("ok"));
  it("«Io parlava» no vale y se compara con «Parlavo»", () => expect(gradeWrite("Io parlava con lui.", both, "Hablaba con él.")).toEqual({ result: "wrong", best: "Parlavo con lui." }));
  it("tampoco en medio: «quando io era»", () => { expect(gradeWrite("Quando io era qui, nuotava.", ["Quando era qui, nuotava."], "Cuando ella estaba aquí, nadaba.").result).toBe("wrong"); expect(gradeWrite("Quando io ero qui, nuotavo.", ["Quando ero qui, nuotavo."], "Cuando yo estaba aquí, nadaba.").result).toBe("ok"); });
});

it("el artículo de otra palabra no se impone a la tuya: «gli impiegati» no debe ser «i impiegati»", () => { expect(text("gli impiegati", "i dipendenti")).not.toMatch(/delante de «impiegati» va «i»/); expect(text("gli gatti", "i gatti")).toMatch(/va «i», no «gli»/); });
