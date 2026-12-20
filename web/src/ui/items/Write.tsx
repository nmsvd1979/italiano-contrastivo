import { useEffect, useState } from "react";
import { gradeWrite, SPELLING_CODES, writeHint, type WriteItem, type WriteResult } from "../../state/write";
import { diffWords } from "../kit/diff";
import { Feedback, Marked } from "../kit/Feedback";
import { useRun } from "../kit/RunContext";
import { AiError, checkAnswer, loadAi, markFragments, type CheckIssue, type CheckVerdict } from "../../state/ai";
import { aiAccepted, rememberAiAccepted } from "../../state/aiAccepted";

/**
 * «Escribe en italiano»: ves la frase en español y la escribes de memoria. Se corrige contra la traducción guardada; si tu versión
 * es distinta pero también correcta, lo declaras tú («también es válida») y cuenta como acierto. No hay IA ni servidor: es una
 * comparación, y por eso se dice con franqueza cuando puede equivocarse.
 */
export function Write({ item, onAnswer, allowOverride = true }: { item: WriteItem; onAnswer: (correct: boolean) => void; allowOverride?: boolean }) {
  const [value, setValue] = useState("");
  const [graded, setGraded] = useState<WriteResult | null>(null);
  const [firstTry, setFirstTry] = useState<WriteResult | null>(null);   // el primer intento fallido, si se pidió una pista
  const [override, setOverride] = useState(false);
  const [ai, setAi] = useState<{ busy: true } | { verdict: CheckVerdict } | { error: string } | null>(null);
  const run = useRun();
  const fix = (item as WriteItem & { fix_wrong?: string }).fix_wrong;   // «Corrige el error»: la frase con el error típico a la vista
  const budget = run.overrides;   // en la prueba de unidad: un comodín por prueba
  const ok = graded?.result === "ok" || graded?.result === "typo" || override;
  const retried = firstTry !== null;
  // Las versiones que la IA ya aceptó en este teléfono cuentan como respuestas guardadas.
  const strict = (item.target_error_codes ?? []).some((c) => SPELLING_CODES.has(c));
  const grade = () => gradeWrite(value, [...item.accepted_it, ...aiAccepted(item.source_es)], item.source_es, strict);
  const accept = () => { budget?.use(); run.onOverride?.(); setOverride(true); };
  // Segunda opinión de la IA (si está configurada en Ajustes): solo «correcta» cuenta como acierto, con el mismo comodín que declararlo tú.
  const askAi = async () => {
    setAi({ busy: true });
    try {
      const verdict = await checkAnswer(item.source_es, item.accepted_it, value);
      setAi({ verdict });
      if (verdict.verdict === "correcta") { rememberAiAccepted(item.source_es, value); accept(); }
    } catch (e) {
      setAi({ error: e instanceof AiError ? e.message : "No se pudo consultar a la IA." });
    }
  };
  // Al fallar en la práctica, la IA (si está configurada) analiza sola tu frase: si es válida o qué falla y por qué. En las pruebas con comodín
  // sigue siendo un botón, porque aceptar tu versión gasta el comodín.
  useEffect(() => { if (graded?.result === "wrong" && !budget && !override && loadAi() && ai === null) void askAi(); }, [graded]);   // eslint-disable-line react-hooks/exhaustive-deps
  // En la práctica, el primer fallo no muestra la respuesta: da una pista y un segundo intento. El primer intento ya queda anotado como fallo.
  const check = () => {
    const g = grade();
    if (g.result !== "ok" && run.retry && !retried) { run.onCheck?.(false); setFirstTry(g); return; }
    setGraded(g);
  };
  return (
    <div className="item">
      {fix
        ? <div className="ask"><p className="eyebrow">Esta frase tiene un error. Escríbela bien</p><p className="es" lang="it"><del>{fix}</del></p><p className="es-line">Quiere decir: {item.source_es}</p></div>
        : <div className="ask"><p className="eyebrow">Escribe en italiano</p><p className="es">{item.source_es}</p></div>}
      <textarea lang="it" aria-label={fix ? "La frase corregida" : "Tu traducción"} rows={2} value={value} disabled={graded !== null} autoCapitalize="off" autoCorrect="off" spellCheck={false}
        onChange={(e) => setValue(e.target.value)} />
      {firstTry && graded === null && (
        <p className="note" role="status"><strong>Todavía no.</strong> {writeHint(firstTry)} Corrige tu frase y vuelve a comprobar.</p>
      )}
      {graded === null ? (
        <div className="actions-bottom">
          <button type="button" className="primary block" disabled={!value.trim()} onClick={check}>Comprobar</button>
          {retried && <button type="button" className="block" onClick={() => setGraded(grade())}>Ver la respuesta</button>}
        </div>
      ) : (
        <Feedback ok={ok}
          answer={ok && !override && graded.result !== "typo" ? <span>{graded.best}</span> : <Marked segs={diffWords(graded.best, value)} />}
          said={ok ? undefined : value}
          why={graded.result === "accent" ? "Las palabras son las correctas: lo que falta es el acento (en italiano cambia la palabra o su pronunciación)." : graded.result === "wrong" ? "Lo marcado es lo que tu versión no tenía." : undefined}
          speak={graded.best} es={item.source_es} codes={item.target_error_codes}
          extra={<>
            {graded.result === "typo" && <p className="note">Se acepta: el sentido y la gramática están bien. Ojo con la ortografía: {graded.typos!.map(([m, w], i) => <span key={i}>{i > 0 && " y "}«{m}» se escribe «<span lang="it">{w}</span>»</span>)}.</p>}
            {retried && ok && !override && <p><small>Con la pista salió. La nota cuenta tu primer intento.</small></p>}
            {ai && "busy" in ai && !budget && <p className="note" role="status">La IA está analizando tu frase…</p>}
            {ai && "verdict" in ai && <AiAnalysis verdict={ai.verdict} answer={value} />}
            {ai && "error" in ai && <p role="alert" className="alert">{ai.error}</p>}
            {graded.result === "wrong" && allowOverride && !override && (budget && budget.left <= 0
              ? <p><small>Ya usaste el comodín de esta prueba: aquí la respuesta cuenta como fallo.</small></p>
              : <>
                {loadAi()
                  ? !(ai && "verdict" in ai) && <p><button type="button" disabled={ai !== null && "busy" in ai} onClick={() => void askAi()}>{ai && "busy" in ai ? "La IA está revisando…" : "¿Está bien igual? Que lo revise la IA"}</button></p>
                  : <p><small>Puedes pedir que una IA revise tu respuesta y te diga si vale o qué le falta: actívala en Progreso › Ajustes.</small></p>}
                <p><button type="button" onClick={accept}>Mi versión también es correcta</button><br />
                <small>Solo hay una respuesta guardada y a veces el italiano admite otra: tú decides.{budget ? ` Te queda ${budget.left} ${budget.left === 1 ? "comodín" : "comodines"} en esta prueba.` : ""}</small></p>
              </>)}
          </>}
          onContinue={() => onAnswer(retried ? override : ok)} />
      )}
    </div>
  );
}

