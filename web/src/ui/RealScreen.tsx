import { useTopOn } from "./kit/useScrollTop";
import { useEffect, useState } from "react";
import type { ContentPack, Resource } from "../content/load";
import { currentView } from "../state/course";
import { moduleViews } from "../state/modules";
import { hub } from "../state/hub";
import { KIND_LABEL, LANG_LABEL, otherExternal, suggestExternal } from "../state/library";
import { finishExterna, undoExterna } from "../state/progress";
import { addDaySeconds, STRAND_LABEL, weekTotals } from "../state/strands";
import { localDate, type Store } from "../state/store";
import { EXTERNA_KEY, EXTERNA_MINUTES } from "../state/dayplan";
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
  const [opened, setOpened] = useState(false);   // primero se abre; registrar es lo que sigue
  const [done, setDone] = useState<{ before: boolean; week: number } | null>(null);   // si la fila de Hoy ya estaba hecha, y lo que suma la semana
  const [turn, setTurn] = useState(0);   // «Prefiero otro recurso» pasa al siguiente aquí mismo
  const [back] = useState(hub);
  useTopOn(!!done);
  useEffect(() => {
    void store.allUnits().then((u) => setOwn(currentView(moduleViews(pack.course, u).units)?.unit.level.replace("+", "") ?? "A1")).catch(() => setOwn("A1"));
  }, [pack, store]);
  if (own === null) return <main><p role="status">Cargando…</p></main>;
  const first: Resource | null = (id ? library.find((x) => x.id === id) : undefined) ?? suggestExternal(library, own, localDate(new Date()));
  const others = first ? otherExternal(library, own, first.id) : [], choices = first ? [first, ...others] : [], r = choices[turn % Math.max(1, choices.length)];
  if (!r) {
    return <main><p>No hay un recurso de italiano real para tu nivel en este momento.</p><p><a className="button" href="#/biblioteca">Ver todos los recursos</a></p></main>;
  }
  const finish = async () => {
    const now = new Date(), today = localDate(now), before = !!(await store.allDays()).find((d) => d.date === today)?.stepsDone?.includes(EXTERNA_KEY);
    await addDaySeconds(store, r.strand, minutes * 60);
    await finishExterna(store, now);
    setDone({ before, week: Math.round((weekTotals(await store.allDays(), today)[r.strand] ?? 0) / 60) });
  };
  const undo = async () => { if (!done) return; await undoExterna(store, r.strand, minutes * 60, done.before, new Date()); setDone(null); };
  if (done) {
    return (
      <main className="center fin">
        <h1>Registrado</h1>
        <p className="figure" style={{ justifyContent: "center" }}><b>+{minutes} min</b><span>de italiano real</span></p>
        <p role="status">Suman a «{STRAND_LABEL[r.strand]}»: llevas {done.week} min en los últimos 7 días.</p>
        <p><button type="button" className="link" onClick={() => void undo()}>Me equivoqué: deshacer</button></p>
        <div className="actions-bottom"><a className="button primary block" href={back.href}>{back.label}</a></div>
      </main>
    );
  }
  return (
    <main className="focus">
      <FocusHead progress={0} exitHref={back.href} />
      <p className="runner-meta">Italiano real · {minutes} min</p>
      <div className="item">
        <div className="ask">
          <p className="eyebrow">{turn % choices.length === 0 ? "Propuesta de hoy" : "Otra propuesta"}</p>
          <p className="es">{r.title}</p>
          <p className="es-line">{KIND_LABEL[r.kind]} · {LANG_LABEL[r.lang]} · {r.levels.join("–")}</p>
        </div>
        <p><strong>Qué hacer:</strong> {r.task}</p>
        {r.warning && <p className="note"><small>⚠ {r.warning}</small></p>}
        {opened && <p><a className="button block" href={r.url} target="_blank" rel="noopener noreferrer">Abrirlo otra vez ↗</a></p>}
        <p className="chips even">{others.length > 0 && <button type="button" onClick={() => { setTurn(turn + 1); setOpened(false); }}>Prefiero otro recurso</button>}<a className="button" href="#/biblioteca">Ver todos</a></p>
        <p style={{ marginBottom: 6 }}><small>¿Cuánto le dedicaste? Suma a «{STRAND_LABEL[r.strand]}».</small></p>
        <div role="group" aria-label="Minutos" className="minutes">{MINUTES.map((m) => <button key={m} type="button" className={minutes === m ? "level primary" : "level"} aria-pressed={minutes === m} onClick={() => setMinutes(m)}>{m} min</button>)}</div>
        <p><small>La app no es dueña de este contenido ni lo revisó un nativo.</small></p>
      </div>
      <div className="actions-bottom">
        {opened
          ? <button type="button" className="primary block" onClick={() => void finish()}>Hecho · registrar {minutes} min</button>
          : <>
              <a className="button primary block" href={r.url} target="_blank" rel="noopener noreferrer" onClick={() => setOpened(true)}>Abrir el recurso ↗</a>
              <button type="button" className="block" onClick={() => void finish()}>Ya lo hice · registrar {minutes} min</button>
            </>}
      </div>
    </main>
  );
}
