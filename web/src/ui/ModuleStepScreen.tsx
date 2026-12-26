import { useTopOn } from "./kit/useScrollTop";
import { Icon } from "./kit/Icon";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import type { ContentPack, CourseModule, PackSentence, RolePlay, SpeakingTask } from "../content/load";
import { canDoKey, setCanDo } from "../state/cando";
import { emptyProgress } from "../state/course";
import { finishFluidezEscucha, finishModuleStep, finishModuleTest, finishModuleText, finishSalidaPart } from "../state/progress";
import { type ModuleStepId, type ModuleView, MODULE_STEP_LABEL, fluidezKey, moduleProgressId, moduleTestItems, moduleViews, hablaItems, hablaKey, hablaMissing, salidaKey, salidaMissing, textoKey, unvoicedKey } from "../state/modules";
import { talkSeconds, textSeconds, writeSeconds } from "../state/moduleTime";
import { formatDuration, loadSamples } from "../state/timing";
import { INTERVIEW_ID, INTERVIEW_SIZE, interviewRound } from "../state/interview";
import type { Store } from "../state/store";
import { loadRunFrozen } from "../state/runState";
import { fromDictations, fromItems, ItemRunner, type RunItem, type RunResult } from "./ItemRunner";
import { HUMAN_DICTATION_SIZE, humanDictationRound, isHumanDictation } from "../state/humanDictation";
import { INTONATION_SIZE, intonationRound, isIntonation } from "../state/intonation";
import { IntonationRun } from "./IntonationRun";
import { useHasHuman } from "../audio/AudioContext";
import { Ring } from "./kit/Ring";
import { toneOf } from "./kit/tone";
import { Stamp } from "./kit/Stamp";
import { houseOf } from "./kit/Street";
import { ScoreRing } from "./kit/SessionSummary";
import { useStrandTimer } from "./kit/useStrandTimer";
import { MissedList } from "./kit/MissedList";
import { type MissedAnswer, MissedAnswers, ReadingStep } from "./ReadingStep";
import { FluencyRun, PhrasesPanel, RolePlayRun, TaskRun } from "./SpeakingScreen";
import { PhraseLesson } from "./PhraseLesson";
import { ANSWERS_MAX, answerSteps, keyPhrases, meaningsOf, phraseSteps, type PhraseStep } from "../state/phraseLesson";
import { TalkRun } from "./TalkRun";
import { talkRounds, talkTopics } from "../state/fluency";
import { InterviewRun } from "./InterviewRun";
import { resultTitle } from "../state/resultTitle";
import { OwnText } from "./WriteScreen";
import { Missed } from "./MilestoneScreen";
import { judged, missedUnits } from "../state/milestone";

type Mode = { kind: "menu" } | { kind: "roleplay"; rp: RolePlay } | { kind: "task"; task: SpeakingTask } | { kind: "interview" } | { kind: "write" } | { kind: "phrases" };

/** Pasos propios de un módulo: Entrada, Textos reales, Salida, Fluidez y Cierre (las lecciones son las unidades de siempre). */
export function ModuleStepScreen({ moduleId, step, pack, store }: { moduleId: string; step: ModuleStepId; pack: ContentPack; store: Store }) {
  const [view, setView] = useState<ModuleView | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => { store.allUnits().then((all) => setView(moduleViews(pack.course, all).modules.find((m) => m.module.id === moduleId) ?? null)); }, [store, pack, moduleId, tick]);
  if (!view) return <p>Cargando…</p>;
  const stepState = view.steps.find((s) => s.id === step);
  if (!stepState) return <main><p>Ese paso no existe.</p><p><a className="button" href="#/ruta">Ver todo el camino</a></p></main>;
  if (!stepState.open) return <main><p>Todavía no puedes hacer este paso: completa antes los anteriores del módulo.</p><p><a className="button" href={`#/modulo/${moduleId}`}>Ver el módulo</a></p></main>;
  const exit = `#/modulo/${moduleId}`;
  const reload = () => setTick((t) => t + 1);
  if (step === "entrada") return <Entrada view={view} pack={pack} store={store} exit={exit} onDone={reload} />;
  if (step === "textos") return <Textos view={view} pack={pack} exit={exit} />;
  if (step === "salida") return <Salida view={view} pack={pack} store={store} exit={exit} onChange={reload} />;
  if (step === "fluidez") return <Fluidez view={view} pack={pack} store={store} exit={exit} onDone={reload} />;
  return <Cierre view={view} pack={pack} store={store} exit={exit} onDone={reload} />;
}

