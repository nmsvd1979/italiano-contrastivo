/** Ronda 17 (docs/loop/ronda-17-profesor.md): las respuestas que se corregían sin explicación, se ofrecían como «mi versión también es correcta» o se daban por malas estando bien. */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { setAiOff } from "../state/ai";
import { lessonPractice, practiceItems, ruleItems, testItems } from "../state/steps";
import { withProduction } from "../state/capsuleProduction";
import { ownNotes } from "../state/ownNotes";
import { askInTest, readPack } from "../test/realPack";
import { fromItems, ItemRunner } from "./ItemRunner";
import { glossesOf, RulesProvider, tongueOf } from "./kit/RulesContext";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8")), cards = read("lesson_cards.json");
const pack = { ...readPack(), verbs: read("verbs.json"), readings: read("readings.json"), readingWords: read("reading_words.json"), lexemes: read("lexemes.json"), testTargets: read("test_targets.json") } as unknown as ContentPack;
for (const u of pack.course.units) if (cards[u.id]) u.card = cards[u.id];
const byId = new Map(pack.sentences.map((s) => [s.id, s]));
const glosses = glossesOf(pack), tongue = tongueOf(pack);
beforeAll(() => setAiOff(true));
afterEach(cleanup);

async function answer(u: string, es: string, said: string): Promise<{ verdict: string; text: string }> {
  const unit = pack.course.units.find((x) => x.id === u)!;
  const item = [...[0, 1, 2, 3, 4, 5].flatMap((n) => testItems(unit, pack, n)), ...lessonPractice(unit, pack, 0), ...lessonPractice(unit, pack, 1), ...practiceItems(unit, pack, {}, undefined, 2), ...withProduction(pack.capsules.find((c) => c.target_error_codes?.[0] === unit.codes[0])!, byId, ruleItems(unit)).retrieval].find((i) => i.type === "translate_es_it" && i.source_es === es) ?? askInTest(pack, unit, es);
  if (!item) throw new Error(`${u}: no hay «${es}»`);
  const { container, getByText } = render(<RulesProvider capsules={pack.capsules} units={pack.course.units} verbs={pack.verbs} glosses={glosses} tongue={tongue}><ItemRunner items={fromItems([item])} theme overrideBudget={1} onFinish={() => {}} /></RulesProvider>);
  fireEvent.change(container.querySelector("textarea, input")!, { target: { value: said } });
  await act(async () => { fireEvent.click(getByText("Comprobar")); });
  const sheet = container.querySelector(".feedback")!, head = sheet.querySelector(".head")!.textContent!.replace(/^[✓✕]/, "");
  return { verdict: sheet.getAttribute("data-state") !== "correct" ? "mal" : head.startsWith("¡Correcto") ? "correcto" : "cuenta", text: sheet.textContent!.replace(/\u2060/g, "") };
}

/** Lección, consigna, respuesta, veredicto («» = cualquiera menos «correcto») y lo que debe decir la explicación. */
const CASES: [string, string, string, string, string][] = [
  ["u39", "¡El gato es mucho mejor!", "Il gatto è molto migliore!", "correcto", ""],
  ["u116", "Tuve que decir la verdad.", "Dovevo dire la verità.", "mal", "pasado|passato|tuve"],
  ["u116", "Tuvimos que ir a pie.", "Dovevamo andare a piedi.", "mal", "pasado|passato|tuv"],
  ["u116", "Tuvimos que ir a pie.", "Siamo dovuto andare a piedi.", "mal", "«dovuti», no «dovuto»"],
  ["u81", "Vino aquí hace diez minutos.", "È venuto qui da dieci minuti.", "mal", "fa"],
  ["u81", "Lo conozco desde hace un año.", "Lo conosco un anno.", "mal", "da"],
  ["u81", "Estuvimos juntos un año.", "Siamo stati insieme durante un anno.", "", "per"],
  ["u81", "Me encontré con ella hace una hora.", "Ho incontrato con lei un'ora fa.", "", "con"],
  ["u81", "Llevamos tres años estudiando inglés.", "Abbiamo studiato inglese da tre anni.", "mal", "va en presente: «studiamo"],
  ["u81", "Fue a Londres hace un mes.", "È stato andato a Londra un mese fa.", "cuenta", "sobra «stato»"],
  ["u124", "la entrevista (de trabajo o de estudio)", "l'intervista", "mal", "colloquio"],
  ["u124", "la entrevista (de trabajo o de estudio)", "il colloquio di lavoro", "correcto", ""],
  ["u124", "el oficio", "l'ufficio", "mal", "mestiere"],
  ["u124", "Merece un ascenso.", "Si merita una promozione.", "correcto", ""],
  ["u124", "¿Cuántos clientes tienes?", "Quanto clienti hai?", "cuenta", "«quanti clienti»"],
  ["u126", "Quiero agua.", "Vorrei dell'acqua.", "cuenta", "«voglio»"],
  ["u126", "Hay figuras en los diccionarios para niños.", "Ci sono dei immagini nei dizionari per bambini.", "mal", "«delle immagini»"],
  ["u28", "Algunos animales se reproducen en los zoológicos.", "Qualche animale si riproduce negli zoo.", "correcto", ""],
  ["u41", "El café está malo.", "Il caffè è pessimo.", "correcto", ""],
  ["u41", "Es una buena iniciativa.", "È una bene iniziativa.", "mal", "Bien o bueno"],
  ["u41", "Es una buena iniciativa.", "È una buon iniziativa.", "mal", "«buona iniziativa»"],
  ["u05", "Vive en Londres.", "Vive a Londres.", "", "Londra"],
  ["u05", "Trabaja en Milán.", "Lavora al Milano.", "mal", "sin artículo"],
  ["u116", "Tuvimos que contratar a un abogado.", "Abbiamo dovuto assumere a un avvocato.", "cuenta", "sin «a»"],
  ["u116", "Como tenía prisa, tuve que tomar un taxi.", "Come avevo fretta, ho dovuto prendere un taxi.", "cuenta", "«siccome»"],
];
describe("profesor", () => {
  it.each(CASES)("%s · %s ← %s", async (u, es, said, verdict, says) => {
    const r = await answer(u, es, said);
    if (verdict) expect(r.verdict).toBe(verdict); else expect(r.verdict).not.toBe("correcto");
    if (says) expect(r.text).toMatch(new RegExp(says));
    expect(r.text).not.toContain("Mi versión también es correcta");   // con el error nombrado no se ofrece el comodín
  });
  it("los textos propios avisan los calcos de la ronda, citando la palabra vecina", () => {
    const note = (t: string) => ownNotes(t, pack.verbs, null, { tongue }).join(" ");
    for (const [t, says] of [["Vivo in Lima, a Perù.", "«in Lima»: se dice «a Lima»"], ["Mia sorella è molta simpatica.", "«molto»"], ["Vorrei di pane.", "«del»"], ["Vado in vacanza durante due mesi.", "«per»"],
      ["È stato andato a Roma.", "«È andato»"], ["Ho studiato italiano da due anni.", "«Studio»"], ["Come avevo fretta, ho preso un taxi.", "«Siccome»"], ["Ho incontrato con Maria.", "«incontrato»"], ["Vivo a Londres.", "«Londra»"]]) expect(note(t), t).toContain(says);
    for (const t of ["Vorrei di più.", "Ho studiato italiano due anni fa.", "Come avevo detto, vengo domani.", "Durante la cena parliamo.", "Vivo a Lima, in Perù.", "Prendo di nuovo il treno."]) expect(note(t), t).toBe("");
  });
});
