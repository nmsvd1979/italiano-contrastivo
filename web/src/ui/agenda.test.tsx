import { memoryStore } from "../state/store";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { agendaRound, fill } from "../state/agenda";
import { AgendaRun } from "./AgendaRun";

afterEach(cleanup);
const agenda = { note: "nota", days: ["lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica"].map((it) => ({ it, es: it })), can: "{D} posso.", cannot: "{D} non posso.", propose: "Ci vediamo {d}?", agree: "Perfetto, allora ci vediamo {d}!" };

describe("¿Qué día nos vemos? (3.5)", () => {
  it("en cada ronda hay exactamente un día libre para los dos, y cambia según la semilla", () => {
    const meets = new Set<number>();
    for (let s = 1; s < 40; s++) {
      const r = agendaRound(s);
      expect(r.partnerFree.filter((d) => r.mineFree.includes(d))).toEqual([r.meet]);
      meets.add(r.meet);
    }
    expect(meets.size).toBeGreaterThan(3);
    expect(fill("{D} posso.", "lunedì")).toBe("Lunedì posso.");
  });
  it("proponer el día correcto da la respuesta y el diálogo modelo; sin micrófono también se puede seguir", () => {
    const seed = 5, r = agendaRound(seed);
    render(<AgendaRun store={memoryStore()} agenda={agenda} seed={seed} onExit={() => undefined} />);
    fireEvent.click(screen.getByText("Grabar mi propuesta"));                       // jsdom no graba: avisa y deja seguir
    fireEvent.click(screen.getAllByRole("button", { name: agenda.days[r.meet].it })[0]);
    expect(screen.getByText("¡Bien! Es el único día en que pueden verse.")).toBeTruthy();
  });
});
