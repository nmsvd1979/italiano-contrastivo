import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContentPack, FirstStep, FirstSteps, ListeningLinks } from "../content/load";
import { exportBackup } from "../state/backup";
import { emptyProgress } from "../state/course";
import { FIRST_ID, finishFirstPart, firstRows, firstStepsPending, skipFirstSteps } from "../state/firstSteps";
import { localDate, memoryStore } from "../state/store";
import { FirstStepsHome, FirstStepsScreen, partsOf } from "./FirstSteps";
import { isFocusRoute } from "./kit/TabBar";
import { SettingsScreen } from "./SettingsScreen";
import { VideoRun } from "./VideoRun";

const read = <T,>(f: string): T => JSON.parse(readFileSync(`public/content/${f}`, "utf8")) as T;
const first = read<FirstSteps>("first_steps.json"), links = read<ListeningLinks>("listening_links.json");
const index = new Set((JSON.parse(readFileSync("public/audio/index.json", "utf8")) as { id: string }[]).map((e) => e.id));
const pack = { firstSteps: first, links } as unknown as ContentPack;
const parts = partsOf(pack, first), now = new Date(), today = localDate(now);
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
beforeEach(() => { window.location.hash = "#/"; localStorage.clear(); });

describe("contenido de «Primeros pasos»", () => {
  it("todo lo que se oye tiene su audio generado", () => {
    expect(Object.keys(first.audio).length).toBeGreaterThan(30);
    for (const [text, id] of Object.entries(first.audio)) expect(index.has(id), text).toBe(true);
  });
  it("está declarado como texto de IA sin revisar por un nativo", () => {
    expect(first.note_es).toMatch(/IA/); expect(first.note_es).toMatch(/nativo/);
  });
  it("cada pregunta tiene opciones distintas y una respuesta válida", () => {
    for (const s of first.lessons.flatMap((l) => l.steps)) if (s.t === "pick") { expect(new Set(s.options.map((o) => o[1])).size).toBe(s.options.length); expect(s.options[s.answer]).toBeTruthy(); }
  });
});

describe("cuándo aparece y cómo avanza", () => {
  it("solo a quien no tiene ningún avance; a quien ya empezó no se le cierra nada", () => {
    expect(firstStepsPending([], first)).toBe(true);
    expect(firstStepsPending([{ ...emptyProgress(FIRST_ID), done: { sonidos: now.toISOString() } }], first)).toBe(true);
    expect(firstStepsPending([emptyProgress("u01")], first)).toBe(false);
    expect(firstStepsPending([], null)).toBe(false);
  });
  it("con todas las partes hechas, o al saltarla, se abre el módulo 1", async () => {
    const a = memoryStore();
    for (const p of parts) { expect(firstStepsPending(await a.allUnits(), first)).toBe(true); await finishFirstPart(a, parts, p.id, now); }
    expect(firstStepsPending(await a.allUnits(), first)).toBe(false);
    const b = memoryStore(); await skipFirstSteps(b, now);
    expect(firstStepsPending(await b.allUnits(), first)).toBe(false);
  });
  it("el plan respeta el tiempo elegido y deja lo demás para después, en orden", () => {
    for (const m of [15, 45, 75] as const) {
      const { rows, later } = firstRows(parts, undefined, m, today);
      expect(rows.reduce((t, r) => t + r.minutes, 0)).toBeLessThanOrEqual(m + 2);
      expect([...rows.map((r) => r.id), ...later.map((x) => x.id)]).toEqual(parts.map((p) => p.id));
    }
    expect(firstRows(parts, undefined, 15, today).later.length).toBeGreaterThan(0);
  });
  it("Camino ofrece la primera parte y permite ir directo al módulo 1", async () => {
    const store = memoryStore(), reload = vi.fn();
    render(<FirstStepsHome pack={pack} store={store} first={first} minutes={45} today={today} reload={reload} />);
    expect(screen.getByRole("link", { name: /Empezar: Cómo suena/ }).getAttribute("href")).toBe("#/primeros-pasos/sonidos");
    fireEvent.click(screen.getByRole("button", { name: /ir al módulo 1/ }));
    await waitFor(() => expect(reload).toHaveBeenCalled());
    expect((await store.getUnit(FIRST_ID))?.completed).toBe(true);
  });
  it("las lecciones se ven a pantalla completa y la lista queda en Practicar", () => {
    expect(isFocusRoute("#/primeros-pasos/sonidos")).toBe(true);
    expect(isFocusRoute("#/primeros-pasos")).toBe(false);
  });
});

