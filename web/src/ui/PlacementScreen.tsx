import { useTopOn } from "./kit/useScrollTop";
import { useEffect, useMemo, useState } from "react";
import type { ContentPack, CourseModule, Unit } from "../content/load";
import { blockItems, classifyModule, diagnosticItems, moduleUnits, shouldStopDiagnostic, unitsToMaster, type DiagBlock as Block, type DiagClass } from "../state/diagnostico";
import { blockKey, clearPlacement, loadPlacement, savePlacement } from "../state/placementRun";
import { placeUnits } from "../state/progress";
import { clearRun } from "../state/runState";
import { localDate, type Store } from "../state/store";
import { useStrandTimer } from "./kit/useStrandTimer";
import { fromItems, ItemRunner } from "./ItemRunner";

/** En qué módulo vas y cuántos hay: contando también las lecciones que se revisan, el total crecía a mitad de la prueba (de 22 a 26). */
const placeOf = (queue: Block[], idx: number) => { const mods = queue.filter((b) => b.kind === "modulo"); return { at: mods.findIndex((b) => b.module.id === queue[idx].module.id) + 1, total: mods.length }; };
type Result = { mastered: Unit[]; start?: Unit; classes: { module: CourseModule; klass: DiagClass }[]; stopped: boolean };

/** Módulos del curso, en la ruta, con sus unidades. */
const modulesOf = (pack: ContentPack): CourseModule[] => pack.course.modules ?? [];

/**
 * Diagnóstico «Qué sabes y qué no». Por módulo: 6 preguntas (la mitad, escribir desde el español). Un módulo «sabe» deja sus
 * unidades dominadas; «a medias» se revisa unidad por unidad (2 preguntas); «por estudiar» no se toca. Se corta tras 3 seguidos por estudiar.
 */
