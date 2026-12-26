import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AiError, checkAnswer, DEFAULT_AI_URL, loadAi, markFragments, saveAi, savedAi, setAiOff } from "../state/ai";
import { rememberAiAccepted } from "../state/aiAccepted";
import { memoryStore } from "../state/store";
import { Write } from "./items/Write";
import { RunProvider } from "./kit/RunContext";
import { OwnText } from "./WriteScreen";
import { AiSettings } from "./AiSettings";
import { checkCached } from "./AiExplain";
import { AiCorrection } from "./CorrectionPanel";
import type { WriteItem } from "../state/write";

const CFG = { url: "https://corrector.example.workers.dev", token: "clave-larga-123" };
const reply = (body: unknown, status = 200) => vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("configuración de la IA", () => {
  it("se guarda solo en este dispositivo, sin la barra final, y se puede quitar", () => {
    expect(loadAi()).toBeNull();
    saveAi({ url: "https://x.workers.dev/", token: " k1234567 " });
    expect(loadAi()).toEqual({ url: "https://x.workers.dev", token: "k1234567" });
    saveAi(null);
    expect(savedAi()).toBeNull();
  });
  it("sin configurar nada usa el intermediario por defecto y no manda clave", async () => {
    setAiOff(false);
    expect(loadAi()).toEqual({ url: DEFAULT_AI_URL, token: "" });
    const f = vi.fn(async () => new Response(JSON.stringify({ verdict: "correcta", explanation: "ok" }), { status: 200 }));
    vi.stubGlobal("fetch", f);
    await checkAnswer("Hola.", ["Ciao."], "Ciao.");
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`${DEFAULT_AI_URL}/check`);
    expect(init.headers).not.toHaveProperty("X-App-Token");
  });
  it("apagada en Ajustes no llama a nadie", async () => {
    const f = vi.fn(); vi.stubGlobal("fetch", f);
    await expect(checkAnswer("Hola.", ["Ciao."], "Ciao.")).rejects.toBeInstanceOf(AiError);
    expect(f).not.toHaveBeenCalled();
  });
  it("manda la clave en la cabecera y explica una clave equivocada", async () => {
    saveAi(CFG);
    const f = reply({ error: "clave incorrecta" }, 401); vi.stubGlobal("fetch", f);
    await expect(checkAnswer("Hola.", ["Ciao."], "Ciao.")).rejects.toThrow(/clave/);
    expect(f.mock.calls[0][0]).toBe(`${CFG.url}/check`);
    expect(f.mock.calls[0][1].headers["X-App-Token"]).toBe(CFG.token);
  });
  it("Ajustes: probar la conexión guarda la configuración", async () => {
    vi.stubGlobal("fetch", reply({ ok: true, model: "m" }));
    render(<AiSettings />);
    fireEvent.change(screen.getByLabelText("Dirección del intermediario"), { target: { value: CFG.url } });
    fireEvent.change(screen.getByLabelText("Clave"), { target: { value: CFG.token } });
    fireEvent.click(screen.getByText("Probar conexión"));
    await screen.findByText(/Conectado/);
    expect(loadAi()).toEqual(CFG);
  });
});

describe("markFragments", () => {
  it("marca cada fragmento una vez, en orden, y omite los que no están", () => {
    const parts = markFragments("Vado a la casa e sto stanco.", [{ fragment: "sto stanco", fix: "sono stanco", rule: "" }, { fragment: "a la", fix: "alla", rule: "" }, { fragment: "nada", fix: "x", rule: "" }]);
    expect(parts).toEqual([{ text: "Vado " }, { text: "a la", error: 1 }, { text: " casa e " }, { text: "sto stanco", error: 0 }, { text: "." }]);
  });
  it("marca palabras completas: «a» no se marca dentro de «Roma»", () => {
    expect(markFragments("Roma a casa.", [{ fragment: "a", fix: "in", rule: "" }])).toEqual([{ text: "Roma " }, { text: "a", error: 0 }, { text: " casa." }]);
  });
});

const item = { id: "w1", type: "translate_es_it", source_es: "Vivo en Roma.", accepted_it: ["Abito a Roma."], requires_server: false, review_status: "validated" } as WriteItem;
const answerWrong = (text: string) => {
  fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: text } });
  fireEvent.click(screen.getByText("Comprobar"));
};

