import { useEffect, useState } from "react";
import { joinSpelling } from "../state/equivalents";
import { AiError, checkAnswer, loadAi, markFragments, type CheckIssue, type CheckVerdict } from "../state/ai";

/**
 * La IA explica el error. Las respuestas ya analizadas se guardan en este teléfono: la misma frase con la misma respuesta no vuelve a
 * gastar la cuota gratuita del día ni a esperar los ~9 s que tarda el modelo.
 */
const KEY = "italiano-contrastivo.ai-cache-2"   /* la 1 guardaba opiniones falsas («buon giorno» como error) */;
const MAX = 300;
type Cached = { k: string; v: CheckVerdict };
const load = (): Cached[] => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };

export async function checkCached(es: string, refs: string[], answer: string): Promise<CheckVerdict> {
  const k = `${es}\u0001${answer.trim()}`;
  const hit = load().find((c) => c.k === k);
  const v = hit?.v ?? await checkAnswer(es, refs, answer);
  // Dice que está mal y «corrige» con la misma frase: su explicación no sirve (docs/loop/ronda-09-profesor.md, G3).
  const bare = (t: string) => t.toLowerCase().normalize("NFC").replace(/’/g, "'").replace(/[^\p{L}\p{N}']+/gu, " ").trim();
  if (v.verdict !== "correcta" && v.correction && bare(v.correction) === bare(answer)) throw new AiError("su explicación se contradecía y no la mostramos.");
  if (hit) return v;
  try { localStorage.setItem(KEY, JSON.stringify([...load().filter((c) => c.k !== k), { k, v }].slice(-MAX))); } catch { /* sin espacio: se vuelve a preguntar */ }
  return v;
}

/**
 * En la hoja de corrección de cualquier ejercicio: al fallar, la IA analiza sola tu respuesta frente a la guardada y dice qué falla y por
 * qué. Aquí solo explica (no cambia la nota): en «Escribe en italiano», donde tu versión puede ser otra traducción válida, sí la acepta.
 */
export function AiExplain({ es, refs, answer }: { es: string; refs: string[]; answer: string }) {
  const [state, setState] = useState<{ verdict: CheckVerdict } | { error: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!loadAi()) return;
    let alive = true;
    setState(null);
    checkCached(es, refs, answer).then((verdict) => { if (alive) setState({ verdict }); }, (e) => { if (alive) setState({ error: e instanceof AiError ? e.message : "No se pudo consultar a la IA." }); });
    return () => { alive = false; };
  }, [attempt]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!loadAi()) return null;
  if (!state) return <p className="note" role="status">La IA está analizando tu respuesta: qué falló, por qué y cómo mejorarlo…</p>;
  if ("error" in state) return <p className="note" role="alert"><small>La IA no pudo explicar este error: {state.error}</small> <button type="button" className="mini" onClick={() => setAttempt((n) => n + 1)}>Reintentar</button></p>;
  return <AiAnalysis verdict={state.verdict} answer={answer} />;
}

const KIND_LABEL: Record<CheckIssue["kind"], string> = { error: "Error", sobra: "Sobra", "cambia el sentido": "Cambia el sentido", falta: "Falta" };

/** El análisis de la IA: tu frase con las partes marcadas, qué está bien y, por cada problema, cómo queda bien. */
export function AiAnalysis({ verdict: v, answer: written }: { verdict: CheckVerdict; answer: string }) {
  const answer = joinSpelling(written);   // lo mismo que leyó la IA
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
              {e.note && !e.why && <><br /><small>{e.note}</small></>}
              {e.why && <><br /><small><strong>Por qué:</strong> {e.why}</small></>}
              {e.tip && <><br /><small><strong>Cómo mejorarlo:</strong> {e.tip}</small></>}</li>
          ))}
        </ol>
      )}
      {v.correction && <p>Así quedaría: <span lang="it">«{v.correction}»</span></p>}
      <p><small>Es una IA, no un nativo: puede equivocarse.</small></p>
    </div>
  );
}