export function PlacementScreen({ pack, store }: { pack: ContentPack; store: Store; units?: Unit[] }) {
  const modules = useMemo(() => modulesOf(pack), [pack]);
  const [started, setStarted] = useState(false);
  const [queue, setQueue] = useState<Block[]>([]);
  const [idx, setIdx] = useState(0);
  const [mastered, setMastered] = useState<Unit[]>([]);
  const [classes, setClasses] = useState<Result["classes"]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [attempt, setAttempt] = useState<number | null>(null);   // cuántas veces ya la terminaste: cada vez salen otras frases
  useTopOn(result ? "result" : started ? idx : "intro");
  useStrandTimer(store, "foco", started && !result);
  useEffect(() => { void store.allLevels().then((all) => setAttempt(all.filter((l) => l.kind === "diagnostico").length)); }, [store]);

  const list = useMemo(() => blockItems(queue.slice(0, idx + 1), pack, attempt ?? 0), [queue, idx, pack, attempt]);
  const half = useMemo(() => (attempt === null || started ? null : loadPlacement(pack, attempt)), [pack, attempt, started]);
  useEffect(() => { if (started && !result && queue.length) savePlacement({ queue, idx, mastered, classes }, attempt ?? 0); }, [started, result, queue, idx, mastered, classes, attempt]);

  /** Guarda al instante lo que se sabe (si sales a medias, no se pierde). */
  const keep = (units: Unit[]) => (units.length ? placeUnits(store, units, new Date()) : Promise.resolve());

  const finish = async (m: Unit[], cls: Result["classes"], stopped: boolean) => {
    const now = new Date();
    clearPlacement();
    const count = (k: DiagClass) => cls.filter((c) => c.klass === k).length;
    void store.putLevel({ id: `diagnostico-${now.toISOString()}`, date: localDate(now), kind: "diagnostico", modules: { sabe: count("sabe"), a_medias: count("a_medias"), por_estudiar: count("por_estudiar") } });
    const done = new Set(m.map((u) => u.id));
    const start = pack.course.units.find((u) => !done.has(u.id) && !u.level.endsWith("+"));
    setResult({ mastered: m, start, classes: cls, stopped });
  };

  /** Tras un bloque: pasa al siguiente, o termina si ya no quedan bloques. */
  const advance = (nextQueue: Block[], m: Unit[], cls: Result["classes"]) => {
    if (idx + 1 < nextQueue.length) {
      setIdx(idx + 1);
      setQueue(nextQueue);
      setMastered(m);
      setClasses(cls);
      return;
    }
    void finish(m, cls, false);
  };

  if (result) {
    const home = (pack.course.modules ?? []).find((m) => !!result.start && m.units.includes(result.start.id));   // Ruta y Hoy nombran el módulo: aquí también (docs/loop/ronda-22-disenador.md, I1)
    return (
      <main>
        <h1>Tu mapa</h1>
        {result.stopped && <p>Llevas tres módulos seguidos por estudiar: lo que sigue va después, para que empieces por ahí.</p>}
        {result.mastered.length ? (
          <>
            <p>Ya sabes {result.mastered.length} {result.mastered.length === 1 ? "lección" : "lecciones"}; quedan completadas y volverán en tus repasos:</p>
            <ul>{result.mastered.map((u) => <li key={u.id}>{u.title}</li>)}</ul>
          </>
        ) : <p>Ninguna lección salió sabida: empiezas desde el principio, que es lo normal.</p>}
        <h2>Por módulo</h2>
        <ul>{result.classes.map((c) => <li key={c.module.id}>{c.module.title}: {c.klass === "sabe" ? "sabes" : c.klass === "a_medias" ? "a medias" : "por estudiar"}</li>)}</ul>
        {result.start && <p>Empiezas en: <strong>{home ? `${home.level} · ${home.title}` : `${result.start.level} · ${result.start.title}`}</strong>{home && <>. Su primera lección por estudiar es «{result.start.title}»</>}.</p>}
        <p><small>Esto mide lo que enseña esta app. No es tu nivel CEFR: para eso hay un examen oficial de muestra, fuera de la app.</small></p>
        <div className="actions-bottom"><a className="button primary block" href="#/ruta">Ver mi ruta</a></div>
      </main>
    );
  }

  const begin = () => {
    const blocks: Block[] = modules.filter((m) => diagnosticItems(m, pack).length > 0).map((module) => ({ kind: "modulo", module }));
    if (!blocks.length) { void finish([], [], false); return; }
    setQueue(blocks); setIdx(0); setMastered([]); setClasses([]);
    setStarted(true);
  };
  if (!started) {
    return (
      <main>
        <p><a className="tap" href="#/" style={{ textDecoration: "none" }}>‹ Camino</a></p>
        <h1>Qué sabes y qué no</h1>
        <p>Recorre los módulos con frases que todavía no viste. En cada módulo hay 6 preguntas: la mitad te pide <strong>escribir en italiano</strong>, así no se aciertan adivinando.</p>
        <p>Si sabes 5 de 6, el módulo queda sabido. Si sale a medias, revisamos sus lecciones una por una. Tras tres módulos seguidos por estudiar, se detiene. Puedes salir y seguir después: se guarda 7 días.</p>
        <p><small>Mide lo que enseña esta app; no es tu nivel CEFR (para eso, un examen oficial de muestra).</small></p>
        {half ? (
          <div className="actions-bottom">
            <button type="button" className="primary block" onClick={() => { setQueue(half.queue); setIdx(half.idx); setMastered(half.mastered); setClasses(half.classes); setStarted(true); }}>Seguir en el módulo {placeOf(half.queue, half.idx).at}</button>
            <button type="button" className="block" onClick={() => { half.queue.forEach((_, k) => clearRun(blockKey(attempt ?? 0, k))); begin(); }}>Empezar de nuevo</button>
          </div>
        ) : <div className="actions-bottom"><button type="button" className="primary block" disabled={attempt === null} onClick={begin}>Empezar</button></div>}
      </main>
    );
  }

  if (!queue.length) return null;
  const cur = queue[idx];
  const { at, total } = placeOf(queue, idx);
  const mine = queue.filter((b) => b.kind === "unidad" && b.module.id === cur.module.id);
  return (
    <main className="focus">
      <p className="runner-meta">Módulo {at} de {total} · {cur.kind === "modulo" ? cur.module.title : `lección ${mine.indexOf(cur) + 1} de ${mine.length}: ${cur.unit.title}`}</p>
      <ItemRunner key={`${cur.kind}-${idx}`} items={fromItems(list)} exitHref="#/" track={false} persistKey={blockKey(attempt ?? 0, idx)} onFinish={(r) => {
        if (cur.kind === "unidad") {
          const won = r.correct === r.total && r.total > 0;
          if (won) void keep([cur.unit]);
          const m = won ? [...mastered, cur.unit] : mastered;
          advance(queue, m, classes);
          return;
        }
        const klass = classifyModule(r.correct, r.total);
        const cls = [...classes, { module: cur.module, klass }];
        const sabidas = unitsToMaster(cur.module, pack, klass);
        void keep(sabidas);
        const m = [...mastered, ...sabidas];
        if (shouldStopDiagnostic(cls.map((c) => c.klass))) { void finish(m, cls, true); return; }
        const extra: Block[] = klass === "a_medias" ? moduleUnits(cur.module, pack).map((unit) => ({ kind: "unidad" as const, module: cur.module, unit })) : [];
        const next = [...queue.slice(0, idx + 1), ...extra, ...queue.slice(idx + 1)];
        advance(next, m, cls);
      }} />
    </main>
  );
}
