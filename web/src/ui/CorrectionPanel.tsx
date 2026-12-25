import { useEffect, useState } from "react";
import { alignWords } from "../state/align";
import { fixCard, fixesFromCorrection } from "../state/fixes";
import type { Store } from "../state/store";
import { buildCorrectionPrompt, extractCorrected, LEVELS, type Level } from "../state/correctionPrompt";
import { Marked } from "./kit/Feedback";
import { AiError, correctText, loadAi, markFragments, type Correction } from "../state/ai";
import { ownNotes } from "../state/ownNotes";

const AIS = [["Claude", "https://claude.ai/new"], ["ChatGPT", "https://chatgpt.com/"], ["Gemini", "https://gemini.google.com/app"]] as const;

/**
 * «Pedir corrección»: la app prepara el encargo (nivel, reglas, tu texto), tú lo pegas en una IA gratuita y vuelves con la respuesta;
 * entonces te muestra con claridad qué cambió. La IA no es un nativo: puede equivocarse, y el encargo le pide que avise si duda.
 */
export function CorrectionPanel({ text, store, defaultLevel = "A1" }: { text: string; store: Store; defaultLevel?: Level }) {
  const [level, setLevel] = useState<Level>(defaultLevel);
  const [task, setTask] = useState("");
  const [copied, setCopied] = useState<"ok" | "fail" | null>(null);
  const [reply, setReply] = useState("");
  const [saved, setSaved] = useState<{ added: number; total: number } | null>(null);
  const prompt = buildCorrectionPrompt({ level, text, task });
  const corrected = reply.trim() ? extractCorrected(reply) : null;
  const diff = corrected ? alignWords(text, corrected) : null;

  const fixes = corrected ? fixesFromCorrection(text, corrected) : [];
  const saveFixes = async () => {
    const have = new Set((await store.allCards()).map((c) => c.id));
    let added = 0;
    for (const f of fixes) {
      const card = fixCard(f, new Date());
      if (have.has(card.id)) continue;
      await store.putCard(card);
      added++;
    }
    setSaved({ added, total: fixes.length });
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(prompt); setCopied("ok"); } catch { setCopied("fail"); }
  };
  const own = !!loadAi();
  const other = (
    <section aria-label="Pedir corrección">
      {!own && <h2>Pedir una corrección más completa</h2>}
      <p>La revisión de arriba solo busca los errores más típicos. Para una corrección real, usa una IA gratuita: la app te prepara el encargo y luego te enseña qué cambió.</p>
      <label htmlFor="corr-level">Tu nivel</label>
      <select id="corr-level" value={level} onChange={(e) => setLevel(e.target.value as Level)}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
      <label htmlFor="corr-task">¿Qué querías lograr? (opcional)</label>
      <input id="corr-task" value={task} onChange={(e) => setTask(e.target.value)} placeholder="p. ej. presentarme a un compañero" style={{ width: "100%" }} />
      <p style={{ marginTop: 12 }}><button type="button" onClick={() => void copy()}>Copiar el encargo</button>{" "}
        {copied === "ok" && <small role="status">Copiado. Pégalo en la IA.</small>}
        {copied === "fail" && <small role="alert">No pude copiar solo: selecciona el texto de abajo y cópialo.</small>}</p>
      <details><summary>Ver el encargo</summary><pre className="prompt" aria-label="Encargo">{prompt}</pre></details>
      <p>Abrir: {AIS.map(([name, url], i) => <span key={name}>{i > 0 && " · "}<a className="tap" href={url} target="_blank" rel="noopener noreferrer">{name}</a></span>)}</p>

      <label htmlFor="corr-reply">Pega aquí la respuesta de la IA</label>
      <textarea id="corr-reply" rows={5} value={reply} onChange={(e) => { setReply(e.target.value); setSaved(null); }} />
      {reply.trim() && !corrected && <p role="alert">No encontré la línea «TEXTO CORREGIDO:» en esa respuesta. Pídele a la IA: «termina con TEXTO CORREGIDO: y el texto completo».</p>}
      {diff && (
        <div role="status">
          <h3>Qué cambió</h3>
          {diff.original.every((s) => !s.changed) && diff.mine.every((s) => !s.changed)
            ? <p>La IA no cambió nada: tu texto ya estaba bien según ella (no es un nativo).</p>
            : <>
                <p><small>Tu texto, con lo que cambió marcado:</small></p>
                <p className="big" lang="it"><Marked segs={diff.original} /></p>
                <p><small>Corregido, con lo nuevo marcado:</small></p>
                <p className="big" lang="it"><Marked segs={diff.mine} /></p>
              </>}
          {fixes.length > 0 && (
            <p>
              <button type="button" className="primary" disabled={saved !== null} onClick={() => void saveFixes()}>Guardar {fixes.length} {fixes.length === 1 ? "corrección" : "correcciones"} para repasarlas</button>{" "}
              {saved && <small role="status">{saved.added === 0 ? "Ya estaban guardadas." : `Guardadas ${saved.added}: saldrán en tu repaso.`}</small>}
              <br /><small>Cada oración corregida se vuelve un ejercicio de repaso espaciado (un hueco con lo que cambió).</small>
            </p>
          )}
        </div>
      )}
    </section>
  );
  // Con la IA de la app a mano, el camino largo (copiar, pegar, traer la respuesta) va plegado: ocupaba media pantalla.
  return own ? <><AiCorrection text={text} level={level} task={task} store={store} /><details className="ficha"><summary><strong>O pídela a otra IA</strong></summary>{other}</details></> : other;
}

