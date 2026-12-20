import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { drill, passato, sameForm, type VerbsDoc } from "./verbs";

const doc: VerbsDoc = JSON.parse(readFileSync("public/content/verbs.json", "utf8"));
const verb = (inf: string) => doc.verbs.find((v) => v.inf === inf)!;

describe("verbos", () => {
  it("cada verbo trae seis personas en presente, imperfetto y futuro, y su participio", () => {
    expect(doc.verbs.length).toBeGreaterThanOrEqual(50);
    for (const v of doc.verbs) {
      for (const t of ["presente", "imperfetto", "futuro", "condizionale"] as const) { expect(v.tenses[t]).toHaveLength(6); expect(v.tenses[t].every((f) => /^[a-zàèéìòù]+$/.test(f))).toBe(true); }
      expect(v.tenses.futuro[0].endsWith("ò")).toBe(true);
      expect(v.tenses.futuro[2].endsWith("à")).toBe(true);
      expect(v.participio).toBeTruthy();
      expect(v.tenses.condizionale[0].endsWith("ei")).toBe(true);   // io vorrei, parlerei
      expect(v.tenses.condizionale[2].endsWith("ebbe")).toBe(true);
    }
  });
  it("las formas de los verbos básicos son las esperadas", () => {
    expect(verb("essere").tenses.presente).toEqual(["sono", "sei", "è", "siamo", "siete", "sono"]);
    expect(verb("avere").tenses.presente).toEqual(["ho", "hai", "ha", "abbiamo", "avete", "hanno"]);
    expect(verb("parlare").tenses.presente).toEqual(["parlo", "parli", "parla", "parliamo", "parlate", "parlano"]);
    expect(verb("capire").tenses.presente[0]).toBe("capisco");
    expect(verb("parlare").group).toBe("-are");
    expect(verb("giocare").group).toBe("-are");   // giochi, giochiamo: ajuste de escritura, no irregularidad
    expect(verb("andare").irregular).toEqual([0, 1, 2, 5]);
    expect(verb("volere").tenses.condizionale).toEqual(["vorrei", "vorresti", "vorrebbe", "vorremmo", "vorreste", "vorrebbero"]);
    expect(verb("dimenticare").tenses.presente[1]).toBe("dimentichi");   // ajuste de escritura de los verbos nuevos (2026-12-21)
  });
  it("el passato prossimo usa avere o essere; con essere el participio concuerda", () => {
    expect(passato(verb("parlare"), doc.verbs)).toEqual(["ho parlato", "hai parlato", "ha parlato", "abbiamo parlato", "avete parlato", "hanno parlato"]);
    expect(passato(verb("andare"), doc.verbs)[0]).toBe("sono andato/a");
    expect(passato(verb("andare"), doc.verbs)[3]).toBe("siamo andati/e");
  });
  it("la tanda de conjugar no repite casilla y la corrección exige el acento", () => {
    const d = drill(doc.verbs.filter((v) => v.group === "-are"), "presente", 10, 3);
    expect(d).toHaveLength(10);
    expect(new Set(d.map((p) => `${p.verb.inf}:${p.person}`)).size).toBe(10);
    expect(d.every((p) => p.answer === p.verb.tenses.presente[p.person])).toBe(true);
    expect(sameForm(" Parlerò ", "parlerò")).toBe(true);
    expect(sameForm("parlero", "parlerò")).toBe(false);
  });
});
