import { Icon } from "./kit/Icon";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePlayer } from "../audio/AudioContext";
import type { ContentPack, Reading, RolePlay, Speaking, SpeakingTask } from "../content/load";
import { HITO, isExamTask } from "../state/milestone";
import { reveal as showIt } from "./kit/reveal";
import { fluencyReadings, PASSES } from "../state/fluency";
import { addedMinutes, cappedSeconds, EXTRA_LETTERS, missingBefore, type Rating, ratingSummary, rolesOf, spell, turnsOf, voicePrompt } from "../state/speaking";
import { addDaySeconds } from "../state/strands";
import type { Store } from "../state/store";
import { useRecorder } from "./recorder";
import { WhatISaid } from "./WhatISaid";
import { SpokenFeedback } from "./SpokenFeedback";
import { SaveRecording } from "./SaveRecording";
import { AgendaRun } from "./AgendaRun";
import { NoVoiceNote } from "./kit/NoVoiceNote";
import { clock, SpeakClock } from "./kit/ExamClock";
import { useBackCloses } from "./kit/useBackCloses";
import { useKeepInView } from "./kit/useKeepInView";
import { stopSay, waitCurrentEnd } from "./speech";

type View = { kind: "home" } | { kind: "agenda" } | { kind: "fluency"; reading: Reading } | { kind: "phrases" } | { kind: "roleplay"; rp: RolePlay } | { kind: "task"; task: SpeakingTask } | { kind: "alphabet" };

/**
 * Hablar: tres formas de practicar la voz sin pagar y sin que la app finja corregirte. (1) Juegos de roles con diálogos de libros abiertos: la
 * app dice la otra voz y tú respondes en voz alta desde el español. (2) Tareas orales del libro (hablar 1–3 minutos), con rúbrica y un encargo listo
 * para el modo de voz de una IA gratuita. (3) El alfabeto y deletrear tu nombre. Todo se autoevalúa; el tiempo suma a «Escribir y hablar».
 */
