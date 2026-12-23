import { useEffect, useMemo, useRef, useState } from "react";
import type { ContentPack } from "../content/load";
import { beforeExam, type BeforeExam, HITO, hitoId, hitoOf, milestoneItems, milestoneListening, milestoneListenSentences, milestoneOpen, milestoneOralTask, milestoneReadings, milestoneProgress, milestoneTexts, milestoneWriteItems, type Oral, oralPassed, type Part, scoreMilestone, textPassed, type TextResult } from "../state/milestone";
import { emptyProgress } from "../state/course";
import { isPreview } from "../state/preview";
import { moduleViews } from "../state/modules";
import type { Store, UnitProgress } from "../state/store";
import { formatDuration, estimateSeconds, loadSamples } from "../state/timing";
import { fromDictations, fromItems, ItemRunner, type RunItem } from "./ItemRunner";
import { Ring } from "./kit/Ring";
import { ExamClock, clock } from "./kit/ExamClock";
import { kindOf } from "../state/steps";
import { TaskRun } from "./SpeakingScreen";
import { ReadingStep } from "./ReadingStep";
import { MilestoneText } from "./MilestoneText";
import { PartnerOral } from "./PartnerOral";

type Result = ReturnType<typeof scoreMilestone> & { oral: Oral | null; texts: TextResult[]; passedAll: boolean };

