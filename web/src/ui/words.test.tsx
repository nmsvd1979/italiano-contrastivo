import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Course } from "../content/load";
import { isOptional, stepsFor, unitViews } from "../state/course";
import { stepSeconds } from "../state/steps";
import type { ContentPack } from "../content/load";
import { AboutScreen } from "./AboutScreen";
import { WordList, WordsStep } from "./WordsStep";
import { groupSteps, lessonGroups, recognitionStep, savedGroup } from "../state/wordLesson";
import { AudioProvider } from "../audio/AudioContext";

import { readItems } from "../test/realPack";
afterEach(cleanup);
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const course: Course = read("course.json");
const pack = { capsules: read("capsules.json"), itemsByCode: readItems(), lexemes: read("lexemes.json"), sentences: read("sentences.json"), manifest: read("manifest.json"), course } as ContentPack;
const vocab = course.units.find((u) => u.words?.length)!;

describe("paso «Palabras»", () => {
  it("solo las unidades de vocabulario lo tienen, y va primero: las palabras se presentan antes de usarlas", () => {
    expect(stepsFor(vocab).slice(0, 2)).toEqual(["palabras", "descubre"]);
    const grammar = course.units.find((u) => !u.words?.length)!;
    expect(stepsFor(grammar)).not.toContain("palabras");
  });
  it("la lista completa muestra cada palabra con su significado, y se pueden tapar para comprobar de memoria", () => {
    render(<WordList words={vocab.words!} />);
    const w = vocab.words![0];
    expect(screen.getByText(w.form)).toBeTruthy();
    expect(screen.getAllByText(new RegExp(w.gloss.replace(/[()]/g, "\\$&"))).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByLabelText("Tapar los significados"));
    expect(screen.getAllByText("Ver significado").length).toBe(vocab.words!.length);
    fireEvent.click(screen.getAllByText("Ver significado")[0]);
    expect(screen.getAllByText("Ver significado").length).toBe(vocab.words!.length - 1);
  });
  it("el sustantivo se muestra con su artículo italiano y avisa del género distinto y de los falsos amigos", () => {
    const food = course.units.find((u) => u.words?.some((w) => w.form === "latte"))!;
    expect(food.words!.find((w) => w.form === "latte")).toMatchObject({ art: "il", gdiv: true });
    expect(food.words!.find((w) => w.form === "acqua")!.art).toBe("l'");
    const adjectives = course.units.find((u) => u.words?.some((w) => w.form === "alto"))!;
    expect(adjectives.words!.every((w) => !w.art)).toBe(true); // adjetivos: sin artículo
    const body = course.units.find((u) => u.words?.some((w) => w.form === "burro"))!;
    render(<WordList words={body.words!} />);
    expect(screen.getByText("il burro")).toBeTruthy();
    expect(screen.getAllByText(/Falso amigo: Parece 'burro' \(animal\) pero significa mantequilla/).length).toBe(1);
  });
  it("el paso tiene duración estimada por palabra", () => {
    expect(stepSeconds(vocab, "palabras", pack)).toBe(vocab.words!.length * 15);
  });
});

