import type { ContentPack } from "../content/load";
import { STEP_LABEL, stepsFor } from "../state/course";
import { MODULE_STEP_LABEL, MODULE_STEP_SECONDS, type ModuleNext, type ModuleStepId, type ModuleView, hablaMissing, salidaKey, salidaMissing, textosMissing } from "../state/modules";
import { stepSeconds } from "../state/steps";
import type { Strand } from "../state/strands";
import { formatDuration, loadSamples, type Samples } from "../state/timing";
import { ModuleMotif, toneOf } from "./kit/ModuleMotif";
import { Tag } from "./kit/Tag";
import { PartnerTalk } from "./PartnerTalk";
import { ModuleAudio } from "./ModuleAudio";
import type { Store } from "../state/store";

const STRAND_OF: Record<ModuleNext, Strand> = { entrada: "entrada", capsulas: "foco", textos: "entrada", salida: "salida", fluidez: "fluidez", cierre: "salida" };
const STATE_TEXT = { done: "hecho", current: "toca ahora", todo: "pendiente" } as const;

/** Qué hace el botón fijo del módulo: ir directo al paso que toca (el de la lección en curso, o el propio del módulo). Null si no hay nada que hacer ahora. */
export function moduleAction(view: ModuleView, pack: ContentPack, samples: Samples = {}): { href: string; label: string } | null {
  if (view.state !== "current" || !view.next) return null;
  if (view.next === "capsulas") {
    const u = view.units.find((x) => x.state === "current" && x.next);
    if (!u || !u.next) return null;
    return { href: `#/unidad/${u.unit.id}/${u.next}`, label: `${STEP_LABEL[u.next]} · ${formatDuration(stepSeconds(u.unit, u.next, pack, samples))}` };
  }
  return { href: `#/modulo/${view.module.id}/${view.next}`, label: `${MODULE_STEP_LABEL[view.next]} · ${formatDuration(MODULE_STEP_SECONDS[view.next as ModuleStepId])}` };
}

/** La primera unidad de sonidos (c y g): su módulo ofrece también la práctica de vocales y acento. */
const FIRST_SOUND_UNIT = "u18";

