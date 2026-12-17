import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack, Course, PackSentence, TransformPair } from "../content/load";
import { emptyProgress } from "../state/course";
import { moduleProgressId } from "../state/modules";
import { memoryStore } from "../state/store";
import { buildTransformRound, gradeTransform, TRANSFORM_SIZE } from "../state/transform";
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
    const t = buildTransformRound(pairs, sentences, course, all, 7)[0];
    expect(gradeTransform(t.to.it.toLowerCase().replace(/[.?!]/g, ""), t).result).toBe("ok");
    expect(gradeTransform(t.from.it, t).result).not.toBe("ok");
  });
});

describe("pantalla", () => {
  const pack = { course, sentences, transforms: pairs } as unknown as ContentPack;
  it("sin unidades abiertas no ofrece nada y lo explica", async () => {
    render(<TransformScreen pack={{ ...pack, transforms: [] }} store={memoryStore()} seed={1} />);
    expect(await screen.findByText(/Todavía no hay frases para transformar/)).toBeTruthy();
  });
  it("muestra la frase y la consigna en español; si no coincide, deja marcarla como bien o seguir", async () => {
    const store = memoryStore();
    // Módulos completos de A1: sus unidades quedan abiertas y la tanda tiene frases.
    for (const m of course.modules ?? []) if (m.level === "A1") {
      for (const u of m.units) await store.putUnit({ ...emptyProgress(u), completed: true });
      await store.putUnit({ ...emptyProgress(moduleProgressId(m)), completed: true });
    }
    render(<TransformScreen pack={pack} store={store} seed={5} />);
    await waitFor(() => expect(screen.getByText(/para que diga/)).toBeTruthy());
    fireEvent.change(screen.getByLabelText("Tu frase en italiano"), { target: { value: "frase sbagliata" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText("La frase guardada es otra")).toBeTruthy();
    expect(screen.getByText("La tenía bien")).toBeTruthy();
    fireEvent.click(screen.getByText("Continuar"));
    expect(screen.getByText(/Transformar · 2 de/)).toBeTruthy();
  });
});
