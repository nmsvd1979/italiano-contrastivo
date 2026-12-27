import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { hitoId, milestoneItems, milestoneListening, milestoneListenSentences, milestoneReadings, milestoneWriteItems } from "../state/milestone";
import { emptyProgress } from "../state/course";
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

const SHORT = "Ciao Marta, grazie per il tuo messaggio. Purtroppo sabato sera non posso venire a cena perché devo lavorare fino a tardi. Mi dispiace molto. Possiamo vederci domenica a pranzo? Porto io il dolce. Un abbraccio e a presto.";
async function toText() {
  setPreview(true);
  const store = memoryStore();
  render(<MilestoneScreen pack={pack} store={store} level="A2" />);
  fireEvent.click(await screen.findByText("Empezar"));
  await questions();
  await readings();
  expect(await screen.findByText("Un mensaje")).toBeTruthy();
  writeText(SHORT);
  for (const box of await screen.findAllByRole("checkbox")) fireEvent.click(box);
  fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
  expect(await screen.findByText("Un texto")).toBeTruthy();
  return store;
}
const oral = async (answer = "Sì") => {
  fireEvent.click(await screen.findByRole("button", { name: "Hacerla ahora" }));
  fireEvent.click(screen.getByRole("button", { name: "Ya tiene el teléfono" }));
  fireEvent.click(screen.getByRole("button", { name: "Abbiamo finito" }));
  expect((screen.getByRole("button", { name: "Salva" }) as HTMLButtonElement).disabled).toBe(true);
  for (const b of screen.getAllByRole("button", { name: answer })) fireEvent.click(b);
  fireEvent.click(screen.getByRole("button", { name: "Salva" }));
};
const writeText = (text: string) => {
  fireEvent.change(screen.getByLabelText("Tu texto en italiano"), { target: { value: text } });
  fireEvent.click(screen.getByRole("button", { name: "Entregar" }));
};

