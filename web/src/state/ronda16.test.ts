/** Ronda 16 (docs/loop/ronda-16-principiante.md y ronda-16-disenador.md): lo que la corrección no explicaba o explicaba al revés. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readPack } from "../test/realPack";
import { tongueOf } from "../ui/kit/RulesContext";
import { clozeHint } from "../ui/items/Cloze";
import { orderSegs } from "../ui/kit/diff";
import type { ContentPack } from "../content/load";
import { diagnose, isCertain, isFormError } from "./diagnose";
import { ownNotes } from "./ownNotes";
import { weakKinds, type Trial } from "./oido";
import { finishExterna, undoExterna } from "./progress";
import { spanishPerson, verbSlip } from "./spanishPerson";
import { localDate, memoryStore } from "./store";
import { addDaySeconds } from "./strands";
import type { VerbsDoc } from "./verbs";
import { gradeWrite, hintSaid, writeHint } from "./write";

const verbs = JSON.parse(readFileSync("public/content/verbs.json", "utf8")) as VerbsDoc;
const tongue = tongueOf({ ...readPack(), verbs } as unknown as ContentPack);
const notes = (text: string) => ownNotes(text, verbs, undefined, { tongue }).join(" | ");
const why = (said: string, right: string, es: string) => diagnose(said, right, { verbs, es, tongue } as Parameters<typeof diagnose>[2]);

describe("verbos con terminación española", () => {
  it.each([["beves", "bevi"], ["vivemos", "viviamo"], ["parlas", "parli"]])("«%s» no existe y se dice cuál va", (bad, good) => expect(spanishPerson(bad, verbs)?.good ?? JSON.stringify(spanishPerson(bad, verbs))).toContain(good));
  it("se explica en la corrección y no se puede aceptar", () => {
    const said = why("Beves birra?", "Bevi birra?", "¿Bebes cerveza?");
    expect(said.join(" ")).toContain("«bevi»");
    expect(said.some(isCertain) && said.some(isFormError)).toBe(true);
  });
  it("«volono» es de «volere»", () => expect(why("Non volono andare.", "Non vogliono andare.", "No quieren ir.").join(" ")).toContain("«vogliono»"));
  it("una forma que existe pero es de otro verbo", () => expect(verbSlip("avo", "ho", verbs) ?? "").toContain("«ho»"));
  it.each(["Chen mangia la pizza.", "Ho tre files aperti.", "Il bar Salas è chiuso.", "Le casas non esistono qui, dice Marco."])("los nombres no son verbos: %s", (t) => expect(notes(t)).not.toContain("no existe en italiano. «"));
});

describe("el pronombre español y además otra persona", () => {
  it.each([["Io te chiamo Luis.", "Io mi chiamo Luis.", "Yo me llamo Luis.", "mi chiamo", "ti chiamo"], ["Me piace l'estate?", "Ti piace l'estate?", "¿Te gusta el verano?", "ti piace", "mi piace"]])("%s", (said, right, es, good, never) => {
    const text = why(said, right, es).join(" ");
    expect(text).toContain(`«${good}»`);
    expect(text).not.toContain(`«${never}»`);
  });
  it("el error típico sigue igual", () => expect(why("Io me chiamo Luis.", "Io mi chiamo Luis.", "Yo me llamo Luis.").join(" ")).toMatch(/del español sale «me», pero aquí en italiano es «mi»/));
  it("«se» no vale como pronombre: no se ofrece aceptarlo", () => expect(why("Io se chiamo Luis.", "Io mi chiamo Luis.", "Yo me llamo Luis.").some(isFormError)).toBe(true));
});

describe("pistas", () => {
  it("el sujeto que no escribiste no falta", () => expect(writeHint({ result: "wrong", best: "Io vado a Kyoto." }, "Vado a Tokyo")).not.toContain("__ vado"));
  it("si escribiste otro sujeto, sí se tapa", () => expect(writeHint({ result: "wrong", best: "Io vado a Kyoto." }, "Tu vado a Kyoto")).toMatch(/«__ vado a Kyoto/));
  it("no se esconde la palabra que la explicación acaba de dar", () => {
    const g = { result: "wrong" as const, best: "Io mi chiamo Luis." };
    expect(hintSaid(g, "Io me chiamo Luis.", "Es justo lo de esta lección: aquí no va «me», sino «mi».")).toBe(true);
    expect(hintSaid(g, "Io me chiamo Luca.", "Es justo lo de esta lección: aquí no va «me», sino «mi».")).toBe(false);
  });
  it("tres letras: «vas» por «vai»", () => { expect(clozeHint("vai", "vas")).toContain("revisa el final"); expect(clozeHint("sto", "sta")).toContain("revisa el final"); });
});

describe("otros detalles", () => {
  it("«Kioto» es la grafía española de la consigna: vale, con aviso", () => expect(gradeWrite("Vado a Kioto.", ["Io vado a Kyoto."], "Voy a Kioto.").result).toBe("typo"));
  it("«alla scuola» se explica", () => expect(why("Andate alla scuola.", "Voi andate a scuola.", "Ustedes van a la escuela.").join(" ")).toContain("van sin artículo"));
  it.each(["Sara da lezioni di yoga.", "Lei da un libro a Marco.", "Maria da la penna a Luca.", "Mi da fastidio il rumore."])("falta el acento de «dà»: %s", (t) => expect(notes(t)).toContain("dà"));
  it.each(["Io da casa mia vedo il mare.", "Lei da un anno vive qui.", "Anna da piccola viveva a Roma.", "Vengo da Roma.", "Viene da un altro mondo.", "Ritornò da un viaggio.", "Vista da una certa distanza, è bella.", "Marco da un po' non chiama."])("la preposición queda en paz: %s", (t) => expect(notes(t)).not.toContain("dà"));
  it("en el orden se marca la palabra corta que hay que mover", () => expect(orderSegs("Io mi chiamo Luis.", "Io chiamo mi Luis.").filter((s) => s.changed).map((s) => s.text)).toEqual(["mi"]));
  it("el oído nombra todos los grupos con fallos, primero el que más cuesta", () => {
    const t = (kind: string) => ({ pair: { a: "a", b: "b", kind } } as unknown as Trial);
    expect(weakKinds([{ trial: t("nasal"), ok: false }, { trial: t("nasal"), ok: true }, { trial: t("lateral"), ok: false }, { trial: t("oclusiva"), ok: true }])).toEqual(["lateral", "nasal"]);
  });
  it("deshacer un registro resta los minutos y vuelve a abrir la fila de Hoy", async () => {
    const store = memoryStore(), now = new Date(), day = async () => (await store.allDays()).find((d) => d.date === localDate(now));
    await addDaySeconds(store, "entrada", 600, now); await finishExterna(store, now);
    await undoExterna(store, "entrada", 600, false, now);
    expect((await day())?.seconds?.entrada).toBe(0);
    expect((await day())?.stepsDone).toEqual([]);
  });
});
