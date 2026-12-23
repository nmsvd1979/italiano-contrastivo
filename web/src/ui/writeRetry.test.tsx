import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Item } from "../generated/item";
import { setAiOff } from "../state/ai";
import { writeHint, gradeWrite } from "../state/write";
import { fromItems, ItemRunner } from "./ItemRunner";
import { withoutHint } from "./items/ItemView";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); setAiOff(true); localStorage.clear(); });
const write = (n: number): Item => ({ id: `w${n}`, type: "translate_es_it", source_es: "Yo tengo hambre.", accepted_it: ["Ho fame."], requires_server: false, review_status: "validated" }) as unknown as Item;
const type = (text: string) => { fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: text } }); fireEvent.click(screen.getByText("Comprobar")); };

describe("writeHint", () => {
  it("deja lo que ya estaba bien y tapa lo que falla; si nada coincide, da la primera palabra", () => {
    expect(writeHint(gradeWrite("tengo fame", ["Ho fame."]), "tengo fame")).toBe("Pista: «__ fame».");
    expect(writeHint(gradeWrite("mi chiamo", ["Sono andato a casa."]), "mi chiamo")).toBe("Pista: «Sono ______ __ ____».");
  });
  it("si solo falla el acento, lo dice", () => {
    expect(writeHint(gradeWrite("perche", ["Perché."]), "perche")).toMatch(/acento/);
  });
});

describe("Escribir en la práctica: pista y segundo intento", () => {
  it("el primer fallo da una pista y NO muestra la respuesta; la nota cuenta el primer intento", () => {
    const onFinish = vi.fn();
    render(<ItemRunner items={fromItems([write(1)])} requeueWrong onFinish={onFinish} />);
    type("tengo fame");
    expect(screen.getByText(/Todavía no\./)).toBeTruthy();
    expect(screen.getByText(/Pista: «__ fame»/)).toBeTruthy();
    expect(screen.queryByText("Continuar")).toBeNull();                 // aún no hay hoja de corrección
    expect(screen.queryByText("Se dice")).toBeNull();
    // segundo intento correcto
    type("Ho fame");
    expect(screen.getByText("¡Correcto!")).toBeTruthy();
    expect(screen.getByText(/Con la pista salió/)).toBeTruthy();
    fireEvent.click(screen.getByText("Continuar"));
    // como el primer intento falló, vuelve al final (una vez); se contesta bien sin pista
    expect(onFinish).not.toHaveBeenCalled();
    type("Ho fame");
    fireEvent.click(screen.getByText("Continuar"));
    expect(onFinish).toHaveBeenCalledOnce();
    expect(onFinish.mock.calls[0][0]).toMatchObject({ correct: 0, total: 1 });   // el primer intento fue un fallo
  });
  it("«Ver la respuesta» permite rendirse y muestra la corrección", () => {
    render(<ItemRunner items={fromItems([write(1)])} requeueWrong onFinish={() => undefined} />);
    type("tengo fame");
    fireEvent.click(screen.getByText("Ver la respuesta"));
    expect(screen.getByText("Se dice")).toBeTruthy();
    expect(screen.getByText(/volverá al final/)).toBeTruthy();
  });
  it("un segundo fallo muestra la corrección", () => {
    render(<ItemRunner items={fromItems([write(1)])} requeueWrong onFinish={() => undefined} />);
    type("tengo fame");
    type("tengo hambre");
    expect(screen.getByText("Se dice")).toBeTruthy();
  });
  it("al volver al final (segunda pasada) ya no hay pista: se muestra la respuesta", () => {
    render(<ItemRunner items={fromItems([write(1)])} requeueWrong onFinish={() => undefined} />);
    type("tengo fame");
    fireEvent.click(screen.getByText("Ver la respuesta"));
    fireEvent.click(screen.getByText("Continuar"));
    type("tengo fame");
    expect(screen.queryByText(/Pista/)).toBeNull();
    expect(screen.getByText("Se dice")).toBeTruthy();
  });
  it("acertar a la primera no cambia nada", () => {
    render(<ItemRunner items={fromItems([write(1)])} requeueWrong onFinish={() => undefined} />);
    type("Ho fame");
    expect(screen.getByText("¡Correcto!")).toBeTruthy();
    expect(screen.queryByText(/Con la pista/)).toBeNull();
  });
});

describe("En las pruebas no hay pista", () => {
  it("sin práctica (sin requeueWrong) el fallo muestra la corrección de una vez", () => {
    render(<ItemRunner items={fromItems([write(1)])} onFinish={() => undefined} overrideBudget={1} />);
    type("tengo fame");
    expect(screen.queryByText(/Pista/)).toBeNull();
    expect(screen.getByText("Se dice")).toBeTruthy();
  });
});

