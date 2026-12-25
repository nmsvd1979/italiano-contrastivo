import { fireEvent, screen, within } from "@testing-library/react";
import type { Item } from "../generated/item";
import { fairListen } from "../state/listenCloze";

/** Contesta bien un ejercicio en pantalla, sea de elegir, completar o ordenar (para pruebas de pantallas que recorren exámenes). Después pulsa «Continuar». */
export async function answerRight(item: Item): Promise<void> {
  // Fuera de un examen, «escucha y elige» puede mostrarse como «escribe la palabra que oíste»: se contesta lo que esté en pantalla.
  const fair = fairListen(item);
  const asCloze = item.type === "choice_l1_distractor" && fair.type === "cloze" && (await screen.findAllByRole("button")).length > 0 && screen.queryByLabelText("Respuesta") !== null;
  const it = (asCloze ? fair : item) as unknown as { type: string; options?: { text: string; correct: boolean }[]; answers?: string[]; answer?: string[]; accepted_it?: string[] };
  if (it.type === "choice_l1_distractor") {
    fireEvent.click(await screen.findByText(it.options!.find((o) => o.correct)!.text));
  } else if (it.type === "cloze") {
    fireEvent.change(await screen.findByLabelText("Respuesta"), { target: { value: it.answers![0] } });
    fireEvent.click(screen.getByRole("button", { name: "Comprobar" }));
  } else if (it.type === "reorder") {
    await screen.findByLabelText("Tu orden");
    for (const token of it.answer!) {
      const bank = [...document.querySelectorAll<HTMLButtonElement>(".bank button")].find((b) => !b.disabled && b.textContent === token);
      fireEvent.click(bank!);
    }
    fireEvent.click(screen.getByRole("button", { name: "Comprobar" }));
  } else if (it.type === "cloze_text") {
    const gaps = (item as unknown as { gaps: { options: string[]; answer: number }[] }).gaps;
    for (const [i, g] of gaps.entries()) {
      fireEvent.click(await screen.findByLabelText(`Hueco ${i + 1}`));
      fireEvent.click(within(await screen.findByLabelText(`Opciones del hueco ${i + 1}`)).getByText(g.options[g.answer]));
    }
    const send = screen.queryByRole("button", { name: "Comprobar" });   // en el examen se entrega al final
    if (send) fireEvent.click(send);
  } else if (it.type === "translate_es_it") {
    fireEvent.change(await screen.findByLabelText("Tu traducción"), { target: { value: it.accepted_it![0] } });
    fireEvent.click(screen.getByRole("button", { name: "Comprobar" }));
  } else {
    throw new Error(`answerRight no sabe contestar un ejercicio de tipo ${it.type}`);
  }
  fireEvent.click(await screen.findByText("Continuar"));
}
