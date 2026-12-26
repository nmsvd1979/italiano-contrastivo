import type { ReactNode } from "react";
import type { ContentPack, ListeningLink } from "../content/load";
import { STEP_LABEL, stepsFor } from "../state/course";
import { MODULE_STEP_LABEL, MODULE_STEP_SECONDS, type ModuleNext, type ModuleStepId, type ModuleView, hablaMissing, audioKey, linksHeard, salidaKey, salidaMissing, textosMissing } from "../state/modules";
import { stepSeconds } from "../state/steps";
import type { Strand } from "../state/strands";
import { formatDuration, loadSamples, type Samples } from "../state/timing";
import { moduleTeaches } from "../state/phraseLesson";
import { toneOf } from "./kit/tone";
import { houseOf, StreetScene } from "./kit/Street";
import { Tag } from "./kit/Tag";
import { ModuleAudio } from "./ModuleAudio";

const STATE_TEXT = { done: "hecho", current: "toca ahora", todo: "pendiente" } as const;

/** Qué hace el botón fijo del módulo: ir directo al paso que toca (el de la lección en curso, o el propio del módulo). Null si no hay nada que hacer ahora. */
export function moduleAction(view: ModuleView, pack: ContentPack, samples: Samples = {}): { href: string; label: string } | null {
  if (view.state !== "current" || !view.next) return null;
  if (view.next === "capsulas") {
    const u = view.units.find((x) => x.state === "current" && x.next);
    if (!u || !u.next) return null;
    return { href: `#/unidad/${u.unit.id}/${u.next}`, label: `${STEP_LABEL[u.next]}, ${formatDuration(stepSeconds(u.unit, u.next, pack, samples))}` };
  }
  return { href: `#/modulo/${view.module.id}/${view.next}`, label: `${MODULE_STEP_LABEL[view.next]}, ${formatDuration(MODULE_STEP_SECONDS[view.next as ModuleStepId])}` };
}

/** La primera unidad de sonidos (c y g): su módulo ofrece también la práctica de vocales y acento. */
const FIRST_SOUND_UNIT = "u18";

