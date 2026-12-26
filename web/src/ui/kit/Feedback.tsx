import { errorCode } from "../../state/errorCode";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useRun } from "./RunContext";
import { playCue } from "../../state/sound";
import { SpeakButton } from "../SpeakButton";
import { RuleCard } from "./RuleCard";
import { useCardFor, useDiagnoseCtx, useRuleFor } from "./RulesContext";
import { diagnose, isCertain } from "../../state/diagnose";
import { keepEndings } from "./ending";
import { isItalian } from "../../state/lexicon";
import { diffWords, type Seg } from "./diff";
import { AiExplain } from "../AiExplain";
import { loadAi } from "../../state/ai";

/** `glue`: lo que se pone entre segmentos (un espacio para palabras; nada para una frase con el hueco rellenado). */
/** Lo que cambia, marcado. Si cambia todo, la marca no señala nada: va sin ella. */
export const Marked = ({ segs, glue = " " }: { segs: Seg[]; glue?: string }) => (
  <>{segs.map((s, i) => (s.changed && (segs.length < 2 || segs.some((x) => !x.changed)) ? <mark key={i}>{s.text}</mark> : <span key={i}>{s.text}</span>)).reduce<ReactNode[]>((a, n, i) => (i ? [...a, glue, n] : [n]), [])}</>
);

/** Lo que escribiste, con solo lo que sobra o cambia tachado: en «questa articolo» se tachaba la frase entera (docs/loop/ronda-17-disenador.md, menor 15). */
function Struck({ said, right }: { said: string; right?: string }) {
  const segs = right ? diffWords(said, right) : [], bad = segs.filter((s) => s.changed).length;
  if (!bad || bad === segs.length) return <del>{said}</del>;
  return <>{segs.map((s, i) => <span key={i}>{i > 0 && " "}{s.changed ? <del>{s.text}</del> : s.text}</span>)}</>;
}

/**
 * Hoja inferior de corrección. Al acertar, confirmación breve. Al fallar: «Dijiste» (tachado) frente a «Se dice» (con lo que cambia
 * resaltado), la traducción al español, la respuesta en voz alta (suena sola; se repite o se oye lenta), una sola explicación a la vista y el
 * aviso de que volverá. «¿Por qué?» abre lo demás: otras causas, la regla, la IA y la ficha (`noAi`: el ejercicio consulta la IA por su cuenta).
 * `speak`: la frase en italiano que se lee. `es`: lo que significa. `codes`: códigos de error del ejercicio (para buscar su regla).
 */
