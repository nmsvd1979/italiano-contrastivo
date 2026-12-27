import { useEffect, useMemo, useRef, useState } from "react";
import type { ContentPack } from "../content/load";
import { beforeExam, type BeforeExam, HITO, hitoId, hitoOf, milestoneItems, milestoneListening, milestoneListenSentences, milestoneOpen, milestoneOralTask, milestoneReadings, milestoneProgress, milestoneTexts, milestoneWriteItems, missedUnits, type Oral, oralPassed, type Part, scoreMilestone, textMissing, textPassed, type TextResult } from "../state/milestone";
import { emptyProgress } from "../state/course";
import { isPreview } from "../state/preview";
import { moduleViews } from "../state/modules";
import type { Store, UnitProgress } from "../state/store";
import { formatDuration, estimateSeconds } from "../state/timing";
import { fromDictations, fromItems, ItemRunner, type RunItem } from "./ItemRunner";
import { Ring } from "./kit/Ring";
import { ExamClock, clock } from "./kit/ExamClock";
import { useStrandTimer } from "./kit/useStrandTimer";
import { kindOf } from "../state/steps";
import { TaskRun } from "./SpeakingScreen";
import { ReadingStep } from "./ReadingStep";
import { clearDraft } from "../state/ownText";
import { loadRunFrozen } from "../state/runState";
import { MilestoneText } from "./MilestoneText";
import { PartnerOral } from "./PartnerOral";

type Result = ReturnType<typeof scoreMilestone> & { oral: Oral | null; texts: TextResult[]; passedAll: boolean; missed: string[] };

/** Lo que cambia al reintentar (ver `inForm`). */
const VERSION_NOTE = "las frases serán otras";

/** Las lecciones que fallaste, con su enlace: tres a la vista y el resto plegado. */
export function Missed({ ids, pack }: { ids: string[]; pack: ContentPack }) {
  const rows = ids.map((id) => pack.course.units.find((u) => u.id === id)).filter((u) => !!u);
  if (!rows.length) return null;
  const list = (xs: typeof rows) => <ul className="missed">{xs.map((u) => <li key={u!.id}><a className="tap" href={`#/unidad/${u!.id}`}>{u!.title}</a></li>)}</ul>;
  return (
    <section aria-label="Lo que más fallaste">
      <h2>Lo que más fallaste</h2>
      {list(rows.slice(0, 3))}
      {rows.length > 3 && <details className="how"><summary>{rows.length === 4 ? "Ver una más" : `Ver ${rows.length - 3} más`}</summary>{list(rows.slice(3))}</details>}
    </section>
  );
}

