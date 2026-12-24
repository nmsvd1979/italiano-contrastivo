import { describe, expect, it } from "vitest";
import sentences from "../../public/content/sentences.json";
import { equivalents } from "./equivalents";
import { ownNotes } from "./ownNotes";
import { gradeWrite, showsTarget, targetIn } from "./write";

/** Hallazgos de la ronda 8 del loop (docs/loop/ronda-08-principiante.md). */
describe("«le» sin decir a quién: valen «gli» y «le»", () => {
  it.each([
    ["¿Qué le gusta?", "Cosa le piace?", "Che cosa gli piace?"], ["Le gusta correr.", "Le piace correre.", "Gli piace correre."], ["No le gusta el café.", "Non gli piace il caffè.", "Non le piace il caffè."],
    ["Le gustan la lluvia y la nieve.", "Le piacciono la pioggia e la neve.", "Gli piacciono la pioggia e la neve."], ["Le pedí consejo.", "Le ho chiesto consiglio.", "Gli ho chiesto consiglio."],
  ])("%s", (es, stored, said) => expect(gradeWrite(said, [stored], es).result).toBe("ok"));
  it.each([
    ["A ella le gustan los vestidos azules.", "A lei piacciono i vestiti blu.", "Le piacciono i vestiti blu."], ["A ella no le gusta el fútbol.", "A lei non piace il calcio.", "Non le piace il calcio."],
    ["A mí me gusta leer.", "A me piace leggere.", "Mi piace leggere."], ["Él le da todo lo que pide.", "Lui le dà tutto quello che chiede.", "Lui gli dà tutto quello che chiede."],
  ])("forma larga y corta: %s", (es, stored, said) => expect(gradeWrite(said, [stored], es).result).toBe("ok"));
  it("«A ella también» necesita la forma larga", () => expect(gradeWrite("Le piace la cioccolata.", ["Anche a lei piace la cioccolata."], "A ella también le gusta el chocolate.").result).not.toBe("ok"));
  it.each([
    ["A ella le gusta el café.", "Le piace il caffè.", "Gli piace il caffè."], ["A mi hermana le gusta leer.", "Le piace leggere.", "Gli piace leggere."], ["¿Le gusta el té? (a ella)", "Le piace il tè?", "Gli piace il tè?"],
    ["Le gustan las manzanas.", "Le mele le piacciono.", "Gli mele le piacciono."], ["Tom dice que no le gusta Boston.", "Tom dice che non gli piace Boston.", "Tom dice che non le piace Boston."],
  ])("con la persona dicha, no: %s", (es, stored, said) => expect(gradeWrite(said, [stored], es).result).not.toBe("ok"));
  it("ninguna frase del paquete gana un artículo cambiado", () => {
    for (const s of sentences as { it: string; es: string }[]) for (const e of equivalents(s.it, s.es)) expect(e, s.it).not.toMatch(/(?<!\p{L})gli (?:mele|cose|persone|scarpe)/iu);
  });
});
describe("la forma de la lección se busca en la versión que se escribió", () => {
  it("«Gli piace Nuova York?» demuestra lo mismo que «Le piace Nuova York?»", () => {
    const t = targetIn("Gli piace New York?", "Le piace New York?", "Le");
    expect(t).toBe("gli");
    expect(showsTarget("Gli piace Nuova York?", "Gli piace New York?", t)).toBe(true);
    expect(showsTarget("Lo piace New York?", "Gli piace New York?", t)).toBe(false);
  });
  it("si la forma ya está, no cambia", () => expect(targetIn("Le piace il tè?", "Le piace il tè?", "Le")).toBe("Le"));
});
describe("«Ahora tú» avisa de «lo piace» sin IA", () => {
  it.each([["Lo piace il calcio.", "gli piace"], ["Non lo piace.", "gli piace"], ["La piace leggere.", "le piace"], ["Lo telefono spesso.", "gli telefono"]])("%s", (t, good) => expect(ownNotes(t).join(" ")).toContain(good));
  it("«gli piace», «la telefonata» y «il telefono» no se tocan", () => expect(ownNotes("Gli piace la pizza. La telefonata è lunga. Il telefono è nuovo.")).toEqual([]));
});


