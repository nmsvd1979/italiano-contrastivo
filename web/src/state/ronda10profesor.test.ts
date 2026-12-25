/** Ronda 10 del loop, hallazgos del profesor (docs/loop/ronda-10-profesor.md). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readPack } from "../test/realPack";
import { minWordsFor } from "../ui/DiloStep";
import { glossesOf, tongueOf } from "../ui/kit/RulesContext";
import { diagnose, isCertain } from "./diagnose";
import { ownNotes } from "./ownNotes";
import { ownTextProblem } from "./ownText";
import { acceptedForms, gradeWrite } from "./write";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), verbs: read("verbs.json"), readings: read("readings.json"), readingWords: read("reading_words.json"), lexemes: read("lexemes.json") } as Parameters<typeof tongueOf>[0];
const glosses = glossesOf(pack), tables = { verbs: pack.verbs, tongue: tongueOf(pack), gloss: (w: string) => glosses.get(w) };
const of = (es: string) => { const s = pack.sentences.find((x) => x.es === es)!; return acceptedForms([s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])], es); };
const why = (es: string, said: string) => { const accepted = of(es); return diagnose(said, gradeWrite(said, accepted, es).best, { ...tables, es, accepted }); };

describe("lo correcto se acepta", () => {
  it.each([["Salgo a las cuatro.", "Esco alle quattro."], ["Salgo a las diez.", "Esco alle dieci."], ["¿Vas a pie?", "Ci vai a piedi?"], ["Falta un cuarto para las dos.", "Sono le due meno un quarto."], ["Tengo unos planes.", "Ho alcuni piani."]])("%s ← %s", (es, said) => expect(gradeWrite(said, of(es), es).result).toBe("ok"));
  it("el «ci» de lugar no se llama error; «mi vado» sí", () => {
    expect(why("¿Vas a pie?", "Ci vai a piedi oggi?").join(" ")).not.toMatch(/no lleva pronombre/);
    expect(diagnose("Mi vado a dormire.", "Vado a dormire.", tables)[0]).toMatch(/no lleva pronombre/);
  });
});
describe("el error se explica por su causa", () => {
  it.each([
    ["Ella lee después del almuerzo.", "Lei legge dopo del pranzo.", "«dopo il pranzo»"], ["El café llega después de la comida.", "Il caffè arriva dopo del pasto.", "«dopo il pasto»"],
    ["Amo a los niños.", "Amo ai bambini.", "Sobra la «a»"], ["Amo a los gatos.", "Amo ai gatti.", "Sobra la «a»"],
    ["Mira las notas de la página diez.", "Guarda i voti a pagina dieci.", "Falso amigo: «voti»"], ["¿Conoces a los padres de la novia? (en la boda)", "Conosci i padri della sposa?", "Falso amigo: «padri»"],
  ])("%s ← %s", (es, said, text) => { const c = why(es, said); expect(c[0]).toContain(text); expect(isCertain(c[0])).toBe(true); });
  it("si la palabra es otra, no se corrige el artículo que llevaba", () => expect(why("Mira las notas de la página diez.", "Guarda i voti a pagina dieci.").join(" ")).not.toMatch(/con «note» va/));
});
describe("«Ahora tú»", () => {
  it.each([
    ["Sono venuti i miei padri e mia sorella.", "genitori"], ["Ho tre gattos e due lampadas.", "gattos"], ["Ho un tavolo e due libro.", "plural"], ["Ho due libro e tre penne.", "plural"], ["Abito nel terzo piano.", "al terzo piano"], ["Vado al lavoro con treno.", "in treno"], ["Vado a scuola a pie.", "a piedi"], ["La mio penna è rossa.", "La mia"],
  ])("%s", (text, note) => expect(ownNotes(text, pack.verbs).join(" ")).toContain(note));
  it("no marca ninguna frase ni lectura de la app", () => {
    const texts = [...pack.sentences.map((s) => s.it), ...pack.readings!.flatMap((r) => r.sentences.map((s) => s.it)), "Alle due mangio.", "Vado al lavoro con il treno.", "Ho due città preferite."];
    expect(texts.flatMap((t) => { const n = ownNotes(t, pack.verbs); return n.length ? [`${t} → ${n.join(" ")}`] : []; })).toEqual([]);
  }, 180_000);   // recorre todas las frases de la app: con el computador ocupado, 20 s no alcanzan
  it("si la consigna pide dos palabras, dos bastan", () => { expect(minWordsFor("Escribe dos palabras: una que suene «sh» y otra que suene «sk».")).toBe(2); expect(minWordsFor("Di dónde vives.")).toBe(4); expect(ownTextProblem("pesce, pesche", pack)).toBeNull(); });
});
