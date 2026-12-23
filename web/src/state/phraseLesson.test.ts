import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Course, Reading, Speaking } from "../content/load";
import { answerSteps, asks, dialogueSteps, keyPhrases, nearSame, phraseSteps, PHRASES_MAX } from "./phraseLesson";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const course: Course = read("course.json"), readings: Reading[] = read("readings.json"), speaking: Speaking = read("speaking.json");
const entry = (id: string) => readings.find((r) => r.id === course.modules!.find((m) => m.id === id)!.entry_reading)!;
const mod = (id: string) => course.modules!.find((m) => m.id === id)!;

describe("frases clave del módulo", () => {
  it("salen del cuadro de frases del módulo y de las líneas cortas de su diálogo, sin repetir ni pasar de 8", () => {
    const p = keyPhrases(mod("m01"), entry("m01"), speaking);
    expect(p.length).toBeGreaterThanOrEqual(4);
    expect(p.length).toBeLessThanOrEqual(PHRASES_MAX);
    expect(new Set(p.map((x) => x.it)).size).toBe(p.length);
    const known = new Set([...speaking.phrases!.groups.flatMap((g) => g.items.map((x) => x.it)), ...entry("m01").sentences.map((x) => x.it)]);
    expect(p.every((x) => known.has(x.it) && x.es)).toBe(true);   // nada escrito aquí: todo viene del contenido publicado
  });
  it("cada frase se presenta y después se pregunta, con la respuesta entre tres opciones distintas", () => {
    const steps = phraseSteps(keyPhrases(mod("m01"), entry("m01"), speaking), entry("m01"));
    expect(steps[0].kind).toBe("card");
    for (const s of steps) if (s.kind !== "card") {
      expect(new Set(s.options).size).toBe(s.options.length);
      expect(s.options.length).toBe(3);
      expect(s.options).toContain(s.kind === "meaning" ? s.phrase.es : s.kind === "say" ? s.phrase.it : s.right.it);
    }
  });
  it("«completa el diálogo» pregunta la respuesta real de la otra persona", () => {
    const r = entry("m01"), d = dialogueSteps(r);
    expect(d.length).toBeGreaterThan(0);
    for (const s of d) if (s.kind === "dialogue") {
      const at = r.sentences.findIndex((x) => x.it === s.right.it);
      expect(r.sentences[at - 1].it).toBe(s.context[s.context.length - 1].it);
      expect(r.sentences[at - 1].speaker).not.toBe(s.speaker);
    }
  });
  it("«Come sta?» no marca como error otra respuesta que también vale (Non c'è male / Abbastanza bene)", () => {
    const state = /\b(bene|benissimo|male)\b/i;
    let checked = 0;
    for (const m of course.modules!) for (const s of dialogueSteps(entry(m.id))) {
      if (s.kind !== "dialogue") continue;
      const wrong = s.options.filter((o) => o !== s.right.it), last = s.context[s.context.length - 1];
      checked++;
      expect(last.speaker, `${m.id}: ${last.it}`).toBeTruthy();   // tras el narrador no hay qué responder
      expect(wrong.some((o) => nearSame(o, s.right.it) || nearSame(o, last.it)), `${m.id}: ${s.right.it}`).toBe(false);
      if (state.test(s.right.it)) expect(wrong.filter((o) => state.test(o)), `${m.id}: ${s.right.it}`).toEqual([]);
      if (/grazie/i.test(s.right.it)) expect(wrong.filter((o) => /grazie/i.test(o)), `${m.id}: ${s.right.it}`).toEqual([]);
    }
    expect(checked).toBeGreaterThan(35);
  });
  it("mide: cuántos módulos tienen lección de frases", () => {
    const withLesson = course.modules!.filter((m) => phraseSteps(keyPhrases(m, entry(m.id), speaking), entry(m.id)).length > 0);
    console.log(`módulos con frases clave: ${withLesson.length} de ${course.modules!.length}; sin: ${course.modules!.filter((m) => !withLesson.includes(m)).map((m) => m.id).join(", ")}`);
    expect(withLesson.length).toBeGreaterThanOrEqual(12);
  });
});

