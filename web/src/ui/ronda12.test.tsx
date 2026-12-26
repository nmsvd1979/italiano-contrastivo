import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContentPack, Reading } from "../content/load";
import { setAiOff } from "../state/ai";
import { localDate, memoryStore } from "../state/store";
import type { VerbsDoc } from "../state/verbs";
import { readPack } from "../test/realPack";
import { ChatScreen } from "./ChatScreen";
import { ReadingStep } from "./ReadingStep";
import { RealScreen } from "./RealScreen";
import { VerbsScreen } from "./VerbsScreen";
import { ExamClock } from "./kit/ExamClock";
import { DiloStep } from "./DiloStep";
import { diffWords } from "./kit/diff";
import { groupSteps } from "../state/wordLesson";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), verbs: read("verbs.json"), readings: read("readings.json"), readingWords: read("reading_words.json"), lexemes: read("lexemes.json"), library: read("library.json") } as unknown as ContentPack;
const verbs = pack.verbs as VerbsDoc;
const reading = (id: string) => pack.readings!.find((r) => r.id === id) as Reading;
beforeEach(() => { localStorage.clear(); setAiOff(false); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("Verbos (docs/loop/ronda-12-disenador.md, I1)", () => {
  it("la «×» cierra la práctica y vuelve a la lista con el verbo y el tiempo elegidos", () => {
    render(<VerbsScreen store={memoryStore()} doc={verbs} />);
    fireEvent.click(screen.getByRole("button", { name: "Futuro" }));
    fireEvent.click(screen.getByRole("button", { name: "andare" }));
    fireEvent.click(screen.getByRole("button", { name: /Practicar «andare»/ }));
    expect(screen.getByText("Conjuga en futuro")).toBeTruthy();
    fireEvent.click(screen.getByRole("link", { name: "Salir" }));
    expect(screen.getByRole("heading", { name: "Verbos" })).toBeTruthy();
    expect(screen.getByRole("table", { name: /andare: Futuro/ })).toBeTruthy();
  });
  it("con el passato prossimo elegido se practica el passato prossimo, y vale el masculino o el femenino", () => {
    render(<VerbsScreen store={memoryStore()} doc={verbs} />);
    fireEvent.click(screen.getByRole("button", { name: "Passato prossimo" }));
    fireEvent.click(screen.getByRole("button", { name: "andare" }));
    fireEvent.click(screen.getByRole("button", { name: "Practicar «andare» (Passato prossimo)" }));
    expect(screen.getByText("Conjuga en passato prossimo")).toBeTruthy();
    const who = screen.getByText(/· andare$/).textContent!.split(" · ")[0], k = verbs.persons.indexOf(who);
    fireEvent.change(screen.getByLabelText("La forma conjugada"), { target: { value: ["sono andata", "sei andata", "è andata", "siamo andate", "siete andate", "sono andate"][k] } });
    fireEvent.click(screen.getByRole("button", { name: "Comprobar" }));
    expect(screen.getByText("¡Correcto!")).toBeTruthy();
  });
  it("«piacere» avisa que va al revés y con qué concuerda el participio", () => {
    render(<VerbsScreen store={memoryStore()} doc={verbs} />);
    fireEvent.click(screen.getByRole("button", { name: "piacere" }));
    expect(screen.getByText(/mi piacciono i gatti/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Passato prossimo" }));
    expect(screen.getByText(/concuerda con lo que gusta/)).toBeTruthy();
  });
  it("se busca un verbo en español, con o sin acento", () => {
    render(<VerbsScreen store={memoryStore()} doc={verbs} />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "comer" } });
    expect(screen.getByRole("button", { name: /mangiare/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "andare" })).toBeNull();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "xyz" } });
    expect(screen.getByRole("status").textContent).toMatch(/no está entre/);
  });
});