describe("«Escribe en italiano» con la IA", () => {
  it("con la IA apagada no aparece el botón", () => {
    render(<Write item={item} onAnswer={() => undefined} />);
    answerWrong("Risiedo a Roma.");
    expect(screen.queryByText(/Que lo revise la IA/)).toBeNull();
    expect(screen.getByText(/enciéndela en Progreso › Ajustes/)).toBeTruthy();   // dice que existe y dónde se enciende
    expect(screen.getByText("Mi versión también es correcta")).toBeTruthy();
  });
  it("al fallar, la IA analiza sola; si dice «correcta», cuenta como acierto", async () => {
    saveAi(CFG);
    const f = reply({ verdict: "correcta", explanation: "Vivere también vale." }); vi.stubGlobal("fetch", f);
    const onAnswer = vi.fn();
    render(<Write item={item} onAnswer={onAnswer} />);
    answerWrong("Risiedo a Roma.");
    await screen.findByText(/tu versión es correcta/);
    expect(JSON.parse(f.mock.calls[0][1].body)).toEqual({ es: "Vivo en Roma.", refs: ["Abito a Roma."], answer: "Risiedo a Roma." });
    fireEvent.click(screen.getByText("Continuar"));
    expect(onAnswer).toHaveBeenCalledWith(true);
  });
  it("si la IA dice «incorrecta», sigue siendo fallo y muestra su corrección", async () => {
    saveAi(CFG);
    vi.stubGlobal("fetch", reply({ verdict: "incorrecta", explanation: "Con ciudades se usa «a».", correction: "Vivo a Roma." }));
    const onAnswer = vi.fn();
    render(<Write item={item} onAnswer={onAnswer} />);
    answerWrong("Vivo in Roma.");
    await screen.findByText(/ve un posible error/);
    expect(screen.getAllByText(/Con ciudades/).length).toBeGreaterThan(0);   // también lo explica la app sin IA
    expect(screen.queryByText("¿Está bien igual? Que lo revise la IA")).toBeNull();
    fireEvent.click(screen.getByText("Continuar"));
    expect(onAnswer).toHaveBeenCalledWith(false);
  });
  it("sin conexión con la IA lo dice y deja el comodín de siempre", async () => {
    saveAi(CFG);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    render(<Write item={item} onAnswer={() => undefined} />);
    answerWrong("Risiedo a Roma.");
    await screen.findByText(/No pude conectar/);
    expect(screen.getByText("Mi versión también es correcta")).toBeTruthy();
  });
  it("analiza por partes: marca en tu frase lo que está mal, dice qué está bien y qué falta", async () => {
    saveAi(CFG);
    vi.stubGlobal("fetch", reply({ verdict: "incorrecta", explanation: "Hay un calco.", ok: "«Roma» está bien.", correction: "Abito a Roma.",
      issues: [{ kind: "error", fragment: "in", fix: "a", note: "Con ciudades va «a»." }, { kind: "falta", fragment: "anche", fix: "anche", note: "Falta «también»." }] }));
    const { container } = render(<Write item={item} onAnswer={() => undefined} />);
    answerWrong("Vivo in Roma.");
    await screen.findByText(/ve un posible error/);
    expect([...container.querySelectorAll(".note mark")].map((m) => m.textContent)).toEqual(["in1"]);
    expect(screen.getByText("Error:")).toBeTruthy();
    expect(screen.getByText("Falta:")).toBeTruthy();
    expect(screen.getByText(/Con ciudades va/)).toBeTruthy();
    expect(screen.getByText(/Bien: «Roma» está bien/)).toBeTruthy();
    expect(screen.getByText(/Así quedaría/)).toBeTruthy();
    expect(screen.getByText(/puede equivocarse/)).toBeTruthy();
  });
  it("lo que la IA aceptó se recuerda: la próxima vez esa versión cuenta como acierto sin preguntar", async () => {
    saveAi(CFG);
    const f = reply({ verdict: "correcta", explanation: "Vivere también vale." }); vi.stubGlobal("fetch", f);
    render(<Write item={item} onAnswer={() => undefined} />);
    answerWrong("Risiedo a Roma.");
    await screen.findByText(/tu versión es correcta/);
    cleanup();
    const onAnswer = vi.fn();
    render(<Write item={item} onAnswer={onAnswer} />);
    fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: "Risiedo a Roma." } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.queryByText(/Que lo revise la IA/)).toBeNull();
    fireEvent.click(screen.getByText("Continuar"));
    expect(onAnswer).toHaveBeenCalledWith(true);
    expect(f).toHaveBeenCalledTimes(1);
  });
  it("la IA no puede aprobar una forma que no es italiano, ni vale si la aprobó antes («ho imparito»)", async () => {
    saveAi(CFG);
    vi.stubGlobal("fetch", reply({ verdict: "correcta", explanation: "Muy bien." }));
    const it2 = { ...item, id: "w9", source_es: "Hoy he aprendido una lección.", accepted_it: ["Oggi ho imparato una lezione."] } as WriteItem;
    rememberAiAccepted(it2.source_es, "Oggi ho imparito una lezione.");
    const onAnswer = vi.fn();
    render(<Write item={it2} onAnswer={onAnswer} />);
    fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: "Oggi ho imparito una lezione." } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(await screen.findByText(/Participio: los verbos en/)).toBeTruthy();
    await waitFor(() => expect(screen.queryByText(/La IA está revisando/)).toBeNull());
    expect(screen.queryByText("¡Correcto!")).toBeNull();
    fireEvent.click(screen.getByText("Continuar"));
    expect(onAnswer).toHaveBeenCalledWith(false);
  });
});

