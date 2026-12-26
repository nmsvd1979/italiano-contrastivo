import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readPack } from "../test/realPack";
import { tongueOf } from "../ui/kit/RulesContext";
import { diagnose } from "./diagnose";
import { eitherSex, equivalents, gapAccepts, modalAux } from "./equivalents";
import { typicalErrors } from "./typicalErrors";
import { fitsHint, gradeWrite } from "./write";
import type { VerbsDoc } from "./verbs";

const verbs = JSON.parse(readFileSync("public/content/verbs.json", "utf8")) as VerbsDoc, tongue = tongueOf({ ...readPack(), verbs });

// Pasada única (docs/loop/ronda-24.md): respuestas correctas que se rechazaban y errores frecuentes que quedaban sin explicación.
const words = (t: string) => t.toLowerCase().replace(/[.,!?]/g, "").trim();
const named = (said: string, ref: string, es = "") => typicalErrors(said, ref, [ref], { es, verbs, tongue }).map((x) => x.text).join(" ");

describe("quien escribe puede ser hombre o mujer si el español no lo dice", () => {
  it("vale el participio en los dos géneros", () => {
    expect(eitherSex("Sono arrivato ieri.", "Llegué ayer.").map(words)).toContain("sono arrivata ieri");
    expect(equivalents("Siamo andati al cinema.", "Fuimos al cine.").map(words)).toContain("siamo andate al cinema");
  });
  it("no vale si el español lo dice o la frase nombra a quien", () => {
    expect(eitherSex("Sono stanco.", "Estoy cansado.")).toEqual([]);
    expect(eitherSex("Il treno è arrivato.", "El tren llegó.").map(words)).not.toContain("il treno è arrivata");
  });
});

describe("«dovere», «potere» y «volere» con un verbo de «essere»", () => {
  it("aceptan los dos auxiliares", () => {
    expect(modalAux("Sono dovuto andare in America.").map(words)).toContain("ho dovuto andare in america");
  });
  it("con «essere» concuerdan con quien lo hace, y de un nombre propio no se supone", () => {
    expect(modalAux("Mia moglie non ha potuto venire.")).toEqual(["Mia moglie non è potuta venire."]);
    expect(modalAux("Anna ha dovuto tornare a casa.")).toEqual([]);
    expect(modalAux("Ho dovuto andare a casa.")).toEqual(["Sono dovuto andare a casa.", "Sono dovuta andare a casa."]);
  });
  it("no toca otros verbos", () => expect(modalAux("Ho mangiato una mela.")).toEqual([]));
});

describe("en un hueco vale el verbo con su sujeto", () => {
  it("si la persona es la del verbo", () => {
    expect(gapAccepts("___ dire la verità.", ["Dovevo"], "Io dovevo", "Yo tenía que decir la verdad.")).toBe(true);
    expect(gapAccepts("___ dire la verità.", ["Dovevo"], "Tu dovevo", "Yo tenía que decir la verdad.")).toBe(false);
  });
});

describe("errores frecuentes que ahora se explican", () => {
  it.each([
    ["Ho due libro.", "Ho due libri.", "Tengo dos libros.", /plural/],
    ["Loro amano di cantare.", "Loro amano cantare.", "A ellos les encanta cantar.", /Sobra «di»/],
    ["Mi piace latte.", "Mi piace il latte.", "Me gusta la leche.", /artículo/],
    ["Io vengo da Norvegia.", "Io vengo dalla Norvegia.", "Yo vengo de Noruega.", /artículo/],
    ["Va fare una passeggiata?", "Va a fare una passeggiata?", "¿Va a dar un paseo?", /«a»/],
    ["I bambini voleranno un gelato.", "I bambini vorranno un gelato.", "Los niños querrán un helado.", /volare/],
    ["State calmo.", "State calmi.", "Quédense tranquilos.", /varios/],
  ])("%s", (said, ref, es, note) => expect(named(said, ref, es)).toMatch(note));
  it("no dice nada de una frase bien escrita", () => expect(named("Mi piace leggere.", "Mi piace leggere.", "Me gusta leer.")).toBe(""));
});

describe("no llama error a lo que es otra forma", () => {
  it("«comprammo» es otro pasado, no una falta de ortografía", () =>
    expect(diagnose("Comprammo la casa nel 2018.", "Abbiamo comprato la casa nel 2018.", { es: "Compramos la casa en 2018.", verbs, tongue }).join(" ")).not.toMatch(/Ortografía/));
  it("«Cosa dice?» por «¿Qué está diciendo?»", () => expect(equivalents("Cosa sta dicendo?", "¿Qué está diciendo?")).toContain("Cosa dice?"));
  it("el condicional de cortesía", () => {
    const text = diagnose("Vorresti un caffè?", "Vuoi un caffè?", { es: "¿Quieres un café?", verbs, tongue }).join(" ");
    expect(text).toMatch(/cortés/);
    expect(text).not.toMatch(/Tiempo verbal/);
  });
  it("«sono di colore marrone» no concuerda con el nombre", () =>
    expect(diagnose("I miei occhi sono di colore marrone.", "I miei occhi sono marroni.", { es: "Mis ojos son marrones.", verbs, tongue }).join(" ")).not.toMatch(/Terminación/));
});

describe("el sujeto escrito con su verbo en pasado", () => {
  it.each([["Io ero", "Ero", "Yo estaba"], ["Tu eri", "Eri", "Estabas"], ["Lui era", "Era", "Él estaba"], ["Noi eravamo", "Eravamo", "Estábamos"], ["Voi eravate", "Eravate", "Ustedes estaban"], ["Tu avevi fame e poi eri", "Avevi fame e poi eri", "Tenías hambre y después estabas"]])("%s", (said, stored, es) =>
    expect(gradeWrite(`${said} qui.`, [`${stored} qui.`], `${es} aquí.`).result).toBe("ok"));
  it("si no van juntos, sigue siendo error", () => {
    expect(gradeWrite("Tu era qui.", ["Eri qui."], "Estabas aquí.").result).not.toBe("ok");
    expect(gradeWrite("Io eri qui.", ["Ero qui."], "Yo estaba aquí.").result).not.toBe("ok");
  });
  it("«Attenti alle api» vale para varios aunque no lleve verbo", () =>
    expect(fitsHint("Tengan cuidado con las abejas.", ["Fate attenzione alle api.", "Attenti alle api."])).toContain("Attenti alle api."));
});
