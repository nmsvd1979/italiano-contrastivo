/** Ronda 12 (docs/loop/ronda-12-profesor.md): el gerundio mal formado sumaba 8 de 8, y con «essere» por «avere» se aprobaba la lección de la salud. */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { ContentPack } from "../content/load";
import { setAiOff } from "../state/ai";
import { lessonPractice, practiceItems, ruleItems, testItems } from "../state/steps";
import { withProduction } from "../state/capsuleProduction";
import { bothGenders, personHint } from "../state/write";
import { diagnose } from "../state/diagnose";
import { ownNotes } from "../state/ownNotes";
import { ownVerbRules } from "../state/ownVerbRules";
import { askInTest, readPack } from "../test/realPack";
import { fromItems, ItemRunner } from "./ItemRunner";
import { glossesOf, italianOf, RulesProvider, tongueOf } from "./kit/RulesContext";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8")), cards = read("lesson_cards.json");
const pack = { ...readPack(), verbs: read("verbs.json"), readings: read("readings.json"), readingWords: read("reading_words.json"), lexemes: read("lexemes.json"), testTargets: read("test_targets.json") } as unknown as ContentPack;
for (const u of pack.course.units) if (cards[u.id]) u.card = cards[u.id];
const byId = new Map(pack.sentences.map((s) => [s.id, s]));
const glosses = glossesOf(pack), tongue = tongueOf(pack);
beforeAll(() => setAiOff(true));
afterEach(cleanup);

async function answer(u: string, es: string, said: string): Promise<{ verdict: string; text: string }> {
  const unit = pack.course.units.find((x) => x.id === u)!;
  const item = [...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((n) => testItems(unit, pack, n)), ...lessonPractice(unit, pack, 0), ...lessonPractice(unit, pack, 1), ...practiceItems(unit, pack, {}, undefined, 2), ...withProduction(pack.capsules.find((c) => c.target_error_codes?.[0] === unit.codes[0])!, byId, ruleItems(unit)).retrieval].find((i) => i.type === "translate_es_it" && i.source_es === es) ?? askInTest(pack, unit, es);
  if (!item) throw new Error(`${u}: no hay «${es}»`);
  const { container, getByText } = render(<RulesProvider capsules={pack.capsules} units={pack.course.units} verbs={pack.verbs} glosses={glosses} tongue={tongue}><ItemRunner items={fromItems([item])} theme overrideBudget={1} onFinish={() => {}} /></RulesProvider>);
  fireEvent.change(container.querySelector("textarea, input")!, { target: { value: said } });
  await act(async () => { fireEvent.click(getByText("Comprobar")); });
  const sheet = container.querySelector(".feedback")!, head = sheet.querySelector(".head")!.textContent!.replace(/^[✓✕]/, "");
  return { verdict: sheet.getAttribute("data-state") !== "correct" ? "mal" : head.startsWith("¡Correcto") ? "correcto" : "cuenta", text: sheet.textContent!.replace(/\u2060/g, "") };
}

