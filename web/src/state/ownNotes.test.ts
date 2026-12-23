import { describe, expect, it } from "vitest";
import sentences from "../../public/content/sentences.json";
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
