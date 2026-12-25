/** Ronda 15 (docs/loop/ronda-15-profesor.md): el veredicto de la prueba y la pantalla «Descubre». */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { setAiOff } from "../state/ai";
import { lessonPractice, practiceItems, ruleItems, testItems } from "../state/steps";
import { withProduction } from "../state/capsuleProduction";
import { personHint } from "../state/write";
import { askInTest, readPack } from "../test/realPack";
import { fromItems, ItemRunner } from "./ItemRunner";
import { NoticeStep } from "./NoticeStep";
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
  const item = [...[0, 1, 2, 3, 4, 5].flatMap((n) => testItems(unit, pack, n)), ...lessonPractice(unit, pack, 0), ...lessonPractice(unit, pack, 1), ...practiceItems(unit, pack, {}, undefined, 2), ...withProduction(pack.capsules.find((c) => c.target_error_codes?.[0] === unit.codes[0])!, byId, ruleItems(unit)).retrieval].find((i) => i.type === "translate_es_it" && i.source_es === es) ?? askInTest(pack, unit, es);
  if (!item) throw new Error(`${u}: no hay «${es}»`);
  const { container, getByText } = render(<RulesProvider capsules={pack.capsules} units={pack.course.units} verbs={pack.verbs} glosses={glosses} tongue={tongue}><ItemRunner items={fromItems([item])} theme overrideBudget={1} onFinish={() => {}} /></RulesProvider>);
  fireEvent.change(container.querySelector("textarea, input")!, { target: { value: said } });
  await act(async () => { fireEvent.click(getByText("Comprobar")); });
  const sheet = container.querySelector(".feedback")!, head = sheet.querySelector(".head")!.textContent!.replace(/^[✓✕]/, "");
  return { verdict: sheet.getAttribute("data-state") !== "correct" ? "mal" : head.startsWith("¡Correcto") ? "correcto" : "cuenta", text: sheet.textContent!.replace(/\u2060/g, "") };
}

describe("lo que la lección enseña a evitar no suma", () => {
  it.each([
    ["u121", "Mi madre está furiosa.", "Mia madre sta furiosa.", "«essere»"], ["u121", "Ustedes están nerviosos.", "Voi state nervosi.", "«essere»"], ["u121", "Ya estoy aburrida.", "Sto già annoiata.", "«essere»"],
    ["u121", "La verdad era que ya estaba enamorado.", "La verità era che stava già innamorato.", "«essere»"], ["u121", "Eres valiente.", "Sei valente.", "Falso amigo"], ["u16", "Nosotros vamos mañana.", "Noi vamo domani.", "«andiamo»"],
    ["u16", "Ella siempre hace algo.", "Lei face sempre qualcosa.", "«fa»"], ["u18", "Voy a París mañana.", "Vado a Parighi domani.", "sin «h»"], ["u91", "Esto es lo que puedo hacer por ti.", "Questo è che posso fare per te.", "quello che"],
  ])("%s: %s ← %s", async (u, es, said, why) => {
    const r = await answer(u, es, said);
    expect(r.verdict).toBe("mal"); expect(r.text).toContain(why); expect(r.text).not.toContain("Mi versión también es correcta");
  });
  it.each([
    ["u16", "Ella siempre hace algo.", "Lei sempre fa qualcosa.", "va detrás del verbo"], ["u16", "Vengo el viernes.", "Vengo il venerdì.", "«los viernes»"],
  ])("%s: %s ← %s cuenta, y dice qué falla", async (u, es, said, why) => { const r = await answer(u, es, said); expect(r.verdict).not.toBe("mal"); expect(r.text).toContain(why); });
});
it("«Descubre» no llama error típico a lo que nadie dice", () => {
  const unit = pack.course.units.find((u) => u.id === "u16")!, wrong = unit.divergences.map((d) => d.wrong);
  expect(wrong).toEqual(expect.arrayContaining(["viengo", "ando", "face"]));
  const agree = pack.course.units.find((u) => u.id === "u13")!, i = agree.divergences.findIndex((d) => d.wrong === "sei");
  const { container } = render(<NoticeStep unit={{ ...agree, divergences: [agree.divergences[i]] }} pack={pack} onFinish={() => undefined} />);
  expect(container.textContent).toContain("Así no: "); expect(container.textContent).not.toContain("Error típico");
});