export function MilestoneScreen({ pack, store, level = "A1" }: { pack: ContentPack; store: Store; level?: string }) {
  const [open, setOpen] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<"intro" | "run" | "read" | "text" | "oral" | "oral-pair" | "oral-self" | "done">("intro");
  const textRes = useRef<TextResult[]>([]);
  const [textIdx, setTextIdx] = useState(0);
  const [pendingOral, setPendingOral] = useState<UnitProgress["pendingOral"]>();
  const [missing, setMissing] = useState<BeforeExam | null>(null);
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
      const mine = u.find((x) => x.unitId === hitoId(level));
      setTries(mine?.pendingOral?.attempt ?? mine?.tries ?? 0);
      setPendingOral(mine?.pendingOral);
      setMissing(beforeExam(pack, u, level));
      const units = milestoneOpen(pack, new Set(u.filter((x) => x.completed).map((x) => x.unitId)), level, isPreview());
      const mods = moduleViews(pack.course, u).modules.filter((m) => m.module.level === level);
      setOpen(units && (isPreview() || mods.every((m) => m.state === "completed")));   // el examen pide completar también cada módulo (salida y cierre)
    });
  }, [store, pack, level]);
  const exam = useMemo(() => {
    const rec = milestoneItems(pack, level, tries);
    const used = new Set(rec.items.map((i) => (i as { sentence_id?: string }).sentence_id).filter((x): x is string => !!x));
    const write = milestoneWriteItems(pack, level, used, tries);
    const listen = milestoneListenSentences(pack, level, used, tries);
    const run: RunItem[] = [...fromItems(rec.items), ...fromItems(write), ...fromDictations(listen)];
    const parts: Part[] = [...rec.parts, ...write.map((): Part => "write"), ...listen.map((): Part => "listen")];
    return { run, parts, write: write.length, listen: listen.length, recognition: rec.items.length };
  }, [pack, level, tries]);
  const task = milestoneOralTask(pack, level, tries);
  const texts = milestoneTexts(level, tries);
  const readings = useMemo(() => [
    ...milestoneListening(pack, level, tries).map((r) => ({ r, part: "listen" as Part, listenOnly: true })),   // primero se escucha sin ver el texto
    ...milestoneReadings(pack, level, tries).map((r) => ({ r, part: "read" as Part, listenOnly: false })),
  ], [pack, level, tries]);
  const examSecs = exam.run.reduce((s, i) => s + estimateSeconds(i.kind, loadSamples()), 0) + readings.length * 240 + texts.reduce((n, t) => n + t.minutes * 60, 0) + (task ? 10 * 60 : 0);   // lo que sale de la medición, más margen por lectura, texto y parte oral
  if (open === null) return <p>Cargando…</p>;
  if (!open) return <main><h1>Examen de nivel {level}</h1><p>Se abre cuando completes todos los módulos de {level} (lecciones, hablar y escribir, soltura y prueba final).</p><p><a className="button" href="#/ruta">Ver la ruta</a></p></main>;

  const save = async (s: ReturnType<typeof scoreMilestone>, oral: Oral | null) => {
    const written = textRes.current;
    const passedAll = s.passed && (oral === null || oralPassed(oral)) && written.length >= texts.length && written.every(textPassed);
    const prev = (await store.allUnits()).find((u) => u.unitId === hitoId(level));
    await store.putUnit(milestoneProgress(prev, level, s.total, passedAll, new Date()));
    finishedAt.current = Date.now();
    setRes({ ...s, oral, texts: written, passedAll });
    setPendingOral(undefined);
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
          {res.texts.map((t, k) => <span key={k}> {texts[k]?.title}: {t.words} palabras, {t.errors} errores típicos detectados, {pct(t.checked, t.total)} puntos de la rúbrica{t.late ? ", fuera del tiempo sugerido" : ""}.</span>)}
          {res.oral && <> Hablar ({res.oral.by === "pareja" ? "valorado por tu pareja" : "autoevaluación"}): {pct(res.oral.checked, res.oral.total)} puntos.</>}</p>
        <p>{res.passedAll
          ? `Cumpliste el criterio: ${pct65} % o más en total, ${pctPart} % o más en cada parte${texts.length ? ", dos textos que cuentan" : ""} y la parte oral.`
          : `Para aprobar hace falta ${pct65} % o más en total, ${pctPart} % o más en cada parte (léxico, gramática, escribir, escuchar y leer)${texts.length ? ", dos textos propios que cuenten (palabras pedidas, hasta 2 errores típicos y la mitad de la rúbrica)" : ""} y ${texts.length ? "60 % en la parte oral con tu pareja" : "la mitad de la rúbrica oral"}. Repasa las unidades que más te costaron y reintenta cuando quieras.`}</p>
        {(res.oral || res.texts.length > 0) && <p><small>{res.oral?.by === "pareja" ? "Los textos los evaluaste tú y la parte oral, tu pareja" : res.texts.length ? "Los textos y la parte oral los evaluaste tú" : "La parte oral la evalúas tú"}: la app no mide la calidad de tu italiano ni tu pronunciación.</small></p>}
        {startedAt.current > 0 && <p><small>Tiempo total: {clock((finishedAt.current - startedAt.current) / 1000)} (sugerido: unos {Math.round(examSecs / 60)} min).</small></p>}
        <div className="actions-bottom"><a className="button primary block" href="#/ruta">Ver la ruta</a></div>
      </main>
    );
  }
  if (phase === "intro" && pendingOral && task) {
    const left = Math.max(0, texts.length - pendingOral.texts.length);
    const fresh = async () => {   // examen nuevo: se descarta el escrito y se pasa a la otra versión
      const u = (await store.allUnits()).find((x) => x.unitId === hitoId(level));
      if (!u) return;
      await store.putUnit({ ...u, pendingOral: undefined, tries: pendingOral.attempt + 1 });
      setTries(pendingOral.attempt + 1);
      setPendingOral(undefined);
    };
    return (
      <main>
        <p><a className="tap" href="#/" style={{ textDecoration: "none" }}>‹ Hoy</a></p>
        <h1>{left ? `Te ${left === 1 ? "falta un texto" : "faltan dos textos"} y la parte oral` : "Te falta la parte oral"}</h1>
        <p>Lo que ya entregaste del examen de {level} quedó guardado el {new Date(pendingOral.at).toLocaleDateString("es")}.{left > 0 && ` Los textos toman unos ${texts.slice(-left).reduce((n, t) => n + t.minutes, 0)} minutos.`} La parte oral son unos 10 minutos con tu pareja, dentro de los 30 de la semana.</p>
        <div className="actions-bottom"><button type="button" className="primary block" onClick={() => { textRes.current = pendingOral.texts; setPartial(pendingOral.score); setTextIdx(pendingOral.texts.length); setPhase(left ? "text" : "oral"); }}>{left ? "Seguir el examen" : "Hacer la parte oral"}</button></div>
        <p><button type="button" className="link" onClick={() => void fresh()}>Descartarlo y empezar un examen nuevo</button></p>
      </main>
    );
  }
  if (phase === "intro") {
    const secs = exam.run.reduce((s, i) => s + estimateSeconds(i.kind, loadSamples()), 0);
    return (
      <main>
        <p><a className="tap" href="#/ruta" style={{ textDecoration: "none" }}>‹ Ruta</a></p>
        <h1>Examen de nivel {level}</h1>
        <p>{exam.recognition} preguntas de reconocimiento ({Math.round(hitoOf(level).lex * 100)} % léxico y {100 - Math.round(hitoOf(level).lex * 100)} % gramática y sonidos), {exam.write} frases para <strong>escribir en italiano desde el español</strong> y {exam.listen} dictados{readings.length ? `, ${readings.length} textos que no has visto (${readings.filter((x) => x.listenOnly).length} para escuchar, sin ver el texto; ${readings.filter((x) => !x.listenOnly).length} para leer, sin traducción)` : ""} ({formatDuration(secs)} sin contar la lectura){texts.length ? ", dos textos tuyos con tiempo" : ""}{task ? (texts.length ? ", y al final una conversación que valora tu pareja, ahora o en su próxima sesión" : ", y al final una tarea oral que te autoevalúas con una rúbrica") : ""}.</p>
        <p>Se aprueba con {Math.round(HITO.PASS_GLOBAL * 100)} % o más en total y {Math.round(HITO.PASS_PART * 100)} % o más en cada parte{texts.length ? `, con ${texts.map((t) => `${t.title.toLowerCase()} de ${t.min} a ${t.max} palabras`).join(" y ")}` : ""}{task ? (texts.length ? "; la parte oral es con tu pareja (60 %)" : "; en la parte oral, cumpliendo la mitad de la rúbrica") : ""}. Las preguntas mezclan elegir, completar y ordenar: adivinar no alcanza. No hay pistas, ni repetición de lo fallado, ni «mi versión también es correcta»: si tu frase es distinta de la guardada, decide la IA (si está encendida en Ajustes), no tú. El examen tiene un cronómetro que solo informa: el de verdad tiene tiempo, unos {Math.round(examSecs / 60)} min en total.</p>
        {missing && (
          <section aria-label="Antes de empezar">
            <h2>Antes de empezar</h2>
            <p>El examen de la app no puede medir esto, y es lo que más cuenta para hablar y entender:</p>
            <ul>
              {missing.audios.heard < missing.audios.total && <li>Oíste {missing.audios.heard} de {missing.audios.total} audios reales.</li>}
              {missing.noPartner > 0 && <li>{missing.noPartner} de {missing.modules} módulos sin sesión con tu pareja.</li>}
              {missing.unvoiced > 0 && <li>{missing.unvoiced} {missing.unvoiced === 1 ? "práctica hablada quedó" : "prácticas habladas quedaron"} sin grabar.</li>}
            </ul>
            <p><small>Puedes hacer el examen igual. <a href="#/ruta">Ver los módulos</a></small></p>
          </section>
        )}
        <div className="actions-bottom"><button type="button" className="primary block" onClick={() => { startedAt.current = Date.now(); setPhase("run"); }}>Empezar</button></div>
      </main>
    );
  }
  // El examen de A2 dura cerca de dos horas: lo entregado se guarda al cerrar cada parte, para que cerrar la app no lo borre.
  const checkpoint = async (score: ReturnType<typeof scoreMilestone>) => {
    const u = (await store.allUnits()).find((x) => x.unitId === hitoId(level)) ?? emptyProgress(hitoId(level));
    await store.putUnit({ ...u, pendingOral: { attempt: tries, score, texts: textRes.current, at: pendingOral?.at ?? new Date().toISOString() } });
  };
  // Después de las preguntas y las lecturas: el texto propio (si el nivel lo pide), luego la tarea oral (si hay) y, al final, el resultado.
  const afterQuestions = async (s: ReturnType<typeof scoreMilestone>) => {
    setPartial(s);
    textRes.current = [];
    setTextIdx(0);
    if (texts.length) { await checkpoint(s); setPhase("text"); return; }
    if (task) { setPhase("oral-self"); return; }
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
  if (phase === "text") {
    return <MilestoneText key={textIdx} spec={texts[textIdx]} index={textIdx} count={texts.length} store={store} onDone={(t) => {
      textRes.current = [...textRes.current, t];
      void checkpoint(partial!);
      if (textIdx + 1 < texts.length) { setTextIdx(textIdx + 1); return; }
      if (task) setPhase("oral"); else void save(partial!, null);
    }} />;
  }
  if (phase === "oral") {   // niveles con textos (A2): la parte oral es con tu pareja, ahora o en la próxima sesión
    const later = async () => {
      await checkpoint(partial!);
      window.location.hash = "#/";
    };
    return (
      <main>
        <p className="runner-meta">Última parte: hablar</p>
        <h1>Hablar con tu pareja</h1>
        <p>Tu pareja te hace cinco o seis preguntas que no has visto y valora si te entendió. Toma unos 10 minutos.</p>
        <p><button type="button" className="block" onClick={() => void later()}>Guardar y hacerla en nuestra sesión</button></p>
        <p><button type="button" className="link" onClick={() => setPhase("oral-self")}>No puedo con mi pareja: me evalúo yo</button></p>
        <div className="actions-bottom"><button type="button" className="primary block" onClick={() => setPhase("oral-pair")}>Hacerla ahora</button></div>
      </main>
    );
  }
  if (phase === "oral-pair") return <PartnerOral task={task!} store={store} onExit={() => setPhase("oral")} onDone={(o) => void save(partial!, o)} />;
  return (
    <main>
      <p className="runner-meta">Última parte: hablar</p>
      <TaskRun task={task!} store={store} onExit={() => setPhase(texts.length ? "oral" : "intro")} onComplete={(checked, total) => void save(partial!, { checked, total, by: "yo" })} />
    </main>
  );
}
