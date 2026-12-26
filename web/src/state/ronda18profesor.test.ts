/** Ronda 18, profesor (docs/loop/ronda-18-profesor.md): G1, G2, I1–I3, I5–I7. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { reserveParts, type PackSentence } from "../content/load";
import { readPack } from "../test/realPack";
import { lessonSlip } from "../ui/DictationItem";
import { detectErrors } from "../writing/detect";
import { nearest } from "./nearest";
import { ownNotes } from "./ownNotes";
import { taughtIn, testItems, varied } from "./steps";
import { spellingSlip } from "./themeSlip";
import { isTaught, typicalErrors } from "./typicalErrors";
import { acceptedForms, gradeWrite, personHint, writeItemOf } from "./write";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), testTargets: read("test_targets.json") as Record<string, string> };
reserveParts(pack.course, pack.sentences);
const help = read("new_words.json"); for (const s of pack.sentences) if (help[s.id]) s.new_words = help[s.id];
const byId = new Map(pack.sentences.map((s) => [s.id, s])), unit = (id: string) => pack.course.units.find((u) => u.id === id)!;
const all = (s: PackSentence) => [s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])];
const kinds = (said: string, right: string, es: string) => typicalErrors(said, right, [right], { es }).map((e) => e.kind);

describe("G1: «I soldi è» no es correcto", () => {
  it("con verbo detrás no se cambia dinero por plata sin tocar el verbo", () => {
    expect(acceptedForms(["Il denaro è importante per me?"], "¿El dinero es importante para mí?").join(" ")).not.toContain("soldi è");
    expect(acceptedForms(["Il denaro non basta mai."], "El dinero nunca alcanza.").join(" ")).not.toContain("soldi non basta");
  });
  it("sin verbo detrás sigue valiendo", () => expect(acceptedForms(["Non ho soldi."], "No tengo dinero.")).toContain("Non ho denaro."));
  it("ninguna respuesta aceptada dice «i soldi» con verbo en singular", () => {
    const bad = pack.sentences.flatMap((s) => acceptedForms(all(s), s.es)).filter((x) => /\bi soldi (?:non )?(?:è|era|ha|serve|basta|manca|può|va)(?!\p{L})/iu.test(x) || /\bil denaro (?:non )?(?:sono|erano|hanno|servono|bastano|mancano)\b/i.test(x));
    expect(bad).toEqual([]);
  }, 120_000);   // recorre todas las frases de la app: con el computador ocupado, 20 s no alcanzan
});

describe("G2: «il» delante de un verbo es el pronombre", () => {
  const msg = (t: string) => detectErrors(t).filter((d) => d.code === "ERR_ARTICLE_ALLOMORPH").map((d) => `${d.suggestion}|${d.message}`).join(" ");
  it.each([["Perché il stiamo studiando?", "lo |"], ["Il faccio domani.", "Lo |"], ["Io il ho visto.", "l'|"]])("%s", (t, to) => { expect(msg(t)).toContain(to); expect(msg(t)).toContain("no va artículo"); });
  it.each(["Il studente è qui.", "Il zio è qui.", "Il amore è bello."])("%s sigue siendo el artículo", (t) => expect(msg(t)).not.toContain("no va artículo"));
  it.each(["Il mare è bello.", "Il passato è passato.", "Il mangiare è pronto.", "Il fatto è vero.", "Il controllo è tutto.", "Copri il taglio.", "Il disegno è bello."])("%s no se toca", (t) => expect(msg(t)).toBe(""));
});

describe("I1 e I2: la ortografía que enseña la lección", () => {
  it.each([["lecioni", "lezioni", "ERR_GN_Z_SPELLING"], ["spacio", "spazio", "ERR_GN_Z_SPELLING"], ["fredo", "freddo", "ERR_ACCENT_TRANSFER"], ["sapiamo", "sappiamo", "ERR_CONSONANTE_DOPPIA"], ["cosi", "così", "ERR_ACCENT_TRANSFER"], ["perchè", "perché", "ERR_ACCENT_TRANSFER"]])(
    "%s → %s", (a, b, code) => expect(spellingSlip(`Ecco ${a}.`, `Ecco ${b}.`, [code])).toEqual([a, b]));
  it("otra letra, u otra lección, no cuenta", () => { expect(spellingSlip("Ecco spazo.", "Ecco spazio.", ["ERR_GN_Z_SPELLING"])).toBeUndefined(); expect(spellingSlip("fredo", "freddo", ["ERR_PIACERE"])).toBeUndefined(); });
  it("en el dictado, la palabra de la lección no se perdona; las demás sí", () => {
    const t = { codes: ["ERR_PRESENT_MODAL"], words: ["vogliamo"] };
    expect(lessonSlip("Volliamo sapere.", "Vogliamo sapere.", t)).toEqual(["volliamo", "vogliamo"]);
    expect(lessonSlip("Vogliamo saperre.", "Vogliamo sapere.", t)).toBeUndefined(); expect(lessonSlip("Volliamo sapere.", "Vogliamo sapere.")).toBeUndefined();
  });
  it("lo que suena igual no se castiga", () => expect(lessonSlip("O fame.", "Ho fame.", { codes: ["ERR_TENERE_AVERE"], words: ["Ho"] })).toBeUndefined());
  it("cada dictado de lección sabe qué se enseña en su frase", () => { const u = unit("u17"), s = byId.get(u.parts.escucha[0])!; expect(taughtIn(u, pack)(s).words.length).toBeGreaterThan(0); });
  it("el «io» que falta no tapa la explicación", () => expect(kinds("Sono la tosse.", "Io ho la tosse.", "Tengo tos.")).toEqual(["essere-avere"]));
  it("«a me non mi», «in dove» y «voliamo»", () => {
    expect(kinds("A me non mi piace il caffè.", "A me non piace il caffè.", "No me gusta el café.")).toContain("doble"); expect(isTaught("doble", ["ERR_PRONOME_TONICO"])).toBe(true);
    expect(kinds("In dove posso trovare una cabina telefonica?", "Dove posso trovare una cabina telefonica?", "¿En dónde puedo encontrar una cabina telefónica?")).toContain("in-dove");
    expect(kinds("Voliamo sapere.", "Noi vogliamo sapere.", "Queremos saber.")).toContain("volare");
    expect(ownNotes("In dove abiti?").join(" ")).toContain("solo «dove»"); expect(ownNotes("Voliamo mangiare la pizza.").join(" ")).toContain("«vogliamo»"); expect(ownNotes("Domani voliamo a Roma.").join(" ")).not.toContain("vogliamo");
  });
});

describe("I3: la segunda versión de la prueba", () => {
  it("reparte formas y personas", () => {
    const f: Record<string, string> = { a: "voglio", b: "voglio", c: "voglio", d: "puoi", e: "dobbiamo", g: "vuole" };
    expect(varied(Object.keys(f), (id) => f[id], 4).map((id) => f[id]).sort()).toEqual(["dobbiamo", "puoi", "voglio", "vuole"]);
  });
  it("ninguna lección con variedad repite siempre la misma forma", () => {
    // «sei/se/quello» en su sitio: lo que solo tiene una forma posible no cuenta.
    const bad = pack.course.units.flatMap((u) => {
      const its = testItems(u, pack, 1).filter((x) => x.type === "translate_es_it" && !x.id.startsWith("word_")) as { target?: string }[], count = new Map<string, number>();
      for (const x of its) { const k = (x.target ?? "").toLowerCase(); count.set(k, (count.get(k) ?? 0) + 1); }
      const pool = new Set(((pack.itemsByCode[u.codes[0]] ?? []) as { type: string; answers?: string[] }[]).filter((x) => x.type === "cloze").map((x) => x.answers?.[0]?.toLowerCase()));
      const [form, n] = [...count].sort((a, b) => b[1] - a[1])[0] ?? ["", 0];
      return its.length >= 6 && form && pool.size > 3 && n > its.length / 2 ? [`${u.id} «${form}» ${n}/${its.length}`] : [];
    });
    expect(bad).toEqual([]);
  });
  it("la ayuda no trae la palabra que se evalúa", () => {
    const bad = pack.course.units.flatMap((u) => [0, 1].flatMap((t) => testItems(u, pack, t) as { target?: string; new_words?: [string, string | null][]; id: string }[])).filter((x) => x.target && (x.new_words ?? []).some(([w]) => ` ${w.toLowerCase()} `.includes(` ${x.target!.toLowerCase()} `)));
    expect(bad.map((x) => x.id)).toEqual([]);
    expect(writeItemOf({ ...byId.get("s_812801")!, new_words: [["ho bisogno di", "necesito"], ["amici", "amigos"]] }, "ERR_GN_Z_SPELLING", "bisogno").new_words).toEqual([["ho biso…o di", "necesito"], ["amici", "amigos"]]);
    expect(writeItemOf({ ...byId.get("s_812801")!, new_words: [["ho bisogno di", "necesito"], ["ho", "tengo"]] }, "ERR_TENERE_AVERE", "ho").new_words).toEqual([["___ bisogno di", "necesito"]]);
  });
});

describe("I5: «haría» es yo, él o usted", () => {
  it("se dice cuando nada lo aclara", () => expect(personHint("Haría mejor en volver al trabajo.", ["Io farei meglio a tornare al lavoro."])).toBe("(yo = io)"));
  it.each([["Yo podría estar equivocado.", "Io potrei avere torto."], ["No sé qué haría.", "Non so cosa farei."], ["Haría mejor en volver.", "Farebbe meglio a tornare."], ["Todavía es temprano.", "È ancora presto."], ["Me gustaría verte.", "Vorrei vederti."]])("«%s» no lo necesita", (es, it_) => expect(personHint(es, [it_])).toBe(""));
});

describe("I6 e I7", () => {
  it.each([["s_1740531", "Potrei sbagliarmi."], ["s_1520394", "Sai che vuol dire questo?"]])("%s acepta «%s»", (id, said) => { const s = byId.get(id)!; expect(gradeWrite(said, acceptedForms(all(s), s.es), s.es).result).toBe("ok"); });
  it("la ñ es «gn»", () => { expect(nearest("ñocchi", ["occhi"], ["gnocchi"])).toBe("gnocchi"); expect(nearest("spañolo", [])).toBe("spagnolo"); });
});
