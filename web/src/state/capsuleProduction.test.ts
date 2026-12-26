// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { PackSentence } from "../content/load";
import type { Capsule } from "../generated/capsule";
import type { Item } from "../generated/item";
import { asProduction, withProduction } from "./capsuleProduction";

const dir = join(__dirname, "../../public/content");
const capsules: Capsule[] = JSON.parse(readFileSync(join(dir, "capsules.json"), "utf8"));
const sentences = new Map((JSON.parse(readFileSync(join(dir, "sentences.json"), "utf8")) as PackSentence[]).map((s) => [s.id, s]));

describe("withProduction: la mitad de la práctica de la lección se pide escribiendo", () => {
  it("en las 107 lecciones reales: posiciones 2, 4 y 6 escritas, el resto como estaba, mismo largo", () => {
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
  it("es determinista (un avance a medias se puede retomar) y no toca la lección publicada", () => {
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
    // Con palabras de la regla, tres de los seis ejercicios son esas; el total no cambia, para poder retomar un paso a medias.
    const words = ["burro", "torta", "latte", "uovo"].map((w) => ({ id: `word_${w}`, type: "translate_es_it", source_es: w, accepted_it: [w] })) as unknown as Item[], mixed = withProduction(c, sentences, words).retrieval;
    expect(mixed.length).toBe(c.retrieval.length);
    expect(mixed.filter((i) => i.id.startsWith("word_")).length).toBe(3);
  });
  it("los ids no se repiten dentro de la lección", () => {
    for (const c of capsules) expect(new Set(withProduction(c, sentences).retrieval.map((i) => i.id)).size).toBe(c.retrieval.length);
  });
});

describe("asProduction: cada tercera repetición de un tema se pide escribiendo", () => {
  const item = { id: "it_x", type: "cloze", sentence_id: [...sentences.keys()][0], target_error_codes: ["ERR_X"] };
  it("una de cada dos repeticiones se escribe: reps 0, 2, 4 → como estaba; reps 1, 3, 5 → escribir", () => {
    for (const r of [0, 2, 4]) expect(asProduction(item, r, sentences)).toBe(item);
    for (const r of [1, 3, 5]) expect(asProduction(item, r, sentences).type).toBe("translate_es_it");
  });
  it("sin frase conocida no inventa nada", () => {
    const sin = { id: "it_y", type: "cloze", target_error_codes: ["ERR_X"] };
    expect(asProduction(sin, 2, sentences)).toBe(sin);
  });
});

describe("relleno del repaso: más producción", () => {
  it("uno de cada dos ejercicios de elegir se pide escribiendo; los huecos no cambian", async () => {
    const { fillerShown } = await import("./capsuleProduction");
    const s = { id: "s1", it: "Abito a Roma.", es: "Vivo en Roma." } as PackSentence;
    const map = new Map([["s1", s]]);
    const choice = { id: "c", type: "choice_l1_distractor", sentence_id: "s1", target_error_codes: ["X"], options: [] } as unknown as Item;
    const cloze = { id: "z", type: "cloze", sentence_id: "s1" } as unknown as Item;
    expect(fillerShown(choice, 0, map)).toBe(choice);
    expect(fillerShown(choice, 1, map).type).toBe("translate_es_it");
    expect(fillerShown(cloze, 1, map)).toBe(cloze);
  });
});

describe("«Corrige el error» en las lecciones", () => {
  const fixes = capsules.flatMap((c) => withProduction(c, sentences).retrieval.filter((it) => "fix_wrong" in it).map((it) => ({ c, it: it as unknown as { fix_wrong: string; accepted_it: string[]; id: string } })));
  it("muchas lecciones de gramática traen una frase con el error típico para corregir", () => {
    expect(new Set(fixes.map((f) => f.c.id)).size).toBeGreaterThanOrEqual(30);
  });
  it("la frase mostrada es de verdad errónea: no coincide con ninguna respuesta aceptada, y en vocabulario es una forma mal hecha («quanto acqua»), no otra palabra", () => {
    for (const { c, it } of fixes) {
      expect(it.accepted_it, it.id).not.toContain(it.fix_wrong);
      const kind = c.retrieval.flatMap((x) => (x as { options?: { text: string; distractor_kind?: string }[] }).options ?? []).find((o) => o.text === it.fix_wrong)?.distractor_kind;
      if (c.target_error_codes[0].startsWith("ERR_VOC_")) expect(["morphological", "hypercorrection"], c.id).toContain(kind);   // otra palabra no es un error que se vea en la frase
    }
  });
});
