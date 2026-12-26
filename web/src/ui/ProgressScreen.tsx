import { canDoSummary } from "../state/cando";
import { fourWeeks } from "../state/calendar";
import { DEFERRED_AFTER_DAYS, deferredTrend } from "../state/deferred";
import type { Pace } from "../state/pace";
import type { ModuleView } from "../state/modules";
import type { DayProgress } from "../state/store";
import type { Seconds } from "../state/strands";
import type { WeakSpot } from "../state/weak";
import type { WordStats } from "../state/words";
import { Stamp } from "./kit/Stamp";
import { WeekCard } from "./WeekCard";

const DOW = ["L", "M", "M", "J", "V", "S", "D"];
const LABEL = { completado: "módulo completado (prueba final)", saltado: "módulo saltado por la prueba de ubicación", marcado: "marcado por ti", pendiente: "pendiente" } as const;

function total(seconds: number): string {
  const min = Math.round(seconds / 60);
  if (min < 1) return "menos de 1 min";
  return min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
}

/** «Progreso»: lo que ya sabes hacer (probado o marcado por ti), tu constancia de cuatro semanas y el tiempo real por tipo de práctica. */
export function ProgressScreen({ week, days, today, modules, weak, pace, words, children }: { children?: import("react").ReactNode; week: Seconds; days: DayProgress[]; today: string; modules: ModuleView[]; weak: { spots: WeakSpot[]; attempts: number; evaluated: number }; pace?: Pace; words?: WordStats }) {
  const can = canDoSummary(modules);
  const cal = fourWeeks(days, today);
  const trend = deferredTrend(days);
  const level = modules.find((m) => m.state === "current")?.module.level ?? modules[0]?.module.level;
  // Cada sección aparece con su primer dato: el primer día esto eran cinco pantallas de ceros (docs/loop/ronda-01-disenador.md, I5).
  const waiting = [weak.evaluated === 0 && "lo que más te cuesta", trend.length === 0 && "lo que recuerdas al cabo de unas semanas", cal.studiedDays === 0 && "tu constancia", !(pace && pace.totalHours > 0) && "tu ritmo"].filter((x): x is string => !!x);
  return (
    <main>
      <div className="top"><h1>Progreso</h1><a className="tap" href="#/ajustes">Ajustes</a></div>
      {can.total > 0 && (
        <section aria-label="Ya sabes hacer">
          <h2>Ya sabes hacer</h2>
          <p className="figure"><b aria-hidden="true">{can.checked}</b><span aria-hidden="true">de {can.total} comprobados</span><span className="sr">{can.checked} de {can.total} comprobados</span></p>
          <progress max={can.total} value={can.checked} aria-label="«Sé hacer» comprobados con la prueba final" />
          {(can.marked > 0 || can.skipped > 0) && <p><small>No cuentan como comprobados: {can.marked > 0 ? `${can.marked} marcados por ti` : ""}{can.marked > 0 && can.skipped > 0 ? " y " : ""}{can.skipped > 0 ? `${can.skipped} saltados con la prueba de ubicación` : ""}.</small></p>}
          <ul className="sealgrid" aria-label="Sellos de los módulos">
            {modules.filter((m) => m.module.level === level || m.state === "completed").map((m) => <li key={m.module.id}><Stamp index={m.index} number={m.number} earned={m.state === "completed"} size="sm" label={m.module.level === "A1" ? undefined : `Sello del módulo ${m.number} de ${m.module.level}, ${m.state === "completed" ? "ganado" : "pendiente"}`} /><small>{m.module.level === "A1" ? m.number : `${m.module.level}·${m.number}`}</small></li>)}
          </ul>
          {(() => {
            // Solo el nivel en curso a la vista; los demás niveles, plegados en una fila.
            const curLevel = can.groups.find((g) => g.state === "current")?.level ?? can.groups.find((g) => g.items.some((i) => i.state === "pendiente"))?.level ?? can.groups[0]?.level;
            const openId = (can.groups.find((g) => g.state === "current") ?? can.groups.find((g) => g.level === curLevel && g.items.some((i) => i.state === "pendiente")))?.moduleId;   // solo el módulo en curso, abierto
            const group = (g: (typeof can.groups)[number]) => {
            const known = g.items.filter((i) => i.state !== "pendiente").length;
            return (
              <details key={g.moduleId} className="cando-group" open={g.moduleId === openId}>
                <summary><span>{g.level === "A1" ? g.number : `${g.level} · ${g.number}`}. {g.title}</span><small>{known} de {g.items.length}{known > 0 && g.items.every((i) => i.state === "pendiente" || i.state === "saltado") ? " · saltado" : ""}</small></summary>
                <ul className="cando">
                  {g.items.map((i) => (
                    <li key={i.text} data-state={i.state}>
                      <span className="cb" aria-hidden="true">{i.state === "pendiente" ? "" : "✓"}</span>
                      <span>{i.text}{i.state === "pendiente" ? <span className="sr"> · pendiente</span> : <small className="how-known">{LABEL[i.state]}</small>}</span>
                    </li>
                  ))}
                </ul>
              </details>
            );
            };
            const mine = can.groups.filter((g) => g.level === curLevel), others = can.groups.filter((g) => g.level !== curLevel);
            return <>
              {mine.filter((g) => g.moduleId === openId).map(group)}
              {mine.some((g) => g.moduleId !== openId) && <details className="how"><summary>{mine.some((g) => g.moduleId === openId) ? "Los demás módulos" : "Módulo por módulo"} ({mine.filter((g) => g.moduleId !== openId).length})</summary>{mine.filter((g) => g.moduleId !== openId).map(group)}</details>}
              {others.length > 0 && <details className="how"><summary>Otros niveles ({[...new Set(others.map((g) => g.level))].join(", ")})</summary>{others.map(group)}</details>}
            </>;
          })()}
          <details className="fine"><summary>Qué cuenta como comprobado</summary><p><small>«Marcado por ti» es una autoevaluación. «Módulo completado» viene de la prueba final: hasta 20 frases escritas que no evalúan cada punto ni la pronunciación. «Saltado» viene de la prueba de ubicación, que hace 6 preguntas por módulo, la mitad de escribir. Lo que dice «escribir» o «hablar» se da por hecho al completarlo: nadie lo corrige, tú te autoevalúas. Ninguna es una verificación de un hablante nativo.</small></p></details>
        </section>
      )}
      {words && words.total > 0 && (
        <section aria-label="Tus palabras">
          <h2>Tus palabras</h2>
          <p className="figure"><b aria-hidden="true">{words.started}</b><span aria-hidden="true">de {words.total} palabras del curso</span><span className="sr">{words.started} de {words.total} palabras del curso</span></p>
          <progress max={words.total} value={words.started} aria-label="Palabras del curso que ya entraron a tu repaso" />
          <p><small>{words.started === 0 ? "Entran al terminar el paso «Palabras» de cada lección." : `${words.firm} ya las repasaste al menos dos veces. Haberlas visto no es saberlas: el repaso es el que las fija.`}</small></p>
          <p><a className="tap" href="#/verbos">Verbos: tablas de conjugación y práctica</a></p>
        </section>
      )}
      {weak.evaluated > 0 && <section aria-label="Lo que más te cuesta">
        <h2>Lo que más te cuesta</h2>
        {weak.spots.length > 0 ? (
          <>
            <ul className="weaklist">
              {weak.spots.map((w) => (
                <li key={w.code}>
                  <span className="t"><b>{w.title}</b><span className="pct">{Math.floor(w.accuracy * 100)} %</span></span>
                  <span className="bar" aria-hidden="true"><i style={{ width: `${Math.floor(w.accuracy * 100)}%` }} /></span>
                  <small>{w.ok} de {w.n} a la primera</small>
                </li>
              ))}
            </ul>
            <p><a className="button primary" href="#/debiles">Practicar esto</a></p>
          </>
        ) : <p>Ningún tema por debajo del 80 % en las últimas 3 semanas.</p>}
        <p><small>Cuenta solo tu primer intento en cada ejercicio, de los últimos 21 días. Los dictados no entran: ahí puedes fallar por el oído.</small></p>
      </section>}
      {trend.length > 0 && <section aria-label="Pruebas diferidas">
        <h2>Lo que recuerdas</h2>
        <>
              <ul className="weaklist">
                {trend.slice(-6).reverse().map((t) => (
                  <li key={t.date}>
                    <span className="t"><b>{new Date(`${t.date}T12:00:00`).toLocaleDateString("es", { day: "numeric", month: "short" })}</b><span className="pct">{t.pct} %</span></span>
                    <span className="bar" aria-hidden="true"><i style={{ width: `${t.pct}%` }} /></span>
                    <small>{t.ok} de {t.n} a la primera</small>
                  </li>
                ))}
              </ul>
              <p><small>Pruebas diferidas: frases escritas desde el español, de lecciones terminadas hace {DEFERRED_AFTER_DAYS} días o más. Cada una es una muestra pequeña.</small></p>
        </>
      </section>}
      {cal.studiedDays > 0 && <section aria-label="Constancia">
        <h2>Últimas 4 semanas</h2>
        <p><b>{cal.studiedDays} {cal.studiedDays === 1 ? "día" : "días"} de estudio{cal.seconds > 0 ? ` · ${total(cal.seconds)} en total` : ""}</b></p>
        <div className="cal" aria-hidden="true">
          {DOW.map((l) => <span key={l} className="dow">{l}</span>)}
          {cal.cells.map((c) => <i key={c.date} data-level={c.level} data-future={c.future ? "true" : undefined} />)}
        </div>
        <p className="cal-key"><span><i aria-hidden="true" />menos de 10 min</span><span><i aria-hidden="true" />10 min o más</span></p>
      </section>}
      {pace && pace.totalHours > 0 && <PaceCard pace={pace} today={today} />}
      {cal.studiedDays > 0 && <WeekCard week={week} />}
      {waiting.length > 0 && <p className="note"><small>Cuando estudies unos días, aquí también verás {waiting.length > 1 ? `${waiting.slice(0, -1).join(", ")} y ${waiting.at(-1)}` : waiting[0]}.</small></p>}
      <p><a className="tap" href="#/practicar">Práctica extra (opcional): hablar, escribir y repasar más</a></p>
      <p><a className="tap" href="#/acerca">Acerca de la app, licencias y revisión del contenido</a></p>
      {children}
    </main>
  );
}