describe("«Palabras» como lección por grupos", () => {
  const food = course.units.find((u) => u.words?.some((w) => w.form === "latte"))!;
  const inAudio = (ui: React.ReactElement) => render(<AudioProvider pack={{ sentences: [], lexemes: [], readings: [] }} index={new Set()}>{ui}</AudioProvider>);
  it("reparte las palabras en grupos de hasta 5 sin dejar una suelta", () => {
    for (const u of course.units.filter((x) => x.words?.length)) {
      const g = lessonGroups(u.words!);
      expect(g.flat()).toEqual(u.words);
      expect(g.every((x) => x.length <= 5)).toBe(true);
      if (u.words!.length >= 4) expect(g.every((x) => x.length >= 2)).toBe(true);
    }
  });
  it("cada grupo se presenta, se empareja y se pregunta: significado y de oído, con la respuesta entre tres opciones", () => {
    const steps = groupSteps(lessonGroups(food.words!)[0], food.words!);
    expect(steps.slice(0, 5).every((s) => s.kind === "card")).toBe(true);
    expect(steps[5].kind).toBe("match");
    const quiz = steps.slice(6);
    expect(quiz.map((s) => s.kind).sort()).toEqual(["listen", "listen", "meaning", "meaning", "meaning"]);
    const asked = quiz.map((s) => (s as { word: { form: string } }).word.form), shown = steps.slice(0, 5).map((s) => (s as { word: { form: string } }).word.form);
    expect([...asked].sort()).toEqual([...shown].sort()); expect(asked).not.toEqual(shown);   // todas, en otro orden
    for (const s of quiz) if (s.kind === "meaning" || s.kind === "listen") { expect(s.options).toHaveLength(3); expect(new Set(s.options).size).toBe(3); expect(s.options).toContain(s.kind === "listen" ? s.word.form : s.word.gloss.replace(/\s*\(.*\)$/, "")); }
  });
  it("la tarjeta trae imagen, significado y la frase de ejemplo; al terminar un grupo se guarda el avance", () => {
    localStorage.clear();
    const first = food.words![0];
    const cards = { [first.form]: { e: "🍞", ex: "sx" } };
    const sentences = [{ id: "sx", it: "Frase di esempio.", es: "Frase de ejemplo.", cefr_estimate: "A1" }];
    inAudio(<WordsStep unit={food} cards={cards} sentences={sentences} onFinish={() => undefined} />);
    expect(screen.getByText("🍞")).toBeTruthy();
    expect(screen.getByText(/Frase di esempio\./)).toBeTruthy();
    expect(screen.getByText("Frase de ejemplo.")).toBeTruthy();
    for (let i = 0; i < 5; i++) fireEvent.click(screen.getByText("Siguiente"));
    expect(screen.getByText("Empareja cada palabra con su significado")).toBeTruthy();
    expect(savedGroup(food.id)).toBe(0);
  });
  it("si ninguna oración de la app trae la palabra, la frase va en la tarjeta, y «Cómo se revisó» dice cuáles son de Tatoeba y cuáles de la IA", () => {
    localStorage.clear();
    const cards = { [food.words![0].form]: { it: "Mangio questo.", es: "Como esto." } };
    inAudio(<WordsStep unit={food} cards={cards} sentences={[]} onFinish={() => undefined} />);
    expect(screen.getByText(/Mangio questo\./)).toBeTruthy(); expect(screen.getByText("Como esto.")).toBeTruthy();
    cleanup();
    const { container } = render(<AboutScreen manifest={pack.manifest} sentences={[]} words={{ ...cards, uva: { it: "Mangio l'uva.", es: "Como uvas.", id: 7, by: "ana, beto" }, otra: { ex: "s_1" } }} />);
    expect(container.textContent).toContain("Las 2 frases de ejemplo"); expect(container.textContent).toContain("1 son de Tatoeba. Las otras 1 las escribió la IA"); expect(container.textContent).toContain("ana, beto");
  });
  it("con todos los grupos hechos muestra la lista y deja terminar", () => {
    localStorage.setItem(`italiano-contrastivo.words.${food.id}`, "99");
    const onFinish = vi.fn();
    inAudio(<WordsStep unit={food} onFinish={onFinish} />);
    fireEvent.click(screen.getByText("Terminar"));
    expect(onFinish).toHaveBeenCalled();
    localStorage.clear();
  });
});

