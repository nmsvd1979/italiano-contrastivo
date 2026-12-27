/** Ronda 18 (docs/loop/ronda-18-*.md): el sujeto mal colocado y la prueba de ubicación a medias. */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { impossibleOrder, sameClauses } from "../state/order";
import { ownNotes } from "../state/ownNotes";
import { memoryStore } from "../state/store";
import { reserveParts } from "../content/load";
import { typicalErrors } from "../state/typicalErrors";
import { gradeWrite } from "../state/write";
import { readPack } from "../test/realPack";
import { DictationItem } from "./DictationItem";
import { Reorder, type ReorderItem } from "./items/Reorder";
import { PlacementScreen } from "./PlacementScreen";

const pack = readPack();
reserveParts(pack.course, pack.sentences);   // igual que al cargar el contenido en la app
beforeEach(() => localStorage.clear());
afterEach(cleanup);
const ok = (said: string, right: string, es: string) => gradeWrite(said, [right], es).result;

describe("diseñador, G1: el sujeto mal colocado no es correcto", () => {
  it.each([["Mi io chiamo John.", "Io mi chiamo John.", "Yo me llamo John."], ["Ci noi alziamo alle otto.", "Noi ci alziamo alle otto.", "Nosotros nos levantamos a las ocho."], ["Non io capisco l'inglese.", "Io non capisco l'inglese.", "Yo no entiendo inglés."],
    ["Non voi dite mai che mi amate.", "Voi non dite mai che mi amate.", "Ustedes nunca dicen que me aman."], ["Vuole una nuova lui macchina.", "Lui vuole una nuova macchina.", "Él quiere un auto nuevo."], ["E lei siamo amiche.", "Io e lei siamo amiche.", "Ella y yo somos amigas."],
    ["È lei andata a Chicago.", "Lei è andata a Chicago.", "Ella ha ido a Chicago."], ["So quello io che ho fatto.", "Io so quello che ho fatto.", "Yo sé lo que he hecho."]])("%s", (said, right, es) => expect(ok(said, right, es)).toBe("wrong"));
  it.each([["Mi chiamo John.", "Io mi chiamo John.", "Yo me llamo John."], ["Solitamente io mi alzo alle otto.", "Solitamente mi alzo alle otto.", "Normalmente me levanto a las ocho."], ["Vengo io domani.", "Io vengo domani.", "Yo vengo mañana."], ["Tutti abbiamo sogni.", "Tutti noi abbiamo sogni.", "Todos tenemos sueños."],
    ["Se piove, non verrà.", "Se piove, lui non verrà.", "Si llueve, él no vendrá."], ["Secondo me ha torto.", "Secondo me lui ha torto.", "En mi opinión, él se equivoca."], ["Parlate voi arabo?", "Voi parlate arabo?", "¿Ustedes hablan árabe?"]])("sí vale: %s", (said, right, es) => expect(ok(said, right, es)).toBe("ok"));
  it("se explica, también en un texto propio, y no se puede dar por bueno", () => {
    expect(typicalErrors("Mi io chiamo John.", "Io mi chiamo John.", ["Io mi chiamo John."], { es: "Yo me llamo John." })[0].text).toContain("«io» va delante de «mi»: «io mi chiamo»");
    expect(ownNotes("Non io capisco l'inglese.").join(" ")).toContain("«io non capisco»"); expect(ownNotes("Non io, ma lui parla.")).toEqual([]);
    expect(impossibleOrder(["Mi", "io", "chiamo", "John"], ["Io", "mi", "chiamo", "John"])).toBe(true); expect(impossibleOrder(["vuole", "una", "nuova", "lui", "macchina"], ["lui", "vuole", "una", "nuova", "macchina"])).toBe(true);
  });
  it.each([[["Ricevuta", "la", "dov'è"], ["Dov'è", "la", "ricevuta"], true], [["Già", "urlando", "sta"], ["Sta", "già", "urlando"], false], [["Lui", "urlando", "sta"], ["Lui", "sta", "urlando"], true], [["La", "ricevuta", "dov'è"], ["Dov'è", "la", "ricevuta"], false], [["Sta", "Tom", "urlando"], ["Tom", "sta", "urlando"], false]])(
    "%j ← %j: imposible = %s", (mine, right, no) => expect(impossibleOrder(mine, right)).toBe(no));
  it("una coma en otro sitio tampoco vale", () => { expect(sameClauses(["tu", "ciao,", "sei", "Ana"], ["ciao,", "tu", "sei", "Ana"])).toBe(false); expect(sameClauses(["vengo", "io"], ["io", "vengo"])).toBe(true); });
  it("al ordenar con énfasis se dice, y se ve la frase guardada", () => {
    const item = { id: "o", type: "reorder", tokens: ["vivo", "io", "a", "Osaka"], answer: ["io", "vivo", "a", "Osaka"], end: ".", prompt_es: "Ordena las palabras: «Yo vivo en Osaka.»", requires_server: false, review_status: "validated" } as unknown as ReorderItem;
    render(<Reorder item={item} onAnswer={() => undefined} />);
    for (const t of item.tokens) fireEvent.click(screen.getAllByRole("button", { name: t }).at(-1)!);
    fireEvent.click(screen.getByText("Comprobar"));
    expect(document.body.textContent).toContain("Con «io» detrás del verbo recalcas quién lo hace"); expect(document.body.textContent).toContain("Io vivo a Osaka.");
  });
});

