import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack, StressWord } from "../content/load";
import { ACENTO_CODE, ACENTO_SIZE, buildStressRound } from "../state/acento";
import { localDate, memoryStore } from "../state/store";
import { isFocusRoute } from "./kit/TabBar";
import { AcentoScreen } from "./AcentoScreen";

afterEach(cleanup);
const words = JSON.parse(readFileSync("public/content/stress_words.json", "utf8")) as StressWord[];
const index = new Set((JSON.parse(readFileSync("public/audio/index.json", "utf8")) as { id: string; text: string }[]).map((e) => `${e.id}|${e.text}`));

describe("palabras publicadas", () => {
  it("hay al menos 15, cada una con su clip en el índice del audio, y las dos opciones deletrean la palabra con el acento en otra parte", () => {
    expect(words.length).toBeGreaterThanOrEqual(15);
    for (const w of words) {
      expect(index.has(`${w.audio}|${w.it}`)).toBe(true);
      expect(w.right.join("")).toBe(w.it);
      expect(w.wrong.join("")).toBe(w.it);
      expect(w.right[1]).not.toBe("");
      expect(w.right).not.toEqual(w.wrong);
    }
  });
});

describe("tanda", () => {
  it("10 palabras distintas, determinista con la misma semilla", () => {
    const r = buildStressRound(words, 7);
    expect(r).toHaveLength(ACENTO_SIZE);
    expect(new Set(r.map((t) => t.word.it)).size).toBe(ACENTO_SIZE);
    expect(buildStressRound(words, 7)).toEqual(r);
    expect(buildStressRound([], 1)).toEqual([]);
  });
});

describe("pantalla", () => {
  it("es una pantalla concentrada: la barra de pestañas no tapa el botón «Empezar»", () => expect(isFocusRoute("#/acento")).toBe(true));
  it("antes de la primera tanda explica las vocales y la regla del acento", () => {
    render(<AcentoScreen pack={{ stressWords: words } as ContentPack} store={memoryStore()} seed={7} />);
    expect(screen.getByText("Vocales y acento")).toBeTruthy();
    expect(screen.getByText(/la tilde solo se escribe cuando cae en la última/)).toBeTruthy();
    expect(screen.queryByText("¡Bien oído!")).toBeNull();
  });
  const optionButtons = () => screen.getAllByRole("button").filter((b) => b.querySelector("strong") && !b.textContent?.startsWith("🔊"));
  it("elegir la sílaba italiana da respuesta inmediata y anota el intento del tema del acento", async () => {
    const store = memoryStore();
    render(<AcentoScreen pack={{ stressWords: words } as ContentPack} store={store} seed={7} />);
    fireEvent.click(screen.getByText("Empezar"));
    const first = buildStressRound(words, 7)[0];
    const right = optionButtons().find((b) => b.querySelector("strong")!.textContent === first.word.right[1].toUpperCase() && b.textContent!.toLowerCase() === first.word.it.toLowerCase())!;   // la sílaba tónica va en mayúsculas
    fireEvent.click(optionButtons()[first.rightFirst ? 0 : 1]);
    expect(right).toBeTruthy();
    expect(screen.getByText("¡Bien oído!")).toBeTruthy();
    await waitFor(async () => expect((await store.getDay(localDate(new Date())))?.attempts?.[ACENTO_CODE]).toEqual({ ok: 1, n: 1 }));
    fireEvent.click(screen.getByText("Continuar"));
    expect(screen.getByText(`Entrena el acento · 2 de ${ACENTO_SIZE}`)).toBeTruthy();
  });
  it.each([false, true])("al fallar lo dice y muestra la comparación con el español (misma sílaba: %s)", (same) => {
    const seed = Array.from({ length: 50 }, (_, k) => k).find((k) => !!buildStressRound(words, k)[0].word.same === same)!;
    render(<AcentoScreen pack={{ stressWords: words } as ContentPack} store={memoryStore()} seed={seed} />);
    fireEvent.click(screen.getByText("Empezar"));
    const first = buildStressRound(words, seed)[0];
    expect(document.body.textContent).not.toContain("en español:");   // verla antes regalaba la respuesta
    fireEvent.click(optionButtons()[first.rightFirst ? 1 : 0]);
    expect(screen.getByText("El acento va en otra sílaba")).toBeTruthy();
    expect(document.body.textContent).toContain(same ? `En español (${first.word.es}) va en la misma sílaba` : `En español (${first.word.es}) el acento va en «${first.word.wrong[1]}»`);
  });
});
