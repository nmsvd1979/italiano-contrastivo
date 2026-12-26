// Lo que encontraron los lectores de la ronda 13 (docs/loop/ronda-13-*.md): cada caso, tal como lo escribieron.
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import type { ContentPack, StressWord } from "../content/load";
import { buildStressRound } from "../state/acento";
import { diagnose, isCertain, sharesContent } from "../state/diagnose";
import { errorCode } from "../state/errorCode";
import { missedUnits } from "../state/milestone";
import { impossibleOrder } from "../state/order";
import { ANSWERS_MAX, answerSteps } from "../state/phraseLesson";
import { detectErrors } from "../writing/detect";
import { ownNotes } from "../state/ownNotes";
import { gradeWrite, sameSentence, type WriteItem } from "../state/write";
import { withProduction } from "../state/capsuleProduction";
import { Write } from "./items/Write";
import { tenseSwaps, verbGroups } from "../state/tenses";
import { equivalents, wordsOf } from "../state/equivalents";
import { emptyProgress } from "../state/course";
import { markIntroSeen } from "../state/intro";
import { moduleProgressId } from "../state/modules";
import { newCard } from "../state/srs";
import { localDate, memoryStore } from "../state/store";
import { readPack } from "../test/realPack";
import { tongueOf } from "./kit/RulesContext";

// Sin clip ni voz: la pasada se hace leyendo.
vi.mock("./speech", async (orig) => ({ ...(await orig<typeof import("./speech")>()), say: vi.fn(async () => "no_voice"), stopSay: vi.fn(), waitCurrentEnd: async () => undefined }));
const { FluencyRun } = await import("./SpeakingScreen");
const { ModuleStepScreen } = await import("./ModuleStepScreen");
const { ReviewScreen } = await import("./ReviewScreen");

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
    ["Si perdeva mentre camminava nei boschi.", "Si è perso mentre camminava nei boschi.", "va el passato prossimo: «si è perso»"],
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

describe("diseñador", () => {
  const ctx = () => ({ verbs: pack.verbs, tongue: tongueOf(pack) }) as never;
  it("G1: «está» no se corrige con «està», que no existe", () => {
    expect(detectErrors("Ma no está.")).toEqual([]);
    expect(detectErrors("È molto fácile.")[0]).toMatchObject({ found: "fácile", suggestion: "facile" });
    const notes = say("Ma no está.", "Però non c'è.").join(" ");
    expect(notes).not.toContain("està"); expect(notes).toContain("«está» no es italiano");
  });
  it.each([["Es mio figlio.", "È mio figlio."], ["L'errore es mio.", "L'errore è mio."], ["Il calcio es lo sport più popolare.", "Il calcio è lo sport più popolare."]])("I1: «%s»: «es» es español y lo dice con certeza", (said, right) => {
    expect(say(said, right).some((c) => c.includes("«es» no es italiano") && isCertain(c))).toBe(true);
  });
  it("I1: también en «Ahora tú», al empezar la frase, y con «tú»", () => {
    expect(ownNotes("Es mio figlio.", pack.verbs, null, { tongue: tongueOf(pack) }).join(" ")).toContain("se dice «È»");
    expect(ownNotes("Tú vieni con me.", pack.verbs, null, { tongue: tongueOf(pack) }).join(" ")).toContain("se dice «Tu»");
  });
  it.each([
    ["È il mio figlio.", "È mio figlio.", "ERR_POSSESSIVE_ARTICLE"], ["Compro un shampoo.", "Compro uno shampoo.", "ERR_ARTICLE_ALLOMORPH"], ["Mangio uno uovo.", "Mangio un uovo.", "ERR_INDEFINITE_ARTICLE"],
    ["Questa giornale è interessante.", "Questo giornale è interessante.", "ERR_GENERE_ES"], ["Es mio figlio.", "È mio figlio.", "ERR_PRESENT_ESSERE_AVERE"], ["Mangiavo mentre studiavo.", "Ho mangiato mentre studiavo.", "ERR_PP_VS_IMPERFETTO"],
  ])("I2: «%s» manda a la lección de su error", (said, right, code) => expect(errorCode(said, right, [right], ctx())).toBe(code));
  it("I2: la lección del error manda sobre la de la frase, si ya se vio; sin error reconocido queda la de la frase", () => {
    const q = { item: { target_error_codes: ["ERR_GLI_PALATAL"] } as never };
    expect(missedUnits(pack, "A1", [q], [false], ["ERR_POSSESSIVE_ARTICLE"])).toEqual(["u01"]);
    expect(missedUnits(pack, "A1", [q], [false], ["ERR_PP_VS_IMPERFETTO"], new Set(["u20", "u01"]))).toEqual(["u20"]);
    expect(missedUnits(pack, "A1", [q], [false], [null])).toEqual(["u20"]);
  });
  it("I5: el consejo no contradice la respuesta: «fare bene» va con «a»", () => {
    for (const w of ["para", "per"]) expect(say(`Lo sport fa bene ${w} la salute.`, "Lo sport fa bene alla salute.")[0]).toContain("«fa bene alla salute»");
    expect(say("Lo sport fa bene para la salute.", "Lo sport fa bene alla salute.").join(" ")).not.toContain("se dice «per»");
  });
  it("I6: «andare via» es «irse»; con destino no se ofrece", () => {
    expect(gradeWrite("Possiamo andare via?", ["Noi possiamo andare?", "Possiamo andarcene?"], "¿Podemos irnos?").result).toBe("ok");
    expect(gradeWrite("Dovete andare via.", ["Voi dovete andare.", "Dovete andarvene."], "Ustedes deben irse.").result).toBe("ok");
    expect(gradeWrite("Non potete andare via a casa.", ["Non potete andare a casa."], "No pueden irse a casa.").result).toBe("wrong");
  });
  it("I7: una de cada tres palabras del acento va como en español", () => {
    const words = JSON.parse(readFileSync("public/content/stress_words.json", "utf8")) as StressWord[];
    for (const seed of [1, 7, 42]) expect(buildStressRound(words, seed).filter((t) => t.word.same)).toHaveLength(3);
  });
  it("menor 12: «Lo dov'è zoo» no es un orden posible", () => expect(impossibleOrder(["Lo", "dov'è", "zoo"], ["Dov'è", "lo", "zoo"])).toBe(true));
});

