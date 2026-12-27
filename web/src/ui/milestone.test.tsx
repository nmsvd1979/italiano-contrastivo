import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { masterByPlacement, emptyProgress } from "../state/course";
import { milestoneListening, milestoneReadings, hitoId, HITO, milestoneItems, missedUnits, milestoneListenSentences, milestoneOpen, milestoneProgress, milestoneWriteItems, oralPassed, scoreMilestone } from "../state/milestone";
import { setPreview } from "../state/preview";
import { memoryStore } from "../state/store";
import { MilestoneScreen } from "./MilestoneScreen";
import { answerRight } from "../test/answerItem";

import { readItems } from "../test/realPack";
afterEach(() => { cleanup(); localStorage.clear(); });
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const speaking = read("speaking.json");
const pack = { capsules: read("capsules.json"), itemsByCode: readItems(), lexemes: read("lexemes.json"), sentences: read("sentences.json"), manifest: read("manifest.json"), course: read("course.json") } as ContentPack;
const NOW = new Date("2026-11-18T12:00:00.000Z");
/** Responde bien todo el examen: elegir, completar, ordenar, escribir y dictados (sale el mismo armado que usa la pantalla). */
async function answerAll(p: ContentPack) {
  const m = milestoneItems(p);
  const used = new Set(m.items.map((i) => (i as { sentence_id?: string }).sentence_id).filter((x): x is string => !!x));
  const write = milestoneWriteItems(p, "A1", used);
  const listen = milestoneListenSentences(p, "A1", used);
  for (const item of m.items) await answerRight(item);
  for (const w of write) await answerRight(w);
  for (const s of listen) {
    fireEvent.change(await screen.findByLabelText("Lo que escuchaste"), { target: { value: s.it } });
    fireEvent.click(screen.getByRole("button", { name: "Comprobar" }));
    fireEvent.click(await screen.findByText("Continuar"));
  }
}


