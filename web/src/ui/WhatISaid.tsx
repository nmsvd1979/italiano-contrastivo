import { useEffect, useState } from "react";
import { AiError, transcribeAudio, transcribeOn } from "../state/ai";
import { AiExplain } from "./AiExplain";
import { diffWords } from "./kit/diff";
import { Marked } from "./kit/Feedback";
import { detectErrors } from "../writing/detect";

/**
 * «Lo que dijiste»: al grabarte, la app pasa tu voz a texto (Whisper, en tu Worker), te muestra qué entendió frente al modelo y, si sabe
 * qué querías decir (`es`), la IA corrige esa frase: qué falló, por qué y cómo mejorarlo. Aparece sola si la transcripción está encendida
 * (viene encendida; se apaga en Ajustes). Whisper a veces oye mal o «corrige» al transcribir: la interfaz lo advierte.
 */
export type TranscriptState = { busy: true } | { text: string } | { error: string } | null;
/** Transcribe la grabación sola (si la transcripción está encendida) y deja reintentar si falla. */
export function useTranscript(audio: Blob | null): { on: boolean; state: TranscriptState; retry: () => void } {
  const [state, setState] = useState<TranscriptState>(null);
  const [attempt, setAttempt] = useState(0);
  const on = transcribeOn();
  useEffect(() => {
    if (!on || !audio) return;
    let alive = true;
    setState({ busy: true });
    transcribeAudio(audio).then((r) => { if (alive) setState({ text: r.text }); }, (e) => { if (alive) setState({ error: e instanceof AiError ? e.message : "No se pudo transcribir." }); });
    return () => { alive = false; };
  }, [audio, attempt]); // eslint-disable-line react-hooks/exhaustive-deps
  return { on, state, retry: () => setAttempt((n) => n + 1) };
}

/** Sin la IA la frase se practica igual: se avisa en pequeño, sin alarma y sin empujar el modelo fuera de la pantalla. */
export function TranscriptProblem({ error, retry }: { error: string; retry: () => void }) {
  return <p role="status" className="ai-off"><small>Tu voz no se pasó a texto; puedes seguir igual. {error}</small> <button type="button" className="mini" onClick={retry}>Reintentar</button></p>;
}

export function WhatISaid({ audio, model, es }: { audio: Blob; model: string; es?: string }) {
  const { on, state, retry } = useTranscript(audio);
  if (!on || !state) return null;
  if ("busy" in state) return <p className="note" role="status">Escuchando tu grabación…</p>;
  if ("error" in state) return <TranscriptProblem error={state.error} retry={retry} />;
  return (
    <div className="whatisaid">
      <p className="head">Lo que entendí de tu voz</p>
      <p lang="it">{state.text ? <Marked segs={diffWords(model, state.text)} /> : "(no entendí nada: ¿se grabó tu voz?)"}</p>
      {state.text && es ? <AiExplain es={es} refs={[model]} answer={state.text} />
        : detectErrors(state.text).filter((w) => w.code !== "ERR_PREP_ARTICLE_CONTRACTION").map((w, k) => <p key={k} className="why">Revisa «{w.found}»{w.suggestion ? <> → <span lang="it">{w.suggestion}</span></> : null}: {w.message}</p>)}
      <p><small>Lo marcado es lo que no coincide con el modelo. La transcripción es una máquina: a veces oye mal o corrige sin querer (por ejemplo, «a le» y «alle» le suenan igual).</small></p>
    </div>
  );
}
