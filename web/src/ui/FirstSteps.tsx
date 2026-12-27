import { useEffect, useMemo, useState } from "react";
import { usePlayer } from "../audio/AudioContext";
import type { ContentPack, FirstStep, FirstSteps } from "../content/load";
import { chooseMinutes } from "../state/progress";
import { finishFirstPart, firstParts, firstRows, skipFirstSteps, VIDEO_PART } from "../state/firstSteps";
import { addDaySeconds } from "../state/strands";
import type { DayMinutes, Store, UnitProgress } from "../state/store";
import { DAY_OPTIONS } from "../state/weekplan";
import { HearRow } from "./HearRow";
import { FocusHead } from "./kit/FocusHead";
import { Icon } from "./kit/Icon";
import { SessionList, TimeBar } from "./kit/Sessions";
import { StreetScene } from "./kit/Street";
import { useStrandTimer } from "./kit/useStrandTimer";
import { stopSay, waitCurrentEnd } from "./speech";
import { isVideo, VideoRun } from "./VideoRun";

const videoOf = (pack: ContentPack) => (pack.links?.first && isVideo(pack.links.first) ? pack.links.first : undefined);
export const partsOf = (pack: ContentPack, first: FirstSteps) => firstParts(first, videoOf(pack));

/** «Camino» para quien empieza sin saber nada: ocupa el lugar del plan del módulo hasta terminar la etapa o saltarla. */
export function FirstStepsHome({ pack, store, first, progress, minutes, today, storeError, reload }: { pack: ContentPack; store: Store; first: FirstSteps; progress?: UnitProgress; minutes: DayMinutes; today: string; storeError?: string | null; reload: () => void }) {
  const parts = partsOf(pack, first), { rows, later } = firstRows(parts, progress, minutes, today);
  const next = rows.findIndex((r) => !r.done), total = rows.reduce((t, r) => t + r.minutes, 0), left = rows.reduce((t, r) => t + (r.done ? 0 : r.minutes), 0);
  const done = parts.filter((p) => progress?.done[p.id]).length;
  return (
    <main className="today">
      <StreetScene house={{ index: 0, lessons: parts.map((p) => (progress?.done[p.id] ? 2 : 0)), arches: [] }} />
      {storeError && <p role="alert" className="alert">{storeError}</p>}
      <div className="hero">
        <h1>Primeros pasos</h1>
        <p className="where"><span>Antes del módulo 1</span><span>{done} de {parts.length} partes hechas</span></p>
        <p className="legend">Para empezar sin saber nada: cómo suena, tus primeras palabras y tu primera conversación.</p>
      </div>
      <section aria-label="Tu plan de hoy">
        <h2>Tu plan de hoy</h2>
        <fieldset className="time">
          <legend>¿Cuánto tiempo tienes hoy?</legend>
          <div>{DAY_OPTIONS.map((o) => <button key={o.minutes} type="button" aria-pressed={minutes === o.minutes} onClick={() => { void chooseMinutes(store, o.minutes, new Date()).then(reload, reload); }}><b>{o.minutes} min</b></button>)}</div>
        </fieldset>
        <p className="tsum"><b>{total} min</b> en {rows.length} {rows.length === 1 ? "sesión" : "sesiones"}{left > 0 && left < total ? `, te quedan ${left}` : ""}</p>
        <TimeBar rows={rows} />
        {!later.length && total < minutes - 3 && <p className="legend">Son {minutes - total} min menos de los que elegiste: es todo lo que queda de esta etapa. Si te sobra tiempo, al terminar se abre el módulo 1.</p>}
        <SessionList label="Tu plan de hoy" rows={rows} next={next} />
        {later.length > 0 && <p><small>Después: {later.map((x) => x.title).join(", ")}. Lo que no alcances hoy no se acumula.</small></p>}
        <p><small>Los minutos son estimados.</small></p>
      </section>
      <section aria-label="Si ya sabes algo">
        <h2>¿Ya sabes algo de italiano?</h2>
        <p><button type="button" className="link" onClick={() => { void skipFirstSteps(store, new Date()).then(reload, reload); }}>Ya sé saludar y presentarme: ir al módulo 1</button></p>
        <p><a className="tap" href="#/ubicacion">Hacer la prueba para saber dónde empezar</a></p>
      </section>
      {next >= 0 && <div className="actions-bottom above-tabs"><a className="button primary block" href={rows[next].href}>{done ? "Seguir" : "Empezar"}: {rows[next].label}</a></div>}
    </main>
  );
}