const num = (n: number) => n.toLocaleString("es", { maximumFractionDigits: 1 });
/** «unos 14 meses» o, si pasan de 3 años, «unos 11 años». */
const span = (months: number) => (months >= 36 ? `unos ${Math.round(months / 12)} años` : `unos ${Math.max(1, Math.round(months))} meses`);
const hm = (hours: number) => { const m = Math.round(hours * 60); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };

/** «Tu ritmo»: horas reales de estudio frente a la referencia del nivel y a la meta de B2 en 18–24 meses. La referencia no es una cifra medida para ti. */
function PaceCard({ pace, today }: { pace: Pace; today: string }) {
  const { goal, level } = pace;
  const early = !pace.since || Date.parse(today) - Date.parse(pace.since) < 14 * 86_400_000;   // con pocos días, la proyección daba «unos 288 años»
  return (
    <section aria-label="Tu ritmo">
      <h2>Tu ritmo</h2>
      <p>{pace.totalHours > 0
        ? <><b>{hm(pace.totalHours)}</b> de estudio activo en la app{pace.since ? <> desde el {new Date(`${pace.since}T12:00:00`).toLocaleDateString("es", { day: "numeric", month: "long" })}</> : ""}. En las últimas 4 semanas, {num(pace.recentPerWeek)} h por semana.</>
        : <small>Cuando estudies, aquí verás tus horas reales y las que harían falta para tu meta.</small>}</p>
      {pace.read.readings > 0 && <p>En «Leer más»: <b>{pace.read.words.toLocaleString("es")} palabras leídas</b> en {pace.read.readings} {pace.read.readings === 1 ? "lectura" : "lecturas"}. <a className="tap" href="#/leer">Leer otra</a></p>}
      {pace.read.readings === 0 && pace.totalHours > 0 && <p><small>Leer mucho texto fácil también cuenta: prueba <a className="tap" href="#/leer">Leer más</a>.</small></p>}
      {goal && (
        <p>Para llegar a {goal.id}{" "}
          {goal.needs.map((n, i) => <span key={n.months}>{i > 0 ? " y " : ""}en {n.months} meses harían falta unas <b>{num(n.hoursPerWeek)} h por semana</b> (≈ {Math.round(n.minutesPerDay)} min al día)</span>)}.
          {!early && goal.monthsAtRecentPace !== undefined && <> A tu ritmo de las últimas 4 semanas serían {span(goal.monthsAtRecentPace)}.</>}</p>
      )}
      <details className="fine"><summary>De dónde salen estas cifras</summary>
        {goal && <p><small>Para {goal.id} se toman ≈ {goal.refHours} h de estudio en total; el FSI da 600–750 h de clase para el italiano.</small></p>}
        {level && <p><small>Nivel {level.id}: referencia de ≈ {level.refHours} h acumuladas (Cambridge, para quien aprende inglés; para un hispanohablante con italiano no hay una cifra medida). Las horas no son el nivel: lo decide el examen de hito.</small></p>}
        <p><small>La guía de Hoy son 45 min diarios más 30 a la semana con tu pareja: a ese ritmo, A1 y A2 toman cerca de un año. Es una estimación, no una promesa.</small></p>
      </details>
    </section>
  );
}