describe("repaso de palabras: reconocer antes de escribir", () => {
  it("la primera vez pregunta el significado, la segunda de oído y desde la tercera se escribe", () => {
    const a = recognitionStep("latte", 0, course.units)!, b = recognitionStep("latte", 1, course.units)!;
    expect(a.kind).toBe("meaning"); expect(a.options).toContain("la leche"); expect(new Set(a.options).size).toBe(3);
    expect(b.kind).toBe("listen"); expect(b.options).toContain("latte");
    expect(recognitionStep("latte", 2, course.units)).toBeNull();
    expect(recognitionStep("palabra-que-no-existe", 0, course.units)).toBeNull();
  });
});

describe("unidades opcionales (vocabulario ampliado)", () => {
  it("tienen su propia cadena: no bloquean ni se bloquean por el camino principal", () => {
    // Desde 2026-11-24 las unidades de vocabulario ampliado están dentro de los módulos de A1; la cadena opcional se prueba marcando una como «A1+».
    const marked = { ...course, units: course.units.map((u) => (u.id === "u34" || u.id === "u43" ? { ...u, level: "A1+" } : u)) };
    const views = unitViews(marked, [], false);
    const core = views.filter((v) => !isOptional(v.unit));
    const opt = views.filter((v) => isOptional(v.unit));
    expect(opt.length).toBeGreaterThan(0);
    expect(core.filter((v) => v.state === "current").length).toBe(1);
    expect(opt.filter((v) => v.state === "current").length).toBe(1);
    expect(core.every((v) => v.unit.level !== "A1+")).toBe(true);
  });
});

describe("fichas de enseñanza", () => {
  it("toda unidad activa tiene su ficha, con al menos dos párrafos o 40 palabras", () => {
    for (const u of course.units) {
      expect(u.ficha_es, `${u.id} sin ficha`).toBeTruthy();
      expect(u.ficha_es!.split(/\s+/).length, `${u.id} ficha muy corta`).toBeGreaterThanOrEqual(40);
    }
  });
  it("las fichas no usan voseo ni «vosotros»", () => {
    for (const u of course.units) expect(u.ficha_es, u.id).not.toMatch(/\b(vos|tenés|sabés|vosotros|vuestro|vuestra|tenéis|sois)\b/i);
  });
});

describe("palabras en el repaso espaciado", () => {
  it("al terminar «Palabras» cada palabra pasa a ser una tarjeta, sin duplicarse al repetir", async () => {
    const { memoryStore } = await import("../state/store");
    const { addWordCards, wordLexeme } = await import("../state/words");
    const store = memoryStore();
    const n = await addWordCards(store, vocab, new Date("2026-11-20T10:00:00Z"));
    expect(n).toBe(vocab.words!.length);
    expect(await addWordCards(store, vocab, new Date("2026-11-20T11:00:00Z"))).toBe(0);
    const cards = await store.allCards();
    expect(cards.length).toBe(vocab.words!.length);
    expect(cards[0].subject.kind).toBe("lexeme");
    const lx = wordLexeme(pack, cards[0].subject.ref)!;
    expect(lx.form).toBe(vocab.words![0].form);
    expect(lx.lexical_type).toBe("neutral");
    expect(wordLexeme(pack, "w:noexiste")).toBeUndefined();
  });
  it("las tarjetas de palabras entran a la cola de repaso", async () => {
    const { memoryStore } = await import("../state/store");
    const { addWordCards } = await import("../state/words");
    const { reviewQueue } = await import("../state/session");
    const store = memoryStore();
    const now = new Date("2026-11-20T10:00:00Z");
    await addWordCards(store, vocab, now);
    const DAY = 86_400_000;
    // Ese mismo día no vuelven (primera vuelta al día siguiente); al día siguiente sí.
    expect(reviewQueue({ pack, cards: await store.allCards(), now: new Date(now.getTime() + 60_000) }).length).toBe(0);
    const q = reviewQueue({ pack, cards: await store.allCards(), now: new Date(now.getTime() + DAY + 60_000) });
    expect(q.length).toBeGreaterThan(0);
    expect(q.every((e) => "card" in e)).toBe(true);
  });
});