export function MilestoneScreen({ pack, store, level = "A1" }: { pack: ContentPack; store: Store; level?: string }) {
  const [open, setOpen] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<"intro" | "run" | "read" | "text" | "oral" | "oral-pair" | "oral-self" | "done">("intro");
  const textRes = useRef<TextResult[]>([]);
  const [textIdx, setTextIdx] = useState(0);
  const [pendingExam, setPendingExam] = useState<UnitProgress["pendingExam"]>();
  const [missing, setMissing] = useState<BeforeExam | null>(null);
  const [readIdx, setReadIdx] = useState(0);
  const [runDone, setRunDone] = useState<{ parts: Part[]; answers: boolean[]; codes?: (string | null)[]; unsure?: boolean[] } | null>(null);
  const readAcc = useRef<{ part: Part; ok: boolean }[]>([]);
  const [partial, setPartial] = useState<ReturnType<typeof scoreMilestone> | null>(null);
  const [res, setRes] = useState<Result | null>(null);
  const [tries, setTries] = useState(0);
  const [last, setLast] = useState<UnitProgress["lastExam"]>();
  const [dropping, setDropping] = useState(false);   // «Descartarlo» pide confirmar: borra lo entregado
  const startedAt = useRef(0);   // cuándo se pulsó «Empezar»: el cronómetro cuenta preguntas, lecturas, texto y parte oral
  const finishedAt = useRef(0);
  const saved = useRef<UnitProgress | null>(null);
  const resumed = useRef(false);   // retomado otro día: el tiempo total no significa nada
  useEffect(() => { window.scrollTo?.(0, 0); }, [phase, textIdx, readIdx]);   // cada parte empieza arriba: el veredicto quedaba fuera de vista (docs/loop/ronda-14-disenador.md, menor 1)
  useEffect(() => {
    store.allUnits().then((u) => {
      const mine = u.find((x) => x.unitId === hitoId(level));
      setTries(mine?.pendingExam?.attempt ?? mine?.tries ?? 0);
      setPendingExam(mine?.pendingExam);
      setLast(mine?.lastExam);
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
  const examSecs = exam.run.reduce((s, i) => s + estimateSeconds(i.kind), 0) + readings.length * 240 + texts.reduce((n, t) => n + t.minutes * 60, 0) + (task ? 10 * 60 : 0);   // un tiempo fijo por pregunta, más margen por lectura, texto y parte oral. Con tus propios tiempos cambiaba cada vez que se abría (de 104 a 91 min)
  // La hora de examen no sumaba ni un minuto a Progreso (docs/loop/ronda-23-disenador.md, I1). La parte oral cuenta lo suyo aparte (TaskRun, PartnerOral).
  useStrandTimer(store, phase === "text" ? "salida" : phase === "read" ? "entrada" : "foco", phase === "run" || phase === "read" || phase === "text");
  if (open === null) return <p>Cargando…</p>;
  if (!open) return <main><p><a className="tap" href="#/ruta" style={{ textDecoration: "none" }}>‹ Todo el camino</a></p><h1>Ensayo final de {level}</h1><p>Se abre cuando completes todos los módulos de {level} (lecciones, hablar y escribir, soltura y prueba final).</p><p><a className="button" href="#/ruta">Ver todo el camino</a></p></main>;

  const draftKey = (k: number) => `hito:${level}:${tries}:${k}`;
  const save = async (s: ReturnType<typeof scoreMilestone>, oral: Oral | null) => {
    const written = textRes.current;
    const passedAll = s.passed && (oral === null || oralPassed(oral)) && written.length >= texts.length && written.every(textPassed);
    const prev = (await store.allUnits()).find((u) => u.unitId === hitoId(level));
    const missed = missedUnits(pack, level, exam.run, runDone?.answers ?? prev?.pendingExam?.run?.answers ?? [], runDone?.codes ?? prev?.pendingExam?.run?.codes, undefined, runDone?.unsure ?? prev?.pendingExam?.run?.unsure), at = new Date();
    const now: UnitProgress = { ...milestoneProgress(prev, level, s.total, passedAll, at), lastExam: { at: at.toISOString(), total: s.total, passed: passedAll, missed } };
    await store.putUnit(now);
    saved.current = now;
    finishedAt.current = Date.now();
    setRes({ ...s, oral, texts: written, passedAll, missed });
    setPendingExam(undefined);
    setPhase("done");
  };

  // El examen de A2 dura cerca de dos horas: lo entregado se guarda al cerrar cada parte, para que cerrar la app no lo borre.
  const checkpoint = async (part: Partial<NonNullable<UnitProgress["pendingExam"]>>) => {
    const u = (await store.allUnits()).find((x) => x.unitId === hitoId(level)) ?? emptyProgress(hitoId(level));
    const next = { at: new Date().toISOString(), ...u.pendingExam, texts: textRes.current, ...part, attempt: tries };
    await store.putUnit({ ...u, pendingExam: next });
    setPendingExam(next);
  };
  // Después de las preguntas y las lecturas: el texto propio (si el nivel lo pide), luego la tarea oral (si hay) y, al final, el resultado.
  const afterQuestions = async (s: ReturnType<typeof scoreMilestone>) => {
    setPartial(s);
    textRes.current = [];
    setTextIdx(0);
    await checkpoint({ score: s });
    if (texts.length) { setPhase("text"); return; }
    if (task) { setPhase("oral-self"); return; }
    await save(s, null);
  };
  const after = [readings.length > 0 && `${readings.length} textos`, texts.length > 0 && "escribir", !!task && "hablar"].filter((x): x is string => !!x);
  const rest = after.length > 1 ? `${after.slice(0, -1).join(", ")} y ${after.at(-1)}` : after[0];   // el contador de preguntas no incluye lo que viene después
  if (phase === "done" && res) {
    const pct = (a: number, b: number) => `${a} de ${b}`;
    const pct65 = Math.round(HITO.PASS_GLOBAL * 100), pctPart = Math.round(HITO.PASS_PART * 100);
    // Lo que falta va primero: al final quedaba tapado por los botones y solo se veía «Alcanza» (ronda 16, revisión visual).
    const parts = ([["Léxico", res.lex], ["Gramática y sonidos", res.gram], ["Escribir", res.write], ["Escuchar", res.listen], ["Leer", res.read], ...(res.oral ? [[`Hablar (${res.oral.by === "pareja" ? "lo valoró tu pareja" : "tu propia nota"})`, { correct: res.oral.checked, total: res.oral.total }]] as const : [])] as const).filter(([, t]) => t.total > 0).map(([name, t]) => { const oral = name.startsWith("Hablar"); return { name, t, oral, ok: oral ? oralPassed(res.oral!) : t.correct / t.total >= HITO.PASS_PART }; });
    return (
      <main className="center">
        {res.passedAll && <Ring />}
        <h1>{res.passedAll ? `Listo para medirte en ${level}` : "Todavía no"}</h1>
        <p className="figure" style={{ justifyContent: "center" }}><b>{Math.round(res.total * 100)} %</b><span>en total; hace falta {pct65} %</span></p>
        <ul className="weaklist examparts" aria-label="Resultado por parte">
          {[...parts].sort((x, y) => +x.ok - +y.ok).map(({ name, t, oral, ok }) => (
            <li key={name} data-ok={ok}>
              <span className="t"><b>{name}</b><span className="pct">{pct(t.correct, t.total)}</span></span>
              <span className="bar" aria-hidden="true"><i style={{ width: `${Math.round((t.correct / t.total) * 100)}%` }} /></span>
              <small>{ok ? "Alcanza" : oral && res.oral!.zero ? "Falta: quedó un criterio en «No»" : `Falta: el mínimo es ${oral && res.oral!.by !== "pareja" ? Math.round(HITO.PASS_ORAL * 100) : pctPart} %`}</small>
            </li>
          ))}
        </ul>
        {!!res.unsure && <p><small>{res.unsure === 1 ? "Una respuesta tuya era distinta de la guardada y la app no supo si estaba bien: no cuenta" : `${res.unsure} respuestas tuyas eran distintas de las guardadas y la app no supo si estaban bien: no cuentan`} ni a favor ni en contra.</small></p>}
        {res.texts.map((t, k) => <p key={k}>{texts[k]?.title}: {t.words} palabras, {t.errors} {t.errors === 1 ? "error típico detectado" : "errores típicos detectados"}, {pct(t.checked, t.total)} puntos de la rúbrica{t.late ? ", fuera del tiempo sugerido" : ""}. <strong>{textMissing(t).length ? `No cuenta: ${textMissing(t).join("; ")}.` : "Cuenta."}</strong></p>)}
        <p>{res.passedAll
          ? `Cumpliste el criterio: ${pct65} % o más en total, ${pctPart} % o más en cada parte${texts.length ? ", dos textos que cuentan" : ""} y la parte oral.`
          : `Para aprobar hace falta ${pct65} % o más en total, ${pctPart} % o más en cada parte (léxico, gramática, escribir, escuchar y leer)${texts.length ? ", dos textos propios que cuenten (palabras pedidas, hasta 2 errores típicos y la mitad de la rúbrica)" : ""} y ${texts.length ? "60 % en la parte oral con tu pareja, sin ningún «No»" : "la mitad de la rúbrica oral"}. Reintenta cuando quieras: ${VERSION_NOTE}.`}</p>
        {res.passedAll && <p>Esto es un ensayo con lo que enseña la app: tu nivel lo dice un examen oficial. <a href="#/nivel">Mídete con el examen de muestra</a>; si ya lo hiciste, usa otro modelo oficial, porque de ese recuerdas las respuestas.</p>}
        <Missed ids={res.missed} pack={pack} />
        {(res.oral || res.texts.length > 0) && <p><small>{res.oral?.by === "pareja" ? "Los textos los evaluaste tú y la parte oral, tu pareja" : res.texts.length ? "Los textos y la parte oral los evaluaste tú" : "La parte oral la evalúas tú"}: la app no mide la calidad de tu italiano ni tu pronunciación.</small></p>}
        {startedAt.current > 0 && !resumed.current && <p><small>Tiempo total: {clock((finishedAt.current - startedAt.current) / 1000)} (sugerido: unos {Math.round(examSecs / 60)} min).</small></p>}
        <div className="actions-bottom" style={{ gap: 10 }}><a className="button primary" style={{ flex: 1 }} href="#/ruta">Ver todo el camino</a>{!res.passedAll && <button type="button" style={{ flex: 1 }} onClick={() => { setTries(saved.current?.tries ?? tries + 1); setLast(saved.current?.lastExam); setRunDone(null); setPartial(null); setReadIdx(0); textRes.current = []; readAcc.current = []; resumed.current = false; setRes(null); setPhase("intro"); }}>Reintentar</button>}</div>
      </main>
    );
  }
  if (phase === "intro" && pendingExam?.run) {
    const p = pendingExam, readLeft = p.score ? 0 : readings.length - (p.readDone ?? 0), left = Math.max(0, texts.length - p.texts.length);
    const fresh = async () => {   // examen nuevo: se descarta lo entregado y se pasa a la otra versión
      const u = (await store.allUnits()).find((x) => x.unitId === hitoId(level));
      if (!u) return;
      texts.forEach((_, k) => clearDraft(draftKey(k)));
      await store.putUnit({ ...u, pendingExam: undefined, tries: p.attempt + 1 });
      setTries(p.attempt + 1);
      setPendingExam(undefined);
    };
    const resume = () => {
      textRes.current = p.texts;
      setRunDone(p.run!);
      readAcc.current = p.read ?? [];
      if (!p.score && readLeft <= 0) { const read = p.read ?? []; void afterQuestions(scoreMilestone([...p.run!.parts, ...read.map((x) => x.part)], [...p.run!.answers, ...read.map((x) => x.ok)], level, p.run!.unsure)); return; }
      if (!p.score) { setReadIdx(p.readDone ?? 0); startedAt.current = Date.now(); resumed.current = true; setPhase("read"); return; }
      setPartial(p.score);
      setTextIdx(p.texts.length);
      setPhase(left ? "text" : texts.length ? "oral" : "oral-self");
    };
    const rest = [readLeft > 0 && `${readLeft} ${readLeft === 1 ? "lectura o audio" : "lecturas y audios"}`, left > 0 && (left === 1 ? "un texto" : "dos textos"), !!task && "la parte oral"].filter((x): x is string => !!x);
    const minutes = readLeft * 4 + texts.slice(p.texts.length).reduce((n, t) => n + t.minutes, 0);
    return (
      <main>
        <p><a className="tap" href="#/" style={{ textDecoration: "none" }}>‹ Camino</a></p>
        <h1>{rest.length === 1 && task ? "Te falta la parte oral" : "Sigue tu examen"}</h1>
        <p>Lo que ya entregaste del examen de {level} quedó guardado el {new Date(p.at).toLocaleDateString("es")}.{rest.length > 1 && ` Te falta: ${rest.slice(0, -1).join(", ")} y ${rest.at(-1)}.`}{minutes > 0 && ` Son unos ${minutes} minutos${task ? ", más la parte oral" : ""}.`}{texts.length > 0 && " La parte oral son unos 10 minutos con tu pareja, dentro de los 30 de la semana."}</p>
        <div className="actions-bottom"><button type="button" className="primary block" onClick={resume}>{rest.length === 1 && task ? "Hacer la parte oral" : "Seguir el examen"}</button></div>
        {dropping
          ? <div className="note" role="alert"><p>Se borra lo que ya entregaste y no se puede recuperar.</p><p className="twobtn"><button type="button" onClick={() => setDropping(false)}>Conservarlo</button><button type="button" onClick={() => { setDropping(false); void fresh(); }}>Sí, descartarlo</button></p></div>
          : <p><button type="button" className="link" onClick={() => setDropping(true)}>Descartarlo y empezar un examen nuevo</button></p>}
      </main>
    );
  }
  if (phase === "intro") {
    const secs = exam.run.reduce((s, i) => s + estimateSeconds(i.kind), 0), half = loadRunFrozen(`hito:${level}:${tries}`);
    return (
      <main>
        <p><a className="tap" href="#/ruta" style={{ textDecoration: "none" }}>‹ Todo el camino</a></p>
        <h1>Ensayo final de {level}</h1>
        <ul className="exam-parts" aria-label="Partes del ensayo">
          <li><strong>{exam.recognition} preguntas</strong> de elegir, completar y ordenar</li>
          <li><strong>{exam.write} frases</strong> para escribir en italiano y <strong>{exam.listen} dictados</strong></li>
          {readings.length > 0 && <li><strong>{readings.length} textos nuevos</strong>: {readings.filter((x) => x.listenOnly).length} para escuchar y {readings.filter((x) => !x.listenOnly).length} para leer</li>}
          {texts.length > 0 && <li>{texts.map((t, i) => `${i ? t.title.toLowerCase() : t.title} de ${t.min} a ${t.max} palabras`).join(" y ")}, con tiempo</li>}
          {task && <li>{texts.length ? <>Una <strong>conversación</strong> que valora tu pareja, ahora o en su próxima sesión</> : <>Una <strong>tarea oral</strong> que te autoevalúas con una rúbrica</>}</li>}
        </ul>
        <p>Dura unos <strong>{Math.round(examSecs / 60)} min</strong>. Se aprueba con {Math.round(HITO.PASS_GLOBAL * 100)} % o más en total y {Math.round(HITO.PASS_PART * 100)} % o más en cada parte.</p>
        <details className="ficha">
          <summary><strong>Las reglas del ensayo</strong></summary>
          <ul>
            <li>No hay segundo intento ni se repite lo fallado: adivinar no alcanza.</li>
            <li>Ves la ayuda de las palabras que no se enseñaron. Los textos van sin traducción y los de escuchar no se muestran.</li>
            <li>Si tu frase es correcta pero distinta de la que tiene la app, decide la IA (si está encendida en Ajustes), no tú.</li>
            <li>El cronómetro solo informa. Puedes salir y seguir después.</li>
            <li>Las preguntas son {Math.round(hitoOf(level).lex * 100)} % de vocabulario y {100 - Math.round(hitoOf(level).lex * 100)} % de gramática y sonidos ({formatDuration(secs)} sin contar los textos).</li>
            {task && <li>{texts.length ? "La parte oral se aprueba con 60 %, según tu pareja." : "La parte oral se aprueba cumpliendo la mitad de la rúbrica."}</li>}
          </ul>
        </details>
        {last && <section aria-label="Tu último intento"><h2>Tu último intento</h2><p>{new Date(last.at).toLocaleDateString("es")}: {Math.round(last.total * 100)} % en total, {last.passed ? "aprobado" : "no aprobado"}.</p></section>}
        {last && !last.passed && <Missed ids={last.missed} pack={pack} />}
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
        {half && <p className="note" role="status">Vas por la pregunta {Math.min(half.pos + 1, exam.run.length)} de {exam.run.length}{rest ? `; después vienen ${rest}` : ""}.</p>}
        <div className="actions-bottom"><button type="button" className="primary block" onClick={() => { startedAt.current = Date.now(); resumed.current = !!half; setPhase("run"); }}>{half ? "Seguir donde lo dejaste" : "Empezar"}</button></div>
      </main>
    );
  }
  if (phase === "run") {
    return (
      <main className="focus">
        <ExamClock startedAt={startedAt.current} suggestedSecs={examSecs} resumed={resumed.current} />
        {rest && <p className="runner-meta">Preguntas · después, {rest}</p>}
        <ItemRunner items={exam.run} exitHref="#/ruta" overrideBudget={0} persistKey={`hito:${level}:${tries}`} onFinish={async (r) => {
          readAcc.current = [];
          await checkpoint({ run: { parts: exam.parts, answers: r.answers, codes: r.codes, unsure: r.unsure } });
          setRunDone({ parts: exam.parts, answers: r.answers, codes: r.codes, unsure: r.unsure });
          if (readings.length) { setReadIdx(0); setPhase("read"); return; }
          await afterQuestions(scoreMilestone(exam.parts, r.answers, level, r.unsure));
        }} />
      </main>
    );
  }
  if (phase === "read" && runDone) {
    return (
      <main className="focus">
        <ExamClock startedAt={startedAt.current} suggestedSecs={examSecs} resumed={resumed.current} />
        <p className="runner-meta">Texto {readIdx + 1} de {readings.length} · {readings[readIdx].listenOnly ? "escuchar" : "leer"}</p>
        <ReadingStep key={readings[readIdx].r.id} reading={readings[readIdx].r} hideTranslation listenOnly={readings[readIdx].listenOnly} exitHref="#/ruta" onFinish={async (correct, total) => {
          readAcc.current.push(...Array.from({ length: total }, (_, i) => ({ part: readings[readIdx].part, ok: i < correct })));
          await checkpoint({ read: readAcc.current, readDone: readIdx + 1 });
          if (readIdx + 1 < readings.length) { setReadIdx(readIdx + 1); return; }
          const parts = [...runDone.parts, ...readAcc.current.map((x) => x.part)];
          await afterQuestions(scoreMilestone(parts, [...runDone.answers, ...readAcc.current.map((x) => x.ok)], level, runDone.unsure));
        }} />
      </main>
    );
  }
  if (phase === "text") {
    return <MilestoneText key={textIdx} level={level as "A1" | "A2"} spec={texts[textIdx]} index={textIdx} count={texts.length} store={store} pack={pack} draftKey={draftKey(textIdx)} onDone={(t) => {
      textRes.current = [...textRes.current, t];
      void checkpoint({});
      if (textIdx + 1 < texts.length) { setTextIdx(textIdx + 1); return; }
      if (task) setPhase("oral"); else void save(partial!, null);
    }} />;
  }
  if (phase === "oral") {   // niveles con textos (A2): la parte oral es con tu pareja, ahora o en la próxima sesión
    const later = async () => {
      await checkpoint({});
      window.location.hash = "#/";
    };
    return (
      <main>
        <p className="runner-meta">Última parte: hablar</p>
        <h1>Hablar con tu pareja</h1>
        <p>Tu pareja te hace cinco o seis preguntas que no has visto y valora si te entendió. Hablas unos {task ? task.speak_min ?? task.minutes : 3} minutos; con la preparación y la valoración, reserva 10.</p>
        <p><button type="button" className="block" onClick={() => void later()}>Guardar y hacerla en nuestra sesión</button></p>
        <p><small>Hasta que alguien te escuche, el ensayo queda sin cerrar: la app no puede saber si se te entiende.</small></p>
        <div className="actions-bottom"><button type="button" className="primary block" onClick={() => setPhase("oral-pair")}>Hacerla ahora</button></div>
      </main>
    );
  }
  if (phase === "oral-pair") return <PartnerOral task={task!} store={store} onExit={() => setPhase("oral")} onDone={(o) => void save(partial!, o)} />;
  return (
    <main>
      <p className="runner-meta">Última parte: hablar</p>
      <TaskRun exam task={task!} store={store} onExit={() => setPhase("intro")} onComplete={(checked, total) => void save(partial!, { checked, total, by: "yo" })} />
    </main>
  );
}
