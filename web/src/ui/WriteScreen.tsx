import { useMemo, useState, type ReactNode } from "react";
import type { ContentPack } from "../content/load";
import type { WritingError } from "../writing/detect";
import { loadDraft, ownTextProblem, PROBLEM_ES, saveDraft } from "../state/ownText";
import type { Store } from "../state/store";
import { extraSlips, reviewErrors } from "../state/ownNotes";
import { italianOf, tongueOf } from "./kit/RulesContext";
import { loadAi } from "../state/ai";
import { CorrectionPanel } from "./CorrectionPanel";
import { useStrandTimer } from "./kit/useStrandTimer";
import { ReconstructPanel } from "./ReconstructPanel";

type Mode = "reconstruir" | "texto";

export function WriteScreen({ pack, store }: { pack: ContentPack; store: Store }) {
  const [mode, setMode] = useState<Mode>("reconstruir");
  useStrandTimer(store, "salida");
  return (
    <main>
      <h1>Escribir</h1>
      <div role="group" aria-label="Qué quieres hacer" style={{ display: "flex", gap: 8, margin: "8px 0 16px" }}>
        <button type="button" aria-pressed={mode === "reconstruir"} className={mode === "reconstruir" ? "primary" : ""} style={{ flex: 1 }} onClick={() => setMode("reconstruir")}>Reconstruir un texto</button>
        <button type="button" aria-pressed={mode === "texto"} className={mode === "texto" ? "primary" : ""} style={{ flex: 1 }} onClick={() => setMode("texto")}>Mi propio texto</button>
      </div>
      {mode === "reconstruir" ? <ReconstructPanel pack={pack} /> : <OwnText store={store} pack={pack} />}
    </main>
  );
}

