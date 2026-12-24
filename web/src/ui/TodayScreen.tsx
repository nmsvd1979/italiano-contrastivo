import { useState } from "react";
import { STEP_LABEL } from "../state/course";
import { MODULE_STEP_LABEL } from "../state/modules";
import type { TodayPlan } from "../state/session";
import type { DayMinutes } from "../state/store";
import { DAY_OPTIONS, WEEK_HINT, WEEKDAYS, type WeekPlan } from "../state/weekplan";
import { ModuleMotif, toneOf } from "./kit/ModuleMotif";
import { PathList } from "./kit/PathList";

/** El siguiente paso cuando el plan del día no deja ninguna fila: primero el repaso vencido, luego la ruta. */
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

type Props = {
  plan: TodayPlan; today: WeekPlan;
  /** Meta del módulo («Avanzas cuando puedes…») y semana orientativa. */ goal?: string; week?: { n: number; of?: number } | null;
  onMinutes: (m: DayMinutes) => void;
  storeError?: string | null; firstTime?: boolean; /** Hace 14 días o más que no guardas una copia del progreso. */ backupReminder?: boolean;
};

/** «Hoy»: el módulo en que vas, cuánto tiempo tienes, qué hacer en ese tiempo y la semana. Pantalla aprobada el 2026-12-22. */
export function TodayScreen({ plan, today, goal, week, onMinutes, storeError, firstTime, backupReminder }: Props) {
  const [shown, setShown] = useState(today.today);
  const { rows } = today;
  const next = rows.findIndex((r) => !r.done);
  const allDone = rows.length > 0 && next < 0;
  const action = rows[next] ?? nextAction(plan);
  const place = plan.place;
  const index = place?.view.index ?? plan.module?.view.index;
  const exam = plan.milestone && !plan.unit && !plan.module ? plan.milestone : null;
  return (
    <main className="today" data-tone={index === undefined ? undefined : toneOf(index)}>
      <div className="top"><h1>Hoy</h1></div>
      {storeError && <p role="alert" className="alert">{storeError}</p>}
      {backupReminder && <p className="note"><small>Hace más de dos semanas que no guardas una copia de tu progreso, que vive solo en este teléfono. <a href="#/ajustes">Guardar copia</a></small></p>}
      {firstTime && (
        <details className="how">
          <summary>Cómo empezar</summary>
          <p>Elige cuánto tiempo tienes y sigue las filas en orden. Cada módulo es una situación, por ejemplo presentarte: la oyes, la estudias, la dices, la escribes y la usas con otra persona. Lo que no alcances hoy no se acumula. ¿Ya sabes algo de italiano? <a href="#/ubicacion">Haz la prueba de ubicación</a>.</p>
        </details>
      )}
      <div className="hero">
        {index !== undefined && <ModuleMotif index={index} className="motif motif-bg" />}
        {place ? (
          <>
            <div className="eyebrow">{place.level} · Módulo {place.module} de {place.modules}{week ? ` · Semana ${week.n}${week.of ? ` de ${week.of}` : ""}` : ""}</div>
            <div className="title">{place.title}</div>
            {goal && <p className="gloss goal">Meta: {goal}.</p>}
          </>
        ) : exam && !exam.passed ? (
          <>
            <div className="eyebrow">{exam.level} · Último paso</div>
            <div className="title">Examen de nivel {exam.level}</div>
            <p><small>Completaste los módulos. Ahora la prueba de todo el nivel.</small></p>
          </>
        ) : exam ? (
          <div className="title">{exam.level} completo. El siguiente nivel está en construcción. <a href="#/ruta">Ver la ruta</a></div>
        ) : plan.unit ? (
          <div className="title">{plan.unit.view.unit.title}</div>
        ) : (
          <div className="title">Completaste todas las lecciones disponibles. <a href="#/ruta">Ver la ruta</a></div>
        )}
      </div>
      <fieldset className="time">
        <legend>¿Cuánto tiempo tienes hoy?</legend>
        <div>{DAY_OPTIONS.map((o) => <button key={o.minutes} type="button" aria-pressed={today.minutes === o.minutes} onClick={() => onMinutes(o.minutes)}><b>{o.minutes} min</b><small>{o.label}</small></button>)}</div>
      </fieldset>
      <section aria-label="Tu plan de hoy">
        <h2>Tu plan de hoy</h2>
        {today.note && <p className="note"><small>{today.note}</small></p>}
        {today.finished.length > 0 && <ul className="finished" aria-label="Ya hiciste hoy">{today.finished.map((t) => <li key={t}><span aria-hidden="true">✓</span> {t}<span className="sr-only"> · hecho hoy</span></li>)}</ul>}
        {rows.length > 0
          ? <PathList label="Tu plan de hoy" items={rows.map((r, i) => ({ key: r.id, label: r.label, subtitle: r.subtitle, state: r.done ? "done" : i === next ? "now" : "todo", href: r.href, tag: <span className="mins">{r.minutes} min</span> }))} />
          : <p>Hoy no queda nada pendiente.</p>}
        {allDone && <p role="status"><strong>Listo por hoy.</strong> <small>Si te sobra tiempo, puedes seguir; no hace falta.</small></p>}
      </section>
      <section aria-label="Tu semana">
        <h2>Tu semana</h2>
        <div className="wkstrip" role="group" aria-label="Días de la semana">
          {WEEKDAYS.map((name, i) => (
            <button key={name} type="button" data-state={today.week[i]} aria-pressed={shown === i} aria-label={`${name}${today.week[i] === "done" ? ", estudiaste" : i === today.today ? ", hoy" : ""}`} onClick={() => setShown(i)}><i aria-hidden="true" />{name[0]}</button>
          ))}
        </div>
        <p><b>{WEEKDAYS[shown]}{shown === today.today ? ", hoy" : ""}</b><br /><small>{shown === today.today && rows.length > 0 ? `${rows.map((r) => r.label).join(", ")}.` : WEEK_HINT[shown]}</small></p>
        {shown === 6 && today.focus && <p><a className="button block" href={`#/pareja/${today.focus.id}`}>Ver el guion</a></p>}
      </section>
      <p><small>Si un día no puedes, sigue con el plan del día siguiente. Nada se acumula.</small></p>
      <p><a className="button block" href="#/practicar">Práctica extra</a></p>
      <div className="actions-bottom above-tabs">
        <a className="button primary block" href={action.href}>{action.href === "#/ruta" ? action.label : `${rows.some((r) => r.done) ? "Continuar" : "Empezar"} · ${action.label}`}</a>
      </div>
    </main>
  );
}
