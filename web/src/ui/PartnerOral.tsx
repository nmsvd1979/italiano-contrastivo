import { useTopOn } from "./kit/useScrollTop";
import { useRef, useState } from "react";
import type { SpeakingTask } from "../content/load";
import { PARTNER_RUBRIC_IT, type Oral } from "../state/milestone";
import { addDaySeconds } from "../state/strands";
import type { Store } from "../state/store";
import { SpeakClock } from "./kit/ExamClock";

const POINTS = ["No", "In parte", "Sì"];

/** Parte oral del examen con tu pareja: hace las preguntas (tú no las ves antes) y valora con cuatro criterios. Unos 10 minutos de los 30 de la semana. */
export function PartnerOral({ task, store, onDone, onExit }: { task: SpeakingTask; store: Store; onDone: (o: Oral) => void; onExit: () => void }) {
  const [phase, setPhase] = useState<"intro" | "talk" | "rate">("intro");
  const [points, setPoints] = useState<(number | null)[]>(PARTNER_RUBRIC_IT.map(() => null));
  useTopOn(phase);
  const started = useRef(0);
  const ready = points.every((p) => p !== null);
  if (phase === "intro") {
    return (
      <main className="focus pair">
        <h1>Hablar con tu pareja</h1>
        <p>{task.intro_es}</p>
        <p>No leas las preguntas: pásale el teléfono a tu pareja, que las hará en voz alta y al final marcará cómo te fue.</p>
        <div className="actions-bottom"><button type="button" className="primary block" onClick={() => { started.current = Date.now(); setPhase("talk"); }}>Ya tiene el teléfono</button></div>
        <p><button type="button" className="link" onClick={onExit}>‹ Volver</button></p>
      </main>
    );
  }
  if (phase === "talk") {
    return (
      <main className="focus pair" lang="it">
        <h1>{task.title}</h1>
        <div lang="es"><SpeakClock startedAt={started.current} targetMinutes={task.minutes} /></div>
        <p>Fai queste domande una alla volta. Puoi ripetere, ma non correggere e non suggerire.</p>
        <ol className="howto">{task.questions.map((q) => <li key={q.it}>{q.it}</li>)}</ol>
        <div className="actions-bottom"><button type="button" className="primary block" onClick={() => { void addDaySeconds(store, "salida", Math.min(20 * 60, Math.round((Date.now() - started.current) / 1000))); setPhase("rate"); }}>Abbiamo finito</button></div>
      </main>
    );
  }
  return (
    <main className="focus pair" lang="it">
      <h1>Com'è andata?</h1>
      <p>Rispondi con sincerità: serve a capire che cosa ripassare.</p>
      {PARTNER_RUBRIC_IT.map((c, i) => (
        <fieldset key={c} className="time"><legend>{c}</legend><div>{POINTS.map((label, v) => <button key={label} type="button" aria-pressed={points[i] === v} onClick={() => setPoints((x) => x.map((o, k) => (k === i ? v : o)))}>{label}</button>)}</div></fieldset>
      ))}
      <div className="actions-bottom"><button type="button" className="primary block" disabled={!ready} onClick={() => onDone({ checked: points.reduce<number>((n, p) => n + (p ?? 0), 0), total: PARTNER_RUBRIC_IT.length * 2, by: "pareja", zero: points.some((p) => p === 0) })}>Salva</button></div>
    </main>
  );
}
