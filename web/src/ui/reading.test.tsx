import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Reading, ReadingWord } from "../content/load";
import { aboveLevel, ReadingStep } from "./ReadingStep";
import { setAiOff } from "../state/ai";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); setAiOff(false); });
const readings: Reading[] = JSON.parse(readFileSync("public/content/readings.json", "utf8"));
const reading = readings.find((r) => r.id === "rd_zaino")!;
const words: Record<string, ReadingWord> = JSON.parse(readFileSync("public/content/reading_words.json", "utf8"));

describe("diálogos y audio de la lectura", () => {
  const poste = readings.find((r) => r.id === "rd_poste")!;
  it("en un diálogo se ve quién habla (hay preguntas que lo necesitan)", () => {
    const first = poste.sentences.find((s) => s.speaker)!;
    render(<ReadingStep reading={poste} onFinish={() => undefined} />);
    expect(screen.getAllByText(first.speaker!).length).toBeGreaterThan(0);
  });
  it("se puede oír sin ver la traducción: «Escuchar todo» y un botón por frase, y la traducción sigue oculta", () => {
    render(<ReadingStep reading={poste} onFinish={() => undefined} />);
    expect(screen.getByText(/Escuchar todo el texto/)).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Escuchar la frase 1"));
    expect(screen.queryByText(poste.sentences[0].es)).toBeNull();
  });
});

describe("capa de tamices en la lectura", () => {
  it("sin glosario no ofrece la capa; con él, las palabras se colorean y al tocar una se ve qué es y su parentesco", () => {
    const { unmount } = render(<ReadingStep reading={reading} onFinish={() => undefined} />);
    expect(screen.queryByLabelText(/Ver qué palabras se parecen al español/)).toBeNull();
    unmount();
    render(<ReadingStep reading={reading} words={words} onFinish={() => undefined} />);
    fireEvent.click(screen.getByLabelText(/Ver qué palabras se parecen al español/));
    const first = reading.sentences[0].it.match(/[A-Za-zÀ-ÖØ-öø-ÿ]+/g)!.find((w) => words[w.toLowerCase()])!;
    const tok = screen.getAllByText(first).find((e) => e.tagName === "BUTTON")!;
    expect(tok.getAttribute("data-k")).toBe(words[first.toLowerCase()].k);
    fireEvent.click(tok);
    expect(screen.getByRole("status").textContent).toContain(words[first.toLowerCase()].g);
    fireEvent.click(screen.getAllByText("Traducción")[0]);
    expect(screen.getByText(reading.sentences[0].es)).toBeTruthy();
  });
  it("todas las palabras de todas las lecturas están en el glosario", () => {
    for (const r of readings) for (const s of r.sentences) for (const t of s.it.match(/[A-Za-zÀ-ÖØ-öø-ÿ]+/g) ?? []) expect(words[t.toLowerCase()], `${r.id}: ${t}`).toBeTruthy();
  });
});