const Done = ({ title, text, exit, next, children }: { title: string; text: string; exit: string; next?: { href: string; label: string }; children?: ReactNode }) => (
  <main className="center">
    <Ring />
    <h1>{title}</h1>
    <p>{text}</p>
    {children}
    <div className="actions-bottom" style={{ gap: 10 }}>
      {next && <a className="button primary" style={{ flex: 1 }} href={next.href}>{next.label}</a>}
      <a className="button" style={{ flex: 1 }} href={exit}>Ver el módulo</a>
    </div>
  </main>
);

function Entrada({ view, pack, store, exit, onDone }: { view: ModuleView; pack: ContentPack; store: Store; exit: string; onDone: () => void }) {
  const [done, setDone] = useState(false);
  const [phrases, setPhrases] = useState<PhraseStep[] | null>(null);
  useStrandTimer(store, "entrada", !done);
  useTopOn(done ? "done" : !!phrases);
  const reading = (pack.readings ?? []).find((r) => r.id === view.module.entry_reading);
  if (!reading) return <main><p>No encuentro el texto de entrada de este módulo.</p></main>;
  const first = view.units.find((u) => u.state !== "completed");
  if (done) return <Done title="Entrada completada ✓" text="Ya viste la situación y sus frases clave. Ahora vienen las lecciones, con las palabras y las reglas de este tema." exit={exit} next={first && { href: `#/unidad/${first.unit.id}`, label: "Empezar la primera lección" }} />;
  const finish = () => { void finishModuleStep(store, view.module.id, "entrada", new Date()).then(() => { setDone(true); onDone(); }); };
  // Después del texto vienen las frases clave de la situación y «completa el diálogo» (si el módulo las tiene); con eso se cierra la Entrada.
  if (phrases) return <main className="focus"><PhraseLesson steps={phrases} meanings={meaningsOf(keyPhrases(view.module, reading, pack.speaking), reading, pack.speakingAnswers)} exitHref={exit} from={0.5} onFinish={finish} /></main>;
  return <main className="focus"><ReadingStep reading={reading} words={pack.readingWords} exitHref={exit} upTo={0.5} scene={houseOf(view)} learnerLevel={view.module.level} writeAnswer onFinish={() => { const steps = phraseSteps(keyPhrases(view.module, reading, pack.speaking), reading, answerSteps(view.module, pack.speaking, pack.speakingAnswers)); if (steps.length) setPhrases(steps); else finish(); }} /></main>;
}

