// Ronda 23, informe del profesor y menor 1 del diseñador (docs/loop/ronda-23-profesor.md, docs/loop/ronda-23-disenador.md).
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { reserveParts } from "../content/load";
import { diagnose } from "../state/diagnose";
import { closest, equivalents, usualIn } from "../state/equivalents";
import { gapMisfit, leftOut } from "../state/gapFit";
import { wideSlip } from "../state/themeSlip";
import type { VerbsDoc } from "../state/verbs";
import { readPack } from "../test/realPack";
import { Cloze } from "./items/Cloze";
import { Write } from "./items/Write";
import { glossesOf, RulesProvider, tongueOf } from "./kit/RulesContext";
import { RunProvider } from "./kit/RunContext";

const pack = readPack();
reserveParts(pack.course, pack.sentences);
const verbs = JSON.parse(readFileSync("public/content/verbs.json", "utf8")) as VerbsDoc, glosses = glossesOf(pack), tongue = tongueOf(pack), gloss = (w: string) => glosses.get(w);
const why = (said: string, right: string, es: string) => diagnose(said, right, { verbs, gloss, tongue, es }).join(" · ");
afterEach(cleanup);

describe("huecos: una palabra que no cabe se dice, y una que podría valer no se tacha", () => {
  const misfit = (answers: string[], said: string, es: string) => gapMisfit(answers, said, es, { gloss, verbs, tongue });
  it("otra clase de palabra, u otro significado", () => {
    expect(misfit(["cucchiaio"], "parliamo", "Esto es una cuchara.")?.why).toBe("Tipo de palabra: aquí va un sustantivo, «cucchiaio», «la cuchara». «parliamo» es de «parlare» (hablar), un verbo conjugado.");
    expect(misfit(["abitano"], "sempre", "¿Ellos viven en Argelia?")?.why).toContain("aquí va un verbo conjugado, «abitano»");
    expect(misfit(["conosci"], "dormi", "Tú la conoces.")?.why).toBe("Significado: «dormi» es de «dormire» (dormir). Aquí va «conosci», de «conoscere» (conocer).");
    expect(misfit(["dovrei"], "parliamo", "Yo debería leer el libro.")?.why).toContain("la forma de yo (io)");
    expect(misfit(["figlio"], "parliamo", "Tengo un hijo.")?.why).toBe("Tipo de palabra: aquí va un sustantivo, «figlio», «el hijo». «parliamo» es de «parlare» (hablar), un verbo conjugado.");   // «figlio» también es de «figliare»
    expect(misfit(["sbaglio"], "parliamo", "Si me equivoco, por favor, corrígeme.")?.why).toBe("Significado: «parliamo» es de «parlare» (hablar). Aquí va «sbaglio».");
    expect(misfit(["si"], "tavolo", "Se habla griego.")).toEqual({ why: "Tipo de palabra: aquí va una palabra corta, «si». «tavolo» es «la mesa», un sustantivo.", hint: "«tavolo» es «la mesa». Aquí va una palabra corta, no un sustantivo." });
    expect(misfit(["una"], "nessuna", "No había una nube en el cielo.")).toBeUndefined();
    expect(misfit(["sono"], "parliamo", "¿Ellos están aquí?")?.why).toContain("Verbo equivocado: aquí va «sono»");
  });
  it("la pista del primer intento no dice la respuesta", () => {
    for (const [a, w, es] of [["cucchiaio", "parliamo", "Esto es una cuchara."], ["conosci", "dormi", "Tú la conoces."], ["pronto", "presto", "Estoy preparado para votar."]]) { const m = misfit([a], w, es); expect(m).toBeDefined(); expect(m!.hint).not.toContain(a); }
  });
  it("otra forma de la misma palabra, un casi sinónimo o una palabra corta: no se afirma nada", () => {
    for (const [a, w, es] of [["curioso", "curiosa", "Tengo curiosidad."], ["hai", "avete", "No puedo creerme lo que dices."], ["cominciano", "iniziano", "Las clases empiezan el lunes."], ["di", "per", "Es italiano de nacimiento."], ["veloce", "forte", "El automóvil corre rápido."], ["mamma", "madre", "¿Cómo se llama tu mamá?"], ["incontriamo", "vediamo", "¿Por qué no nos encontramos a las dos?"], ["nessun", "il", "No tengo un perro."]]) expect(misfit([a], w, es), `${a} / ${w}`).toBeUndefined();
  });
  it("los falsos amigos se explican por su significado, no por las letras (I6)", () => {
    expect(misfit(["pronto"], "presto", "Estoy preparado para votar.")?.hint).toBe("Falso amigo: «presto» es «temprano». No es lo que dice la frase.");
    expect(misfit(["presto"], "pronto", "Él se levanta temprano.")?.hint).toBe("Falso amigo: «pronto» es «listo». No es lo que dice la frase.");
  });
});