describe("paso de lectura", () => {
  it("muestra el texto con su fuente y marca la traducción como de IA; tocar una frase la traduce", () => {
    render(<ReadingStep reading={reading} onFinish={() => undefined} />);
    expect(screen.getByText(/CC BY-NC-SA 4.0\.( Texto adaptado: con recortes o correcciones menores\.)? Traducción al español: IA, sin revisar por un nativo/)).toBeTruthy();
    expect(screen.queryByText("Elena es una estudiante.")).toBeNull();
    fireEvent.click(screen.getByText("Elena è una studentessa."));
    expect(screen.getByText("Elena es una estudiante.")).toBeTruthy();
  });
  it("responder bien todas las preguntas termina el paso; una mala muestra la frase del texto", () => {
    const onFinish = vi.fn();
    render(<ReadingStep reading={reading} onFinish={onFinish} />);
    fireEvent.click(screen.getByText("Ya lo leí: preguntas"));
    reading.questions.forEach((q, i) => {
      expect(screen.getByText(`Pregunta ${i + 1} de ${reading.questions.length}`)).toBeTruthy();
      const wrong = q.options.findIndex((_, k) => k !== q.answer);
      if (i === 0) {
        fireEvent.click(screen.getByText(q.options[wrong]));
        expect(screen.getByText(reading.sentences[q.evidence!].it)).toBeTruthy();
      } else fireEvent.click(screen.getByText(q.options[q.answer]));
      fireEvent.click(screen.getByText(/Continuar|Siguiente/));
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});

describe("aviso de texto por encima del nivel", () => {
  const r = (level: string) => ({ level } as never);
  it("avisa solo si el texto es de un nivel más alto que la unidad o el módulo", () => {
    expect(aboveLevel(r("A2"), "A1")).toBe(true);
    expect(aboveLevel(r("A2"), "A1+")).toBe(true);
    expect(aboveLevel(r("A1"), "A1")).toBe(false);
    expect(aboveLevel(r("A2"), "A2")).toBe(false);
    expect(aboveLevel(r("A2"), undefined)).toBe(false);   // examen u otros usos sin nivel: sin aviso
  });
});

describe("aviso de nivel en pantalla", () => {
  const reading = { id: "rd_x", title: "Prova", level: "A2", kind: "lectura", source: { book: "B", authors: "A", license: "CC" }, sentences: [{ id: "x0", it: "Sono andata.", es: "Fui." }], questions: [] } as unknown as Reading;
  it("se ve en una unidad A1 y no en el examen", () => {
    render(<ReadingStep reading={reading} learnerLevel="A1" onFinish={() => {}} />);
    expect(screen.getByText(/un poco por encima del tuyo/)).toBeTruthy();
    cleanup();
    render(<ReadingStep reading={reading} learnerLevel="A1" hideTranslation onFinish={() => {}} />);
    expect(screen.queryByText(/un poco por encima del tuyo/)).toBeNull();
  });
});

describe("Entrada del módulo: una respuesta escrita", () => {
  const mk = (): Reading => ({
    ...reading, id: "t1",
    sentences: [{ id: "t1_00", it: "Il libro è sul tavolo.", es: "El libro está sobre la mesa." }, { id: "t1_01", it: "Marco legge.", es: "Marco lee." }],
    questions: [{ prompt_es: "¿Quién lee?", options: ["Marco", "Anna", "Luca"], answer: 0 }, { prompt_es: "¿Dónde está el libro?", options: ["En la mesa", "En la silla", "En el piso"], answer: 0, evidence: 0 }],
  } as unknown as Reading);
  it("la pregunta con frase de respaldo se responde escribiendo y se compara con la frase del texto", () => {
    setAiOff(true);
    const done = vi.fn();
    render(<ReadingStep reading={mk()} writeAnswer onFinish={done} />);
    fireEvent.click(screen.getByText(/Ya lo leí: preguntas/));
    fireEvent.click(screen.getByRole("button", { name: "Marco" }));
    fireEvent.click(screen.getByText("Continuar"));
    expect(screen.getByText("Responde en italiano, con una frase corta")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "En la mesa" })).toBeNull();           // sin opciones: hay que producir
    expect((screen.getByText("Comparar con el texto") as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Tu respuesta en italiano"), { target: { value: "Il libro è in il tavolo." } });
    fireEvent.click(screen.getByText("Comparar con el texto"));
    expect(screen.getByText("Il libro è sul tavolo.")).toBeTruthy();
    expect(screen.getByText(/Revisa «in il»/)).toBeTruthy();                             // el detector avisa del error típico
    fireEvent.click(screen.getByText("Dije lo mismo"));
    expect(done).toHaveBeenCalledWith(2, 2, []);
  });
  it("con la IA, tu respuesta escrita se revisa si lo pides: qué falla, y al ver la solución, por qué y cómo mejorarlo", async () => {
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      expect(JSON.parse(init.body as string)).toMatchObject({ text: "Il libro è in il tavolo.", task: "Responder a: ¿Dónde está el libro?" });
      return new Response(JSON.stringify({ errors: [{ fragment: "in il", fix: "sul", rule: "«su» + «il» se une.", why: "En español «en el» no se une.", tip: "Une siempre su + il." }], corrected: "Il libro è sul tavolo." }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<ReadingStep reading={mk()} writeAnswer onFinish={() => undefined} />);
    fireEvent.click(screen.getByText(/Ya lo leí: preguntas/));
    fireEvent.click(screen.getByRole("button", { name: "Marco" }));
    fireEvent.click(screen.getByText("Continuar"));
    fireEvent.change(screen.getByLabelText("Tu respuesta en italiano"), { target: { value: "Il libro è in il tavolo." } });
    fireEvent.click(screen.getByText("Comparar con el texto"));
    expect(fetchMock).not.toHaveBeenCalled();                                            // nada sale sin que lo pidas
    fireEvent.click(screen.getByRole("button", { name: "Revisar mi italiano con IA" }));
    expect(screen.getByText("Cómo está escrita (no si es lo que dice el texto)")).toBeTruthy();
    expect(await screen.findByText("«su» + «il» se une.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ver la solución" }));
    expect(screen.getByText("En español «en el» no se une.")).toBeTruthy();
    expect(screen.queryByText("Guardar para repasar")).toBeNull();                       // aquí no hay repaso que guardar
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it("fuera de la Entrada, la misma pregunta sigue siendo de elegir", () => {
    render(<ReadingStep reading={mk()} onFinish={() => undefined} />);
    fireEvent.click(screen.getByText(/Ya lo leí: preguntas/));
    fireEvent.click(screen.getByRole("button", { name: "Marco" }));
    fireEvent.click(screen.getByText("Continuar"));
    expect(screen.getByRole("button", { name: "En la mesa" })).toBeTruthy();
  });
});
