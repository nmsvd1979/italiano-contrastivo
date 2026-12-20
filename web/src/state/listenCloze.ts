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

/** La misma palabra escrita como suena mal: una doble de menos o de más. Sirve de opción que el oído solo no descarta. */
export function misspell(word: string, avoid: ReadonlySet<string>): string | null {
  const tries = [word.replace(/([bcdfglmnprstvz])\1/i, "$1"), word.replace(/([aeiouàèéìòù])([bcdfglmnprstv])(?=[aeiouàèéìòù])/i, "$1$2$2")];
  return tries.find((t) => t !== word && !avoid.has(t)) ?? null;
}

/**
 * «Escucha y elige» solo vale si el oído no basta. Con opciones que son OTRAS palabras («cinese» / «francese») se acierta sin esfuerzo:
 * - si todas las falsas son otra palabra, se pide escribir la palabra que se oyó;
 * - si hay alguna falsa que suena igual (la misma palabra mal escrita), se quitan las otras palabras y se agrega otra forma mal escrita.
 * Vale en toda la app (práctica, repaso, lecciones y pruebas). No cambia el contenido publicado.
 */
export function fairListen(item: Item): Item {
  if (item.type !== "choice_l1_distractor" || !(item as { listen?: boolean }).listen) return item;
  const other = item.options.filter((o) => !o.correct && o.distractor_kind === "different_word");
  if (!other.length) return item;
  const alike = item.options.filter((o) => !o.correct && o.distractor_kind !== "different_word");
  if (!alike.length) return listenToCloze(item) ?? item;
  const right = item.options.find((o) => o.correct)!;
  const options = item.options.filter((o) => !other.includes(o));
  const tokens = right.text.split(/\s+/), bad = alike[0].text.split(/\s+/);
  const at = tokens.length === bad.length ? tokens.findIndex((t, i) => t !== bad[i]) : -1;
  const extra = at >= 0 ? misspell(tokens[at], new Set(alike.map((o) => o.text.split(/\s+/)[at]))) : null;
  if (extra) options.splice(item.options.indexOf(other[0]) % (options.length + 1), 0, { ...alike[0], text: [...tokens.slice(0, at), extra, ...tokens.slice(at + 1)].join(" ") });
  return { ...item, options } as Item;
}