/** Los textos reales del módulo (carteles, menús, horarios…): cada uno se lee sin traducción; con todos leídos se sigue con la Salida. */
function Textos({ view, pack, exit }: { view: ModuleView; pack: ContentPack; exit: string }) {
  const { module } = view;
  const ids = module.extra_readings ?? [];
  const all = ids.every((id) => !!view.progress.done[textoKey(id)]);
  const samples = loadSamples(), time = (id: string) => formatDuration(textSeconds(id, pack, samples));
  return (
    <main>
      <p><a className="tap" href={exit}>‹ {module.title}</a></p>
      <h1>Textos</h1>
      <p>Documentos, mensajes y conversaciones como los que verás y oirás de verdad. Léelos o escúchalos sin traducción y responde las preguntas. {all ? "Ya hiciste todos." : "Para pasar a «Hablar y escribir» hace falta hacerlos todos."}</p>
      <ul className="library">
        {ids.map((id) => {
          const r = (pack.readings ?? []).find((x) => x.id === id);
          const read = !!view.progress.done[textoKey(id)];
          if (isIntonation(id)) return <li key={id}><h3>¿Pregunta, afirmación u orden?{read ? " ✓" : ""}</h3><p><small><Icon name="oido" /> {INTONATION_SIZE} frases grabadas por una persona: reconoce cada una por el tono · {time(id)}</small></p><a className="button" href={`#/modulo/${module.id}/texto/${id}`}>{read ? "Volver a hacerlo" : "Empezar"}</a></li>;
          if (isHumanDictation(id)) return <li key={id}><h3>Dictado con voz humana{read ? " ✓" : ""}</h3><p><small><Icon name="oido" /> {HUMAN_DICTATION_SIZE} frases grabadas por una persona (Tatoeba): escucha y escribe lo que oyes · {time(id)}</small></p><a className="button" href={`#/modulo/${module.id}/texto/${id}`}>{read ? "Volver a hacerlo" : "Empezar"}</a></li>;
          return r ? <li key={id}><h3 lang="it">{r.title}{read ? " ✓" : ""}</h3><p><small>{r.listen ? "Escucha sin ver el texto" : "Para leer"} · {time(id)}{r.authored ? " · IA*" : ""}</small></p><a className="button" href={`#/modulo/${module.id}/texto/${id}`}>{r.listen ? (read ? "Volver a escuchar" : "Escuchar") : read ? "Volver a leer" : "Leer"}</a></li> : null;
        })}
      </ul>
      {ids.some((id) => (pack.readings ?? []).find((x) => x.id === id)?.authored) && <p><small>* Textos escritos por la IA para esta app (no hay fuente abierta): sin revisión de un nativo.</small></p>}
      {all && <p><a className="button primary block" href={`#/modulo/${module.id}/salida`}>Seguir con «Hablar y escribir»</a></p>}
    </main>
  );
}

/** Fluidez en dos partes: releer y reescuchar el texto a tres velocidades, y contar el tema del módulo tres veces en menos tiempo (4/3/2). */
function Fluidez({ view, pack, store, exit, onDone }: { view: ModuleView; pack: ContentPack; store: Store; exit: string; onDone: () => void }) {
  const [done, setDone] = useState(false);
  const [listened, setListened] = useState(!!view.progress.done[fluidezKey("escucha")]);
  useTopOn(done ? "done" : listened);
  const reading = (pack.readings ?? []).find((r) => r.id === view.module.entry_reading);
  if (!reading) return <main><p>No encuentro el texto de este módulo.</p></main>;
  if (done) return <Done title="Soltura completada ✓" text="Releíste y reescuchaste el texto a tres velocidades y contaste el tema tres veces, cada vez en menos tiempo. Lo siguiente es la prueba final del módulo." exit={exit} next={{ href: `#/modulo/${view.module.id}/cierre`, label: "Ir a la prueba final" }} />;
  const leave = () => { window.location.hash = exit; };
  if (!listened) return <FluencyRun reading={reading} store={store} onExit={leave} onComplete={() => { void finishFluidezEscucha(store, view.module.id, new Date()); }}
    next={{ label: "Seguir: cuéntalo tres veces", go: () => setListened(true) }} />;
  return <TalkRun topics={talkTopics(view.module)} rounds={talkRounds(view.module.level)} store={store} exitHref={exit}
    onComplete={() => { void finishModuleStep(store, view.module.id, "fluidez", new Date()).then(() => { setDone(true); onDone(); }); }} />;
}

