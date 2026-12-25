import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { freeReadings, readingWordCount, readSummary } from "../state/leerMas";
import { memoryStore } from "../state/store";
import { FreeReadingScreen, LeerMasScreen } from "./LeerMasScreen";
import { PracticeScreen } from "./PracticeScreen";
import { AboutScreen } from "./AboutScreen";
import { isFocusRoute } from "./kit/TabBar";

afterEach(cleanup);
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { readings: read("readings.json"), readingWords: read("reading_words.json") } as unknown as ContentPack;
const list = freeReadings(pack);

describe("«Leer más»", () => {
  it("lista las lecturas fáciles con sus palabras y dice que las escribió la IA", async () => {
    render(<LeerMasScreen pack={pack} store={memoryStore()} />);
    expect(await screen.findByText("Leer más")).toBeTruthy();
    expect(screen.getByText(/0 lecturas terminadas · 0 palabras leídas/)).toBeTruthy();
    for (const r of list) expect(screen.getByRole("heading", { name: r.title })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Empezar por/ }).getAttribute("href")).toMatch(/^#\/leer\//);   // la primera sin leer, a un toque
    expect(screen.getAllByText(/IA\*/)).toHaveLength(list.filter((r) => r.authored).length);
    expect(screen.getAllByText(/Escritas por la IA para esta app: sin revisión de un nativo/)).toHaveLength(1);   // un solo aviso por pantalla
    expect(screen.getAllByText(/Del libro «Welcome to Italian 102!»/).length).toBeGreaterThanOrEqual(3);   // las de libros abiertos dicen de dónde salen
    expect(screen.getByText(new RegExp(`${readingWordCount(list[0])} palabras`))).toBeTruthy();
  });

  it("leer una lectura entera y contestar sus preguntas suma sus palabras y la marca como leída", async () => {
    const store = memoryStore();
    const r = list[0];
    render(<FreeReadingScreen pack={pack} store={store} id={r.id} />);
    fireEvent.click(await screen.findByText("Ya lo leí: preguntas"));
    for (const q of r.questions) {
      fireEvent.click(await screen.findByText(q.options[q.answer]));
      fireEvent.click(await screen.findByText("Continuar"));
    }
    expect(await screen.findByText(`Sumaste ${readingWordCount(r).toLocaleString("es")} palabras leídas.`)).toBeTruthy();
    await waitFor(async () => expect(readSummary(await store.allDays()).ids.has(r.id)).toBe(true));
    cleanup();
    render(<LeerMasScreen pack={pack} store={store} />);
    expect(await screen.findByText(/1 lectura terminada/)).toBeTruthy();
    expect(screen.getAllByText("Volver a leer")).toHaveLength(1);
  });

  it("la lista va por nivel (primero A1, luego A2) y, dentro de cada nivel, de la más corta a la más larga", async () => {
    render(<LeerMasScreen pack={pack} store={memoryStore()} />);
    await screen.findByText("Leer más");
    const rows = screen.getAllByText(/ palabras · /).map((e) => { const m = /^(A\d) · (\d+) palabras/.exec(e.textContent ?? "")!; return { level: m[1], words: Number(m[2]) }; });
    expect(rows.length).toBe(list.length);
    expect(rows).toEqual([...rows].sort((a, b) => a.level.localeCompare(b.level) || a.words - b.words));
    expect(rows.map((r) => r.level).join("")).toMatch(/^(A1)+(A2)+$/);   // un texto A2 no se mezcla entre los de A1
  });

  it("«Acerca de» las declara entre los textos escritos por la IA (tarea 5 del plan)", () => {
    render(<AboutScreen manifest={{ reviewers: {} } as never} sentences={[]} readings={pack.readings} />);
    for (const r of list.filter((x) => x.authored)) expect(screen.getByText(`«${r.title}»`)).toBeTruthy();
    expect(screen.getByText(/no los revisó un hablante nativo/)).toBeTruthy();
  });

  it("una lectura que no existe lo dice y vuelve a la lista", () => {
    render(<FreeReadingScreen pack={pack} store={memoryStore()} id="lf_no_existe" />);
    expect(screen.getByText("No encuentro esa lectura.")).toBeTruthy();
  });

  it("Practicar lo ofrece, y leer es una pantalla concentrada (la lista no)", () => {
    render(<PracticeScreen review={{ due: 0, newAvailable: 0, filler: 0, seconds: 0 } as never} weak={[]} />);
    expect(document.querySelector('a[href="#/leer"]')).toBeTruthy();
    expect(isFocusRoute("#/leer/lf_a1_casa")).toBe(true);
    expect(isFocusRoute("#/leer")).toBe(false);
  });
});