describe("«Tu versión es distinta» no resta en el examen, y «No es así» sí", () => {
  const answer = async (text: string, right: string, es: string, said: string) => {
    const onCheck = vi.fn(), item = { id: "x", type: "cloze", text, answers: [right], hint_es: es, target_error_codes: [], requires_server: false } as never;
    const { container, getByText } = render(<RulesProvider capsules={pack.capsules} units={pack.course.units} verbs={verbs} glosses={glosses} tongue={tongue}><RunProvider value={{ retry: false, onCheck }}><Cloze item={item} onAnswer={() => undefined} /></RunProvider></RulesProvider>);
    fireEvent.change(container.querySelector("input")!, { target: { value: said } });
    await act(async () => { fireEvent.click(getByText("Comprobar")); });
    return { head: container.querySelector(".feedback .head")?.textContent ?? "", unsure: onCheck.mock.calls.at(-1)?.[2] as boolean };
  };
  it("el título y la nota dicen lo mismo", async () => {
    const open = await answer("Perché non ci ___ alle due?", "incontriamo", "¿Por qué no nos encontramos a las dos?", "vediamo");
    expect(open.head).toContain("Tu versión es distinta"); expect(open.unsure).toBe(true);
    cleanup();
    const wrong = await answer("Questo è un ___.", "cucchiaio", "Esto es una cuchara.", "parliamo");
    expect(wrong.head).toContain("No es así"); expect(!!wrong.unsure).toBe(false);
  });
});

describe("pasado e imperfecto (G1, I1, I2)", () => {
  const PP = ["ERR_PP_VS_IMPERFETTO"];
  it("«è cominciato a piovere» se acepta, y no se dice que «cominciare» va solo con «avere»", () => {
    const s = pack.sentences.find((x) => x.id === "a_398db5eb") as unknown as { alt_ia?: string[]; alt?: string[] };
    expect([...(s.alt ?? []), ...(s.alt_ia ?? [])]).toContain("Mentre tornavo a casa, è cominciato a piovere.");
    expect(why("La festa ha finito.", "La festa è finita.", "La fiesta terminó.")).not.toContain("este verbo forma el pasado con");
    expect(why("Sono vissuto a Roma.", "Ho vissuto a Roma.", "Viví en Roma.")).toContain("con los dos");
  });
  it("«sono stati» y «è stato» son pasado, y en esta lección son el error de la lección", () => {
    for (const [a, b, es] of [["Si sono sposati quando sono stati ancora giovani.", "Si sono sposati quando erano ancora giovani.", "Se casaron cuando aún eran jóvenes."], ["È stato tardi quando è finita la festa.", "Era tardi quando è finita la festa.", "Era tarde cuando terminó la fiesta."]]) {
      const c = diagnose(a, b, { verbs, gloss, tongue, es });
      expect(c[0]).toContain("es passato prossimo"); expect(c.join()).not.toMatch(/es presente|También cambia/); expect(wideSlip(c, PP)).toBeDefined();
    }
  });
  it("«Mentre cucinavo, ha arrivato Anna»: el error es el auxiliar, no «mentre»", () => {
    const c = why("Mentre cucinavo, ha arrivato Anna.", "Mentre cucinavo, è arrivata Anna.", "Mientras yo cocinaba, llegó Anna.");
    expect(c).toContain("Auxiliar"); expect(c).not.toContain("mentre");
    expect(why("Mentre ho cucinato, è arrivata Anna.", "Mentre cucinavo, è arrivata Anna.", "Mientras yo cocinaba, llegó Anna.")).toContain("imperfetto");
  });
});

