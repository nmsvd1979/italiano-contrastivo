import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Course, Reading, Speaking } from "../content/load";
import { dialogueSteps, keyPhrases, phraseSteps, PHRASES_MAX } from "./phraseLesson";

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
  it("mide: cuántos módulos tienen lección de frases", () => {
    const withLesson = course.modules!.filter((m) => phraseSteps(keyPhrases(m, entry(m.id), speaking), entry(m.id)).length > 0);
    console.log(`módulos con frases clave: ${withLesson.length} de ${course.modules!.length}; sin: ${course.modules!.filter((m) => !withLesson.includes(m)).map((m) => m.id).join(", ")}`);
    expect(withLesson.length).toBeGreaterThanOrEqual(12);
  });
});
