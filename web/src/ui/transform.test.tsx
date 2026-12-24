import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ContentPack, Course, PackSentence, TransformPair } from "../content/load";
import { emptyProgress } from "../state/course";
import { moduleProgressId } from "../state/modules";
import { memoryStore } from "../state/store";
import { gradeWrite } from "../state/write";
import { buildTransformRound, transformItem, TRANSFORM_SIZE } from "../state/transform";
import { TransformScreen } from "./TransformScreen";

afterEach(cleanup);
const read = <T,>(f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8")) as T;
const pairs = read<TransformPair[]>("transform.json");
const sentences = read<PackSentence[]>("sentences.json");
const course = read<Course>("course.json");
const byId = new Map(sentences.map((s) => [s.id, s]));

describe("pares publicados", () => {
  it("hay al menos 60 consignas; las dos frases existen, difieren y su español también", () => {
    expect(pairs.length).toBeGreaterThanOrEqual(60);
    const units = new Set(course.units.map((u) => u.id));
    for (const p of pairs) {
      const a = byId.get(p.from)!, b = byId.get(p.to)!;
      expect(a && b && units.has(p.unit)).toBeTruthy();
      expect(a.it).not.toBe(b.it);
      expect(a.es.toLowerCase()).not.toBe(b.es.toLowerCase());
    }
  });
});

describe("tanda", () => {
  const all = new Set(course.units.map((u) => u.id));
  it("solo usa unidades abiertas y no repite el mismo par en los dos sentidos", () => {
    const r = buildTransformRound(pairs, sentences, course, all, 7);
    expect(r).toHaveLength(TRANSFORM_SIZE);
    expect(new Set(r.map((t) => [t.pair.from, t.pair.to].sort().join("|"))).size).toBe(r.length);
    expect(buildTransformRound(pairs, sentences, course, all, 7)).toEqual(r);
    const one = pairs[0].unit;
    for (const t of buildTransformRound(pairs, sentences, course, new Set([one]), 3)) expect(t.pair.unit).toBe(one);
    expect(buildTransformRound(pairs, sentences, course, new Set(), 3)).toEqual([]);
  });
  it("corrige como «Escribe en italiano»: puntuación y mayúsculas no cuentan, el acento sí", () => {
    const t = buildTransformRound(pairs, sentences, course, all, 7)[0], item = transformItem(t);
    const grade = (x: string) => gradeWrite(x, item.accepted_it, item.source_es);
    expect(grade(t.to.it.toLowerCase().replace(/[.?!]/g, "")).result).toBe("ok");
    expect(grade(t.from.it).result).not.toBe("ok");
  });
});

describe("pantalla", () => {
  const pack = { course, sentences, transforms: pairs } as unknown as ContentPack;
  it("sin unidades abiertas no ofrece nada y lo explica", async () => {
    render(<TransformScreen pack={{ ...pack, transforms: [] }} store={memoryStore()} seed={1} />);
    expect(await screen.findByText(/Todavía no hay frases para transformar/)).toBeTruthy();
  });
  const opened = async () => {
    const store = memoryStore();
    // Módulos completos de A1: sus unidades quedan abiertas y la tanda tiene frases.
    for (const m of course.modules ?? []) if (m.level === "A1") {
      for (const u of m.units) await store.putUnit({ ...emptyProgress(u), completed: true });
      await store.putUnit({ ...emptyProgress(moduleProgressId(m)), completed: true });
    }
    return store;
  };
  it("sin semilla, la frase no cambia al escribir ni al comprobar, y el fallo enseña la respuesta (docs/loop/ronda-08-disenador.md, G2 e I1)", async () => {
    let clock = 1_000_000;
    vi.spyOn(Date, "now").mockImplementation(() => (clock += 1000));
    const { container } = render(<TransformScreen pack={pack} store={await opened()} />);
    const shown = () => container.querySelector(".ask")!.textContent;
    await waitFor(() => expect(screen.getByText(/para que diga/)).toBeTruthy());
    const before = shown();
    for (const v of ["f", "fr", "frase sbagliata"]) { fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: v } }); expect(shown()).toBe(before); }
    fireEvent.click(screen.getByText("Comprobar"));
    expect(shown()).toBe(before);
    fireEvent.click(await screen.findByText("Ver la respuesta"));
    expect(container.querySelector(".feedback .answer")).toBeTruthy();
    expect(shown()).toBe(before);
    vi.restoreAllMocks();
  });
});