describe("diseñador, I1: la prueba corta se retoma", () => {
  it("al salir a medias ofrece seguir donde quedaste, o empezar de nuevo", async () => {
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
    const first = pack.course.modules![0], n = first.units.length * 2;
    const store = memoryStore(), open = () => render(<PlacementScreen pack={pack} store={store} scope={first.id} />);
    let view = open(); fireEvent.click(await screen.findByText(`Empezar, ${n} preguntas`));
    for (let i = 0; i < 2; i++) { fireEvent.click(screen.getAllByText("No lo sé")[0]); fireEvent.click(screen.getByText("Continuar")); }
    expect(document.body.textContent).toContain(`3 / ${n}`); view.unmount();
    view = open(); fireEvent.click(await screen.findByText("Seguir donde quedaste"));
    expect(document.body.textContent).toContain("Retomado donde lo dejaste"); expect(document.body.textContent).toContain(`3 / ${n}`); view.unmount();
    open(); fireEvent.click(await screen.findByText("Empezar de nuevo")); expect(document.body.textContent).toContain(`1 / ${n}`);
  });
});

describe("profesor, I1: el dictado no perdona lo que enseña la lección", () => {
  const s = pack.sentences.find((x) => x.it === "Noi vogliamo la libertà.")!, say = (value: string, taught?: { codes: string[]; words: string[] }) => {
    const onAnswer = vi.fn(); render(<DictationItem sentence={s} onAnswer={onAnswer} taught={taught} />);
    fireEvent.change(document.querySelector("textarea, input")!, { target: { value } }); fireEvent.click(screen.getByText("Comprobar"));
    const text = document.body.textContent!; fireEvent.click(screen.getByText("Continuar")); return { text, ok: onAnswer.mock.calls[0][0] as boolean };
  };
  const taught = { codes: ["ERR_PRESENT_MODAL"], words: ["vogliamo"] };
  it("«volliamo» no cuenta y se dice por qué", () => { const r = say("Noi volliamo la libertà.", taught); expect(r.ok).toBe(false); expect(r.text).toContain("es justo lo que enseña esta lección"); });
  it("otra palabra con una letra mal sigue contando", () => expect(say("Noi vogliamo la livertà.", taught).ok).toBe(true));
  it("fuera de una lección se perdona como antes", () => expect(say("Noi volliamo la libertà.").ok).toBe(true));
});