describe("la prueba", () => {
  it.each([
    ["u72", "Ahora está cenando.", "Ora sta cenendo.", "«Cenare» termina en «-are»"], ["u72", "Estoy bailando.", "Sto ballendo.", "«-ando»"], ["u72", "¿Qué estás diciendo?", "Che stai dicando?", "«dicendo»"], ["u72", "Estoy tosiendo.", "Sto tossando.", "«-endo»"],
    ["u72", "Estoy bailando.", "Sto ballare.", "gerundio"], ["u72", "Está jugando aquí.", "Sta gioca qua.", "gerundio"], ["u72", "Ahora está cenando.", "Ora sta cena.", "gerundio"], ["u72", "¿Qué estás diciendo?", "Cosa stai dici?", "gerundio"],
    ["u72", "Ellos están hablando de música.", "Loro sono parlando di musica.", "se dice «stanno»"], ["u72", "Ellos están hablando de música.", "Sono parlando di musica.", "Loro stanno parlando"],
    ["u43", "También Tom tiene hambre.", "Anche Tom è fame.", "avere"], ["u43", "Tienes miedo a la muerte.", "Sei paura della morte.", "avere"], ["u43", "Tom tiene tos.", "Tom è la tosse.", "avere"], ["u43", "Tengo un dolor en el pecho.", "Tengo un dolore nel petto.", "avere"],
    ["u52", "Yo ceno a las siete y cuarto.", "Io pranzo alle sette e un quarto.", "«pranzo» es «el almuerzo»"], ["u52", "la sartén", "la pentola", "«pentola» es «la olla»"], ["u123", "el tribunal", "il municipio", "«municipio» es"],
    ["u06", "Miren todos hacia el pizarrón.", "Guardate tutti a la lavagna.", "«alla»"], ["u126", "¡Yo quiero pizza!", "Io voglio di la pizza!", "«della»"],
    ["u15", "No entiendo la noticia.", "Non capo la notizia.", "«capisco»"], ["u98", "Deje de leer.", "Smetti di leggere.", "usted"], ["u98", "Piensen en mí.", "Pensate su di me.", "aquí va «a»"],
  ])("%s: no suma, y dice por qué (%s ← %s)", async (u, es, said, why) => {
    const r = await answer(u, es, said);
    expect(r.verdict).toBe("mal");
    expect(r.text).toContain(why);
    expect(r.text).not.toContain("Mi versión también es correcta");
  });
  it.each([
    ["u43", "Este medicamento funciona bien.", "Questo medicamento funziona bene."], ["u43", "Tom tiene tos.", "Tom ha tosse."], ["u52", "Es la hora del almuerzo.", "È l'ora del pranzo."], ["u98", "Intentaré resolver el problema cueste lo que cueste.", "Cercherò di risolvere il problema a tutti i costi."],
    ["u98", "Diles que dejen de preocuparse.", "Digli che smettano di preoccuparsi."], ["u123", "Soy un ciudadano romano.", "Sono cittadino romano."],
  ])("%s: es correcto (%s ← %s)", async (u, es, said) => expect((await answer(u, es, said)).verdict).toBe("correcto"));
  // Desde la ronda 17 no suman sin el gerundio, que es lo que mide la lección, pero tampoco se dan por malas: primero se recuerda (docs/loop/ronda-17-profesor.md, I5).
  it.each([["Ahora está cenando.", "Ora cena."], ["Estoy bailando.", "Ballo."], ["Está jugando aquí.", "Gioca qui."]])("u72: bien dicho, pero se pide el gerundio (%s ← %s)", async (es, said) => {
    const unit = pack.course.units.find((x) => x.id === "u72")!, item = askInTest(pack, unit, es)!, onFinish = vi.fn();
    const { container, getByText } = render(<RulesProvider capsules={pack.capsules} units={pack.course.units} verbs={pack.verbs} glosses={glosses} tongue={tongue}><ItemRunner items={fromItems([item])} theme overrideBudget={1} onFinish={onFinish} /></RulesProvider>);
    const send = async () => { fireEvent.change(container.querySelector("textarea, input")!, { target: { value: said } }); await act(async () => { fireEvent.click(getByText("Comprobar")); }); };
    await send(); expect(container.querySelector(".feedback")).toBeNull(); expect(container.textContent).toContain("Está bien dicho, pero aquí se practica otra forma");
    await send(); expect(container.querySelector(".feedback")!.textContent).toContain("Bien dicho, pero falta lo que se pedía");
  });
  it("«faccio cena» se corrige con «ceno», no como un verbo mal conjugado; «faccio la cena» vale", () => {
    expect(ownNotes("Faccio cena alle otto e mangiamo pranzo a casa.")).toEqual([expect.stringContaining("se dice «ceno»"), expect.stringContaining("se dice «pranziamo»")]);
    expect(ownNotes("Faccio la cena alle otto.")).toEqual([]);
    expect(diagnose("Faccio cena alle sette e un quarto.", "Io ceno alle sette e un quarto.")[0]).toContain("«Cenar» tiene verbo propio");
  });
  it.each([["u81", "Llegó de Australia hace un año.", "Lui è arrivata dall'Australia un anno fa.", "Con «lui» va en masculino"], ["u90", "No hay ningún peligro.", "C'è nessun pericolo.", "delante va «non»"], ["u52", "¿Está lista la cena?", "È lista la cena?", "«pronta»"], ["u52", "¡La cena está lista!", "La cena è lista!", "«pronta»"], ["u43", "También Tom tiene hambre.", "Anche Tom ha la fame.", "sin artículo"], ["u52", "¿Cuál es su comida favorita?", "Qual'è il suo cibo preferito?", "sin apóstrofo"]])(
    "%s: cuenta, y nombra el error del resto (%s ← %s)", async (u, es, said, why) => { const r = await answer(u, es, said); expect(r.verdict).toBe("cuenta"); expect(r.text).toContain(why); });
});

