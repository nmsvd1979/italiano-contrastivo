import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack, PackSentence } from "../content/load";
import { newCard } from "../state/srs";
import { ReviewScreen } from "./ReviewScreen";
import type { Capsule } from "../generated/capsule";
import { memoryStore } from "../state/store";
import { CapsuleScreen } from "./CapsuleScreen";

afterEach(cleanup);
const dir = join(__dirname, "../../public/content");
const capsules: Capsule[] = JSON.parse(readFileSync(join(dir, "capsules.json"), "utf8"));
const sentences: PackSentence[] = JSON.parse(readFileSync(join(dir, "sentences.json"), "utf8"));
const NOW = new Date("2026-12-15T10:00:00");

describe("CapsuleScreen con producción", () => {
  it("la 2.ª práctica de una lección real se pide escribiendo, con pista al fallar; la nota cuenta el primer intento", async () => {
    const c = capsules[0];
    const store = memoryStore();
    // Ya con la fase de práctica: se salta el disparador y la explicación.
    await store.putCapsuleProgress({ capsuleId: c.id, phase: "retrieval", answers: { [c.retrieval[0].id]: true } });
    const target = sentences.find((s) => s.id === (c.retrieval[1] as { sentence_id: string }).sentence_id)!;
    render(<CapsuleScreen capsule={c} store={store} now={NOW} sentences={sentences} />);
    expect(await screen.findByText(/Prueba la regla: 2 de 6/)).toBeTruthy();
    expect(screen.getByText("Escribe en italiano")).toBeTruthy();
    expect(screen.getByText(target.es)).toBeTruthy();
    // un fallo → pista, sin respuesta
    fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: "zzz" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText(/Pista: «/)).toBeTruthy();
    expect(screen.queryByText("Se dice")).toBeNull();
    // el segundo intento correcto no cambia el primer resultado: queda como fallo
    fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: target.it } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText("¡Correcto!")).toBeTruthy();
    fireEvent.click(screen.getByText("Continuar"));
    expect(await screen.findByText(/Prueba la regla: 3 de 6/)).toBeTruthy();
    expect((await store.getCapsuleProgress(c.id))?.answers[`write_${target.id}`]).toBe(false);
  });

  it("sin oraciones (como antes) la práctica sigue siendo solo de reconocimiento", async () => {
    const c = capsules[0];
    const store = memoryStore();
    await store.putCapsuleProgress({ capsuleId: c.id, phase: "retrieval", answers: { [c.retrieval[0].id]: true } });
    render(<CapsuleScreen capsule={c} store={store} now={NOW} />);
    expect(await screen.findByText(/Prueba la regla: 2 de 6/)).toBeTruthy();
    expect(screen.queryByText("Escribe en italiano")).toBeNull();
  });
});

describe("ReviewScreen con producción", () => {
  const sent = { id: "s1", it: "Ho fame.", es: "Tengo hambre." } as PackSentence;
  const item = { id: "it_c1", type: "cloze", text: "Io ___ fame.", answers: ["ho"], sentence_id: "s1", target_error_codes: ["ERR_TENERE_AVERE"], requires_server: false, review_status: "validated" };
  const pack = { course: { version: 1, levels: [], units: [], planned: [] }, capsules: [], lexemes: [], sentences: [sent], itemsByCode: { ERR_TENERE_AVERE: [item] }, manifest: {} } as unknown as ContentPack;
  const due = async (reps: number) => {
    const store = memoryStore();
    const c = newCard({ kind: "error_code", ref: "ERR_TENERE_AVERE" }, "not_applicable", NOW);
    await store.putCard({ ...c, fsrs: { ...c.fsrs, reps } });
    return store;
  };
  it("una repetición de cada dos pide escribir, con pista, y el rating cuenta el primer intento", async () => {
    const store = await due(1);
    render(<ReviewScreen pack={pack} store={store} now={NOW} />);
    expect(await screen.findByText("Escribe en italiano")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: "tengo fame" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText(/Todavía no/).closest("p")!.textContent).toContain("«ho»");   // la explicación ya nombra «ho»: la pista que la tapaba sobra (ronda 16)
    fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: "Ho fame" } });
    fireEvent.click(screen.getByText("Comprobar"));
    fireEvent.click(screen.getByText("Continuar"));
    expect(await screen.findByText(/Otra vez: lo que se te escapó/)).toBeTruthy();   // vuelve una vez al final, sin contar
    fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: "Ho fame" } });
    fireEvent.click(screen.getByText("Comprobar"));
    fireEvent.click(screen.getByText("Continuar"));
    await screen.findByText(/Terminaste esta tanda/);
    expect(await store.allLogs()).toHaveLength(1);
    expect((await store.allLogs())[0].rating).toBe(1);                              // primer intento fallido → «Otra vez»
    expect((await store.getDay("2026-12-15")).attempts?.ERR_TENERE_AVERE).toEqual({ ok: 0, n: 1 });
  });
  it("las demás repeticiones siguen siendo de reconocimiento", async () => {
    render(<ReviewScreen pack={pack} store={await due(2)} now={NOW} />);
    expect(await screen.findByLabelText("Respuesta")).toBeTruthy();
    expect(screen.queryByText("Escribe en italiano")).toBeNull();
  });
});