function Salida({ view, pack, store, exit, onChange }: { view: ModuleView; pack: ContentPack; store: Store; exit: string; onChange: () => void }) {
  const [mode, setMode] = useState<Mode>({ kind: "menu" });
  useTopOn(mode.kind, "menu");
  const { module } = view;
  const sp = pack.speaking;
  useStrandTimer(store, "salida", mode.kind === "write");
  const mark = async (part: "habla" | "escritura", itemId?: string, recorded?: boolean) => { await finishSalidaPart(store, module, part, new Date(), itemId, recorded); onChange(); };
  const back = () => setMode({ kind: "menu" });
  const readingOf = (id: string) => (pack.readings ?? []).find((r) => r.id === id);
  if (mode.kind === "roleplay") { const r = readingOf(mode.rp.reading); return r ? <RolePlayRun rp={mode.rp} reading={r} store={store} onExit={back} exitLabel="Volver a «Hablar y escribir»" onComplete={(recorded) => void mark("habla", mode.rp.id, recorded)} /> : <p>Falta el diálogo.</p>; }
  if (mode.kind === "interview") return <InterviewRun questions={interviewRound(sp, pack.course, module.id, Math.floor(Date.now() / 86_400_000))   /* cambia cada día */} store={store} onExit={back} onComplete={(recorded) => { void mark("habla", INTERVIEW_ID, recorded); back(); }} />;
  if (mode.kind === "task") return <TaskRun task={mode.task} store={store} onExit={back} exitLabel="Volver a «Hablar y escribir»" onComplete={(_c, _t, recorded) => void mark("habla", mode.task.id, recorded)} />;
  if (mode.kind === "write") {
    return (
      <main>
        <h1>Tu mensaje escrito</h1>
        <OwnText store={store} pack={pack} prompt_es={module.writing_es ?? `Escribe 3 o 4 frases tuyas para practicar esto: «${module.can_do_es[0]}»`} message={module.writing_message} minWords={module.writing_min} checklist={module.writing_check_es} find={module.writing_find} onChecked={() => void mark("escritura")} />
        <p><button type="button" className="tap" onClick={back}>‹ Hablar y escribir</button></p>
      </main>
    );
  }
  if (mode.kind === "phrases" && sp?.phrases) return <PhrasesPanel phrases={sp.phrases} only={module.phrase_groups} onExit={back} />;
  const missing = salidaMissing(module, view.progress);
  const rps = (sp?.roleplays ?? []).filter((r) => module.roleplays.includes(r.id));
  const tasks = (sp?.tasks ?? []).filter((t) => module.tasks.includes(t.id));
  const doneMark = (k: "habla" | "escritura") => (view.progress.done[salidaKey(k)] ? " ✓" : "");
  const itemDone = (id: string) => !!view.progress.done[salidaKey("habla")] || !!view.progress.done[hablaKey(id)];
  const tick = (id: string) => (itemDone(id) ? " ✓" : "");
  const quiet = (id: string) => itemDone(id) && !!view.progress.done[unvoicedKey(id)] && <p><small>Hecho sin grabar tu voz.</small></p>;
  const speakMissing = hablaMissing(module, view.progress).length;
  return (
    <main>
      <p><a className="tap" href={exit}>‹ {module.title}</a></p>
      <h1>Hablar y escribir</h1>
      <p>Aquí pasas de reconocer a <strong>producir</strong>. Para completar este paso necesitas {hablaItems(module).length > 0 ? `${hablaItems(module).length === 1 ? "la práctica hablada" : `las ${hablaItems(module).length} prácticas habladas`} (${speakMissing === 0 ? "ya están" : `te falta${speakMissing === 1 ? "" : "n"} ${speakMissing}`}) y ` : ""}un mensaje escrito tuyo. {missing.length === 0 ? "Ya cumpliste lo que se pide." : ""}</p>
      {module.gap_es && <p className="note"><small>⚠ {module.gap_es}</small></p>}
      {hablaItems(module).length > 0 && (
        <>
          <h2>Hablar{doneMark("habla")}</h2>
          <ul className="library">
            {rps.map((rp) => <li key={rp.id}><h3>{rp.title}{tick(rp.id)}</h3>{quiet(rp.id)}<p>{rp.goal_es}</p><p><small>{formatDuration(talkSeconds(rp.id, pack))} · juego de rol</small></p><button type="button" onClick={() => setMode({ kind: "roleplay", rp })}>{itemDone(rp.id) ? "Repetir" : "Practicar"}</button></li>)}
            {tasks.map((t) => <li key={t.id}><h3>{t.title}{tick(t.id)}</h3>{quiet(t.id)}<p><small>≈ {t.minutes} min · tarea oral</small></p><button type="button" onClick={() => setMode({ kind: "task", task: t })}>{itemDone(t.id) ? "Repetir" : "Empezar"}</button></li>)}
            {hablaItems(module).includes(INTERVIEW_ID) && <li key={INTERVIEW_ID}><h3>Preguntas por voz{tick(INTERVIEW_ID)}</h3>{quiet(INTERVIEW_ID)}<p>Te hacen preguntas solo al oído, en orden al azar, y respondes sin guion.</p><p><small>≈ 5 min · {INTERVIEW_SIZE} preguntas</small></p><button type="button" onClick={() => setMode({ kind: "interview" })}>{itemDone(INTERVIEW_ID) ? "Repetir" : "Empezar"}</button></li>}
          </ul>
        </>
      )}
      <h2>Escribir{doneMark("escritura")}</h2>
      <p>Un mensaje corto tuyo sobre la situación. La app te marca dónde traduces palabra por palabra del español (un «calco»), que es el error más común. {formatDuration(writeSeconds(module))}.</p>
      <p><button type="button" onClick={() => setMode({ kind: "write" })}>Escribir mi mensaje</button></p>
      {module.phrase_groups.length > 0 && sp?.phrases && (
        <>
          <h2>Frases útiles (opcional)</h2>
          <p><button type="button" onClick={() => setMode({ kind: "phrases" })}>Ver las frases de este tema</button></p>
        </>
      )}
      {missing.length === 0 && view.steps.find((s) => s.id === "salida")?.done && <p><a className="button primary" href={`#/modulo/${module.id}/fluidez`}>Seguir con la Soltura</a></p>}
    </main>
  );
}

