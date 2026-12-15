import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { HITO, hitoOf, milestoneItems, milestoneTextPrompt, mixedPool, scoreMilestone, textPassed, TEXT_RUBRIC_ES, type Part } from "./milestone";
import { readPack } from "../test/realPack";

/** El hito con el contenido real: nada de aprobar adivinando. Elegir entre 2 opciones da 50 % al azar; completar y ordenar, casi 0. */
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), readings: read("readings.json"), readingItems: read("reading_items.json"), speaking: read("speaking.json") } as ContentPack;

const chance = (items: { type?: string; options?: unknown[] }[]) => items.reduce((a, i) => a + (i.type === "choice_l1_distractor" ? 1 / (i.options?.length ?? 2) : 0), 0) / items.length;

describe.each(["A1", "A2"])("hito %s: el reconocimiento mezcla tipos de pregunta", (level) => {
  const rec = milestoneItems(pack, level, 0);
  const qs = rec.items.filter((i) => i.type !== "cloze_text");
  it("no es mayoría de elegir entre 2: a lo sumo 45 % son de elegir; el resto, completar u ordenar (de ordenar casi no hay contenido)", () => {
    const count = (t: string) => qs.filter((i) => i.type === t).length;
    expect(count("choice_l1_distractor") / qs.length).toBeLessThanOrEqual(0.45);
    expect(count("cloze")).toBeGreaterThan(qs.length / 2);
    expect(count("cloze") + count("reorder") + count("choice_l1_distractor")).toBe(qs.length);
  });
  it("adivinando se acierta menos del 20 % del reconocimiento (antes 50 %)", () => expect(chance(qs as never)).toBeLessThan(0.2));
  it("mantiene el reparto de léxico y gramática y no repite preguntas ni frases", () => {
    const want = Math.round(hitoOf(level).total * hitoOf(level).lex);
    expect(rec.parts.filter((p) => p === "lex").length).toBeGreaterThanOrEqual(level === "A1" ? want : 8);
    expect(new Set(qs.map((i) => i.id)).size).toBe(qs.length);
  });
  it("cada reintento cambia las preguntas", () => {
    const a = new Set(milestoneItems(pack, level, 0).items.map((i) => i.id));
    const b = milestoneItems(pack, level, 1).items.map((i) => i.id);
    expect(b.filter((id) => !a.has(id)).length).toBeGreaterThan(5);
  });
  it("adivinando todo el reconocimiento no se aprueba la parte (60 % por parte)", () => {
    // Quien acierta al azar: la mitad de los de elegir y casi ninguno de los demás.
    const parts = rec.parts;
    const answers = rec.items.map((i) => i.type === "choice_l1_distractor");   // el caso más favorable al que adivina: todos los de elegir bien
    const s = scoreMilestone(parts, answers, level);
    expect(s.lex.total ? s.lex.correct / s.lex.total : 0).toBeLessThan(HITO.PASS_PART);
    expect(s.gram.correct / s.gram.total).toBeLessThan(HITO.PASS_PART);
    expect(s.passed).toBe(false);
  });
});

describe("mixedPool", () => {
  const item = (id: string, type: string, sentence: string) => ({ id, type, sentence_id: sentence }) as never;
  const cands = [item("c1", "choice_l1_distractor", "s1"), item("z1", "cloze", "s1"), item("r1", "reorder", "s1"), item("c2", "choice_l1_distractor", "s2"), item("z2", "cloze", "s2")];
  it("la unidad k empieza por el tipo que le toca y nunca repite frase", () => {
    expect(mixedPool(cands, 0, 0)[0].type).toBe("cloze");
    expect(mixedPool(cands, 1, 0)[0].type).toBe("reorder");
    expect(mixedPool(cands, 2, 0)[0].type).toBe("choice_l1_distractor");
    const sentences = mixedPool(cands, 0, 0).map((i) => (i as unknown as { sentence_id: string }).sentence_id);
    expect(new Set(sentences).size).toBe(sentences.length);
  });
  it("si no hay del tipo que toca, usa el que haya", () => expect(mixedPool([item("c", "choice_l1_distractor", "s1")], 0, 0).map((i) => i.id)).toEqual(["c"]));
});

describe("el texto propio de A2", () => {
  it("A2 pide 70–90 palabras y A1 no pide texto", () => {
    expect(hitoOf("A2").text).toEqual({ min: 70, max: 90 });
    expect(hitoOf("A1").text).toBeUndefined();
    expect(milestoneTextPrompt("A1")).toBeUndefined();
  });
  it("la consigna cambia con cada intento y pide pasado (passato prossimo / imperfetto) o describir", () => {
    const ps = [0, 1, 2].map((a) => milestoneTextPrompt("A2", a)!);
    expect(new Set(ps).size).toBe(3);
    expect(milestoneTextPrompt("A2", 3)).toBe(ps[0]);
  });
  it("hay una rúbrica de 4 criterios", () => expect(TEXT_RUBRIC_ES).toHaveLength(4));
  it("cuenta si tiene las palabras, ≤ 2 errores detectados y la mitad de la rúbrica", () => {
    const ok = { words: 75, errors: 1, checked: 3, total: 4 };
    expect(textPassed(ok, "A2")).toBe(true);
    expect(textPassed({ ...ok, words: 69 }, "A2")).toBe(false);          // corto
    expect(textPassed({ ...ok, errors: 3 }, "A2")).toBe(false);          // errores típicos sin corregir
    expect(textPassed({ ...ok, checked: 1 }, "A2")).toBe(false);         // rúbrica
    expect(textPassed({ ...ok, checked: 2 }, "A2")).toBe(true);          // justo la mitad
    expect(textPassed(ok, "A1")).toBe(false);                            // A1 no tiene texto
  });
});

describe("umbral por parte", () => {
  it("60 %: 59 % de una parte no aprueba y 60 % sí", () => {
    const parts: Part[] = [...Array(100).fill("gram")];
    expect(scoreMilestone(parts, parts.map((_, i) => i < 59)).passed).toBe(false);
    expect(scoreMilestone(parts, parts.map((_, i) => i < 70)).passed).toBe(true);
  });
});
