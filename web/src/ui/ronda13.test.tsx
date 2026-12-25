// Lo que encontraron los lectores de la ronda 13 (docs/loop/ronda-13-*.md): cada caso, tal como lo escribieron.
import { cleanup } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { diagnose, sharesContent } from "../state/diagnose";
import { ownNotes } from "../state/ownNotes";
import { gradeWrite } from "../state/write";
import { tenseSwaps, verbGroups } from "../state/tenses";
import { wordsOf } from "../state/equivalents";
import { readPack } from "../test/realPack";
import { tongueOf } from "./kit/RulesContext";

afterEach(cleanup);
let pack: ContentPack;
beforeAll(() => { pack = readPack() as ContentPack; });
const say = (said: string, right: string, es = "") => diagnose(said, right, { verbs: pack.verbs, es, tongue: tongueOf(pack) } as never);

describe("los dos pasados (principiante, G1, I1, I2 e I3)", () => {
  it.each([
    ["Di solito il teatro ha aperto a quest'ora.", "Di solito il teatro apriva a quest'ora.", "va el imperfetto: «apriva»"],
    ["All'improvviso sentivo un urlo.", "All'improvviso ho sentito un urlo.", "va el passato prossimo: «ho sentito»"],
    ["Il tempo cambiava all'improvviso.", "Il tempo è cambiato all'improvviso.", "va el passato prossimo: «è cambiato»"],
    ["Mangiavo mentre studiavo.", "Ho mangiato mentre studiavo.", "va el passato prossimo: «ho mangiato»"],
    ["Tom ha cantato mentre lavorava.", "Tom cantava mentre lavorava.", "va el imperfetto: «cantava»"],
    ["Si perdeva mentre camminava nei boschi.", "Si è perso mentre camminava nei boschi.", "va el passato prossimo: «è perso»"],
  ])("«%s» se explica por el tiempo, y por nada más", (said, right, want) => {
    const notes = say(said, right);
    expect(notes[0]).toContain("Tiempo: "); expect(notes[0]).toContain(want);
    expect(notes.join(" ")).not.toMatch(/Falta «|Ortografía|también cambia/i);
  });
  it("el mismo verbo en su tiempo, un estado con «è» o el presente no son un cambio de pasado", () => {
    const swaps = (a: string, b: string) => tenseSwaps(wordsOf(a), wordsOf(b), pack.verbs);
    expect(swaps("Ho mangiato mentre studiavo.", "Ho mangiato mentre studiavo.")).toEqual([]);
    expect(swaps("Il negozio è chiuso.", "Il negozio chiude.")).toEqual([]);
    expect(verbGroups(wordsOf("La porta è chiusa."), pack.verbs).map((g) => g.tense)).not.toContain("passato");
  });
  it("«Lloraba mientras leía»: se compara con la versión de la misma persona, y «leggeva» no se corrige", () => {
    const stored = ["Piangeva mentre leggeva la lettera.", "Piangevo mentre leggevo la lettera."];
    expect(gradeWrite("Ha pianto mentre leggeva la lettera.", stored).best).toBe(stored[0]);
    expect(gradeWrite("Ho pianto mentre leggevo la lettera.", stored).best).toBe(stored[1]);
  });
  it("«Ahora tú» ve los dos pasados al revés, y no el «mentre» que contrapone", () => {
    const own = (t: string) => ownNotes(t, pack.verbs, null, { codes: ["ERR_PP_VS_IMPERFETTO"], tongue: tongueOf(pack) });
    expect(own("Parlava mentre ha camminato.")[0]).toContain("«camminava»");
    expect(own("L'ho incontrata mentre sono andato a scuola.")[0]).toContain("«andavo»");
    expect(own("Mentre dormivo, all'improvviso suonava il telefono.")[0]).toContain("passato prossimo");
    for (const ok of ["Lei è partita, mentre io sono rimasto.", "Mentre dormivo, è suonato il telefono.", "All'improvviso era buio.", "Mangiamo mentre siamo seduti."]) expect(own(ok), ok).toEqual([]);
  });
});

describe("menores del principiante", () => {
  it("«di colpo» y «all'improvviso» dicen lo mismo", () => {
    expect(gradeWrite("Il tempo è cambiato di colpo.", ["Il tempo è cambiato all'improvviso."], "El tiempo cambió de repente.").result).toBe("ok");
  });
  it("una frase que habla de otra cosa no comparte nada con la respuesta; otra versión, sí", () => {
    expect(sharesContent("Mentre dormivo, è suonato il telefono.", ["L'ho incontrata mentre tornavo a casa."])).toBe(false);
    expect(sharesContent("L'ho vista tornando a casa.", ["L'ho incontrata mentre tornavo a casa."])).toBe(true);
  });
  it("las palabras de la lección: «improvviso» es solo «repentino» y «piangere» no se parece a «llorar»", () => {
    const words = pack.course.units.find((u) => u.id === "u83")!.words!;
    expect(words.find((w) => w.form === "improvviso")!.gloss).toBe("repentino");
    expect(words.find((w) => w.form === "piangere")!.sieve).toBe("opaca");
  });
  it("«lo ha» y «la ha» valen si el participio concuerda", () => {
    expect(gradeWrite("Lo ha interrotto mentre parlava.", ["L'ha interrotto mentre parlava."]).result).toBe("ok");
    expect(gradeWrite("Lo ha vista ieri.", ["L'ha vista ieri."]).result).toBe("wrong");
  });
  it("auxiliar y apóstrofo", () => {
    expect(say("Il tempo ha cambiato all'improvviso.", "Il tempo è cambiato all'improvviso.")[0]).toMatch(/^Auxiliar: .*«è cambiato»/);
    expect(say("All improvviso ho sentito un urlo.", "All'improvviso ho sentito un urlo.")[0]).toContain("falta el apóstrofo: «all'improvviso»");
  });
});
