import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readPack } from "../test/realPack";
import { tongueOf } from "../ui/kit/RulesContext";
import { diagnose, isCertain, isFormError } from "./diagnose";
import { timeOrder } from "./equivalents";
import { ownNotes } from "./ownNotes";
import { gradeWord, gradeWrite } from "./write";
import { testItems } from "./steps";
import { synonymsOf } from "./synonyms";
import type { ContentPack } from "../content/load";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), verbs: read("verbs.json"), readingWords: read("reading_words.json"), testTargets: read("test_targets.json") } as ContentPack;
const ctx = { verbs: pack.verbs, tongue: tongueOf(pack) };

describe("ronda 6, profesor", () => {
  it.each([
    ["La farmacia è a fianco della banca.", "La farmacia è accanto alla banca.", "La farmacia está al lado del banco."],
    ["La farmacia è di fianco alla banca.", "La farmacia è accanto alla banca.", "La farmacia está al lado del banco."],
    ["Viveva a fianco di suo zio.", "Viveva accanto a suo zio.", "Él vivía al lado de su tío."],
    ["Si è seduta al mio fianco.", "Si è seduta accanto a me.", "Se sentó a mi lado."],
    ["Ero seduta al suo fianco.", "Ero seduta di fianco a lei.", "Yo estaba sentada al lado de ella."],
    ["Si fa la barba tutti i giorni.", "Lui si rade quotidianamente.", "Él se afeita a diario."],
    ["Salve, qual è il Suo nome?", "Salve, come si chiama?", "Hola, ¿cómo se llama usted?"],
    ["Mi sono seduto tra loro.", "Mi sono seduto in mezzo a loro.", "Me senté entre ellos."],
  ])("«%s» vale", (said, stored, es) => expect(gradeWrite(said, [stored], es).result).toBe("ok"));
  it("lo mezclado no vale", () => {
    for (const bad of ["La farmacia è accanto della banca.", "La farmacia è a fianco dalla banca."]) expect(gradeWrite(bad, ["La farmacia è accanto alla banca."], "La farmacia está al lado del banco.").result).toBe("wrong");
  });
  it.each([
    ["Laura no ha dormito.", "Laura non ha dormito.", /^Negación/],
    ["Ha scelto un libro molto largo.", "Ha scelto un libro molto lungo.", /^Falso amigo/],
    ["Mi vado a dormire.", "Vado a dormire.", /«andare» no lleva pronombre/],
    ["Vado a la spiaggia.", "Vado alla spiaggia.", /«a la»: se dice «alla»\. El italiano funde/],
    ["Ti ho mandato un e-mail.", "Ti ho mandato una e-mail.", /un'e-mail/],
  ])("«%s»: dice la causa", (said, right, why) => { const c = diagnose(said, right, ctx); expect(c[0]).toMatch(why); });
  it("en «Ahora tú» también", () => {
    expect(ownNotes("No ho dormito bene.", pack.verbs)[0]).toContain("non ho"); expect(ownNotes("No, ho dormito male.", pack.verbs)).toEqual([]);
    expect(ownNotes("Ieri no ho dormito bene.", pack.verbs)[0]).toContain("non ho");
    expect(ownNotes("Mi vado al lavoro.", pack.verbs)[0]).toContain("no lleva ese pronombre");
  });
});

describe("ronda 6, principiante", () => {
  it.each([
    ["Ciao, come si chiama Lei?", "Salve, come si chiama?", /ciao/],
    ["Hasta domani.", "A domani.", /hasta/],
    ["Me vado a dormire, buonanotte.", "Vado a dormire, buonanotte.", /«me»/],
  ])("«%s»: la app lo reconoce y la IA no puede aprobarlo", (said, right, why) => {
    const c = diagnose(said, right, ctx);
    expect(c.join(" ")).toMatch(why); expect(c.some(isCertain)).toBe(true); expect(c.some(isFormError)).toBe(true);
  });
  it("«Come stano oggi?»: se dice la forma que va, sin afirmar que la escrita sea de otra persona", () => {
    const c = diagnose("Come stano oggi?", "Come state oggi?", ctx);
    expect(c[0]).toMatch(/^Forma del verbo: la de .*«state», no «stano»/); expect(c.some(isCertain)).toBe(true);
  });
  it("de lo que también es italiano no se dice que sea español", () => {
    for (const w of ["tarde", "loro", "calle", "domani", "canta", "Marco", "Luis"]) expect(ctx.tongue(w), w).not.toBe("es");
    for (const w of ["hasta", "gracias", "mañana", "dónde"]) expect(ctx.tongue(w), w).toBe("es");
  });
  it("ninguna alternativa guardada recibe «español», «me sobra» ni una forma mal hecha", () => {
    const bad = pack.sentences.flatMap((s) => [...(s.alt ?? []), ...(s.alt_ia ?? [])].flatMap((a) => diagnose(a, s.it, ctx).filter((c) => /^(?:Palabra del español|Forma del verbo: la de|Pronombre: del español sale «(?:me|te)», pero en italiano aquí no va)/.test(c)).map((c) => `${a} | ${c}`)));
    expect(bad).toEqual([]);
  }, 180_000);
  it("«felicitazioni» vale por «complimenti», suelta, en el repaso y en frase", () => {
    const u = pack.course.units.find((x) => x.id === "u37")!;
    const words = [0, 1, 2, 3].flatMap((n) => testItems(u, pack, n)).filter((i) => i.id === "word_u37_complimenti") as unknown as { accepted_it: string[]; source_es: string }[];
    expect(words.length).toBeGreaterThan(0);
    expect(gradeWrite("Felicitazioni", words[0].accepted_it, words[0].source_es).result).toBe("ok");
    expect(gradeWord("felicitazioni", "complimenti").result).toBe("sinonimo");
    expect(gradeWord("lo sbaglio", "errore", "l'").result).toBe("sinonimo");
    expect(synonymsOf("constructor")).toEqual([]);
  });
});

describe("ronda 7, principiante", () => {
  it.each([
    ["Buoni giorni. Come stai oggi?", "Buongiorno. Come stai oggi?", /^Saludo/],
    ["Buone notti, signora.", "Buonanotte, signora.", /^Saludo/],
    ["Grazie, Anna. Fino a domani.", "Grazie, Anna. A domani.", /^Despedida/],
  ])("«%s»: es un calco y se dice", (said, right, why) => {
    const c = diagnose(said, right, ctx);
    expect(c[0]).toMatch(why); expect(c.some(isFormError)).toBe(true);
  });
  it("«Lavoro fino a domani» no es una despedida", () => expect(diagnose("Lavoro fino a domani.", "Lavoro fino a domenica.", ctx).join(" ")).not.toMatch(/Despedida/));
  it("«Il mio nome è Luis» vale; «Chiamo a Elisa» no se toca", () => {
    expect(gradeWrite("Il mio nome è Luis", ["Io mi chiamo Luis."], "Yo me llamo Luis.").result).toBe("ok");
    expect(gradeWrite("Il mio nome è Elisa", ["Stasera chiamo Elisa."], "Esta noche llamo a Elisa.").result).toBe("wrong");
  });
});

describe("ronda 7, profesor: cuándo pasa va al principio o al final", () => {
  it.each([
    ["Oggi come ti senti?", "Come ti senti oggi?", "¿Cómo te sientes hoy?"],
    ["Buongiorno. Oggi come stai?", "Buongiorno. Come stai oggi?", "Buenos días. ¿Cómo estás hoy?"],
    ["Ogni mattina Carol si alza presto.", "Carol si alza presto ogni mattina.", "Carol se levanta temprano todas las mañanas."],
  ])("«%s»", (said, stored, es) => expect(gradeWrite(said, [stored], es).result).toBe("ok"));
  it.each(["Grazie, Anna. A domani.", "Questo è il pane di ieri.", "Oggi è lunedì.", "Il giorno prima di oggi.", "Lavoro fino a domani.", "Oggi pomeriggio devo andare dal dentista.", "Lui non viene qui ogni giorno."])("«%s» no se mueve", (t) => expect(timeOrder(t)).toBeUndefined());
});