describe("examen de hito A1", () => {
  it("tiene 40 preguntas: 14 de léxico (35 %) y 26 de gramática y sonidos (65 %), sin repetir ítems", () => {
    const m = milestoneItems(pack);
    expect(m.items.length).toBe(40);
    expect(m.parts.filter((p) => p === "lex").length).toBe(14);
    expect(m.parts.filter((p) => p === "gram").length).toBe(26);
    expect(new Set(m.items.map((i) => i.id)).size).toBe(40);
  });
  it("aprueba con ≥65 % global y ≥60 % en cada parte", () => {
    const parts = [...Array(14).fill("lex"), ...Array(26).fill("gram")] as ("lex" | "gram")[];
    const all = (n: number, part: "lex" | "gram") => parts.map((p, i) => p === part && i < 100 && n > 0 ? true : false);
    expect(scoreMilestone(parts, parts.map(() => true)).passed).toBe(true);
    expect(scoreMilestone(parts, parts.map(() => false)).passed).toBe(false);
    // 65 % total pero 0 % en léxico: no aprueba (la parte lo impide)
    const noLex = parts.map((p) => p === "gram");
    expect(scoreMilestone(parts, noLex)).toMatchObject({ passed: false, total: 26 / 40 });
    // 29 de 40 = 72,5 %, con ≥60 % en cada parte (9 de 14 y 20 de 26): aprueba
    const mixed = parts.map((p, i) => (p === "lex" ? i < 9 : i - 14 < 20));
    expect(scoreMilestone(parts, mixed).passed).toBe(true);
    // 8 de 14 en léxico = 57 %: bajo el 60 %, no aprueba aunque el total sea 70 %
    const lexBajo = parts.map((p, i) => (p === "lex" ? i < 8 : i - 14 < 20));
    expect(scoreMilestone(parts, lexBajo)).toMatchObject({ passed: false });
    expect(scoreMilestone(parts, lexBajo).total).toBeGreaterThanOrEqual(0.65);
    void all;
  });
  it("se abre al completar todas las unidades A1 y guarda la mejor nota", () => {
    const a1 = pack.course.units.filter((u) => u.level === "A1").map((u) => u.id);
    expect(milestoneOpen(pack, new Set(a1.slice(1)))).toBe(false);
    expect(milestoneOpen(pack, new Set(a1))).toBe(true);
    expect(milestoneOpen(pack, new Set(), "A1", true)).toBe(true);
    const p1 = milestoneProgress(undefined, "A1", 0.5, false, NOW);
    const p2 = milestoneProgress(p1, "A1", 0.8, true, NOW);
    expect(p2).toMatchObject({ unitId: hitoId("A1"), testBest: 0.8, completed: true });
    expect(milestoneProgress(p2, "A1", 0.3, false, NOW).completed).toBe(true); // aprobar no se pierde
  });
  it("cerrado dice que se abre al completar A1; en modo de prueba se puede rendir y se guarda aprobado", async () => {
    const store = memoryStore();
    render(<MilestoneScreen pack={pack} store={store} />);
    expect(await screen.findByText(/Se abre cuando completes/)).toBeTruthy();
    cleanup();
    setPreview(true);
    render(<MilestoneScreen pack={pack} store={store} />);
    fireEvent.click(await screen.findByText("Empezar"));
    await answerAll(pack);
    expect(await screen.findByText("Listo para medirte en A1")).toBeTruthy();
    expect((await store.allUnits()).find((u) => u.unitId === hitoId("A1"))).toMatchObject({ completed: true, testBest: 1 });
    void masterByPlacement; void emptyProgress;
  });

  it("suma producción y escucha: 12 frases para escribir y 6 dictados, sin repetir oraciones del reconocimiento", () => {
    const m = milestoneItems(pack);
    const used = new Set(m.items.map((i) => (i as { sentence_id?: string }).sentence_id).filter((x): x is string => !!x));
    const before = new Set(used);
    const write = milestoneWriteItems(pack, "A1", used);
    const listen = milestoneListenSentences(pack, "A1", used);
    expect(write.length).toBe(HITO.WRITE);
    expect(listen.length).toBe(HITO.LISTEN);
    const ids = [...write.map((w) => (w as { sentence_id: string }).sentence_id), ...listen.map((l) => l.id)];
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.some((i) => before.has(i))).toBe(false);
  });
  it("no se aprueba con la parte de escribir bajo 60 % aunque el total supere 65 %", () => {
    const parts = [...Array(40).fill("gram"), ...Array(12).fill("write")] as ("gram" | "write")[];
    const answers = parts.map((p, i) => (p === "gram" ? true : i - 40 < 4)); // 44 de 52 = 85 %, pero 4 de 12 en escribir
    expect(scoreMilestone(parts, answers)).toMatchObject({ passed: false });
    expect(scoreMilestone(parts, parts.map((p, i) => (p === "gram" ? true : i - 40 < 7))).passed).toBe(false);   // 7 de 12 = 58 %
    expect(scoreMilestone(parts, parts.map((p, i) => (p === "gram" ? true : i - 40 < 8))).passed).toBe(true);    // 8 de 12 = 67 %
  });
  it("la parte oral es autoevaluación: pide la mitad de la rúbrica", () => {
    expect(oralPassed({ checked: 2, total: 4 })).toBe(true);
    expect(oralPassed({ checked: 1, total: 4 })).toBe(false);
    expect(oralPassed({ checked: 0, total: 0 })).toBe(false);
    expect(oralPassed({ checked: 4, total: 8, by: "pareja" })).toBe(false);   // con tu pareja, el 60 %
    expect(oralPassed({ checked: 5, total: 8, by: "pareja" })).toBe(true);
    expect(oralPassed({ checked: 8, total: 10, by: "pareja", zero: true })).toBe(false);   // un criterio en «No» no se compensa con los demás
  });
  it("con tarea oral, el examen termina en la rúbrica y solo aprueba si cumples la mitad", async () => {
    const withOral = { ...pack, speaking } as ContentPack;
    setPreview(true);
    const store = memoryStore();
    render(<MilestoneScreen pack={withOral} store={store} />);
    fireEvent.click(await screen.findByText("Empezar"));
    await answerAll(withOral);
    fireEvent.click(await screen.findByRole("button", { name: /Empezar a hablar/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Terminé" }));
    fireEvent.click(await screen.findByRole("button", { name: "Ver mi resultado" })); // 0 de 4: avisa antes de cerrar (ronda 16)
    fireEvent.click(screen.getByRole("button", { name: /Está bien así/ }));
    expect(await screen.findByText("Todavía no")).toBeTruthy();
    expect((await store.allUnits()).find((u) => u.unitId === hitoId("A1"))?.completed).toBeFalsy();
  });
  it("con tarea oral y la rúbrica cumplida, aprueba y guarda el nivel", async () => {
    const withOral = { ...pack, speaking } as ContentPack;
    setPreview(true);
    const store = memoryStore();
    render(<MilestoneScreen pack={withOral} store={store} />);
    fireEvent.click(await screen.findByText("Empezar"));
    await answerAll(withOral);
    fireEvent.click(await screen.findByRole("button", { name: /Empezar a hablar/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Terminé" }));
    for (const box of await screen.findAllByRole("checkbox")) fireEvent.click(box);
    fireEvent.click(screen.getByRole("button", { name: "Ver mi resultado" }));
    expect(await screen.findByText("Listo para medirte en A1")).toBeTruthy();
    expect(screen.getByText(/Hablar \(tu propia nota\)/)).toBeTruthy();
    expect((await store.allUnits()).find((u) => u.unitId === hitoId("A1"))).toMatchObject({ completed: true });
  });
});

const readingsAll = read("readings.json");
const withReadings = { ...pack, speaking, readings: readingsAll } as ContentPack;

/** Lee las lecturas no vistas y responde (bien o mal todas). */
async function answerReadings(p: ContentPack, right: boolean) {
  for (const r of [...milestoneListening(p), ...milestoneReadings(p)]) {
    fireEvent.click(await screen.findByText(/^Ya lo (leí|escuché): preguntas$/));
    for (const q of r.questions) {
      const good = q.options[q.answer];
      const bad = q.options.find((_, i) => i !== q.answer)!;
      fireEvent.click(await screen.findByText(right ? good : bad));
      fireEvent.click(await screen.findByText("Continuar"));
    }
  }
}

describe("hito: lectura de textos no vistos", () => {
  it("hay lecturas, un documento y un diálogo para escuchar que ninguna unidad usa, sin traducción visible", () => {
    const ex = [...milestoneReadings(withReadings), ...milestoneListening(withReadings)];
    expect(milestoneReadings(withReadings).map((r) => r.id)).toEqual(["rd_orario", "rd_sms_esame", "rd_valentina"]);
    expect(milestoneListening(withReadings).map((r) => r.id)).toEqual(["ls_a1hito_01", "ls_a1hito_02", "rd_stazione"]);   // 3 escuchas de examen en A1 (antes 1)
    const used = new Set(pack.course.units.flatMap((u) => u.readings ?? []));
    expect(ex.some((r) => used.has(r.id))).toBe(false);
    expect(ex.find((r) => r.id === "rd_orario")!.table!.rows.length).toBeGreaterThan(3);
  });
  it("el examen pide leer, no muestra la traducción y aprueba con todo bien", async () => {
    setPreview(true);
    const store = memoryStore();
    render(<MilestoneScreen pack={withReadings} store={store} />);
    fireEvent.click(await screen.findByText("Empezar"));
    await answerAll(withReadings);
    expect(await screen.findByText(/Solo escucha|Aquí no hay traducción|Documento/)).toBeTruthy();
    expect(screen.queryByText(/Traducción al español: IA/)).toBeNull();
    await answerReadings(withReadings, true);
    fireEvent.click(await screen.findByRole("button", { name: /Empezar a hablar/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Terminé" }));
    for (const box of await screen.findAllByRole("checkbox")) fireEvent.click(box);
    fireEvent.click(screen.getByRole("button", { name: "Ver mi resultado" }));
    expect(await screen.findByText("Listo para medirte en A1")).toBeTruthy();
    expect(screen.getByText("Leer").closest("li")!.textContent).toMatch(/\d+ de \d+Alcanza/);
  });
  it("no aprueba si no entiendes los textos aunque el resto salga perfecto", async () => {
    setPreview(true);
    const store = memoryStore();
    render(<MilestoneScreen pack={withReadings} store={store} />);
    fireEvent.click(await screen.findByText("Empezar"));
    await answerAll(withReadings);
    await answerReadings(withReadings, false);
    fireEvent.click(await screen.findByRole("button", { name: /Empezar a hablar/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Terminé" }));
    for (const box of await screen.findAllByRole("checkbox")) fireEvent.click(box);
    fireEvent.click(screen.getByRole("button", { name: "Ver mi resultado" }));
    expect(await screen.findByText("Todavía no")).toBeTruthy();
    expect((await store.allUnits()).find((u) => u.unitId === hitoId("A1"))?.completed).toBeFalsy();
  });
});

describe("examen de A1: segundo intento", () => {
  it("no repite ninguna frase del primero", () => {
    const ids = (attempt: number) => {
      const m = milestoneItems(pack, "A1", attempt), used = new Set(m.items.map((i) => (i as { sentence_id?: string }).sentence_id!).filter(Boolean));
      const write = milestoneWriteItems(pack, "A1", used, attempt), listen = milestoneListenSentences(pack, "A1", used, attempt);
      expect([m.items.length, write.length, listen.length]).toEqual([40, 12, 6]);
      return new Set([...m.items, ...write].map((i) => (i as { sentence_id?: string }).sentence_id!).concat(listen.map((x) => x.id)));
    };
    const first = ids(0);
    expect([...ids(1)].filter((x) => first.has(x))).toEqual([]);
  });
});

describe("examen reprobado: qué repasar y dónde queda la nota", () => {
  const exam = async (passed: boolean) => {
    const store = memoryStore();
    await store.putUnit({ unitId: hitoId("A1"), done: {}, testBest: 0.18, completed: false, tries: 1, lastExam: { at: "2026-12-24T12:00:00.000Z", total: 0.18, passed, missed: ["u14", "u15", "u16", "u17"] } });
    setPreview(true);
    render(<MilestoneScreen pack={pack} store={store} />);
    await screen.findByText("Tu último intento");
  };
  it("al volver al examen se ve la nota y se enlazan las lecciones falladas", async () => {
    await exam(false);
    expect(screen.getByText(/18 % en total, no aprobado/)).toBeTruthy();
    const title = pack.course.units.find((u) => u.id === "u14")!.title;
    expect(screen.getByText(title).getAttribute("href")).toBe("#/unidad/u14");
    expect(screen.getByText("Ver una más")).toBeTruthy();
  });
  it("missedUnits ordena por fallos y encuentra la lección de un dictado", () => {
    const u = pack.course.units.find((x) => x.id === "u15")!, v = pack.course.units.find((x) => x.id === "u14")!;
    const q = (x: typeof u) => ({ item: { target_error_codes: x.codes } as never });
    const heard = pack.sentences.find((s) => s.id === u.parts.escucha[0])!;
    expect(missedUnits(pack, "A1", [q(v), q(u), { dictation: heard }, q(u)], [false, false, false, true])).toEqual(["u15", "u14"]);
  });
});
