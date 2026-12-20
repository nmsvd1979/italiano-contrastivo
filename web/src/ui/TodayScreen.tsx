import { STEP_LABEL } from "../state/course";
import { type SessionBlock, sectionOf, SECTION_LABEL, type PlanSection } from "../state/dayplan";
import { MODULE_STEP_LABEL } from "../state/modules";
import type { TodayPlan } from "../state/session";
import type { DayProgress } from "../state/store";
import type { Seconds } from "../state/strands";
import { totalSeconds } from "../state/strands";
import { DAILY_MIN_SECONDS } from "../state/targets";
import type { ContrastData } from "./kit/ContrastCard";
import { DayRing } from "./kit/DayRing";
import { Icon } from "./kit/Icon";
import { ModuleMotif, toneOf } from "./kit/ModuleMotif";
import { ModuleStrip } from "./kit/ModuleStrip";
import { PathList } from "./kit/PathList";
import { Tag } from "./kit/Tag";
import { WeekBar } from "./kit/WeekBar";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
export type Streak = { streak: number; studiedToday: boolean; protectorUsed: boolean };

/** Qué hace «Continuar»: primero el repaso si hay tarjetas vencidas, luego el refuerzo si toca y, si no, el siguiente paso de tu unidad. */
export function nextAction(plan: TodayPlan, refuerzoPending = false, diferidaPending = false): { href: string; label: string } {
  const pending = plan.review.due + plan.review.newAvailable;
  if (plan.review.due > 0) return { href: "#/repaso", label: "Repaso" };
  if (refuerzoPending) return { href: "#/debiles", label: "Refuerzo" };
  if (diferidaPending) return { href: "#/diferida", label: "Prueba diferida" };
  if (plan.unit) return { href: `#/unidad/${plan.unit.view.unit.id}/${plan.unit.step}`, label: STEP_LABEL[plan.unit.step] };
  if (plan.module) return { href: `#/modulo/${plan.module.view.module.id}/${plan.module.step}`, label: MODULE_STEP_LABEL[plan.module.step] };
  if (plan.milestone && !plan.milestone.passed) return { href: `#/hito/${plan.milestone.level}`, label: `Examen de nivel ${plan.milestone.level}` };
  if (pending + plan.review.filler > 0) return { href: "#/repaso", label: "Repaso" };
  return { href: "#/ruta", label: "Ver la ruta" };
}

/**
 * Meta del día: cuánto es el plan completo de hoy y cuánto se recomienda (30 min de estudio activo).
 * `recommended`: cuántas de las tareas pendientes caben en lo que falta para los 30 min; las demás son extra.
 */
function DayGoal({ day, pending, recommended }: { day: DayProgress; pending?: SessionBlock[]; recommended: number }) {
  const total = totalSeconds(day.seconds ?? {});
  const mins = Math.floor(total / 60);
  const rec = DAILY_MIN_SECONDS / 60;
  const met = total >= DAILY_MIN_SECONDS;
  const minOf = (bs: SessionBlock[]) => Math.max(1, Math.round(bs.reduce((n, x) => n + x.seconds, 0) / 60));
  const extra = (pending?.length ?? 0) - recommended;
  return (
    <div className="dayrow" role="group" aria-label="Meta de hoy">
      <DayRing seconds={total} goalSeconds={DAILY_MIN_SECONDS} />
      <div className="t">
        <b>{met ? `Hoy llevas ${mins} min: cumpliste los ${rec} recomendados` : `Hoy llevas ${mins} de ${rec} min recomendados`}</b>
        {!pending ? null : pending.length > 0 ? (
          <>
            <small>Plan completo de hoy: {plural(pending.length, "tarea", "tareas")}, unos {minOf(pending)} min.</small>
            <small>{met
              ? "Todo lo que hagas ahora es extra: suma, pero no es obligatorio."
              : extra > 0
                ? `Recomendado: ${recommended === pending.length ? "todas" : recommended === 1 ? "la primera" : `las ${recommended} primeras`} (unos ${minOf(pending.slice(0, recommended))} min). ${plural(extra, "tarea marcada", "tareas marcadas")} «Extra» si te sobra tiempo.`
                : "Todo cabe en lo recomendado."}</small>
          </>
        ) : <small>No quedan tareas en el plan de hoy.</small>}
      </div>
    </div>
  );
}

