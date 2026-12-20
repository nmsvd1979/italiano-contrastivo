import type { Item } from "../generated/item";

/**
 * «Escucha y elige» se resuelve solo con el oído cuando las opciones son palabras distintas («Ciao» / «Arrivederci» / «Prego»): no cuesta
 * esfuerzo. En la práctica, uno de cada dos de esos ejercicios se pide ESCRIBIENDO la palabra que se oyó (el resto de la frase queda a la
 * vista): hay que reconocer el sonido y producir la forma. Solo se convierte si todas las opciones falsas cambian UNA misma palabra.
 */
export type ListenCloze = Extract<Item, { type?: "cloze" }> & { listen: true; listen_text: string };

const PUNCT = /[.,;:!?]+$/;

export function listenToCloze(item: Item): ListenCloze | null {
  if (item.type !== "choice_l1_distractor" || !(item as { listen?: boolean }).listen) return null;
  const right = item.options.find((o) => o.correct);
  const wrong = item.options.filter((o) => !o.correct);
  if (!right || !wrong.length) return null;
  const tokens = right.text.trim().split(/\s+/);
  let at = -1;
  for (const w of wrong) {
    const t = w.text.trim().split(/\s+/);
    if (t.length !== tokens.length) return null;
    const diff = tokens.map((x, i) => (x === t[i] ? -1 : i)).filter((i) => i >= 0);
    if (diff.length !== 1 || (at >= 0 && diff[0] !== at)) return null;
    at = diff[0];
  }
  const word = tokens[at].replace(PUNCT, "");
  if (!word) return null;
  const tail = tokens[at].slice(word.length);
  const text = [...tokens.slice(0, at), `___${tail}`, ...tokens.slice(at + 1)].join(" ");
  return { ...(item as object), type: "cloze", text, answers: [word], hint_es: undefined, listen: true, listen_text: right.text } as unknown as ListenCloze;
}

/** En práctica (con vuelta de lo fallado), la mitad de los ejercicios de escucha se piden escribiendo; en pruebas y exámenes, siempre elegir. */
export const asListenCloze = (item: Item, index: number, practice: boolean): Item => (practice && index % 2 === 0 ? listenToCloze(item) ?? item : item);
