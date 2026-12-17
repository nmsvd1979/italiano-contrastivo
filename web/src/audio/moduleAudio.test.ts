// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { moduleAudioUrls, moduleTexts } from "./offline";

const read = (f: string) => JSON.parse(readFileSync(`public/${f}`, "utf8"));
const course = read("content/course.json"), sentences = read("content/sentences.json"), readings = read("content/readings.json");
const index = read("audio/index.json") as { id: string; text: string }[];

describe("audio de un módulo para usar sin conexión (3.12)", () => {
  it("reúne las frases de sus unidades y de sus textos, y cada una tiene su clip", async () => {
    const m = course.modules[0];
    const texts = moduleTexts(m, { course, sentences, readings });
    expect(texts.size).toBeGreaterThan(100);
    const urls = await moduleAudioUrls(texts, "/", async () => new Response(JSON.stringify(index)));
    expect(urls.length).toBeGreaterThan(texts.size * 0.9);   // casi todo tiene voz sintética (el resto usa la voz humana o del sistema)
    expect(urls.every((u) => /^\/audio\/tts\/[0-9a-f]{12}\.mp3$/.test(u))).toBe(true);
    expect(urls.length).toBeLessThan(index.length / 5);       // mucho menos que todo el audio
  });
});