describe("diseñador: pantallas", () => {
  it("I3: cada pasada de Soltura empieza arriba", async () => {
    const top = vi.fn(); vi.stubGlobal("scrollTo", top);
    const reading = { id: "r1", title: "Al bar", level: "A1", kind: "dialogo", source: { book: "x", authors: "x", url: "x", license: "x" }, translation: "", sentences: [{ id: "s1", it: "Un caffè, per favore.", es: "Un café, por favor." }], questions: [] } as never;
    const next = vi.fn(), complete = vi.fn();
    render(<FluencyRun reading={reading} store={memoryStore()} onExit={() => {}} onComplete={complete} next={{ label: "Seguir", go: next }} />);
    expect(top).not.toHaveBeenCalled();
    for (let k = 0; k < 3; k++) {
      fireEvent.click(screen.getByText("Escuchar esta pasada")); fireEvent.click(await screen.findByText("Ya la leí en voz alta"));
      if (k < 2) fireEvent.click(screen.getByText("Siguiente pasada →"));
    }
    expect(top.mock.calls).toEqual([[0, 0], [0, 0]]);
    expect(complete).toHaveBeenCalledOnce(); expect(next).not.toHaveBeenCalled();   // la tercera pasada se cierra con un botón, no salta sola
    fireEvent.click(screen.getByText("Seguir")); expect(next).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });
  it("I4: la prueba final a medias se retoma donde quedó, con lo ya fallado", async () => {
    localStorage.clear();
    const m = pack.course.modules![0], store = memoryStore(), at = "2026-12-01T10:00:00.000Z";
    for (const id of m.units) await store.putUnit({ ...emptyProgress(id), completed: true });
    await store.putUnit({ ...emptyProgress(moduleProgressId(m.id)), done: { entrada: at, textos: at, salida: at, fluidez: at } });
    const open = () => render(<ModuleStepScreen moduleId={m.id} step="cierre" pack={pack} store={store} />);
    const first = open();
    fireEvent.click(await screen.findByRole("button", { name: "Empezar la prueba" }));
    for (let k = 0; k < 2; k++) {
      fireEvent.change(await screen.findByLabelText("Tu traducción"), { target: { value: "xyz" } });
      fireEvent.click(screen.getByRole("button", { name: "Comprobar" })); fireEvent.click(await screen.findByText("Continuar"));
    }
    first.unmount(); open();
    fireEvent.click(await screen.findByRole("button", { name: /Seguir la prueba \(llevas 2 de \d+\)/ }));
    expect(await screen.findByText(/^3 \/ \d+$/)).toBeTruthy();
    localStorage.clear();
  });
  it("menor 2: en Repaso, salir después de corregir guarda la tarjeta una sola vez", async () => {
    const NOW = new Date("2026-12-24T10:00:00"), store = memoryStore();
    markIntroSeen("repaso", localDate(NOW));
    await store.putCard(newCard({ kind: "lexeme", ref: "w:latte" }, "neutral", NOW));
    const view = render(<ReviewScreen pack={pack} store={store} now={NOW} />);
    const option = (await screen.findAllByRole("button")).find((b) => b.closest("ul.options"))!;
    fireEvent.click(option); await screen.findByText("Continuar");
    expect(await store.allLogs()).toHaveLength(0);
    view.unmount();
    await waitFor(async () => expect(await store.allLogs()).toHaveLength(1));
  });
  it("menor 11: el calentamiento dice qué significaba la opción errada, y la × vuelve a la prueba final", async () => {
    const m = pack.course.modules![0], store = memoryStore(), at = "2026-12-01T10:00:00.000Z";
    for (const id of m.units) await store.putUnit({ ...emptyProgress(id), completed: true });
    await store.putUnit({ ...emptyProgress(moduleProgressId(m.id)), done: { entrada: at, textos: at, salida: at, fluidez: at } });
    const speakingAnswers = JSON.parse(readFileSync("public/content/speaking_answers.json", "utf8")) as NonNullable<ContentPack["speakingAnswers"]>;
    const speaking = JSON.parse(readFileSync("public/content/speaking.json", "utf8")) as ContentPack["speaking"];
    const full = { ...pack, speaking, speakingAnswers };
    const step = answerSteps(m, speaking, speakingAnswers, ANSWERS_MAX)[0] as { right: { it: string }; options: string[] };
    const wrong = step.options.find((o) => o !== step.right.it)!;
    render(<ModuleStepScreen moduleId={m.id} step="cierre" pack={full} store={store} />);
    fireEvent.click(await screen.findByRole("button", { name: "Hacer el calentamiento" }));
    fireEvent.click(await screen.findByRole("button", { name: wrong }));
    expect(document.body.textContent).toContain(`Elegiste «${wrong}»: ${Object.values(speakingAnswers).find((a) => a.it === wrong)!.es}`);
    fireEvent.click(screen.getByRole("link", { name: "Salir" }));
    expect(await screen.findByRole("button", { name: "Empezar la prueba" })).toBeTruthy();
  });
});