/** Un módulo: lo que sabrás hacer y sus etapas (Entrada, Lecciones, Textos reales si los tiene, Salida, Fluidez, Cierre) como línea de tiempo. */
export function ModuleScreen({ view, pack, store }: { view: ModuleView; pack: ContentPack; store?: Store }) {
  const { module } = view;
  const samples = loadSamples();
  const entry = (pack.readings ?? []).find((r) => r.id === module.entry_reading);
  const action = moduleAction(view, pack, samples);
  const part = (k: "habla" | "escritura") => !!view.progress.done[salidaKey(k)];
  const capsulesDone = view.units.filter((u) => u.progress.completed).length;
  const capsulesOpen = !!view.steps.find((x) => x.id === "capsulas")?.open; // sin la Entrada hecha (o con el módulo bloqueado) las lecciones aún no se pueden abrir
  return (
    <main className="module" data-tone={toneOf(view.index)}>
      <p><a className="tap" href="#/ruta" style={{ textDecoration: "none" }}>‹ Ruta</a></p>
      <header className="mhead">
        <ModuleMotif index={view.index} className="motif motif-bg" />
        <small>{module.level} · Módulo {view.number}</small>
        <h1>{module.title}</h1>
        <p>{view.state === "completed" ? "Módulo completado" : `${view.steps.filter((s) => s.done).length} de ${view.steps.length} etapas hechas`}</p>
      </header>
      {view.state === "locked" && <p role="status">Este módulo se abre cuando completes el anterior.</p>}
      <ol className="tl" aria-label="Etapas del módulo">
        {view.steps.map((s, k) => {
          const state = s.done ? "done" : view.next === s.id ? "current" : "todo";
          const closed = !s.open && !s.done && view.state !== "locked" && k > 0;   // todavía no se puede abrir: se dice qué falta
          const secs = s.id === "capsulas" ? 0 : MODULE_STEP_SECONDS[s.id as ModuleStepId];
          const head = (
            <span className="h">
              <b>{MODULE_STEP_LABEL[s.id]}<span className="sr"> · {STATE_TEXT[state]}</span></b>
              <Tag strand={STRAND_OF[s.id]} />
            </span>
          );
          return (
            <li key={s.id} className="st" data-state={state}>
              <span className="dot" aria-hidden="true">{state === "done" ? "✓" : ""}</span>
              <div className="body">
                {s.id !== "capsulas" && s.open
                  ? <a className="row" href={`#/modulo/${module.id}/${s.id}`}>{head}</a>
                  : <div className="row">{head}</div>}
                <small>{s.id === "capsulas" ? `${capsulesDone} de ${view.units.length} lecciones` : formatDuration(secs)}{s.done && s.id !== "capsulas" ? " · repetir" : ""}</small>
                {closed && <small>Se abre cuando termines «{MODULE_STEP_LABEL[view.steps[k - 1].id]}».</small>}
                {s.id === "entrada" && entry && <small lang="it">Texto: «{entry.title}»</small>}
                {s.id === "textos" && !s.done && <small>{(module.extra_readings ?? []).length - textosMissing(module, view.progress).length} de {(module.extra_readings ?? []).length} textos leídos</small>}
                {s.id === "salida" && !s.done && (
                  <small>{salidaMissing(module, view.progress).length === 0 ? "Listo." : `Falta: ${salidaMissing(module, view.progress).map((k) => (k === "habla" ? (hablaMissing(module, view.progress).length === 1 ? "una práctica hablada" : `${hablaMissing(module, view.progress).length} prácticas habladas`) : "un mensaje escrito tuyo")).join(" y ")}.`}
                    {part("habla") ? " Hablada ✓." : ""}{part("escritura") ? " Escrita ✓." : ""}</small>
                )}
                {s.id === "capsulas" && (
                  <ul className="caps">
                    {view.units.map((u) => {
                      const steps = stepsFor(u.unit);
                      const doneSteps = steps.filter((st) => u.progress.done[st]).length;
                      const canOpen = u.state === "completed" || (capsulesOpen && u.state === "current");
                      const isNow = canOpen && u.state === "current" && !!u.next;
                      const status = u.state === "completed" ? "Completada" : `${doneSteps} de ${steps.length} pasos hechos`;
                      return (
                        <li key={u.unit.id} data-state={canOpen ? u.state : "locked"}>
                          {canOpen
                            ? <a className="cap-title" href={isNow ? `#/unidad/${u.unit.id}/${u.next}` : `#/unidad/${u.unit.id}`}>{u.unit.title}</a>
                            : <span className="cap-title">{u.unit.title}<span className="sr"> · bloqueada</span></span>}
                          <span className="pips" role="img" aria-label={canOpen ? status : "Bloqueada"}>
                            {steps.map((st) => <i key={st} className={u.progress.done[st] || u.state === "completed" ? "d" : ""} />)}
                          </span>
                          {isNow && <a className="tap" href={`#/unidad/${u.unit.id}`}>Explicación</a>}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {module.gap_es && <p className="note"><small>⚠ Lo que le falta a este módulo: {module.gap_es}</small></p>}
      <details className="how">
        <summary>Al terminar sabrás</summary>
        <ul>{module.can_do_es.map((c) => <li key={c}>{c}</li>)}</ul>
      </details>
      {view.state !== "locked" && <p><a className="button block" href={`#/conversar/${module.id}`}>Conversar con la IA sobre esto (opcional)</a></p>}
      {view.state !== "locked" && module.units.includes(FIRST_SOUND_UNIT) && <p><a className="button block" href="#/acento">Vocales y acento: dónde cae el golpe de voz (opcional)</a></p>}
      {store && view.state !== "locked" && <PartnerTalk module={module} store={store} done={view.progress.done} doneUnits={view.units.filter((u) => u.state === "completed").length} />}
      {view.state !== "locked" && <ModuleAudio module={module} pack={pack} />}
      {view.progress.testBest !== null && <p><small>Mejor nota en la prueba de cierre: {Math.round(view.progress.testBest * 100)} %.</small></p>}
      {action && (
        <div className="actions-bottom above-tabs">
          <a className="button primary block" href={action.href}>Continuar · {action.label}</a>
        </div>
      )}
    </main>
  );
}

export type { ModuleNext };
