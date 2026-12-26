/** Ronda 18 (docs/loop/ronda-18-*.md). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readPack } from "../test/realPack";
import { equalTo } from "./equivalents";
import { diagnose } from "./diagnose";
import { acceptedForms, gradeWrite } from "./write";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8")), pack = readPack(), byId = new Map(pack.sentences.map((s) => [s.id, s]));
const ok = (id: string, said: string) => { const s = byId.get(id)!; return gradeWrite(said, acceptedForms([s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])], s.es), s.es).result; };

describe("principiante: comparar", () => {
  it("un solo criterio en la regla, la tabla y los avisos: uno con otro, «di»; dos cantidades, «che» (I1)", () => {
    const unit = pack.course.units.find((u) => u.id === "u11")!, card = JSON.stringify(read("lesson_cards.json").u11), why = (said: string, right: string, es: string) => diagnose(said, right, { es, accepted: [right] }).join(" ");
    for (const t of [unit.ficha_es, unit.explanation_es, card]) expect(t).not.toMatch(/entre dos cosas|del mismo tipo/);
    expect(unit.ficha_es).toContain("cuando comparas a uno con otro"); expect(card).toContain("si comparas a uno con otro");
    expect(why("L'olio è più leggero che l'acqua.", "L'olio è più leggero dell'acqua.", "El aceite es más ligero que el agua.")).toMatch(/al comparar a uno con otro va «di»/i);
    expect(why("Lui ha più soldi di gusto.", "Lui ha più soldi che gusto.", "Él tiene más dinero que gusto.")).toContain("entre dos cantidades va «che»");
  });
  it.each([["s_3542190", "A volte correggere è più difficile che scrivere."], ["s_2352895", "Qui si parla lo spagnolo."], ["s_4961522", "Spesso io gioco a tennis dopo la scuola."], ["s_5634008", "In realtà Susan è la sua sorellastra."],
    ["s_425582", "Lui è migliore di me per insegnare."], ["s_425582", "Lui è migliore di me a insegnare."], ["a_983e1ce7", "Questo zaino è così comodo come quello."], ["a_1bf39b4a", "Non sono tanto veloce quanto Marco."]])("%s también vale: %s (I2, I3 y menor 2)", (id, said) => expect(ok(id, said)).toBe("ok"));
  it("«come» sin «tan» no se toca", () => { expect(equalTo("Lavora come medico.", "Trabaja como médico.")).toEqual([]); expect(equalTo("È timido come te.", "Es tan tímido como tú.")).toContain("È così timido come te."); });
});
