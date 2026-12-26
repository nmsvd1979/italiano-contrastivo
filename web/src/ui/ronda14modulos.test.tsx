/** Hallazgos del barrido de módulos, hablar y escribir de la ronda 14 (docs/loop/ronda-14.md). */
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContentPack, Reading, Speaking } from "../content/load";
import type { Item } from "../generated/item";
import { diagnose } from "../state/diagnose";
import { equivalents } from "../state/equivalents";
import { judged, scoreMilestone } from "../state/milestone";
import { extraSlips } from "../state/ownNotes";
import { AgendaRun } from "./AgendaRun";
import { DictationItem, judgeDictation } from "./DictationItem";
import { fromItems, ItemRunner } from "./ItemRunner";
import { setAiOff } from "../state/ai";
import { ReadingStep } from "./ReadingStep";
import { RolePlayRun, TaskRun } from "./SpeakingScreen";
import { verdict } from "../state/dictationTest";
import { rolesOf, turnsOf } from "../state/speaking";
import { memoryStore } from "../state/store";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const speaking = read("speaking.json") as Speaking, readings = read("readings.json") as Reading[];
beforeEach(() => { localStorage.clear(); setAiOff(true); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("«un'insegnante»", () => {
  it("suena igual que «un insegnante»: en el dictado valen las dos", () => {
    expect(judgeDictation("Non sono un'insegnante", "Non sono un insegnante.")).toBe("exact");
    expect(judgeDictation("Non sono un insegnante", "Non sono un'insegnante.")).toBe("exact");
    expect(judgeDictation("È un'albero", "È un albero.")).toBe("wrong");
  });
  it("no se enseña que delante de «insegnante» solo va «un»", () => {
    const [why] = diagnose("Non sono un'insegnante.", "Non sono un insegnante.");
    expect(why).toContain("«un'insegnante», una mujer");
  });
});

describe("la prueba final y el examen", () => {
  it("lo que la app no sabe juzgar sale de la nota, si queda juzgada la mitad", () => {
    expect(judged([true, true, false, false], [false, false, true, false])).toMatchObject({ correct: 2, total: 3 });
    expect(judged([true, false, false, false], [false, true, true, true])).toMatchObject({ correct: 1, total: 4 });
    const s = scoreMilestone(["write", "write", "write"], [true, true, false], "A1", [false, false, true]);
    expect(s.write).toMatchObject({ correct: 2, total: 2, asked: 3 });
    expect(s.total).toBe(1);
  });
  const write = (source_es: string, it: string): Item => ({ id: "w1", type: "translate_es_it", level: "A1", source_es, accepted_it: [it], target_error_codes: [] }) as unknown as Item;
  const answer = (es: string, it: string, said: string) => {
    const onFinish = vi.fn();
    render(<ItemRunner items={fromItems([write(es, it)])} overrideBudget={0} onFinish={onFinish} />);
    fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: said } });
    fireEvent.click(screen.getByText("Comprobar"));
    const head = document.querySelector(".feedback .head")!.textContent;
    fireEvent.click(screen.getByText("Continuar"));
    return { head, r: onFinish.mock.calls[0][0] };
  };
  it("«Non lo so» no es otra manera de decir «Però non c'è»", () => {
    const { head, r } = answer("Pero no está.", "Però non c'è.", "Non lo so.");
    expect(head).toContain("No es así");
    expect(r.unsure).toBeUndefined();
  });
  it.each([["¿Qué es un chiste?", "Che cos'è una barzelletta?", "Che cosa è una barzelletta?"], ["Es un viejo piano.", "È un vecchio pianoforte.", "È un vecchio piano."], ["Es alto y guapo.", "È alto e bello.", "È alto e carino."]])("vale: %s → %s", (es, it, said) => {
    expect(answer(es, it, said).r.correct).toBe(1);
  });
  it("«piano» no es «pianoforte» si se habla del piso", () => {
    expect(equivalents("Abito al primo piano.", "Vivo en el primer piso.")).not.toContain("Abito al primo pianoforte.");
  });
});