export function SpeakingScreen({ pack, store }: { pack: ContentPack; store: Store }) {
  const sp = pack.speaking;
  const [view, setView] = useState<View>({ kind: "home" });
  const [done, setDone] = useState<Set<string>>(new Set());
  useEffect(() => { store.allUnits().then((u) => setDone(new Set(u.filter((x) => x.completed).map((x) => x.unitId)))).catch(() => undefined); }, [store]);
  // Cada subpantalla se abre desde arriba y, al volver, la lista queda donde estaba (docs/loop/ronda-11-disenador.md, I1).
  const at = useRef(0), opened = useRef(false);
  const go = (v: View) => { at.current = window.scrollY; setView(v); };
  useLayoutEffect(() => {
    if (view.kind === "home" && !opened.current) return;
    opened.current = true;
    try { window.scrollTo(0, view.kind === "home" ? at.current : 0); } catch { /* sin ventana */ }
  }, [view]);
  const back = () => setView({ kind: "home" });
  useBackCloses(view.kind !== "home", back);
  if (!sp) return <main><h1>Hablar</h1><p role="status">Todavía no hay prácticas de habla cargadas.</p></main>;
  if (view.kind === "roleplay") return <RolePlayRun rp={view.rp} reading={(pack.readings ?? []).find((r) => r.id === view.rp.reading)!} store={store} onExit={back} />;
  if (view.kind === "task") return <TaskRun task={view.task} store={store} onExit={back} />;
  if (view.kind === "fluency") return <FluencyRun reading={view.reading} store={store} onExit={back} />;
  if (view.kind === "phrases" && sp.phrases) return <PhrasesPanel phrases={sp.phrases} onExit={back} />;
  if (view.kind === "alphabet") return <AlphabetPanel speaking={sp} onExit={back} />;
  if (view.kind === "agenda" && sp.agenda) return <AgendaRun store={store} agenda={sp.agenda} onExit={back} />;
  const fluent = fluencyReadings(pack, done);
  const titleOf = (id: string) => pack.course.units.find((u) => u.id === id)?.title ?? id;
  // Lista corta: lo que ya puedes hacer (las 4 más recientes) o, al empezar, las 3 primeras; el resto, plegado.
  const shortList = <T extends { id: string; after: string[] }>(xs: T[]) => {
    const ready = xs.filter((x) => missingBefore(x.after, done).length === 0);
    const shown = ready.length ? ready.slice(-4) : xs.slice(0, 3);
    return { shown, rest: xs.filter((x) => !shown.includes(x)) };
  };
  const rps = shortList(sp.roleplays), openTasks = sp.tasks.filter((t) => !isExamTask(t)), tks = shortList(openTasks);
  const hint = (after: string[]) => { const m = missingBefore(after, done); return m.length ? `Mejor después de: ${m.map(titleOf).join("; ")}.` : "Ya viste lo que necesita."; };
  return (
    <main>
      <p><a className="tap" href="#/practicar" style={{ textDecoration: "none" }}>‹ Practicar</a></p>
      <h1>Hablar</h1>
      <p>Oyes, hablas en voz alta y te autoevalúas. <strong>La app no mide tu pronunciación.</strong></p>
      <details className="how">
        <summary>Cómo funciona y de dónde sale el italiano</summary>
        <p>No se puede medir la pronunciación gratis en el teléfono: te escuchas, te comparas con el modelo y marcas cómo te fue. Lo que hables suma a «Escribir y hablar» en «Tu semana».</p>
        <p><small>{sp.note}</small></p>
      </details>
      {sp.agenda && (
        <>
          <h2>Decidir juntos</h2>
          <p><small>Como en la prueba oral: la otra persona dice qué días puede y tú propones uno en que puedan verse. Cambia cada vez.</small></p>
          <p><button type="button" className="block" onClick={() => go({ kind: "agenda" })}>¿Qué día nos vemos?</button></p>
        </>
      )}
      <h2>Conversar con la IA</h2>
      <p><small>Una charla libre en una situación del curso: la IA te contesta en italiano de tu nivel y te corrige cada mensaje. Escribes o hablas.</small></p>
      <p><a className="button block" href="#/conversar">Elegir una situación</a></p>
      <h2>Juegos de roles</h2>
      <p><small>Un diálogo real: la app dice una voz y tú respondes la otra, mirando solo el español.</small></p>
      {(() => {
        const row = (rp: (typeof sp.roleplays)[number]) => (
          <li key={rp.id}>
            <h3>{rp.title}</h3>
            <p><small>{rp.function_es} · {hint(rp.after)}</small></p>
            <p>{rp.goal_es}</p>
            <button type="button" onClick={() => go({ kind: "roleplay", rp })}>Practicar</button>
          </li>
        );
        return <>
          <ul className="library">{rps.shown.map(row)}</ul>
          {rps.rest.length > 0 && <details className="how"><summary>Ver todos los juegos de roles ({sp.roleplays.length})</summary><ul className="library">{rps.rest.map(row)}</ul></details>}
        </>;
      })()}
      <h2>Tareas orales</h2>
      <p><small>Hablar sin leer, de corrido, respondiendo preguntas del libro. Cuenta tu propio texto, no el de otro.</small></p>
      {(() => {
        const row = (t: (typeof sp.tasks)[number]) => (
          <li key={t.id}>
            <h3>{t.title}</h3>
            <p><small>{t.function_es} · ~{t.minutes} min · {hint(t.after)}</small></p>
            <button type="button" onClick={() => go({ kind: "task", task: t })}>Empezar</button>
          </li>
        );
        return <>
          <ul className="library">{tks.shown.map(row)}</ul>
          {tks.rest.length > 0 && <details className="how"><summary>Ver todas las tareas orales ({openTasks.length})</summary><ul className="library">{tks.rest.map(row)}</ul></details>}
        </>;
      })()}
      {sp.phrases && (
        <>
          <h2>{sp.phrases.title}</h2>
          <p>Cómo pedir una aclaración y ser cortés: «Come si dice...?», «Cosa vuol dire...?» y otras.</p>
          <p><button type="button" onClick={() => go({ kind: "phrases" })}>Ver las frases</button></p>
        </>
      )}
      <h2>Soltura: releer y reescuchar</h2>
      {fluent.length === 0
        ? <p><small>Aparecen aquí las lecturas de las lecciones que completes. La soltura se entrena con lo que ya entiendes.</small></p>
        : <><p><small>Tres pasadas de una lectura que ya conoces: despacio, normal y rápido, con cada vez menos apoyo.</small></p>
          {(() => {
            const row = (r: (typeof fluent)[number]) => <li key={r.id}><h3 lang="it">{r.title}</h3><button type="button" onClick={() => go({ kind: "fluency", reading: r })}>Empezar</button></li>;
            return <>
              <ul className="library">{fluent.slice(-4).map(row)}</ul>
              {fluent.length > 4 && <details className="how"><summary>Ver todas las lecturas ({fluent.length})</summary><ul className="library">{fluent.slice(0, -4).map(row)}</ul></details>}
            </>;
          })()}</>}
      <h2>Alfabeto y deletreo</h2>
      <p>Para decir «Come si scrive?» y que te entiendan al deletrear tu nombre.</p>
      <p><button type="button" onClick={() => go({ kind: "alphabet" })}>Abrir</button></p>
    </main>
  );
}

