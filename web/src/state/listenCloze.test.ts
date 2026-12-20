import { describe, expect, it } from "vitest";
import type { Item } from "../generated/item";
import { asListenCloze, fairListen, listenToCloze, misspell } from "./listenCloze";

const base = { id: "c1", requires_server: false, review_status: "validated" };
const listen = (right: string, ...wrong: string[]) => ({ ...base, type: "choice_l1_distractor", listen: true, prompt_es: "Escucha", options: [{ text: right, correct: true }, ...wrong.map((text) => ({ text, correct: false, distractor_kind: "different_word" }))] }) as unknown as Item;

describe("escucha y escribe", () => {
  it("convierte la palabra que cambia en el hueco y la deja como respuesta", () => {
    const c = listenToCloze(listen("Mia moglie è cinese.", "Mia moglie è francese.", "Mia moglie è inglese."))!;
    expect(c.type).toBe("cloze");
    expect(c.text).toBe("Mia moglie è ___.");
    expect(c.answers).toEqual(["cinese"]);
    expect(c.listen_text).toBe("Mia moglie è cinese.");
  });
  it("conserva el signo de cierre fuera del hueco y respeta el apóstrofo", () => {
    const c = listenToCloze(listen("Parlo l'inglese?", "Parlo l'italiano?"))!;
    expect(c.text).toBe("Parlo ___?");
    expect(c.answers).toEqual(["l'inglese"]);
  });
  it("no convierte si las falsas cambian más de una palabra o palabras distintas entre sí", () => {
    expect(listenToCloze(listen("Ho un cane nero.", "Ho un gatto bianco."))).toBeNull();
    expect(listenToCloze(listen("Ho un cane nero.", "Ho un gatto nero.", "Ho un cane bianco."))).toBeNull();
  });
  it("no convierte ejercicios que no son de escucha", () => {
    const noListen = { ...listen("Mia moglie è cinese.", "Mia moglie è francese."), listen: false } as Item;
    expect(listenToCloze(noListen)).toBeNull();
  });
  it("solo en práctica y uno de cada dos; en pruebas, siempre elegir", () => {
    const it = listen("Mia moglie è cinese.", "Mia moglie è francese.");
    expect(asListenCloze(it, 0, true).type).toBe("cloze");
    expect(asListenCloze(it, 1, true).type).toBe("choice_l1_distractor");
    expect(asListenCloze(it, 0, false).type).toBe("choice_l1_distractor");
  });
});

describe("escucha que el oído solo no resuelve", () => {
  const opt = (text: string, kind?: string) => ({ text, correct: !kind, ...(kind ? { distractor_kind: kind } : {}) });
  const item = (...options: ReturnType<typeof opt>[]) => ({ ...base, type: "choice_l1_distractor", listen: true, prompt_es: "Escucha", options }) as unknown as Item;
  it("si todas las falsas son otra palabra, se pide escribirla", () => {
    const f = fairListen(item(opt("Mia moglie è cinese."), opt("Mia moglie è francese.", "different_word"), opt("Mia moglie è inglese.", "different_word")));
    expect(f.type).toBe("cloze");
  });
  it("si hay una falsa que suena igual, quita la otra palabra y agrega otra forma mal escrita", () => {
    const f = fairListen(item(opt("Ho una macchina rossa."), opt("Ho una bici rossa.", "different_word"), opt("Ho una machina rossa.", "morphological"))) as Extract<Item, { type?: "choice_l1_distractor" }>;
    expect(f.options.map((o) => o.text).sort()).toEqual(["Ho una macchina rossa.", "Ho una macchinna rossa.", "Ho una machina rossa."]);
    expect(f.options.filter((o) => o.correct)).toHaveLength(1);
  });
  it("las que ya suenan todas parecido, y las que no son de escucha, quedan igual", () => {
    const same = item(opt("Ho una gonna rossa."), opt("Ho una gonna rosa.", "morphological"));
    expect(fairListen(same)).toBe(same);
  });
  it("misspell quita o pone una doble y evita las formas ya usadas", () => {
    expect(misspell("rossa", new Set())).toBe("rosa");
    expect(misspell("rossa", new Set(["rosa"]))).toBeNull();
    expect(misspell("cane", new Set())).toBe("canne");
    expect(misspell("io", new Set())).toBeNull();
  });
});
