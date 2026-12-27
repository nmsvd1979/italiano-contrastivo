import { Icon } from "./kit/Icon";
import type { ContentPack } from "../content/load";
import { isOptional, isPlaced, STEP_LABEL, stepsFor, summary, type UnitView } from "../state/course";
import { stepSeconds } from "../state/steps";
import { formatDuration, loadSamples } from "../state/timing";
import { hitoId, milestoneOpen } from "../state/milestone";
import { isPreview } from "../state/preview";
import { MODULE_STEP_LABEL, moduleSummary, type ModuleView } from "../state/modules";
import { houseOf, StreetRow } from "./kit/Street";

const ICON = { completed: "✓", current: "▶", locked: <Icon name="candado" /> } as const;

export function RouteScreen({ views, pack, hito, modules = [] }: { views: UnitView[]; pack: ContentPack; hito?: Record<string, { completed: boolean; best: number | null }>; modules?: ModuleView[] }) {
  const { done, total } = summary(views);
  const ms = moduleSummary(modules);
  const samples = loadSamples();
  const byModules = modules.length > 0;
  const hitoRow = (levelId: string) => {
    const mine = modules.filter((m) => m.module.level === levelId);
    const open = byModules ? (mine.length > 0 && mine.every((m) => m.state === "completed")) || isPreview() : milestoneOpen(pack, new Set(views.filter((v) => v.state === "completed").map((v) => v.unit.id)), levelId, isPreview());
    const h = hito?.[hitoId(levelId)];
    const state = h?.completed ? "completed" : open ? "current" : "locked";
    return (
      <li key={`hito-${levelId}`} className="mod-row" data-state={state}>
        <span className="n" aria-hidden="true">★</span>
        <span className="label">
          {open ? <a href={`#/hito/${levelId}`}><strong>Ensayo final de {levelId}</strong></a> : <strong>Ensayo final de {levelId}</strong>}
          <small>{h?.completed ? `Aprobado${h.best !== null ? ` (${Math.round(h.best * 100)} %)` : ""}` : open ? `Listo: preguntas, lecturas y hablar, de todo ${levelId}` : `Se abre al completar todos los módulos de ${levelId}`}</small>
        </span>
      </li>
    );
  };
  // Un solo botón grande: el del primer módulo en curso o, si no queda ninguno, el del examen (en modo de prueba todos están abiertos).
  const mainId = modules.find((m) => m.state === "current" && !m.aside)?.module.id;
  // El nivel en curso se ve abierto; los demás, plegados.
  // Con todos los módulos de un nivel hechos y su examen sin aprobar, lo que toca es ese examen: el nivel siguiente todavía está cerrado.
  const examLevel = pack.course.levels.find((l) => {
    const mine = modules.filter((m) => m.module.level === l.id);
    return l.milestone === true && mine.length > 0 && mine.every((m) => m.state === "completed") && !hito?.[hitoId(l.id)]?.completed;
  })?.id;
  const openLevel = modules.find((m) => m.state === "current" && !m.aside)?.module.level ?? examLevel ?? modules.find((m) => m.state !== "completed")?.module.level;
  /** La calle de un nivel, de tres en tres casas; debajo de cada una, su nombre. */
  const street = (mine: ModuleView[]) => Array.from({ length: Math.ceil(mine.length / 3) }, (_, k) => mine.slice(3 * k, 3 * k + 3)).map((group) => (
    <li key={group[0].module.id} className="street-block">
      <StreetRow houses={group.map(houseOf)} />
      <ul className="house-names">
        {group.map((m) => {
          const title = `${m.number}. ${m.module.title}`;
          const state = m.state === "completed" ? `Completado${m.byPlacement ? " (por la prueba de ubicación)" : ""}` : m.module.id === mainId ? "Vas aquí" : m.aside ? "Abierto, lo dejaste atrás" : m.state === "current" ? "En curso" : "";
          return (
            <li key={m.module.id} data-state={m.module.id === mainId ? "now" : m.state}>
              {m.state === "locked" ? <span>{title}<span className="sr"> · bloqueado</span></span> : <a href={`#/modulo/${m.module.id}`}>{title}</a>}
              {state && <small>{state}</small>}
            </li>
          );
        })}
      </ul>
    </li>
  ));
  /** Unidades de los niveles que aún no tienen módulos (A2, B1): misma fila compacta que los módulos. */
  const unitRow = (v: UnitView) => (
    <li key={v.unit.id} className="mod-row" data-state={v.state}>
      <span className="n" aria-hidden="true">{v.state === "completed" ? "✓" : "·"}</span>
      <span className="label">
        {v.state === "locked" ? <strong>{v.unit.title}</strong> : <a href={`#/unidad/${v.unit.id}`}><strong>{v.unit.title}</strong></a>}
        <small>
          {v.state === "completed" ? `Completada${isPlaced(v.progress) ? " (por una prueba, sin estudiarla)" : ""}`
            : v.state === "current" ? `${isOptional(v.unit) ? "Opcional, empieza cuando quieras" : "Siguiente"}: ${STEP_LABEL[v.next ?? "descubre"]}`
            : isOptional(v.unit) ? "Opcional: se abre al completar la anterior de este bloque" : "En construcción: se abre cuando termines el nivel anterior"}
        </small>
      </span>
    </li>
  );
  const main = modules.find((m) => m.module.id === mainId);
  return (
    <main className="route">
      <p><a className="tap" href="#/" style={{ textDecoration: "none" }}>‹ Camino</a></p>
      <h1>Todo el camino</h1>
      <div className="route-head">
        {byModules
          ? <p><b>{ms.done} de {ms.total} módulos completados en total</b> <small>({done} de {total} lecciones)</small></p>
          : <p>{done} de {total} lecciones completadas. Cada lección tiene varios pasos; la siguiente se abre cuando apruebas la prueba (80 % o más).</p>}
        <progress max={byModules ? ms.total : total} value={byModules ? ms.done : done} aria-label={byModules ? "Módulos completados" : "Unidades completadas"} />
      </div>
      {pack.course.levels.map((level) => {
        const units = views.filter((v) => v.unit.level === level.id);
        const planned = pack.course.planned.filter((p) => p.level === level.id);
        if (!units.length && !planned.length) return null;
        const hours = (
          <small>
            En la app hoy: {units.length} {units.length === 1 ? "lección" : "lecciones"}
            {units.length ? ` (${formatDuration(units.reduce((t, v) => t + stepsFor(v.unit).reduce((a, s) => a + stepSeconds(v.unit, s, pack, samples), 0), 0))} de pasos según tiempos supuestos que se ajustan a los tuyos; sin contar repasos)` : ""}.
            Referencia para llegar al nivel: {level.guided_hours} (Cambridge, para quien aprende inglés; no hay una cifra medida para hispanohablantes con italiano).
          </small>
        );
        const plannedRows = planned.length > 1 ? (
          <li className="mod-row" data-state="planned">
            <span className="n" aria-hidden="true">·</span>
            <details className="label"><summary>Temas sin lección propia ({planned.length})</summary><ul>{planned.map((p) => <li key={p.title}><strong>{p.title}</strong> <small>(próximamente)</small> <small>{p.reason}</small></li>)}</ul></details>
          </li>
        ) : planned.map((p) => (
          <li key={p.title} className="mod-row" data-state="planned">
            <span className="n" aria-hidden="true">·</span>
            <span className="label"><strong>{p.title}</strong> <small>(próximamente)</small><small>{p.reason}</small></span>
          </li>
        ));
        if (byModules) {
          const mine = modules.filter((m) => m.module.level === level.id);
          return (
            <section key={level.id} className="route-level">
              {(() => {
                const list = (
                  <ul className="mod-list">
                    {mine.length > 0 ? street(mine) : units.map(unitRow)}
                    {mine.length > 0 && level.milestone === true && hitoRow(level.id)}
                    {plannedRows}
                  </ul>
                );
                const doneHere = mine.filter((m) => m.state === "completed").length;
                if (!openLevel || level.id === openLevel) return <><h2>{level.title}</h2>{mine.length > 0 && <p className="legend">{doneHere} de {mine.length} módulos. Cada casa es un módulo; con todas las luces encendidas, está completo.</p>}{list}</>;
                return (
                  <details className="level-fold">
                    <summary><h2>{level.title}</h2><small>{mine.length ? `${doneHere} de ${mine.length} módulos` : units.length ? `${units.length} ${units.length === 1 ? "lección" : "lecciones"}` : "Próximamente"}</small></summary>
                    {list}
                  </details>
                );
              })()}
            </section>
          );
        }
        return (
          <section key={level.id}>
            <div className="level-head"><h2>{level.title}</h2></div>
            <p>{hours}</p>
            <ul className="path">
              {units.map((v) => (
                <li key={v.unit.id} data-state={v.state}>
                  <span className="node" aria-hidden="true">{ICON[v.state]}</span>
                  <span className="label">
                  {v.state === "locked" ? <strong>{v.unit.title}</strong> : <a href={`#/unidad/${v.unit.id}`}><strong>{v.unit.title}</strong></a>}
                  <small>
                    {v.state === "completed" ? `Completada${isPlaced(v.progress) ? " (por una prueba, sin estudiarla)" : ""}`
                      : v.state === "current" ? `${isOptional(v.unit) ? "Opcional, empieza cuando quieras" : "Siguiente"}: ${STEP_LABEL[v.next ?? "descubre"]} (${formatDuration(stepSeconds(v.unit, v.next ?? "descubre", pack, samples))}) · ${stepsFor(v.unit).filter((s) => v.progress.done[s]).length} de ${stepsFor(v.unit).length} pasos`
                      : isOptional(v.unit) ? "Opcional: se abre al completar la anterior de este bloque" : "Se abre al completar la anterior"}
                  </small>
                  </span>
                </li>
              ))}
              {level.id === "A1" && units.length > 0 && (() => {
                const doneIds = new Set(views.filter((v) => v.state === "completed").map((v) => v.unit.id));
                const open = milestoneOpen(pack, doneIds, "A1", isPreview());
                const h = hito?.[hitoId("A1")];
                return (
                  <li data-state={h?.completed ? "completed" : open ? "current" : "locked"}>
                    <span className="node" aria-hidden="true">{h?.completed || open ? "★" : <Icon name="candado" />}</span>
                    <span className="label">
                      {open ? <a href="#/hito/A1"><strong>Ensayo final de A1</strong></a> : <strong>Ensayo final de A1</strong>}
                      <small>{h?.completed ? `Aprobado${h.best !== null ? ` (${Math.round(h.best * 100)} %)` : ""}` : open ? "Listo: preguntas, lecturas y hablar, de todo A1" : "Se abre al completar todos los módulos de A1"}</small>
                    </span>
                  </li>
                );
              })()}
              {planned.length > 1 ? <li data-state="planned"><span className="node" aria-hidden="true">⋯</span><details className="label"><summary>Temas sin lección propia ({planned.length})</summary><ul>{planned.map((p) => <li key={p.title}><strong>{p.title}</strong> <small>(próximamente)</small><small>{p.reason}</small></li>)}</ul></details></li>
                : planned.map((p) => (
                <li key={p.title} data-state="planned">
                  <span className="node" aria-hidden="true">⋯</span>
                  <span className="label"><strong>{p.title}</strong> <small>(próximamente)</small><small>{p.reason}</small></span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {byModules && (
        <details className="how">
          <summary>Cómo funciona</summary>
          <p>Cada módulo es una situación: entras con un texto real, estudias sus lecciones, produces tú (hablas y escribes), ganas fluidez y cierras con una prueba (80 % o más).</p>
          {pack.course.levels.map((level) => {
            const units = views.filter((v) => v.unit.level === level.id);
            if (!units.length && !pack.course.planned.some((p) => p.level === level.id)) return null;
            return (
              <p key={level.id}><small>
                {level.title}. En la app hoy: {units.length} {units.length === 1 ? "lección" : "lecciones"}
                {units.length ? ` (${formatDuration(units.reduce((t, v) => t + stepsFor(v.unit).reduce((a, st) => a + stepSeconds(v.unit, st, pack, samples), 0), 0))} de pasos según tiempos supuestos que se ajustan a los tuyos; sin contar repasos)` : ""}.
                Referencia para llegar al nivel: {level.guided_hours} (Cambridge, para quien aprende inglés; no hay una cifra medida para hispanohablantes con italiano).
              </small></p>
            );
          })}
        </details>
      )}
      {!main && examLevel && (
        <div className="actions-bottom above-tabs">
          <a className="button primary block" href={`#/hito/${examLevel}`}>Seguir con el ensayo final de {examLevel}</a>
        </div>
      )}
      {main?.next && (
        <div className="actions-bottom above-tabs">
          <a className="button primary block" href={main.next !== "capsulas" ? `#/modulo/${main.module.id}/${main.next}` : `#/modulo/${main.module.id}`}>Seguir con {main.next === "capsulas" ? "las lecciones" : MODULE_STEP_LABEL[main.next]}</a>
        </div>
      )}
    </main>
  );
}
