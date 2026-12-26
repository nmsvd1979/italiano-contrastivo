/** Ronda 10 del loop (docs/loop/ronda-10-principiante.md): ejercicios reales de la lección «el cuerpo», con la IA respondiendo mal. */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ContentPack, LessonCard } from "../content/load";
import { saveAi } from "../state/ai";
import { writeItemOf } from "../state/write";
import { readPack } from "../test/realPack";
import { Write } from "./items/Write";
import { glossesOf, RulesProvider, tongueOf } from "./kit/RulesContext";
import { RunProvider } from "./kit/RunContext";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), verbs: read("verbs.json"), readingWords: read("reading_words.json"), lexemes: read("lexemes.json") } as ContentPack;
const cards = read("lesson_cards.json") as Record<string, LessonCard>;
const units = pack.course.units.map((u) => ({ ...u, card: cards[u.id] })), glosses = glossesOf(pack), tongue = tongueOf(pack);

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const answer = (es: string, text: string, { target, theme = false, code = "ERR_VOC_CORPO" }: { target?: string; theme?: boolean; code?: string } = {}) => {
  const s = pack.sentences.find((x) => x.es === es)!;
  render(<RulesProvider capsules={pack.capsules} units={units} verbs={pack.verbs} glosses={glosses} tongue={tongue}><RunProvider value={{ theme } as never}><Write item={writeItemOf(s, code, target)} onAnswer={() => undefined} /></RunProvider></RulesProvider>);
  fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: text } });
  fireEvent.click(screen.getByText("Comprobar"));
};
const aiSaysWrong = () => { saveAi({ url: "https://x.example.dev", token: "k" }); vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ verdict: "incorrecta", explanation: "Calco del español.", correction: "Otra cosa." }), { status: 200 }))); };

it.each(["Ha un naso appuntito", "Lei ha un naso appuntito."])("G1: «%s» es correcta", async (text) => { answer("Tiene la nariz puntiaguda.", text); await screen.findByText("¡Correcto!"); });
it("G1: si solo la IA ve un error, no se tacha ni se dice «No es así»", async () => {
  aiSaysWrong();
  answer("Tiene la nariz puntiaguda.", "Ha un naso molto appuntito.");
  await screen.findByText("Tu versión es distinta");
  expect(screen.queryByText(/No es así|Todavía no/)).toBeNull();
  expect(document.querySelector("del")).toBeNull();
});
it.each([
  ["¿Cuántos dedos tiene la mano?", "Quanti diti ha la mano?", "mano"],
  ["A Tom le duelen los dientes.", "A Tom fa male i denti.", "denti"],
])("I1: «%s» ← «%s» no cuenta como acierto de la lección", async (es, text, target) => {
  answer(es, text, { target, theme: true });
  await screen.findByText(/No es así/);
  expect(screen.queryByText(/Lo de la lección está bien/)).toBeNull();
});

// Hallazgos del profesor (docs/loop/ronda-10-profesor.md).
it("profesor G1: si solo la IA rechaza otra forma de decirlo, no se tacha y se puede aceptar", async () => {
  aiSaysWrong();
  answer("Salgo a las cuatro.", "Alle quattro vado via da qui.", { code: "ERR_DATE_ORARI" });
  await screen.findByText("Tu versión es distinta");
  expect(await screen.findByRole("button", { name: /también es correcta/ })).toBeTruthy();
});
it.each([
  ["¿Conoces a los padres de la novia? (en la boda)", "Conosci i padri della sposa?", "genitori", "ERR_VOC_PARENTI"],
  ["Ella lee después del almuerzo.", "Lei legge dopo del pranzo.", undefined, "ERR_PRIMA_DI"],
])("profesor I1 e I3: «%s» ← «%s» no cuenta como acierto", async (es, text, target, code) => {
  answer(es, text, { target, theme: true, code });
  await screen.findByText(/No es así/);
});
it("profesor I8: «Amo ai bambini» dice que sobra la «a»", async () => {
  answer("Amo a los niños.", "Amo ai bambini.", { target: "bambini", theme: true, code: "ERR_PLURAL_FORMA" });
  await screen.findByText(/Sobra la «a»/);
  expect(screen.queryByText(/puede ser otra forma correcta/)).toBeNull();
});
it("profesor I7: al ordenar no se corrige una ficha que venía dada", async () => {
  const { Reorder } = await import("./items/Reorder");
  render(<RulesProvider capsules={pack.capsules} units={units} verbs={pack.verbs} glosses={glosses} tongue={tongue}><Reorder item={{ type: "reorder", id: "r", prompt_es: "Ordena las palabras: «Odio a los perros.»", tokens: ["i", "cani", "odio"], answer: ["odio", "i", "cani"], end: ".", target_error_codes: ["ERR_PLURAL_FORMA"] } as never} onAnswer={() => undefined} /></RulesProvider>);
  for (const w of ["cani", "i", "odio"]) fireEvent.click(screen.getByRole("button", { name: w }));
  fireEvent.click(screen.getByText("Comprobar"));
  await screen.findByText(/No es así/);
  expect(document.body.textContent).not.toMatch(/se dice «gli»/);
});
