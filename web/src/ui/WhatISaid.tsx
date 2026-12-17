import { useState } from "react";
import { AiError, transcribeAudio, transcribeOn } from "../state/ai";
import { diffWords } from "./kit/diff";
import { Marked } from "./kit/Feedback";
import { detectErrors } from "../writing/detect";

/**
 * «Ver lo que dije»: la transcripción de tu grabación (Whisper, en tu Worker) junto al modelo, con las diferencias marcadas.
 * Solo aparece si encendiste la transcripción en Ajustes. Whisper oye bien el italiano, pero a veces «corrige» al transcribir:
 * por eso la app no dice si lo tuyo está bien o mal; te muestra qué entendió (docs/whisper-medicion-2026-12-17.md).
 */
export function WhatISaid({ audio, model }: { audio: Blob; model: string }) {
  const [state, setState] = useState<{ busy: true } | { text: string } | { error: string } | null>(null);
  if (!transcribeOn()) return null;
  const run = async () => {
    setState({ busy: true });
    try { setState({ text: (await transcribeAudio(audio)).text }); }
    catch (e) { setState({ error: e instanceof AiError ? e.message : "No se pudo transcribir." }); }
  };
  if (!state) return <p><button type="button" onClick={() => void run()}>Ver lo que dije</button></p>;
  if ("busy" in state) return <p role="status">Escuchando tu grabación…</p>;
  if ("error" in state) return <p role="alert" className="alert">{state.error}</p>;
  return (
    <div>
      <p className="head">Lo que entendió la transcripción</p>
      <p lang="it">{state.text ? <Marked segs={diffWords(model, state.text)} /> : "(no entendió nada: ¿habló alguien?)"}</p>
      {detectErrors(state.text).filter((w) => w.code !== "ERR_PREP_ARTICLE_CONTRACTION").map((w, k) => <p key={k} className="why">Revisa «{w.found}»{w.suggestion ? <> → <span lang="it">{w.suggestion}</span></> : null}: {w.message}</p>)}
      <p><small>Lo marcado es lo que no coincide con el modelo. Es una máquina: a veces oye mal o corrige sin querer (por ejemplo, «a le» y «alle» le suenan igual).</small></p>
    </div>
  );
}
