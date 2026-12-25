import { useEffect, useState } from "react";
import type { Item } from "../generated/item";
import { EmptyState, Loading } from "./kit/EmptyState";
import { matchSet } from "../state/match";
import type { Unit } from "../content/load";
import type { ContentPack, PackSentence } from "../content/load";
import { allStepsFor, canDoStep, followingStep, STEP_LABEL, stepsFor, type UnitView } from "../state/course";
import { moduleViews } from "../state/modules";
import { finishStep, finishTest } from "../state/progress";
import { addVerbCards, addWordCards } from "../state/words";
import { lessonPractice, practiceDictations, practiceItems, readingOf, ruleItems, stepSeconds, testItems, voiceItems } from "../state/steps";
import type { StepId, Store } from "../state/store";
import { formatDuration, loadSamples } from "../state/timing";
import { CapsuleScreen } from "./CapsuleScreen";
import { fromDictations, fromItems, fromVoice, ItemRunner, type RunItem, type RunResult } from "./ItemRunner";
import { DiloStep } from "./DiloStep";
import { contrastCards } from "./kit/ContrastCard";
import { ScoreRing, SessionSummary } from "./kit/SessionSummary";
import { STRAND_OF_STEP } from "../state/strands";
import { toneOf } from "./kit/ModuleMotif";
import { totalSeconds } from "../state/strands";
import { localDate } from "../state/store";
import { useStrandTimer } from "./kit/useStrandTimer";
import { NoticeStep } from "./NoticeStep";
import { ReadingStep } from "./ReadingStep";
import { resultTitle } from "../state/resultTitle";
import { WordsStep } from "./WordsStep";
import { PreLesson } from "./PreLesson";
import { RuleCard } from "./kit/RuleCard";
import { failedSentences, saveFailed } from "../state/failedTest";
import { introSeen, markIntroSeen } from "../state/intro";

/** Qué se pide en cada paso, dicho antes de empezar (mini clase): así no se descubre con cada error. */
const HOWTO: Partial<Record<StepId, string[]>> = {
  practica: ["Son unos 15 ejercicios, más los que falles, y van de menos a más: primero eliges y completas; después ordenas y escribes la frase entera.", "Entre medio hay tres dictados cortos.", "Si fallas al completar o al escribir, recibes una pista y un segundo intento; lo fallado vuelve al final."],
  practica2: ["Práctica de más, opcional: otras frases de la lección, con los mismos tipos de ejercicio.", "Si fallas al completar o al escribir, recibes una pista y un segundo intento; lo fallado vuelve al final."],
  escucha: ["Dictado: escuchas una frase y la escribes. Puedes repetirla y oírla más lento.", "Después repites frases en voz alta, imitando el ritmo."],
  prueba: ["Escribes en italiano frases distintas de las de la práctica. Sin pistas ni segundo intento. Si la repites, puede volver alguna que ya viste.", "Necesitas 80 % para aprobar la lección. Una vez por prueba puedes dar por buena una respuesta que la app no reconoció.", "Si lo de la lección está bien y la frase se parece a la guardada, cuenta, aunque falle otra parte. Las palabras que aún no viste aparecen como ayuda."],
};
/** Unidades que solo se reconocen: no se escribe, se elige. */
const HOWTO_RECOGNISE: Partial<Record<StepId, string[]>> = {
  practica: ["En esta lección solo se pide reconocer: eliges la frase correcta u ordenas palabras.", "Cada frase sale una sola vez en esta tanda; lo fallado vuelve al final."],
  practica2: ["Son frases de la misma lección con otro ejercicio. Solo se pide reconocer: no escribes la frase entera."],
  prueba: ["Reconoces la forma correcta en frases que no viste en la práctica, sin pistas ni segundo intento.", "Necesitas 80 % para aprobar la lección."],
};
const HEADING: Partial<Record<StepId, string>> = { practica: "Antes de practicar", practica2: "Antes de la práctica extra", escucha: "Antes de escuchar y hablar", prueba: "Antes de la prueba" };

type Done = { /** La prueba que se hizo, para mostrar lo que falló. */ test?: Item[]; passed?: boolean; correct?: number; total?: number; /** Prueba reprobada: las posiciones que fallaron. */ failed?: number[] };

