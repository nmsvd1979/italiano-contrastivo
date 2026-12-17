import { useEffect, useState } from "react";
import type { ContentPack, Resource } from "../content/load";
import { currentView } from "../state/course";
import { moduleViews } from "../state/modules";
import { KIND_LABEL, LANG_LABEL, suggestExternal } from "../state/library";
import { finishExterna } from "../state/progress";
import { addDaySeconds, STRAND_LABEL } from "../state/strands";
import { localDate, type Store } from "../state/store";
import { EXTERNA_MINUTES } from "../state/dayplan";
import { FocusHead } from "./kit/FocusHead";

const MINUTES = [5, 10, 20, 30];

/**
 * «Italiano real» del plan de Hoy: un recurso para oír o leer, con qué hacer y el enlace. Al registrar los minutos vuelves a Hoy, y la fila
 * queda hecha. Sin recurso de tu nivel (o sin recurso elegido) lo dice y te manda al catálogo de Práctica extra.
 */
export function RealScreen({ pack, store, id }: { pack: ContentPack; store: Store; id?: string }) {
  const library = pack.library ?? [];
  const [own, setOwn] = useState<string | null>(null);
  const [minutes, setMinutes] = useState(EXTERNA_MINUTES);
  useEffect(() => {
    void store.allUnits().then((u) => setOwn(currentView(moduleViews(pack.course, u).units)?.unit.level.replace("+", "") ?? "A1")).catch(() => setOwn("A1"));
  }, [pack, store]);
  if (own === null) return <main><p role="status">Cargando…</p></main>;
  const r: Resource | null = (id ? library.find((x) => x.id === id) : undefined) ?? suggestExternal(library, own, localDate(new Date()));
  if (!r) {
    return <main><p>No hay un recurso de italiano real para tu nivel en este momento.</p><p><a className="button" href="#/practicar">Ver todos en Práctica extra</a></p></main>;
  }
  const finish = async () => {
    await addDaySeconds(store, r.strand, minutes * 60);
    await finishExterna(store, new Date());
    window.location.hash = "#/";
  };
  return (
    <main className="focus">
      <FocusHead progress={0} exitHref="#/" />
      <p className="runner-meta">Italiano real · {EXTERNA_MINUTES} min</p>
      <div className="item">
        <div className="ask">
          <p className="eyebrow">Propuesta de hoy</p>
          <p className="es">{r.title}</p>
          <p className="es-line">{KIND_LABEL[r.kind]} · {LANG_LABEL[r.lang]} · {r.levels.join("–")}</p>
        </div>
        <p><strong>Qué hacer:</strong> {r.task}</p>
        {r.warning && <p className="note"><small>⚠ {r.warning}</small></p>}
        <p><a className="button block" href={r.url} target="_blank" rel="noopener noreferrer">Abrir el recurso ↗</a></p>
        <p><small>¿Cuánto le dedicaste? Suma a «{STRAND_LABEL[r.strand]}».</small></p>
        <div role="group" aria-label="Minutos" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{MINUTES.map((m) => <button key={m} type="button" className={minutes === m ? "level primary" : "level"} aria-pressed={minutes === m} onClick={() => setMinutes(m)}>{m} min</button>)}</div>
        <p><small>La app no es dueña de este contenido ni lo revisó un nativo.</small></p>
      </div>
      <div className="actions-bottom">
        <button type="button" className="primary block" onClick={() => void finish()}>Hecho · registrar {minutes} min y volver a Hoy</button>
      </div>
    </main>
  );
}
