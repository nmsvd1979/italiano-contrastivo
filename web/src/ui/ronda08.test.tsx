import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { Item } from "../generated/item";
import { diagnose, isCertain, isFormError } from "../state/diagnose";
import { gapAccepts } from "../state/equivalents";
import { gradeWrite, personHint } from "../state/write";
import { fromItems, ItemRunner } from "./ItemRunner";

afterEach(() => { cleanup(); localStorage.clear(); });

describe("ronda 8 · primero el error que se ve en la frase, luego el sinónimo", () => {
  const cases: [string, string, RegExp][] = [
    ["Ti ho inviado una mail.", "Ti ho mandato una mail.", /inviado.*inviato/],
    ["Il bus si ferma davanti di casa mia.", "L'autobus si ferma di fronte a casa mia.", /davanti di.*davanti a/],
    ["Lui si sedette vicino di me.", "È seduta accanto a me.", /vicino di me.*vicino a me/],
    ["Il locale è davanti del cinema.", "Il bar è di fronte al cinema.", /davanti del.*davanti al/],
  ];
  it.each(cases)("%s", (said, right, cause) => {
    const [first] = diagnose(said, right);
    expect(first).toMatch(cause);
    expect(isCertain(first) && isFormError(first)).toBe(true);
  });
  it("no marca italiano correcto ni lo que también está en la guardada", () => {
    expect(diagnose("Il mio vicino di casa è gentile.", "Il vicino è simpatico.").some(isCertain)).toBe(false);
  });
});

describe("ronda 8 · ordenar: otro orden posible no se da por malo", () => {
  const item = (tokens: string[], answer: string[], end: string, es: string): Item => ({ id: "r1", type: "reorder", prompt_es: `Ordena las palabras: «${es}»`, tokens, answer, end, requires_server: false, review_status: "validated" }) as unknown as Item;
  it("«Oggi come ti senti» es una versión distinta, no «No es así»", () => {
    render(<ItemRunner items={fromItems([item(["ti", "oggi", "senti", "come"], ["come", "ti", "senti", "oggi"], ".", "Cómo te sientes hoy.")])} onFinish={() => undefined} />);
    for (const w of ["oggi", "come", "ti", "senti"]) fireEvent.click(screen.getAllByText(w).at(-1)!);
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.queryByText("Tu versión es distinta") ?? screen.queryByText("¡Correcto!")).toBeTruthy();
    expect(screen.queryByText(/No es así/)).toBeNull();
  });
});

describe("ronda 8 · barrido: números en cifras y descuidos que no lo son", () => {
  const T = (w: string) => (({ pulizia: "it", policia: "es" }) as Record<string, "it" | "es">)[w];
  it("las cifras valen como el número escrito, salvo si el número es lo que se pregunta", () => {
    expect(gradeWrite("Suonano il campanello alle 8", ["Suonano il campanello alle otto."]).result).toBe("ok");
    expect(gradeWrite("Ho 28 anni", ["Ho ventotto anni."]).result).toBe("ok");
    expect(gradeWrite("Ho 23 anni", ["Ho ventitré anni."]).result).toBe("ok");
    expect(gapAccepts("Arrivo ___.", ["alle nove"], "alle 9", "Llego a las nueve.")).toBe(true);
    expect(gapAccepts("Arrivo alle ___.", ["nove"], "9", "Llego a las nueve.")).toBe(false);
  });
  it.each([["Sta arrivando la pulizia!", "Sta arrivando la polizia!"], ["Chiamate la policia!", "Chiamate la polizia!"], ["Stiamo pagado il conto.", "Stiamo pagando il conto."], ["Tornarò alle dieci", "Tornerò alle dieci."], ["Noi utilizzamo Internet", "Noi utilizziamo Internet."]])("«%s» no es un descuido", (said, right) => {
    expect(gradeWrite(said, [right], undefined, false, undefined, T).result).toBe("wrong");
  });
  it("la doble que falta se sigue perdonando, y en una palabra suelta solo eso", () => {
    expect(gradeWrite("Firmerò il contrato", ["Firmerò il contratto."], undefined, false, undefined, T).result).toBe("typo");
    expect(gradeWrite("purtropo", ["purtroppo"], undefined, false, undefined, T, true).result).toBe("typo");
    expect(gradeWrite("munichipio", ["municipio"], undefined, false, undefined, T, true).result).toBe("wrong");
  });
});

describe("ronda 8 · «ustedes» es voi también con el posesivo", () => {
  it.each([["Acepto la propuesta de ustedes.", "Accetto la vostra proposta."], ["Los vi a ustedes.", "Vi ho visti."]])("%s", (es, it) => expect(personHint(es, [it])).toBe("(ustedes = voi)"));
});
