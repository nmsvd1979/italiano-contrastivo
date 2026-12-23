import { describe, expect, it } from "vitest";
import { diagnose, lessonError } from "./diagnose";
import { adjectiveOrder } from "./equivalents";
import { gradeWrite, hasTarget } from "./write";

/** Italiano correcto que la app rechazaba (docs/loop/ronda-01-profesor.md, G1). */
const VALID: [string, string, string][] = [
  ["Compró un auto nuevo.", "Ha comprato una macchina nuova.", "Ha comprato una nuova macchina."],
  ["¿Empezaste a estudiar alemán?", "Hai iniziato a studiare tedesco?", "Hai iniziato a studiare il tedesco?"],
  ["Disculpe. ¿Habla inglés?", "Mi scusi. Parla inglese?", "Scusi, parla l'inglese?"],
  ["Vive a mi lado.", "Abita accanto a me.", "Vive accanto a me."],
  ["Vive a mi lado.", "Abita accanto a me.", "Abita vicino a me."],
  ["El autobús para delante de mi casa.", "L'autobus si ferma davanti a casa mia.", "L'autobus si ferma davanti alla mia casa."],
  ["Te mandé un correo.", "Ti ho mandato una e-mail.", "Ti ho mandato un'email."],
  ["Normalmente me levanto a las seis.", "Normalmente mi alzo alle sei.", "Normalmente io mi alzo alle sei."],
  ["Normalmente me levanto a las seis.", "Normalmente mi alzo alle sei.", "Di solito mi alzo alle sei."],
];
/** Lo que sigue estando mal. */
const WRONG: [string, string, string][] = [
  ["Compró un auto nuevo.", "Ha comprato una macchina nuova.", "Ha comprato un nuovo macchina."],
  ["Vive a mi lado.", "Abita accanto a me.", "Abita accanto di me."],
  ["Hablo de inglés.", "Parlo di inglese.", "Parlo di l'inglese."],
  ["Viene con nosotros.", "Viene con noi.", "Viene con."],
  ["Un estudiante nuevo.", "Uno studente nuovo.", "Uno nuovo studente."],
];

describe("variantes válidas al escribir", () => {
  it.each(VALID)("%s · acepta otra forma correcta: %s → %s", (es, stored, mine) => expect(gradeWrite(mine, [stored], es).result).toBe("ok"));
  it.each(WRONG)("%s · no acepta: %s → %s", (es, stored, mine) => expect(gradeWrite(mine, [stored], es).result).toBe("wrong"));
  it("mueve «nuovo» solo si el artículo no cambia", () => {
    expect(adjectiveOrder("Ho una casa nuova.")).toBe("Ho una nuova casa.");
    expect(adjectiveOrder("Ho uno zaino nuovo.")).toBeUndefined();
  });
});

describe("no se da una razón falsa", () => {
  it("un sujeto o el artículo de un idioma no «sobran» ni «faltan»", () => {
    expect(diagnose("Normalmente io mi alzo presto", "Normalmente mi alzo presto.")).toEqual([]);
    expect(diagnose("Voglio studiare il tedesco qui", "Voglio studiare tedesco qui.")).toEqual([]);
  });
  it("otro orden no se llama error", () => expect(diagnose("Oggi vado a casa", "Vado a casa oggi.")[0]).not.toMatch(/orden no/));
  it("el error de la lección se nombra", () => {
    expect(lessonError("se", { target: "si", codes: ["ERR_RIFLESSIVO_PRONOME"] })).toMatch(/«se».*«si»/);
    expect(lessonError("Abita accanto di me", { target: "a", codes: ["ERR_SPAZIO_PREP"] })).toMatch(/«di».*«a»/);
    expect(lessonError("ti", { target: "si", codes: ["ERR_RIFLESSIVO_PRONOME"] })).toBeUndefined();
  });
  it("reconoce si tu versión trae la forma de la lección", () => {
    expect(hasTarget("Vive accanto a me", "a")).toBe(true);
    expect(hasTarget("Vive accanto me", "a")).toBe(false);
  });
});