/** Juego de roles. `onComplete` se llama al terminar la última réplica (el módulo lo usa para marcar la Salida). */
export function RolePlayRun({ rp, reading, store, onExit, onComplete, exitLabel = "Volver a Hablar" }: { rp: RolePlay; reading: Reading; store: Store; onExit: () => void; onComplete?: (recorded: boolean) => void; exitLabel?: string }) {
  const turns = turnsOf(rp, reading);
  const roles = rolesOf(turns);
  const player = usePlayer();
  const [me, setMe] = useState<string[] | null>(null);
  const [i, setI] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const gaps = useRef<number[]>([]);
  const mark = useRef(Date.now());
  const voiced = useRef(new Set<number>());   // réplicas con grabación
  const again = useRef(0);   // cuántas veces repetiste un turno
  const logged = useRef(false);
  const rec = useRecorder();
  const [noMic, setNoMic] = useState(false);   // si el micrófono falla una vez, los demás turnos no obligan a intentarlo
  useEffect(() => { if (rec.problem) setNoMic(true); }, [rec.problem]);
  const turn = me ? turns[i] : undefined;
  const mine = !!turn && !!me?.includes(turn.speaker);
  useEffect(() => { // la otra voz habla sola al llegar su turno
    if (turn && !mine) void player(turn.sentence.it);
    return () => stopSay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, me]);
  const next = (repeat = false) => { gaps.current.push((Date.now() - mark.current) / 1000); mark.current = Date.now(); setReveal(false); if (rec.blob) voiced.current.add(i); rec.reset(); if (repeat) again.current += 1; else setI((x) => x + 1); };
  const restart = () => { gaps.current = []; voiced.current = new Set(); again.current = 0; logged.current = false; mark.current = Date.now(); setRatings([]); setReveal(false); setI(0); };
  const finished = me !== null && i >= turns.length;
  const now = useKeepInView<HTMLDivElement>(`${i}·${me === null}·${finished}`);
  useEffect(() => { if (finished || !i) window.scrollTo?.(0, 0); }, [finished, i]);
  useEffect(() => { // el tiempo de la vuelta suma una sola vez a «Escribir y hablar»
    if (finished && !logged.current) { logged.current = true; void addDaySeconds(store, "salida", cappedSeconds(gaps.current)); onComplete?.(voiced.current.size * 2 >= ratings.length); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished, store]);
  if (!me) {
    return (
      <main>
        <h1>{rp.title}</h1>
        <p>{rp.goal_es}</p>
        <p>¿Qué voz quieres decir tú? La otra la dice la app.</p>
        <ul className="options">{roles.map((r) => <li key={r[0]}><button type="button" onClick={() => { setMe(r); mark.current = Date.now(); }}>{r.join(" y después ")}</button></li>)}</ul>
        <p><small>{reading.authored ? "Diálogo y traducción escritos por la IA para esta app, sin revisar por un nativo." : `Diálogo de ${reading.source.book} (${reading.source.authors}), ${reading.source.license}. Traducción al español: IA, sin revisar por un nativo.`}</small></p>
        <p><button type="button" onClick={onExit}>‹ Volver</button></p>
      </main>
    );
  }
  if (finished) {
    const sum = ratingSummary(ratings);
    return (
      <main className="center">
        <h1>Listo</h1>
        <p>{voiced.current.size === 0 ? (ratings.length === 1 ? "Pasaste una frase sin grabarla" : `Pasaste ${ratings.length} frases sin grabar ninguna`) : ratings.length === 1 ? "Dijiste una frase" : `Dijiste ${ratings.length} frases`}: {sum.bien} bien y {sum.casi} casi{again.current > 0 ? `; repetiste ${again.current === 1 ? "una vez" : `${again.current} veces`}` : ""}. Es tu propia nota: la app no escuchó tu pronunciación.</p>
        <p><small>{addedMinutes(cappedSeconds(gaps.current))}</small></p>
        {sum.casi > 0 && <p>Hazlo otra vez, ahora o mañana: lo que salió «casi» es lo que más se gana repitiendo.</p>}
        <div className="actions-bottom" style={{ gap: 10 }}><button type="button" style={{ flex: 1 }} onClick={restart}>Hacerlo otra vez</button><button type="button" className="primary" style={{ flex: 2 }} onClick={onExit}>{exitLabel}</button></div>
      </main>
    );
  }
  const t = turn!;
  const past = turns.slice(0, i);   // lo ya dicho u oído queda a la vista, como en un chat
  return (
    <main className="rp-chat">
      <p className="back"><button type="button" className="link" onClick={() => { stopSay(); rec.reset(); onExit(); }}>‹ Salir del diálogo</button></p>
      <p className="runner-meta">Turno {i + 1} de {turns.length} · tú eres «{me.find((x) => x === t.speaker) ?? me[turns.slice(0, i + 1).some((x) => x.speaker === me[1]) ? 1 : 0]}»</p>
      <div className="reading chat rp-thread">
        {past.map((p, k) => (
          <div key={k} className={k === past.length - 1 ? "line" : "line past"} data-side={me.includes(p.speaker) ? "r" : "l"}>
            <span className="speaker">{me.includes(p.speaker) ? "Tú" : p.speaker}</span>
            <div className="bubble"><span lang="it" className="it">{p.sentence.it}</span><span className="es">{p.sentence.es}</span></div>
          </div>
        ))}
        <div className="rp-now" ref={now}>
        {!mine ? (
          <div className="line" data-side="l">
            <span className="speaker">{t.speaker}</span>
            <div className="bubble">
              <p className="rp-hear"><button type="button" onClick={() => void player(t.sentence.it)}><Icon name="voz" /> Escuchar otra vez</button></p>
              <details><summary>Ver el texto</summary><p lang="it" className="it">{t.sentence.it}</p><p className="es">{t.sentence.es}</p></details>
            </div>
          </div>
        ) : (
          <>
            <div className="line" data-side="r">
              <span className="speaker">Tú</span>
              <div className="bubble rp-cue">
                <p className="rp-label">Di en italiano</p>
                <p className="say">{t.sentence.es}</p>
              </div>
            </div>
            {reveal && (
              <div className="line" data-side="l" role="status">
                <span className="speaker">Modelo</span>
                <div className="bubble">
                  <p lang="it" className="it">{t.sentence.it}</p>
                  {rec.blob && <WhatISaid audio={rec.blob} model={t.sentence.it} es={t.sentence.es} />}
                  <p className="rp-hear"><button type="button" onClick={() => void player(t.sentence.it)}><Icon name="voz" /> Escuchar</button> <button type="button" aria-label="Escuchar más lento" onClick={() => void player(t.sentence.it, 0.7)}>Lento</button></p>
                </div>
              </div>
            )}
          </>
        )}
        </div>
      </div>
      <div className="actions-bottom">
        {!mine ? (
          <button type="button" className="primary block" onClick={() => next()}>Continuar</button>
        ) : !reveal ? (
          <div className="rp-dock">
            {rec.phase === "idle" && noMic && <button type="button" className="primary block" onClick={() => { setReveal(true); void player(t.sentence.it); }}>Ya lo dije · ver cómo se dice</button>}
            {rec.phase === "idle" && <button type="button" className={noMic ? "block" : "primary block"} onClick={() => { setNoMic(false); void rec.start(); }}><Icon name="mic" /> {noMic ? "Intentar grabarme" : "Grabarme"}</button>}
            {rec.phase === "recording" && <button type="button" className="primary block" onClick={rec.stop}>⏹ Terminar</button>}
            {rec.phase === "done" && (
              <>
                <p className="rp-note" role="status">{rec.problem ?? "Grabado."} {rec.url && <audio controls src={rec.url} aria-label="Tu grabación" />}</p>
                <button type="button" className="primary block" onClick={() => { setReveal(true); void player(t.sentence.it); }}>Ver cómo se dice</button>
              </>
            )}
            {rec.phase !== "done" && <p className="rp-note">Primero dilo tú: después verás y oirás cómo se dice.</p>}
          </div>
        ) : (
          <div className="rp-dock">
            <p className="rp-note">Compárate con el modelo. ¿Cómo te fue? «Otra vez» repite esta frase ahora.</p>
            <div className="rp-rate">
              {(["otra", "casi", "bien"] as const).map((r) => <button key={r} type="button" onClick={() => { if (r === "otra") { next(true); return; } setRatings((x) => [...x, r]); next(); }}>{r === "bien" ? "Bien" : r === "casi" ? "Casi" : "Otra vez"}</button>)}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

/**
 * Tarea oral. Cierra con lo que lograste y una sola cosa que repetir: antes «Ver mi resultado» devolvía a la lista sin mostrar nada
 * (docs/loop/ronda-14-disenador.md, I3). `onComplete` recibe cuántos puntos cumpliste; con `exam`, el resultado lo muestra el examen.
 */
export function TaskRun({ task, store, onExit, onComplete, exam, exitLabel = "Volver a Hablar" }: { task: SpeakingTask; store: Store; onExit: () => void; onComplete?: (checked: number, total: number, recorded: boolean) => void; exam?: boolean; exitLabel?: string }) {
  const player = usePlayer();
  const rec = useRecorder();
  useEffect(() => { try { window.scrollTo(0, 0); } catch { /* sin ventana */ } }, []);   // se abría a media página
  const [phase, setPhase] = useState<"prep" | "speak" | "check" | "result">("prep");
  useEffect(() => { if (phase === "check" || phase === "result") try { window.scrollTo(0, 0); } catch { /* sin ventana */ } }, [phase]);
  const [checks, setChecks] = useState<ReadonlySet<string>>(new Set());
  const [rubric, setRubric] = useState<Rubric>(RUBRIC3.map(() => null));
  const [sure, setSure] = useState(false);   // en el examen: con menos puntos de los que hacen falta se avisa antes de cerrar
  const [copied, setCopied] = useState<"ok" | "fail" | null>(null);
  const started = useRef(0);
  const [spokenSecs, setSpokenSecs] = useState(0);
  const prompt = voicePrompt(task);
  // Solo cuenta el tiempo que de verdad se grabó: antes sumaba al menos un minuto aunque no hablaras (diagnóstico 2026-12-17, G-2).
  const finish = async (recording: boolean) => {
    const secs = recording ? Math.min(task.minutes * 2 * 60, Math.round((Date.now() - started.current) / 1000)) : 0;
    setSpokenSecs(secs);
    if (secs > 0) await addDaySeconds(store, "salida", secs);
    setPhase("check");
  };
  const recorded = spokenSecs > 0, wanted = task.speak_min ?? task.minutes;
  const points = task.checklist_es.filter((c) => recorded || !/^Me escuch/.test(c));   // sin grabación no hay nada que escuchar
  const met = points.filter((c) => checks.has(c));
  const need = Math.ceil(points.length * HITO.PASS_ORAL);
  const short = recorded && spokenSecs < wanted * 60 * 0.6;
  if (phase === "result") {
    const weak = rubric.findIndex((v) => v !== null && v !== "Sí"), missed = points.find((c) => !checks.has(c));
    const next = weak >= 0 ? RUBRIC3_TIP[weak] : short ? "Alarga cada respuesta: añade un porqué o un detalle." : missed ? `Trabaja este punto: «${missed.replace(/\.$/, "")}».` : "Intenta hablar un poco más, sin mirar las preguntas.";
    return (
      <main className="center">
        <p className="eyebrow" lang="it">{task.title}</p>
        <div className="fb-icon big-ok" aria-hidden="true">✓</div>
        <h1>Listo</h1>
        <p>{recorded ? <>Hablaste <strong>{clock(spokenSecs)}</strong>; el tiempo ya se sumó a «Escribir y hablar».</> : "Esta vez no quedó grabado: la app no sabe cuánto hablaste, así que no suma tiempo."}</p>
        {met.length > 0 ? (
          <section className="learned" aria-label="Lo que lograste">
            <h2>Lo que lograste ({met.length} de {points.length})</h2>
            <ul>{met.map((c) => <li key={c}>✓ {c}</li>)}</ul>
          </section>
        ) : <p>No marcaste ningún punto de la lista. Es tu propia nota: la app no escuchó tu pronunciación.</p>}
        <section className="note" aria-label="Para la próxima"><p><strong>Para la próxima, una sola cosa:</strong> {next}</p></section>
        <div className="actions-bottom" style={{ gap: 10 }}>
          <button type="button" style={{ flex: 1 }} onClick={() => { rec.reset?.(); setChecks(new Set()); setRubric(RUBRIC3.map(() => null)); setSpokenSecs(0); setPhase("prep"); }}>Repetirla</button>
          <button type="button" className="primary" style={{ flex: 2 }} onClick={onExit}>{exitLabel}</button>
        </div>
      </main>
    );
  }
  const copy = async () => { try { await navigator.clipboard.writeText(prompt); setCopied("ok"); } catch { setCopied("fail"); } };
  const questions = (
    <ul className="library">
      {task.questions.map((q) => (
        <li key={q.it} className="askrow">
          <button type="button" className="mini" aria-label={`Escuchar: ${q.it}`} onClick={() => void player(q.it)}><Icon name="voz" /></button>
          <div><span lang="it">{q.it}</span><br /><small>{q.es}</small></div>
        </li>
      ))}
    </ul>
  );
  return (
    <main>
      {phase === "check"
        ? <><p className="eyebrow">{task.title}</p><h1>Autoevaluación</h1></>
        : <><h1>{task.title}</h1><p>{task.intro_es}</p></>}
      {/* Al hablar y al evaluarte las preguntas van plegadas: a la vista parecía que la tarea volvía a empezar (docs/loop/ronda-14.md, barrido de pantallas). */}
      {phase === "prep" ? questions : phase === "speak" && <details className="how" key="speak"><summary>Ver las preguntas</summary>{questions}</details>}
      {phase === "prep" && (
        <>
          <p>Mira las preguntas. Al empezar <strong>se tapan</strong>, para que hables sin leer. Puedes grabarte para escucharte después.</p>
          <div style={{ marginTop: 16 }}><button type="button" className="primary block" onClick={() => { started.current = Date.now(); setPhase("speak"); void rec.start(); }}><Icon name="mic" /> Empezar a hablar</button></div>
        </>
      )}
      {phase === "speak" && (
        <>
          <p role="status">{rec.phase === "recording" ? "Grabando… habla todo lo que puedas." : rec.problem ?? "Habla en voz alta."}</p>
          <SpeakClock startedAt={started.current} targetMinutes={task.speak_min ?? task.minutes} />
          <div style={{ marginTop: 16 }}><button type="button" className="primary block" onClick={() => { const recording = rec.phase === "recording"; if (recording) rec.stop(); void finish(recording); }}>Terminé</button></div>
        </>
      )}
      {phase === "check" && (
        <>
          <p>{recorded ? <>Hablaste {clock(spokenSecs)}; la tarea pide unos {wanted} min{short ? ": quedaste corto, repite y alarga cada respuesta" : ""}.</> : "No quedó grabado: responde con lo que recuerdes. El tiempo sin grabar no se suma."}</p>
          {rec.url && <p><audio controls src={rec.url} aria-label="Tu grabación" style={{ width: "100%" }} /></p>}
          {rec.url && <SaveRecording url={rec.url} mime={rec.blob?.type} label={task.title} />}
          <SpokenFeedback audio={rec.blob ?? null} level={(task.level === "A2" ? "A2" : "A1")} task={task.title} store={store} />
          {/* En el examen, una sola autoevaluación: con las dos, tres «Sí» en la primera valían 0 (docs/loop/ronda-16-disenador.md, I2). */}
          {!exam && <Rubric3 recorded={recorded} value={rubric} onChange={setRubric} />}
          <h3>Marca lo que sí cumpliste</h3>
          <ul className="options">
            {points.map((c) => <li key={c}><label><input type="checkbox" checked={checks.has(c)} onChange={(e) => { const on = e.target.checked; setSure(false); setChecks((x) => { const s = new Set(x); if (on) s.add(c); else s.delete(c); return s; }); }} /> {c}</label></li>)}
          </ul>
          <p role="status">Cumpliste {met.length} de {points.length}. {exam ? "La app no te escuchó: esta es tu propia nota, y cuenta para aprobar el examen." : "No hay nota automática: sirve para ver qué repetir."}</p>
          <details className="how" key="check"><summary>Ver las preguntas</summary>{questions}</details>
          <details>
            <summary>Practicar con una IA gratuita en modo de voz</summary>
            <p><small>Pega este encargo en la app gratuita de ChatGPT, Gemini o Claude y usa su modo de voz. La IA puede equivocarse al corregir: tómalo como una segunda opinión, no como verdad.</small></p>
            <textarea readOnly rows={8} value={prompt} aria-label="Encargo para la IA" style={{ width: "100%" }} onFocus={(e) => e.currentTarget.select()} />
            <p><button type="button" onClick={() => void copy()}>Copiar encargo</button> {copied === "ok" && <span role="status">Copiado.</span>}{copied === "fail" && <span role="status">No se pudo copiar: selecciona el texto.</span>}</p>
          </details>
          <p><small>{task.source.chapter ? <>Preguntas de {task.source.book} ({task.source.authors}), {task.source.license}: <a href={task.source.url} target="_blank" rel="noopener noreferrer">{task.source.chapter}</a>. </> : null}{task.adaptation} Traducciones y rúbrica: IA, sin revisar por un nativo.</small></p>
          {sure && <p ref={showIt} className="note retry" role="alert"><strong>Marcaste {met.length} de {points.length}.</strong> Con menos de {need} no se aprueba el examen, aunque el resto esté bien, y después no se puede cambiar. Si cumpliste algún punto más, márcalo arriba.</p>}
          <div style={{ marginTop: 16 }}><button type="button" className="primary block" onClick={() => { if (exam && !sure && met.length < need) { setSure(true); return; } onComplete?.(met.length, points.length, recorded); if (!exam) setPhase("result"); }}>{sure ? "Está bien así: ver mi resultado" : "Ver mi resultado"}</button></div>
        </>
      )}
      {phase !== "check" && <p className="back"><button type="button" className="link" onClick={onExit}>‹ Volver</button></p>}
    </main>
  );
}

/** Tres criterios fijos para escucharte con referencia (como los de CILS, sin nota automática de pronunciación; diagnóstico G-4, tarea 3.4). */
export const RUBRIC3 = ["Sabía qué decir: no me quedé en blanco.", "Lo dije en italiano, sin pasar al español.", "Alguien que habla italiano me entendería."] as const;
/** Qué hacer la próxima vez si ese criterio no se cumplió. */
export const RUBRIC3_TIP = ["Antes de empezar, piensa dos ideas para cada pregunta.", "Si te falta una palabra, dilo con otras en italiano en vez de pasar al español.", "Habla más despacio y pronuncia bien el final de cada palabra."] as const;
type Rubric = (string | null)[];
export function Rubric3({ recorded = true, value, onChange }: { recorded?: boolean; value: Rubric; onChange: (v: Rubric) => void }) {
  return (
    <section className="rubric" aria-label="Cómo te salió">
      <p>{recorded ? "Escucha tu grabación y responde:" : "Recuerda cómo te salió y responde:"}</p>
      {RUBRIC3.map((c, i) => (
        <fieldset key={c} className="time"><legend>{c}</legend><div>{["No", "A medias", "Sí"].map((o) => <button key={o} type="button" aria-pressed={value[i] === o} onClick={() => onChange(value.map((x, k) => (k === i ? o : x)))}>{o}</button>)}</div></fieldset>
      ))}
    </section>
  );
}

function AlphabetPanel({ speaking, onExit }: { speaking: Speaking; onExit: () => void }) {
  const player = usePlayer();
  const [name, setName] = useState("");
  const [playing, setPlaying] = useState(false);
  const cancel = useRef(false);
  const letters = spell(name, speaking.alphabet);
  const playSpelling = async () => {
    cancel.current = false; setPlaying(true);
    for (const l of letters) {
      if (cancel.current || !l.name) continue;
      const r = await player(l.name);
      if (r === "superseded" || r === "no_voice") break;
      await waitCurrentEnd();
    }
    setPlaying(false);
  };
  return (
    <main>
      <h1>Alfabeto y deletreo</h1>
      <p>Toca una letra para oír su nombre en italiano. En una conversación se pregunta «Come si scrive?» y se deletrea letra por letra.</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {[...speaking.alphabet.letters, ...EXTRA_LETTERS].map((l) => <button key={l.letter} type="button" style={{ minHeight: 44, padding: "4px 12px" }} aria-label={`Letra ${l.letter}: ${l.name}`} onClick={() => void player(l.name)}><strong>{l.letter.toUpperCase()}</strong> <small>{l.name}</small></button>)}
      </div>
      <p><small>El alfabeto italiano tiene 21 letras. J, K, W, X e Y solo aparecen en nombres y palabras de fuera: sus nombres los añadió la app, no son del libro. Fuente de las 21: {speaking.alphabet.source.book} ({speaking.alphabet.source.authors}), {speaking.alphabet.source.license}.</small></p>
      <h2>Deletrea tu nombre</h2>
      <label htmlFor="spell-name">Tu nombre</label>{" "}
      <input id="spell-name" value={name} autoCapitalize="off" autoCorrect="off" spellCheck={false} onChange={(e) => setName(e.target.value)} />
      {letters.length > 0 && (
        <>
          <p lang="it" className="big" aria-label="Nombres de las letras">{letters.map((l) => l.name ?? `(${l.ch})`).join(" – ")}</p>
          {/ñ/i.test(name) && <p><small>El italiano no tiene ñ: se dice «<span lang="it">enne con la tilde</span>» (el sonido se escribe «gn»).</small></p>}
          <p>{playing ? <button type="button" onClick={() => { cancel.current = true; stopSay(); setPlaying(false); }}>⏹ Detener</button> : <button type="button" onClick={() => void playSpelling()}><Icon name="voz" /> Escuchar el deletreo</button>}</p>
          <p><small>Ahora dilo tú en voz alta sin mirar, y comprueba.</small></p>
        </>
      )}
      <p><button type="button" onClick={onExit}>‹ Volver</button></p>
    </main>
  );
}

export function PhrasesPanel({ phrases, onExit, only }: { phrases: NonNullable<Speaking["phrases"]>; onExit: () => void; only?: string[] }) {
  const player = usePlayer();
  const [shown, setShown] = useState<Set<string>>(new Set());
  const toggle = (k: string) => setShown((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  return (
    <main>
      <p className="back"><button type="button" className="link" onClick={onExit}>‹ Volver</button></p>
      <h1>{phrases.title}</h1>
      <p>{phrases.intro_es}</p>
      {phrases.groups.filter((g) => !only || only.includes(g.id)).map((g) => (
        <section key={g.id} aria-label={g.title}>
          <h2>{g.title}</h2>
          <ul className="phraselist">
            {g.items.map((p) => (
              <li key={p.it}>
                <p><strong>{p.es}</strong></p>
                <button type="button" aria-expanded={shown.has(p.it)} onClick={() => { toggle(p.it); if (!shown.has(p.it)) void player(p.it); }}>{shown.has(p.it) ? "Ocultar" : "Ver cómo se dice"}</button>
                {shown.has(p.it) && <p lang="it" className="big">{p.it} <button type="button" className="mini" aria-label={`Escuchar: ${p.it}`} onClick={() => void player(p.it)}><Icon name="voz" /></button></p>}
              </li>
            ))}
          </ul>
          <p><small>{/Claude/.test(g.source.authors) ? <>{g.missing_es}</> : <>{g.missing_es} Fuente: {g.source.book} ({g.source.authors}), {g.source.license}, <a href={g.source.url} target="_blank" rel="noopener noreferrer">{g.source.chapter}</a>. Traducciones: IA, sin revisar por un nativo.</>}</small></p>
        </section>
      ))}
      <p><button type="button" onClick={onExit}>‹ Volver</button></p>
    </main>
  );
}

/** Releer y reescuchar a velocidad creciente. `onComplete` se llama al terminar las tres pasadas. */
export function FluencyRun({ reading, store, onExit, onComplete, next }: { reading: Reading; store: Store; onExit: () => void; onComplete?: () => void; /** Lo que sigue al terminar las tres pasadas; sin esto, se sale. */ next?: { label: string; go: () => void } }) {
  const player = usePlayer();
  const [pass, setPass] = useState(0);
  const [playing, setPlaying] = useState<number | null>(null);
  const [finished, setFinished] = useState<boolean[]>(PASSES.map(() => false));
  const [peek, setPeek] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const [answers, setAnswers] = useState<(number | null)[]>(PASSES.map(() => null));
  const cancel = useRef(false);
  const seconds = useRef(0);
  const logged = useRef(false);
  // Una pregunta de comprensión al terminar cada pasada (las de la lectura): escuchar sin entender no cuenta (diagnóstico H-4, tarea 3.7).
  const question = reading.questions.length ? reading.questions[pass % reading.questions.length] : undefined;
  const run = async () => {
    cancel.current = false;
    const t0 = Date.now();
    for (let i = 0; i < reading.sentences.length && !cancel.current; i++) {
      setPlaying(i);
      const r = await player(reading.sentences[i].it, PASSES[pass].rate);
      if (r === "no_voice") setNoVoice(true);
      if (r === "superseded" || r === "no_voice") { cancel.current = true; break; }
      await waitCurrentEnd();
    }
    seconds.current += Math.min((Date.now() - t0) / 1000, 600);
    setPlaying(null);
    if (!cancel.current) {
      const next = finished.map((v, k) => v || k === pass);
      setFinished(next);
      if (next.every(Boolean)) onComplete?.();
    }
  };
  const stop = () => { cancel.current = true; stopSay(); setPlaying(null); };
  useEffect(() => () => { // si la pantalla se cierra sin pulsar «Salir» (p. ej. al terminar las tres pasadas), el tiempo se registra igual
    cancel.current = true; stopSay();
    if (!logged.current && seconds.current > 0) { logged.current = true; void addDaySeconds(store, "fluidez", Math.round(seconds.current)); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const leave = () => {
    stop();
    if (!logged.current && seconds.current > 0) { logged.current = true; void addDaySeconds(store, "fluidez", Math.round(seconds.current)); }
    onExit();
  };
  // Cada pasada empieza arriba, donde están la instrucción y «Escuchar»: quedaba al final de la página (docs/loop/ronda-13-disenador.md, I3).
  const shown = useRef(pass);
  useEffect(() => { if (shown.current !== pass) { shown.current = pass; window.scrollTo?.(0, 0); } }, [pass]);
  const p = PASSES[pass];
  const show = p.showText || peek || noVoice;
  // Al acabar el audio aparece la pregunta: se lleva la vista hasta ella, que quedaba más abajo sin que nada cambiara a la vista (docs/loop/ronda-17-disenador.md, menor 3).
  const ask = useRef<HTMLElement>(null), waiting = finished[pass] && !!question && answers[pass] === null;
  useEffect(() => { if (waiting) ask.current?.scrollIntoView?.({ block: "center", behavior: matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [waiting, pass]);
  // Sin audio, la pasada se hace leyendo en voz alta (al ritmo de la pasada): así la Fluidez no queda bloqueada.
  const readAloud = () => {
    const next = finished.map((v, k) => v || k === pass);
    setFinished(next);
    if (next.every(Boolean)) onComplete?.();
  };
  return (
    <main className="fluency">
      <h1 lang="it">{reading.title}</h1>
      <p className="runner-meta">Pasada {pass + 1} de {PASSES.length}: {p.label} (×{p.rate})</p>
      <p>{p.help}</p>
      <p>{playing === null ? <button type="button" className="primary" onClick={() => void run()}><Icon name="voz" /> Escuchar esta pasada</button> : <button type="button" onClick={stop}>⏹ Detener</button>}</p>
      {noVoice && (
        <NoVoiceNote>Haz esta pasada leyendo el texto en voz alta{p.rate > 1 ? ", un poco más rápido que la anterior" : ""}.{" "}
          <button type="button" disabled={finished[pass]} onClick={readAloud}>{finished[pass] ? "Pasada hecha" : "Ya la leí en voz alta"}</button>
        </NoVoiceNote>
      )}
      {!p.showText && !noVoice && <p><label><input type="checkbox" checked={peek} onChange={(e) => setPeek(e.target.checked)} /> Ver el texto</label></p>}
      {show ? (
        <div className="reading">
          {reading.sentences.map((s, i) => (
            <p key={s.id} data-playing={playing === i ? "true" : undefined}>
              {s.speaker && <strong className="speaker">{s.speaker}: </strong>}<span lang="it">{s.it}</span>
            </p>
          ))}
        </div>
      ) : playing !== null && <p className="runner-meta" role="status">Suena la frase {playing + 1} de {reading.sentences.length}.</p>}
      {finished[pass] && question && (
        <section ref={ask} aria-label="Pregunta de comprensión">
          <p><strong>¿Entendiste?</strong> {question.prompt_es}</p>
          <ul className="options">
            {question.options.map((o, k) => (
              <li key={o}><button type="button" disabled={answers[pass] !== null} data-state={answers[pass] === null ? undefined : k === question.answer ? "correct" : k === answers[pass] ? "wrong" : undefined}
                onClick={() => setAnswers((a) => a.map((x, j) => (j === pass ? k : x)))}>{o}</button></li>
            ))}
          </ul>
          {answers[pass] !== null && <p role="status"><small>{answers[pass] === question.answer ? "Bien entendido." : "No era esa: en la próxima pasada fíjate en esa parte."}</small></p>}
        </section>
      )}
      <p className="acts">
        {pass > 0 && <button type="button" onClick={() => { stop(); setPeek(false); setPass(pass - 1); }}>‹ Pasada anterior</button>}
        {pass < PASSES.length - 1 && <button type="button" disabled={!finished[pass] || (!!question && answers[pass] === null)} onClick={() => { stop(); setPeek(false); setPass(pass + 1); }}>Siguiente pasada →</button>}
      </p>
      {pass < PASSES.length - 1 && (waiting ? <p><small>Responde la pregunta para seguir.</small></p> : !finished[pass] && <p><small>Escucha esta pasada entera para seguir.</small></p>)}
      <p><small>Se suma a «Soltura» el tiempo que pasas escuchando.</small></p>
      <p><button type="button" className={finished.every(Boolean) ? "primary" : ""} onClick={finished.every(Boolean) && next ? () => { stop(); next.go(); } : leave}>{finished.every(Boolean) ? next?.label ?? "Terminar" : "← Salir"}</button></p>
    </main>
  );
}