describe("examen de hito A2: texto propio", () => {
  it("la introducción dice el texto y que adivinar no alcanza", async () => {
    setPreview(true);
    render(<MilestoneScreen pack={pack} store={memoryStore()} level="A2" />);
    expect(await screen.findByText(/Un mensaje de 30 a 50 palabras y un texto de 70 a 90 palabras/)).toBeTruthy();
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
    expect(await screen.findByText("Listo para medirte en A2")).toBeTruthy();
    expect(screen.getByText(/Un texto: \d+ palabras, 0 errores típicos detectados, 4 de 4/)).toBeTruthy();
    expect((await store.allUnits()).find((u) => u.unitId === hitoId("A2"))).toMatchObject({ completed: true });
  });

  it("sin autoevaluación el botón lo dice y no pasa de largo (docs/loop/ronda-10-disenador.md, I3)", async () => {
    await toText();
    writeText(GOOD);
    fireEvent.click(await screen.findByRole("button", { name: "Falta tu autoevaluación" }));
    expect(screen.getByRole("alert").textContent).toMatch(/no cuenta para aprobar/);
    expect(screen.getByRole("region", { name: "Autoevaluación del texto" })).toBeTruthy();
    fireEvent.click(screen.getAllByRole("checkbox")[0]);
    expect(screen.getByRole("button", { name: "Seguir" })).toBeTruthy();
  });

  it("con 5 errores típicos sin corregir el texto no cuenta y el examen no se aprueba aunque todo lo demás salga bien", async () => {
    const store = await toText();
    writeText(BAD);
    for (const box of await screen.findAllByRole("checkbox")) fireEvent.click(box);
    expect(screen.getByText(/Todavía no cuenta: tiene \d+ errores típicos y el máximo es 2\.$/)).toBeTruthy();   // la rúbrica está cumplida: no se nombra
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    await oral();
    expect(await screen.findByText("Todavía no")).toBeTruthy();
    expect(screen.getByText(/dos textos propios que cuenten/)).toBeTruthy();
    expect((await store.allUnits()).find((u) => u.unitId === hitoId("A2"))?.completed).toBeFalsy();
  });

  it("con menos de 70 palabras no se puede entregar", async () => {
    await toText();
    fireEvent.change(screen.getByLabelText("Tu texto en italiano"), { target: { value: "Sono andato a casa." } });
    expect((screen.getByRole("button", { name: "Entregar" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(/escribe al menos 70 palabras \(4 hasta ahora\)/)).toBeTruthy();
  });

  it("la parte oral se puede guardar para la sesión con tu pareja y retomarla: no se repite lo escrito", async () => {
    const store = await toText();
    writeText(GOOD);
    expect((screen.getByLabelText("Tu texto en italiano") as HTMLTextAreaElement).readOnly).toBe(true);   // se entrega una sola vez
    for (const box of await screen.findAllByRole("checkbox")) fireEvent.click(box);
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    fireEvent.click(await screen.findByRole("button", { name: "Guardar y hacerla en nuestra sesión" }));
    await waitFor(async () => expect((await store.getUnit(hitoId("A2")))?.pendingExam).toBeTruthy());
    expect((await store.getUnit(hitoId("A2")))!.completed).toBe(false);
    cleanup();
    render(<MilestoneScreen pack={pack} store={store} level="A2" />);
    fireEvent.click(await screen.findByRole("button", { name: "Hacer la parte oral" }));
    await oral();
    expect(await screen.findByText("Listo para medirte en A2")).toBeTruthy();
    expect(screen.getByText(/Hablar \(lo valoró tu pareja\)/)).toBeTruthy();
    const u = (await store.getUnit(hitoId("A2")))!;
    expect([u.completed, u.tries, u.pendingExam]).toEqual([true, 1, undefined]);
  });

  it("si la app se cierra a mitad de los textos, se retoma desde el texto que falta sin repetir las preguntas", async () => {
    const store = await toText();   // preguntas y primer texto entregados; falta el segundo
    await waitFor(async () => expect((await store.getUnit(hitoId("A2")))?.pendingExam?.texts).toHaveLength(1));
    cleanup();
    render(<MilestoneScreen pack={pack} store={store} level="A2" />);
    expect(await screen.findByText(/Te falta: un texto y la parte oral\./)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Seguir el examen" }));
    expect(await screen.findByText("Un texto")).toBeTruthy();
    expect((await store.getUnit(hitoId("A2")))!.completed).toBe(false);
  });

  it("si la app se cierra durante las preguntas o las lecturas, sigue ahí: no se empieza otra vez con las respuestas ya vistas", async () => {
    setPreview(true);
    const store = memoryStore();
    render(<MilestoneScreen pack={pack} store={store} level="A2" />);
    fireEvent.click(await screen.findByText("Empezar"));
    const m = milestoneItems(pack, "A2");
    await answerRight(m.items[0]);
    await answerRight(m.items[1]);
    cleanup();
    render(<MilestoneScreen pack={pack} store={store} level="A2" />);
    fireEvent.click(await screen.findByRole("button", { name: "Seguir donde lo dejaste" }));
    expect(await screen.findByText("Retomado donde lo dejaste")).toBeTruthy();
  });

  it("si se cierra entre dos lecturas, retoma en la que falta", async () => {
    setPreview(true);
    const store = memoryStore();
    const m = milestoneItems(pack, "A2");
    await store.putUnit({ ...emptyProgress(hitoId("A2")), pendingExam: { attempt: 0, at: "2026-12-22T10:00:00.000Z", run: { parts: m.parts, answers: m.parts.map(() => true) }, read: [{ part: "listen", ok: true }], readDone: 5, texts: [] } });
    render(<MilestoneScreen pack={pack} store={store} level="A2" />);
    expect(await screen.findByText(/Te falta: 1 lectura o audio, dos textos y la parte oral\./)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Seguir el examen" }));
    const last = milestoneReadings(pack, "A2").at(-1)!;
    expect((await screen.findAllByText(last.title)).length).toBeGreaterThan(0);
  });

  it("no acepta un texto en español ni la misma palabra repetida", async () => {
    await toText();
    const box = screen.getByLabelText("Tu texto en italiano"), send = () => (screen.getByRole("button", { name: "Entregar" }) as HTMLButtonElement).disabled;
    fireEvent.change(box, { target: { value: "El fin de semana pasado fui a la playa con mi familia y comimos pescado. ".repeat(6) } });
    expect(screen.getByText(/parece escrito en español/)).toBeTruthy();
    expect(send()).toBe(true);
    fireEvent.change(box, { target: { value: "ciao pizza ".repeat(40) } });
    expect(screen.getByText(/Repites casi siempre las mismas palabras/)).toBeTruthy();
    expect(send()).toBe(true);
    fireEvent.change(box, { target: { value: GOOD } });
    expect(send()).toBe(false);
  });

  it("sin nadie que te escuche, el examen queda pendiente: no hay autoevaluación que cierre A2", async () => {
    await toText();
    writeText(GOOD);
    for (const box of await screen.findAllByRole("checkbox")) fireEvent.click(box);
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    await screen.findByRole("button", { name: "Hacerla ahora" });
    expect(screen.queryByText(/me evalúo yo/)).toBeNull();
  });

  it("si tu pareja no te entiende, no se aprueba", async () => {
    const store = await toText();
    writeText(GOOD);
    for (const box of await screen.findAllByRole("checkbox")) fireEvent.click(box);
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    await oral("In parte");   // 5 de 10
    expect(await screen.findByText("Todavía no")).toBeTruthy();
    expect((await store.getUnit(hitoId("A2")))!.completed).toBe(false);
  });
});

describe("aviso antes del examen", () => {
  const withLinks = { ...pack, links: read("listening_links.json"), partnerScripts: read("partner_scripts.json") } as ContentPack;
  const mods = pack.course.modules!.filter((m) => m.level === "A2");
  const all = mods.map((m) => ({ ...emptyProgress(`mod:${m.id}`), sessions: [{ at: "2026-12-20T10:00:00.000Z", seconds: 900 }], done: Object.fromEntries(withLinks.links!.modules[m.id].listen.map((l) => [`audio:${l.id}`, "x"])) }));
  it("cuenta audios, sesiones y prácticas sin grabar, y deja empezar igual", async () => {
    setPreview(true);
    const store = memoryStore();
    await store.putUnit({ ...all[0], sessions: [], done: { ...all[0].done, "sinvoz:x": "y" } });
    render(<MilestoneScreen pack={withLinks} store={store} level="A2" />);
    const box = await screen.findByRole("region", { name: "Antes de empezar" });
    expect(box.textContent).toMatch(/Oíste \d+ de \d+ audios reales/);
    expect(box.textContent).toContain("10 de 10 módulos sin sesión con tu pareja");
    expect(box.textContent).toContain("1 práctica hablada quedó sin grabar");
    expect((screen.getByRole("button", { name: "Empezar" }) as HTMLButtonElement).disabled).toBe(false);
  });
  it("sin nada pendiente no aparece", async () => {
    setPreview(true);
    const store = memoryStore();
    for (const u of all) await store.putUnit(u);
    render(<MilestoneScreen pack={withLinks} store={store} level="A2" />);
    await screen.findByRole("button", { name: "Empezar" });
    expect(screen.queryByRole("region", { name: "Antes de empezar" })).toBeNull();
  });
});