describe("pregunta → respuesta", () => {
  const answers: Record<string, { it: string; es: string; authored: boolean; review: string }> = JSON.parse(readFileSync("public/content/speaking_answers.json", "utf8"));
  it("cada pregunta del banco tiene su respuesta marcada como texto propio y pendiente de revisión", () => {
    const ids = speaking.interview!.questions.map((q) => q.id);
    expect(ids.every((id) => answers[id])).toBe(true);
    expect(Object.values(answers).every((a) => a.authored && a.review === "needs_review")).toBe(true);
  });
  it("cada módulo con preguntas ofrece hasta 3 pasos: la respuesta correcta entre tres opciones, todas del banco de respuestas", () => {
    for (const m of course.modules!) {
      const steps = answerSteps(m, speaking, answers);
      const bank = new Set(speaking.interview!.questions.map((q) => answers[q.id].it));
      expect(steps.length).toBeLessThanOrEqual(3);
      for (const st of steps) {
        if (st.kind !== "answer") throw new Error("paso inesperado");
        expect(st.options).toHaveLength(3);
        expect(st.options).toContain(st.right.it);
        expect(st.options.every((o) => bank.has(o))).toBe(true);
      }
    }
  });
  it("ninguna opción incorrecta comparte una palabra de contenido con la pregunta (no puede responderla también)", () => {
    const norm = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const words = (t: string) => new Set(norm(t).match(/[a-z]{4,}/g) ?? []);
    let checked = 0;
    for (const m of course.modules!) for (const st of answerSteps(m, speaking, answers)) {
      if (st.kind !== "answer") continue;
      const q = words(st.question.it);
      for (const o of st.options.filter((x) => x !== st.right.it)) { checked++; expect([...words(o)].some((w) => q.has(w)), o).toBe(false); }
    }
    expect(checked).toBeGreaterThan(20);
  });
  it("ninguna opción incorrecta viene de una pregunta que pide lo mismo", () => {
    const from = new Map<string, string[]>();
    for (const q of speaking.interview!.questions) from.set(answers[q.id].it, [...(from.get(answers[q.id].it) ?? []), q.it]);
    for (const m of course.modules!) for (const at of [0, 3]) for (const st of answerSteps(m, speaking, answers, at)) {
      if (st.kind !== "answer") continue;
      const mine = asks(st.question.it);
      for (const o of st.options.filter((x) => x !== st.right.it)) expect(from.get(o)!.some((q) => ![...asks(q)].some((k) => mine.has(k))), `${st.question.it} / ${o}`).toBe(true);
    }
  });
  it("el calentamiento del Cierre trae 3 preguntas y empieza por las que la Entrada no mostró", () => {
    for (const m of course.modules!) {
      const entrada = answerSteps(m, speaking, answers).map((s) => (s.kind === "answer" ? s.question.it : ""));
      const warm = answerSteps(m, speaking, answers, 3).map((s) => (s.kind === "answer" ? s.question.it : ""));
      if (!entrada.length) continue;
      expect(warm, m.id).toHaveLength(3);
      expect(entrada.includes(warm[0]), m.id).toBe(false);
      expect(new Set(warm).size, m.id).toBe(3);
    }
  });
  it("sin respuestas cargadas no hay pasos (la lección sigue sin ellas)", () => {
    expect(answerSteps(mod("a2m01"), speaking, undefined)).toEqual([]);
  });
  it("se añaden al final de las frases clave", () => {
    const m = mod("m01");
    const steps = phraseSteps(keyPhrases(m, entry("m01"), speaking), entry("m01"), answerSteps(m, speaking, answers));
    expect(steps[steps.length - 1].kind).toBe("answer");
  });
});
