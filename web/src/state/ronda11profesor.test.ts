/** Ronda 11 del loop, hallazgos del profesor (docs/loop/ronda-11-profesor.md): el error que la lección enseña a evitar no suma, y «Ahora tú» lo ve. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { LessonCard } from "../content/load";
import { readPack } from "../test/realPack";
import { glossesOf, tongueOf } from "../ui/kit/RulesContext";
import { diagnose, isCertain } from "./diagnose";
import { extraSlips, ownNotes } from "./ownNotes";
import { acceptedForms, gradeWrite, missesRow } from "./write";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), verbs: read("verbs.json"), readings: read("readings.json"), readingWords: read("reading_words.json"), lexemes: read("lexemes.json") } as Parameters<typeof tongueOf>[0];
const glosses = glossesOf(pack), tables = { verbs: pack.verbs, tongue: tongueOf(pack), gloss: (w: string) => glosses.get(w) }, cards = read("lesson_cards.json") as Record<string, LessonCard>;
const of = (es: string) => { const s = pack.sentences.find((x) => x.es === es)!; return acceptedForms([s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])], es); };
const why = (es: string, said: string) => { const accepted = of(es); return diagnose(said, gradeWrite(said, accepted, es).best, { ...tables, es, accepted }); };
const own = (u: string, text: string) => ownNotes(text, pack.verbs, cards[u].trap, { codes: pack.course.units.find((x) => x.id === u)!.codes, rows: cards[u].rows, tongue: tables.tongue }).join(" ");

describe("todo lo que la tabla enseña y va en la frase tiene que estar", () => {
  it.each([["u40", "Mai si arrendono.", "Non si arrendono mai."], ["u40", "Mai non si arrendono.", "Non si arrendono mai."], ["u40", "Non mai si arrendono.", "Non si arrendono mai."], ["u04", "Non ho hambre.", "Non ho fame."], ["u04", "Hai sed, vuoi acqua?", "Hai sete, vuoi acqua?"], ["u04", "Ha diciassette.", "Ha diciassette anni."]])("%s: «%s» no la demuestra", (u, said, right) =>
    expect(missesRow(said, right, cards[u].rows) || !!why(pack.sentences.find((s) => s.it === right || s.alt?.includes(right) || s.alt_ia?.includes(right))!.es!, said).length).toBe(true));
  it("lo que falla fuera de la tabla no cuenta", () => {
    expect(missesRow("Mio marito legge sempre nel letto.", "Mio marito legge sempre a letto.", cards.u40.rows)).toBe(false);
    expect(missesRow("Loro non si arrendono mai.", "Non si arrendono mai.", cards.u40.rows)).toBe(false);
    expect(missesRow("Ho visto Andrea in supermercato.", "Ho visto Andrea al supermercato.", cards.u10.rows)).toBe(false);
  });
  it("ninguna respuesta guardada falla con su propia tabla", () => {
    const bad: string[] = [];
    for (const u of pack.course.units) for (const id of [...u.parts.prueba, ...(u.parts.reserva ?? [])]) { const s = pack.sentences.find((x) => x.id === id); if (s && missesRow(s.it, s.it, cards[u.id]?.rows)) bad.push(`${u.id} ${s.it}`); }
    expect(bad).toEqual([]);
  });
});
describe("el error se nombra por su causa", () => {
  it.each([
    ["Ellos nunca se rinden.", "Mai si arrendono.", "«non … mai»"], ["Ellos nunca se rinden.", "Non mai si arrendono.", "«non … mai»"], ["Ellos nunca se rinden.", "Nunca si arrendono.", "español"],
    ["Nos gustan los frijoles.", "Noi piacciono i fagioli.", "«ci piacciono»"], ["Me gusta el rock.", "Io piace il rock.", "«mi piace»"], ["No le gusta el café.", "Non lui piace il caffè.", "«gli piace»"], ["Me gustan los hombres.", "Mi piacciono agli uomini.", "Sobra la «a»"],
    ["Ha habido un accidente.", "Ha avuto un incidente.", "«c'è stato»"], ["Hubo cinco incendios la noche pasada.", "Ha avuto cinque incendi la scorsa notte.", "«ci sono stati»"], ["Antiguamente había un puente aquí.", "Una volta aveva un ponte qui.", "«c'era»"], ["Ha habido un accidente.", "C'era un incidente.", "«había»"],
    ["Mi marido lee siempre en la cama.", "Mio marito sempre legge a letto.", "detrás del verbo"], ["¿Ella sabe esquiar?", "Lei sape sciare?", "«sa»"], ["Yo salgo dentro de diez minutos.", "Uscio tra dieci minuti.", "«esco»"], ["No tengo sueño.", "Non ho sogno.", "Falso amigo"], ["Tienes sed, ¿quieres agua?", "Hai sede, vuoi acqua?", "Falso amigo"],
    // Del barrido automático: 6162 respuestas estropeadas a propósito, con el error en la palabra que la lección enseña.
    ["Ustedes son fuertes.", "Voi avete forti.", "«siete»"], ["Tiene poco dinero.", "Lui è pochi soldi.", "«ha»"], ["¡El barco está a punto de hundirse!", "La nave è per affondare!", "«sta per»"], ["Bueno, estoy de acuerdo.", "OK, sono d'acordo.", "d'accordo"],
  ])("%s ← %s", (es, said, text) => { const c = why(es, said); expect(c.join(" ")).toContain(text); expect(isCertain(c[0])).toBe(true); });
  it("lo correcto no recibe ninguno", () => { for (const [es, said] of [["Antiguamente había un puente aquí.", "Prima c'era un ponte qui."], ["Había algunas flores allí.", "C'era qualche fiore lì."], ["En la calle había mucha gente.", "Nella strada c'era molta gente."]]) expect(gradeWrite(said, of(es), es).result).toBe("ok"); });
});
describe("«Ahora tú» ve el error de su lección", () => {
  it.each([
    ["u64", "Mio nono ha un gatto.", "Mio nonno"], ["u64", "Mia mama ha sette gatti.", "Mia mamma"], ["u64", "Mio nonno ha sete gatti.", "sette"], ["u40", "Mai bevo caffè. Bevo sempre tè.", "non bevo mai"], ["u80", "C'era molti alberi e una piazza.", "C'erano"], ["u80", "Nel mio quartiere c'erano molta gente.", "c'era"],
    ["u80", "Aveva una piazza e aveva due scuole.", "Si querías decir"], ["u82", "Il mio amico è celoso e simpatico.", "geloso"], ["u82", "La mia amica Anna è timido e curiosa.", "timida"], ["u130", "Io bebo caffè la mattina.", "«bebo» es español"], ["u129", "Conosco nuotare.", "sapere"], ["u04", "Ho venti anni e ho sueño.", "ho sonno"], ["u10", "Telefono mia madre e aiuto mio padre.", "Telefono a"],
  ])("%s: %s", (u, text, note) => expect(own(u, text)).toContain(note));
  it("con «mio nono» no pide el artículo", () => expect(own("u64", "Mio nono ha un gatto.")).not.toContain("Il mio"));
  const appTexts = () =>  [...new Set([...pack.sentences.flatMap((s) => [s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])]), ...pack.readings!.flatMap((r) => r.sentences.map((s) => s.it)), ...Object.values(cards).flatMap((c) => [c.model?.it ?? "", c.trap?.right ?? ""])])].filter(Boolean);
  const hits = (f: (t: string) => { length: number; join(s: string): string }) => appTexts().flatMap((t) => { const n = f(t); return n.length ? [`${t} → ${n.join(" ")}`] : []; });
  it("no marca ninguna frase, lectura ni modelo de la app", () => { expect(hits((t) => ownNotes(t, pack.verbs, null, { tongue: tables.tongue }))).toEqual([]); }, 180_000);   // recorre más de diez mil frases
  it("tampoco el revisor de «Escribir»", () => { expect(hits((t) => extraSlips(t, pack.verbs, { tongue: tables.tongue }).map((s) => s.note))).toEqual([]); }, 180_000);
});
