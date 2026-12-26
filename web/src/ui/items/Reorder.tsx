import { useEffect, useRef, useState } from "react";
import type { Item } from "../../generated/item";
import { orderSegs } from "../kit/diff";
import { Feedback, Marked } from "../kit/Feedback";
import { useSentenceOf } from "../../audio/AudioContext";
import { gradeWrite } from "../../state/write";
import { NewWords } from "../kit/NewWords";
import { loadAi } from "../../state/ai";
import { aiAccepted, rememberAiAccepted } from "../../state/aiAccepted";
import { checkCached } from "../AiExplain";
import { AI_WAIT_MS } from "./Write";
import { impossibleOrder, sameClauses } from "../../state/order";
import { useRun } from "../kit/RunContext";

/** ¿Tu orden es el guardado con un solo bloque movido? Más desorden que eso no es «otro orden posible». */
export function oneBlockMoved(mine: readonly string[], right: readonly string[]): boolean {
  const pairs = right.slice(1).map((w, i) => `${right[i]} ${w}`);
  const have = mine.slice(1).map((w, i) => `${mine[i]} ${w}`);
  return pairs.filter((p) => !have.includes(p)).length <= 3 && !/^(?:ho|hai|ha|abbiamo|avete|hanno|a|di|da|in|con|su|per|il|lo|la|i|gli|le|un|una|e|che|non|mi|ti|si|ci|vi)$/i.test(mine.at(-1) ?? "");
}

export type ReorderItem = Extract<Item, { type?: "reorder" }>;

/**
 * «Ordena las palabras». Las fichas van sin mayúscula inicial ni signo final (el signo, `end`, se muestra aparte): así ninguna delata su lugar.
 * Se acepta el orden guardado y los otros que existen como oración del corpus (`alt_answers`); a veces el italiano admite uno más
 * («Sono venute solo cinquanta persone» / «Solo cinquanta persone sono venute»). Por eso, como al escribir, quien estudia
 * puede declarar «Mi orden también es correcto»: en la prueba de unidad gasta el comodín de la prueba.
 */
