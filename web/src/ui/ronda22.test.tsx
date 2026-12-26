/** Ronda 22 (docs/loop/ronda-22*.md). */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { setAiOff } from "../state/ai";
import { diagnose } from "../state/diagnose";
import { equivalents } from "../state/equivalents";
import { ownNotes } from "../state/ownNotes";
import type { VerbsDoc } from "../state/verbs";
import { testItems } from "../state/steps";
import { readPack } from "../test/realPack";
import { Choice, type ChoiceItem } from "./items/Choice";
import { italianOf, tongueOf } from "./kit/RulesContext";
import { RulesProvider } from "./kit/RulesContext";
import { RunProvider } from "./kit/RunContext";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), verbs: read("verbs.json") as VerbsDoc, readingWords: read("reading_words.json"), readings: read("readings.json") } as unknown as ContentPack & { verbs: VerbsDoc };
beforeEach(() => { localStorage.clear(); setAiOff(true); });
afterEach(cleanup);

describe("diseñador, menor 6: escribir acepta lo mismo que completar", () => {
  it("«li hai incontrati?» por «¿los encontraste?», sin nombre de cosa", () => {
    expect(equivalents("Li hai trovati?", "¿Los encontraste?")).toContain("Li hai incontrati?");
    expect(equivalents("Ho trovato le chiavi.", "Encontré las llaves.").join()).not.toContain("incontrat");
  });
});

describe("profesor, I1 e I2: falta «ne»", () => {
  const why = (said: string, right: string, es: string) => diagnose(said, right, { verbs: pack.verbs, es, tongue: tongueOf(pack) }).join(" ");
  it.each([
    ["Quanti libri hai? Ho tantissimi.", "Quanti libri hai? Ne ho tantissimi.", "¿Cuántos libros tienes? Tengo muchísimos."],
    ["Hai delle domande? No, non ho nessuna.", "Hai delle domande? No, non ne ho nessuna.", "¿Tienes preguntas? No, no tengo ninguna."],
    ["Quanti film vedi? Vedo uno a settimana.", "Quanti film vedi? Ne vedo uno a settimana.", "¿Cuántas películas ves? Veo una a la semana."],
    ["Quanti caffè bevi? Bevo due al giorno.", "Quanti caffè bevi? Ne bevo due al giorno.", "¿Cuántos cafés tomas? Tomo dos al día."],
    ["Hai della frutta? Sì, ho tanta.", "Hai della frutta? Sì, ne ho tanta.", "¿Tienes fruta? Sí, tengo mucha."],
  ])("«%s»", (said, right, es) => { expect(why(said, right, es)).toContain("Falta «ne»"); expect(why(said, right, es)).not.toContain("La app no sabe"); });
  it("en pasado dice las dos cosas: «ne» y el participio", () => {
    const w = why("Quante mele hai comprato? Ho comprato tre.", "Quante mele hai comprato? Ne ho comprate tre.", "¿Cuántas manzanas compraste? Compré tres.");
    expect(w).toContain("Falta «ne»"); expect(w).toContain("ne ho comprate"); expect(w).not.toContain("Terminación");
  });
  it("todas las opciones falsas de la lección de «ne» se explican, y ninguna se titula «Tu versión es distinta»", () => {
    const all = Object.values(pack.itemsByCode).flat().filter((i) => i.type === "choice_l1_distractor" && i.target_error_codes?.[0] === "ERR_CLITIC_NE") as ChoiceItem[];
    expect(all.length).toBeGreaterThan(40);
    const good = new Map(pack.sentences.map((s) => [s.id, s]));
    for (const i of all) for (const o of i.options) if (!o.correct && !/ ne /i.test(o.text)) { const s = good.get((i as { sentence_id?: string }).sentence_id!)!; const w = why(o.text, s.it, s.es); expect(w, o.text).toMatch(/«ne»|Palabra del español/); expect(w, o.text).not.toMatch(/La app no sabe/); }
    const item = all.find((i) => i.options.some((o) => o.text.endsWith("Ho tantissimi."))) ?? all[0], wrong = item.options.find((o) => !o.correct)!;
    render(<RulesProvider capsules={pack.capsules} units={pack.course!.units} verbs={pack.verbs} tongue={tongueOf(pack)}><RunProvider value={{}}><Choice item={item} onAnswer={() => undefined} /></RunProvider></RulesProvider>);
    fireEvent.click(screen.getByRole("button", { name: wrong.text }));
    expect(document.body.textContent).toContain("No es así"); expect(document.body.textContent).not.toContain("Tu versión es distinta");
  });
});

