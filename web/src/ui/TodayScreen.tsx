import { useState } from "react";
import { STEP_LABEL } from "../state/course";
import { MODULE_STEP_LABEL, type ModuleView } from "../state/modules";
import type { TodayPlan } from "../state/session";
import type { DayMinutes } from "../state/store";
import { DAY_OPTIONS, WEEK_HINT, WEEKDAYS, type WeekPlan } from "../state/weekplan";
import { toneOf } from "./kit/tone";
import { KIND_HELP, KIND_LABEL, type SessionKind, STAGE_KIND } from "../state/kinds";
import { formatDuration } from "../state/timing";
import { KindTile, SessionList, TimeBar } from "./kit/Sessions";
import { houseOf, StreetScene } from "./kit/Street";

/** El siguiente paso cuando el plan del día no deja ninguna fila: primero el repaso vencido, luego la ruta. */
export function nextAction(plan: TodayPlan, refuerzoPending = false, diferidaPending = false): { href: string; label: string } {
  const pending = plan.review.due + plan.review.newAvailable;
  if (plan.review.due > 0) return { href: "#/repaso", label: "Repaso" };
  if (refuerzoPending) return { href: "#/debiles", label: "Refuerzo" };
  if (diferidaPending) return { href: "#/diferida", label: "Prueba diferida" };
  if (plan.first) return { href: `#/unidad/${plan.first.unit.id}`, label: "Lección" };
  if (plan.unit) return { href: `#/unidad/${plan.unit.view.unit.id}/${plan.unit.step}`, label: STEP_LABEL[plan.unit.step] };
  if (plan.module) return { href: `#/modulo/${plan.module.view.module.id}/${plan.module.step}`, label: MODULE_STEP_LABEL[plan.module.step] };
  if (plan.milestone && !plan.milestone.passed) return { href: `#/hito/${plan.milestone.level}`, label: `Ensayo final de ${plan.milestone.level}` };
  if (pending + plan.review.filler > 0) return { href: "#/repaso", label: "Repaso" };
  return { href: "#/ruta", label: "Ver todo el camino" };
}

type Props = {
  plan: TodayPlan; today: WeekPlan;
  /** Meta del módulo («Avanzas cuando puedes…») y semana orientativa. */ goal?: string; week?: { n: number; of?: number } | null;
  onMinutes: (m: DayMinutes) => void;
  storeError?: string | null; firstTime?: boolean; firstStepsToday?: boolean; /** El plan de hoy usa tu examen o tu prueba corta, o podría usarlo. */ adapted?: { normal: boolean; exam: boolean; toggle: () => void }; /** Hace 14 días o más que no guardas una copia del progreso. */ backupReminder?: boolean;
};

/** Lo que queda del módulo después de lo de hoy, en orden: lecciones y etapas. Lo que ya está en el plan del día no se repite. */
export function laterRows(view: ModuleView, today: { href: string }[]): { id: string; label: string; kind: SessionKind }[] {
  const inPlan = (id: string) => today.some((r) => r.href.split("/").includes(id));
  return view.steps.flatMap((s) => s.id === "capsulas"
    ? view.units.filter((u) => u.state !== "completed" && !inPlan(u.unit.id)).map((u) => ({ id: u.unit.id, label: u.unit.title, kind: STAGE_KIND.capsulas }))
    : s.done || inPlan(s.id) ? [] : [{ id: s.id, label: MODULE_STEP_LABEL[s.id], kind: STAGE_KIND[s.id] }]);
}
/** Días de estudio que se proponen por semana. Es una referencia: no se pierde nada si no se llega. */
const WEEK_GOAL = 5;

