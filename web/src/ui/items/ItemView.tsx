import { useMemo } from "react";
import type { Item } from "../../generated/item";
import { Choice, type ChoiceItem } from "./Choice";
import { Cloze, type ClozeItem } from "./Cloze";
import { ClozeText, type ClozeTextItem } from "./ClozeText";
import { Reorder, type ReorderItem } from "./Reorder";
import { Write } from "./Write";
import type { WriteItem } from "../../state/write";
import { fairListen } from "../../state/listenCloze";

/** Las consignas de forma traen una pista («¿Cuál es la frase correcta? Fíjate en el posesivo.»): útil al practicar, pero en una prueba dice dónde está el error. */
export const withoutHint = (item: Item): Item => {
  const p = (item as { prompt_es?: unknown }).prompt_es;
  return typeof p === "string" && / Fíjate en [^.?]*\./.test(p) ? ({ ...item, prompt_es: p.replace(/ Fíjate en [^.?]*\./, "") } as Item) : item;
};

/** `exam`: en el examen de hito y en la prueba final los ejercicios quedan como se publicaron (su parte de reconocimiento está medida así), sin la pista «Fíjate en…». */
export function ItemView({ item: raw, onAnswer, exam = false }: { item: Item; onAnswer: (correct: boolean) => void; exam?: boolean }) {
  const item = useMemo(() => (exam ? withoutHint(raw) : fairListen(raw)), [raw, exam]);   // fuera del examen, la escucha nunca se resuelve solo con el oído
  switch (item.type) {
    case "choice_l1_distractor": return <Choice item={item as ChoiceItem} onAnswer={onAnswer} />;
    case "cloze": return <Cloze item={item as ClozeItem} onAnswer={onAnswer} />;
    case "cloze_text": return <ClozeText item={item as ClozeTextItem} onAnswer={onAnswer} />;
    case "reorder": return <Reorder item={item as ReorderItem} onAnswer={onAnswer} />;
    case "translate_es_it": return <Write item={item as WriteItem} onAnswer={onAnswer} />;
    default: return <p>Este ejercicio no está disponible todavía.</p>;
  }
}
