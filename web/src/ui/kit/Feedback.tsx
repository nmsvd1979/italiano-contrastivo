import { type ReactNode, useEffect, useRef } from "react";
import { useRun } from "./RunContext";
import { playCue } from "../../state/sound";
import { SpeakButton } from "../SpeakButton";
import { useDiagnoseCtx, useRuleFor } from "./RulesContext";
import { diagnose } from "../../state/diagnose";
import type { Seg } from "./diff";
import { AiExplain } from "../AiExplain";

/** `glue`: lo que se pone entre segmentos (un espacio para palabras; nada para una frase con el hueco rellenado). */
export const Marked = ({ segs, glue = " " }: { segs: Seg[]; glue?: string }) => (
  <>{segs.map((s, i) => (s.changed ? <mark key={i}>{s.text}</mark> : <span key={i}>{s.text}</span>)).reduce<ReactNode[]>((a, n, i) => (i ? [...a, glue, n] : [n]), [])}</>
);

/**
 * Hoja inferior de corrección. Al acertar, confirmación breve. Al fallar: «Dijiste» (tachado) frente a «Se dice» (con lo que cambia
 * resaltado), la traducción al español, la respuesta en voz alta (suena sola; se repite o se oye lenta), el porqué y LA REGLA a la
 * vista (no plegada), «Ver ficha» si hay ficha y el aviso de que volverá.
 * Al fallar un ejercicio en italiano con respuesta tuya y traducción, la IA explica el error (`noAi`: el ejercicio lo hace por su cuenta).
 * `speak`: la frase en italiano que se lee. `es`: lo que significa. `codes`: códigos de error del ejercicio (para buscar su regla).
 */
export function Feedback({ ok, answer, said, right, why, extra, lang = "it", speak, es, codes, noAi, onContinue }: { ok: boolean; answer?: ReactNode; said?: ReactNode; /** La respuesta correcta en texto, para explicar el error concreto (por defecto, `speak`). */ right?: string; why?: string; extra?: ReactNode; lang?: "it" | "es"; speak?: string; es?: string; codes?: readonly string[]; noAi?: boolean; onContinue: () => void }) {
  const run = useRun();
  const rule = useRuleFor(codes) ?? run.why;   // la regla del tema del propio ejercicio; si no la hay, la del bloque
  const diag = useDiagnoseCtx();
  const target = right ?? speak;
  const causes = !ok && lang === "it" && typeof said === "string" && target ? diagnose(said, target, diag) : [];
  // el primer intento cuenta al comprobar: salir con la × tras fallar no lo convierte en acierto
  useEffect(() => { run.onCheck?.(ok); playCue(ok ? "ok" : "bad"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // El foco pasa al resultado: el lector de pantalla lo lee al aparecer y el foco no se queda en un botón que ya no está.
  const head = useRef<HTMLParagraphElement>(null);
  useEffect(() => { head.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className="feedback" role="status" data-state={ok ? "correct" : "wrong"}>
      <div>
        <p className="head" ref={head} tabIndex={-1}><span className="fb-icon" aria-hidden="true">{ok ? "✓" : "✕"}</span>{ok ? "¡Correcto!" : said && answer ? "No es así. Mira la diferencia" : "No es así"}</p>
        {ok && answer && <p className="answer" lang={lang}>{answer}</p>}
        {!ok && said && answer && (
          <dl className="cmp">
            <dt>Dijiste</dt><dd lang={lang}><del>{said}</del></dd>
            <dt>Se dice</dt><dd lang={lang} className="answer">{answer}</dd>
          </dl>
        )}
        {!ok && !said && answer && <p className="answer" lang={lang}>{answer}</p>}
        {es && <p className="fb-es"><span>Significa</span> {es}</p>}
        {speak && <p className="fb-listen"><SpeakButton text={speak} autoPlay /></p>}
        {causes.length > 0 && (
          <section className="fb-why" aria-label="Tu error">
            <h3>Tu error</h3>
            {causes.length === 1 ? <p>{causes[0]}</p> : <ul>{causes.map((c) => <li key={c}>{c}</li>)}</ul>}
          </section>
        )}
        {!ok && why && <p className="why">{why}</p>}
        {extra}
        {!ok && !noAi && lang === "it" && es && speak && typeof said === "string" && said.trim() && <AiExplain es={es} refs={[speak]} answer={said} />}
        {!ok && rule && (
          <section className="fb-rule" aria-label="La regla">
            <h3>La regla</h3>
            <p>{rule}</p>
          </section>
        )}
        {!ok && run.fichaHref && <div className="acts"><a className="button" href={run.fichaHref} onClick={onContinue}>Ver ficha</a></div>}
        {!ok && run.requeue && <p className="again">Este ejercicio volverá al final para que lo repases.</p>}
        <button type="button" className="primary" onClick={onContinue}>Continuar</button>
      </div>
    </div>
  );
}