describe("Escribir en el examen (sin comodín): la IA decide si tu versión es válida", () => {
  const aiSays = (verdict: "correcta" | "incorrecta") => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ verdict, explanation: verdict === "correcta" ? "Es otra forma válida." : "Falta el verbo.", issues: [] }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    setAiOff(false);
    return fetchMock;
  };
  const exam = (onFinish = vi.fn()) => { render(<ItemRunner items={fromItems([write(1)])} overrideBudget={0} onFinish={onFinish} />); return onFinish; };

  it("una traducción distinta pero correcta, que la IA aprueba, cuenta como acierto", async () => {
    const fetchMock = aiSays("correcta");
    const onFinish = exam();
    type("Sono affamato");
    await waitFor(() => expect(screen.getByText("¡Correcto!")).toBeTruthy());
    expect(fetchMock).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByText("Continuar"));
    expect(onFinish.mock.calls[0][0]).toMatchObject({ correct: 1, total: 1 });
  });
  it("si la IA dice que es incorrecta, cuenta como fallo", async () => {
    aiSays("incorrecta");
    const onFinish = exam();
    type("Fame io");
    await waitFor(() => expect(screen.getByText("Se dice")).toBeTruthy());
    fireEvent.click(screen.getByText("Continuar"));
    expect(onFinish.mock.calls[0][0]).toMatchObject({ correct: 0, total: 1 });
  });
  it("si la IA no responde, vale la comparación con la respuesta guardada (fallo) y se dice", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("sin red"); }));
    setAiOff(false);
    const onFinish = exam();
    type("Sono affamato");
    await waitFor(() => expect(screen.getByText("Se dice")).toBeTruthy());
    expect(document.querySelector(".ai-off")?.textContent).toMatch(/IA/);
    fireEvent.click(screen.getByText("Continuar"));
    expect(onFinish.mock.calls[0][0]).toMatchObject({ correct: 0, total: 1 });
  });
  it("si la IA tarda, a los 4 segundos se ve el resultado y se puede seguir; si llega con «correcta», cuenta como acierto", async () => {
    vi.useFakeTimers();
    try {
      let answer!: (r: Response) => void;
      vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>((r) => { answer = r; })));
      setAiOff(false);
      const onFinish = exam();
      type("Sono affamato");
      await act(async () => { await vi.advanceTimersByTimeAsync(3900); });
      expect(screen.queryByText("Continuar")).toBeNull();
      await act(async () => { await vi.advanceTimersByTimeAsync(200); });
      expect(screen.getByText("Se dice")).toBeTruthy();
      expect(screen.getByText(/Puedes seguir sin esperar/)).toBeTruthy();
      await act(async () => { answer(new Response(JSON.stringify({ verdict: "correcta", explanation: "Es otra forma válida.", issues: [] }), { status: 200 })); await vi.advanceTimersByTimeAsync(10); });
      expect(screen.getByText("¡Correcto!")).toBeTruthy();
      fireEvent.click(screen.getByText("Continuar"));
      expect(onFinish.mock.calls[0][0]).toMatchObject({ correct: 1, total: 1 });
    } finally { vi.useRealTimers(); }
  });
  it("«non lo so» no espera a la IA", async () => {
    const fetchMock = aiSays("incorrecta");
    exam();
    type("Non lo so");
    await waitFor(() => expect(screen.getByText("Se dice")).toBeTruthy());
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("una respuesta idéntica a la guardada no gasta consulta a la IA", async () => {
    const fetchMock = aiSays("correcta");
    exam();
    type("Ho fame.");
    await waitFor(() => expect(screen.getByText("¡Correcto!")).toBeTruthy());
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("prueba de una lección: el punto es por lo que la lección enseña", () => {
  const item = { id: "p1", type: "translate_es_it", source_es: "Disculpe, ¿está libre aquí?", accepted_it: ["Scusi, è libero qui?"], target: "Scusi", requires_server: false, review_status: "validated" } as unknown as Item;
  it("con la forma bien cuenta aunque falle otra parte, y muestra la diferencia", () => {
    const onFinish = vi.fn();
    render(<ItemRunner items={fromItems([item])} overrideBudget={1} theme onFinish={onFinish} />);
    type("Scusi, sta libero qui?");
    expect(screen.getByText("Lo de la lección está bien")).toBeTruthy();
    expect(screen.getByText("Scusi, sta libero qui?", { selector: "dd" })).toBeTruthy();
    fireEvent.click(screen.getByText("Continuar"));
    expect(onFinish.mock.calls[0][0]).toMatchObject({ correct: 1, total: 1 });
  });
  it("sin la forma de la lección es un fallo", () => {
    const onFinish = vi.fn();
    render(<ItemRunner items={fromItems([item])} overrideBudget={1} theme onFinish={onFinish} />);
    type("Scusa, è libero qui?");
    fireEvent.click(screen.getByText("Continuar"));
    expect(onFinish.mock.calls[0][0]).toMatchObject({ correct: 0, total: 1 });
  });
});

describe("consignas en las pruebas", () => {
  it("el examen quita la pista «Fíjate en…» y deja el resto de la consigna", () => {
    const item = { id: "c1", type: "choice_l1_distractor", prompt_es: "¿Cuál es la frase correcta en italiano? Fíjate en el posesivo.", options: [] } as unknown as Item;
    expect((withoutHint(item) as { prompt_es: string }).prompt_es).toBe("¿Cuál es la frase correcta en italiano?");
    const sin = { id: "c2", type: "choice_l1_distractor", prompt_es: "Escucha la frase y elige cómo se escribe.", options: [] } as unknown as Item;
    expect(withoutHint(sin)).toBe(sin);
  });
});
