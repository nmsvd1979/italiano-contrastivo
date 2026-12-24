import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ContentPack } from "../content/load";
import { memoryStore } from "../state/store";
import { ItemRunner } from "./ItemRunner";
import { writeItemOf } from "../state/write";
import { ReviewScreen } from "./ReviewScreen";
import { WriteScreen } from "./WriteScreen";

import { readItems } from "../test/realPack";
afterEach(cleanup);
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { capsules: read("capsules.json"), itemsByCode: readItems(), lexemes: read("lexemes.json"), sentences: read("sentences.json"), manifest: read("manifest.json"), course: read("course.json"), readings: read("readings.json") } as ContentPack;

describe("Reconstruir un texto", () => {
  it("leer → taparlo → escribir → ver qué recuperaste, en orden", () => {
    render(<WriteScreen pack={pack} store={memoryStore()} />);
    const first = [...pack.readings!].filter((r) => r.sentences.length >= 3).sort((a, b) => a.level.localeCompare(b.level) || a.title.localeCompare(b.title))[0];
    const original = first.sentences.slice(0, 3).map((s) => s.it).join(" ");
    expect(screen.getByText(first.sentences[0].it)).toBeTruthy(); // al leer se ve el texto
    fireEvent.click(screen.getByText("Taparlo y escribir"));
    expect(screen.queryByText(first.sentences[0].it)).toBeNull(); // tapado
    const box = screen.getByLabelText("Lo que recuerdo");
    fireEvent.change(box, { target: { value: original.split(" ").slice(0, 4).join(" ") } });
    fireEvent.click(screen.getByText("Comprobar"));
    const total = original.split(/\s+/).filter(Boolean).length;
    expect(screen.getByText(new RegExp(`Recuperaste 4 de ${total} palabras`))).toBeTruthy();
    fireEvent.click(screen.getByText("Volver a leerlo"));
    expect(screen.getByText("Taparlo y escribir")).toBeTruthy();
  });
});

describe("Mi propio texto y «Pedir corrección»", () => {
  it("prepara el encargo con el texto y el nivel, y muestra qué cambió con la respuesta pegada", () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<WriteScreen pack={pack} store={memoryStore()} />);
    fireEvent.click(screen.getByText("Mi propio texto"));
    expect(screen.queryByText("Pedir una corrección más completa")).toBeNull(); // sin texto no hay encargo
    fireEvent.change(screen.getByLabelText("Tu texto en italiano"), { target: { value: "Io ho andato a Roma ieri." } });
    expect(screen.getByText("Pedir una corrección más completa")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Tu nivel"), { target: { value: "A2" } });
    fireEvent.click(screen.getByText("Copiar el encargo"));
    const sent = writeText.mock.calls[0][0] as string;
    expect(sent).toContain("nivel A2");
    expect(sent).toContain("Io ho andato a Roma ieri.");
    fireEvent.change(screen.getByLabelText("Pega aquí la respuesta de la IA"), { target: { value: "Error: «ho andato» → «sono andato».\n\nTEXTO CORREGIDO:\nIo sono andato a Roma ieri." } });
    expect(screen.getByText("Qué cambió")).toBeTruthy();
    expect(screen.getAllByText("sono").length).toBeGreaterThan(0);
  });
  it("avisa si la respuesta pegada no trae la marca TEXTO CORREGIDO", () => {
    render(<WriteScreen pack={pack} store={memoryStore()} />);
    fireEvent.click(screen.getByText("Mi propio texto"));
    fireEvent.change(screen.getByLabelText("Tu texto en italiano"), { target: { value: "Ciao" } });
    fireEvent.change(screen.getByLabelText("Pega aquí la respuesta de la IA"), { target: { value: "Todo bien." } });
    expect(screen.getByRole("alert").textContent).toMatch(/TEXTO CORREGIDO/);
  });
});