describe("hablar", () => {
  const rp = speaking.roleplays[1], reading = readings.find((r) => r.id === rp.reading)!;
  it("«Otra vez» repite la frase en el momento y el final cuenta bien", async () => {
    render(<RolePlayRun rp={rp} reading={reading} store={memoryStore()} onExit={() => undefined} />);
    fireEvent.click(document.querySelector<HTMLButtonElement>(".options button")!);
    let repeated = false;
    for (let k = 0; k < 80 && !screen.queryByRole("heading", { name: "Listo" }); k++) {
      const on = screen.queryByRole("button", { name: "Continuar" });
      if (on) { fireEvent.click(on); continue; }
      const see = screen.queryByRole("button", { name: /er cómo se dice$/ }) ?? screen.queryByRole("button", { name: /Grabarme/ });
      if (see && !screen.queryByRole("button", { name: "Otra vez" })) { fireEvent.click(see); await vi.waitFor(() => screen.getByRole("button", { name: /Ver cómo se dice|Otra vez/ })); continue; }
      if (!repeated) {
        const at = screen.getByText(/^Turno/).textContent;
        fireEvent.click(screen.getByRole("button", { name: "Otra vez" }));
        expect(screen.getByText(/^Turno/).textContent).toBe(at);
        repeated = true;
      } else fireEvent.click(screen.getByRole("button", { name: "Bien" }));
    }
    expect(screen.getByText(/repetiste una vez/)).toBeTruthy();
    expect(screen.queryByText(/1 frases/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Hacerlo otra vez" }));
    expect(screen.getByText(/^Turno 1 de/)).toBeTruthy();
  });
  it("al terminar una tarea oral la pantalla pasa a «Autoevaluación», con las preguntas plegadas", async () => {
    render(<TaskRun task={speaking.tasks[0]} store={memoryStore()} onExit={() => undefined} />);
    fireEvent.click(screen.getByRole("button", { name: /Empezar a hablar/ }));
    expect(document.querySelector("details.how summary")!.textContent).toBe("Ver las preguntas");
    fireEvent.click(screen.getByRole("button", { name: "Terminé" }));
    expect((await screen.findByRole("heading", { level: 1 })).textContent).toBe("Autoevaluación");
  });
  it("cada semana nueva de la agenda empieza sin la respuesta a la vista", async () => {
    render(<AgendaRun store={memoryStore()} agenda={speaking.agenda!} onExit={() => undefined} seed={3} />);
    const d = () => document.querySelector<HTMLDetailsElement>("details")!;
    const before = d();
    before.open = true;
    fireEvent.click(screen.getByRole("button", { name: /Grabar mi propuesta/ }));
    await vi.waitFor(() => screen.getByLabelText("¿Qué día propusiste?"));
    fireEvent.click(document.querySelector<HTMLButtonElement>(".options button")!);
    fireEvent.click(screen.getByRole("button", { name: "Otra semana" }));
    expect(d()).not.toBe(before);
    expect(d().open).toBe(false);
  });
});

describe("papeles y prueba de dictado", () => {
  it("un tramo con dos conversaciones da una voz de cada una", () => {
    const rp = speaking.roleplays.find((r) => r.id === "rp_saluti_formale")!;
    expect(rolesOf(turnsOf(rp, readings.find((r) => r.id === rp.reading)!))).toEqual([["Prof. Bianchi", "Francesca"], ["Prof. Rossi", "Stefano"]]);
    for (const x of speaking.roleplays.filter((r) => r.id !== rp.id)) expect(rolesOf(turnsOf(x, readings.find((r) => r.id === x.reading)!)).every((r) => r.length === 1), x.id).toBe(true);
  });
  it("con pocos pares útiles no concluye nada", () => {
    const s = { method: "teclado" as const, frases: { n: 4, exacto: 4, cerca: 0 }, pares: { n: 6, fiel: 2, confundido: 0 } };
    expect(verdict(s)).toContain("Faltan datos");
    expect(verdict({ ...s, pares: { n: 6, fiel: 1, confundido: 4 } })).toContain("NO distingue");
  });
  it("el dictado dice en qué palabra falla la tilde", () => {
    render(<DictationItem sentence={{ id: "x", it: "Questa è una storia vera.", es: "Esta es una historia real." } as never} onAnswer={() => undefined} />);
    fireEvent.change(screen.getByLabelText("Lo que escuchaste"), { target: { value: "questa e una storia vera" } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText(/ojo con la tilde: «è», no «e»/)).toBeTruthy();
  });
});

describe("escuchas y lecturas", () => {
  it("al terminar se sabe cuánto acertaste y qué no", () => {
    const done = vi.fn(), r = readings.find((x) => x.listen && x.questions.length > 1)!;
    render(<ReadingStep reading={r} listenOnly onFinish={done} />);
    fireEvent.click(screen.getByText(/Ya lo escuché: preguntas/));
    r.questions.forEach((q, i) => { fireEvent.click(screen.getByRole("button", { name: q.options[i === 0 ? (q.answer + 1) % q.options.length : q.answer] })); fireEvent.click(screen.getByText("Continuar")); });
    const [ok, total, missed] = done.mock.calls[0];
    expect([ok, total]).toEqual([r.questions.length - 1, r.questions.length]);
    expect(missed).toHaveLength(1);
    expect(missed[0]).toMatchObject({ ask: r.questions[0].prompt_es, answer: r.questions[0].options[r.questions[0].answer] });
  });
});

describe("el revisor de «Escribir»", () => {
  const see = (t: string) => extraSlips(t, read("verbs.json") as ContentPack["verbs"]).map((s) => `${s.found} → ${s.good}`);
  it.each([["Sul mio scrivania c'è un libro.", "Sul mio → Sulla mia"], ["Il parco è davanti di il bar.", "davanti di il → davanti al"], ["La film è bella.", "La film → Il film"], ["Ho molto fame.", "molto → molta"], ["Ho due libros.", "libros → libri"], ["Vado alla bar.", "alla bar → al bar"]])("%s", (t, want) => {
    expect(see(t)).toContain(want);
  });
  it.each(["Ho molta fame.", "Fa molto caldo.", "Il film è molto bello.", "La mia scrivania è grande.", "Sulla mia scrivania c'è un libro.", "Ho molto lavoro."])("no toca: %s", (t) => { expect(see(t)).toEqual([]); });
});
