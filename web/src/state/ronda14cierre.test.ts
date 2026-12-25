import { describe, expect, it } from "vitest";
import { gradeWrite, hasTarget } from "./write";

describe("cierre de la ronda 14: la respuesta mostrada es la de la lección", () => {
  it("reconoce la palabra de la lección pegada a un guion o un apóstrofo", () => {
    expect(hasTarget("Ha un indirizzo e-mail?", "mail")).toBe(true);
    expect(hasTarget("Lui ha dell'esperienza.", "esperienza")).toBe(true);
    expect(hasTarget("Ha una mail?", "mail")).toBe(true);
    expect(hasTarget("Ha un indirizzo.", "mail")).toBe(false);
    expect(hasTarget("È un'amico.", "un amico")).toBe(false);
    expect(hasTarget("È un'amico.", "un")).toBe(false);
    expect(hasTarget("C'è il direttore.", "è")).toBe(false);
  });
  it.each([
    ["Togliti il cappello quando entrare.", ["Togliti il cappello quando entri.", "Togliti il cappello quando entrerai."]],
    ["Non fumate quando avete in servizio.", ["Non fumate quando siete in servizio.", "Non fumate quando sarete in servizio."]],
  ])("«%s» se compara con la principal, no con la variante más larga", (said, stored) => { expect(gradeWrite(said, stored).best).toBe(stored[0]); });
  it("con una sola palabra mal, se compara con la principal", () => {
    expect(gradeWrite("Mi ho sbagliato.", ["Mi sono sbagliato.", "Ho sbagliato."]).best).toBe("Mi sono sbagliato.");
    expect(gradeWrite("Hanno invitato Davide alla festa.", ["Abbiamo invitato Davide alla festa.", "Invitiamo Davide alla festa."]).best).toBe("Abbiamo invitato Davide alla festa.");
  });
  it("si la variante sí es la que se intentó, se muestra ella", () => {
    expect(gradeWrite("Togliti il cappello quando entrera.", ["Togliti il cappello quando entri.", "Togliti il cappello quando entrerai."]).best).toBe("Togliti il cappello quando entrerai.");
  });
});
