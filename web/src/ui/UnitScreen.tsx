import { keepEndings } from "./kit/ending";
import type { ContentPack } from "../content/load";
import { canDoStep, EXTRA_STEPS, STEP_LABEL, stepsFor, type UnitView } from "../state/course";
import { stepSeconds } from "../state/moduleTime";
import { formatDuration, loadSamples } from "../state/timing";
import { ContrastCard, contrastCards } from "./kit/ContrastCard";
import { toneOf } from "./kit/tone";
import { UnitStrip } from "./kit/UnitStrip";
import { UNIT_VERBS } from "../state/verbs";
import { tenseName, VerbTable } from "./VerbsScreen";

/** La ficha de una lección: sus pasos como tira, el contraste con el español y un solo botón al paso que toca. */
export function UnitScreen({ view, pack }: { view: UnitView; pack: ContentPack }) {
  const { unit, progress } = view;
  const samples = loadSamples();
  const total = stepsFor(unit).reduce((t, s) => t + stepSeconds(unit, s, pack, samples), 0);
  const modules = pack.course.modules ?? [];
  const module = modules.find((m) => m.units.includes(unit.id));
  const cards = contrastCards(unit, pack);
  const next = view.next && canDoStep(view, view.next) ? view.next : null;
  return (
    <main className="unit" data-tone={module ? toneOf(modules.indexOf(module)) : undefined}>
      <p><a className="tap" href={module ? `#/modulo/${module.id}` : "#/ruta"} style={{ textDecoration: "none" }}>‹ {module ? module.title : "Todo el camino"}</a></p>
      <p><small>{unit.level} · Lección {view.index + 1}</small></p>
      <h1 lang="it">{keepEndings(unit.title)}</h1>
      <p>{keepEndings(unit.goal_es)}</p>
      {view.state === "locked" && <p role="status">Esta lección se abre cuando completes la Entrada de su módulo y la lección anterior, si la hay.</p>}
      <UnitStrip view={view} times={Object.fromEntries(stepsFor(unit).map((s) => [s, formatDuration(stepSeconds(unit, s, pack, samples))]))} />
      {cards.length > 0 && (
        <section aria-label="Contraste">
          <h2>Contraste</h2>
          {cards.map((c) => <ContrastCard key={c.id} data={c} />)}
        </section>
      )}
      {unit.ficha_es && (
        <details className="ficha">
          <summary><strong>Explicación completa</strong></summary>
          {unit.ficha_es.split("\n\n").map((p, i) => <p key={i}>{p}</p>)}
        </details>
      )}
      {(() => {
        const spec = UNIT_VERBS[unit.id];
        const verbs = spec && pack.verbs ? spec.verbs.map((inf) => pack.verbs!.verbs.find((v) => v.inf === inf)).filter((v) => !!v) : [];
        return spec && pack.verbs && verbs.length ? (
          <details className="ficha">
            <summary><strong>Conjugación: {tenseName(spec.tense)}</strong></summary>
            {verbs.map((v) => (
              <div key={v!.inf}>
                <h3 lang="it">{v!.inf} <small>· {v!.es}{spec.tense === "passato" && <> · con «{v!.aux}»</>}</small></h3>
                <VerbTable verb={v!} tense={spec.tense} doc={pack.verbs!} />
              </div>
            ))}
            <p><small>Estos verbos vuelven en el repaso para conjugarlos. <a className="tap" href="#/verbos">Todos los verbos</a> · Formas: {pack.verbs.source.name}.</small></p>
          </details>
        ) : null;
      })()}
      <p><small>Por qué aquí: {unit.why_here} Lección completa: {formatDuration(total)} en {stepsFor(unit).length} pasos.</small></p>
      {!!progress.done.practica && (
        <p><small>Práctica extra, opcional: {EXTRA_STEPS.map((s, i) => <span key={s}>{i > 0 && " · "}<a href={`#/unidad/${unit.id}/${s}`}>{STEP_LABEL[s]}</a></span>)}</small></p>
      )}
      {progress.mastery === "comprobada" ? <p><small>Comprobada con la prueba corta, sin estudiarla. Puedes hacerla igual.</small></p> : progress.mastery === "ubicacion" ? <p><small>Saltada con la prueba de ubicación. Puedes hacerla igual.</small></p> : progress.testBest !== null && <p><small>Mejor nota en la prueba: {Math.round(progress.testBest * 100)} %.</small></p>}
      {next && (
        <div className="actions-bottom above-tabs">
          <a className="button primary block" href={`#/unidad/${unit.id}/${next}`}>Seguir con {STEP_LABEL[next]}, {formatDuration(stepSeconds(unit, next, pack, samples))}</a>
        </div>
      )}
    </main>
  );
}