export function StepScreen({ unitId, step, pack, store }: { unitId: string; step: StepId; pack: ContentPack; store: Store }) {
  const [views, setViews] = useState<UnitView[] | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const today = localDate(new Date());
  const [intro, setIntro] = useState(() => !!HOWTO[step] && !introSeen(`paso:${unitId}:${step}`, today));
  useStrandTimer(store, STRAND_OF_STEP[step], done === null);
  useEffect(() => {
    store.allUnits().then((all) => setViews(moduleViews(pack.course, all).units));
  }, [store, pack, done]);
  if (!views) return <Loading />;
  const view = views.find((v) => v.unit.id === unitId);
  if (!view || !allStepsFor(view.unit).includes(step)) return <main><p>Esa lección o paso no existe.</p><p><a className="button" href="#/ruta">Ir a la ruta</a></p></main>;
  // El resultado va primero: al reprobar la prueba hay que rehacer la práctica, y este paso deja de estar permitido justo cuando hay que mostrar la nota.
  if (done) return <StepDone views={views} view={view} step={step} done={done} pack={pack} store={store} />;
  if (!canDoStep(view, step)) return <EmptyState title="Todavía no puedes hacer este paso" body="Completa antes los anteriores." action={{ href: `#/unidad/${unitId}`, label: "Ver la lección" }} />;
  const { unit } = view;
  const now = () => new Date();

  const finish = async (r?: RunResult) => {
    if (step === "prueba" && r) {
      const test = testItems(unit, pack, view.progress.tries);
      saveFailed(unitId, r.answers.flatMap((ok, i) => (ok ? [] : [(test[i] as { sentence_id?: string })?.sentence_id ?? ""])).filter(Boolean));
      const res = await finishTest(store, unitId, r.correct, r.total, now());
      setDone({ test, passed: res.passed, correct: r.correct, total: r.total, failed: r.answers.flatMap((ok, i) => (ok ? [] : [i])) });
    } else {
      await finishStep(store, unitId, step, now(), r);
      if (step === "palabras") await addWordCards(store, unit, now()); // las palabras estudiadas pasan al repaso espaciado
      await addVerbCards(store, unitId, pack.verbs, now()); // los verbos de una unidad de verbos pasan al repaso («conjuga»); no se duplican
      const following = followingStep(view.progress, step, unit);
      // Sin nota que mostrar, se pasa directo al paso que sigue: una pantalla de «Paso completado» entre cada dos cortaba la lección.
      if (!r && stepsFor(unit).includes(step) && following) { location.hash = `#/unidad/${unitId}/${following}`; return; }
      setDone(r ? { correct: r.correct, total: r.total } : {});
    }
  };
  const samples = {};   // las tandas son las mismas para todos: no dependen de tus tiempos medidos
  const exit = `#/unidad/${unitId}`;
  const moduleIndex = (pack.course.modules ?? []).findIndex((m) => m.units.includes(unitId));
  const run = { exitHref: exit, why: unit.card?.lead ?? unit.explanation_es, fichaHref: exit };
  if (intro) {
    const byId = new Map(pack.sentences.map((x) => [x.id, x]));
    const examples = unit.parts.descubre.slice(0, 2).map((id) => byId.get(id)).filter((x) => !!x).map((x) => ({ it: x!.it, es: x!.es }));
    return <PreLesson heading={HEADING[step]!} exitHref={exit} topics={[{ code: unit.codes[0], title: unit.title, goal: unit.goal_es, rule: unit.explanation_es, card: unit.card, examples }]} howto={(unit.productive === false && HOWTO_RECOGNISE[step]) || HOWTO[step]!} foldRule={step !== "capsula"}
      onStart={() => { markIntroSeen(`paso:${unitId}:${step}`, today); setIntro(false); }} />;
  }
  return (
    <main className="focus" data-tone={moduleIndex >= 0 ? toneOf(moduleIndex) : undefined}>
      {step === "descubre" && <NoticeStep unit={unit} pack={pack} exitHref={exit} onFinish={() => void finish()} />}
      {step === "palabras" && <WordsStep unit={unit} exitHref={exit} cards={pack.wordCards} sentences={pack.sentences} onFinish={() => void finish()} />}
      {step === "lectura" && readingOf(unit, pack) && <ReadingStep reading={readingOf(unit, pack)!} words={pack.readingWords} exitHref={exit} learnerLevel={unit.level} onFinish={() => void finish()} />}
      {step === "capsula" && <CapsuleScreen capsule={pack.capsules.find((c) => c.target_error_codes[0] === unit.codes[0])!} store={store} embedded skipTrigger card={unit.card} words={ruleItems(unit)} examples={unit.card ? undefined : ruleExamples(unit, pack)} exitHref={exit} sentences={unit.productive === false ? undefined : pack.sentences} onComplete={() => void finish()} />}
      {step === "practica" && <ItemRunner {...run} persistKey={`${unitId}:practica${view.progress.tries ? `:${view.progress.tries}` : ""}`} items={withMatch(unit, (view.progress.tries ?? 0) % 2, withDictations(fromItems(lessonPractice(unit, pack, view.progress.tries, failedSentences(unitId))), fromDictations(practiceDictations(unit, pack, view.progress.tries))))} requeueWrong onFinish={(r) => void finish(r)} />}
      {step === "dilo" && <DiloStep unit={unit} pack={pack} store={store} exitHref={exit} onFinish={() => void finish()} />}
      {step === "practica2" && <ItemRunner {...run} persistKey={`${unitId}:practica2`} items={withMatch(unit, 1, fromItems(practiceItems(unit, pack, samples, undefined, 2)))} requeueWrong onFinish={(r) => void finish(r)} />}
      {step === "escucha" && <ItemRunner {...run} persistKey={`${unitId}:escucha`} items={fromVoice(voiceItems(unit, pack, samples))} onFinish={(r) => void finish(r)} />}
      {step === "prueba" && <ItemRunner {...run} persistKey={`${unitId}:prueba${view.progress.tries ? `:${view.progress.tries}` : ""}`} overrideBudget={1} theme items={fromItems(testItems(unit, pack, view.progress.tries))} onFinish={(r) => void finish(r)} />}
    </main>
  );
}

