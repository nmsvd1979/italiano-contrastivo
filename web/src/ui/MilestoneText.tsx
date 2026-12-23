import { useRef, useState } from "react";
import { HITO, milestoneTexts, TEXT_RUBRIC_ES, textPassed, type TextResult } from "../state/milestone";
import type { ContentPack } from "../content/load";
import { clearDraft, loadDraft, saveDraft } from "../state/ownText";
import type { Store } from "../state/store";
import { ExamClock } from "./kit/ExamClock";
import { OwnText } from "./WriteScreen";

/**
 * Un texto propio del examen de A2, con tiempo. Se entrega una sola vez: la app cuenta los errores típicos del español que tenía al entregarlo (corregir
 * con la app delante mediría la corrección, no tu escritura) y luego te autoevalúas con una rúbrica de 4 criterios.
 */
export function MilestoneText({ spec, index, count, store, pack, draftKey, onDone }: { pack: Pick<ContentPack, "sentences" | "readings">; draftKey: string; spec: ReturnType<typeof milestoneTexts>[number]; index: number; count: number; store: Store; onDone: (r: TextResult) => void }) {
  const started = useRef(Date.now());
  const [sent, setSent] = useState<{ words: number; errors: number; late: boolean } | null>(() => loadDraft(draftKey)?.sent ?? null);
  const [checks, setChecks] = useState<boolean[]>(TEXT_RUBRIC_ES.map(() => false));
  const result: TextResult | null = sent && { ...sent, min: spec.min, checked: checks.filter(Boolean).length, total: checks.length };
  return (
    <main>
      <p className="runner-meta">Escribir · {index + 1} de {count}</p>
      {!sent && <ExamClock startedAt={started.current} suggestedSecs={spec.minutes * 60} />}
      <h1>{spec.title}</h1>
      <p>{spec.prompt}</p>
      <p><small>Entre {spec.min} y {spec.max} palabras, en unos {spec.minutes} minutos.</small></p>
      <OwnText store={store} pack={pack} draftKey={draftKey} minWords={spec.min} exam onReviewed={(r) => { if (!r) return; const s = { ...r, late: Date.now() - started.current > spec.minutes * 60_000 }; saveDraft(draftKey, { text: loadDraft(draftKey)?.text ?? "", sent: s }); setSent(s); }} />
      {result && (
        <section aria-label="Autoevaluación del texto">
          <h2>Autoevaluación</h2>
          <p><small>Marca lo que sí cumpliste. Inspirada en los criterios de las pruebas CILS (no es la rúbrica oficial); la evalúas tú: la app no mide la calidad de tu italiano.</small></p>
          <ul className="options">
            {TEXT_RUBRIC_ES.map((c, i) => <li key={c}><label><input type="checkbox" checked={checks[i]} onChange={(e) => setChecks((x) => x.map((v, k) => (k === i ? e.target.checked : v)))} /> {c}</label></li>)}
          </ul>
          <p role="status">{result.errors > 0 ? `Tenía ${result.errors} ${result.errors === 1 ? "error típico" : "errores típicos"} al entregarlo. ` : "No se detectó ninguno de los errores que sé buscar. "}{textPassed(result) ? "Con esto el texto cuenta." : `Con esto el texto todavía no cuenta: hacen falta ${HITO.TEXT_MAX_ERRORS} errores o menos y la mitad de la rúbrica.`}</p>
          <div className="actions-bottom"><button type="button" className="primary block" onClick={() => { clearDraft(draftKey); onDone(result); }}>Seguir</button></div>
        </section>
      )}
    </main>
  );
}