/** Enlaces externos del módulo: abren la pantalla «Escucha» (pasos y minutos), no la página directamente. */
function Links({ links, module, mode, done, open }: { links: ListeningLink[]; module: string; mode: "nuevo" | "video"; done: Partial<Record<string, string>>; open: boolean }) {
  return (
    <ul className="res">
      {links.map((l) => (
        <li key={l.id}>
          {open ? <a href={`#/escucha/${module}/${l.id}/${mode}/modulo`}>{l.title}</a> : <span>{l.title}</span>}
          <span className="mins">{done[audioKey(l.id)] ? (mode === "video" ? "Visto ✓" : "Oído ✓") : mode === "video" ? "Video" : "Pendiente"}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Un módulo como línea de tiempo: Entrada, Escucha real, Lecciones, Video y textos, Hablar y escribir, Con tu pareja, Soltura y Prueba final.
 * La escucha, el video y la pareja no abren ni cierran nada: la ruta obligatoria es la de `view.steps`. Pantalla aprobada el 2026-12-22.
 */
export function ModuleScreen({ view, pack }: { view: ModuleView; pack: ContentPack }) {
  const { module, progress } = view;
  const samples = loadSamples();
  const entry = (pack.readings ?? []).find((r) => r.id === module.entry_reading);
  const action = moduleAction(view, pack, samples);
  const links = pack.links?.modules[module.id];
  const script = pack.partnerScripts?.modules[module.id];
  const locked = view.state === "locked";
  const capsulesDone = view.units.filter((u) => u.progress.completed).length;
  const capsulesOpen = !!view.steps.find((x) => x.id === "capsulas")?.open;   // sin la Entrada hecha (o con el módulo bloqueado) las lecciones aún no se pueden abrir
  const heard = links ? linksHeard(links.listen, progress) : 0, seen = links ? linksHeard(links.video, progress) : 0;
  const together = (progress.sessions ?? []).length;
  const core = (id: ModuleNext) => view.steps.find((s) => s.id === id);
  const stateOf = (id: ModuleNext) => { const s = core(id)!; return s.done ? "done" : view.next === id ? "current" : "todo"; };
  /** Si un paso obligatorio aún no se puede abrir, se dice qué falta. */
  const waits = (id: ModuleNext) => {
    const k = view.steps.findIndex((s) => s.id === id), s = view.steps[k];
    return !s.open && !s.done && !locked && k > 0 ? <small>Se abre cuando termines lo anterior.</small> : null;
  };
  const time = (id: ModuleStepId) => `${formatDuration(MODULE_STEP_SECONDS[id])}${core(id)?.done ? " · repetir" : ""}`;
  const texts = core("textos");
  const textCount = (module.extra_readings ?? []).length;
  const missing = salidaMissing(module, progress), talks = hablaMissing(module, progress).length;

  type Stage = { id: string; title: string; strand: Strand; state: "done" | "current" | "todo"; href?: string; body: ReactNode };
  const stages: (Stage | null)[] = [
    { id: "entrada", title: MODULE_STEP_LABEL.entrada, strand: "entrada", state: stateOf("entrada"), href: core("entrada")!.open ? `#/modulo/${module.id}/entrada` : undefined, body: <><small>{time("entrada")}</small>{entry && <small lang="it">«{entry.title}»</small>}</> },
    links ? { id: "escucha", title: "Escucha real", strand: "entrada", state: heard === links.listen.length ? "done" : "todo",   // «toca ahora» es uno solo: el paso del botón «Continuar»
      body: <><small>{heard} de {links.listen.length} {links.listen.length === 1 ? "audio" : "audios"} · se abren en internet</small><Links links={links.listen} module={module.id} mode="nuevo" done={progress.done} open={!locked} /></> } : null,
    { id: "capsulas", title: MODULE_STEP_LABEL.capsulas, strand: "foco", state: stateOf("capsulas"), body: (
      <>
        <small>{view.units.length} {view.units.length === 1 ? "lección" : "lecciones"} · {capsulesDone} {capsulesDone === 1 ? "completa" : "completas"}{core("capsulas")!.done && capsulesDone < view.units.length ? " · aprobaste la prueba final sin hacerlas todas" : ""}</small>
        {waits("capsulas")}
        <ul className="caps">
          {view.units.map((u) => {
            const steps = stepsFor(u.unit);
            const canOpen = u.state === "completed" || (capsulesOpen && u.state === "current");
            const isNow = canOpen && u.state === "current" && !!u.next;
            return (
              <li key={u.unit.id} data-state={canOpen ? u.state : "locked"}>
                {canOpen
                  ? <a className="cap-title" href={isNow ? `#/unidad/${u.unit.id}/${u.next}` : `#/unidad/${u.unit.id}`}>{u.unit.title}</a>
                  : <span className="cap-title">{u.unit.title}<span className="sr"> · bloqueada</span></span>}
                {isNow && <a className="tap" href={`#/unidad/${u.unit.id}`}>Explicación</a>}
                {u.state === "completed" ? <span className="mins"><span aria-hidden="true">✓</span><span className="sr">Completada</span></span>
                  : isNow ? <span className="mins">{steps.filter((st) => u.progress.done[st]).length} de {steps.length}</span> : null}
              </li>
            );
          })}
        </ul>
      </>
    ) },
    texts || links ? { id: "textos", title: links ? (texts ? "Video y textos" : "Video") : MODULE_STEP_LABEL.textos, strand: "entrada", state: texts ? stateOf("textos") : seen > 0 ? "done" : "todo", href: texts?.open ? `#/modulo/${module.id}/textos` : undefined, body: (
      <>
        {texts && <small>{texts.done ? "Textos para leer: hechos · repetir" : `Textos para leer: ${textCount - textosMissing(module, progress).length} de ${textCount}, dentro de este paso`}</small>}
        {texts && links && links.video.length > 0 && <small>Videos de internet:</small>}
        {texts && !texts.open && !texts.done && !locked && <small>Los textos se abren cuando termines lo anterior.</small>}
        {links && (links.video.length ? <Links links={links.video} module={module.id} mode="video" done={progress.done} open={!locked} /> : <small>{links.no_video_es}</small>)}
      </>
    ) } : null,
    { id: "salida", title: MODULE_STEP_LABEL.salida, strand: "salida", state: stateOf("salida"), href: core("salida")!.open ? `#/modulo/${module.id}/salida` : undefined, body: (
      <>
        <small>{time("salida")}</small>
        {waits("salida")}
        {!core("salida")!.done && missing.length > 0 && <small>Falta: {missing.map((k) => (k === "habla" ? (talks === 1 ? "una práctica hablada" : `${talks} prácticas habladas`) : "un mensaje escrito")).join(" y ")}.{!missing.includes("habla") ? " Hablada ✓." : ""}{!missing.includes("escritura") ? " Escrita ✓." : ""}</small>}
      </>
    ) },
    script ? { id: "pareja", title: "Con tu pareja", strand: "salida", state: together ? "done" : "todo", body: (
      <><small>30 min por semana · {together ? `${together} ${together === 1 ? "sesión hecha" : "sesiones hechas"}` : "guion listo"}</small>{!locked && <a className="button" href={`#/pareja/${module.id}`}>Ver el guion</a>}</>
    ) } : null,
    { id: "fluidez", title: MODULE_STEP_LABEL.fluidez, strand: "fluidez", state: stateOf("fluidez"), href: core("fluidez")!.open ? `#/modulo/${module.id}/fluidez` : undefined, body: <><small>Escúchalo y cuéntalo, tres veces cada uno · {time("fluidez")}</small>{waits("fluidez")}</> },
    { id: "cierre", title: MODULE_STEP_LABEL.cierre, strand: "salida", state: stateOf("cierre"), href: core("cierre")!.open ? `#/modulo/${module.id}/cierre` : undefined, body: <><small>{time("cierre")}</small>{waits("cierre")}</> },
  ];
  const t = moduleTeaches(module, pack);
  const teaches = [t.words > 0 && `${t.words} palabras`, t.phrases > 0 && `${t.phrases} frases clave`, `${t.capsules} ${t.capsules === 1 ? "lección" : "lecciones"}`].filter(Boolean).join(", ");
  const shown = stages.filter((s): s is Stage => !!s);
  return (
    <main className="module" data-tone={toneOf(view.index)}>
      <StreetScene house={houseOf(view)} />
      <p><a className="tap" href="#/ruta" style={{ textDecoration: "none" }}>‹ Todo el camino</a></p>
      <header className="mhead">
        <small>{module.level} · Módulo {view.number}</small>
        <h1>{module.title}</h1>
        <p>{view.state === "completed" ? "Módulo completado" : `${shown.filter((s) => s.state === "done").length} de ${shown.length} etapas hechas`}{links ? ` · ${links.weeks} ${links.weeks === 1 ? "semana" : "semanas"}` : ""}</p>
        <p className="teaches">Aquí aprendes: {teaches}.</p>
      </header>
      {locked && <p role="status">Este módulo se abre cuando completes el anterior.</p>}
      <ol className="tl" aria-label="Etapas del módulo">
        {shown.map((s) => {
          const head = <span className="h"><b>{s.title}<span className="sr"> · {STATE_TEXT[s.state]}</span></b><Tag strand={s.strand} /></span>;
          return (
            <li key={s.id} className="st" data-state={s.state}>
              <span className="dot" aria-hidden="true">{s.state === "done" ? "✓" : ""}</span>
              <div className="body">
                {s.href ? <a className="row" href={s.href}>{head}</a> : <div className="row">{head}</div>}
                {s.body}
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
      {links && links.help.length > 0 && (
        <details className="how">
          <summary>¿No entiendes una regla?</summary>
          <ul className="res">{links.help.map((l) => <li key={l.id}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.title} ↗</a><span className="mins">En español</span></li>)}</ul>
        </details>
      )}
      {links && (
        <details className="how">
          <summary>¿Sin internet?</summary>
          <p>Sigue con las lecciones y el audio de la app. La escucha real queda pendiente y no bloquea lo demás.</p>
          {!locked && <ModuleAudio module={module} pack={pack} />}
        </details>
      )}
      {!locked && !links && <ModuleAudio module={module} pack={pack} />}
      {!locked && <p><a className="button block" href={`#/conversar/${module.id}`}>Conversar con la IA sobre esto (opcional)</a></p>}
      {!locked && module.units.includes(FIRST_SOUND_UNIT) && <p><a className="button block" href="#/acento">Vocales y acento: dónde cae el golpe de voz (opcional)</a></p>}
      {progress.testBest !== null && <p><small>Mejor nota en la prueba final: {Math.round(progress.testBest * 100)} %.</small></p>}
      {action && (
        <div className="actions-bottom above-tabs">
          <a className="button primary block" href={action.href}>Seguir con {action.label}</a>
        </div>
      )}
    </main>
  );
}

export type { ModuleNext };
