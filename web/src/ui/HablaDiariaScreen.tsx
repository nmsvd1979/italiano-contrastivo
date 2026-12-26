import { useTopOn } from "./kit/useScrollTop";
import { useEffect, useState } from "react";
import type { ContentPack } from "../content/load";
import { talkRounds, talkTopics } from "../state/fluency";
import { finishHablaDiaria } from "../state/progress";
import type { Store } from "../state/store";
import { TalkRun } from "./TalkRun";

/**
 * «Habla» del plan de Hoy: el tema de tu módulo, tres rondas con grabación (TalkRun). Sus segundos suman a «Fluidez» y al terminar la fila
 * queda hecha. Los temas se abren a medida que terminas las lecciones del módulo: no te pide hablar de lo que aún no viste.
 * Hablar fuera de la app (con una persona o con una IA) no se mide aquí.
 */
export function HablaDiariaScreen({ pack, store, moduleId }: { pack: ContentPack; store: Store; moduleId: string }) {
  const module = (pack.course.modules ?? []).find((m) => m.id === moduleId);
  const [done, setDone] = useState(false);
  useTopOn(done);
  const [doneUnits, setDoneUnits] = useState<number | null>(null);
  useEffect(() => { if (done) window.location.hash = "#/"; }, [done]);
  useEffect(() => {
    void store.allUnits().then((all) => { const mine = new Set(module?.units ?? []); setDoneUnits(all.filter((u) => u.completed && mine.has(u.unitId)).length); });
  }, [store, module]);
  if (!module) return <main><p>No encuentro ese módulo.</p><p><a className="button" href="#/">Volver al camino</a></p></main>;
  if (doneUnits === null) return <p>Cargando…</p>;
  return (
    <TalkRun topics={talkTopics(module, doneUnits)} rounds={talkRounds(module.level)} store={store} exitHref="#/"
      onComplete={() => { void finishHablaDiaria(store, new Date()).then(() => setDone(true)); }} />
  );
}
