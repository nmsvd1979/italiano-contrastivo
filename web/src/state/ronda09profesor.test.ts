/** Ronda 9 del loop, hallazgos del profesor (docs/loop/ronda-09-profesor.md): el error de la lección se nombra por su causa y no cuenta como acierto. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { LessonCard } from "../content/load";
import { readPack } from "../test/realPack";
import { glossesOf, tongueOf } from "../ui/kit/RulesContext";
import { diagnose } from "./diagnose";
import { wordsOf } from "./equivalents";
import { detectErrors } from "../writing/detect";
import { extraSlips, ownNotes, trapFinder } from "./ownNotes";
import { taughtError } from "./typicalErrors";
import { acceptedForms, gradeWrite } from "./write";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), verbs: read("verbs.json"), readingWords: read("reading_words.json"), lexemes: read("lexemes.json") } as Parameters<typeof tongueOf>[0];
const glosses = glossesOf(pack), tables = { verbs: pack.verbs, tongue: tongueOf(pack), gloss: (w: string) => glosses.get(w) };
const cards = read("lesson_cards.json") as Record<string, LessonCard>;
const setup = (u: string, es: string) => {
  const unit = pack.course.units.find((x) => x.id === u)!, ids = new Set([...unit.parts.prueba, ...(unit.parts.reserva ?? []), ...unit.parts.practica]);
  const s = pack.sentences.find((x) => x.es === es && ids.has(x.id))!, accepted = acceptedForms([s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])], es);
  return { unit, right: s.it, accepted, ctx: { ...tables, es, accepted } };
};
const taught = (u: string, es: string, said: string) => { const { unit, right, accepted, ctx } = setup(u, es); return taughtError(said, right, accepted, ctx, unit.codes, cards[u].trap); };

describe("el error de la lección se reconoce como tal", () => {
  it.each([
    ["u92", "¿Qué tan ancho era?", "Quanto era lungo?", "Falso amigo"], ["u92", "¿Qué tan ancho era?", "Quant'era lungo?", "Falso amigo"], ["u92", "La sopa no está fresca.", "Il brodo non è fresco.", "caldo"],
    ["u110", "¡Yo también te extraño!", "Anch'io ti manco!", "al revés"], ["u110", "Extraño a mis padres.", "Manco i miei genitori.", "al revés"], ["u110", "¿No extrañas a tu madre?", "Non manchi tua madre?", "al revés"],
    ["u110", "De verdad extrañamos a nuestras esposas.", "Manchiamo davvero le nostre mogli.", "al revés"], ["u110", "A ella le falta sentido común.", "Lei manca il buon senso.", "a lei"], ["u110", "Extraño a mis hijos.", "Mi manca i miei bambini.", "mancano"],
    ["u57", "El aeropuerto está bastante lejos del centro de la ciudad.", "L'aeroporto è abbastanza lontano del centro della città.", "lontano da"], ["u57", "Hay un jardín en frente de la casa.", "C'è un giardino davanti la casa.", "davanti alla"],
    ["u03", "Hay muchas personas aquí.", "Ci sono molta gente qui.", "c'è"], ["u03", "Hay algunos huevos en la caja.", "C'è alcune uova nella scatola.", "ci sono"], ["u03", "Hay muchas lenguas en el mundo.", "Ha molte lingue nel mondo.", "ci sono"],
  ])("%s «%s» ← «%s»", (u, es, said, part) => expect(taught(u, es, said)).toContain(part));
  it("lo correcto no se marca", () => {
    for (const [u, es, said] of [["u110", "Extraño Italia.", "A me manca l'Italia."], ["u110", "Extraño a mis padres.", "Mi mancano tanto i miei genitori."], ["u03", "Hay muchas personas aquí.", "C'è molta gente qui."], ["u57", "No está lejos de París.", "Non è lontano da Parigi."]] as const) expect(taught(u, es, said), said).toBeUndefined();
  });
  it("ninguna respuesta guardada de esas lecciones recibe el error de la lección", () => {
    const bad = ["u03", "u57", "u92", "u110", "u65"].flatMap((u) => { const unit = pack.course.units.find((x) => x.id === u)!; return [...unit.parts.prueba, ...(unit.parts.reserva ?? []), ...unit.parts.practica].flatMap((id) => { const s = pack.sentences.find((x) => x.id === id); if (!s?.es) return []; const all = [s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])];
      return all.flatMap((a) => { const rest = all.filter((x) => x !== a); const t = rest.length ? taughtError(a, rest[0], rest, { ...tables, es: s.es! }, unit.codes, cards[u].trap) : undefined; return t ? [`${s.es} | ${a} | ${t}`] : []; }); }); });
    expect(bad).toEqual([]);
  });
});

it("«mancare» al revés: solo la causa, sin mandar a conjugar", () => {
  const { right, ctx } = setup("u110", "Extraño a mis padres."), d = diagnose("Manco i miei genitori.", right, ctx).join(" ");
  expect(d).toContain("al revés"); expect(d).not.toMatch(/Conjugación|Falta «mi»/);
});
it("«brodo» por «minestra»: primero la palabra, sin inventar una concordancia", () => {
  const { right, ctx } = setup("u92", "La sopa no está fresca."), d = diagnose("Il brodo non è fresco.", right, ctx);
  expect(d[0]).toContain("brodo"); expect(d.join(" ")).not.toContain("la consigna dice «fresca»");
});
it("«vorremo» es el futuro, no un descuido de ortografía", () => {
  expect(gradeWrite("Vorremo il conto, per favore.", ["Vorremmo il conto, per favore."]).result).toBe("wrong");
  const { right, ctx } = setup("u65", "Quisiéramos la cuenta, por favor."); expect(diagnose("Vorremo il conto, per favore.", right, ctx).join(" ")).toContain("futuro");
});

describe("«Ahora tú» nombra el error de la lección sin IA", () => {
  it.each([
    ["Marco, apre la porta!", "apri"], ["Quisiera un caffè, per favore.", "vorrei"], ["Vorrei una minestra e un vaso d'acqua, per favore.", "bicchiere"], ["Puoi aiutareme con la valigia?", "aiutarmi"], ["Non posso farelo adesso.", "farlo"],
    ["Mi manca i miei amici.", "mancano"], ["Manco la mia famiglia.", "mi manca"], ["È lontano della stazione.", "lontano dalla"], ["Puoi dirme il prezzo?", "dirmi"], ["Vorremo il conto, per favore.", "vorremmo"],
  ])("%s", (text, good) => expect(ownNotes(text, pack.verbs).join(" ")).toContain(good));
  it("lo correcto no recibe avisos", () => { for (const t of ["Marco, apri la porta!", "Signora, prende un caffè!", "Un vaso di fiori.", "Manchi a tutti.", "Vorremmo il conto.", "Vengo a prenderti le chiavi.", "Mi manca mia madre."]) expect(ownNotes(t, pack.verbs), t).toEqual([]); });
  it("reconoce el «No digas» de cualquier tarjeta, y ninguna frase ni modelo de la app lo contiene", () => {
    const traps = Object.entries(cards).filter(([, c]) => c.trap);
    const texts = [...pack.sentences.map((s) => s.it), ...traps.flatMap(([, c]) => (c.model ? [c.model.it] : []))].map(wordsOf);
    expect(traps.flatMap(([id, { trap }]) => texts.filter(trapFinder(trap)).map((t) => `${id}: ${trap!.wrong} | ${t.join(" ")}`))).toEqual([]);
    const silent = traps.filter(([, { trap }]) => ownNotes(trap!.wrong, pack.verbs, trap).length === 0).map(([id, { trap }]) => `${id}: ${trap!.wrong} / ${trap!.right}`);
    expect(silent).toEqual([]);
  });
  it("ninguna frase de la app recibe un aviso con las tablas puestas", () => expect(pack.sentences.filter((s) => ownNotes(s.it, pack.verbs).length).map((s) => s.it)).toEqual([]), 180_000);   // recorre todas las frases de la app: con el computador ocupado, 20 s no alcanzan
});

describe("«Mi propio texto» reconoce los errores típicos de las lecciones (docs/loop/ronda-10-disenador.md, I2)", () => {
  const see = (t: string) => [...detectErrors(t).map((e) => e.suggestion ?? ""), ...extraSlips(t, pack.verbs).map((s) => s.good ?? s.note)].join(" | ");
  it.each([
    ["Io me chiamo Ana.", "mi chiamo"], ["Me chiamo Ana e sono di Lima.", "Mi chiamo"], ["Ciao, sono Ana. Tu come te chiami?", "ti chiami"], ["Il cane se chiama Ken.", "si chiama"], ["Te amo.", "Ti amo"],
    ["Sono 20 anni.", "Ho"], ["Mi piace i libri.", "piacciono"], ["Sono de Lima.", "di"], ["La casa es grande y difficile.", "è"], ["Mi piacciono la pizza.", "piace"],
  ])("%s", (text, good) => expect(see(text)).toContain(good));
  it("no marca nada en ninguna frase ni lectura de la app, ni en frases correctas parecidas", () => {
    const texts = [...pack.sentences.map((s) => s.it), ...(pack.readings ?? read("readings.json")).flatMap((r: { sentences: { it: string }[] }) => r.sentences.map((s) => s.it)), "Per me va bene.", "Non so se chiama Marco.", "Sono venti anni che vivo qui.", "Me lo dai?", "Secondo te è vero?", "Mi piace la pizza.", "Vieni con me domani."];
    expect(texts.flatMap((t) => { const x = extraSlips(t, pack.verbs); return x.length ? [`${t} → ${x.map((s) => s.note).join(" ")}`] : []; })).toEqual([]);
  }, 180_000);   // recorre todas las frases de la app: con el computador ocupado, 20 s no alcanzan
});
