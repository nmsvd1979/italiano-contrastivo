import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack, Course } from "../content/load";
import { AudioProvider } from "../audio/AudioContext";
import { unitViews } from "../state/course";
import { memoryStore } from "../state/store";
import { formsOf, parseVerbRef, sameVerbForm, UNIT_VERBS, verbPerson, verbRef, type VerbsDoc } from "../state/verbs";
import { addVerbCards } from "../state/words";
import { isNewWord } from "../state/session";
import { ReviewScreen } from "./ReviewScreen";
import { UnitScreen } from "./UnitScreen";
import { readItems } from "../test/realPack";

afterEach(cleanup);
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const course: Course = read("course.json");
const verbs: VerbsDoc = read("verbs.json");
const pack = { capsules: read("capsules.json"), itemsByCode: readItems(), lexemes: read("lexemes.json"), sentences: read("sentences.json"), manifest: read("manifest.json"), course, verbs } as ContentPack;
const DAY = 86_400_000;

describe("verbos de las unidades", () => {
  it("cada unidad del mapa existe y sus verbos están en la tabla", () => {
    const ids = new Set(course.units.map((u) => u.id));
    for (const [id, spec] of Object.entries(UNIT_VERBS)) {
      expect(ids.has(id), id).toBe(true);
      for (const inf of spec.verbs) expect(verbs.verbs.some((v) => v.inf === inf), `${id}: ${inf}`).toBe(true);
    }
  });
  it("el passato con essere acepta las dos concordancias; el resto, la forma exacta", () => {
    expect(sameVerbForm("sono andata", "sono andato/a", 0)).toBe(true);
    expect(sameVerbForm("sono andato", "sono andato/a", 0)).toBe(true);
    expect(sameVerbForm("siamo andate", "siamo andati/e", 0)).toBe(true);
    expect(sameVerbForm("sono andat", "sono andato/a", 0)).toBe(false);
    expect(sameVerbForm("parlo", "parlo", 0)).toBe(true);
    expect(sameVerbForm("parlò", "parlo", 0)).toBe(false);
  });
  it("cada vuelta de la tarjeta pide otra persona y recorre las seis", () => {
    const ref = verbRef("essere", "presente");
    expect(parseVerbRef(ref)).toEqual({ inf: "essere", tense: "presente" });
    expect(new Set([0, 1, 2, 3, 4, 5].map((r) => verbPerson(ref, r))).size).toBe(6);
    expect(verbPerson(ref, 0)).not.toBe(verbPerson(ref, 1));
  });
  it("al terminar un paso de una unidad de verbos, sus verbos entran al repaso desde el día siguiente, sin duplicarse ni gastar cupo de palabras", async () => {
    const store = memoryStore();
    const now = new Date("2026-12-20T10:00:00Z");
    expect(await addVerbCards(store, "u16", verbs, now)).toBe(4);
    expect(await addVerbCards(store, "u16", verbs, now)).toBe(0);
    expect(await addVerbCards(store, "u37", verbs, now)).toBe(0);   // unidad de vocabulario: sin verbos
    const cards = await store.allCards();
    expect(cards.map((c) => c.subject.ref).sort()).toEqual(["v:andare:presente", "v:fare:presente", "v:stare:presente", "v:venire:presente"]);
    expect(cards.every((c) => new Date(c.fsrs.due).getTime() === now.getTime() + DAY)).toBe(true);
    expect(cards.some(isNewWord)).toBe(false);
  });
});

describe("«conjuga» en el repaso", () => {
  const view = (store: ReturnType<typeof memoryStore>, at: Date) =>
    render(<AudioProvider pack={{ sentences: [], lexemes: [], readings: [] }} index={new Set()}><ReviewScreen pack={pack} store={store} now={at} /></AudioProvider>);

  it("pide una persona del verbo; bien, la tarjeta avanza", async () => {
    const store = memoryStore();
    const now = new Date("2026-12-20T10:00:00Z");
    await addVerbCards(store, "u04", verbs, now);   // solo «avere»
    const ref = verbRef("avere", "presente");
    const person = verbPerson(ref, 0);
    view(store, new Date(now.getTime() + DAY + 60_000));
    expect(await screen.findByText("Conjuga en presente")).toBeTruthy();
    expect(screen.getByText(`${verbs.persons[person]} · avere`)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("La forma conjugada"), { target: { value: formsOf(verbs.verbs.find((v) => v.inf === "avere")!, "presente", verbs.verbs)[person] } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(await screen.findByText("¡Correcto!")).toBeTruthy();
    fireEvent.click(screen.getByText("Continuar"));
    await waitFor(async () => expect((await store.allCards())[0].fsrs.reps).toBe(1));
  });
  it("mal: muestra la forma correcta y la tabla del verbo", async () => {
    const store = memoryStore();
    const now = new Date("2026-12-20T10:00:00Z");
    await addVerbCards(store, "u08", verbs, now);
    for (const c of await store.allCards()) if (!c.subject.ref.startsWith("v:andare")) await store.putCard({ ...c, fsrs: { ...c.fsrs, due: new Date(now.getTime() + 30 * DAY).toISOString() } });
    view(store, new Date(now.getTime() + DAY + 60_000));
    expect(await screen.findByText("Conjuga en passato prossimo")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("La forma conjugada"), { target: { value: "ho andato" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(await screen.findByText("No es así")).toBeTruthy();
    expect(screen.getByRole("table", { name: "andare: passato prossimo" })).toBeTruthy();
  });
});

describe("tabla de conjugación en la ficha", () => {
  it("una unidad de verbos muestra sus tablas; una de vocabulario, no", () => {
    const views = unitViews(course, [], false);
    render(<UnitScreen view={views.find((v) => v.unit.id === "u16")!} pack={pack} />);
    expect(screen.getByText("Conjugación: presente")).toBeTruthy();
    for (const inf of ["andare", "fare", "stare", "venire"]) expect(screen.getByRole("table", { name: `${inf}: Presente` })).toBeTruthy();
    cleanup();
    render(<UnitScreen view={views.find((v) => v.unit.id === "u37")!} pack={pack} />);
    expect(screen.queryByText(/^Conjugación/)).toBeNull();
  });
});