describe("tamices: parentesco con el español", () => {
  const allWords = course.units.flatMap((u) => u.words ?? []);
  it("todas las palabras traen su tamiz y las regulares su regla", () => {
    for (const w of allWords) expect(["transparente", "regular", "opaca"], w.form).toContain(w.sieve);
    expect(allWords.filter((w) => w.sieve === "regular").every((w) => !!w.rule)).toBe(true);
    expect(allWords.some((w) => w.sieve === "transparente") && allWords.some((w) => w.sieve === "opaca")).toBe(true);
  });
  it("el paso Palabras dice qué tan reconocible es cada palabra", () => {
    const unit = course.units.find((u) => u.words?.some((w) => w.form === "notte"))!;
    render(<WordList words={unit.words!} />);
    expect(screen.getAllByText(/casi como en español: ch → tt \(noche → notte\)/).length).toBeGreaterThan(0);
  });
  it("calibra el repaso: parecidas = cognado (intervalos largos), opacas = neutral, falsos amigos = falso amigo", async () => {
    const { lexicalTypeOf } = await import("../state/words");
    expect(lexicalTypeOf({ sieve: "transparente" })).toBe("cognate");
    expect(lexicalTypeOf({ sieve: "regular" })).toBe("neutral");
    expect(lexicalTypeOf({ sieve: "transparente", gdiv: true })).toBe("neutral");
    expect(lexicalTypeOf({ sieve: "opaca" })).toBe("neutral");
    expect(lexicalTypeOf({ sieve: "opaca", ff: true })).toBe("false_friend");
    expect(lexicalTypeOf({})).toBe("neutral");
  });
  it("al terminar «Palabras» las tarjetas nacen con el tipo léxico de cada palabra", async () => {
    const { memoryStore } = await import("../state/store");
    const { addWordCards } = await import("../state/words");
    const store = memoryStore();
    const unit = course.units.find((u) => u.words?.some((w) => w.form === "latte") && u.words?.some((w) => w.form === "burro"))!;
    await addWordCards(store, unit, new Date());
    const types = new Map((await store.allCards()).map((c) => [c.id, c.lexical_type]));
    expect(types.get("lexeme:w:burro")).toBe("false_friend");
    expect(types.get("lexeme:w:latte")).toBe("neutral" /* parecida a «leche», pero de otro género: sin ventaja de cognado */);
    const cognate = unit.words!.find((w) => w.sieve === "transparente" && !w.gdiv && !w.ff);
    if (cognate) expect(types.get(`lexeme:w:${cognate.form}`)).toBe("cognate");
  });
});