describe("errores corregidos → repaso", () => {
  it("guardar las correcciones crea tarjetas que salen en el repaso como hueco y se califican", async () => {
    const store = memoryStore();
    render(<WriteScreen pack={pack} store={store} />);
    fireEvent.click(screen.getByText("Mi propio texto"));
    fireEvent.change(screen.getByLabelText("Tu texto en italiano"), { target: { value: "Io ho andato a Roma." } });
    fireEvent.change(screen.getByLabelText("Pega aquí la respuesta de la IA"), { target: { value: "TEXTO CORREGIDO:\nIo sono andato a Roma." } });
    const save = screen.getByText(/Guardar 1 corrección para repasarlas/);
    fireEvent.click(save);
    expect(await screen.findByText(/Guardadas 1: saldrán en tu repaso/)).toBeTruthy();
    const cards = await store.allCards();
    expect(cards.filter((c) => c.subject.kind === "writing_fix")).toHaveLength(1);
    cleanup();
    // el repaso la muestra (tarjeta nueva = vence ya)
    render(<ReviewScreen pack={pack} store={store} now={new Date(Date.now() + 1000)} />);
    expect(await screen.findByText(/una frase tuya corregida/)).toBeTruthy();
    expect(screen.getByText("Corrige lo que dijiste")).toBeTruthy();
    expect(screen.getByText("Io ho andato a Roma.").tagName).toBe("DEL");
    fireEvent.change(screen.getByLabelText("Respuesta"), { target: { value: "sono" } });
    fireEvent.click(screen.getByText("Comprobar"));
    await screen.findByText("Continuar");
    expect(screen.queryByText("Significa")).toBeNull();   // no hay traducción: lo que escribiste no es el significado
    fireEvent.click(screen.getByText("Continuar"));
    await waitFor(async () => expect((await store.allCards()).find((c) => c.subject.kind === "writing_fix")!.fsrs.reps).toBe(1));
    expect((await store.allLogs())).toHaveLength(1);
  });
});

describe("prueba de unidad: comodín limitado", () => {
  const mk = (id: string, it: string, es: string) => writeItemOf({ id, it, es, cefr_estimate: "A1", author: "x", license: "x" } as never, "ERR_X");
  it("«Mi versión también es correcta» se puede usar una vez; en la segunda ya cuenta como fallo", () => {
    const items = [mk("s1", "Ho fame.", "Tengo hambre."), mk("s2", "Ho sete.", "Tengo sed.")].map((item) => ({ id: item.id, kind: "translate" as const, item }));
    const finished: boolean[][] = [];
    render(<ItemRunner items={items} overrideBudget={1} onFinish={(r) => finished.push(r.answers)} />);
    fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: "Ho appetito" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText(/Te queda 1 comodín en esta prueba/)).toBeTruthy();
    fireEvent.click(screen.getByText("Mi versión también es correcta"));
    fireEvent.click(screen.getByText("Continuar"));
    fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: "Ho molta sete" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText(/Ya usaste el comodín de esta prueba/)).toBeTruthy();
    expect(screen.queryByText("Mi versión también es correcta")).toBeNull();
    fireEvent.click(screen.getByText("Continuar"));
    expect(finished).toEqual([[true, false]]);
  });
  it("un error que la app reconoce no se puede aceptar", () => {
    const items = [mk("s1", "Ho fame.", "Tengo hambre.")].map((item) => ({ id: item.id, kind: "translate" as const, item }));
    render(<ItemRunner items={items} overrideBudget={1} onFinish={() => undefined} />);
    fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: "Tengo fame" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.queryByText("Mi versión también es correcta")).toBeNull();
  });
  it("en la práctica (sin presupuesto) el botón no se agota", () => {
    const items = [mk("s1", "Ho fame.", "Tengo hambre."), mk("s2", "Ho sete.", "Tengo sed.")].map((item) => ({ id: item.id, kind: "translate" as const, item }));
    render(<ItemRunner items={items} onFinish={() => undefined} />);
    fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: "Ho appetito" } });
    fireEvent.click(screen.getByText("Comprobar"));
    fireEvent.click(screen.getByText("Mi versión también es correcta"));
    fireEvent.click(screen.getByText("Continuar"));
    fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: "Ho molta sete" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText("Mi versión también es correcta")).toBeTruthy();
  });
});

describe("Salida escrita de A2: responder a un mensaje (2.19)", () => {
  it("muestra el mensaje en italiano, la traducción a pedido y la lista de comprobación", async () => {
    const { OwnText } = await import("./WriteScreen");
    const { memoryStore } = await import("../state/store");
    render(<OwnText store={memoryStore()} prompt_es="Responde a Paolo." message={{ from: "Paolo", it: "Hai comprato il latte?", es: "¿Compraste la leche?" }} checklist={["Contestas cada pregunta.", "Usas lo, la, li o le."]} />);
    expect(screen.getByText("Mensaje de Paolo")).toBeTruthy();
    expect(screen.getByText("Hai comprato il latte?")).toBeTruthy();
    expect(screen.getByText("Ver la traducción")).toBeTruthy();
    expect(screen.getByText("Usas lo, la, li o le.")).toBeTruthy();
  });
});
