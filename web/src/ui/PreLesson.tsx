import type { Course, LessonCard } from "../content/load";
import { RuleCard } from "./kit/RuleCard";
import { FocusHead } from "./kit/FocusHead";
import { SpeakButton } from "./SpeakButton";

export type Topic = { code: string; title: string; goal: string; rule: string; card?: LessonCard; /** La explicación completa de la unidad (ficha), plegada. */ ficha?: string; /** Dos o tres frases de muestra, con audio. */ examples?: { it: string; es: string }[] };

/** Los temas (códigos de error) que se van a practicar, con su título, los ejemplos y la regla de su unidad. Máximo `max`; sin repetir. */
export function topicsOf(codes: string[], course: Course, max = 4): Topic[] {
  const out: Topic[] = [];
  for (const code of codes) {
    if (out.some((t) => t.code === code) || out.length >= max) continue;
    const u = course.units.find((x) => x.codes[0] === code);
    if (u) out.push({ code, title: u.title, goal: u.goal_es, rule: u.explanation_es, card: u.card, ficha: u.ficha_es });
  }
  return out;
}

/**
 * «Antes de empezar»: una mini clase de lo que viene (el tema, sus ejemplos y la regla en pocas líneas) y cómo funciona la tanda, para
 * saber qué se pide, cuándo y cómo antes de responder y no ir descubriéndolo con cada error.
 */
export function PreLesson({ heading, topics, howto, onStart, exitHref = "#/", foldRule }: { heading: string; topics: Topic[]; howto: string[]; onStart: () => void; exitHref?: string; /** La regla ya se vio completa en este tema: queda plegada («Repasar la regla»). */ foldRule?: boolean }) {
  return (
    <main className="focus">
      <FocusHead progress={0} exitHref={exitHref} />
      <h2>{heading}</h2>
      {topics.map((t) => (
        <section key={t.code} className="prelesson" aria-label={t.title}>
          <h3>{t.title}</h3>
          {foldRule ? (
            <details className="fold-rule">
              <summary>Repasar la regla</summary>
              <p className="goal">{t.goal}</p>
              <RuleCard card={t.card} text={t.rule} />
              {t.ficha?.split("\n\n").map((p, i) => <p key={i}>{p}</p>)}
            </details>
          ) : (
            <>
              {/* La tabla ya abre con la idea: seguidas, decían dos veces lo mismo (docs/loop/ronda-16-disenador.md, menor 10). */}
              {!t.card?.lead && <p className="goal">{t.goal}</p>}
              <RuleCard card={t.card} text={t.rule} />
              {t.ficha && (
                <details className="fold-rule">
                  <summary>Leer la explicación completa</summary>
                  {t.ficha.split("\n\n").map((p, i) => <p key={i}>{p}</p>)}
                </details>
              )}
            </>
          )}
          {t.examples?.length ? <ul className="examples">{t.examples.map((e) => <li key={e.it}><span lang="it">{e.it}</span><small>{e.es}</small><SpeakButton text={e.it} /></li>)}</ul> : null}
        </section>
      ))}
      <section className="prelesson how" aria-label="Cómo funciona">
        <h3>Cómo funciona</h3>
        <ul>{howto.map((h) => <li key={h}>{h}</li>)}</ul>
      </section>
      <div className="actions-bottom"><button type="button" className="primary block" onClick={onStart}>Empezar</button></div>
    </main>
  );
}
