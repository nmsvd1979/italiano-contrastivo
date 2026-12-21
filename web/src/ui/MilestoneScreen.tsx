import { useEffect, useMemo, useRef, useState } from "react";
import type { ContentPack } from "../content/load";
import { HITO, hitoId, hitoOf, milestoneItems, milestoneListening, milestoneListenSentences, milestoneOpen, milestoneOralTask, milestoneReadings, milestoneProgress, milestoneTextPrompt, milestoneWriteItems, oralPassed, type Part, scoreMilestone, textPassed, type TextResult } from "../state/milestone";
import { isPreview } from "../state/preview";
import { moduleViews } from "../state/modules";
import type { Store } from "../state/store";
import { formatDuration, estimateSeconds, loadSamples } from "../state/timing";
import { fromDictations, fromItems, ItemRunner, type RunItem } from "./ItemRunner";
import { Ring } from "./kit/Ring";
import { ExamClock, clock } from "./kit/ExamClock";
import { kindOf } from "../state/steps";
import { TaskRun } from "./SpeakingScreen";
import { ReadingStep } from "./ReadingStep";
import { MilestoneText } from "./MilestoneText";

type Oral = { checked: number; total: number };
type Result = ReturnType<typeof scoreMilestone> & { oral: Oral | null; text: TextResult | null; passedAll: boolean };

