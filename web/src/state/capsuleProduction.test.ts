// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { PackSentence } from "../content/load";
import type { Capsule } from "../generated/capsule";
import { asProduction, withProduction } from "./capsuleProduction";

const dir = join(__dirname, "../../public/content");
const capsules: Capsule[] = JSON.parse(readFileSync(join(dir, "capsules.json"), "utf8"));
const sentences = new Map((JSON.parse(readFileSync(join(dir, "sentences.json"), "utf8")) as PackSentence[]).map((s) => [s.id, s]));

describe("withProduction: la mitad de la práctica de la cápsula se pide escribiendo", () => {
  it("en las 107 cápsulas reales: posiciones 2, 4 y 6 escritas, el resto como estaba, mismo largo", () => {
    for (const c of capsules) {
      const d = withProduction(c, sentences);
      expect(d.retrieval).toHaveLength(c.retrieval.length);
      d.retrieval.forEach((it, i) => {
        if (i % 2 === 0) expect(it, `${c.id}[${i}]`).toBe(c.retrieval[i]);
        else {
          expect(it.type, `${c.id}[${i}]`).toBe("translate_es_it");
          const s = sentences.get((c.retrieval[i] as { sentence_id: string }).sentence_id)!;
          expect((it as { source_es: string }).source_es).toBe(s.es);
          expect((it as { accepted_it: string[] }).accepted_it).toContain(s.it);
        }
      });
    }
  });
  it("es determinista (un avance a medias se puede retomar) y no toca la cápsula publicada", () => {
    const c = capsules[0];
    const before = JSON.stringify(c);
    expect(JSON.stringify(withProduction(c, sentences))).toBe(JSON.stringify(withProduction(c, sentences)));
    expect(JSON.stringify(c)).toBe(before);
  });
  it("una frase sin traducción o desconocida se deja como estaba", () => {
    const c = capsules[0];
    const sinEs = new Map(sentences);
    const sid = (c.retrieval[1] as { sentence_id: string }).sentence_id;
    sinEs.set(sid, { ...sentences.get(sid)!, es: "" });
    expect(withProduction(c, sinEs).retrieval[1]).toBe(c.retrieval[1]);
    expect(withProduction(c, new Map()).retrieval).toEqual(c.retrieval);
  });
  it("los ids no se repiten dentro de la cápsula", () => {
    for (const c of capsules) expect(new Set(withProduction(c, sentences).retrieval.map((i) => i.id)).size).toBe(c.retrieval.length);
  });
});

describe("asProduction: cada tercera repetición de un tema se pide escribiendo", () => {
  const item = { id: "it_x", type: "cloze", sentence_id: [...sentences.keys()][0], target_error_codes: ["ERR_X"] };
  it("reps 0, 1 → como estaba; reps 2 → escribir; reps 3, 4 → como estaba; reps 5 → escribir", () => {
    expect(asProduction(item, 0, sentences)).toBe(item);
    expect(asProduction(item, 1, sentences)).toBe(item);
    expect(asProduction(item, 2, sentences).type).toBe("translate_es_it");
    expect(asProduction(item, 3, sentences)).toBe(item);
    expect(asProduction(item, 4, sentences)).toBe(item);
    expect(asProduction(item, 5, sentences).type).toBe("translate_es_it");
  });
  it("sin frase conocida no inventa nada", () => {
    const sin = { id: "it_y", type: "cloze", target_error_codes: ["ERR_X"] };
    expect(asProduction(sin, 2, sentences)).toBe(sin);
  });
});
