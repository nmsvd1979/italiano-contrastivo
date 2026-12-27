import { useEffect, useMemo, useState } from "react";
import type { ContentPack, CourseModule, Unit } from "../content/load";
import { CHECK_PER_UNIT, checkItems, type LessonResult, lessonResults, moduleUnits } from "../state/diagnostico";
import { moduleProgressId, moduleViews } from "../state/modules";
import { nivelOf, topicsToCheck } from "../state/nivel";
import { isPreview } from "../state/preview";
import { placeUnits, wantUnits } from "../state/progress";
import { clearRun, loadRunFrozen } from "../state/runState";
import { type LevelRecord, localDate, type Store, type UnitProgress } from "../state/store";
import { EmptyState, Loading } from "./kit/EmptyState";
import { useStrandTimer } from "./kit/useStrandTimer";
import { useTopOn } from "./kit/useScrollTop";
import { fromItems, ItemRunner } from "./ItemRunner";

/** `scope` de la prueba que nace de los temas fallados en el examen. */
export const EXAM_SCOPE = "examen";
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
type Data = { units: UnitProgress[]; levels: LevelRecord[] };

/**
 * Prueba corta de lecciones: la lista de módulos (`#/ubicacion`), la de un módulo (`#/ubicacion/m03`) o la de los temas que fallaste en el
 * examen (`#/ubicacion/examen`). Dice qué lecciones ya sabes, nunca tu nivel.
 */
export function PlacementScreen({ pack, store, scope }: { pack: ContentPack; store: Store; scope?: string }) {
  const [data, setData] = useState<Data | null>(null);
  useEffect(() => { void Promise.all([store.allUnits(), store.allLevels()]).then(([units, levels]) => setData({ units, levels })); }, [store]);
  if (!data) return <Loading />;
  if (!scope) return <ModuleList pack={pack} data={data} />;
  return <Check key={scope} pack={pack} store={store} scope={scope} data={data} />;
}

const pendingOf = (module: CourseModule, pack: ContentPack, units: UnitProgress[]): Unit[] => {
  const byId = new Map(units.map((u) => [u.unitId, u]));
  return moduleUnits(module, pack).filter((u) => !byId.get(u.id)?.completed);
};

function ModuleList({ pack, data }: { pack: ContentPack; data: Data }) {
  const modules = pack.course.modules ?? [];
  const done = (m: CourseModule) => !!data.units.find((u) => u.unitId === moduleProgressId(m))?.completed;
  const rows = modules.filter((m) => !done(m)).map((m) => ({ module: m, n: pendingOf(m, pack, data.units).length })).filter((r) => r.n > 0);
  return (
    <main className="plain">
      <p><a className="tap" href="#/" style={{ textDecoration: "none" }}>‹ Camino</a></p>
      <h1>Qué lecciones ya sabes</h1>
      <p>Elige un módulo. Son dos preguntas por lección, una de ellas escribiendo. Te saltas <strong>solo</strong> las lecciones con las dos correctas; vuelven en tus repasos.</p>
      <p><small>Dice qué lecciones sabes, no tu nivel. Para eso está <a href="#/nivel">el examen de muestra</a>.</small></p>
      {rows.length === 0 && <p>Ya hiciste o comprobaste todas las lecciones.</p>}
      {pack.course.levels.map((level) => {
        const mine = rows.filter((r) => r.module.level === level.id);
        return mine.length > 0 && (
          <section key={level.id}><h2>{level.id}</h2>
            <ul className="nlist">{mine.map(({ module, n }) => <li key={module.id}><a className="tap" href={`#/ubicacion/${module.id}`}>{module.title}</a><small>{count(n, "lección", "lecciones")}, {n * CHECK_PER_UNIT} preguntas</small></li>)}</ul>
          </section>
        );
      })}
    </main>
  );
}

