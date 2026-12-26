// Ronda 14 del loop: las 143 lecciones, con el error que cada una enseña a evitar (docs/loop/ronda-14.md). «Traduce» no puede dar el punto por él.
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setAiOff } from "../state/ai";
import { withProduction } from "../state/capsuleProduction";
import { reserveItems, ruleItems, testItems } from "../state/steps";
import { writeItemOf } from "../state/write";
import { readPack } from "../test/realPack";
import { fromItems, ItemRunner } from "./ItemRunner";
import { glossesOf, RulesProvider, tongueOf } from "./kit/RulesContext";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8")), cards = read("lesson_cards.json");
const pack = { ...readPack(), verbs: read("verbs.json"), testTargets: read("test_targets.json") } as any;
for (const u of pack.course.units) if (cards[u.id]) u.card = cards[u.id];
const glosses = glossesOf(pack), tongue = tongueOf(pack), byId = new Map(pack.sentences.map((s: any) => [s.id, s]));

afterEach(cleanup);
/** Escribe la respuesta en la prueba de esa lección y devuelve si cuenta y lo que se lee. */
async function answer(u: string, es: string, said: string): Promise<{ state: string | null; text: string }> {
  setAiOff(true);
  const unit = pack.course.units.find((x: any) => x.id === u), cap = pack.capsules.find((x: any) => x.target_error_codes?.[0] === unit.codes[0]);
  const all = [...reserveItems(unit, pack), ...[0, 1, 2, 3, 4, 5].flatMap((n) => testItems(unit, pack, n)), ...withProduction(cap, byId as any, ruleItems(unit)).retrieval] as any[];
  const item = all.find((i) => i.type === "translate_es_it" && i.source_es === es) ?? writeItemOf(pack.sentences.find((x: any) => x.es === es), unit.codes[0]);
  const { container, getByText } = render(<RulesProvider capsules={pack.capsules} units={pack.course.units} verbs={pack.verbs} glosses={glosses} tongue={tongue}><ItemRunner items={fromItems([item])} theme overrideBudget={1} onFinish={() => undefined} /></RulesProvider>);
  fireEvent.change(container.querySelector("textarea")!, { target: { value: said } });
  await act(async () => { fireEvent.click(getByText("Comprobar")); });
  const s = container.querySelector(".feedback")!;
  return { state: s.getAttribute("data-state"), text: s.textContent!.replace(/\u2060/g, "") };
}

describe("«Traduce»: el error de la lección no cuenta como acierto, y se dice cuál es", () => {
  it.each([
    ["u54", "El gato bebe la leche.", "Il gatto beve la latte.", "va «il», no «la»"],
    ["u01", "¿Cómo está tu madre?", "Come sta la tua madre?", "se dice «tua»"],
    ["u01", "¿Dónde está mi libro?", "Dov'è il mi libro?", "«il mio…»"],
    ["u42", "¿Quieres un recibo?", "Vuoi un ricevuta?", "va «una», no «un»"],
    ["u52", "Esta olla no tiene tapa.", "Questo pentola non ha il coperchio.", "«questa pentola»"],
    ["u105", "Finlandia está en el mapa.", "La Finlandia è sul mappa.", "«sulla mappa»"],
    ["u97", "Deberías ir al colegio.", "Doveresti andare a scuola.", "«dovresti», no «doveresti»"],
    ["u89", "El mundo cambia muchísimo.", "Il mondo cambia moltisimo.", "«moltissimo»"],
    ["u10", "Veo a Dana y a Corina.", "Vedo Dana e a Corina.", "Sobra la «a»"],
    ["u44", "A ella también le gusta el chocolate.", "Anche lei piace la cioccolata.", "«anche a lei piace»"],
    ["u44", "Nos gustan los frijoles.", "Nos piacciono i fagioli.", "«ci piacciono»"],
    ["u26", "Son las dos menos cuarto.", "È le due meno un quarto.", "«sono le due»"],
    ["u80", "Hubo dos accidentes.", "C'è stato due incidenti.", "«ci sono stati»"],
    ["u57", "¿Qué tan lejos está del aeropuerto?", "Quant'è lontano dell'aeroporto?", "«lontano dall'aeroporto»"],
    ["u86", "¿Puedes repetirlo?", "Puoi ripeterelo?", "«ripeterlo»"],
    ["u30", "¿Dónde están las duchas?", "¿Dove sono le docce?", "no existen «¿» ni «¡»"],
  ])("%s · %s ← %s", async (u, es, said, why) => {
    const r = await answer(u, es, said);
    expect(r.state).toBe("wrong"); expect(r.text).toContain(why);
  });
  it.each([
    ["u106", "Pienso que sí.", "Credo di sì."], ["u107", "Llueve, por eso me quedo en casa.", "Piove, perciò resto a casa."], ["u105", "El ascensor tiene una avería.", "L'ascensore è guasto."],
    ["u51", "Me encanta pasear por el bosque.", "Mi piace molto passeggiare nel bosco."], ["u82", "¡Soy tan celoso!", "Sono cosi geloso!"],
  ])("una versión que también vale cuenta: %s · %s ← %s", async (u, es, said) => {
    if (!pack.sentences.some((s: any) => s.es === es)) throw new Error(`No está «${es}»`);
    expect((await answer(u, es, said)).state).toBe("correct");
  });
});
