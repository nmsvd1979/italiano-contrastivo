import { describe, expect, it } from "vitest";
import type { Unit } from "../content/load";
import { wordStats } from "./words";

const unit = (id: string, forms: string[]): Unit => ({ id, words: forms.map((form) => ({ form, gloss: form })) }) as unknown as Unit;
const card = (kind: string, ref: string, reps: number) => ({ subject: { kind, ref }, fsrs: { reps } });

describe("wordStats", () => {
  it("cuenta solo las tarjetas de palabra y no repite una palabra que sale en dos unidades", () => {
    const units = [unit("u1", ["casa", "cane"]), unit("u2", ["cane", "gatto"])];
    const cards = [card("lexeme", "w:casa", 3), card("lexeme", "w:cane", 1), card("lexeme", "ff_burro", 5), card("capsule", "c01", 4)];
    expect(wordStats(cards, units)).toEqual({ started: 2, firm: 1, total: 3 });
  });
});
