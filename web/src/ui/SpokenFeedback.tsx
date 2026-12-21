import type { Level } from "../state/correctionPrompt";
import type { Store } from "../state/store";
import { AiCorrection } from "./CorrectionPanel";
import { useTranscript } from "./WhatISaid";

/**
 * Habla libre (tareas orales, entrevista, examen oral): la app pasa tu grabación a texto y la IA la corrige como un texto libre, con
 * hasta 3 errores, por qué pasaron y cómo mejorarlos. Solo con la transcripción encendida (viene así; se apaga en Ajustes).
 */
export function SpokenFeedback({ audio, level, task, store }: { audio: Blob | null; level: Level; task: string; store: Store }) {
  const { on, state, retry } = useTranscript(audio);
  if (!on || !audio || !state) return null;
  if ("busy" in state) return <p className="note" role="status">Escuchando tu grabación…</p>;
  if ("error" in state) return <p role="alert" className="alert">{state.error} <button type="button" className="mini" onClick={retry}>Reintentar</button></p>;
  if (!state.text.trim()) return <p className="note">No entendí nada en la grabación: ¿se grabó tu voz?</p>;
  return (
    <div className="whatisaid">
      <p className="head">Lo que entendí de tu voz</p>
      <p lang="it">{state.text}</p>
      <p><small>La transcripción es una máquina: a veces oye mal o corrige sin querer. Si marca algo que no dijiste, puede ser eso.</small></p>
      <AiCorrection key={state.text} text={state.text} level={level} task={task} store={store} auto title="Lo que dijiste, corregido con IA" />
    </div>
  );
}
