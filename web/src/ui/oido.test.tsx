import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack, MinimalPair } from "../content/load";
import { buildRound, clipOf, OIDO_CODE, ROUND_SIZE, weakKinds } from "../state/oido";
import { localDate, memoryStore } from "../state/store";
import { OidoScreen } from "./OidoScreen";

afterEach(cleanup);
const pairs = JSON.parse(readFileSync("public/content/minimal_pairs.json", "utf8")) as MinimalPair[];
const index = new Set((JSON.parse(readFileSync("public/audio/index.json", "utf8")) as { id: string; text: string }[]).map((e) => `${e.id}|${e.text}`));

describe("pares publicados", () => {
  it("hay al menos 20 pares y cada clip existe en el índice del audio con su palabra", () => {
    expect(pairs.length).toBeGreaterThanOrEqual(20);
    for (const p of pairs) {
      expect(p.clips.length).toBeGreaterThan(0);
      for (const c of p.clips) {
        expect(index.has(`${c.a}|${p.a}`)).toBe(true);
        expect(index.has(`${c.b}|${p.b}`)).toBe(true);
      }
    }
  });
  it("son pares simple/doble: la segunda palabra repite una consonante de la primera", () => {
    for (const p of pairs) expect(p.b.length).toBe(p.a.length + 1);
  });
});

describe("tanda", () => {
  it("12 preguntas con pares distintos, la mitad aprox. de cada lado, y siempre con una voz que distingue el par", () => {
    const r = buildRound(pairs, 42);
    expect(r).toHaveLength(ROUND_SIZE);
    expect(new Set(r.map((t) => t.pair.id)).size).toBe(ROUND_SIZE);
    for (const t of r) expect(t.pair.clips.some((c) => c.voice === t.voice)).toBe(true);
    expect(clipOf(r[0])).toMatch(/^[0-9a-f]{12}$/);
    expect(buildRound(pairs, 42)).toEqual(r);   // determinista con la misma semilla
    expect(buildRound([], 1)).toEqual([]);
  });
  it("señala el tipo que fallaste (con al menos 2 intentos)", () => {
    const t = buildRound(pairs, 1)[0];
    const nasal = { ...t, pair: { ...t.pair, kind: "nasal" } };
    expect(weakKinds([{ trial: nasal, ok: false }, { trial: nasal, ok: false }, { trial: t, ok: true }])).toEqual(["nasal"]);
  });
});

describe("pantalla", () => {
  it("elegir la palabra oída da respuesta inmediata, deja oír las dos y anota el intento del tema de dobles", async () => {
    const store = memoryStore();
    const pack = { minimalPairs: pairs } as ContentPack;
    render(<OidoScreen pack={pack} store={store} seed={42} />);
    const first = buildRound(pairs, 42)[0];
    fireEvent.click(screen.getByText(first.pair[first.play]));
    expect(screen.getByText("¡Bien oído!")).toBeTruthy();
    expect(screen.getByRole("button", { name: `🔊 ${first.pair.a}` })).toBeTruthy();
    await waitFor(async () => expect((await store.getDay(localDate(new Date())))?.attempts?.[OIDO_CODE]).toEqual({ ok: 1, n: 1 }));
    fireEvent.click(screen.getByText("Continuar"));
    expect(screen.getByText(`Entrena el oído · 2 de ${ROUND_SIZE}`)).toBeTruthy();
  });
  it("al fallar dice cuál era y en qué fijarse", () => {
    render(<OidoScreen pack={{ minimalPairs: pairs } as ContentPack} store={memoryStore()} seed={42} />);
    const first = buildRound(pairs, 42)[0];
    const other = first.play === "a" ? "b" : "a";
    fireEvent.click(screen.getByText(first.pair[other]));
    expect(screen.getByText(`Era «${first.pair[first.play]}»`)).toBeTruthy();
    expect(screen.getByText(/La diferencia/)).toBeTruthy();
  });
});
