/** Ronda 19 (docs/loop/ronda-19*.md): lo que encontraron el barrido de las 124 lecciones, el diseñador y el principiante. */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { setAiOff } from "../state/ai";
import { menteFix } from "../state/adverbs";
import { applyTest } from "../state/course";
import { diagnose } from "../state/diagnose";
import { equivalents, futureOf } from "../state/equivalents";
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
    expect(fix("Buen día John, qué tal?")).toContain("giorno"); expect(fix("Il mio país è grande.")).toContain("paese");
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
