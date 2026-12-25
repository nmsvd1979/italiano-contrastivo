/** Ronda 17 (docs/loop/ronda-17-*.md). */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ContentPack } from "../content/load";
import { diagnose, isCertain } from "../state/diagnose";
import { impossibleOrder } from "../state/order";
import { memoryStore } from "../state/store";
import { themeSlip } from "../state/themeSlip";
import { DictationItem } from "./DictationItem";
import { clozeHint } from "./items/Cloze";
import { ClozeText, type ClozeTextItem } from "./items/ClozeText";
import { Feedback } from "./kit/Feedback";
import { RunProvider } from "./kit/RunContext";
import { useScrollTop, useTopOn } from "./kit/useScrollTop";
import { OwnText } from "./WriteScreen";

afterEach(cleanup);
type Sentence = ContentPack["sentences"][number];

describe("principiante", () => {
  it("el aviso de «il mio» dice también la excepción de la familia", () => {
    const why = diagnose("Mio amico è calabrese.", "Il mio amico è calabrese.").join(" ");
    expect(why).toContain("Falta el artículo: «il»"); expect(why).toContain("familiar en singular (mio padre)");
  });
  it("la «a» de más no resta en una lección que evalúa otra palabra", () => {
    const right = "Non ascolta i suoi genitori.";
    expect(themeSlip("Lei non ascolta ai suoi genitori.", right, [right], "genitori", undefined, ["ERR_VOC_FAMILIA"])).toBe(false);
    expect(themeSlip("Lei non ascolta ai suoi genitori.", right, [right], "genitori", undefined, ["ERR_PERSONAL_A"])).toBe(true);
  });
  it("«filia» por «figlia»: la pista es el sonido, no las letras", () => expect(clozeHint("figlia", "filia")).toContain("tres letras"));
  it("el dictado con huecos da un segundo intento en la práctica, y la nota cuenta el primero", () => {
    const onAnswer = vi.fn(), onCheck = vi.fn();
    render(<RunProvider value={{ retry: true, onCheck }}><DictationItem partial sentence={{ id: "s", it: "È mio fratello.", es: "Es mi hermano." } as Sentence} onAnswer={onAnswer} /></RunProvider>);
    const box = screen.getByLabelText("Palabra 1");
    fireEvent.change(box, { target: { value: "tuo" } }); fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByRole("status").textContent).toContain("Todavía no"); expect(onCheck).toHaveBeenCalledWith(false);
    fireEvent.change(box, { target: { value: "mio" } }); fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText(/Al segundo intento salió/)).toBeTruthy();
    fireEvent.click(screen.getByText("Continuar")); expect(onAnswer).toHaveBeenCalledWith(false);
  });
});

describe("diseñador", () => {
  const at = (y: number) => { Object.defineProperty(window, "scrollY", { value: y, configurable: true }); };
  it("cambiar de vista dentro de una pantalla empieza arriba, y al volver al menú queda donde estaba (I1)", () => {
    const scrollTo = vi.fn(); window.scrollTo = scrollTo as unknown as typeof window.scrollTo;
    const Probe = ({ view }: { view: string }) => { useTopOn(view, "menu"); return null; };
    at(0); const { rerender } = render(<Probe view="menu" />); expect(scrollTo).not.toHaveBeenCalled();
    at(640); rerender(<Probe view="write" />); expect(scrollTo).toHaveBeenLastCalledWith(0, 0);
    at(20); rerender(<Probe view="menu" />); expect(scrollTo).toHaveBeenLastCalledWith(0, 640);
  });
  it("al volver a la Ruta queda donde estaba; una pantalla nueva empieza arriba (menor 1)", () => {
    const scrollTo = vi.fn(); window.scrollTo = scrollTo as unknown as typeof window.scrollTo;
    const Probe = ({ hash }: { hash: string }) => { useScrollTop(hash); return null; };
    at(0); const { rerender } = render(<Probe hash="#/ruta" />);
    at(900); window.dispatchEvent(new Event("scroll"));
    rerender(<Probe hash="#/modulo/m10" />); expect(scrollTo).toHaveBeenLastCalledWith(0, 0);
    at(0); window.dispatchEvent(new Event("scroll"));
    rerender(<Probe hash="#/ruta" />); expect(scrollTo).toHaveBeenLastCalledWith(0, 900);
    at(0);
  });
  it("solo se tacha la palabra que sobra, no la frase entera (menor 15)", () => {
    render(<Feedback ok={false} said="Chi vuole tradurre questa articolo?" right="Chi vuole tradurre questo articolo?" answer={<span>Chi vuole tradurre questo articolo?</span>} speak="Chi vuole tradurre questo articolo?" onContinue={() => undefined} />);
    expect([...document.querySelectorAll("del")].map((d) => d.textContent)).toEqual(["questa"]);
  });
  it("si falta el nombre, se dice cuál y no se ofrece como otra versión (menor 12)", () => {
    const why = diagnose("mi chiamo", "Io mi chiamo Luis.");
    expect(why.some((c) => c.startsWith("Falta «Luis»") && isCertain(c))).toBe(true);
    expect(impossibleOrder(["Io", "Sara", "mi", "chiamo"], ["Io", "mi", "chiamo", "Sara"])).toBe(true);
    expect(impossibleOrder(["Sara", "io", "mi", "chiamo"], ["Io", "mi", "chiamo", "Sara"])).toBe(false);
  });
  it("en el examen el relato se puede cambiar antes de entregar (menor 11)", () => {
    const item = { id: "r", type: "cloze_text", exam: true, requires_server: false, review_status: "validated", text: "Ieri {1} e poi {2}.", translation_es: "Ayer…",
      gaps: [{ options: ["pioveva", "è piovuto"], answer: 0, why_es: "x" }, { options: ["usciva", "è uscito"], answer: 1, why_es: "y" }] } as unknown as ClozeTextItem;
    const onAnswer = vi.fn(); render(<ClozeText item={item} onAnswer={onAnswer} />);
    fireEvent.click(screen.getByRole("button", { name: "è piovuto" })); expect(screen.queryByText(/Era/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "è uscito" })); expect(screen.queryByText("Continuar")).toBeNull();
    fireEvent.click(screen.getByLabelText("Hueco 1")); fireEvent.click(screen.getByRole("button", { name: "pioveva" }));
    fireEvent.click(screen.getByText("Comprobar")); fireEvent.click(screen.getByText("Continuar"));
    expect(onAnswer).toHaveBeenCalledWith(true);
  });
  it("si la consigna pide un «ne» y no está, se dice (I1)", () => {
    render(<OwnText store={memoryStore()} prompt_es="Escribe" minWords={5} find={[["un «ne» de cantidad", "ne|n'"]]} onChecked={() => undefined} />);
    const box = screen.getByLabelText("Tu texto en italiano");
    fireEvent.change(box, { target: { value: "Ho comprato il pane e le mele per la cena." } }); fireEvent.click(screen.getByText("Revisar"));
    expect(screen.getByText(/no encuentro un «ne» de cantidad/)).toBeTruthy();
    fireEvent.change(box, { target: { value: "Ho comprato le mele: ne ho prese tre per la cena." } }); fireEvent.click(screen.getByText("Revisar"));
    expect(screen.queryByText(/no encuentro/)).toBeNull();
  });
});