describe("si la IA no responde, no se dice «todavía no» de algo que puede estar bien (docs/loop/ronda-05-profesor.md, I2)", () => {
  const i3 = { ...item, id: "w8", source_es: "Miren hacia delante, por favor.", accepted_it: ["Guardate davanti a voi, per favore."], target: "a", target_error_codes: ["ERR_SPAZIO_PREP"] } as WriteItem;
  const write = async (text: string) => {
    saveAi(CFG); vi.stubGlobal("fetch", reply({ error: "sin cuota" }, 503));
    render(<RunProvider value={{ retry: true, onCheck: () => undefined } as never}><Write item={i3} onAnswer={() => undefined} /></RunProvider>);
    fireEvent.change(screen.getByLabelText("Tu traducción"), { target: { value: text } });
    fireEvent.click(screen.getByText("Comprobar"));
  };
  it("otro orden con la forma de la lección: cuenta y se muestra la diferencia (docs/loop/ronda-21-principiante.md, I2)", async () => {
    await write("Per favore, guardate davanti a voi.");
    expect(await screen.findByText("Lo de la lección está bien")).toBeTruthy();
    expect(screen.queryByText(/Todavía no/)).toBeNull();
    expect(document.body.textContent).toContain("Cuenta como acierto");
  });
  it("con el error de la lección sigue dando una pista", async () => {
    await write("Guardate davanti di voi, per favore.");
    expect(await screen.findByText(/Todavía no/)).toBeTruthy();
  });
});

describe("«Corregir con IA» en un texto propio", () => {
  it("primero muestra dónde están los errores y la pista; la solución, al pedirla; y se guardan para el repaso", async () => {
    saveAi(CFG);
    const text = "Ieri ho andato a la stazione.";
    vi.stubGlobal("fetch", reply({ errors: [{ fragment: "ho andato", fix: "sono andato", rule: "Andare forma el pasado con essere." }, { fragment: "a la", fix: "alla", rule: "La preposición se une al artículo." }], corrected: "Ieri sono andato alla stazione." }));
    const store = memoryStore();
    render(<OwnText store={store} />);
    fireEvent.change(screen.getByLabelText("Tu texto en italiano"), { target: { value: text } });
    fireEvent.click(screen.getByRole("button", { name: "Corregir con IA" }));
    await screen.findByText("La IA ve 2 posibles errores.");
    expect(screen.getByText(/1 de cada 3 frases que estaban bien/)).toBeTruthy();   // 5.1: la IA dice «posible error», no lo afirma
    expect(screen.getByText("Andare forma el pasado con essere.")).toBeTruthy();
    expect(screen.queryByText("sono andato")).toBeNull();   // la solución todavía no
    fireEvent.click(screen.getByText("Ver la solución"));
    expect(screen.getByText("sono andato")).toBeTruthy();
    fireEvent.click(screen.getByText("Guardar para repasar"));
    await waitFor(async () => expect((await store.allCards()).length).toBeGreaterThan(0));
  });
  it("sin IA configurada se ve solo el encargo para otra IA", () => {
    render(<OwnText store={memoryStore()} />);
    fireEvent.change(screen.getByLabelText("Tu texto en italiano"), { target: { value: "Ciao." } });
    expect(screen.queryByRole("button", { name: "Corregir con IA" })).toBeNull();
    expect(screen.getByText("Pedir una corrección más completa")).toBeTruthy();
  });
});