/** Inicio («Camino»): la casa del módulo en curso, lo que toca hoy, lo que viene después y la semana. Diseño aprobado el 2026-12-26 (DESIGN.md). */
export function TodayScreen({ plan, today, goal, week, onMinutes, storeError, firstTime, firstStepsToday, adapted, backupReminder }: Props) {
  const studied = today.week.filter((d) => d === "done").length;
  const later = plan.place ? laterRows(plan.place.view, today.rows) : [];
  const [shown, setShown] = useState(today.today);
  const { rows } = today;
  const next = rows.findIndex((r) => !r.done);
  const allDone = rows.length > 0 && next < 0;
  const action = rows[next] ?? nextAction(plan);
  const place = plan.place;
  const index = place?.view.index ?? plan.module?.view.index;
  const lit = place?.view.units.filter((u) => u.state === "completed").length ?? 0;
  const spent = today.spent ?? 0;
  const total = spent + rows.reduce((t, r) => t + r.minutes, 0), left = rows.reduce((t, r) => t + (r.done ? 0 : r.minutes), 0);
  const laterSeconds = later.reduce((t, r) => t + (today.times?.[r.id] ?? 0), 0);
  const exam = plan.milestone && !plan.unit && !plan.module ? plan.milestone : null;
  return (
    <main className="today" data-tone={index === undefined ? undefined : toneOf(index)}>
      {place && <StreetScene house={houseOf(place.view)} />}
      {storeError && <p role="alert" className="alert">{storeError}</p>}
      {backupReminder && <p className="note"><small>Hace más de dos semanas que no guardas una copia de tu progreso, que vive solo en este teléfono. <a href="#/ajustes">Guardar copia</a></small></p>}
      {firstStepsToday && <p className="note" role="status"><b>Terminaste Primeros pasos.</b> Ya puedes parar por hoy. Si quieres más, este es el módulo 1.</p>}
      {firstTime && (
        <details className="how">
          <summary>Cómo empezar</summary>
          <p>Elige cuánto tiempo tienes y sigue las filas en orden. Cada módulo es una situación, por ejemplo presentarte: la oyes, la estudias, la dices, la escribes y la usas con otra persona. Lo que no alcances hoy no se acumula. ¿Ya sabes algo de italiano? <a href="#/ubicacion">Comprueba qué lecciones ya sabes</a>.</p>
        </details>
      )}
      <div className="hero">
        {place ? (
          <>
            <h1>{place.title}</h1>
            <p className="where"><span>{place.level}, módulo {place.module} de {place.modules}</span><span>{studied < WEEK_GOAL ? `${studied} de ${WEEK_GOAL} días esta semana` : `${studied} días esta semana`}</span></p>
            <p className="legend">Cada ventana es una lección: {lit} de {place.view.units.length} hechas.</p>
          </>
        ) : exam && !exam.passed ? (
          <>
            <h1>Ensayo final de {exam.level}</h1>
            <p><small>Completaste los módulos. Ahora, un ensayo de todo el nivel antes de medirte.</small></p>
          </>
        ) : exam ? (
          <><h1>Terminaste los módulos de {exam.level}</h1><p>Estás listo para <a href="#/nivel">medirte con el examen de muestra</a>. El siguiente nivel de la app está en construcción.</p></>
        ) : plan.unit ? (
          <h1>{plan.unit.view.unit.title}</h1>
        ) : (
          <h1>Completaste todas las lecciones disponibles</h1>
        )}
      </div>
      {adapted && (
        <section className="adapt" aria-label="Tu plan y tu resultado">
          {adapted.normal ? <p><b>Estás en el plan normal.</b> Tu resultado sigue guardado.</p>
            : <p><b>Tu plan cambió por tu {adapted.exam ? "examen" : "prueba corta"}.</b> {[plan.first && `Hoy toca la lección «${plan.first.unit.title}»`, rows.some((r) => r.id.startsWith("refuerzo-")) && "se suma una sesión de lo que más te falta"].filter(Boolean).join(", y ")}.</p>}
          <button type="button" onClick={adapted.toggle}>{adapted.normal ? "Usar mi resultado" : "Volver al plan normal"}</button>
        </section>
      )}
      <section aria-label="Tu plan de hoy">
        <h2>Tu plan de hoy</h2>
        <fieldset className="time">
          <legend>¿Cuánto tiempo tienes hoy?</legend>
          <div>{DAY_OPTIONS.map((o) => <button key={o.minutes} type="button" aria-pressed={today.minutes === o.minutes} onClick={() => onMinutes(o.minutes)}><b>{o.minutes} min</b></button>)}</div>
        </fieldset>
        {rows.length > 0 && (
          <>
            <p className="tsum"><b>{total} min</b> en {rows.length} {rows.length === 1 ? "sesión" : "sesiones"}{left > 0 && left < total ? `, te quedan ${left}` : ""}</p>
            <TimeBar rows={rows} spent={spent} />
            {today.timeNote && <p className="legend">{today.timeNote}</p>}
          </>
        )}
        {today.note && <p className="note"><small>{today.note}</small></p>}
        {today.finished.length > 0 && <ul className="finished" aria-label="Ya hiciste hoy">{today.finished.map((t) => <li key={t}><span aria-hidden="true">✓</span> {t}<span className="sr-only"> · hecho hoy</span></li>)}</ul>}
        {rows.length > 0
          ? <SessionList label="Tu plan de hoy" rows={rows} next={next} />
          : <p>Hoy no queda nada pendiente.</p>}
        {rows.length > 0 && (
          <details className="how">
            <summary>Cómo se reparte el tiempo</summary>
            <ul className="kinds">{(Object.keys(KIND_LABEL) as SessionKind[]).map((k) => <li key={k}><KindTile kind={k} /><span><b>{KIND_LABEL[k]}</b>: {KIND_HELP[k]}.</span></li>)}</ul>
            <p>Cada día mezcla repaso, italiano real y lección, y según el día añade hablar o escribir. Puedes hacer solo una parte: lo demás no se acumula.</p>
            <p>Los minutos son estimados. Los de los ejercicios se ajustan a tu ritmo a medida que usas la app; el tiempo real que estudias está en <a href="#/progreso">Progreso</a>.</p>
          </details>
        )}
        {later.length > 0 && (
          <details className="how later">
            <summary><span>Después, en este módulo{laterSeconds > 0 && <small>{later.length} {later.length === 1 ? "parte" : "partes"}, {formatDuration(laterSeconds)}. No son para hoy.</small>}</span></summary>
            <ol className="klist" aria-label="Después, en este módulo">{later.map((r) => <li key={r.id}><KindTile kind={r.kind} /><b>{r.label}</b>{today.times?.[r.id] ? <span className="mins">{formatDuration(today.times[r.id])}</span> : null}</li>)}</ol>
          </details>
        )}
        {place && place.view.units.some((u) => u.state !== "completed") && <p><a className="tap" href={`#/ubicacion/${place.view.module.id}`}>¿Ya sabes algo de este módulo?</a></p>}
        <p><a className="tap" href="#/ruta">Ver todo el camino</a></p>
        {allDone && <p role="status"><strong>Listo por hoy.</strong> <small>Si te sobra tiempo, puedes seguir; no hace falta.</small></p>}
      </section>
      <section aria-label="Tu semana">
        <h2>Tu semana</h2>
        {place && goal && <p>Meta{week ? ` de ${week.of && week.of > 1 ? `estas ${week.of} semanas` : "esta semana"}` : ""}: {goal}.</p>}
        <div className="wkstrip" role="group" aria-label="Días de la semana">
          {WEEKDAYS.map((name, i) => (
            <button key={name} type="button" data-state={today.week[i]} aria-pressed={shown === i} aria-label={`${name}${today.week[i] === "done" ? ", estudiaste" : i === today.today ? ", hoy" : ""}`} onClick={() => setShown(i)}><i aria-hidden="true" />{name[0]}</button>
          ))}
        </div>
        <p><b>{WEEKDAYS[shown]}{shown === today.today ? ", hoy" : ""}</b><br /><small>{shown === today.today && rows.length > 0 ? `${rows.map((r) => r.label).join(", ")}.` : WEEK_HINT[shown]}</small></p>
        {shown === 6 && today.focus && <p><a className="button block" href={`#/pareja/${today.focus.id}`}>Ver el guion</a></p>}
      </section>
      <p><small>Si un día no puedes, sigue con el plan del día siguiente. Nada se acumula.</small></p>
      <div className="actions-bottom above-tabs">
        <a className="button primary block" href={action.href}>{action.href === "#/ruta" ? action.label : `${rows.some((r) => r.done) ? "Seguir con" : "Empezar con"} ${action.label}`}</a>
      </div>
    </main>
  );
}
