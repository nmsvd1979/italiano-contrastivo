import { useState } from "react";
import type { ContentPack } from "../content/load";
import { finishWriting } from "../state/progress";
import type { Store } from "../state/store";
import { useStrandTimer } from "./kit/useStrandTimer";
import { OwnText, OWN_TEXT_MIN_WORDS } from "./WriteScreen";

/** «Escribir» del plan de Hoy: un texto tuyo con el tema del módulo. Los sábados se vuelve a escribir sin mirar el anterior (la app no lo guarda). */
export function WriteTodayScreen({ pack, store, moduleId }: { pack: ContentPack; store: Store; moduleId: string }) {
  const module = (pack.course.modules ?? []).find((m) => m.id === moduleId);
  const [done, setDone] = useState(false);
  useStrandTimer(store, "salida");
  if (!module) return <main><p>No encuentro ese módulo.</p><p><a className="button" href="#/">Volver al camino</a></p></main>;
  return (
    <main>
      <p><a className="tap" href="#/" style={{ textDecoration: "none" }}>‹ Camino</a></p>
      <h1>Escribir</h1>
      <p><small>{module.title}. Escribe sin ayuda, corrige los tres errores que más te importen y vuelve a escribirlo. Si ya lo escribiste antes, hazlo de nuevo sin mirarlo.</small></p>
      <OwnText store={store} pack={pack} prompt_es={module.writing_es} message={module.writing_message} checklist={module.writing_check_es} find={module.writing_find} minWords={module.writing_min ?? OWN_TEXT_MIN_WORDS} onChecked={() => { void finishWriting(store, new Date()).then(() => setDone(true)); }} />
      {done && <div className="actions-bottom above-tabs"><a className="button primary block" href="#/">Hecho, volver al camino</a></div>}
    </main>
  );
}
