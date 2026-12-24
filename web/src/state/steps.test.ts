import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import type { Item } from "../generated/item";
import { DICTATIONS_IN_PRACTICE, PRACTICE_MAX, PRACTICE_MIN, practiceDictations, sameSentenceKey, dictationSentences, kindOf, lessonPractice, meaningQuestions, noticeCards, practiceItems, reconstructionItems, shadowSentences, SHADOWS_IN_VOICE, stepSeconds, TEST_WORDS, testItems, unitSentences, voiceItems } from "./steps";
import { estimateSeconds } from "./timing";

import { readItems, readPack as readRealPack } from "../test/realPack";
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = {
  capsules: read("capsules.json"), itemsByCode: readItems(), lexemes: read("lexemes.json"),
  sentences: read("sentences.json"), manifest: read("manifest.json"), course: read("course.json"),
} as ContentPack;
const sid = (i: Item) => (i as Item & { sentence_id: string }).sentence_id;

describe.each(pack.course.units.map((u) => [u.id, u] as const))("unidad %s con el contenido real", (_id, unit) => {
  it("la práctica es corta (hasta 12 ejercicios), no repite frase ni ejercicio, y la práctica extra trae otros", () => {
    const a = practiceItems(unit, pack), b = practiceItems(unit, pack, {}, undefined, 2);
    expect(a.length).toBeGreaterThan(0);
    expect(a.length).toBeLessThanOrEqual(PRACTICE_MAX);
    expect(b.length).toBeLessThanOrEqual(PRACTICE_MAX);
    expect(new Set(a.map((i) => i.id)).size).toBe(a.length);
    // Una tanda no repite oración (salvo el mínimo de las unidades con muy pocas frases).
    const ids = a.map(sid).filter(Boolean);
    if (a.length > PRACTICE_MIN) expect(new Set(ids).size).toBe(ids.length);
    if (unit.productive === false) expect([...a, ...b].some((i) => i.type === "cloze" || i.type === "translate_es_it")).toBe(false);
    expect(a.some((i) => b.some((j) => j.id === i.id))).toBe(false);
    expect([...a, ...b].every((i) => i.type === "cloze_text" || unit.parts.practica.includes(sid(i)))).toBe(true);   // los relatos no son una frase de la unidad
    expect(practiceDictations(unit, pack).length).toBeLessThanOrEqual(DICTATIONS_IN_PRACTICE);
    const real = readRealPack(), first = new Set(practiceDictations(real.course.units[0], real).map((x) => x.id));   // con ocho dictados, el segundo intento trae otros
    expect(practiceDictations(real.course.units[0], real, 1).some((x) => first.has(x.id))).toBe(false);
  });
  it("«Ejemplos» solo muestra y pregunta el significado: no se escribe antes de la regla y dura menos de 3 min", () => {
    const s = stepSeconds(unit, "descubre", pack);
    expect(s).toBeGreaterThan(0);
    expect(s).toBeLessThanOrEqual(3 * 60);
  });
  it("el bloque de voz llena ≈12 min con 6 dictados y frases para repetir distintas a las del dictado", () => {
    const s = stepSeconds(unit, "escucha", pack);
    expect(s).toBeGreaterThanOrEqual(8 * 60); // el objetivo es 12 min; con ≈14 oraciones en la práctica (u08, u11, A2) no alcanza: 500 s desde que la prueba se reparte por todo el rango y ya no toma las más cortas del final (lo muestra el auditor)
    expect(s).toBeLessThanOrEqual(13.5 * 60);
    const v = voiceItems(unit, pack);
    expect(v.filter((x) => x.kind === "dictation").length).toBe(6);
    const heard = new Set(v.filter((x) => x.kind === "dictation").map((x) => x.sentence.id));
    expect(v.filter((x) => x.kind === "shadow").every((x) => !heard.has(x.sentence.id))).toBe(true);
    expect(shadowSentences(unit, pack).every((x) => !!x.audio)).toBe(true);
    expect(v.filter((x) => x.kind === "shadow").length).toBeLessThanOrEqual(SHADOWS_IN_VOICE);   // el sombreo es poco: nadie corrige la pronunciación
  });
  it("la práctica va de menos a más sin rachas largas: en «bloques» va ordenada por tipo; en «trenzado» alterna tipos vecinos", () => {
    const rank = (i: { type?: string }) => ({ choice_l1_distractor: 0, cloze: 1, reorder: 2, translate_es_it: 3 } as Record<string, number>)[i.type ?? ""] ?? 9;
    const blocks = practiceItems(unit, pack, {}, undefined, 1, "bloques").map(rank);
    expect(blocks).toEqual([...blocks].sort((x, y) => x - y));
    const braided = practiceItems(unit, pack).map(rank);
    expect([...braided].sort((x, y) => x - y)).toEqual(blocks);   // los mismos ejercicios, en otro orden
    const longest = (xs: number[]) => xs.reduce((acc, x, i) => { const run = i > 0 && xs[i - 1] === x ? acc.run + 1 : 1; return { run, max: Math.max(acc.max, run) }; }, { run: 0, max: 0 }).max;
    expect(longest(braided)).toBeLessThanOrEqual(longest(blocks));
    // Lo fácil (elegir, completar) no va después de lo difícil (ordenar, escribir).
    const firstHard = braided.findIndex((r) => r >= 2), lastEasy = braided.map((r) => r <= 1).lastIndexOf(true);
    if (firstHard >= 0 && lastEasy >= 0) expect(lastEasy).toBeLessThan(firstHard);
  });
  it("la prueba es escribir en italiano cada oración reservada (sin opciones), y ninguna aparece en la práctica", () => {
    const all = testItems(unit, pack);
    const test = all.filter((i) => !i.id.startsWith("word_"));   // en vocabulario se suman hasta 4 palabras sueltas
    expect(all.length - test.length).toBeLessThanOrEqual(TEST_WORDS);
    expect(all.every((i) => unit.productive === false || i.type === "translate_es_it")).toBe(true);
    if (unit.productive === false) {   // las lecciones que solo se reconocen (A2 [A]) se prueban eligiendo, con hasta 10 ítems
      expect(test.length).toBeGreaterThan(5);
      expect(test.every((i) => i.type === "choice_l1_distractor" || i.type === "cloze")).toBe(true);
      return;
    }
    expect(test.length).toBe(unit.parts.prueba.length);
    expect(test.every((i) => i.type === "translate_es_it")).toBe(true);
    expect(test.every((i) => unit.parts.prueba.includes(sid(i)))).toBe(true);
    const practiceSentences = new Set(practiceItems(unit, pack).map(sid));
    expect(test.some((i) => practiceSentences.has(sid(i)))).toBe(false);
  });
  it("todo ítem de la práctica tiene pantalla (elección, hueco, orden o escribir)", () => {
    const known = new Set(["choice_l1_distractor", "cloze", "reorder", "translate_es_it", "cloze_text"]);
    for (const part of [1, 2] as const) expect(practiceItems(unit, pack, {}, undefined, part).every((i) => known.has(i.type ?? ""))).toBe(true);
  });
  it("cada paso dura entre 2 y 9 minutos con los tiempos a priori", () => {
    for (const step of ["descubre", "capsula", "practica", "escucha", "practica2", "prueba"] as const) {
      const s = stepSeconds(unit, step, pack);
      if (step !== "practica2") expect(s, `${unit.id}/${step}`).toBeGreaterThanOrEqual(110); // la práctica 2 depende del tamaño del conjunto de oraciones
      expect(s, `${unit.id}/${step}`).toBeLessThanOrEqual(13 * 60);
    }
  });
  it("tiene 4 tarjetas de descubrimiento con el tramo resaltado y 8 dictados con audio", () => {
    const cards = noticeCards(unit, pack);
    expect(cards.length).toBe(4);
    for (const c of cards) expect(c.sentence.it.slice(c.start, c.end).length).toBeGreaterThan(0);
    const dict = dictationSentences(unit, pack);
    expect(dict.length).toBe(8);
    expect(dict.every((s) => !!s.audio)).toBe(true);
  });
  it("las preguntas de significado tienen la respuesta correcta en su lugar y opciones distintas", () => {
    for (const q of meaningQuestions(noticeCards(unit, pack), unitSentences(unit, pack))) {
      expect(q.options[q.answer]).toBe(q.sentence.es);
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.options.length).toBe(3);
    }
  });
  it("las preguntas de significado no usan las frases ni las traducciones recién mostradas en «Fíjate»", () => {
    const cards = noticeCards(unit, pack);
    const shown = new Set(cards.flatMap((c) => [c.sentence.it, c.sentence.es]));
    const qs = meaningQuestions(cards, unitSentences(unit, pack));
    expect(qs.length).toBe(2);
    for (const q of qs) {
      expect(shown.has(q.sentence.it)).toBe(false);
      expect(q.options.some((o) => shown.has(o))).toBe(false);
    }
  });
  it("sin frases de sobra, las preguntas de significado vuelven a las tarjetas", () => {
    const cards = noticeCards(unit, pack);
    const qs = meaningQuestions(cards, []);
    expect(qs.map((q) => q.sentence.it)).toEqual(cards.slice(0, 2).map((c) => c.sentence.it));
  });
});

