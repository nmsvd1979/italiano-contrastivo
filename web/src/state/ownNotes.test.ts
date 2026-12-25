import { describe, expect, it } from "vitest";
import sentences from "../../public/content/sentences.json";
import verbs from "../../public/content/verbs.json";
import type { VerbsDoc } from "./verbs";
import cards from "../../public/content/lesson_cards.json";
import { diagnose, lessonError } from "./diagnose";
import { ownNotes } from "./ownNotes";

describe("«Ahora tú»: la app avisa del error de la lección sin IA", () => {
  it.each([
    ["Buonanotte, professoressa! Come stai?", "buonasera"], ["Ieri ho mangiado la pizza e ho dormido.", "mangiato"], ["Ieri ho andato al cinema.", "sono"],
    ["Me sveglio alle sette.", "Mi sveglio"], ["La farmacia è accanto di la banca.", "accanto a"], ["Il bar è di fronte del parco.", "di fronte al"], ["Ho chieduto il conto.", "chiesto"],
  ])("%s", (text, good) => expect(ownNotes(text).join(" ")).toContain(good));
  it("ninguna oración del paquete ni modelo de lección sale marcada", () => {
    for (const s of sentences as { it: string }[]) expect(ownNotes(s.it), s.it).toEqual([]);
    for (const c of Object.values(cards as unknown as Record<string, { model?: { it: string } }>)) if (c?.model) expect(ownNotes(c.model.it), c.model.it).toEqual([]);
  }, 180_000);   // recorre todas las frases de la app: con el computador ocupado, 20 s no alcanzan
});

describe("nunca sugiere un participio inventado (docs/loop/ronda-03-profesor.md)", () => {
  const doc = verbs as unknown as VerbsDoc;
  it.each([["vendido", "venduto"], ["ricevido", "ricevuto"], ["bevido", "bevuto"], ["chiedido", "chiesto"], ["dormido", "dormito"], ["finido", "finito"], ["mangiado", "mangiato"]])("%s", (bad, good) => {
    const n = ownNotes(`Ieri ho ${bad}.`, doc).join(" ");
    expect(n.match(/se dice «(.+?)»/)?.[1] ?? good).toBe(good);
  });
  it("todo participio que sugiere está en la tabla de verbos", () => {
    for (const v of doc.verbs) for (const e of ["ado", "ido"]) {
      const m = ownNotes(`Ho ${v.inf.slice(0, -3)}${e} ieri.`, doc).join(" ").match(/se dice «(.+?)»/);
      if (m && !(e === "ado" && !v.inf.endsWith("are"))) expect(doc.verbs.map((x) => x.participio), `${v.inf} ${e} → ${m[1]}`).toContain(m[1]);
    }
  });
});

describe("la pista nombra el error", () => {
  it.each([
    ["regalado", "regalato", "-ado"], ["finido", "finito", "-ido"], ["a la", "alla", "se juntan"],
  ])("%s → %s", (said, target, note) => { const t = lessonError(said, { target }); expect(t).toContain(note); expect(t).not.toContain(`«${target}»`); });
  it("participio irregular", () => expect(lessonError("chieduto", { target: "chiesto", verbs: { verbs: [{ inf: "chiedere", participio: "chiesto" }] } as never })).toContain("chiedere"));
  it("un sinónimo no se llama error y el sujeto de cortesía al final no sobra", () => {
    expect(diagnose("Sono restato a casa tutto il giorno.", "Sono rimasto a casa tutto il giorno.").join(" ")).not.toMatch(/no va aquí/);
    expect(diagnose("Buongiorno, come si chiama Lei?", "Buongiorno, come si chiama?")).toEqual([]);
  });
});

it("«di fronte di la scuola» da un solo aviso, con la forma correcta", () => {
  const n = ownNotes("Il bar è di fronte di la scuola.");
  expect(n).toHaveLength(1); expect(n[0]).toContain("di fronte alla"); expect(n[0]).not.toContain("«della»");
  expect(ownNotes("Il bar è accanto a il parco.")[0]).toContain("accanto al");
});
