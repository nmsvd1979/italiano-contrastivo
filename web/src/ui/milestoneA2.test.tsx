import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { hitoId, milestoneItems, milestoneListening, milestoneListenSentences, milestoneReadings, milestoneWriteItems } from "../state/milestone";
import { setPreview } from "../state/preview";
import { memoryStore } from "../state/store";
import { readPack } from "../test/realPack";
import { answerRight } from "../test/answerItem";
import { MilestoneScreen } from "./MilestoneScreen";

afterEach(() => { cleanup(); localStorage.clear(); });
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), readings: read("readings.json"), readingItems: read("reading_items.json"), speaking: read("speaking.json") } as ContentPack;

async function questions() {
  const m = milestoneItems(pack, "A2");
  const used = new Set(m.items.map((i) => (i as { sentence_id?: string }).sentence_id).filter((x): x is string => !!x));
  const write = milestoneWriteItems(pack, "A2", used);
  const listen = milestoneListenSentences(pack, "A2", used);
  for (const item of [...m.items, ...write]) await answerRight(item);
  for (const s of listen) {
    fireEvent.change(await screen.findByLabelText("Lo que escuchaste"), { target: { value: s.it } });
    fireEvent.click(screen.getByRole("button", { name: "Comprobar" }));
    fireEvent.click(await screen.findByText("Continuar"));
  }
}
async function readings() {
  for (const r of [...milestoneListening(pack, "A2"), ...milestoneReadings(pack, "A2")]) {
    fireEvent.click(await screen.findByText(/^Ya lo (leí|escuché): preguntas$/));
    for (const q of r.questions) { fireEvent.click(await screen.findByText(q.options[q.answer])); fireEvent.click(await screen.findByText("Continuar")); }
  }
}
// 75 palabras de italiano sin ninguno de los errores típicos que busca el detector.
const GOOD = "Il fine settimana scorso sono andato a Valparaíso con i miei amici. Siamo partiti sabato mattina presto e siamo arrivati a mezzogiorno. Il mare era bellissimo e faceva molto caldo. Abbiamo mangiato il pesce in un piccolo ristorante vicino al porto. Dopo pranzo abbiamo camminato sulla spiaggia e abbiamo fatto molte foto. La sera siamo tornati all'albergo, siamo stanchi ma contenti. Domenica ho dormito fino a tardi e poi sono tornato a casa in autobus.";
const BAD = `${GOOD} Ho andato Ho stato Mi ho alzato Vedo a Marco Io tengo fame.`;

async function toText() {
  setPreview(true);
  const store = memoryStore();
  render(<MilestoneScreen pack={pack} store={store} level="A2" />);
  fireEvent.click(await screen.findByText("Empezar"));
  await questions();
  await readings();
  expect(await screen.findByText("Escribe un texto")).toBeTruthy();
  return store;
}
const oral = async () => {
  fireEvent.click(await screen.findByRole("button", { name: /Empezar a hablar/ }));
  fireEvent.click(await screen.findByRole("button", { name: "Terminé" }));
  for (const box of await screen.findAllByRole("checkbox")) fireEvent.click(box);
  fireEvent.click(screen.getByRole("button", { name: "Ver mi resultado" }));
};
const writeText = (text: string) => {
  fireEvent.change(screen.getByLabelText("Tu texto en italiano"), { target: { value: text } });
  fireEvent.click(screen.getByRole("button", { name: "Revisar" }));
};

describe("examen de hito A2: texto propio", () => {
  it("la introducción dice el texto y que adivinar no alcanza", async () => {
    setPreview(true);
    render(<MilestoneScreen pack={pack} store={memoryStore()} level="A2" />);
    expect(await screen.findByText(/con un texto propio de 70 a 90 palabras/)).toBeTruthy();
    expect(screen.getByText(/adivinar no alcanza/)).toBeTruthy();
    expect(screen.getByText(/60 % o más en cada parte/)).toBeTruthy();
  });

  it("todo bien + un texto de 70 palabras sin errores + rúbrica: aprueba A2 y lo guarda", async () => {
    const store = await toText();
    writeText(GOOD);
    expect(await screen.findByRole("region", { name: "Autoevaluación del texto" })).toBeTruthy();
    for (const box of screen.getAllByRole("checkbox")) fireEvent.click(box);
    expect(screen.getByText(/Con esto el texto cuenta/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    await oral();
    expect(await screen.findByText("¡Nivel A2 completado!")).toBeTruthy();
    expect(screen.getByText(/Texto: \d+ palabras, 0 errores típicos detectados, 4 de 4/)).toBeTruthy();
    expect((await store.allUnits()).find((u) => u.unitId === hitoId("A2"))).toMatchObject({ completed: true });
  });

  it("con 5 errores típicos sin corregir el texto no cuenta y el examen no se aprueba aunque todo lo demás salga bien", async () => {
    const store = await toText();
    writeText(BAD);
    for (const box of await screen.findAllByRole("checkbox")) fireEvent.click(box);
    expect(screen.getByText(/todavía no cuenta/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    await oral();
    expect(await screen.findByText("Todavía no")).toBeTruthy();
    expect(screen.getByText(/un texto propio que cuente/)).toBeTruthy();
    expect((await store.allUnits()).find((u) => u.unitId === hitoId("A2"))?.completed).toBeFalsy();
  });

  it("con menos de 70 palabras no se puede seguir: pide más", async () => {
    await toText();
    writeText("Sono andato a casa.");
    expect(await screen.findByText(/escribe al menos 70 palabras \(4 hasta ahora\)/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Seguir" })).toBeNull();
  });
});