/** Lo que sigue al aprobar: la próxima lección abierta del módulo o, si ya no quedan, el módulo (sus textos, hablar y escribir). */
export function afterLesson(unitId: string, module: { id: string; units: string[] } | undefined, views: UnitView[]): { href: string; label: string } {
  if (!module) return { href: "#/ruta", label: "Ver la ruta" };
  const from = module.units.indexOf(unitId);
  const next = [...module.units.slice(from + 1), ...module.units.slice(0, from)].map((id) => views.find((v) => v.unit.id === id)).find((v) => v && v.state !== "completed" && v.state !== "locked");
  return next ? { href: `#/unidad/${next.unit.id}`, label: `Siguiente: ${next.unit.title}` } : { href: `#/modulo/${module.id}`, label: "Seguir con el módulo" };
}

function StepDone({ views, view, step, done, pack, store }: { views: UnitView[]; view: UnitView; step: StepId; done: Done; pack: ContentPack; store: Store }) {
  const { unit } = view;
  const nextStep = followingStep(view.progress, step, unit);
  const samples = loadSamples();
  const [day, setDay] = useState<{ seconds: number; newWords: number } | null>(null);
  useEffect(() => {
    store.getDay(localDate(new Date())).then((d) => setDay({ seconds: totalSeconds(d?.seconds ?? {}), newWords: d?.newWords ?? 0 })).catch(() => undefined);
  }, [store]);
  const modules = pack.course.modules ?? [];
  const moduleIndex = modules.findIndex((m) => m.units.includes(unit.id));
  const module = modules[moduleIndex];
  const tone = module ? toneOf(moduleIndex) : undefined;
  if (step === "prueba") {
    if (!done.passed) return (
      <main className="center fin" data-tone={tone}>
        <h1>{resultTitle(done.correct ?? 0, done.total ?? 0, false, "")}</h1>
        <SessionSummary correct={done.correct} total={done.total} daySeconds={day?.seconds} newWords={day?.newWords} />
        <p>Hacen falta 80 % o más. Mira lo que falló, practica con otros ejercicios y vuelve a la prueba.</p>
        <FailedReview unit={unit} byId={new Map(pack.sentences.map((s) => [s.id, s]))} items={(done.failed ?? []).map((i) => done.test?.[i]).filter((x): x is Item => !!x)} />
        <div className="actions-bottom" style={{ gap: 10 }}>
          <a className="button primary" style={{ flex: 2 }} href={`#/unidad/${unit.id}/practica`}>Practicar otra vez</a>
          <a className="button" style={{ flex: 1 }} href="#/">Hoy</a>
        </div>
      </main>
    );
    const go = afterLesson(unit.id, module, views);
    const inModule = module?.units.map((id) => views.find((v) => v.unit.id === id)).filter((v): v is UnitView => !!v) ?? [];
    const lessonsDone = inModule.filter((v) => v.state === "completed" || v.unit.id === unit.id).length;
    return (
      <main className="center fin win" data-tone={tone}>
        <ScoreRing correct={done.correct ?? 0} total={done.total ?? 0} />
        <h1>¡Lección completada!</h1>
        <section className="learned" aria-label="Lo que ya puedes decir">
          <h2>Ya puedes decir</h2>
          <ul>{unit.card?.model && <li><span lang="it">{unit.card.model.it}</span><small>{unit.card.model.es}</small></li>}{contrastCards(unit, pack, unit.card?.model ? 2 : 3).map((c) => <li key={c.id}><span lang="it">{c.before}<mark>{c.changed}</mark>{c.after}</span><small>{c.es}</small></li>)}</ul>
        </section>
        {inModule.length > 0 && (
          <div className="lessons-done">
            <p><small>{lessonsDone} de {inModule.length} lecciones de «{module!.title}»</small></p>
            <progress value={lessonsDone} max={inModule.length} aria-label="Lecciones del módulo" />
          </div>
        )}
        <div className="actions-bottom" style={{ gap: 10 }}>
          <a className="button primary" style={{ flex: 3 }} href={go.href}>{go.label}</a>
          <a className="button" style={{ flex: 1 }} href="#/">Hoy</a>
        </div>
      </main>
    );
  }
  // Con menos de la mitad bien, felicitar y seguir no enseña nada: se muestra la regla otra vez (docs/loop/ronda-12-disenador.md, menor 14).
  const low = !!done.total && (done.correct ?? 0) / done.total < 0.5;
  return (
    <main className="center fin" data-tone={tone}>
      <h1>{low ? "Terminaste la práctica" : "Paso completado ✓"}</h1>
      <SessionSummary correct={done.correct} total={done.total} daySeconds={day?.seconds} newWords={day?.newWords} fixed={contrastCards(unit, pack, 1)[0]} />
      {nextStep ? (
        <p>{low ? "Si algo no quedó claro, vuelve a leer la regla antes de seguir. " : ""}Siguiente: <strong>{STEP_LABEL[nextStep]}</strong> ({formatDuration(stepSeconds(unit, nextStep, pack, samples))}). Puedes seguir ahora o dejarlo para más tarde.</p>
      ) : null}
      {low && <section aria-label="La regla"><h2>La regla</h2><RuleCard card={unit.card} text={unit.explanation_es} /></section>}
      <div className="actions-bottom" style={{ gap: 10 }}>
        {nextStep && <a className="button primary" style={{ flex: 1 }} href={`#/unidad/${unit.id}/${nextStep}`}>Seguir</a>}
        <a className="button" style={{ flex: 1 }} href="#/">Hoy</a>
      </div>
    </main>
  );
}

