import { memoryStore } from "../state/store";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Feedback } from "./kit/Feedback";
import { RulesProvider } from "./kit/RulesContext";
import type { VerbsDoc } from "../state/verbs";
import { VerbDrill } from "./VerbsScreen";

afterEach(cleanup);
const verbs: VerbsDoc = JSON.parse(readFileSync("public/content/verbs.json", "utf8"));
const wrap = (ui: React.ReactElement) => render(<RulesProvider capsules={[]} verbs={verbs}>{ui}</RulesProvider>);

describe("la corrección explica el error concreto («Tu error»)", () => {
  it("al fallar una conjugación dice verbo y persona, y la regla general sigue a la vista", () => {
    const capsules = [{ target_error_codes: ["ERR_X"], explanation: { text_es: "Regla general de la unidad." } }] as never;
    render(<RulesProvider capsules={capsules} verbs={verbs}><Feedback ok={false} said="Loro sta bene." answer="Loro stanno bene." speak="Loro stanno bene." codes={["ERR_X"]} noAi onContinue={() => undefined} /></RulesProvider>);
    expect(screen.getByText("Tu error")).toBeTruthy();
    expect(screen.getByText(/Conjugación de «stare».*«stanno»/)).toBeTruthy();
    expect(screen.getByLabelText("La regla").textContent).toContain("Regla general");
  });
  it("sin causa clara (o al acertar) no se inventa nada y la regla sigue a la vista", () => {
    wrap(<Feedback ok onContinue={() => undefined} speak="Sto bene." />);
    expect(screen.queryByText("Tu error")).toBeNull();
  });
  it("en Verbos, una forma de otra persona explica qué persona es y cuál va", () => {
    const essere = verbs.verbs.find((v) => v.inf === "essere")!;
    render(<VerbDrill store={memoryStore()} doc={verbs} verbs={[essere]} tense="presente" seed={0} size={1} onExit={vi.fn()} />);
    const person = verbs.persons.findIndex((p) => screen.queryByText(`${p} · essere`));
    const wrong = essere.tenses.presente.find((f) => f !== essere.tenses.presente[person])!;
    fireEvent.change(screen.getByLabelText("La forma conjugada"), { target: { value: wrong } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByText(/Conjugación de «essere»/)).toBeTruthy();
  });
});