/** Lista de la etapa (desde Practicar) o una de sus partes. */
export function FirstStepsScreen({ pack, store, part }: { pack: ContentPack; store: Store; part?: string }) {
  const first = pack.firstSteps, video = videoOf(pack);
  const [progress, setProgress] = useState<UnitProgress | undefined>();
  useEffect(() => { void store.getUnit("inicio").then(setProgress); }, [store]);
  if (!first) return <main><p>No encuentro esta parte.</p><p><a className="button" href="#/">Volver al camino</a></p></main>;
  const parts = partsOf(pack, first), lesson = first.lessons.find((l) => l.id === part);
  if (part === VIDEO_PART && video) return <VideoRun link={video} mode="video" place="Primeros pasos" back="#/" onDone={async (m) => { const now = new Date(); await finishFirstPart(store, parts, VIDEO_PART, now); await addDaySeconds(store, "entrada", m * 60); }} />;
  if (lesson) return <FirstLessonRun key={lesson.id} title={lesson.title} steps={lesson.steps} note={first.note_es} store={store} onDone={() => finishFirstPart(store, parts, lesson.id, new Date())} />;
  return (
    <main className="plain">
      <p><a className="tap" href="#/practicar" style={{ textDecoration: "none" }}>‹ Practicar</a></p>
      <h1>Primeros pasos</h1>
      <p>Lo que va antes del módulo 1. Puedes repetirlo cuando quieras.</p>
      <ul className="rows">{parts.map((p) => <li key={p.id}><a href={`#/primeros-pasos/${p.id}`}><span>{p.title}<small>{progress?.done[p.id] ? "Hecho. " : ""}{p.minutes} min</small></span></a></li>)}</ul>
      <p><small>{first.note_es}</small></p>
    </main>
  );
}

type Pick = Extract<FirstStep, { t: "pick" }>;
const ASK: Record<Pick["ask"], string> = { hear: "¿Qué palabra oyes?", read: "¿Qué significa?", sound: "¿Cómo suena?", say: "" };

function FirstLessonRun({ title, steps, note, store, onDone }: { title: string; steps: FirstStep[]; note: string; store: Store; onDone: () => Promise<void> }) {
  useStrandTimer(store, "foco");
  const [queue, setQueue] = useState(steps), [i, setI] = useState(0), [error, setError] = useState(false);
  useEffect(() => { try { window.scrollTo(0, 0); } catch { /* sin ventana */ } return () => stopSay(); }, [i]);
  const step = queue[i], end = i >= queue.length;
  /** Lo que se falla vuelve una vez al final: se cierra acertando, no viendo la respuesta. */
  const next = (missed = false) => { if (missed) setQueue([...queue, step]); setI(i + 1); };
  const finish = async () => { try { await onDone(); window.location.hash = "#/"; } catch { setError(true); } };
  return (
    <main className="focus">
      <FocusHead progress={i / queue.length} exitHref="#/" label={title} count={end ? undefined : `${i + 1} de ${queue.length}`} />
      {end ? (
        <>
          <h1>{title}: hecho</h1>
          <p>Lo que viste aquí vuelve a salir en las lecciones, así que no hace falta memorizarlo todo hoy.</p>
          <p><small>{note}</small></p>
          {error && <p role="alert" className="alert">No se pudo guardar. Inténtalo de nuevo.</p>}
          <div className="actions-bottom"><button type="button" className="primary block" onClick={() => void finish()}>Terminar</button></div>
        </>
      ) : step.t === "pick" ? <PickStep key={i} step={step} next={next} />
        : step.t === "dialog" ? <DialogStep key={i} step={step} next={next} />
        : step.t === "say" ? <SayStep key={i} step={step} next={next} />
        : <ShowStep key={i} step={step} next={next} />}
    </main>
  );
}