describe("una lección completa", () => {
  it("lo fallado vuelve al final y la lección solo se cierra con todo acertado", async () => {
    const store = memoryStore(), lesson = first.lessons.find((l) => l.id === "palabras")!;
    render(<FirstStepsScreen pack={pack} store={store} part="palabras" />);
    let failed = false, n = 0;
    const queue: FirstStep[] = [...lesson.steps];
    for (; n < queue.length; n++) {
      const s = queue[n];
      if (s.t === "pick") {
        const pick = failed ? s.answer : (s.answer + 1) % s.options.length;
        if (!failed) { failed = true; queue.push(s); }
        fireEvent.click(screen.getByRole("button", { name: s.options[pick][1] }));
        expect(screen.getByRole("status").textContent).toContain(pick === s.answer ? "Sí" : "Vuelve a salir al final");
      }
      fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    }
    expect(n).toBe(lesson.steps.length + 1);
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    await waitFor(async () => expect((await store.getUnit(FIRST_ID))?.done.palabras).toBeTruthy());
    expect((await store.getDay(today))?.stepsDone).toContain("inicio:palabras");
  });
});

describe("video dentro de la app", () => {
  const v = links.first!;
  it("palabras antes, preguntas con la frase que se oye, y guarda minutos reales", async () => {
    const onDone = vi.fn(async () => undefined);
    render(<VideoRun link={v as never} mode="video" place="Primeros pasos" back="#/" onDone={onDone} />);
    for (const w of v.words!) expect(screen.getByRole("button", { name: new RegExp(`Oír «${w.it}»`) })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Ver el video/ }));
    fireEvent.click(screen.getByRole("button", { name: /Ya lo vi/ }));
    for (const q of v.questions!) {
      fireEvent.click(screen.getByRole("button", { name: q.options[q.answer] }));
      expect(within(screen.getAllByRole("status").at(-1)!).getByText(q.it)).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    }
    expect(screen.getByRole("heading", { name: /3 de 3/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    await waitFor(() => expect(onDone).toHaveBeenCalledWith(1));
  });
  it("sin internet lo dice y ofrece practicar otra cosa", () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    render(<VideoRun link={v as never} mode="video" place="Primeros pasos" back="#/" onDone={async () => undefined} />);
    expect(screen.getByRole("heading", { name: /Sin internet/ })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Practicar algo sin internet/ })).toBeTruthy();
  });
});

describe("empezar de cero", () => {
  it("pide confirmar, borra el avance y lo que quedó a medias, conserva los ajustes, y la copia lo devuelve", async () => {
    const store = memoryStore();
    await store.putUnit({ ...emptyProgress("u01"), completed: true });
    localStorage.setItem("italiano-contrastivo.run.x", "1"); localStorage.setItem("italiano-contrastivo.theme", "dark");
    const copy = await exportBackup(store, now);
    render(<SettingsScreen store={store} memoryOnly={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Empezar de cero…" }));
    expect(await store.allUnits()).toHaveLength(1);   // abrir no borra
    fireEvent.click(screen.getByRole("button", { name: /Borrar sin copia/ }));
    await waitFor(async () => expect(await store.allUnits()).toHaveLength(0));
    expect(localStorage.getItem("italiano-contrastivo.run.x")).toBeNull();
    expect(localStorage.getItem("italiano-contrastivo.theme")).toBe("dark");
    await store.replaceAll({ cards: copy.cards, logs: copy.logs, days: copy.days, units: copy.units!, capsules: copy.capsules!, levels: copy.levels! });
    expect((await store.getUnit("u01"))?.completed).toBe(true);
  });
});