const Models = ({ rows }: { rows: { es: string; it: string }[] }) => <ul className="models">{rows.map((w) => <li key={w.es}><p className="big" lang="it">{w.it}</p><p className="es-line">{w.es}</p></li>)}</ul>;

function Cierre({ view, pack, store, exit, onDone }: { view: ModuleView; pack: ContentPack; store: Store; exit: string; onDone: () => void }) {
  const { module } = view;
  const [phase, setPhase] = useState<"checklist" | "warmup" | "test" | "result">("checklist");
  useTopOn(phase);
  const [warmed, setWarmed] = useState(false);
  const warmup = useMemo(() => answerSteps(module, pack.speaking, pack.speakingAnswers, ANSWERS_MAX), [module, pack.speaking, pack.speakingAnswers]);
  const [checks, setChecks] = useState<boolean[]>(() => module.can_do_es.map((c) => !!view.progress.done[canDoKey(c)]));
  const saving = useRef<Promise<void>>(Promise.resolve());   // las marcas se guardan una tras otra: dos seguidas no se pisan
  const toggle = (i: number, on: boolean) => {
    setChecks((x) => x.map((v, k) => (k === i ? on : v)));
    const id = moduleProgressId(module.id);
    saving.current = saving.current.then(async () => {
      const p = (await store.getUnit(id)) ?? emptyProgress(id);
      await store.putUnit(setCanDo(p, module.can_do_es[i], on, new Date()));
    }).catch(() => undefined);
  };
  const [res, setRes] = useState<{ passed: boolean; correct: number; total: number; missed: string[]; wrong: { es: string; it: string }[]; unsure: { es: string; it: string }[] } | null>(null);
  const items = useMemo(() => moduleTestItems(view, pack, view.progress.tries ?? 0), [pack, view.module.id, view.progress.tries]);
  // La prueba se guarda al ir respondiendo: salir con la × o recargar borraba las 20 frases (docs/loop/ronda-13-disenador.md, I4).
  const runKey = `cierre:${module.id}:${view.progress.tries ?? 0}`, half = phase === "checklist" ? loadRunFrozen(runKey) : null;
  const list = useRef<RunItem[]>([]);
  useStrandTimer(store, phase === "warmup" ? "entrada" : "salida", phase === "test" || phase === "warmup");
  const lib = (pack.library ?? []).find((r) => r.id === module.library);
  if (phase === "warmup") return <main className="focus"><PhraseLesson steps={warmup} meanings={meaningsOf([], undefined, pack.speakingAnswers)} exitHref={exit} onExit={() => setPhase("checklist")} onFinish={() => { setWarmed(true); setPhase("checklist"); }} /></main>;
  if (phase === "checklist") {
    return (
      <main>
        <p><a className="tap" href={exit}>‹ {module.title}</a></p>
        <h1>Prueba final del módulo</h1>
        {half ? <p role="status"><strong>Tienes la prueba a medias:</strong> llevas {half.first.filter((x) => x !== null).length} de {half.first.length}.</p>
          : view.progress.completed && view.progress.testBest !== null && <p role="status"><strong>Ya la aprobaste</strong> con {Math.round(view.progress.testBest * 100)} %. Puedes repetirla cuando quieras.</p>}
        {warmup.length > 0 && (
          <section aria-label="Calentamiento">
            <h2>Calentamiento</h2>
            <p><small>{warmed ? "Hecho. " : ""}{warmup.length} preguntas del tema: oyes la pregunta y eliges la respuesta en italiano. No cuenta para la nota. Las respuestas las escribió la IA y no las revisó un hablante nativo.</small></p>
            <p><button type="button" onClick={() => setPhase("warmup")}>{warmed ? "Repetir el calentamiento" : "Hacer el calentamiento"}</button></p>
          </section>
        )}
        {!view.progress.completed && view.progress.lastExam && <Missed ids={view.progress.lastExam.missed} pack={pack} />}
        <h2>¿Qué sabes hacer ya?</h2>
        <p><small>Marca lo que de verdad puedes hacer sin mirar. Se guarda en este dispositivo y aparece en Progreso como «marcado por ti»; no cuenta para completar el módulo. Lo que quede sin marcar conviene repasarlo antes de la prueba.</small></p>
        <ul className="options">{module.can_do_es.map((c, i) => <li key={c}><label><input type="checkbox" checked={checks[i]} onChange={(e) => toggle(i, e.target.checked)} /> {c}</label></li>)}</ul>
        <p>La prueba son {items.length} frases mezcladas de todas las lecciones, que escribes en italiano desde el español. Con 80 % o más completas el módulo. Si tu versión es distinta de la guardada y la app no sabe si está bien, esa frase no cuenta. Si la dejas a medias, sigue donde quedó durante 7 días.</p>
        <div className="actions-bottom"><button type="button" className="primary block" disabled={items.length === 0} onClick={() => { list.current = (half?.items as RunItem[] | undefined) ?? fromItems(items); setPhase("test"); }}>{half ? `Seguir la prueba (llevas ${half.first.filter((x) => x !== null).length} de ${half.first.length})` : "Empezar la prueba"}</button></div>
      </main>
    );
  }
  if (phase === "test") {
    return (
      <main className="focus">
        <ItemRunner items={list.current} persistKey={runKey} exitHref={exit} overrideBudget={0} onFinish={async (r: RunResult) => {
          const run = list.current, mods = pack.course.modules ?? [], seen = new Set(mods.slice(0, mods.findIndex((m) => m.id === module.id) + 1).flatMap((m) => m.units));
          const note = judged(r.answers, r.unsure), missed = missedUnits(pack, module.level, run, r.answers, r.codes, seen, note.set);
          const out = await finishModuleTest(store, module.id, note.correct, note.total, new Date(), missed);
          const rows = (doubt: boolean) => run.flatMap(({ item: x }, i) => { const w = x as { source_es?: string; accepted_it?: string[] }; return r.answers[i] === false && note.set[i] === doubt && w.source_es && w.accepted_it ? [{ es: w.source_es, it: w.accepted_it[0] }] : []; });
          setRes({ passed: out.passed, correct: note.correct, total: note.total, missed, wrong: rows(false), unsure: rows(true) });
          setPhase("result");
          onDone();
        }} />
      </main>
    );
  }
  const pct = Math.round(((res?.correct ?? 0) / Math.max(1, res?.total ?? 1)) * 100);
  return (
    <main className="center fin" data-tone={toneOf(view.index)}>
      {res && !res.passed && <ScoreRing correct={res.correct} total={res.total} />}
      {res?.passed && <div className="award"><Stamp index={view.index} earned size="lg" fresh label={`Sello del módulo ${view.number}${view.module.level === "A1" ? "" : ` de ${view.module.level}`}, ganado`} /></div>}
      <h1>{resultTitle(res?.correct ?? 0, res?.total ?? 0, !!res?.passed, "¡Módulo completado!")}</h1>
      <p>Acertaste {res?.correct} de {res?.total} ({pct} %). {res?.passed ? "Se abrió el módulo siguiente." : "Hacen falta 80 % o más. Repasa lo que más fallaste y reintenta cuando quieras."}</p>
      {!!res?.unsure.length && <p><small>{res.unsure.length === 1 ? "Una respuesta tuya era distinta de la guardada y la app no supo si estaba bien: no cuenta" : `${res.unsure.length} respuestas tuyas eran distintas de las guardadas y la app no supo si estaban bien: no cuentan`} en la nota.</small></p>}
      {res && <Missed ids={res.missed} pack={pack} />}
      {res && res.wrong.length > 0 && <details className="how"><summary>{res.wrong.length === 1 ? "La frase que falló" : `Las ${res.wrong.length} frases que fallaron`}</summary><Models rows={res.wrong} /></details>}
      {!!res?.unsure.length && <details className="how"><summary>{res.unsure.length === 1 ? "La que no cuenta: así la tiene la app" : "Las que no cuentan: así las tiene la app"}</summary><Models rows={res.unsure} /></details>}
      {res?.passed && (
        <section className="cando-done" aria-label="Ya sabes hacer">
          <h2>Ya sabes hacer</h2>
          <ul className="cando">{module.can_do_es.map((c) => <li key={c} data-state="completado"><span className="cb" aria-hidden="true">✓</span><span>{c}</span></li>)}</ul>
          <p><small>Se dan por conseguidos al aprobar la prueba final: son {res.total} frases escritas, que no evalúan cada punto ni la pronunciación.</small></p>
        </section>
      )}
      {res?.passed && lib && <p><small>Sugerencia de 10 minutos: {module.library_task_es} (<a href={lib.url} target="_blank" rel="noopener noreferrer">{lib.title}</a>)</small></p>}
      <div className="actions-bottom" style={{ gap: 10 }}>
        {res && !res.passed
          ? <><a className="button primary" style={{ flex: 1 }} href={res.missed[0] ? `#/unidad/${res.missed[0]}` : exit}>{res.missed[0] ? "Repasar la primera" : "Ver el módulo"}</a>
            <button type="button" style={{ flex: 1 }} onClick={() => { setRes(null); setPhase("checklist"); }}>Reintentar</button></>
          : <><a className="button primary" style={{ flex: 1 }} href="#/ruta">Ver todo el camino</a>
            <a className="button" style={{ flex: 1 }} href={exit}>Ver el módulo</a></>}
      </div>
    </main>
  );
}