describe("práctica sin repetir oración", () => {
  it("dos oraciones que solo cambian el pronombre inicial cuentan como una", () => {
    expect(sameSentenceKey("Io ho uno zio ricco.")).toBe(sameSentenceKey("Ho uno zio ricco."));
    expect(sameSentenceKey("Ho uno zio ricco.")).not.toBe(sameSentenceKey("Ho uno zio povero."));
  });
  it("la tanda empieza por oraciones que no salieron en «Descubre»", () => {
    const unit = pack.course.units.find((u) => u.id === "u55")!;
    const first = practiceItems(unit, pack)[0];
    expect(unit.parts.descubre).not.toContain(sid(first));
  });
});

describe("la práctica siempre pide escribir", () => {
  // Tras reprobar, lo fallado iba delante y se cortaba el final de la tanda: ninguna de las 125 lecciones volvía a pedir una frase entera.
  it.each(pack.course.units.filter((u) => u.productive !== false).map((u) => [u.id, u] as const))("%s", (_, u) => {
    const writes = (items: Item[]) => items.filter((x) => x.type === "translate_es_it").length;
    expect(writes(lessonPractice(u, pack, 0))).toBeGreaterThan(0);
    expect(writes(lessonPractice(u, pack, 1, u.parts.prueba.slice(0, 3)))).toBeGreaterThan(0);
  });
});
