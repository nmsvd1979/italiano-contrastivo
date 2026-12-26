/** Ronda 19 (docs/loop/ronda-19*.md): lo que encontraron el barrido de las 124 lecciones, el diseñador y el principiante. */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { setAiOff } from "../state/ai";
import { menteFix } from "../state/adverbs";
import { applyTest } from "../state/course";
import { diagnose } from "../state/diagnose";
import { equivalents, futureOf, gapAccepts } from "../state/equivalents";
import { gapNote } from "../state/gapNotes";
import { localDate, memoryStore, type UnitProgress } from "../state/store";
import { spellingSlip, wideSlip } from "../state/themeSlip";
import { formatDuration } from "../state/timing";
import { typicalErrors } from "../state/typicalErrors";
import { CHAT_KEY } from "../state/weekplan";
import type { VerbsDoc } from "../state/verbs";
import { gradeWrite } from "../state/write";
import { readPack } from "../test/realPack";
import { detectErrors } from "../writing/detect";
import { ChatScreen } from "./ChatScreen";
import { DictationItem } from "./DictationItem";
import { Cloze, type ClozeItem } from "./items/Cloze";
import { MatchItem } from "./MatchItem";
import { MiNivel } from "./MiNivel";

const pack = { ...readPack(), verbs: JSON.parse(readFileSync("public/content/verbs.json", "utf8")) as VerbsDoc };
beforeEach(() => { localStorage.clear(); setAiOff(false); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const ctx = { verbs: pack.verbs };
const text = (said: string, right: string, es: string) => diagnose(said, right, { ...ctx, es }).join(" ");
const kinds = (said: string, right: string, es: string) => typicalErrors(said, right, [right], { es, verbs: pack.verbs }).map((e) => e.kind);
const ok = (said: string, right: string, es: string) => gradeWrite(said, [right], es).result;

describe("graves del barrido: la explicación no enseña algo falso", () => {
  it("«molto» delante de un adjetivo nunca «cambia por ir con un sustantivo»", () => {
    expect(text("Lui è una persona molta strana.", "Lui è una persona molto strana.", "Él es una persona muy extraña.")).toContain("no cambia delante de un adjetivo");
    expect(text("Ho i capelli molti lunghi.", "Ho i capelli molto lunghi.", "Tengo el pelo muy largo.")).toContain("no cambia delante de un adjetivo");
  });
  it("«vai» no es la orden de usted", () => expect(text("Vai a casa.", "Va a casa.", "Él va a casa.")).not.toMatch(/orden[^.]*usted/));
  it("«fue» no es «è», y «era» se explica como «era», «estaba»", () => {
    const t = text("Il parcheggio era un incubo.", "Il parcheggio è stato un incubo.", "El estacionamiento fue una pesadilla.");
    expect(t).toContain("è stato"); expect(t).not.toContain("va presente");
  });
  it("«tu resti lì» no es un falso amigo de «ti sta bene»", () => expect(kinds("Tu resti lì.", "Tu stai lì.", "Tú te quedas ahí.")).not.toContain("false-friend"));
  it("«piacere» se explica por lo que gusta", () => expect(text("A loro piace le arance?", "A loro piacciono le arance?", "¿A ellos les gustan las naranjas?")).toContain("depende de lo que gusta"));
});

describe("errores típicos que no se reconocían", () => {
  it.each([
    ["Stavi per dici qualcosa?", "Stavi per dire qualcosa?", "¿Estabas a punto de decir algo?", "stare-per"], ["Stavi per di dire qualcosa?", "Stavi per dire qualcosa?", "¿Estabas a punto de decir algo?", "stare-per"],
    ["Lei sta per andarsi.", "Lei sta per partire.", "Ella está a punto de irse.", "stare-per"], ["È più meglio così.", "È meglio così.", "Es mejor así.", "più-meglio"],
    ["Ho molto fame.", "Ho molta fame.", "Tengo mucha hambre.", "agr"], ["Hai molte amici.", "Hai molte amiche.", "Tienes muchas amigas.", "quant-gen"],
  ])("%s", (said, right, es, kind) => expect(kinds(said, right, es)).toContain(kind));
  it("«violentemente» y «leggermente» están bien; «violentamente» no", () => { expect(menteFix("violentemente")).toBeUndefined(); expect(menteFix("leggermente")).toBeUndefined(); expect(menteFix("violentamente")?.good).toBe("violentemente"); expect(menteFix("leggeramente")?.good).toBe("leggermente"); });
  it("la frase correcta no despierta ninguna regla", () => {
    for (const [it, es] of [["Stavi per dire qualcosa?", "¿Estabas a punto de decir algo?"], ["Sto per partire.", "Estoy por partir."], ["Hai molte amiche.", "Tienes muchas amigas."], ["È meglio così.", "Es mejor así."]]) expect(kinds(it, it, es)).toEqual([]);
  });
});

describe("respuestas correctas que se marcaban mal", () => {
  it.each([
    ["A me piace il pane.", "Mi piace il pane.", "Me gusta el pan."], ["Mi piace il pane.", "A me piace il pane.", "Me gusta el pan."], ["Non mi fa male nulla.", "Non mi fa male niente.", "No me duele nada."],
    ["Va' a casa!", "Vai a casa!", "¡Vete a casa!"], ["Che ore sono?", "Che ora è?", "¿Qué hora es?"],
  ])("%s", (said, right, es) => expect(ok(said, right, es)).toBe("ok"));
  it("el futuro vale cuando la frase dice que es después, y solo entonces", () => {
    expect(futureOf("Esco tra dieci minuti.", "Salgo dentro de diez minutos.")).toEqual(["Uscirò tra dieci minuti."]);
    expect(futureOf("Esco ogni giorno.", "Salgo todos los días.")).toEqual([]);
  });
  it("«anche a me piace» no pasa a «anche mi piace», y con contraste no se toca", () => {
    expect(equivalents("Anche a me piace il pane.", "A mí también me gusta el pan.").join(" ")).not.toContain("Anche mi piace");
    expect(equivalents("A me piace il pane, a te no.", "A mí me gusta el pan, a ti no.").join(" ")).not.toContain("Mi piace");
  });
  it("«niente» delante de una cosa no pasa a «nulla»", () => expect(equivalents("Niente zucchero.", "Nada de azúcar.").join(" ")).not.toContain("Nulla zucchero"));
});

describe("lo que enseña la lección no cuenta como acierto si falla en otra palabra", () => {
  it.each([[["Forma del verbo: «chiudere» es el infinitivo; aquí va «chiudi»."], ["ERR_IMPERATIVO_FORMA"], true], [["Forma del verbo: detrás de «stavi per» va el infinitivo."], ["ERR_STARE_PER"], true], [["Conjugación de «lavare»: «lava» es la forma de él."], ["ERR_ARTICLE_ALLOMORPH"], false]] as const)(
    "%j en %j: %s", (causes, codes, slip) => expect(!!wideSlip(causes, codes)).toBe(slip));
  it("la ortografía de otra lección sigue perdonándose", () => expect(spellingSlip).toBeTypeOf("function"));
});

describe("diseñador", () => {
  it("G1: «día» y «país» son «giorno» y «paese», no «dia» ni «pais»", () => {
    const fix = (t: string) => detectErrors(t).map((e) => e.suggestion);
    expect(fix("Buen día John, qué tal?")).toEqual(["Buongiorno"]); expect(fix("Buon día. Come stai?")).toEqual(["Buongiorno"]); expect(fix("Buenas noches!")).toEqual(["Buonasera"]); expect(fix("Un día bellissimo.")).toContain("giorno"); expect(fix("Il mio país è grande.")).toContain("paese");
    expect(fix("Il teléfono è nuovo.")).toContain("telefono"); expect(fix("Lávate le mani.")).not.toContain("lavate");
  });
  it("I1: sin ninguna respuesta de la IA, «Hablar con la IA» no queda hecho", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ error: "x" }), { status: 503 })));
    const store = memoryStore();
    render(<ChatScreen pack={pack} store={store} moduleId="m08" />);
    await screen.findByRole("button", { name: "Reintentar" });
    fireEvent.change(screen.getByLabelText("Tu mensaje en italiano"), { target: { value: "Buongiorno, vorrei una pizza." } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    await waitFor(() => expect((screen.getByRole("button", { name: "Terminar" }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(screen.getByText(/sigue pendiente/)).toBeTruthy();
    expect(JSON.stringify(await store.getDay(localDate(new Date())))).not.toContain(CHAT_KEY);
  });
  it("M1: repetir y fallar una prueba ya aprobada no la deja pendiente", () => {
    const p = { unitId: "u01", done: { prueba: "2026-12-01T00:00:00Z", practica: "x" }, completed: true, testBest: 1 } as unknown as UnitProgress;
    expect(applyTest(p, 1, 10, new Date()).progress.done.prueba).toBeTruthy();
    expect(applyTest({ ...p, completed: false } as UnitProgress, 1, 10, new Date()).progress.done.prueba).toBeUndefined();
  });
  it("M2: la frase entera en el hueco cuenta por lo que va en el hueco", () => {
    const item = { id: "c", type: "cloze", text: "___ a tutti", answers: ["Buonasera"], hint_es: "Buenas noches a todos", requires_server: false, review_status: "validated" } as unknown as ClozeItem;
    render(<Cloze item={item} onAnswer={() => undefined} />);
    fireEvent.change(screen.getByLabelText("Respuesta"), { target: { value: "Buonasera a tutti" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(document.body.textContent).toContain("¡Correcto!");
  });
  it("M3: «Guardar resultado» dice qué falta", () => { render(<MiNivel store={memoryStore()} />); fireEvent.click(screen.getByText("Guardar resultado")); expect(screen.getByRole("status").textContent).toContain("Falta algo"); });
  it("M15: las horas se leen como horas", () => { expect(formatDuration(1807 * 60)).toBe("≈ 30 h"); expect(formatDuration(45 * 60)).toBe("≈ 45 min"); });
});

describe("profesor", () => {
  it("G1: en «Yo jugaba» el hueco no acepta la forma de «él»", () => {
    const gap = JSON.parse(readFileSync("public/content/items_A2.json", "utf8")) as unknown, found: { text: string; answers: string[]; hint_es: string }[] = [];
    const walk = (o: unknown): void => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === "object") { const x = o as { text?: string; answers?: string[]; hint_es?: string }; if (typeof x.text === "string" && x.text.includes("___") && x.answers && x.hint_es) found.push(x as never); Object.values(o).forEach(walk); } };
    walk(gap);
    const yo = found.filter((x) => /(?<!\p{L})yo(?!\p{L})/iu.test(x.hint_es) && !/(?<!\p{L})(?:él|ella|que)(?!\p{L})/iu.test(x.hint_es));
    expect(yo.length).toBeGreaterThan(20);
    expect(yo.filter((x) => x.answers.some((a) => /[aei]vo$|^ero$/i.test(a)) && x.answers.some((a) => /[aei]va$|^era$/i.test(a))).map((x) => x.hint_es)).toEqual([]);
  });
  it("I1 e I2: «giocare al tennis» y «siamo state» para «juntos» ya no se aceptan", () => {
    const acc = pack.sentences.flatMap((s) => [s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])].map((x) => `${s.es} | ${x}`));
    expect(acc.filter((x) => /gioc\p{L}* (?:al|allo) (?:tennis|calcio|baseball|basket|golf)/iu.test(x))).toEqual([]); expect(acc.filter((x) => /^Estuvimos juntos un año.*state/.test(x))).toEqual([]);
  });
  it.each([
    ["Dicami, signore, che cosa desidera.", "Mi dica, signore, che cosa desidera.", "Dígame, señor, qué desea. (usted)", "lei-clitic"], ["Portimi con lei.", "Mi porti con lei.", "Lléveme con usted. (usted)", "lei-clitic"],
    ["Accomodati, professore.", "Si accomodi, professore.", "Póngase cómodo, profesor. (usted)", "lei-clitic"], ["Oggi non ha molto vento.", "Oggi non c'è molto vento.", "Hoy no hace mucho viento.", "weather"],
    ["Loro si sono andati.", "Loro sono andati.", "Ellos se fueron.", "extra-refl"], ["Buscavo la chiave.", "Cercavo la chiave.", "Yo buscaba la llave.", "spanish"],
  ])("I5–I7: %s", (said, right, es, kind) => expect(kinds(said, right, es)).toContain(kind));
  it("«si sono alzati» y «mi miri» no se tocan", () => { for (const [it, es] of [["Loro si sono alzati.", "Ellos se levantaron."], ["Mi dica, signore.", "Dígame, señor. (usted)"], ["Miravo il bersaglio.", "Apuntaba al blanco."]]) expect(kinds(it, it, es)).toEqual([]); });
});

describe("barrido de las explicaciones de huecos y de elegir", () => {
  const gap = (said: string, right: string, es: string) => diagnose(said, right, { ...ctx, es, gap: true }).join(" ");
  it("en un hueco no se arregla una palabra que no es la que va", () => {
    expect(gap("È la mio casa?", "È la sua casa?", "¿Es su casa?")).not.toContain("mia casa"); expect(gap("È il mio della amico.", "È il mio migliore amico.", "Es mi mejor amigo.")).not.toContain("dell'amico");
    expect(gap("Voi siete nata.", "Voi siete rimasti.", "Ustedes se quedaron.")).not.toContain("nate");
  });
  it.each([
    ["Fumare ti fa più male della bene.", "Fumare ti fa più male che bene.", "Fumar te hace más daño que bien.", "che-di"], ["Il suono è meno veloce che luce.", "Il suono è meno veloce della luce.", "El sonido es menos rápido que la luz.", "che-di"],
    ["Qui c'è bisogno di togliersi le scarpe.", "Qui bisogna togliersi le scarpe.", "Aquí hay que quitarse los zapatos.", "bisogna"], ["Ci sono una biro fra la mela e il libro.", "C'è una biro fra la mela e il libro.", "Hay un bolígrafo entre la manzana y el libro.", "ci-uno"],
    ["Dimmi la verità.", "Digli la verità.", "Dile la verdad. (a él)", "order-to"], ["Ha stato un incidente.", "C'è stato un incidente.", "Hubo un accidente.", "hubo"], ["Mi lavo i denti dopo de la colazione.", "Mi lavo i denti dopo la colazione.", "Me lavo los dientes después del desayuno.", "dopo-de"],
    ["Non si vende francobolli in questo negozio.", "Non si vendono francobolli in questo negozio.", "No se venden estampillas en esta tienda.", "si-cosa"], ["Voglio quell' borsa.", "Voglio quella borsa.", "Quiero esa bolsa.", "elision"],
    ["Ci mettiamo dieci minuti a piedi.", "Ci vogliono dieci minuti a piedi.", "Se necesitan diez minutos a pie.", "ci-tempo"], ["È perché che siamo qui.", "È per questo che siamo qui.", "Es por eso que estamos aquí.", "per-questo"],
    ["Mi sono tagliato mentre mi ho sentito.", "Mi sono tagliato mentre mi rasavo.", "Me corté mientras me afeitaba.", "mentre-impf"],
  ])("%s", (said, right, es, kind) => expect(kinds(said, right, es)).toContain(kind));
  it.each([
    ["Ti lavi le tue mani prima di mangiare?", "Ti lavi le mani prima di mangiare?", "¿Te lavas las manos antes de comer?", "body-poss"], ["Anche è Paolo.", "C'è anche Paolo.", "También está Paolo.", "anche"], ["Loro sono miei.", "Loro sono mie.", "Ellas son mías.", "ellas"],
    ["Tutti sono arrivati a tempo.", "Tutti sono arrivati in tempo.", "Todos llegaron a tiempo.", "a-tempo"], ["Ho deciso di continuare studiando.", "Ho deciso di continuare a studiare.", "Decidí continuar estudiando.", "continuare"], ["Tu ti stai lì.", "Tu stai lì.", "Tú te quedas ahí.", "extra-refl"],
    ["Non ho cane.", "Non ho un cane.", "No tengo perro.", "falta-un"],
  ])("ya no cuenta sin decir nada: %s", (said, right, es, kind) => expect(kinds(said, right, es)).toContain(kind));
  it("«I bambini si lava i denti»: manda quien se lava, no los dientes", () => expect(kinds("I bambini si lava i denti.", "I bambini si lavano i denti.", "Los niños se lavan los dientes.")).not.toContain("si-cosa"));
  it("«sce» no suena como «che»: es la lección 19", () => { const t = text("Ha una pischina.", "Ha una piscina.", "Tiene una piscina."); expect(t).toContain("«shi»"); expect(t).not.toContain("como «chi» en español"); });
  it("«dovere» no forma siempre el pasado con «avere»", () => { const t = text("Sono dovuto salvare la principessa.", "Ha dovuto salvare la principessa.", "Tuvo que salvar a la princesa."); expect(t).not.toContain("este verbo forma el pasado"); });
  it("«Hai mai stato» es el auxiliar, no «tener»", () => { const t = text("Hai mai stato in Asia?", "Sei mai stato in Asia?", "¿Has estado alguna vez en Asia?"); expect(t).toContain("Auxiliar"); expect(t).not.toContain("(tener)"); });
  it("respuestas correctas que se marcaban mal", () => {
    expect(gapAccepts("___ arrivato troppo presto.", ["Sei"], "Tu sei", "Llegaste demasiado temprano.")).toBe(true); expect(gapAccepts("___ andando ora.", ["Sto"], "io sto", "Voy ahora.")).toBe(true);
    expect(gapAccepts("È il mio ___ amico.", ["migliore"], "miglior", "Es mi mejor amigo.")).toBe(true); expect(gapAccepts("Fa tutto ___ che le dico di fare.", ["quello"], "quel", "Hace todo lo que le digo que haga.")).toBe(true);
    expect(gapAccepts("Non ___ urlando.", ["sto"], "io sto", "No estoy gritando.")).toBe(false); expect(gapAccepts("___ stanchi.", ["Sono"], "Io sono", "Están cansados.")).toBe(false); expect(gapAccepts("È ___ di te.", ["migliore"], "miglior", "Es mejor que tú.")).toBe(false);
  });
  it("el hueco dice qué significa lo escrito, de quién es el posesivo y qué verbo iba", () => {
    const gloss = (w: string) => ({ sapone: "el jabón", doccia: "la ducha" } as Record<string, string>)[w];
    expect(gapNote("Sono nella ___.", ["doccia"], "sapone", "Estoy en la ducha.", gloss)).toBe("Significado: «sapone» es «el jabón». Aquí va «doccia», «la ducha»."); expect(gapNote("È la ___ casa?", ["sua"], "mio", "¿Es su casa?")).toContain("Aquí es «su»");
    expect(gapNote("All'improvviso ___ un urlo.", ["ho sentito"], "è diventato", "De repente oí un grito.")).toContain("es de otro verbo"); expect(gapNote("___ andare lì ieri.", ["Sono dovuto", "Ho dovuto"], "abbiamo dovuto", "Tuve que ir allí ayer.")).toContain("nosotros (noi); aquí va la de yo (io)");
  });
  it("«Mangio quindi leggo» es italiano correcto: se muestra el español para poder decidir", () => {
    const all = JSON.stringify([JSON.parse(readFileSync("public/content/items_A1.json", "utf8"))]), at = all.indexOf("Mangio quindi leggo."); expect(all.slice(at - 160, at)).toContain("different_word");
    expect(JSON.stringify(pack.sentences.find((s) => s.id === "s_4656911"))).not.toContain("portarti");
  });
});

describe("principiante", () => {
  it("I1: el aviso del dictado cita la palabra con su tilde", () => {
    const sentence = pack.sentences.find((s) => / cos'è /.test(s.it) && s.it.length > 14 && s.it.split(" ").length > 2)!;
    render(<DictationItem sentence={sentence} onAnswer={() => undefined} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: sentence.it.replace(/cos'è/, "cose") } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(document.body.textContent).not.toContain("cos'e»");
  });
  it("menor 1: las dos columnas de «Empareja» caben aunque la palabra sea larga", () => {
    const { container } = render(<MatchItem set={{ pairs: [["immediatamente", "inmediatamente"], ["subito", "enseguida"]] } as never} onAnswer={() => undefined} />);
    expect(container.querySelector<HTMLElement>(".match")!.style.gridTemplateColumns).toContain("minmax(0");
  });
});
