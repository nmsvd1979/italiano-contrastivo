/** Ronda 15 (docs/loop/ronda-15-disenador.md y ronda-15-principiante.md): pantallas. */
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Speaking } from "../content/load";
import type { VerbsDoc } from "../state/verbs";
import { memoryStore } from "../state/store";
import { readPack } from "../test/realPack";
import { AudioProvider } from "../audio/AudioContext";
import { useBackCloses } from "./kit/useBackCloses";
import { PhraseLesson } from "./PhraseLesson";
import { PhrasesPanel, RolePlayRun } from "./SpeakingScreen";
import { VerbDrill } from "./VerbsScreen";
import { WordsStep } from "./WordsStep";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const speaking = read("speaking.json") as Speaking, readings = read("readings.json") as { id: string }[], verbs = read("verbs.json") as VerbsDoc;
const inAudio = (ui: React.ReactElement) => render(<AudioProvider pack={{ sentences: [], lexemes: [], readings: [] }} index={new Set()}>{ui}</AudioProvider>);
afterEach(() => { cleanup(); localStorage.clear(); });

describe("volver atrás", () => {
  function Hub() { const [open, setOpen] = useState(false); useBackCloses(open, () => setOpen(false)); return open ? <button onClick={() => setOpen(false)}>Cerrar</button> : <button onClick={() => setOpen(true)}>Abrir</button>; }
  it("cierra la pantalla de dentro sin salir de la sección", async () => {
    render(<Hub />);
    const before = window.location.href;
    fireEvent.click(screen.getByText("Abrir"));
    expect(window.history.state?.inner).toBe(true);
    act(() => window.history.back());
    await waitFor(() => expect(screen.getByText("Abrir")).toBeTruthy());
    expect(window.location.href).toBe(before);
  });
  it("cerrada con su botón, no deja un paso de más en el historial", async () => {
    render(<Hub />);
    fireEvent.click(screen.getByText("Abrir")); fireEvent.click(screen.getByText("Cerrar"));
    await waitFor(() => expect(window.history.state?.inner).toBeFalsy());
    expect(screen.getByText("Abrir")).toBeTruthy();
  });
});

describe("lo fallado vuelve una vez", () => {
  it("en «Conjuga», sin contar dos veces", () => {
    const doc = verbs, essere = doc.verbs.find((v) => v.inf === "essere")!;
    render(<VerbDrill store={memoryStore()} doc={doc} verbs={[essere]} tense="presente" seed={0} size={2} onExit={vi.fn()} onMore={vi.fn()} />);
    expect(screen.getByText("1 / 2")).toBeTruthy();
    for (let k = 0; k < 4 && !screen.queryByRole("button", { name: "Otra tanda" }); k++) {
      if (k === 2) expect(screen.getByText("Otra vez lo que falló")).toBeTruthy();
      fireEvent.change(document.querySelector("input")!, { target: { value: "xxx" } });
      fireEvent.click(screen.getByRole("button", { name: "Comprobar" }));
      fireEvent.click(screen.getByRole("button", { name: /Continuar|Seguir/ }));
    }
    expect(screen.getByText(/a la primera 0 de 2/)).toBeTruthy();
    expect(document.querySelector(".actions-bottom .primary")!.textContent).toBe("Otra tanda");
  });
  it("en las frases clave", () => {
    const phrase = { it: "Pronto?", es: "¿Diga?" }, done = vi.fn();
    inAudio(<PhraseLesson steps={[{ kind: "meaning", phrase, options: ["¿Diga?", "Adiós"] }]} exitHref="#/" onFinish={done} />);
    fireEvent.click(screen.getByText("Adiós")); fireEvent.click(screen.getByText("Continuar"));
    expect(done).not.toHaveBeenCalled(); expect(screen.getByText("Otra vez lo que falló")).toBeTruthy();
    fireEvent.click(screen.getByText("¿Diga?")); fireEvent.click(screen.getByText("Continuar"));
    expect(done).toHaveBeenCalledTimes(1);
  });
});

it("las palabras dicen en qué grupo vas y el género que cambia es «en italiano»", () => {
  const unit = readPack().course.units.find((u) => u.id === "u73")!;
  inAudio(<WordsStep unit={unit} onFinish={() => undefined} />);
  expect(screen.getByText(/^Grupo 1 de/)).toBeTruthy();
  fireEvent.click(screen.getByText("Ver la lista completa"));
  const text = document.querySelector(".words")!.textContent!;
  expect(text).toContain("la pantalla (en italiano es masculino)"); expect(text).toContain("el teclado (en italiano es femenino)"); expect(text).toContain("el mensaje (masculino)");
});

it("sin micrófono, los turnos siguientes no obligan a intentarlo otra vez", async () => {
  const rp = speaking.roleplays[1], reading = readings.find((r) => r.id === rp.reading)!;
  render(<RolePlayRun rp={rp} reading={reading as never} store={memoryStore()} onExit={() => undefined} />);
  fireEvent.click(document.querySelector<HTMLButtonElement>(".options button")!);
  const go = () => { let on; while ((on = screen.queryByRole("button", { name: "Continuar" }))) fireEvent.click(on); };
  go(); fireEvent.click(screen.getByRole("button", { name: "Grabarme" }));
  await waitFor(() => screen.getByRole("button", { name: /^(?:Ver cómo se dice|Bien)$/ }));
  const see = screen.queryByRole("button", { name: "Ver cómo se dice" }); if (see) fireEvent.click(see);
  fireEvent.click(screen.getByRole("button", { name: "Bien" })); go();
  fireEvent.click(screen.getByRole("button", { name: /^Ya lo dije/ }));
  expect(screen.getByRole("button", { name: "Bien" })).toBeTruthy();
});

it("las frases por teléfono dicen una sola vez de quién es el texto", () => {
  render(<PhrasesPanel phrases={speaking.phrases!} onExit={() => undefined} />);
  for (const s of document.querySelectorAll("section")) expect(s.textContent!.match(/escrito por la IA|escrit[ao]s? por la IA/gi)?.length ?? 0, s.querySelector("h2")!.textContent!).toBeLessThan(2);
  expect(screen.getAllByText("‹ Volver").length).toBe(2);
});
