import { useEffect, useState } from "react";
import type { ContentPack } from "../content/load";
import { talkRounds, talkTopics } from "../state/fluency";
import { finishHablaDiaria } from "../state/progress";
import type { Store } from "../state/store";
import { TalkRun } from "./TalkRun";

/**
 * «Habla» del plan de Hoy: el tema de tu módulo, tres rondas con grabación (TalkRun). Sus segundos suman a «Fluidez» y al terminar la fila
 * queda hecha. Hablar fuera de la app (con una persona o con una IA) no se mide aquí.
 */
export function HablaDiariaScreen({ pack, store, moduleId }: { pack: ContentPack; store: Store; moduleId: string }) {
  const module = (pack.course.modules ?? []).find((m) => m.id === moduleId);
  const [done, setDone] = useState(false);
  useEffect(() => { if (done) window.location.hash = "#/"; }, [done]);
  if (!module) return <main><p>No encuentro ese módulo.</p><p><a className="button" href="#/">Volver a Hoy</a></p></main>;
  return (
    <TalkRun topics={talkTopics(module)} rounds={talkRounds(module.level)} store={store} exitHref="#/"
      onComplete={() => { void finishHablaDiaria(store, new Date()).then(() => setDone(true)); }} />
  );
}
