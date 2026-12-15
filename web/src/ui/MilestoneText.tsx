import { useState } from "react";
import { hitoOf, TEXT_RUBRIC_ES, textPassed, type TextResult } from "../state/milestone";
import type { Store } from "../state/store";
import { OwnText } from "./WriteScreen";

/**
 * Texto propio del examen de hito (A2): entre 70 y 90 palabras sobre una consigna. La app revisa los errores típicos del español, te deja corregirlos y
 * volver a revisar (también puedes pedir una corrección a una IA gratuita), y luego te autoevalúas con una rúbrica de 4 criterios. Cuenta si tiene las
 * palabras pedidas, deja como mucho 2 errores típicos detectados y cumples la mitad de la rúbrica.
 */
export function MilestoneText({ level, prompt, store, onDone }: { level: string; prompt: string; store: Store; onDone: (r: TextResult) => void }) {
  const size = hitoOf(level).text!;
  const [rev, setRev] = useState<{ words: number; errors: number } | null>(null);
  const [checks, setChecks] = useState<boolean[]>(TEXT_RUBRIC_ES.map(() => false));
  const ready = rev !== null && rev.words >= size.min;
  const result: TextResult | null = ready ? { words: rev.words, errors: rev.errors, checked: checks.filter(Boolean).length, total: checks.length } : null;
  return (
    <main>
      <p className="runner-meta">Parte escrita: tu propio texto</p>
      <h1>Escribe un texto</h1>
      <p>{prompt}</p>
      <p><small>Entre {size.min} y {size.max} palabras. Pulsa «Revisar»: te marco los errores típicos del español; corrígelos y vuelve a revisar. Para que cuente, el texto debe quedar con {" "}2 errores detectados o menos.</small></p>
      <OwnText store={store} minWords={size.min} onReviewed={setRev} />
      {ready && (
        <section aria-label="Autoevaluación del texto">
          <h2>Autoevaluación</h2>
          <p><small>Marca lo que sí cumpliste. Inspirada en los criterios de las pruebas CILS (no es la rúbrica oficial); la evalúas tú: la app no mide la calidad de tu italiano.</small></p>
          <ul className="options">
            {TEXT_RUBRIC_ES.map((c, i) => <li key={c}><label><input type="checkbox" checked={checks[i]} onChange={(e) => setChecks((x) => x.map((v, k) => (k === i ? e.target.checked : v)))} /> {c}</label></li>)}
          </ul>
          <p role="status">{rev.errors > 0 ? `Se detectaron ${rev.errors} error${rev.errors === 1 ? "" : "es"} típico${rev.errors === 1 ? "" : "s"}. ` : "No se detectó ninguno de los errores que sé buscar. "}{result && textPassed(result, level) ? "Con esto el texto cuenta." : "Con esto el texto todavía no cuenta: revisa los errores o la rúbrica."}</p>
          <div className="actions-bottom"><button type="button" className="primary block" onClick={() => onDone(result!)}>Seguir</button></div>
        </section>
      )}
    </main>
  );
}
