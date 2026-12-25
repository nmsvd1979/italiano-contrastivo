import { useState } from "react";
import type { ContentPack, PackSentence, Unit } from "../content/load";
import { ownTextProblem, PROBLEM_ES } from "../state/ownText";
import { ownNotes } from "../state/ownNotes";
import type { Store } from "../state/store";
import { AiCorrection } from "./CorrectionPanel";
import { RuleCard } from "./kit/RuleCard";
import { italianOf, nearOf, tongueOf } from "./kit/RulesContext";
import { FocusHead } from "./kit/FocusHead";
import { SpeakButton } from "./SpeakButton";

export const DILO_MIN_WORDS = 4;
/** «Escribe dos palabras: una que suene…» se cumple con dos (docs/loop/ronda-10-profesor.md, I4). */
export const minWordsFor = (say?: string | null): number => (/^Escribe dos palabras/.test(say ?? "") ? 2 : DILO_MIN_WORDS);
const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

/** Dos frases de la lección, cortas, como modelo para comparar DESPUÉS de escribir (antes sería copiar). */
export function diloModels(unit: Unit, pack: ContentPack): PackSentence[] {
  const byId = new Map(pack.sentences.map((s) => [s.id, s]));
  const reserved = new Set([...unit.parts.prueba, ...(unit.parts.reserva ?? [])]);   // lo de la prueba no se muestra antes
  return [...new Set([...unit.parts.descubre, ...unit.parts.practica])].filter((id) => !reserved.has(id)).map((id) => byId.get(id))
    .filter((s): s is PackSentence => !!s && !!s.es).sort((a, b) => a.it.length - b.it.length).slice(0, 2);
}

/**
 * «Ahora tú»: antes de la prueba, la persona dice algo suyo con lo de la lección. Hasta la ronda 1 del loop, dentro de una lección solo se
 * traducían frases dadas y lo propio llegaba al final del módulo (docs/loop/ronda-00-profesor.md, mejora 1). Nadie califica este paso:
 * se compara con un modelo y, si se quiere, lo revisa la IA (que no es un nativo y puede equivocarse).
 */
export function DiloStep({ unit, pack, store, exitHref, onFinish }: { unit: Unit; pack: ContentPack; store: Store; exitHref: string; onFinish: () => void }) {
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const models = unit.card?.model ? [{ id: "model", ...unit.card.model }] : diloModels(unit, pack);
  const level = (unit.level.slice(0, 2) === "A2" ? "A2" : unit.level.slice(0, 2) === "B1" ? "B1" : "A1") as "A1" | "A2" | "B1";
  const card = unit.card;
  const notes = sent ? ownNotes(text, pack.verbs, card?.trap, { codes: unit.codes, rows: card?.rows, tongue: tongueOf(pack), italian: italianOf(pack), near: nearOf(pack) }) : [];
  const task = card?.say ?? `Dos frases propias con el tema de la lección: ${unit.title}. ${unit.goal_es}`;
  const least = minWordsFor(card?.say);
  const check = () => {
    const p = ownTextProblem(text, pack);
    if (p === "español" || p === "irreconocible") { setProblem(PROBLEM_ES[p]); return; }
    setProblem(null);
    setSent(true);
  };
  return (
    <div className="dilo">
      <FocusHead progress={sent ? 1 : 0.5} exitHref={exitHref} />
      <h2>Ahora tú</h2>
      {card?.say
        ? <div className="ask"><p className="es">{card.say}</p></div>
        : <><p>Escribe <strong>dos frases tuyas</strong>, en italiano, con lo de esta lección.</p><p className="es-line">{unit.goal_es}</p></>}
      {!sent && (
        <details className="ficha">
          <summary><strong>Recordar la regla</strong></summary>
          <RuleCard card={card} text={unit.explanation_es} />
        </details>
      )}
      <textarea lang="it" rows={4} value={text} readOnly={sent} autoCapitalize="sentences" autoCorrect="off" spellCheck={false} aria-label="Tus frases en italiano"
        placeholder="Scrivi qui…" onChange={(e) => { setText(e.target.value); setProblem(null); }} />
      {problem && <p role="alert" className="alert">{problem}</p>}
      {!sent && <p><small>{text.trim() && words(text) < least ? `Escribe al menos ${least} palabras para seguir.` : "Nadie te pone nota aquí. Después comparas con un modelo."}</small></p>}
      {sent && (
        <section aria-label="Modelo">
          {notes.length > 0 && <div className="note retry" role="status"><strong>Fíjate en esto:</strong><ul>{notes.map((n) => <li key={n}>{n}</li>)}</ul><p><button type="button" onClick={() => setSent(false)}>Corregir mi frase</button></p></div>}
          {notes.length === 0 && <p role="status"><small>La app no vio ninguno de los errores que conoce, pero no revisa toda la frase.</small></p>}
          <h3>Compara con un modelo</h3>
          <p><small>No hay una sola respuesta. Mira si usaste la forma de la lección como aquí:</small></p>
          <ul className="models">
            {models.map((m) => (
              <li key={m.id}><p className="big" lang="it">{m.it}</p><p className="es-line">{m.es}</p><SpeakButton text={m.it} /></li>
            ))}
          </ul>
          <AiCorrection text={text} level={level} task={task} store={store} seen={notes.length > 0} title="¿Quieres que la IA lo revise?" />
        </section>
      )}
      <div className="actions-bottom">
        {sent
          ? <button type="button" className="primary block" onClick={onFinish}>Seguir a la prueba</button>
          : <button type="button" className="primary block" disabled={words(text) < least} onClick={check}>Listo</button>}
      </div>
    </div>
  );
}