/** Las frases falladas de una tanda, con su respuesta. */
/** `byId`: las frases de la app, para dar la traducción; un ejercicio de elegir solo trae la consigna. */
export function MissedList({ items, byId }: { items: Item[]; byId?: ReadonlyMap<string, PackSentence> }) {
  const missed = items.map((x) => { const w = x as { id: string; sentence_id?: string; source_es?: string; accepted_it?: string[]; prompt_es?: string; options?: { text: string; correct: boolean }[] }; return { id: w.id, it: w.accepted_it?.[0] ?? w.options?.find((o) => o.correct)?.text, es: w.source_es ?? byId?.get(w.sentence_id ?? "")?.es }; }).filter((x) => x.it);
  return missed.length > 0 ? (
    <section className="learned" aria-label="Lo que falló">
      <h2>Lo que falló: así se dice</h2>
      <ul>{missed.map((x) => <li key={x.id}><span lang="it">{x.it}</span>{x.es && <small>{x.es}</small>}</li>)}</ul>
    </section>
  ) : null;
}
/** Lo que falló en la prueba, con su respuesta y la regla: se enseña antes de volver a practicar. */
function FailedReview({ unit, items, byId }: { unit: Unit; items: Item[]; byId: ReadonlyMap<string, PackSentence> }) {
  return (
    <>
      <MissedList items={items} byId={byId} />
      <section aria-label="La regla"><h2>La regla</h2><RuleCard card={unit.card} text={unit.explanation_es} /></section>
    </>
  );
}

/** Los dictados de la práctica van repartidos (tras el 4.º, el 8.º y el último ejercicio), no en un bloque aparte. */
export function withDictations(items: RunItem[], dictations: RunItem[]): RunItem[] {
  const out = [...items];
  dictations.forEach((d, k) => out.splice(Math.min(out.length, 4 * (k + 1) + k), 0, d));
  return out;
}

/** Dos ejemplos con audio para la pantalla de la regla: los de «Ejemplos» que la persona acaba de ver. */
function ruleExamples(unit: Unit, pack: ContentPack): { it: string; es: string }[] {
  const byId = new Map(pack.sentences.map((x) => [x.id, x]));
  return unit.parts.descubre.slice(0, 2).map((id) => byId.get(id)).filter((x) => !!x && !!x.es).map((x) => ({ it: x!.it, es: x!.es }));
}

/** En las unidades de vocabulario, la práctica empieza con un «Empareja» de 4 palabras (otras en la segunda tanda). */
function withMatch(unit: Unit, round: number, items: RunItem[]): RunItem[] {
  const set = matchSet(unit, round);
  return set ? [{ id: `match_${unit.id}_${round}`, kind: "match", match: set }, ...items] : items;
}