describe("un solo comodín", () => {
  it("si tu frase no se parece a la guardada, no aparece", () => {
    render(<Write item={item} onAnswer={() => undefined} />);
    answerWrong("Buongiorno.");
    expect(screen.queryByText(/también es correcta/)).toBeNull();
  });
  it("con la IA encendida en una prueba, se le pregunta antes de corregir, sin gastar el comodín; si dice «incorrecta», puedes aceptarla igual", async () => {
    saveAi(CFG);
    vi.stubGlobal("fetch", reply({ verdict: "incorrecta", explanation: "Con ciudades se usa «a»." }));
    const onAnswer = vi.fn();
    render(<RunProvider value={{ overrides: { left: 1, total: 1, use: () => undefined } }}><Write item={item} onAnswer={onAnswer} /></RunProvider>);
    answerWrong("Vivo dentro Roma.");
    await screen.findByText(/ve un posible error/);
    fireEvent.click(screen.getByText("Aceptarla igual: mi versión también es correcta"));
    fireEvent.click(screen.getByText("Continuar"));
    expect(onAnswer).toHaveBeenCalledWith(true);
  });
});

describe("la IA no manda sobre lo que enseña la lección (docs/loop/ronda-09-profesor.md)", () => {
  const wide = { ...item, id: "w9", source_es: "¿Qué tan ancho era?", accepted_it: ["Quanto era largo?"], target: "largo", target_error_codes: ["ERR_VOC_FALSI_CASA"] } as WriteItem;
  it("G1: «lungo» por «ancho» no se acepta aunque la IA diga que sí, ni aunque ya lo hubiera aprobado antes", async () => {
    saveAi(CFG);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ verdict: "correcta", explanation: "Lungo sirve para la anchura." }), { status: 200 })));
    rememberAiAccepted("¿Qué tan ancho era?", "Quanto era lungo?");
    const onAnswer = vi.fn();
    render(<Write item={wide} onAnswer={onAnswer} />);
    answerWrong("Quanto era lungo?");
    await screen.findByText(/Falso amigo/);
    await waitFor(() => expect(screen.queryByText(/está revisando/)).toBeNull());
    expect(screen.queryByText(/¡Correcto!/)).toBeNull(); expect(screen.queryByText(/Lungo sirve/)).toBeNull();
  });
  it("G3: una «corrección» igual a lo que escribiste no se muestra", async () => {
    saveAi(CFG);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ verdict: "incorrecta", explanation: "Quien extraña es el sujeto.", correction: "Anch\u2019io ti manco" }), { status: 200 })));
    await expect(checkCached("¡Yo también te extraño!", ["Anche tu mi manchi!"], "Anch'io ti manco!")).rejects.toThrow(/contradecía/);
    await expect(checkCached("¡Yo también te extraño!", ["Anche tu mi manchi!"], "Anch'io ti manco!")).rejects.toThrow(/contradecía/);
  });
  it("G2: con «un vaso d'acqua», la corrección de la IA no dice «no encontró errores»", async () => {
    saveAi(CFG);
    vi.stubGlobal("fetch", reply({ corrected: "Vorrei un vaso d'acqua.", errors: [], comment: "¡Perfecto!" }));
    render(<AiCorrection text="Vorrei un vaso d'acqua." level="A2" task="Pide agua" />);
    fireEvent.click(screen.getByRole("button", { name: "Corregir con IA" }));
    await screen.findByText(/se dice «bicchiere»/);
    expect(screen.queryByText(/no encontró errores|Perfecto/)).toBeNull();
  });
});