function Check({ pack, store, scope, data }: { pack: ContentPack; store: Store; scope: string; data: Data }) {
  const views = useMemo(() => moduleViews(pack.course, data.units, false), [pack, data]);
  const nivel = useMemo(() => nivelOf(data.levels), [data]);
  const exam = scope === EXAM_SCOPE;
  const view = views.modules.find((m) => m.module.id === scope);
  const attempt = data.levels.filter((l) => l.scope === scope).length;
  // La lista se fija al entrar: marcar lecciones al final no debe cambiarla.
  const [{ units, items }] = useState(() => {
    const reached = new Set(views.modules.filter((m) => m.state !== "locked").flatMap((m) => m.module.units));
    const ask = exam ? [...new Set(topicsToCheck(nivel, pack.course, data.units, reached).check.flatMap((t) => t.units))] : view ? pendingOf(view.module, pack, data.units) : [];
    return checkItems(ask, pack, attempt);
  });
  // Con la lista en la clave: si cambian las lecciones pendientes, una prueba a medias de otra lista no se mezcla con esta.
  const runKey = `comprobar${isPreview() ? ":prueba" : ""}:${scope}:${attempt}:${units.map((u) => u.id).join("-")}`;
  const [half, setHalf] = useState(() => loadRunFrozen(runKey) !== null);
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<LessonResult[] | null>(null);
  const [saveError, setSaveError] = useState(false);
  useTopOn(result ? "result" : started ? "run" : "intro");
  useStrandTimer(store, "foco", started && !result);
  const back = exam ? { href: "#/nivel/hacer", label: "Qué hacer ahora" } : { href: view ? `#/modulo/${scope}` : "#/ubicacion", label: view ? "El módulo" : "Todos los módulos" };
  /** En su módulo las falladas se estudian en orden; las del examen y las de un módulo que dejaste atrás entran primero al plan. */
  const first = exam || !!view?.aside;

  const finish = async (answers: boolean[]) => {
    const now = new Date(), res = lessonResults(units, answers);
    const known = res.filter((r) => r.known).map((r) => r.unit), failed = res.filter((r) => !r.known).map((r) => r.unit);
    setResult(res);
    try {
      await placeUnits(store, known, now);
      if (first) await wantUnits(store, failed, exam ? "examen" : "prueba", now);
      if (exam && nivel?.exam) await store.putLevel({ ...nivel.exam, checked: [...new Set([...(nivel.exam.checked ?? []), ...units.map((u) => u.id)])] });
      await store.putLevel({ id: `diagnostico-${now.toISOString()}`, date: localDate(now), kind: "diagnostico", scope, lessons: { sabe: known.length, por_estudiar: failed.length } });
    } catch { setSaveError(true); }
  };

  if (!exam && !view) return <EmptyState title="No encontré ese módulo." action={{ href: "#/ubicacion", label: "Ver los módulos" }} />;
  if (!units.length) return <EmptyState title="No hay nada que comprobar aquí." body={exam ? "Ya comprobaste los temas de tu examen, o llegarán en tu camino." : "Ya hiciste o comprobaste las lecciones de este módulo."} action={back} />;

  if (result) {
    const known = result.filter((r) => r.known), failed = result.filter((r) => !r.known);
    const row = (r: LessonResult, text: string) => <li key={r.unit.id} className="nres"><b>{r.unit.title}</b><span className="q" data-ok={r.known}>{r.right} de {CHECK_PER_UNIT}</span><small>{text}</small></li>;
    const modules = views.modules, at = modules.findIndex((m) => m.module.id === scope);
    const next = exam ? undefined : modules.slice(at + 1).find((m) => m.state !== "completed" && pendingOf(m.module, pack, data.units).length > 0);
    return (
      <main className="plain">
        <h1>{count(failed.length, "lección por estudiar", "lecciones por estudiar")}, {known.length} {known.length === 1 ? "sabida" : "sabidas"}</h1>
        {saveError && <p role="alert" className="alert">No se pudo guardar el resultado en este dispositivo. Cuando puedas, repite la prueba.</p>}
        {exam && <p>Ya se sabe qué errores del examen eran descuidos y cuáles no.</p>}
        {failed.length > 0 && <><h2>{failed.length === 1 ? (first ? "Entra primero en tu plan" : "La estudias en el módulo") : first ? "Entran primero en tu plan" : "Las estudias en el módulo"}</h2>{first && failed.length > 1 && <p>De a una por día.</p>}<ul className="nlist">{failed.map((r) => row(r, r.right ? "Acertaste una sola." : "Ninguna correcta."))}</ul></>}
        {known.length > 0 && <><h2>{known.length === 1 ? "Queda" : "Quedan"} para repaso</h2><ul className="nlist">{known.map((r) => row(r, "Si la fallas en un repaso, vuelve a tu plan."))}</ul></>}
        {!exam && <p>Entender, hablar, escribir y la prueba final del módulo se mantienen.</p>}
        {next && <p><a className="tap" href={`#/ubicacion/${next.module.id}`}>Probar el módulo siguiente: {next.module.title}</a></p>}
        <div className="actions-bottom"><a className="button primary block" href="#/">Ver mi plan</a></div>
      </main>
    );
  }

  if (!started) {
    const saved = exam ? 0 : moduleUnits(view!.module, pack).length - units.length;
    return (
      <main className="plain">
        <p><a className="tap" href={back.href} style={{ textDecoration: "none" }}>‹ {back.label}</a></p>
        <h1>{exam ? "Comprobar lo que fallaste" : "¿Ya sabes algo de este módulo?"}</h1>
        <p>{exam ? "Un error del examen puede ser un descuido. Con dos preguntas por lección se ve cuáles hay que estudiar." : <>{view!.module.title}. Con {items.length} preguntas ves qué lecciones puedes saltarte.</>}</p>
        <ul className="nlist">{units.map((u) => <li key={u.id}><b>{u.title}</b><small>{CHECK_PER_UNIT} preguntas</small></li>)}</ul>
        {saved > 0 && <p><small>{count(saved, "lección ya está hecha o comprobada", "lecciones ya están hechas o comprobadas")}.</small></p>}
        <p>{exam ? "Las que falles entran primero en tu plan." : "Solo te saltas una lección si aciertas sus dos preguntas. Entender, hablar, escribir y la prueba final del módulo se mantienen."}</p>
        <div className="actions-bottom"><button type="button" className="primary block" onClick={() => setStarted(true)}>{half ? "Seguir donde quedaste" : `Empezar, ${items.length} preguntas`}</button>{half && <button type="button" className="block" onClick={() => { clearRun(runKey); setHalf(false); setStarted(true); }}>Empezar de nuevo</button>}</div>
      </main>
    );
  }
  return (
    <main className="focus">
      <ItemRunner items={fromItems(items)} exitHref={back.href} track={false} persistKey={runKey} onFinish={(r) => void finish(r.answers)} />
    </main>
  );
}
