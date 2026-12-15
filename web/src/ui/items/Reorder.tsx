import { useState } from "react";
import type { Item } from "../../generated/item";
import { diffWords } from "../kit/diff";
import { Feedback, Marked } from "../kit/Feedback";
import { useRun } from "../kit/RunContext";

export type ReorderItem = Extract<Item, { type?: "reorder" }>;

/**
 * «Ordena las palabras». Se compara con un solo orden guardado; a veces el italiano admite otro igual de natural
 * («Sono venute solo cinquanta persone» / «Solo cinquanta persone sono venute»). Por eso, como al escribir, quien estudia
 * puede declarar «Mi orden también es correcto»: en la prueba de unidad gasta el comodín de la prueba.
 */
export function Reorder({ item, onAnswer }: { item: ReorderItem; onAnswer: (correct: boolean) => void }) {
  const [chosen, setChosen] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const [override, setOverride] = useState(false);
  const run = useRun();
  const budget = run.overrides;
  const built = chosen.map((i) => item.tokens[i]);
  const prompt = item.prompt_es.match(/^(.*?):\s*«(.+)»\.?$/); // «Ordena las palabras: «Es lo mismo.»» → consigna + frase en español
  return (
    <div className="item">
      <div className="ask">
        {prompt ? <><p className="eyebrow">{prompt[1]}</p><p className="es">{prompt[2]}</p></> : <p className="es">{item.prompt_es}</p>}
      </div>
      <p className="built" aria-label="Tu orden">
        {chosen.map((idx, pos) => (
          <button key={pos} type="button" lang="it" disabled={result !== null} onClick={() => setChosen(chosen.filter((_, p) => p !== pos))}>{item.tokens[idx]}</button>
        ))}
      </p>
      <p className="bank">
        {item.tokens.map((t, i) => (
          <button key={i} type="button" lang="it" disabled={result !== null || chosen.includes(i)} onClick={() => setChosen([...chosen, i])}>{t}</button>
        ))}
      </p>
      {result === null ? (
        <div className="actions-bottom">
          <button type="button" className="primary block" disabled={chosen.length !== item.tokens.length} onClick={() => setResult(built.join(" ") === item.answer.join(" "))}>Comprobar</button>
        </div>
      ) : (
        <Feedback ok={result || override} answer={result ? undefined : <Marked segs={diffWords(item.answer.join(" "), built.join(" "))} />}
          said={result || override ? undefined : built.join(" ")}
          extra={!result && !override ? (budget && budget.left <= 0
            ? <p><small>Ya usaste el comodín de esta prueba: aquí la respuesta cuenta como fallo.</small></p>
            : <p><button type="button" onClick={() => { budget?.use(); run.onOverride?.(); setOverride(true); }}>Mi orden también es correcto</button><br />
              <small>Solo hay un orden guardado y a veces el italiano admite otro: tú decides.{budget ? ` Te queda ${budget.left} ${budget.left === 1 ? "comodín" : "comodines"} en esta prueba.` : ""}</small></p>) : undefined}
          onContinue={() => onAnswer(result || override)} />
      )}
    </div>
  );
}
