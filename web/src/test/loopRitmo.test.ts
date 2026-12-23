// Medida D de la vara del loop (docs/loop/vara.md): repetición y ritmo de cada lección, con el contenido real y las mismas
// funciones que usa la app. Solo corre a pedido:  LOOP_MEDIR=ruta/salida.json npx vitest run src/test/loopRitmo.test.ts
import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ContentPack, Unit } from "../content/load";
import type { Item } from "../generated/item";
import { stepsFor } from "../state/course";
import { meaningQuestions, noticeCards, practiceDictations, practiceItems, stepSeconds, testItems, unitSentences, voiceItems, type PracticeOrder } from "../state/steps";
import { withDictations } from "../ui/StepScreen";
import { fromDictations, fromItems } from "../ui/ItemRunner";
import { readItems } from "./realPack";

const out = process.env.LOOP_MEDIR;
/** LOOP_ORDEN=bloques mide el otro camino de orden de la práctica (el que usa la app es «trenzado»). */
const order = (process.env.LOOP_ORDEN ?? "trenzado") as PracticeOrder;
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const sid = (it: Item) => (it as Item & { sentence_id?: string }).sentence_id ?? "";
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const round1 = (x: number) => Math.round(x * 10) / 10;

/** Secuencia de la lección: [tipo de ejercicio, id de la frase] en el orden en que la app los presenta. */
function sequence(u: Unit, pack: ContentPack): [string, string][] {
  const seq: [string, string][] = [];
  const cap = pack.capsules.find((c) => c.target_error_codes[0] === u.codes[0]);
  for (const step of stepsFor(u)) {
    if (step === "descubre") {
      const cards = noticeCards(u, pack);
      for (const c of cards) seq.push(["fijate", c.sentence.id]);
      for (const q of meaningQuestions(cards, unitSentences(u, pack))) seq.push(["significado", q.sentence.id]);
    } else if (step === "palabras") for (const w of u.words ?? []) seq.push(["palabra", `w:${typeof w === "string" ? w : JSON.stringify(w).slice(0, 40)}`]);
    else if (step === "capsula") for (const it of cap?.retrieval ?? []) seq.push([`capsula:${(it as Item).type ?? "?"}`, sid(it as Item)]);
    else if (step === "practica") for (const r of withDictations(fromItems(practiceItems(u, pack, {}, undefined, 1, order)), fromDictations(practiceDictations(u, pack)))) seq.push(r.dictation ? ["dictation", r.dictation.id] : [r.item?.type ?? "?", sid(r.item!)]);
    else if (step === "dilo") seq.push(["dilo", ""]);
    else if (step === "practica2") for (const it of practiceItems(u, pack, {}, undefined, 2, order)) seq.push([it.type ?? "?", sid(it)]);
    else if (step === "escucha") for (const v of voiceItems(u, pack)) seq.push([v.kind, v.sentence.id]);
    else if (step === "prueba") for (const it of testItems(u, pack)) seq.push([`prueba:${it.type ?? "?"}`, sid(it)]);
  }
  return seq;
}

describe.skipIf(!out)("loop · medida D: repetición y ritmo por lección", () => {
  it("mide todas las lecciones de A1 y A2 que están en un módulo", () => {
    const pack = { capsules: read("capsules.json"), itemsByCode: readItems(), lexemes: read("lexemes.json"), sentences: read("sentences.json"), manifest: read("manifest.json"), course: read("course.json"), readings: read("readings.json"), readingItems: read("reading_items.json") } as ContentPack;
    const inModule = new Set((pack.course.modules ?? []).flatMap((m) => m.units));
    const rows = pack.course.units.filter((u) => inModule.has(u.id) && /^A[12]/.test(u.level)).map((u) => {
      const seq = sequence(u, pack);
      const perSentence = new Map<string, number>();
      for (const [, id] of seq) if (id && !id.startsWith("w:")) perSentence.set(id, (perSentence.get(id) ?? 0) + 1);
      const counts = [...perSentence.values()];
      let run = 0, longest = 0, last = "";
      for (const [type] of seq) { run = type === last ? run + 1 : 1; last = type; longest = Math.max(longest, run); }
      // D3b (agregada en la ronda 1, no reemplaza a D3): la racha más larga DENTRO de la práctica, que es donde se elige el orden.
      const prac = withDictations(fromItems(practiceItems(u, pack, {}, undefined, 1, order)), fromDictations(practiceDictations(u, pack))).map((r) => (r.dictation ? "dictation" : r.item?.type ?? "?"));
      let prun = 0, plong = 0, plast = "";
      for (const t of prac) { prun = t === plast ? prun + 1 : 1; plast = t; plong = Math.max(plong, prun); }
      const minutes = stepsFor(u).reduce((a, s) => a + stepSeconds(u, s, pack), 0) / 60;
      return {
        id: u.id, level: u.level.slice(0, 2), title: u.title, steps: stepsFor(u).length, exercises: seq.length, minutes: round1(minutes),
        sentences: counts.length, repeatAvg: round1(counts.reduce((a, b) => a + b, 0) / Math.max(1, counts.length)), repeatMax: Math.max(0, ...counts),
        seenTwicePlus: counts.filter((c) => c >= 2).length, types: new Set(seq.map(([t]) => t.replace(/^(prueba|capsula):/, ""))).size, longestRun: longest, practiceRun: plong, practiceSize: prac.length, words: (u.words ?? []).length,
      };
    });
    const level = (lv: string) => {
      const r = rows.filter((x) => x.level === lv);
      const col = (k: "exercises" | "minutes" | "repeatAvg" | "repeatMax" | "types" | "longestRun" | "steps" | "practiceRun" | "practiceSize" | "words") => r.map((x) => x[k]);
      return {
        lessons: r.length, totalHours: round1(r.reduce((a, x) => a + x.minutes, 0) / 60),
        D1_repeatAvg_median: median(col("repeatAvg")), D1_repeatMax_max: Math.max(...col("repeatMax")), D1_repeatMax_median: median(col("repeatMax")),
        D2_exercises_median: median(col("exercises")), D2_exercises_max: Math.max(...col("exercises")), D2_minutes_median: median(col("minutes")), D2_minutes_max: Math.max(...col("minutes")),
        D3_types_median: median(col("types")), D3_longestRun_median: median(col("longestRun")), D3_longestRun_max: Math.max(...col("longestRun")), steps_median: median(col("steps")), D3b_practiceRun_median: median(col("practiceRun")), D3b_practiceRun_max: Math.max(...col("practiceRun")), practiceSize_median: median(col("practiceSize")), words_max: Math.max(...col("words")),
      };
    };
    const result = { A1: level("A1"), A2: level("A2"), rows };
    expect(rows.length).toBeGreaterThan(0);
    writeFileSync(out!, JSON.stringify(result, null, 1));
  });
});