describe("género abierto (I3), fechas (I4, I5) y días (I7)", () => {
  it("quien habla puede ser una mujer si el español no lo dice", () => {
    const forms = (id: string) => { const s = pack.sentences.find((x) => x.id === id) as unknown as { it: string; alt?: string[]; alt_ia?: string[] }; return [s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])]; };
    expect(forms("s_866992")).toContain("Quando mi sono svegliata stava nevicando."); expect(forms("s_1316609")).toContain("Si è persa mentre camminava nei boschi."); expect(forms("s_2128804")).toContain("Pioveva forte quando mi sono alzata stamattina.");
  });
  it("«il dieci di novembre» vale, con la nota de lo normal; «la luce di maggio» no se toca", () => {
    expect(equivalents("Il mio compleanno è il dieci novembre.", "Mi cumpleaños es el diez de noviembre.")).toContain("Il mio compleanno è il dieci di novembre.");
    expect(usualIn("Il mio compleanno è il 10 di novembre.", "Il mio compleanno è il dieci novembre.")).toBe("Vale, pero lo normal es sin «di»: «il 10 novembre».");
    expect(equivalents("La luce di maggio è bella.", "La luz de mayo es bella.")).toEqual(["La luce di maggio è bella."]);
    expect(pack.sentences.filter((s) => /(?:due|dieci) di (?:gennaio|agosto)/.test(s.it))).toEqual([]);
  });
  it("«l'uno settembre» se corrige con «il primo», no con «l'1»", () => {
    expect(closest("Oggi è l'uno settembre.", ["Oggi è l'1 settembre.", "Oggi è il primo settembre."])).toBe("Oggi è il primo settembre.");
  });
  it("«el lunes» → «lunedì» está bien sin artículo, y se explica «il lunedì»", async () => {
    const item = { id: "word_u25_lunedì", type: "translate_es_it", source_es: "el lunes", accepted_it: ["il lunedì", "lunedì"], target_error_codes: ["ERR_VOC_TEMPO"], requires_server: false } as never;
    const { container, getByText } = render(<Write item={item} onAnswer={() => undefined} />);
    fireEvent.change(container.querySelector("textarea, input")!, { target: { value: "lunedì" } });
    await act(async () => { fireEvent.click(getByText("Comprobar")); });
    expect(container.textContent).toContain("Correcto"); expect(container.textContent).toContain("«Il lunedì» son todos los lunes"); expect(container.textContent).not.toContain("Falta el artículo");
  });
});

describe("errores claros que la app no reconocía (menores 1, 3, 8 y 9)", () => {
  it.each([
    ["Di agli altri di sbrigarsi.", "Di' agli altri di sbrigarsi.", "Diles a los demás que se den prisa.", "con apóstrofo"],
    ["Lei è in cinta.", "Lei è incinta.", "Ella está embarazada.", "se escribe junto"],
    ["La gente sono fuori.", "La gente sta fuori.", "La gente está afuera.", "«gente» es singular"],
    ["C'è duemila libri.", "Ci sono duemila libri.", "Hay dos mil libros.", "«ci sono», no «c'è»"],
    ["Piove molto nel giugno.", "Piove molto a giugno.", "Llueve mucho en junio.", "con los meses no va artículo"],
    ["Sono a Boston dal ottobre.", "Sono a Boston da ottobre.", "Estoy en Boston desde octubre.", "«da ottobre»"],
    ["Mikey ha treci anni.", "Mikey ha tredici anni.", "Mikey tiene trece años.", "«tredici», no «treci»"],
    ["È le due meno un quarto.", "Sono le due meno un quarto.", "Son las dos menos cuarto.", "la hora va en plural"],
    ["Bevi altro bicchiere.", "Bevi un altro bicchiere.", "Bebe otro vaso.", "«un altro bicchiere»"],
  ])("%s", (said, right, es, text) => { expect(why(said, right, es)).toContain(text); });
  it("«Dì la verità», con acento, no es un error", () => { expect(why("Dì la verità!", "Di' la verità!", "¡Di la verdad!")).toBe(""); });
});

