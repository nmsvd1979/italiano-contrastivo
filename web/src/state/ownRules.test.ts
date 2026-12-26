import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readPack } from "../test/realPack";
import type { ContentPack } from "../content/load";
import { tongueOf } from "../ui/kit/RulesContext";
import { ownNotes } from "./ownNotes";
import { ruleItems, testItems } from "./steps";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), verbs: read("verbs.json"), readings: read("readings.json"), readingWords: read("reading_words.json"), lexemes: read("lexemes.json") } as unknown as ContentPack;
const notes = (t: string) => ownNotes(t, pack.verbs, null, { tongue: tongueOf(pack) }).join(" | ");

/** Lo que «Ahora tú» no veía al estropear a propósito el modelo de cada lección. El otro lado (ninguna frase de la app sale marcada) está en ronda11profesor.test.ts. */
describe("reglas generales de un texto propio", () => {
  it.each([
    ["Vorei una pizza, per favore.", "«Vorrei»"], ["Purtropo non posso venire.", "«Purtroppo»"], ["Non sono d'acordo.", "«accordo»"], ["Dami il libro.", "«Dammi»"], ["Ho ventisei ani.", "«anni»"], ["Poso aprire la finestra?", "«Posso»"],
    ["Mangio due uove con burro e bevo un caffè.", "«uova»"], ["Faccio colazione con due uovi e un caffè.", "«uova»"], ["Mangio un poco de pane.", "«un po' di»"], ["Bevo leche.", "«leche» es español"], ["Io faccio colazione alle otto: mangio pan con mantequilla.", "«pane»"], ["Mangio pane con mantequilla.", "«mantequilla» es español"], ["Vivo con i miei amichi.", "«amici»"],
    ["Vado ala stazione ale otto.", "«alla»"], ["Hoy sono stanca.", "«Oggi»"], ["Mi piace el calcio.", "«il»"], ["Voglio uscire pero non posso.", "«ma»"],
    ["No fumo e no bevo.", "«Non»"], ["In piazza no c'è una farmacia.", "«non»"],
    ["Compro uno libro italiano.", "«un libro»"], ["Compro questa zaino.", "«questo»"], ["Ho uno zaino nera.", "«nero»"], ["Una birra piccolo, per favore.", "«piccola»"], ["Mia sorella è più alto di me.", "«alta»"],
    ["Mi sveglio alle sette e me lavo.", "«mi»"], ["Quante costano queste scarpe?", "«Quanto»"],
    ["Io parla italiano.", "«parlo»"], ["Tu parlo inglese?", "«parli»"], ["Noi mangiano la pizza.", "«mangiamo»"], ["Io andrà al mare.", "«andrò»"],
    ["Sono sete.", "«Ho»"], ["Sono trent'anni.", "«Ho»"], ["Mia sorella ha alta.", "«è»"],
  ])("%s → %s", (text, good) => expect(notes(text)).toContain(good));
  it("varias palabras españolas van en un solo aviso, sin tapar el error de gramática", () => {
    const out = ownNotes("Io sono fame. Yo quiero una pizza con el queso.", pack.verbs, null, { tongue: tongueOf(pack) });
    expect(out[0]).toContain("hambre");
    expect(out.at(-1)).toBe("Hay palabras en español: «Yo» es «Io»; «quiero» es «voglio»; «el» es «il»; «queso» es «formaggio».");
  });
  it.each(["No, fumo poco.", "Mi piace il pan di Spagna.", "Vuoi un poco di acqua?", "Se non è zuppa è pan bagnato.", "Gli ho reso pan per focaccia.", "Lungi dall'essere contenta, è arrabbiata.", "Sono lungi da casa.", "No dai!", "Uno parla e l'altro ascolta.", "Vado al lago di Como.", "Il pero è un albero.", "Tra te e me è finita.", "A te e me fa male la testa.", "Io e lui siamo cugini.", "Tu e Ana parlate molto.", "Penso che lui parli bene.", "Lei parli piano, per favore.", "Loro non danno nulla.", "Ho pochi libri e molti amici.", "Vivo in una casa piccola con mio figlio piccolo."])("%s está bien", (text) => expect(notes(text)).toBe(""));
});

/** La comida se aprobaba sin escribir nunca «burro» ni «torta», que son las dos palabras de su regla (docs/loop/ronda-12-principiante.md, I1). */
describe("las palabras de la regla se practican", () => {
  const cards = read("lesson_cards.json"), units = pack.course.units.map((u) => ({ ...u, card: cards[u.id] })), unit = (id: string) => units.find((u) => u.id === id)!;
  const asked = (items: { id?: string }[]) => items.map((i) => (i as { accepted_it?: string[] }).accepted_it?.[0] ?? "");
  it.each([0, 1, 2])("«burro» y «torta» están en la prueba, intento %i", (k) => { const all = asked(testItems(unit("u22"), pack, k)).join(" | "); expect(all).toMatch(/\bburro\b/i); expect(all).toMatch(/\btorta\b/i); });   // sueltas o dentro de una frase
  it("y abren la lista de «Prueba la regla», seguidas de una palabra por fila", () => expect(asked(ruleItems(unit("u22"))).slice(0, 3)).toEqual(["il burro", "la torta", "il latte"]));
  it("al pedir «la tasca» no se avisa que no es «tasca»", () => {
    const item = ruleItems(unit("u92")).find((i) => asked([i])[0] === "la tasca") as { source_es?: string };
    expect(item.source_es).toBe("el bolsillo");
  });
  it("lo que solo se reconoce no se pide escribir", () => { for (const u of units.filter((x) => x.productive === false)) expect(ruleItems(u)).toEqual([]); });
});