/** Escribir un texto propio con la revisión de calcos. `prompt_es` propone el tema (en un módulo, la situación); `onChecked` avisa al revisar un texto de verdad (≥ 20 palabras). */
/** Palabras mínimas para que un texto propio cuente como hecho en la Salida (antes bastaban 12 caracteres). */
export const OWN_TEXT_MIN_WORDS = 20;
/** Palabras muy frecuentes que solo existen en uno de los dos idiomas: sirven para notar un texto escrito en español, no para corregirlo. */
const ONLY_ES = new Set("el los las y que de en es muy pero porque yo mi fue fui está estoy estaba ayer hoy también hay por para como cuando donde mis sus al nos".split(" "));
const ONLY_IT = new Set("il gli e che di è molto ma perché io sono ho ha abbiamo anche oggi ieri per come quando dove c'è nel della del con mio mia un'".split(" "));
/** ¿El texto está en español? Compara cuántas palabras frecuentes hay de cada idioma; con menos de 3 españolas no se dice nada. */
export function looksSpanish(t: string): boolean {
  const words = t.toLowerCase().normalize("NFC").split(/[^\p{L}'’]+/u).map((w) => w.replace("’", "'"));
  const es = words.filter((w) => ONLY_ES.has(w) && !ONLY_IT.has(w)).length, it = words.filter((w) => ONLY_IT.has(w) && !ONLY_ES.has(w)).length;
  return es >= 3 && es > it;
}
export const wordCount = (t: string): number => t.trim().split(/\s+/).filter(Boolean).length;

export function OwnText({ store, prompt_es, message, checklist, find, onChecked, minWords = OWN_TEXT_MIN_WORDS, onReviewed, exam = false, pack, draftKey, afterSent, level }: {
  /** Con el contenido a mano se comprueba que el texto esté en italiano (no en español ni con la misma palabra repetida). */ pack?: Pick<ContentPack, "sentences" | "readings"> & { verbs?: ContentPack["verbs"] };
  /** Guarda el borrador en este teléfono con esta clave, para no perderlo si se cierra la app. */ draftKey?: string;
  /** Examen: se entrega una sola vez y la corrección aparece después, no mientras escribes. */ exam?: boolean;
  /** Va justo después de entregar, antes de las correcciones. */ afterSent?: ReactNode; /** Nivel del texto, para el encargo a otra IA. */ level?: "A1" | "A2" | "B1";
  store: Store; prompt_es?: string; onChecked?: () => void;
  /** Mensaje en italiano que se contesta (con su traducción a pedido) y qué debe hacer la respuesta (plan de mejoras 2.19). */
  message?: { from: string; it: string; es: string }; checklist?: string[]; /** Lo que pide la consigna y se puede buscar: [nombre, patrón]. */ find?: [string, string][];
  /** Palabras mínimas para que el texto cuente (por defecto 20; el examen de hito pide 70). */ minWords?: number;
  /** Se llama con el texto revisado (palabras y errores típicos encontrados) o con `null` si lo editas después de revisarlo. */ onReviewed?: (r: { words: number; errors: number } | null) => void;
}) {
  const [draft] = useState(() => (draftKey ? loadDraft(draftKey) : null));
  const [text, setText] = useState(draft?.text ?? "");
  const problem = useMemo(() => (pack ? ownTextProblem(text, pack) : looksSpanish(text) ? "español" as const : null), [text, pack]);
  const [checked, setChecked] = useState<{ text: string; errors: WritingError[] } | null>(() => (draft?.sent ? { text: draft.text, errors: reviewErrors(draft.text, pack?.verbs) } : null));
  const about = useMemo(() => (pack && "course" in pack && "lexemes" in pack ? { tongue: tongueOf(pack as ContentPack), italian: italianOf(pack as ContentPack) } : {}), [pack]);
  const extra = useMemo(() => (checked ? extraSlips(checked.text, pack?.verbs, about) : []), [checked, pack, about]);
  const absent = checked && !problem ? (find ?? []).filter(([, re]) => !new RegExp(`(?<!\\p{L})(?:${re})(?!\\p{L})`, "iu").test(checked.text)).map(([name]) => name) : [];
  const counts = !!onChecked && !!checked && wordCount(checked.text) >= minWords && !problem, slips = checked ? checked.errors.length + extra.length : 0;
  return (
    <section className="own-text">
      {message && (
        <div className="ask">
          <p className="eyebrow">Mensaje de {message.from}</p>
          <p className="big" lang="it">{message.it}</p>
          <details><summary>Ver la traducción</summary><p>{message.es}</p></details>
        </div>
      )}
      {prompt_es && <p><strong>{prompt_es}</strong></p>}
      {checklist && checklist.length > 0 && (
        <div><p><small>Antes de revisar, comprueba que tu respuesta:</small></p><ul>{checklist.map((c) => <li key={c}>{c}</li>)}</ul></div>
      )}
      {exam ? <p><small>Sin diccionario ni ayudas. Se entrega una sola vez; después verás los errores que detecte la app. El borrador queda en este teléfono hasta que pases a lo siguiente.</small></p>
      : <p>Escribe en italiano y revisa los errores típicos de hispanohablantes. El texto no sale de tu teléfono ni se guarda, salvo que {loadAi() ? "toques «Corregir con IA» (va a tu intermediario de Cloudflare) o " : ""}lo copies para pedir una corrección.</p>}
      <label htmlFor="write-text">Tu texto en italiano</label>
      <textarea id="write-text" lang="it" rows={5} autoCapitalize="sentences" autoCorrect="off" spellCheck={false} value={text} readOnly={exam && checked !== null} onChange={(e) => { setText(e.target.value); if (draftKey) saveDraft(draftKey, { text: e.target.value }); setChecked(null); onReviewed?.(null); }} />
      {!(exam && checked) && <button type="button" disabled={!text.trim() || (exam && (checked !== null || problem !== null || wordCount(text) < minWords))} onClick={() => { const errors = reviewErrors(text, pack?.verbs); setChecked({ text, errors }); onReviewed?.({ words: problem ? 0 : wordCount(text), errors: errors.length + extraSlips(text, pack?.verbs, about).length }); if (wordCount(text) >= minWords && !problem) onChecked?.(); }}>{exam ? "Entregar" : "Revisar"}</button>}
      {(onChecked || onReviewed) && problem && <p role="status"><small>{PROBLEM_ES[problem]}</small></p>}
      {(onChecked || onReviewed) && wordCount(text) < minWords && <p><small>Para dar este paso por hecho escribe al menos {minWords} palabras ({wordCount(text)} hasta ahora).</small></p>}
      {counts && <p className="note" role="status"><strong>Este paso queda hecho.</strong> {slips > 0 ? `Pero la app ve ${slips === 1 ? "un error" : `${slips} errores`}, y puede haber más que no reconoce: arréglalo${slips === 1 ? "" : "s"} arriba y vuelve a tocar «Revisar».` : "La app no comprueba si hiciste todo lo que pide la consigna: repásalo tú."}</p>}
      {checked && absent.length > 0 && <p className="note" role="status">En tu texto no encuentro {absent.length > 1 ? `${absent.slice(0, -1).join(", ")} ni ${absent.at(-1)}` : absent[0]}, y la consigna lo pide. Añádelo y vuelve a tocar «Revisar».</p>}
      {checked && afterSent}
      {checked && (
        <section aria-live="polite" style={{ marginTop: 16 }}>
          {checked.errors.length + extra.length === 0 ? (
            <p><strong>Revisión limitada: no te puedo decir si está bien.</strong> Solo busco los errores más típicos del español y en tu texto no vi ninguno de ellos. La gramática en general no la reviso: para eso {loadAi() ? "usa «Corregir con IA»" : "pide una corrección más abajo"}.</p>
          ) : (
            <ul>
              {checked.errors.map((e) => (
                <li key={`${e.code}-${e.start}`}>
                  <strong lang="it">«{e.found.trim()}»</strong>{e.suggestion ? <> → <strong lang="it">{e.suggestion}</strong></> : <> → bórralo</>}
                  <p>{e.message}</p>
                </li>
              ))}
              {extra.map((e) => (
                <li key={e.note}>
                  {e.found && <><strong lang="it">«{e.found}»</strong> → <strong lang="it">{e.good}</strong></>}
                  <p>{e.found ? e.note.replace(/^Escribiste «[^»]*»: se dice «[^»]*»\. /, "") : e.note}</p>
                </li>
              ))}
            </ul>
          )}
          <p><small>Revisión automática con reglas propias: cubre solo los errores más típicos del español y puede equivocarse.</small></p>
        </section>
      )}
      {text.trim() && (!exam || checked !== null) && (exam
        ? <details className="ficha"><summary><strong>Pedir una corrección completa (opcional)</strong></summary><CorrectionPanel text={text} store={store} defaultLevel={level} /></details>
        : <CorrectionPanel text={text} store={store} defaultLevel={level} />)}
    </section>
  );
}
