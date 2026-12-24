import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readPack } from "../test/realPack";
import type { ContentPack } from "../content/load";
import { tongueOf } from "../ui/kit/RulesContext";
import { ownNotes } from "./ownNotes";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), verbs: read("verbs.json"), readings: read("readings.json"), readingWords: read("reading_words.json"), lexemes: read("lexemes.json") } as unknown as ContentPack;
const notes = (t: string) => ownNotes(t, pack.verbs, null, { tongue: tongueOf(pack) }).join(" | ");

/** Lo que «Ahora tú» no veía al estropear a propósito el modelo de cada lección. El otro lado (ninguna frase de la app sale marcada) está en ronda11profesor.test.ts. */
describe("reglas generales de un texto propio", () => {
  it.each([
    ["Vorei una pizza, per favore.", "«Vorrei»"], ["Purtropo non posso venire.", "«Purtroppo»"], ["Non sono d'acordo.", "«accordo»"], ["Dami il libro.", "«Dammi»"], ["Ho ventisei ani.", "«anni»"], ["Poso aprire la finestra?", "«Posso»"],
    ["Vado ala stazione ale otto.", "«alla»"], ["Hoy sono stanca.", "«Oggi»"], ["Mi piace el calcio.", "«il»"], ["Voglio uscire pero non posso.", "«ma»"],
    ["No fumo e no bevo.", "«Non»"], ["In piazza no c'è una farmacia.", "«non»"],
    ["Compro uno libro italiano.", "«un»"], ["Compro questa zaino.", "«questo»"], ["Ho uno zaino nera.", "«nero»"], ["Una birra piccolo, per favore.", "«piccola»"], ["Mia sorella è più alto di me.", "«alta»"],
    ["Mi sveglio alle sette e me lavo.", "«mi»"], ["Quante costano queste scarpe?", "«Quanto»"],
    ["Io parla italiano.", "«parlo»"], ["Tu parlo inglese?", "«parli»"], ["Noi mangiano la pizza.", "«mangiamo»"], ["Io andrà al mare.", "«andrò»"],
    ["Sono sete.", "«Ho»"], ["Sono trent'anni.", "«Ho»"], ["Mia sorella ha alta.", "«è»"],
  ])("%s → %s", (text, good) => expect(notes(text)).toContain(good));
  it("varias palabras españolas van en un solo aviso, sin tapar el error de gramática", () => {
    const out = ownNotes("Io sono fame. Yo quiero una pizza con el queso.", pack.verbs, null, { tongue: tongueOf(pack) });
    expect(out[0]).toContain("hambre");
    expect(out.at(-1)).toBe("Hay palabras en español: «Yo» es «Io»; «quiero» es «voglio»; «el» es «il».");
  });
  it.each(["No, fumo poco.", "No dai!", "Uno parla e l'altro ascolta.", "Vado al lago di Como.", "Il pero è un albero.", "Tra te e me è finita.", "A te e me fa male la testa.", "Io e lui siamo cugini.", "Tu e Ana parlate molto.", "Penso che lui parli bene.", "Lei parli piano, per favore.", "Loro non danno nulla.", "Ho pochi libri e molti amici.", "Vivo in una casa piccola con mio figlio piccolo."])("%s está bien", (text) => expect(notes(text)).toBe(""));
});