describe("profesor, I5: adjetivos en plural en «Ahora tú»", () => {
  it.each([["Le foglie sono verdes.", "verdi"], ["Le montagne sono grandes.", "grandi"], ["I libri sono interesantes.", "interessanti"], ["Le persone importantes.", "importanti"], ["Gli alberi sono fuertes.", "forti"]])("«%s» → «%s»", (text, good) => {
    expect(ownNotes(text, pack.verbs, null, { tongue: tongueOf(pack), italian: italianOf(pack) }).join()).toContain(good);
  });
  it("en singular sigue igual", () => { expect(ownNotes("La foglia è interesante.", pack.verbs, null, { tongue: tongueOf(pack), italian: italianOf(pack) }).join()).toContain("interessante"); });
});

describe("barrido de pruebas: el orden al que lleva el español también vale", () => {
  it("«finalmente» al principio y «tutti i sabati»", () => {
    expect(equivalents("Ho finalmente trovato un lavoro.", "Finalmente encontré un trabajo.")).toContain("Finalmente ho trovato un lavoro.");
    expect(equivalents("Le vedo ogni sabato.", "Las veo todos los sábados.")).toContain("Le vedo tutti i sabati.");
    expect(equivalents("Il gatto è molto meglio!", "¡El gato es mucho mejor!")).toContain("Il gatto è molto migliore!");   // ronda 17: su frase salió de la lección en la 22
  });
});

describe("profesor, I3 e I4: la prueba no se aprueba usando siempre la misma forma", () => {
  const it_ = new Map(pack.sentences.map((s) => [s.id, s.it]));
  const AVERE = /(?<!\p{L})(?:ho|hai|ha|abbiamo|avete|hanno)(?!\p{L})/iu, ESSERE = /(?<!\p{L})(?:sono|sei|è|siamo|siete)(?!\p{L})/iu, IMPF = /(?<!\p{L})(?:ero|eri|era|eravamo|eravate|erano|\p{L}+(?:avo|evo|ivo|ava|eva|iva|avamo|evamo|ivamo|avano|evano|ivano))(?!\p{L})/iu;
  const share = (unit: string, attempt: number, re: RegExp) => { const list = testItems(pack.course!.units.find((u) => u.id === unit)!, pack, attempt).map((i) => it_.get((i as { sentence_id?: string }).sentence_id!)!); return list.filter((s) => re.test(s)).length / list.length; };
  it.each([0, 1, 2, 3])("intento %i", (n) => {
    for (const [unit, a, b] of [["u76", AVERE, ESSERE], ["u83", new RegExp(`${AVERE.source}|${ESSERE.source}`, "iu"), IMPF]] as const) { expect(share(unit, n, a), unit).toBeGreaterThanOrEqual(0.25); expect(share(unit, n, b), unit).toBeGreaterThanOrEqual(0.25); }
  });
  it("la lección de «ne» pide escribir", () => { expect(pack.course!.units.find((u) => u.id === "u88")!.productive).toBe(true); });
});

describe("lección de «ne», «Ahora tú»: su error se ve también en el texto propio", () => {
  const notes = (s: string) => ownNotes(s, pack.verbs, null, { tongue: tongueOf(pack), italian: italianOf(pack) }).join(" ");
  it.each(["Quanti fratelli hai? Ho tre.", "Hai fratelli? Sì, ho due.", "Bevo due al giorno.", "Di caffè bevo tre al giorno.", "Ho molti."])("avisa en «%s»", (s) => { expect(notes(s)).toContain("«ne»"); });
  it.each(["Ne ho tre.", "Ho due fratelli.", "Bevo due caffè al giorno.", "Ne bevo due al giorno.", "Bevo molto.", "Lavoro otto ore al giorno.", "Quanti ne hai? Due.", "Non ho nessuno."])("no avisa en «%s»", (s) => { expect(notes(s)).not.toContain("«ne»"); });
});
