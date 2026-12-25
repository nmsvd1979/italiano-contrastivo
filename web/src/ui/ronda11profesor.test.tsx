/** Ronda 11 (docs/loop/ronda-11-profesor.md): en la prueba solo suma quien demuestra la lección. Los ejercicios son los de verdad, con su tarjeta. */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { setAiOff } from "../state/ai";
import { testItems } from "../state/steps";
import { askInTest, readPack } from "../test/realPack";
import { fromItems, ItemRunner } from "./ItemRunner";
import { glossesOf, RulesProvider, tongueOf } from "./kit/RulesContext";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8")), cards = read("lesson_cards.json");
const pack = { ...readPack(), verbs: read("verbs.json"), readings: read("readings.json"), readingWords: read("reading_words.json"), lexemes: read("lexemes.json"), testTargets: read("test_targets.json") } as unknown as ContentPack;
for (const u of pack.course.units) if (cards[u.id]) u.card = cards[u.id];
const glosses = glossesOf(pack), tongue = tongueOf(pack);
beforeAll(() => setAiOff(true));
afterEach(cleanup);

async function verdict(u: string, es: string, said: string): Promise<string> {
  const unit = pack.course.units.find((x) => x.id === u)!, item = [0, 1, 2, 3, 4, 5].flatMap((n) => testItems(unit, pack, n)).find((i) => i.type === "translate_es_it" && i.source_es === es) ?? askInTest(pack, unit, es)!;
  const { container, getByText } = render(<RulesProvider capsules={pack.capsules} units={pack.course.units} verbs={pack.verbs} glosses={glosses} tongue={tongue}><ItemRunner items={fromItems([item])} theme overrideBudget={1} onFinish={() => {}} /></RulesProvider>);
  fireEvent.change(container.querySelector("textarea, input")!, { target: { value: said } });
  await act(async () => { fireEvent.click(getByText("Comprobar")); });
  const sheet = container.querySelector(".feedback")!, head = sheet.querySelector(".head")!.textContent!.replace(/^[✓✕]/, "");
  return sheet.getAttribute("data-state") !== "correct" ? "mal" : head.startsWith("¡Correcto") ? "correcto" : "cuenta";
}

describe("la prueba", () => {
  it.each([
    ["u40", "Ellos nunca se rinden.", "Mai si arrendono."], ["u40", "Ellos nunca se rinden.", "Mai non si arrendono."], ["u04", "No tengo hambre.", "Non ho hambre."], ["u04", "No tengo sueño.", "Non ho sogno."],
    ["u44", "Me gusta el rock.", "Io piace il rock."], ["u44", "Nos gustan los frijoles.", "Noi piacciono i fagioli."], ["u82", "¡Soy tan celoso!", "Sono così gheloso!"], ["u82", "tranquilo", "tranquilo"],
    ["u80", "Ha habido un accidente.", "Ha avuto un incidente."], ["u10", "Vi a Andrea en el supermercado.", "Ho visto a Andrea in supermercato."],
    ["u87", "¿Dónde los puso?", "Dove ha messi?"], ["u11", "Tiene más libros que yo.", "Ha più libri di io."], ["u11", "Me gusta más esquiar que nadar.", "Mi piace di più sciare di nuotare."], ["u13", "Ustedes son fuertes.", "Voi avete forti."], ["u120", "No sabe qué decir.", "Non sa dire."], ["u43", "Tengo tos.", "Io sono la tosse."],
  ])("%s: el error que enseña a evitar no suma (%s ← %s)", async (u, es, said) => expect(await verdict(u, es, said)).toBe("mal"));
  it.each([["u40", "Ellos nunca se rinden.", "Non si rendono mai."], ["u10", "Vi a Andrea en el supermercado.", "Ho visto Andrea in supermercato."], ["u10", "¿Vieron a Giorgio en el centro?", "Avete visto Giorgio al centro?"], ["u82", "¡Soy tan celoso!", "Sono cosi geloso!"]])(
    "%s: con la lección bien y otra cosa distinta, cuenta (%s ← %s)", async (u, es, said) => expect(await verdict(u, es, said)).toBe("cuenta"));
  it.each([["u82", "tranquilo", "tranquillo"], ["u80", "Antiguamente había un puente aquí.", "Prima c'era un ponte qui."]])("%s: lo correcto es correcto (%s ← %s)", async (u, es, said) => expect(await verdict(u, es, said)).toBe("correcto"));
});