const Next = ({ onClick, children = "Seguir" }: { onClick: () => void; children?: string }) => <div className="actions-bottom"><button type="button" className="primary block" onClick={() => onClick()}>{children}</button></div>;

/** Letras, palabras o frases que se tocan para oírlas. */
function ShowStep({ step, next }: { step: Extract<FirstStep, { t: "sound" | "words" | "phrases" | "pair" }>; next: () => void }) {
  const total = step.t === "sound" ? step.groups.reduce((n, g) => n + g.words.length, 0) : step.t === "pair" ? step.sides.length : step.words.length;
  const [heard, setHeard] = useState<Set<string>>(new Set());
  const mark = (it: string) => () => setHeard((s) => new Set(s).add(it));
  const player = usePlayer();
  return (
    <>
      <h1>{step.title}</h1>
      {"text" in step && step.text && <p>{step.text}</p>}
      {step.t === "sound" && step.groups.map((g) => (
        <section key={g.as} className="sgroup">
          <h2>{g.head && <><span lang={/letra/.test(g.head) ? undefined : "it"}>{g.head}</span>: </>}{g.as}</h2>
          <ul className="slist">{g.words.map(([it, es, e, as]) => <li key={it}><HearRow it={it} es={es} emoji={e} as={as} onHeard={mark(it)} /></li>)}</ul>
        </section>
      ))}
      {(step.t === "words" || step.t === "phrases") && <ul className={step.t === "phrases" ? "slist long" : "slist"}>{step.words.map(([it, es, e]) => <li key={it}><HearRow it={it} es={es} emoji={e} onHeard={mark(it)} /></li>)}</ul>}
      {step.t === "pair" && (
        <div className="pairs">{step.sides.map(([who, it, es, e, hot]) => (
          <button key={it} type="button" aria-label={`Oír «${it}»: ${es}. ${who}`} onClick={() => { void player(it); mark(it)(); }}>
            <span className="emo" aria-hidden="true">{e}</span>
            <span><b>{who}</b><span lang="it" className="it">{it.split(hot)[0]}<em>{hot}</em>{it.split(hot)[1]}</span><small>{es}</small></span>
            <span className="hear"><Icon name="voz" /></span>
          </button>
        ))}</div>
      )}
      <p><small>{heard.size < total ? "Toca cada una para oírla y repítela en voz alta." : "Ya las oíste todas."}</small></p>
      <Next onClick={next} />
    </>
  );
}