/** `phrase`: un ejemplo real (frase de fuente abierta) de la lección de hoy, para abrir la pantalla con el italiano. */
export function TodayScreen({ plan, day, storeError, firstTime, streak, blocks, week, phrase, backupReminder }: { plan: TodayPlan; day: DayProgress; storeError?: string | null; firstTime?: boolean; streak?: Streak; blocks?: SessionBlock[]; week?: Seconds; phrase?: ContrastData; /** Hace 14 días o más que no guardas una copia de tu progreso. */ backupReminder?: boolean }) {
  const pending = plan.review.due + plan.review.newAvailable;
  const { unit, route } = plan;
  const refuerzoPending = !!blocks?.some((b) => b.href === "#/debiles" && !b.done);
  const diferidaPending = !!blocks?.some((b) => b.href === "#/diferida" && !b.done);
  // «Continuar» va a la primera fila sin hacer; el repaso solo cuenta si hay tarjetas vencidas (como antes: lo nuevo espera).
  const firstPending = blocks?.find((b) => !b.done && !(b.label === "Repaso" && plan.review.due === 0));
  const action = firstPending ? { href: firstPending.href, label: firstPending.label } : nextAction(plan, refuerzoPending, diferidaPending);
  const nothingToday = day.reviewsDone === 0 && plan.stepsToday === 0;
  const moduleIndex = plan.place?.view.index ?? plan.module?.view.index;
  const pendingBlocks = blocks?.filter((x) => !x.done) ?? [];
  // Lo recomendado: las tareas pendientes, en el orden en que se ven, hasta completar los 30 min de hoy (la que cruza el límite cuenta).
  const left = Math.max(0, DAILY_MIN_SECONDS - totalSeconds(day.seconds ?? {}));
  let acc = 0, recommended = 0;
  const ordered = (['aprender', 'entender', 'fluidez'] as PlanSection[]).flatMap((s) => pendingBlocks.filter((b) => sectionOf(b) === s));
  for (const b of ordered) { if (acc >= left) break; acc += b.seconds; recommended++; }
  const extraSet = new Set(ordered.slice(recommended));
  const sections = (blocks ? (['aprender', 'entender', 'fluidez'] as PlanSection[]) : []).map((s) => ({ s, items: blocks!.map((b, i) => ({ b, i })).filter((x) => sectionOf(x.b) === s) })).filter((sec) => sec.items.length > 0);
  return (
    <main className="today" data-tone={moduleIndex === undefined ? undefined : toneOf(moduleIndex)}>
      <div className="top">
        <h1>Hoy</h1>
        {streak && streak.streak > 0 && (
          <span className="chip" title={streak.protectorUsed ? "Un día sin estudiar se perdonó (protector semanal)" : undefined}>
            <Icon name="racha" />{plural(streak.streak, "día", "días")}{streak.studiedToday ? "" : " · estudia hoy"}
          </span>
        )}
      </div>
      {storeError && <p role="alert" className="alert">{storeError}</p>}
      {backupReminder && <p className="note"><small>Hace más de dos semanas que no guardas una copia de tu progreso, que vive solo en este teléfono. <a href="#/ajustes">Guardar copia</a></small></p>}
      {firstTime && (
        <details className="how">
          <summary>Cómo empezar</summary>
          <p>Aquí está tu plan de hoy, en orden: cada módulo es una situación (por ejemplo, presentarte): entras con un texto real, estudias sus lecciones, hablas y escribes tú, y cierras con una prueba. Solo tienes que seguir las filas; el repaso te devuelve lo aprendido justo antes de olvidarlo. Como referencia, apunta a unos 30 minutos al día. Si ya sabes algo, la <a href="#/ubicacion">prueba de ubicación</a> te deja saltarlo.</p>
        </details>
      )}
      <div className="hero">
        {moduleIndex !== undefined && <ModuleMotif index={moduleIndex} className="motif motif-bg" />}
        {unit ? (
          <>
            <div className="eyebrow">{plan.place ? `${plan.place.level} · Módulo ${plan.place.module} de ${plan.place.modules}${plan.place.capsule ? ` · Lección ${plan.place.capsule} de ${plan.place.capsules}` : ""}` : `${unit.view.unit.level} · Unidad ${unit.view.index + 1} de ${route.total}`}</div>
            {phrase ? (
              <>
                <p className="phrase" lang="it" data-long={(phrase.before + phrase.changed + phrase.after).length > 26}>{phrase.before}<mark>{phrase.changed}</mark>{phrase.after}</p>
                <p className="gloss">{phrase.es}</p>
                <p className="unit-title">{unit.view.unit.title}</p>
              </>
            ) : <div className="title" lang="it">{unit.view.unit.title}</div>}
          </>
        ) : plan.module ? (
          <>
            <div className="eyebrow">{plan.module.view.module.level} · Módulo {plan.module.view.number}{plan.place ? ` de ${plan.place.modules}` : ""}</div>
            <div className="title">{plan.module.view.module.title}</div>
            <p className="now-step">Ahora: {MODULE_STEP_LABEL[plan.module.step]}</p>
          </>
        ) : plan.milestone && !plan.milestone.passed ? (
          <>
            <div className="eyebrow">{plan.milestone.level} · Último paso</div>
            <div className="title">Examen de nivel {plan.milestone.level}</div>
            <p><small>Completaste los módulos. Ahora la prueba de todo el nivel.</small></p>
          </>
        ) : plan.milestone ? (
          <div className="title">{plan.milestone.level} completo. El siguiente nivel está en construcción. <a href="#/ruta">Ver la ruta</a></div>
        ) : (
          <div className="title">Completaste todas las unidades disponibles. <a href="#/ruta">Ver la ruta</a></div>
        )}
        {plan.place && <ModuleStrip view={plan.place.view} />}
      </div>
      <DayGoal day={day} pending={blocks ? pendingBlocks : undefined} recommended={recommended} />
      {sections.map((sec) => {
        // Un «toca ahora» por sección: las secciones 2 y 3 se hacen cuando quieras, no esperan a que termines la primera.
        const nowIndex = sec.items.find(({ b }) => !b.done)?.i;
        return (
          <section key={sec.s} aria-label={SECTION_LABEL[sec.s]}>
            <p className="eyebrow" style={{ margin: "12px 0 4px" }}>{SECTION_LABEL[sec.s]}</p>
            {sec.s !== "aprender" && <p className="note" style={{ margin: "0 0 4px" }}><small>Puedes hacerlo cuando quieras, en cualquier orden.</small></p>}
            <PathList label={SECTION_LABEL[sec.s]} items={sec.items.map(({ b, i }) => ({ key: `${b.key}-${b.step ?? "r"}-${i}`, label: b.label, subtitle: extraSet.has(b) ? `Extra, si te sobra tiempo${b.subtitle ? ` · ${b.subtitle}` : ""}` : b.subtitle || undefined, state: b.done ? "done" : i === nowIndex ? "now" : "todo", tag: <Tag strand={b.strand} />, href: b.href }))} />
          </section>
        );
      })}
      <p><a className="button block" href="#/practicar">Práctica extra: hablar, escribir, repasar y más italiano real</a></p>
      <p className="tally"><small>Hoy llevas {plural(plan.stepsToday, "paso", "pasos")} y {plural(day.reviewsDone, "repaso", "repasos")}.</small></p>
      {week && <WeekBar week={week} />}
      <div className="actions-bottom above-tabs">
        <a className="button primary block" href={action.href}>{action.href === "#/ruta" ? action.label : `${nothingToday ? "Empezar" : "Continuar"} · ${action.label}`}</a>
      </div>
    </main>
  );
}