describe("pantalla de repaso con una palabra", () => {
  it("una palabra recién aprendida se reconoce primero (qué significa); ya acertada dos veces, se escribe con su artículo", async () => {
    const { memoryStore } = await import("../state/store");
    const { addWordCards, withArticle } = await import("../state/words");
    const { ReviewScreen } = await import("./ReviewScreen");
    const { AudioProvider } = await import("../audio/AudioContext");
    const store = memoryStore();
    const now = new Date("2026-11-20T10:00:00Z");
    await addWordCards(store, vocab, now);
    const w = vocab.words![0];
    const view = () => render(<AudioProvider pack={{ sentences: [], lexemes: [], readings: [] }} index={new Set()}><ReviewScreen pack={pack} store={store} now={new Date(now.getTime() + 86_400_000 + 60_000)} /></AudioProvider>);
    view();
    expect(await screen.findByText("¿Qué significa?")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: w.gloss.replace(/\s*\((?:no |eso ).*\)$/, "") }));
    expect(await screen.findByText("¡Correcto!")).toBeTruthy();
    fireEvent.click(screen.getByText("Continuar"));
    await waitFor(async () => expect((await store.allCards()).some((c) => c.fsrs.reps === 1)).toBe(true));
    cleanup();
    // Fallada dos veces, se sigue reconociendo: con un fallo no se pasa a algo más difícil.
    const store1 = memoryStore();
    await addWordCards(store1, vocab, now);
    for (const c of await store1.allCards()) { await store1.putCard({ ...c, fsrs: { ...c.fsrs, reps: 2 } }); for (let k = 0; k < 2; k++) await store1.addReviewLog({ card_id: c.id, rating: 1, reviewed_at: now.toISOString(), origin: "review" }); }
    render(<AudioProvider pack={{ sentences: [], lexemes: [], readings: [] }} index={new Set()}><ReviewScreen pack={pack} store={store1} now={new Date(now.getTime() + 86_400_000 + 60_000)} /></AudioProvider>);
    expect(await screen.findByText("¿Qué significa?")).toBeTruthy();
    cleanup();
    // Con dos aciertos, la misma palabra se pide escribiendo desde la glosa, sin mostrar la palabra italiana.
    const store2 = memoryStore();
    await addWordCards(store2, vocab, now);
    for (const c of await store2.allCards()) { await store2.putCard({ ...c, fsrs: { ...c.fsrs, reps: 2 } }); for (let k = 0; k < 2; k++) await store2.addReviewLog({ card_id: c.id, rating: 2, reviewed_at: now.toISOString(), origin: "review" }); }
    render(<AudioProvider pack={{ sentences: [], lexemes: [], readings: [] }} index={new Set()}><ReviewScreen pack={pack} store={store2} now={new Date(now.getTime() + 86_400_000 + 60_000)} /></AudioProvider>);
    expect(await screen.findByText(w.gloss)).toBeTruthy();
    expect(screen.queryByText(w.form)).toBeNull();
    fireEvent.change(screen.getByLabelText("Tu respuesta"), { target: { value: withArticle(w.form, w.art) } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(await screen.findByText("¡Correcto!")).toBeTruthy();
  });
});

describe("práctica con ejercicios de la lectura", () => {
  const readingItems = read("reading_items.json");
  const packR = { ...pack, readingItems } as ContentPack;
  it("hay ejercicios derivados para todas las lecturas", () => {
    const units = (read("course.json") as { units: { id: string; readings?: string[] }[] }).units;
    for (const u of units) for (const id of u.readings ?? []) expect((readingItems[`${u.id}:${id}`] ?? []).length, `${u.id}:${id}`).toBeGreaterThan(0);
  });
  it("la unidad con lectura suma minutos en la segunda práctica frente a no tener esos ejercicios", async () => {
    const { stepSeconds } = await import("../state/steps");
    const unit = course.units.find((u) => u.readings?.length && (u.id === "u58" || u.id === "u40"))!;
    expect(stepSeconds(unit, "practica2", packR)).toBeGreaterThanOrEqual(stepSeconds(unit, "practica2", pack));
  });
});

describe("examen de hito con las unidades de A1", () => {
  it("tiene 40 preguntas (14 de léxico y 26 de gramática), sin repetir y repartidas por toda la ruta", async () => {
    const { milestoneItems, partOf } = await import("../state/milestone");
    const m = milestoneItems(pack, "A1");
    expect(m.items.length).toBe(40);
    expect(m.parts.filter((p) => p === "lex").length).toBe(14);
    expect(new Set(m.items.map((i) => i.id)).size).toBe(40);
    const a1 = course.units.filter((u) => u.level === "A1");
    const idx = (code: string) => a1.findIndex((u) => u.codes[0] === code);
    const used = m.items.map((i) => idx((i as { target_error_codes?: string[] }).target_error_codes?.[0] ?? "")).filter((k) => k >= 0);
    const lexUsed = used.filter((k) => partOf(a1[k]) === "lex");
    expect(Math.max(...lexUsed) - Math.min(...lexUsed)).toBeGreaterThan(a1.length * 0.5); // no solo las primeras unidades de vocabulario
    expect(a1.some((u) => u.level === "A1+")).toBe(false);
  });
});