describe("dejar fuera la palabra que no se sabe es un fallo, no «otra versión»", () => {
  const out = (said: string, right: string, es: string) => leftOut(said, [right], es, { gloss, verbs });
  it("se dice qué falta; la pista lo dice en español", () => {
    const m = out("Mio guida molto bene.", "Mio padre guida molto bene.", "Mi padre maneja muy bien.");
    expect(m?.why).toContain("Falta «padre»"); expect(m?.hint).not.toContain("padre»: "); expect(m?.hint).toContain("revisa cómo dijiste");
    expect(out("La gente si è.", "La gente si è alzata.", "La gente se levantó.")?.why).toBe("Falta «alzata»: sin esa palabra, la frase queda a medias.");
  });
  it.each([
    ["Parlo italiano.", "Io parlo italiano.", "Yo hablo italiano."], ["Chi sta ridendo?", "Chi è che sta ridendo?", "¿Quién se está riendo?"], ["Dove sono?", "Dove sono io?", "¿Dónde estoy?"], ["Sono mie.", "Sono mie loro.", "Ellas son mías."],
    ["L'ho incontrata tornando a casa.", "L'ho incontrata mentre tornando a casa.", "La encontré mientras volvía a casa."], ["Non ci vorrà molto.", "Non ci vorrà molto tempo.", "No tomará mucho tiempo."],
  ])("«%s» está entera: no se dice que falte nada", (said, right, es) => { expect(out(said, right, es)).toBeUndefined(); });
  it("en el ejercicio: «No es así» con la palabra que falta", async () => {
    const item = { id: "it_translate_x", type: "translate_es_it", source_es: "Mi padre maneja muy bien.", accepted_it: ["Mio padre guida molto bene."], target: "padre", target_error_codes: ["ERR_VOC_FAMIGLIA"], requires_server: false } as never, onCheck = vi.fn();
    const { container, getByText } = render(<RulesProvider capsules={pack.capsules} units={pack.course.units} verbs={verbs} glosses={glosses} tongue={tongue}><RunProvider value={{ retry: false, onCheck }}><Write item={item} onAnswer={() => undefined} /></RunProvider></RulesProvider>);
    fireEvent.change(container.querySelector("textarea, input")!, { target: { value: "Mio guida molto bene." } });
    await act(async () => { fireEvent.click(getByText("Comprobar")); });
    expect(container.querySelector(".feedback .head")?.textContent).toContain("No es así"); expect(container.querySelector(".feedback")?.textContent).toContain("Falta «padre»"); expect(!!onCheck.mock.calls.at(-1)?.[2]).toBe(false);
  });
});

describe("ninguna lección se aprueba solo reconociendo", () => {
  it("todas piden escribir y tienen «Ahora tú»", () => { for (const u of pack.course.units) { expect(u.productive, u.id).not.toBe(false); expect(u.parts.prueba.length, u.id).toBeGreaterThan(0); } });
  it("«prima di» ocupa al menos tres preguntas de su prueba", () => {
    const u = pack.course.units.find((x) => x.id === "u84")!, it = new Map(pack.sentences.map((s) => [s.id, s.it]));
    expect(u.parts.prueba.filter((id) => /prima di/i.test(it.get(id) ?? "")).length).toBeGreaterThanOrEqual(3);
  });
});