describe("la consigna", () => {
  it.each([["Piense en mí.", "Pensi a me.", "(usted = Lei)"], ["Deje de leer.", "Smetta di leggere.", "(usted = Lei)"], ["Intente calmarse.", "Cerchi di calmarsi.", "(usted = Lei)"], ["Puedo mostrarles los documentos.", "Posso mostrarvi i documenti.", "(les = a ustedes, voi)"]])("«%s» dice a quién se habla", (es, it, hint) => expect(personHint(es, [it])).toBe(hint));
  it.each([["Deja un mensaje.", "Lascia un messaggio."], ["Se despierta a mediodía.", "Si sveglia a mezzogiorno."], ["Come más vegetales.", "Mangia più verdura."]])("«%s» no lleva la pista de usted", (es, it) => expect(personHint(es, [it])).not.toBe("(usted = Lei)"));
});

it("si una respuesta vale con «stato» y «stata», las demás también", () => {
  expect(bothGenders(["Qualche anno fa sono stato in Romania.", "Alcuni anni fa sono stato in Romania.", "Qualche anno fa sono stata in Romania."])).toContain("Alcuni anni fa sono stata in Romania.");
  expect(bothGenders(["Sono andato al mare.", "Io sono andato al mare."])).toHaveLength(2);
});

describe("«Ahora tú»", () => {
  const notes = (u: string, t: string) => { const unit = pack.course.units.find((x) => x.id === u)!; return ownNotes(t, pack.verbs, unit.card?.trap, { codes: unit.codes, rows: unit.card?.rows, tongue, italian: italianOf(pack) }).join(" | "); };
  it.each([
    ["u72", "Sto parlendo con te.", "«parlando»"], ["u72", "Che stai fare?", "«stai facendo»"], ["u72", "Sto mangiare.", "«Sto mangiando»"], ["u15", "Noi vivimo in una casa.", "«viviamo»"], ["u15", "Loro dormeno.", "«dormono»"], ["u15", "Tu capi l'italiano?", "«capisci»"],
    ["u90", "Vorrei qualcosa buono.", "«qualcosa di buono»"], ["u90", "Non ho nessuno libro.", "«nessun»"], ["u98", "Smetto lavorare alle sei.", "«Smetto di lavorare»"], ["u98", "Cerco dormire.", "«Cerco di dormire»"], ["u98", "Ho imparato nuotare.", "«imparato a nuotare»"],
    ["u52", "Almorzo a mezzogiorno.", "«Pranzo»"], ["u73", "Ti mando un mail.", "«una mail»"], ["u73", "Aspetto un chiamata.", "«una chiamata»"], ["u73", "Dame il numero.", "«Dammi»"], ["u123", "Pago le impuesti.", "«impuesti» no está en el diccionario"], ["u123", "L'alcalde è giovane.", "sindaco"],
  ])("%s: %s", (u, t, why) => expect(notes(u, t)).toContain(why));
  it.each(["Sto per uscire.", "Sta bene.", "Il capo non capisce.", "Io fino ad ora ho sempre viaggiato in treno.", "Non è per niente interessante.", "Provo piacere a leggere.", "Hai trovato qualcosa sotto il letto?", "Siamo state preoccupate per lei.", "C'è nessuno?", "Le dame entrano.", "Il capo è pronto.", "Nessuno studente è arrivato."])(
    "no marca lo correcto: %s", (t) => { expect(ownVerbRules(t)).toEqual([]); expect(notes("u72", t)).toBe(""); });
});

it("ninguna frase de la app sale marcada por las reglas del verbo", () => {
  const bad = pack.sentences.flatMap((s) => [s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])].filter((t) => ownVerbRules(t).length).map((t) => `${s.id} ${t}`));
  expect(bad).toEqual([]);
}, 60_000);