/** Un texto real del módulo (documento, mensajes): se lee sin traducción y se responde; al terminar queda marcado como leído. */
export function ModuleTextScreen({ moduleId, textId, pack, store }: { moduleId: string; textId: string; pack: ContentPack; store: Store }) {
  const [done, setDone] = useState(false);
  const [phrases, setPhrases] = useState<PhraseStep[] | null>(null);
  useStrandTimer(store, "entrada", !done);
  useTopOn(done ? "done" : !!phrases);
  const reading = (pack.readings ?? []).find((r) => r.id === textId);
  const module = pack.course.modules?.find((m) => m.id === moduleId);
  const exit = `#/modulo/${moduleId}`;
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<MissedAnswer[]>([]), [lost, setLost] = useState<PackSentence[]>([]);   // al terminar se dice cuánto acertaste y qué no (docs/loop/ronda-14.md, barrido de pantallas)
  const redo = (label: string) => <p><button type="button" onClick={() => setDone(false)}>{label}</button></p>;
  const hasHuman = useHasHuman();
  const intonation = useMemo(() => (isIntonation(textId) ? intonationRound(pack.intonation ?? [], Math.floor(Date.now() / 86_400_000), hasHuman) : []), [pack, textId]);   // eslint-disable-line react-hooks/exhaustive-deps
  const dictation = useMemo(() => (isHumanDictation(textId) ? humanDictationRound(pack, moduleId, Math.floor(Date.now() / 86_400_000)) : []), [pack, moduleId, textId]);
  if (isIntonation(textId)) {
    if (done) return <Done title="Entonación ✓" text={`Reconociste ${score} de ${intonation.length} por el tono. Fíjate en el final de cada frase cuando escuches italiano real: si la voz sube, te están preguntando.`} exit={exit} next={{ href: `#/modulo/${moduleId}/textos`, label: "Ver los textos del módulo" }} />;
    if (intonation.length === 0) return <main><p>Faltan las grabaciones de este ejercicio (sin red o sin descargar). Vuelve a intentarlo con conexión.</p><p><a className="button" href={exit}>Ver el módulo</a></p></main>;
    return <IntonationRun round={intonation} exitHref={exit} onFinish={(ok) => { setScore(ok); void (module ? finishModuleText(store, module, textId, new Date()) : Promise.resolve()).then(() => setDone(true)); }} />;
  }
  if (isHumanDictation(textId)) {
    if (done) return <Done title={`Dictado hecho: ${dictation.length - lost.length} de ${dictation.length}`} text="Escuchaste a una persona real, no a la voz sintética. Las frases cambian cada día." exit={exit} next={{ href: `#/modulo/${moduleId}/textos`, label: "Ver los textos del módulo" }}><MissedList items={lost} />{redo("Volver a hacer el dictado")}</Done>;
    if (dictation.length === 0) return <main><p>Este módulo todavía no tiene frases con voz humana.</p><p><a className="button" href={exit}>Ver el módulo</a></p></main>;
    return <main className="focus"><ItemRunner items={fromDictations(dictation)} exitHref={exit} why="Dictado con voz humana: frases grabadas por una persona (Tatoeba, usuario NM1, CC BY 4.0). Escucha las veces que quieras y escribe lo que oyes." onFinish={(r: RunResult) => { setLost(dictation.filter((_, i) => !r.answers[i])); void (module ? finishModuleText(store, module, textId, new Date()) : Promise.resolve()).then(() => setDone(true)); }} /></main>;
  }
  if (!reading) return <main><p>No encuentro ese texto.</p><p><a className="button" href={exit}>Ver el módulo</a></p></main>;
  if (done) return (
    <Done title={`${reading.listen ? "Escucha hecha" : "Texto leído"}: ${score} de ${reading.questions.length}`} text={missed.length === 0 ? "Lo entendiste todo." : `Queda como hecho. ${reading.listen ? "Vuelve a escucharlo" : "Vuelve a leerlo"} buscando lo que no salió.`} exit={exit} next={{ href: `#/modulo/${moduleId}/textos`, label: "Ver los textos del módulo" }}>
      <MissedAnswers items={missed} />
      {redo(reading.listen ? "Volver a escuchar" : "Volver a leer")}
    </Done>
  );
  return <main className="focus"><ReadingStep reading={reading} words={pack.readingWords} exitHref={exit} hideTranslation listenOnly={!!reading.listen && !reading.exam} onFinish={(ok, _all, fails) => { setScore(ok); setMissed(fails); void (module ? finishModuleText(store, module, textId, new Date()) : Promise.resolve()).then(() => setDone(true)); }} /></main>;
}

export type { CourseModule };