export function Feedback({ ok, title, mine, partial, differs, taught = true, answer, said, right, accepted, why, extra, analysis, lang = "it", speak, es, codes, noAi, noRule, exact, heard, orderOnly, cause, misfit, gap, onContinue }: { /** Por qué la palabra no va en el hueco: se dice si no hay una causa más concreta. */ misfit?: string; /** Un hueco: lo que se propone tiene que ser la respuesta. */ gap?: boolean; /** Ejercicio de escucha. */ heard?: boolean; /** El error, si el ejercicio ya lo sabe: va primero. */ cause?: string; /** Las fichas vienen dadas: solo puede fallar el orden, no se corrige ninguna palabra. */ orderOnly?: boolean; ok: boolean; /** Lo aceptaste tú con el comodín: la app no afirma que sea correcto. */ mine?: boolean; /** Encabezado propio, cuando «No es así» no describe lo que pasó. */ title?: string; /** Cuenta como acierto porque lo de la lección está bien, aunque otra parte no coincide: se muestra la diferencia sin llamarla fallo. */ partial?: boolean; /** Tu versión trae la forma de la lección. */ taught?: boolean; answer?: ReactNode; said?: ReactNode; /** Tu versión trae la forma de la lección: lo que cambia es otra cosa, y no se afirma que esté mal. */ differs?: boolean; /** La respuesta correcta en texto, para explicar el error concreto (por defecto, `speak`). */ right?: string; /** Todas las respuestas que valen: el error se explica contra la más parecida. */ accepted?: readonly string[]; why?: string; extra?: ReactNode; /** Lo que dijo la IA de tu versión: a la vista si es la única explicación; si ya se nombró tu error, dentro de «¿Por qué?». */ analysis?: ReactNode; lang?: "it" | "es"; speak?: string; es?: string; codes?: readonly string[]; noAi?: boolean; /** La regla del bloque no trata de lo que se falló: no se muestra. */ noRule?: boolean; /** Solo vale una respuesta (dictado, de oído, opción): lo tuyo no es «otra forma de decirlo». */ exact?: boolean; onContinue: () => void }) {
  const run = useRun();
  const lessonCard = useCardFor(codes);
  const lessonRule = useRuleFor(codes);
  // En vocabulario la tabla trae muchas palabras: solo se muestran las filas de la que se preguntaba, y ninguna si no está.
  const vocab = !!codes?.some((c) => c.startsWith("ERR_VOC_"));
  const goal = ` ${(right ?? speak ?? "").toLowerCase().replace(/[^\p{L}']+/gu, " ")} `;
  const rows = vocab ? lessonCard?.rows.filter((r) => r[1].toLowerCase().split(/[^\p{L}']+/u).some((w) => w.length > 3 && goal.includes(` ${w} `))) : undefined;
  const card = !vocab || !lessonCard ? lessonCard : rows!.length ? { ...lessonCard, rows: rows!, trap: null } : undefined;
  const ruleText = vocab && lessonCard ? undefined : lessonRule;
  const rule = vocab && lessonCard ? (card ? `${card.rows[0][1]}: ${card.rows[0][2] ?? card.rows[0][0]}` : undefined) : card?.lead ?? ruleText ?? run.why;   // la regla del tema del propio ejercicio; si no la hay, la del bloque
  const diag = useDiagnoseCtx();
  const target = right ?? speak;
  const seen = (!ok || partial) && lang === "it" && typeof said === "string" && target ? diagnose(said, target, { ...diag, accepted, es, exact, heard, gap }) : [];
  const all = misfit && !seen.some(isCertain) ? [misfit] : seen;
  const found = orderOnly ? all.filter((c) => /^(?:Orden|Son las mismas palabras)/.test(c)) : differs || partial ? all.filter(isCertain) : all;   // sin certeza no se llama error a una diferencia (docs/loop/ronda-01-profesor.md, G1)
  const causes = cause ? [cause, ...found.filter((c) => isCertain(c) && !/^Artículo: con/.test(c) && c !== cause)] : found;
  // «Saccio che hai ragione», «deixa un messaggio»: si una palabra no sale en ningún sitio, se dice cuál (barrido de la ronda 19).
  const strange = partial && typeof said === "string" && diag.tongue ? [...new Set(said.replace(/(?<=[\p{L}\d,;:»] )\p{Lu}\p{L}*/gu, "").toLowerCase().match(/\p{L}{4,}/gu) ?? [])].filter((w) => diag.tongue!(w) !== "it" && !isItalian(w)).slice(0, 2) : [];
  // «Vengo da Norvegia»: contaba como acierto con «puede ser un error que la app no reconoce», y no decía dónde mirar (docs/loop/ronda-24.md).
  const hint = partial && !causes.length && !strange.length ? all.find((c) => !/^(?:Tu respuesta no se parece|También cambia|Orden|Son las mismas)/.test(c))?.replace(/ La app no (?:sabe si lo tuyo también vale|conoce «[^»]*»)\.$/, "") : undefined;
  const soft = !ok && !!differs && !causes.length;
  const askAi = !ok && !noAi && lang === "it" && !!es && !!speak && typeof said === "string" && !!said.trim() && !!loadAi();
  // A la vista va UNA explicación, la más concreta que haya (tu error → la regla → la IA). El resto queda en «¿Por qué?»: antes la hoja repetía lo
  // mismo cuatro veces y tapaba el ejercicio (docs/loop/ronda-01-disenador.md, I2). La IA se consulta solo si se abre.
  const [more, setMore] = useState(false);
  const foldAnalysis = !ok && !!analysis && causes.length > 0 && isCertain(causes[0]);   // sin causa segura, lo de la IA explica mejor y va a la vista
  const vague = !ok && !!analysis && causes.length > 0 && !foldAnalysis;
  // «Cosa ne pensi?» por «Qual è la tua opinione?»: es otra frase y puede valer; la app no sabe que sea un error (docs/loop/ronda-19.md).
  /** Todo lo que se dice es que la app no sabe si vale: no se titula «No es así» (docs/loop/ronda-21-principiante.md, I2). */
  const unknown = !ok && !exact /* en un ejercicio de elegir, la opción falsa es falsa (docs/loop/ronda-22-profesor.md, I1) */ && causes.length > 0 && causes.every((c) => /La app no sabe si lo tuyo también vale\.$|^La respuesta de la app lleva|es sobre todo de relatos escritos\.$/.test(c) || (!!gap && /^Verbo: la respuesta de la app usa/.test(c)) /* «ci vediamo» por «ci incontriamo»: el texto no lo daba por malo y el título sí */);
  const long = (t: unknown) => (typeof t === "string" ? t.trim().split(/\s+/).length : 0);
  const otherVersion = !ok && !mine && !partial && !title && (soft || (unknown && Math.abs(long(said) - long(target)) <= 2));   // ni acierto ni error seguro: signo y color neutros (docs/loop/ronda-21-disenador.md, menor 5)
  const otherSentence = unknown || (causes.length === 1 && /^Tu respuesta no se parece/.test(causes[0]));
  const reasons = !ok && (foldAnalysis || causes.length > 1 || (causes.length > 0 && !!(why || rule)) || (!!card && !!rule) || (askAi && !!(causes.length || rule || why)));
  const folded = reasons && !noRule || (noRule && causes.length > 1);
  const ficha = !ok && run.fichaHref ? <a className="button" href={run.fichaHref} onClick={onContinue}>Ver ficha</a> : null;   // sin nada que explicar no se esconde tras «¿Por qué?»
  // el primer intento cuenta al comprobar: salir con la × tras fallar no lo convierte en acierto
  useEffect(() => { run.onCheck?.(ok, !ok && lang === "it" && typeof said === "string" && target ? errorCode(said, target, accepted ?? [], { ...diag, es }) : undefined, otherVersion /* lo mismo que dice el título: «Tu versión es distinta» prometía no contar y restaba (docs/loop/ronda-23.md) */ || soft); playCue(ok ? "ok" : "bad"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // El foco pasa al resultado: el lector de pantalla lo lee al aparecer y el foco no se queda en un botón que ya no está.
  const head = useRef<HTMLParagraphElement>(null);
  useEffect(() => { head.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className="feedback" role="status" data-state={ok ? "correct" : "wrong"} data-unsure={otherVersion || undefined}>
      <div>
        <p className="head" ref={head} tabIndex={-1}><span className="fb-icon" aria-hidden="true">{ok ? "✓" : otherVersion ? "≠" : "✕"}</span>{title ?? (mine ? "Aceptada por ti" : partial ? "Lo de la lección está bien" : ok ? "¡Correcto!" : otherVersion ? "Tu versión es distinta" : said && answer ? "No es así. Mira la diferencia" : "No es así")}</p>
        {partial && said && <p className="why">{causes.length ? `Cuenta como acierto, pero el resto de la frase tiene ${causes.length > 1 ? `${causes.length} errores` : "un error"}:` : strange.length ? `Cuenta como acierto. La app no conoce «${strange.join("», «")}» como palabra italiana: mira la diferencia.` : "Cuenta como acierto. El resto no es como la frase que tiene la app: puede ser otra forma correcta o un error que la app no reconoce."}</p>}
        {hint && <p className="why">La diferencia: {keepEndings(hint)}</p>}
        {partial && said && answer && (
          <dl className="cmp">
            <dt>Escribiste</dt><dd lang={lang}>{said}</dd>
            <dt>Guardada</dt><dd lang={lang} className="answer">{answer}</dd>
          </dl>
        )}
        {ok && !partial && answer && <p className="answer" lang={lang}>{answer}</p>}
        {!ok && said && answer && (
          <dl className="cmp">
            <dt>{lang === "es" ? "Elegiste" : "Dijiste"}</dt><dd lang={lang}>{soft || otherVersion ? said : lang === "it" && !orderOnly && typeof said === "string" ? <Struck said={said} right={right ?? speak} /> : <del>{said}</del>}</dd>
            <dt>{soft || otherVersion ? "Guardada" : lang === "es" ? "Significa" : "Se dice"}</dt><dd lang={lang} className="answer">{answer}</dd>
          </dl>
        )}
        {!ok && !said && answer && <p className="answer" lang={lang}>{answer}</p>}
        {es && !(lang === "es" && !ok) && <p className="fb-es"><span>Significa</span> {es}</p>}
        {speak && <p className="fb-listen"><SpeakButton text={speak} autoPlay /></p>}
        {causes.length > 0 && !vague && (
          <section className="fb-why" aria-label={otherSentence ? "Tu frase" : "Tu error"}>
            {/* Cuando cuenta como acierto no hay «¿Por qué?»: los demás errores van aquí (docs/loop/ronda-16-principiante.md, menor 5). */}
            <h3>{otherSentence ? "Tu frase" : partial && causes.length > 1 ? "Tus errores" : "Tu error"}</h3>
            {partial && causes.length > 1 ? <ul>{causes.map((c) => <li key={c}>{keepEndings(c)}</li>)}</ul> : <p>{keepEndings(causes[0])}</p>}
          </section>
        )}
        {partial && !causes.length && es && speak && typeof said === "string" && loadAi() && (
          <details className="fb-more" onToggle={(e) => setMore((e.currentTarget as HTMLDetailsElement).open)}>
            <summary>¿Mi versión es correcta?</summary>
            {more && <AiExplain es={es} refs={[speak]} answer={said} />}
          </details>
        )}
        {soft && <p className="why">{taught ? "La forma de la lección la usaste bien. Cambia otra parte: puede ser otra forma de decirlo o un error que la app no reconoce." : "La app no sabe si tu versión es correcta: no es la guardada y no reconoce ningún error. Compárala."}</p>}
        {!ok && why && !causes.length && !soft && <p className="why">{why}</p>}
        {extra /* antes que la IA: su aviso empujaba «Mi versión también es correcta» fuera de la vista (docs/loop/ronda-22-principiante.md, menor 2) */}
        {analysis && !foldAnalysis && analysis}
        {!ok && !noRule && rule && !causes.length && !soft && <section className="fb-rule" aria-label="La regla"><h3>La regla</h3><p>{rule}</p></section>}
        {askAi && !folded && <AiExplain es={es!} refs={[speak!]} answer={said as string} />}
        {folded && (
          <details className="fb-more" onToggle={(e) => { const d = e.currentTarget as HTMLDetailsElement; setMore(d.open); if (d.open) d.scrollIntoView?.({ block: "start", behavior: matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }}>
            <summary>¿Por qué?</summary>
            {causes.length > 1 && <ul>{causes.slice(1).map((c) => <li key={c}>{keepEndings(c)}</li>)}</ul>}
            {why && causes.length > 0 && <p className="why">{why}</p>}
            {rule && (causes.length > 0 || card) && <section className="fb-rule" aria-label="La regla"><h3>La regla</h3><RuleCard card={card} text={rule} brief={vocab || !causes.length} /></section>}
            {foldAnalysis && analysis}
            {askAi && more && <AiExplain es={es!} refs={[speak!]} answer={said as string} />}
            {ficha}
          </details>
        )}
        {!folded && ficha && <p>{ficha}</p>}
        {!ok && run.requeue && <p className="again">Este ejercicio volverá al final para que lo repases.</p>}
        <button type="button" className="primary" onClick={onContinue}>Continuar</button>
      </div>
    </div>
  );
}
