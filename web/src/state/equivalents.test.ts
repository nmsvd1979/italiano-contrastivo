import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { equivalents, gapAccepts, joinSpelling } from "./equivalents";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
type Gap = { id: string; type: string; text: string; answers: string[]; hint_es?: string };
type Choice = { id: string; type: string; sentence_id?: string; options: { text: string; correct: boolean }[] };
/** Todos los ejercicios publicados de un nivel, sin repetir. */
function items(level: "A1" | "A2"): (Gap | Choice)[] {
  const out = new Map<string, Gap | Choice>();
  const walk = (x: unknown) => {
    if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === "object") { const o = x as Gap; if (o.id && o.type) out.set(o.id, o); Object.values(x).forEach(walk); }
  };
  walk(read(`items_${level}.json`));
  return [...out.values()];
}

describe("otra grafía de lo mismo", () => {
  it("buon giorno, buona sera y buona notte valen por la forma junta, y al revés", () => {
    for (const [a, b] of [["Buon giorno", "Buongiorno"], ["buona sera", "buonasera"], ["buona notte", "buonanotte"]]) {
      expect(gapAccepts("___, signora.", [b], a, "Buenos días, señora.")).toBe(true);
      expect(gapAccepts("___, signora.", [a], b)).toBe(true);
    }
  });
  it("arrivederci solo se escribe junto, y «buona giornata» no es «buongiorno»", () => {
    expect(gapAccepts("___, Bob.", ["Arrivederci"], "arriveder ci", "Hasta luego, Bob.")).toBe(false);
    expect(joinSpelling("Buona giornata, buon giorno")).toBe("Buona giornata, buongiorno");
  });
});

describe("saludo y trato", () => {
  it("«Hola» sin trato dicho: ciao y salve", () => {
    expect(gapAccepts("___, io sono Sepideh.", ["Salve"], "Ciao", "Hola, yo soy Sepideh.")).toBe(true);
    expect(gapAccepts("___. Come state oggi?", ["Ciao"], "salve", "Hola. ¿Cómo están hoy?")).toBe(true);
  });
  it("con usted, «ciao» no", () => {
    expect(gapAccepts("___, come si chiama?", ["Salve"], "Ciao", "Hola, ¿cómo se llama usted?")).toBe(false);
    expect(gapAccepts("___, come si chiama?", ["Salve"], "buon giorno", "Hola, ¿cómo se llama usted?")).toBe(true);
  });
  it("scusi admite mi scusi; scusa no vale por scusi", () => {
    expect(gapAccepts("___, che ore sono?", ["Scusi"], "Mi scusi", "Disculpe, ¿qué hora es?")).toBe(true);
    expect(gapAccepts("___, che ore sono?", ["Scusi"], "Scusa", "Disculpe, ¿qué hora es?")).toBe(false);
  });
});

describe("las reglas dependen del español y del lugar", () => {
  it("cambia el artículo o la cantidad junto con la palabra", () => {
    expect(equivalents("La macchina è lenta.", "El auto es lento.")).toContain("L'auto è lenta.");
    expect(equivalents("Io ho poco denaro.", "Tengo poco dinero.")).toEqual(["Io ho poco denaro.", "Io ho pochi soldi."]);
  });
  it("no toca lo que no equivale: sino, vocativo, una hora, tanto… cuanto", () => {
    expect(equivalents("Lui non è alto, ma basso.", "Él no es alto, sino bajo.")).toHaveLength(1);
    expect(equivalents("Prego, dottore, si accomodi.", "Pase, doctor. (usted)")).toHaveLength(1);
    expect(equivalents("Torno fra un'ora.", "Vuelvo en una hora.")).toEqual(["Torno fra un'ora.", "Torno tra un'ora.", "Ritorno fra un'ora.", "Ritorno tra un'ora."]);   // «ora» de hora nunca pasa a «adesso»
    expect(equivalents("Perché non prendiamo un taxi?", "¿Por qué no tomamos un taxi?")).toHaveLength(1);   // propuesta, no pregunta
  });
  it("sin español (de oído) solo vale lo que se oyó", () => {
    expect(gapAccepts("___. Come state oggi?", ["Ciao"], "Salve")).toBe(false);
    expect(equivalents("Sono qui.", undefined)).toEqual(["Sono qui."]);
  });
});

describe("medida sobre el contenido publicado", () => {
  const plain = (s: string) => s.trim().replace(/\s+/g, " ").replace(/’/g, "'").toLowerCase();
  const correctFills = (g: Gap): string[] => {
    const [b, a] = g.text.split("___");
    const out = g.answers.flatMap((x) => equivalents(b + x + a, g.hint_es)).filter((s) => s.startsWith(b) && s.endsWith(a)).map((s) => s.slice(b.length, s.length - a.length));
    return [...out, ...out.filter((x) => /^buon(giorno|asera|anotte)$/i.test(x)).map((x) => x.replace(/^(buon)(giorno)$/i, "$1 $2").replace(/^(buona)(sera|notte)$/i, "$1 $2"))];
  };
  it("huecos de A1 y A2 que rechazaban una respuesta correcta: antes y ahora", () => {
    for (const level of ["A1", "A2"] as const) {
      const gaps = items(level).filter((i): i is Gap => i.type === "cloze" && !!(i as Gap).hint_es);
      const before = gaps.filter((g) => correctFills(g).some((v) => !g.answers.some((x) => plain(x) === plain(v))));
      const now = gaps.filter((g) => correctFills(g).some((v) => !gapAccepts(g.text, g.answers, v, g.hint_es)));
      console.log(`${level}: ${gaps.length} huecos; rechazaban una respuesta correcta: antes ${before.length}, ahora ${now.length}`);
      expect(before.length).toBeGreaterThan(50);
      expect(now.map((g) => g.id)).toEqual([]);
    }
  }, 180_000);   // recorre todas las frases de la app: con el computador ocupado, 20 s no alcanzan
  it("ninguna opción «incorrecta» es un equivalente de la correcta", () => {
    const es = new Map<string, string>((read("sentences.json") as { id: string; es: string }[]).map((s) => [s.id, s.es]));
    for (const level of ["A1", "A2"] as const) for (const i of items(level)) {
      if (!("options" in i) || (i as { listen?: boolean }).listen) continue;
      const right = i.options.find((o) => o.correct)!.text, same = equivalents(right, es.get(i.sentence_id ?? "")).map(plain);
      expect(i.options.filter((o) => !o.correct && same.includes(plain(o.text))), i.id).toEqual([]);
    }
  });
});