/**
 * Corrección con la IA del intermediario. Según la evidencia sobre corrección escrita: pocos errores (máximo 3), primero DÓNDE están
 * y una pista para que intentes corregirlos tú, y solo después la solución; lo corregido se puede guardar para el repaso.
 */
/** `auto`: se corrige sola y el texto ya no se edita (lo dicho o una respuesta enviada), con `title` propio. Sin `store` no ofrece guardar. */
export function AiCorrection({ text, level, task, store, auto = false, seen = false, title = "Corregir con IA" }: { /** La app ya marcó algo por su cuenta: no se dice «sin errores». */ seen?: boolean; text: string; level: Level; task: string; store?: Store; auto?: boolean; title?: string }) {
  const [state, setState] = useState<{ busy: true } | { result: Correction; of: string } | { error: string } | null>(null);
  const [shown, setShown] = useState(false);
  const [saved, setSaved] = useState<number | null>(null);
  const run = async () => {
    setState({ busy: true }); setShown(false); setSaved(null);
    try { setState({ result: await correctText(text, level, task), of: text }); }
    catch (e) { setState({ error: e instanceof AiError ? e.message : "No se pudo consultar a la IA." }); }
  };
  useEffect(() => { if (auto && text.trim() && loadAi()) void run(); }, []); // eslint-disable-line react-hooks/exhaustive-deps   // lo dicho o enviado se corrige solo
  const result = state && "result" in state ? state.result : null;
  const of = state && "result" in state ? state.of : text;   // el texto que vio la IA (puedes editar el tuyo mientras tanto)
  /** Lo que la app ve sola: la IA dio por perfecto «un vaso d'acqua» (docs/loop/ronda-09-profesor.md, G2). */
  const ours = result && !seen ? ownNotes(of) : [];
  const save = async () => {
    if (!result || !store) return;
    const have = new Set((await store.allCards()).map((c) => c.id));
    let added = 0;
    for (const f of fixesFromCorrection(of, result.corrected)) {
      const card = fixCard(f, new Date());
      if (have.has(card.id)) continue;
      await store.putCard(card);
      added++;
    }
    setSaved(added);
  };
  return (
    <section aria-label="Corregir con IA">
      <h2>{title}</h2>
      <p><small>Marca hasta 3 errores, los más importantes. Es una IA, no un nativo: puede equivocarse.</small></p>
      <p><button type="button" className="primary" disabled={state !== null && "busy" in state} onClick={() => void run()}>{state && "busy" in state ? "Corrigiendo…" : result ? "Corregir de nuevo" : "Corregir con IA"}</button></p>
      {state && "error" in state && <p role="alert" className="alert">{state.error}</p>}
      {result && of !== text && <p><small>Cambiaste el texto: toca «Corregir de nuevo» para comprobar si quedó bien.</small></p>}
      {result && (
        <div role="status">
          {ours.length > 0 && <><p><strong>La app ve esto:</strong></p><ul>{ours.map((n) => <li key={n}>{n}</li>)}</ul></>}
          {result.errors.length === 0 ? seen || ours.length > 0 ? <p>La IA no agregó nada a lo que ya te marcamos arriba.</p> : <p>La IA no encontró errores{result.comment ? `: ${result.comment}` : "."}</p> : <>
            <p><strong>{result.errors.length === 1 ? "La IA ve 1 posible error" : `La IA ve ${result.errors.length} posibles errores`}.</strong> {shown ? "Esta es su corrección:" : auto ? "Piensa cómo quedaría bien antes de ver la solución." : "Intenta corregirlos tú en el texto de arriba antes de ver la solución."}<br />
              <small>Es una IA, no un nativo: en la medición marcó como error 1 de cada 3 frases que estaban bien. Si crees que tu frase está bien, puede que tengas razón.</small></p>
            <p className="big" lang="it">{markFragments(of, result.errors).map((p, i) => p.error === undefined ? <span key={i}>{p.text}</span> : <mark key={i}>{p.text}<sup>{p.error + 1}</sup></mark>)}</p>
            <ol>
              {result.errors.map((e, i) => (
                <li key={i}><span lang="it">«{e.fragment}»</span>{shown && <> → <strong lang="it">{e.fix}</strong></>}<br /><small>{e.rule}</small>
                  {shown && e.why && <><br /><small><strong>Por qué:</strong> {e.why}</small></>}
                  {shown && e.tip && <><br /><small><strong>Cómo mejorarlo:</strong> {e.tip}</small></>}</li>
              ))}
            </ol>
            {!shown ? <p><button type="button" onClick={() => setShown(true)}>Ver la solución</button></p> : store && (
              <p><button type="button" className="primary" disabled={saved !== null} onClick={() => void save()}>Guardar para repasar</button>{" "}
                {saved !== null && <small role="status">{saved === 0 ? "Ya estaban guardadas." : `Guardadas ${saved}: saldrán en tu repaso.`}</small>}</p>
            )}
          </>}
        </div>
      )}
    </section>
  );
}