function PickStep({ step, next }: { step: Pick; next: (missed?: boolean) => void }) {
  const player = usePlayer();
  const [picked, setPicked] = useState<number | null>(null), [mute, setMute] = useState(false);
  const hear = async () => { setMute((await player(step.it)) === "no_voice"); };
  useEffect(() => { if (step.ask !== "hear") return; const t = setTimeout(() => void hear(), 350); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ok = picked === step.answer, pics = step.options.every((o) => o[0]);
  const choose = (n: number) => { setPicked(n); if (step.ask !== "hear") void hear(); };
  const state = (n: number) => (picked === null ? undefined : n === step.answer ? "correct" : n === picked ? "wrong" : undefined);
  return (
    <>
      <h1>{step.prompt ?? ASK[step.ask]}</h1>
      {step.ask === "hear" && <button type="button" className="hear-again" onClick={() => void hear()}><span className="hear"><Icon name="voz" /></span>Oír otra vez</button>}
      {mute && step.ask === "hear" && <p role="status"><small>No hay audio disponible. La palabra es «<span lang="it">{step.it}</span>».</small></p>}
      {(step.ask === "read" || step.ask === "sound") && <p lang="it" className="big">{step.it}</p>}
      {pics
        ? <div className="pics">{step.options.map(([e, es], n) => <button key={es} type="button" aria-label={es} disabled={picked !== null} data-state={state(n)} onClick={() => choose(n)}><span aria-hidden="true">{e}</span></button>)}</div>
        : <ul className="options">{step.options.map(([, text], n) => <li key={text}><button type="button" lang={step.ask === "say" ? "it" : undefined} disabled={picked !== null} data-state={state(n)} onClick={() => choose(n)}>{text}</button></li>)}</ul>}
      {picked !== null && <div className="said" role="status" data-ok={ok}><b>{ok ? "Sí" : "No es esa"}</b><p>{step.why}</p>{!ok && <p><small>Vuelve a salir al final.</small></p>}</div>}
      {picked !== null && <Next onClick={() => next(!ok)} />}
    </>
  );
}

function DialogStep({ step, next }: { step: Extract<FirstStep, { t: "dialog" }>; next: () => void }) {
  const player = usePlayer(), [at, setAt] = useState<number | null>(null), [es, setEs] = useState(false), run = useMemo(() => ({ on: true }), []);
  useEffect(() => { run.on = true; return () => { run.on = false; }; }, [run]);
  const all = async () => {
    for (let k = 0; k < step.lines.length && run.on; k++) { setAt(k); if ((await player(step.lines[k][1])) === "superseded") break; await waitCurrentEnd(); await new Promise((r) => setTimeout(r, 350)); }
    if (run.on) setAt(null);
  };
  return (
    <>
      <h1>{step.title}</h1>
      <p><button type="button" disabled={at !== null} onClick={() => void all()}><Icon name="voz" />{at === null ? "Oír todo" : "Sonando…"}</button></p>
      <ul className="slist long">{step.lines.map(([who, it, tr], k) => <li key={k}><button type="button" className="srow" style={{ gridTemplateColumns: "56px minmax(0, 1fr) 44px", background: at === k ? "var(--accent-soft)" : undefined }} aria-label={`${who}: «${it}»`} disabled={at !== null} onClick={() => void player(it)}><small>{who}</small><span><span lang="it" className="it">{it}</span>{es && <small>{tr}</small>}</span><span className="hear"><Icon name="voz" /></span></button></li>)}</ul>
      <p><button type="button" className="link" aria-pressed={es} onClick={() => setEs(!es)}>{es ? "Ocultar el español" : "Ver en español"}</button></p>
      <Next onClick={next} />
    </>
  );
}

/** Oye, responde en voz alta y compara. No se graba ni se corrige: es el primer intento. */
function SayStep({ step, next }: { step: Extract<FirstStep, { t: "say" }>; next: () => void }) {
  const player = usePlayer(), [k, setK] = useState(0), [shown, setShown] = useState(false);
  const [hear, answer, hint] = step.turns[k];
  useEffect(() => { const t = setTimeout(() => void player(hear), 400); return () => clearTimeout(t); }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = () => { if (!shown) { setShown(true); void player(answer); return; } if (k + 1 < step.turns.length) { setShown(false); setK(k + 1); } else next(); };
  return (
    <>
      <h1>{step.title}</h1>
      {k === 0 && <p>{step.text}</p>}
      <p><small>Turno {k + 1} de {step.turns.length}. Marta dice:</small></p>
      <ul className="slist long"><li><HearRow key={hear} it={hear} es="Marta" /></li></ul>
      <h2 className="ask">{hint}</h2>
      {shown && <div className="said" role="status"><b>Puedes decir</b><ul className="slist long" style={{ margin: 0 }}><li><HearRow key={answer} it={answer} es="Repítelo imitando el ritmo" /></li></ul></div>}
      <Next onClick={go}>{shown ? "Seguir" : "Ya lo dije: comprobar"}</Next>
    </>
  );
}
