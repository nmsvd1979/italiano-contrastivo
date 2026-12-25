import { useTopOn } from "./kit/useScrollTop";
import { useState } from "react";
import type { PhraseStep } from "../state/phraseLesson";
import { playCue } from "../state/sound";
import { FocusHead } from "./kit/FocusHead";
import { SpeakButton } from "./SpeakButton";

/**
 * «Frases clave»: cada frase se presenta (suena sola, con su significado) y se practica enseguida: qué significa, cómo se dice y, con el
 * diálogo del módulo, qué se responde. Son frases para usar tal cual; no se califican para la nota del módulo.
 */
export function PhraseLesson({ steps, meanings, exitHref, onExit, onFinish, from = 0 }: { /** Desde dónde sigue la barra, si ya hubo otra parte antes (el texto de la Entrada). */ from?: number; steps: PhraseStep[]; /** Qué significa cada frase italiana, para decirlo de la opción errada (sin eso, el fallo no enseña por qué no servía). */ meanings?: Record<string, string>; exitHref: string; /** Si se abrió desde la misma pantalla, la × vuelve a ella. */ onExit?: () => void; onFinish: () => void }) {
  const [i, setI] = useState(0);
  useTopOn(i);
  const [again, setAgain] = useState<PhraseStep[]>([]);   // lo que falla vuelve una vez al final (docs/loop/ronda-15-principiante.md, menor 6)
  const all = [...steps, ...again];
  const next = (ok = true) => {
    const list = !ok && i < steps.length ? [...all, steps[i]] : all;
    if (list !== all) setAgain([...again, steps[i]]);
    if (i + 1 < list.length) setI(i + 1); else onFinish();
  };
  const step = all[i];
  return (
    <div className="wordlesson">
      <FocusHead progress={from + (1 - from) * (i / all.length)} exitHref={exitHref} onExit={onExit} />
      {step.kind === "card" ? (
        <div className="item" key={i}>
          {i === 0 && <p className="eyebrow">Frases clave de esta situación: escúchalas, repítelas en voz alta y luego las practicas.</p>}
          <section className="wordcard" aria-label="Frase clave">
            <p className="form phrase" lang="it">{step.phrase.it}</p>
            <p><SpeakButton text={step.phrase.it} autoPlayAlways /></p>
            <p className="gloss">{step.phrase.es}</p>
          </section>
          <div className="actions-bottom"><button type="button" className="primary block" onClick={() => next()}>Siguiente</button></div>
        </div>
      ) : <Pick key={i} again={i >= steps.length} step={step} meanings={meanings} onNext={next} />}
    </div>
  );
}

function Pick({ step, meanings, onNext, again }: { again: boolean; step: Exclude<PhraseStep, { kind: "card" }>; meanings?: Record<string, string>; onNext: (ok: boolean) => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const phrase = step.kind === "meaning" || step.kind === "say" ? step.phrase : step.right;
  const right = step.kind === "meaning" ? phrase.es : phrase.it;
  const italian = step.kind !== "meaning";
  const pick = (o: string) => { if (picked) return; setPicked(o); playCue(o === right ? "ok" : "bad"); };
  return (
    <div className="item">
      {again && <p className="runner-meta">Otra vez lo que falló</p>}
      {step.kind === "meaning" && <div className="ask"><p className="eyebrow">¿Qué significa?</p><p className="es" lang="it">{phrase.it}</p><p><SpeakButton text={phrase.it} autoPlayAlways /></p></div>}
      {step.kind === "say" && <div className="ask"><p className="eyebrow">¿Cómo se dice en italiano?</p><p className="es">{phrase.es}</p></div>}
      {step.kind === "answer" && (
        <div className="ask">
          <p className="eyebrow">Responde a la pregunta, en italiano</p>
          <p className="es" lang="it">{step.question.it}</p>
          <p><SpeakButton text={step.question.it} autoPlayAlways /></p>
          <p><small>{step.question.es}</small></p>
        </div>
      )}
      {step.kind === "dialogue" && (
        <>
          <p className="eyebrow">Completa el diálogo. Ahora responde {step.speaker ? `«${step.speaker}»` : "la otra persona"}:</p>
          <div className="reading chat rp-thread">
            {step.context.map((c, k) => <div key={k} className="line" data-side="l"><span className="speaker">{c.speaker}</span><div className="bubble"><span lang="it" className="it">{c.it}</span></div></div>)}
            <div className="line" data-side="r"><span className="speaker">{step.speaker}</span>
              <div className={picked ? "bubble" : "bubble rp-cue"}>{picked ? <span lang="it" className="it">{right}</span> : <span className="rp-label">Elige abajo la respuesta</span>}</div></div>
          </div>
        </>
      )}
      <ul className="options">
        {step.options.map((o) => (
          <li key={o}><button type="button" lang={italian ? "it" : undefined} disabled={picked !== null} data-state={!picked ? "idle" : o === right ? "correct" : o === picked ? "wrong" : "idle"} onClick={() => pick(o)}>{o}</button></li>
        ))}
      </ul>
      {picked && (
        <div className="feedback" role="status" data-state={picked === right ? "correct" : "wrong"}>
          <div>
            <p className="head"><span className="fb-icon" aria-hidden="true">{picked === right ? "✓" : "✕"}</span>{picked === right ? "¡Correcto!" : "No es así"}</p>
            <p className="answer" lang="it">{phrase.it}</p>
            <p className="fb-es"><span>Significa</span> {phrase.es}</p>
            {picked !== right && italian && meanings?.[picked] && <p className="fb-es"><small>Elegiste «<span lang="it">{picked}</span>»: {meanings[picked]}</small></p>}
            <p className="fb-listen"><SpeakButton text={phrase.it} autoPlay /></p>
            <button type="button" className="primary" onClick={() => onNext(picked === right)}>Continuar</button>
          </div>
        </div>
      )}
    </div>
  );
}