export function Reorder({ item, onAnswer }: { item: ReorderItem; onAnswer: (correct: boolean) => void }) {
  const [chosen, setChosen] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const [override, setOverride] = useState(false);
  const [byMe, setByMe] = useState(false);
  const run = useRun();
  const sentence = useSentenceOf((item as ReorderItem & { sentence_id?: string }).sentence_id);
  const budget = run.overrides;
  const built = chosen.map((i) => item.tokens[i]);
  const end = item.end ?? "";
  const same = (order: readonly string[]) => order.join(" ") === built.join(" ");
  /** Una ficha con coma («corridoio,») no la muestra si queda al final: el signo de cierre va solo. */
  const tidy = (t: string) => (end ? t.replace(/[,;]$/, "") : t);
  /** La oración como se escribe: primera letra en mayúscula y su signo de cierre. */
  const written = (order: readonly string[]) => { const t = tidy(order.join(" ")); return t.charAt(0).toUpperCase() + t.slice(1) + end; };
  const prompt = item.prompt_es.match(/^(.*?):\s*«(.+)»\.?$/); // «Ordena las palabras: «Es lo mismo.»» → consigna + frase en español
  const [judging, setJudging] = useState(false);
  const [refused, setRefused] = useState(false);   // la IA vio un error en tu orden
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const never = impossibleOrder(built, item.answer);
  const check = async () => {
    const mine = written(built), es = prompt?.[2];
    if (same(item.answer) || (item.alt_answers ?? []).some(same) || ((end === "?" || es) && sameClauses(built, item.answer) && gradeWrite(mine, [written(item.answer)], es).result === "ok") || (es && !never && aiAccepted(es).includes(mine))) { setResult(true); return; }
    // Las fichas son las correctas: solo cambia el orden, y a veces el italiano admite otro. Se pregunta antes de decir que no, unos segundos como mucho.
    if (es && !never && loadAi()) {
      setJudging(true);
      const opinion = checkCached(es, [written(item.answer)], mine).then((v) => v.verdict, () => "dudosa" as const);
      const said = await Promise.race([opinion, new Promise<"tarda">((r) => setTimeout(() => r("tarda"), AI_WAIT_MS))]);
      if (!alive.current) return;
      setJudging(false);
      if (said === "correcta") { rememberAiAccepted(es, mine); run.onOverride?.(); setOverride(true); }
      setRefused(said === "incorrecta");
    }
    setResult(false);
  };
  /** Son sus palabras en otro orden y la app no reconoce que sea imposible: no puede afirmar que esté mal (docs/loop/ronda-07-profesor.md, I3). */
  const unsure = result === false && !override && !refused && !never && oneBlockMoved(built, item.answer);
  /** «Vivo io a Osaka» vale, pero suena a énfasis: se dice, y se muestra la frase de siempre (docs/loop/ronda-18-disenador.md, G1). */
  const behind = result && end !== "?" ? [...built.join(" ").toLowerCase().matchAll(/(\p{L}+) (io|tu|lui|lei|noi|voi|loro)(?!\p{L})/gu)].map((m) => [m[1], m[2]]).find(([v, who]) => new RegExp(`(?<!\\p{L})${who} (?:\\p{L}+ ){0,2}${v}(?!\\p{L})`, "iu").test(item.answer.join(" "))) : undefined;
  return (
    <div className="item">
      <div className="ask">
        {prompt ? <><p className="eyebrow">{prompt[1]}</p><p className="es">{prompt[2]}</p></> : <p className="es">{item.prompt_es}</p>}
      </div>
      {result === null && <NewWords words={sentence?.new_words} />}
      {result === null && chosen.length > 0 && chosen.length < item.tokens.length && <p className="es-line">Úsalas todas: {item.tokens.length - chosen.length === 1 ? "falta 1" : `faltan ${item.tokens.length - chosen.length}`}.</p>}
      <p className="built" aria-label="Tu orden">
        {chosen.map((idx, pos) => {
          const chip = <button key={pos} type="button" lang="it" disabled={result !== null || judging} onClick={() => setChosen(chosen.filter((_, p) => p !== pos))}>{pos === item.tokens.length - 1 ? tidy(item.tokens[idx]) : item.tokens[idx]}</button>;
          // El signo va pegado a la última ficha: suelto, caía solo en otra línea (docs/loop/ronda-16-disenador.md, menor 1).
          return end && pos === chosen.length - 1 ? <span key={pos} className="lastchip">{chip}<span className="end" lang="it">{end}</span></span> : chip;
        })}
        {end && end !== "." && chosen.length === 0 && <span className="end" lang="it">{end}</span>}
      </p>
      <p className="bank">
        {item.tokens.map((t, i) => (
          <button key={i} type="button" lang="it" disabled={result !== null || chosen.includes(i)} onClick={() => setChosen([...chosen, i])}>{t}</button>
        ))}
      </p>
      {result === null ? (
        <div className="actions-bottom">
          <button type="button" className="primary block" disabled={chosen.length !== item.tokens.length || judging} onClick={() => void check()}>{judging ? "La IA está revisando tu orden…" : "Comprobar"}</button>
        </div>
      ) : (
        <Feedback orderOnly ok={result || override} mine={byMe} differs={unsure} taught={false} answer={result ? undefined : override ? written(built) : <Marked segs={orderSegs(written(item.answer), written(built))} />}
          said={result || override ? undefined : written(built)} speak={written(item.answer)} es={prompt?.[2]} codes={item.target_error_codes}
          extra={unsure ? (budget && budget.left <= 0
            ? <p><small>{budget.total > 0 ? "Ya usaste el comodín de esta prueba: aquí la respuesta cuenta como fallo." : "En esta prueba solo cuenta el orden guardado."}</small></p>
            : <p><button type="button" onClick={() => { budget?.use(); run.onOverride?.(); setByMe(true); setOverride(true); }}>Mi orden también es correcto</button><br />
              <small>A veces el italiano admite otro orden que no está guardado: tú decides.{budget ? ` Te queda ${budget.left} ${budget.left === 1 ? "comodín" : "comodines"} en esta prueba.` : ""}</small></p>) : override || (result && !same(item.answer)) ? <p><small>{behind && <>Con «{behind[1]}» detrás del verbo recalcas quién lo hace. </>}La frase guardada: <span lang="it">{written(item.answer)}</span></small></p> : undefined}
          onContinue={() => onAnswer(result || override)} />
      )}
    </div>
  );
}