describe("Conversar sin respuesta de la IA (I2)", () => {
  const open = async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ error: "x" }), { status: 503 })));
    const store = memoryStore();
    render(<ChatScreen pack={pack} store={store} moduleId="m08" />);
    await screen.findByRole("button", { name: "Reintentar" });
    return store;
  };
  it("no dice que la IA no vio errores: nadie lo revisó, y muestra lo que la app sí reconoce", async () => {
    await open();
    fireEvent.change(screen.getByLabelText("Tu mensaje en italiano"), { target: { value: "Io sono fame. Yo quiero una pizza." } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    await waitFor(() => expect((screen.getByRole("button", { name: "Terminar" }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(screen.queryByText(/no vio errores/)).toBeNull();
    expect(screen.getByText(/La IA no respondió: no lo revisó/)).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Lo que vio la app" })).getByText(/hambre/)).toBeTruthy();
  });
  it("sin escribir nada no hay resumen ni minutos", async () => {
    const store = await open();
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(window.location.hash).toBe("#/modulo/m08");
    expect(screen.queryByText("Conversación terminada")).toBeNull();
    expect((await store.getDay(localDate(new Date()))).seconds?.salida ?? 0).toBe(0);
  });
});

describe("Lecturas del examen (I3 e I4)", () => {
  it("el horario va por días, con todos a la vista", () => {
    render(<ReadingStep reading={reading("rd_orario")} hideTranslation onFinish={() => {}} />);
    for (const d of ["lunedì", "martedì", "mercoledì", "giovedì", "venerdì"]) expect(screen.getByRole("rowheader", { name: d })).toBeTruthy();
    expect(screen.getByText("esame di biologia")).toBeTruthy();
  });
  it("el texto se puede volver a ver en cada pregunta de lectura", () => {
    render(<ReadingStep reading={reading("rd_orario")} hideTranslation onFinish={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Ya lo leí: preguntas" }));
    expect(screen.getByText("Ver el texto")).toBeTruthy();
    expect(screen.getByText("esame di biologia")).toBeTruthy();
  });
  it("en las de escucha no: ahí el texto no se muestra", () => {
    render(<ReadingStep reading={reading("rd_valentina")} listenOnly onFinish={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Ya lo escuché: preguntas" }));
    expect(screen.queryByText("Ver el texto")).toBeNull();
  });
  it("al retomar, el reloj no compara con el tiempo del examen", () => {
    render(<ExamClock startedAt={Date.now()} suggestedSecs={3000} resumed />);
    expect(screen.getByRole("timer").textContent).toMatch(/Desde que lo retomaste: 0:0\d/);
  });
});

describe("Italiano real", () => {
  it("lo principal es abrir el recurso; registrar viene después y se confirma", async () => {
    render(<RealScreen pack={pack} store={memoryStore()} />);
    const link = await screen.findByRole("link", { name: "Abrir el recurso ↗" });
    expect(link.className).toContain("primary");
    fireEvent.click(link);
    fireEvent.click(screen.getByRole("button", { name: /Hecho · registrar 10 min/ }));
    expect(await screen.findByText(/llevas 10 min en los últimos 7 días/)).toBeTruthy();
  });
});

describe("Lo que encontró el principiante (docs/loop/ronda-12-principiante.md)", () => {
  const unit = pack.course.units.find((u) => u.id === "u22")!;
  it("en «Ahora tú» se puede corregir la frase después del aviso", () => {
    render(<DiloStep unit={unit} pack={pack} store={memoryStore()} exitHref="#/" onFinish={() => {}} />);
    const box = screen.getByLabelText("Tus frases en italiano") as HTMLTextAreaElement;
    fireEvent.change(box, { target: { value: "A colazione mangio due uove." } });
    fireEvent.click(screen.getByRole("button", { name: "Listo" }));
    expect(screen.getByText(/«uova»/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Corregir mi frase" }));
    expect(box.readOnly).toBe(false);
    fireEvent.change(box, { target: { value: "A colazione mangio due uova." } });
    fireEvent.click(screen.getByRole("button", { name: "Listo" }));
    expect(screen.queryByText(/«uova»/)).toBeNull();
  });
  it("omitir «io» no se marca como error", () => {
    const marked = (right: string, mine: string) => diffWords(right, mine).filter((x) => x.changed).map((x) => x.text);
    expect(marked("Io non bevo acqua.", "Non bevo aqua.")).toEqual(["acqua."]);
    expect(marked("Tu non bevi acqua.", "Io non bevi acqua.")).toEqual(["Tu"]);
  });
  it("las opciones de cada pregunta salen del mismo grupo de palabras", () => {
    const words = unit.words!, group = words.slice(5, 10);
    for (const st of groupSteps(group, words)) if (st.kind === "listen") for (const o of st.options) expect(group.map((w) => w.form)).toContain(o);
  });
});