describe("profesor", () => {
  const own = (t: string) => ownNotes(t, pack.verbs, null, { tongue: tongueOf(pack) }).join(" ");
  it("«Estoy» mira la palabra que sigue: con un adjetivo, «sono»; con «bene», «sto» (G1)", () => {
    expect(own("Sto bene, pero estoy stanco.")).toContain("«estoy»: se dice «sono»");
    expect(own("Bene, grazie, pero estoy cansada.")).toContain("«estoy»: se dice «sono»");
    expect(own("Estoy bene.")).toContain("se dice «Sto»");
    expect(own("Hola, estoy a letto tutto il giorno con mi hermano.")).toContain("«estoy»: se dice «sono»");
    expect(own("Yo estoy.")).toContain("«sto» o «sono», según el caso");
  });
  it("nunca se explica respecto de una versión que no se muestra (I1)", () => {
    const at = (said: string, right: string, accepted: string[], es: string) => diagnose(said, right, { verbs: pack.verbs, es, accepted, tongue: tongueOf(pack) } as never).join(" ");
    expect(at("Loro sono bene.", "Loro stanno bene.", ["Stanno bene.", "Loro si sentono bene."], "Ellos están bien.")).toContain("«stanno bene», no «sono bene»");
    expect(at("Sono da noi!", "Sono tra noi!", ["Sono tra di noi!", "Loro sono tra di noi!"], "¡Están entre nosotros!")).not.toContain("Falta");
  });
  it("las equivalencias de la hora, de los oficios y de «totalmente» (I2, I7 y menor 1)", () => {
    const ok = (said: string, it: string, es: string) => expect(gradeWrite(said, [it], es).result, said).toBe("ok");
    ok("Cosa succede qui alle due e mezzo?", "Cosa succede qui alle due e mezza?", "¿Qué pasa aquí a las dos y media?");
    ok("Adesso sono le sette e quarantacinque.", "Sono le otto meno un quarto adesso.", "Son las ocho menos cuarto ahora.");
    ok("Faccio l'attore.", "Io sono un attore.", "Soy actor.");
    ok("Lei fa la giornalista.", "Lei è giornalista.", "Ella es periodista.");
    ok("Questo non è completamente falso.", "Questo non è totalmente falso.", "Eso no es completamente falso.");
    ok("Dormo nella mia stanza.", "Dormo in camera mia.", "Yo duermo en mi habitación.");
    ok("Non ho detto nulla perché non sapevo che dire.", "Non ho detto nulla perché non sapevo cosa dire.", "No dije nada porque no sabía qué decir.");
    expect(equivalents("Ho studiato un'ora e mezza.", "Estudié una hora y media.").length).toBe(1);
    expect(equivalents("Sono un attore famoso.", "Soy un actor famoso.").some((x) => /faccio/i.test(x))).toBe(false);
  });
  it.each([
    ["Voi conoscete quanto apprezzo la nostra amicizia.", "Sapete quanto apprezzo la nostra amicizia.", "Ustedes saben cuánto aprecio nuestra amistad.", "«sapete», no «conoscete»"],
    ["Lei conosce cosa vuole.", "Lei sa cosa vuole.", "Ella sabe lo que quiere.", "«sa», no «conosce»"],
    ["Sono le otto meno quarto ora.", "Sono le otto meno un quarto ora.", "Son las ocho menos cuarto ahora.", "«meno un quarto», no «meno quarto»"],
    ["Tom si stanca facile.", "Tom si stanca facilmente.", "Tom se cansa fácilmente.", "«facilmente», no «facile»"],
    ["Tom si stanca facilemente.", "Tom si stanca facilmente.", "Tom se cansa fácilmente.", "pierden la «e»"],
    ["È da Kyoto?", "È di Kyoto?", "¿Es de Kioto?", "«è di Kyoto»"],
    ["Da chi sono?", "Di chi sono?", "¿De quién son?", "«di chi», no «da chi»"],
    ["Questa novella è noiosa.", "Questo romanzo è noioso.", "Esta novela es aburrida.", "Falso amigo: «novella»"],
    ["Dormo nel mio dormitorio.", "Dormo in camera mia.", "Yo duermo en mi habitación.", "Falso amigo: «dormitorio»"],
  ])("«%s» dice qué falla (I3, I5 y menores)", (said, right, es, want) => { const notes = say(said, right, es); expect(notes.join(" ")).toContain(want); expect(notes.some(isCertain)).toBe(true); });
  it.each([
    ["Sono bene, ma sono stanca.", "«Sto»"], ["Oggi sono molto bene.", "«sto»"], ["I miei genitori sono bene.", "«stanno»"], ["Ceno alle otto e quarto.", "«e un quarto»"], ["Ceno alle nove meno quarto.", "«meno un quarto»"], ["Ceno alle nove e media.", "«e mezza»"],
    ["Sono da Santiago e vivo con mio marito.", "sono di Santiago"], ["So cucinare bene e so Roma.", "«conosco»"], ["So Marco da molto tempo.", "«Conosco»"], ["Conosco dov'è la stazione.", "«So»"], ["Amo gli gatti e gli spaghetti.", "«i gatti»"], ["Amo gli libri.", "«i libri»"], ["Ho lo armadio.", "«l'armadio»"],
    ["Io parlo facilemente.", "«facilmente»"], ["Studio regolaremente.", "«regolarmente»"], ["Parlo lentomente.", "«lentamente»"], ["Corro velocimente.", "«velocemente»"],
  ])("«Ahora tú» ve «%s» (I6)", (text, want) => expect(own(text)).toContain(want));
  it.each(["Sono da Marco stasera.", "Questo è male.", "Non sono così male.", "È bene saperlo.", "Gli telefono e gli regalo un libro.", "Lo lavoro io.", "La conosco come amica.", "È l'unica persona che conosco che canta.", "So Dante a memoria.", "Ho studiato un'ora e mezza.", "Gli dei greci e lo yogurt.", "Sono le otto e un quarto."])("«Ahora tú» no marca «%s»", (text) => expect(own(text)).toBe(""));
  it("en «Prueba la regla», devolver la frase del error o errar la forma que se enseña no es «correcto» (I4)", () => {
    const sentences = new Map(pack.sentences.map((s) => [s.id, s]));
    const fixes = pack.capsules.flatMap((c) => withProduction(c, sentences).retrieval).filter((x) => "fix_wrong" in x) as (WriteItem & { fix_wrong: string })[];
    expect(fixes.length).toBeGreaterThan(50);
    // La frase «con error» no puede ser una respuesta aceptada: no habría nada que corregir.
    expect(fixes.filter((f) => f.accepted_it.some((a) => sameSentence(a, f.fix_wrong))).map((f) => `${f.id} ${f.fix_wrong}`)).toEqual([]);
    const item = fixes.find((f) => f.fix_wrong.includes("lealemente"))!;
    render(<Write item={item} onAnswer={() => undefined} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: item.fix_wrong } });
    fireEvent.click(screen.getByRole("button", { name: "Comprobar" }));
    expect(screen.queryByText("¡Correcto!")).toBeNull();
    for (const f of fixes.filter((x) => x.target)) expect(gradeWrite(f.fix_wrong, f.accepted_it, f.source_es, false, f.target).result, f.fix_wrong).not.toBe("typo");
  });
});