const KIND_LABEL: Record<CheckIssue["kind"], string> = { error: "Error", sobra: "Sobra", "cambia el sentido": "Cambia el sentido", falta: "Falta" };

/** El análisis de la IA: tu frase con las partes marcadas, qué está bien y, por cada problema, cómo queda bien. */
function AiAnalysis({ verdict: v, answer }: { verdict: CheckVerdict; answer: string }) {
  const issues = v.issues ?? [];
  const inAnswer = issues.filter((e) => e.kind !== "falta");
  const marks = new Map(inAnswer.map((e, i) => [i, issues.indexOf(e)]));
  return (
    <div className="note" role="status">
      <p><strong>La IA dice: {v.verdict === "correcta" ? "tu versión es correcta" : v.verdict === "incorrecta" ? "ve un posible error" : "no está segura"}.</strong> {v.explanation}</p>
      {inAnswer.length > 0 && (
        <p className="big" lang="it">{markFragments(answer, inAnswer.map((e) => ({ fragment: e.fragment, fix: e.fix, rule: e.note }))).map((p, i) => p.error === undefined ? <span key={i}>{p.text}</span> : <mark key={i}>{p.text}<sup>{marks.get(p.error)! + 1}</sup></mark>)}</p>
      )}
      {v.ok && <p><small>Bien: {v.ok}</small></p>}
      {issues.length > 0 && (
        <ol>
          {issues.map((e, i) => (
            <li key={i}><strong>{KIND_LABEL[e.kind]}:</strong>{" "}
              {e.kind === "falta" ? <span lang="it">«{e.fix || e.fragment}»</span> : <><span lang="it">«{e.fragment}»</span>{e.fix && <> → <span lang="it">«{e.fix}»</span></>}</>}
              {e.note && <><br /><small>{e.note}</small></>}</li>
          ))}
        </ol>
      )}
      {v.correction && <p>Así quedaría: <span lang="it">«{v.correction}»</span></p>}
      <p><small>Es una IA, no un nativo: puede equivocarse{v.verdict !== "correcta" ? ". Si crees que está bien, usa «Mi versión también es correcta»" : ""}.</small></p>
    </div>
  );
}

