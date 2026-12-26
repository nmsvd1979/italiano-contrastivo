import { useState } from "react";
import type { Item } from "../../generated/item";
import { useSentenceOf } from "../../audio/AudioContext";
import { SpeakButton } from "../SpeakButton";
import { diffWords } from "../kit/diff";
import { NewWords } from "../kit/NewWords";
import { Feedback, Marked } from "../kit/Feedback";

export type ChoiceItem = Extract<Item, { type?: "choice_l1_distractor" }>;

const WHY: Record<string, string> = {
  l1_calque: "Esa versión es un error típico de hispanohablantes.",
  omission: "Esa versión omite algo que el italiano exige.",
  morphological: "Esa forma no es la que va en esta frase.",   // a veces la forma existe («io siamo», «lei vanno»): no se puede decir que no existe
  hypercorrection: "Esa versión corrige de más.",
  tense_mismatch: "El tiempo verbal no corresponde.",
  aspect_mismatch: "El aspecto verbal no corresponde.",
  different_word: "Esa opción es otra palabra.",
};

/** Errores que lo son por su forma: la frase falsa no es italiano, se pueda o no traducir. */
const FORM_KINDS = new Set(["l1_calque", "omission", "morphological", "hypercorrection"]);
/** Aquí la frase falsa también es italiano, con otro sentido: «Ti manco tanto» es «me extrañas», «Noi chiamiamo Anna», «Non vorrà molto». Decide el español. */
const SENSE_CODES = new Set(["ERR_MANCARE", "ERR_CHIAMARSI", "ERR_CLITIC_CI", "ERR_DOVERE_PASSATO"]);

export function Choice({ item, onAnswer }: { item: ChoiceItem; onAnswer: (correct: boolean) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const stateOf = (i: number) => (!answered ? "idle" : item.options[i].correct ? "correct" : i === picked ? "wrong" : "idle");
  const sentence = useSentenceOf((item as ChoiceItem & { sentence_id?: string }).sentence_id);
  const right = item.options.find((o) => o.correct)!;
  // Si las opciones son la frase italiana, el español es lo que se quiere decir. Si las opciones están en español (ejercicios de significado),
  // mostrarlo regalaría la respuesta; y en «escucha y elige» cambiaría el ejercicio.
  const italianOptions = !sentence || right.text.trim() === sentence.it.trim();
  const es = !item.listen && italianOptions ? sentence?.es : undefined;
  // Si todas las falsas son errores de forma («Vado a Londra» / «Vado in Londra»), la traducción no hace falta para decidir y a veces
  // delata la respuesta («Voy a Londres»): se muestra al responder, en la hoja. Si alguna falsa es italiano válido con otro sentido (otra palabra,
  // otro tiempo), el español es lo que decide y se muestra desde el principio.
  const formOnly = !item.target_error_codes?.some((c) => SENSE_CODES.has(c)) && item.options.every((o) => o.correct || FORM_KINDS.has(o.distractor_kind ?? ""));
  const showEs = !!es && !formOnly;   // si se guardó por eso, sale en «Significa» de la hoja
  const chosen = answered ? item.options[picked] : null;
  return (
    <div className="item">
      <div className="ask">
        {showEs
          ? <><p className="eyebrow">{item.prompt_es}</p><p className="eyebrow">Quieres decir</p><p className="es">{es}</p></>
          : <p className="ask-q">{item.prompt_es}</p>}
        {item.listen && <p><SpeakButton text={right.text} autoPlayAlways /></p>}
      </div>
      {!answered && !item.listen && italianOptions && <NewWords words={sentence?.new_words?.filter(([w]) => item.options.every((o) => o.text.toLowerCase().includes(w.toLowerCase())))} />}
      <ul className="options">
        {item.options.map((o, i) => (
          <li key={i}>
            <button type="button" lang={italianOptions ? "it" : "es"} data-state={stateOf(i)} disabled={answered} onClick={() => setPicked(i)}>{o.text}</button>
          </li>
        ))}
      </ul>
      {chosen && (
        <Feedback heard={!!item.listen} ok={chosen.correct} exact={!chosen.correct /* aquí la falsa es falsa: no cabe «no sé si lo tuyo también vale» */} answer={chosen.correct ? undefined : !italianOptions ? right.text : <Marked segs={diffWords(right.text, chosen.text)} />} said={chosen.correct ? undefined : chosen.text} right={right.text} lang={italianOptions ? "it" : "es"}
          why={chosen.correct ? undefined : WHY[chosen.distractor_kind ?? ""] ?? "Esa opción es un error típico."}
          speak={sentence?.it ?? (italianOptions ? right.text : undefined)} es={sentence?.es} codes={chosen.correct ? undefined : [chosen.error_code, ...(item.target_error_codes ?? [])].filter(Boolean) as string[]} onContinue={() => onAnswer(chosen.correct)} />
      )}
    </div>
  );
}