export function MilestoneScreen({ pack, store, level = "A1" }: { pack: ContentPack; store: Store; level?: string }) {
  const [open, setOpen] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<"intro" | "run" | "read" | "text" | "oral" | "done">("intro");
  const textRes = useRef<TextResult | null>(null);
  const [readIdx, setReadIdx] = useState(0);
  const [runDone, setRunDone] = useState<{ parts: Part[]; answers: boolean[] } | null>(null);
  const readAcc = useRef<{ part: Part; ok: boolean }[]>([]);
  const [partial, setPartial] = useState<ReturnType<typeof scoreMilestone> | null>(null);
  const [res, setRes] = useState<Result | null>(null);
  const [tries, setTries] = useState(0);
  const startedAt = useRef(0);   // cuándo se pulsó «Empezar»: el cronómetro cuenta preguntas, lecturas, texto y parte oral
  const finishedAt = useRef(0);
  useEffect(() => {
    store.allUnits().then((u) => {
      setTries(u.find((x) => x.unitId === hitoId(level))?.tries ?? 0);
      const units = milestoneOpen(pack, new Set(u.filter((x) => x.completed).map((x) => x.unitId)), level, isPreview());
      const mods = moduleViews(pack.course, u).modules.filter((m) => m.module.level === level);
      setOpen(units && (isPreview() || mods.every((m) => m.state === "completed")));   // el examen pide completar también cada módulo (salida y cierre)
    });
  }, [store, pack, level]);
  const exam = useMemo(() => {
    const rec = milestoneItems(pack, level, tries);
    const used = new Set(rec.items.map((i) => (i as { sentence_id?: string }).sentence_id).filter((x): x is string => !!x));
    const write = milestoneWriteItems(pack, level, used, tries);
    const listen = milestoneListenSentences(pack, level, used);
    const run: RunItem[] = [...fromItems(rec.items), ...fromItems(write), ...fromDictations(listen)];
    const parts: Part[] = [...rec.parts, ...write.map((): Part => "write"), ...listen.map((): Part => "listen")];
    return { run, parts, write: write.length, listen: listen.length, recognition: rec.items.length };
  }, [pack, level, tries]);
  const task = milestoneOralTask(pack, level, tries);
  const textPrompt = milestoneTextPrompt(level, tries);
  const readings = useMemo(() => [
    ...milestoneListening(pack, level).map((r) => ({ r, part: "listen" as Part, listenOnly: true })),   // primero se escucha sin ver el texto
    ...milestoneReadings(pack, level).map((r) => ({ r, part: "read" as Part, listenOnly: false })),
  ], [pack, level]);
  const examSecs = exam.run.reduce((s, i) => s + estimateSeconds(i.kind, loadSamples()), 0) + readings.length * 240 + (textPrompt ? 15 * 60 : 0) + (task ? 10 * 60 : 0);   // lo que sale de la medición, más margen por lectura, texto y parte oral
  if (open === null) return <p>Cargando…</p>;
  if (!open) return <main><h1>Examen de nivel {level}</h1><p>Se abre cuando completes todos los módulos de {level} (lecciones, hablar y escribir, soltura y prueba final).</p><p><a className="button" href="#/ruta">Ver la ruta</a></p></main>;

  const save = async (s: ReturnType<typeof scoreMilestone>, oral: Oral | null) => {
    const text = textRes.current;
    const passedAll = s.passed && (oral === null || oralPassed(oral.checked, oral.total)) && (!textPrompt || (text !== null && textPassed(text, level)));
    const prev = (await store.allUnits()).find((u) => u.unitId === hitoId(level));
    await store.putUnit(milestoneProgress(prev, level, s.total, passedAll, new Date()));
    finishedAt.current = Date.now();
    setRes({ ...s, oral, text, passedAll });
    setPhase("done");
  };

  if (phase === "done" && res) {
    const pct = (a: number, b: number) => `${a} de ${b}`;
    const pct65 = Math.round(HITO.PASS_GLOBAL * 100), pctPart = Math.round(HITO.PASS_PART * 100);
    return (
      <main className="center">
        {res.passedAll && <Ring />}
        <h1>{res.passedAll ? `¡Nivel ${level} completado!` : "Todavía no"}</h1>
        <p>Total: {Math.round(res.total * 100)} %. Léxico: {pct(res.lex.correct, res.lex.total)}. Gramática y sonidos: {pct(res.gram.correct, res.gram.total)}.
          {res.write.total > 0 && <> Escribir: {pct(res.write.correct, res.write.total)}.</>}{res.listen.total > 0 && <> Escuchar: {pct(res.listen.correct, res.listen.total)}.</>}{res.read.total > 0 && <> Leer: {pct(res.read.correct, res.read.total)}.</>}
          {res.text && <> Texto: {res.text.words} palabras, {res.text.errors} errores típicos detectados, {pct(res.text.checked, res.text.total)} puntos de la rúbrica.</>}
          {res.oral && <> Hablar (autoevaluación): {pct(res.oral.checked, res.oral.total)} puntos de la rúbrica.</>}</p>
        <p>{res.passedAll
          ? `Cumpliste el criterio: ${pct65} % o más en total, ${pctPart} % o más en cada parte${textPrompt ? ", un texto que cuenta" : ""} y la mitad de la rúbrica oral.`
          : `Para aprobar hace falta ${pct65} % o más en total, ${pctPart} % o más en cada parte (léxico, gramática, escribir, escuchar y leer)${textPrompt ? ", un texto propio que cuente (palabras pedidas, hasta 2 errores típicos y la mitad de la rúbrica)" : ""} y la mitad de la rúbrica oral. Repasa las unidades que más te costaron y reintenta cuando quieras.`}</p>
        {(res.oral || res.text) && <p><small>{res.text ? "El texto y la parte oral los evalúas tú" : "La parte oral la evalúas tú"}: la app no mide la calidad de tu italiano ni tu pronunciación.</small></p>}
        {startedAt.current > 0 && <p><small>Tiempo total: {clock((finishedAt.current - startedAt.current) / 1000)} (sugerido: unos {Math.round(examSecs / 60)} min).</small></p>}
        <div className="actions-bottom"><a className="button primary block" href="#/ruta">Ver la ruta</a></div>
      </main>
    );
  }
  if (phase === "intro") {
    const secs = exam.run.reduce((s, i) => s + estimateSeconds(i.kind, loadSamples()), 0);
    return (
      <main>
        <p><a className="tap" href="#/ruta" style={{ textDecoration: "none" }}>‹ Ruta</a></p>
        <h1>Examen de nivel {level}</h1>
        <p>{exam.recognition} preguntas de reconocimiento ({Math.round(hitoOf(level).lex * 100)} % léxico y {100 - Math.round(hitoOf(level).lex * 100)} % gramática y sonidos), {exam.write} frases para <strong>escribir en italiano desde el español</strong> y {exam.listen} dictados{readings.length ? `, ${readings.length} textos que no has visto (${readings.filter((x) => x.listenOnly).length} para escuchar, sin ver el texto; ${readings.filter((x) => !x.listenOnly).length} para leer, sin traducción)` : ""} ({formatDuration(secs)} sin contar la lectura){textPrompt ? ", un texto tuyo" : ""}{task ? ", y al final una tarea oral que te autoevalúas con una rúbrica" : ""}.</p>
        <p>Se aprueba con {Math.round(HITO.PASS_GLOBAL * 100)} % o más en total y {Math.round(HITO.PASS_PART * 100)} % o más en cada parte{textPrompt ? `, con un texto propio de ${hitoOf(level).text!.min} a ${hitoOf(level).text!.max} palabras` : ""}{task ? "; en la parte oral, cumpliendo la mitad de la rúbrica" : ""}. Las preguntas mezclan elegir, completar y ordenar: adivinar no alcanza. No hay pistas, ni repetición de lo fallado, ni «mi versión también es correcta»: si tu frase es distinta de la guardada, decide la IA (si está encendida en Ajustes), no tú. El examen tiene un cronómetro que solo informa: el de verdad tiene tiempo, unos {Math.round(examSecs / 60)} min en total.</p>
        <div className="actions-bottom"><button type="button" className="primary block" onClick={() => { startedAt.current = Date.now(); setPhase("run"); }}>Empezar</button></div>
      </main>
    );
  }
  // Después de las preguntas y las lecturas: el texto propio (si el nivel lo pide), luego la tarea oral (si hay) y, al final, el resultado.
  const afterQuestions = async (s: ReturnType<typeof scoreMilestone>) => {
    setPartial(s);
    textRes.current = null;
    if (textPrompt) { setPhase("text"); return; }
    if (task) { setPhase("oral"); return; }
    await save(s, null);
  };
  if (phase === "run") {
    return (
      <main className="focus">
        <ExamClock startedAt={startedAt.current} suggestedSecs={examSecs} />
        <ItemRunner items={exam.run} exitHref="#/ruta" overrideBudget={0} onFinish={async (r) => {
          readAcc.current = [];
          setRunDone({ parts: exam.parts, answers: r.answers });
          if (readings.length) { setReadIdx(0); setPhase("read"); return; }
          await afterQuestions(scoreMilestone(exam.parts, r.answers, level));
        }} />
      </main>
    );
  }
  if (phase === "read" && runDone) {
    return (
      <main className="focus">
        <ExamClock startedAt={startedAt.current} suggestedSecs={examSecs} />
        <ReadingStep key={readings[readIdx].r.id} reading={readings[readIdx].r} hideTranslation listenOnly={readings[readIdx].listenOnly} exitHref="#/ruta" onFinish={async (correct, total) => {
          readAcc.current.push(...Array.from({ length: total }, (_, i) => ({ part: readings[readIdx].part, ok: i < correct })));
          if (readIdx + 1 < readings.length) { setReadIdx(readIdx + 1); return; }
          const parts = [...runDone.parts, ...readAcc.current.map((x) => x.part)];
          await afterQuestions(scoreMilestone(parts, [...runDone.answers, ...readAcc.current.map((x) => x.ok)], level));
        }} />
      </main>
    );
  }
  if (phase === "text" && textPrompt) {
    return <MilestoneText level={level} prompt={textPrompt} store={store} onDone={(t) => { textRes.current = t; if (task) setPhase("oral"); else void save(partial!, null); }} />;
  }
  return (
    <main>
      <p className="runner-meta">Última parte: hablar</p>
      <TaskRun task={task!} store={store} onExit={() => setPhase("intro")} onComplete={(checked, total) => void save(partial!, { checked, total })} />
    </main>
  );
}
