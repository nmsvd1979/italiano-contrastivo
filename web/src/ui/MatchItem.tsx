import { useMemo, useState } from "react";
import type { MatchSet } from "../state/match";
import { Feedback } from "./kit/Feedback";

/** Empareja cada palabra italiana con su significado. Cuenta como acierto si no te equivocas ninguna vez (tarea 2.5 del plan). */
export function MatchItem({ set, onAnswer }: { set: MatchSet; onAnswer: (correct: boolean) => void }) {
  const right = useMemo(() => [...set.pairs.map((p) => p[1])].sort((a, b) => a.localeCompare(b, "es")), [set]);
  const [sel, setSel] = useState<number | null>(null);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const finished = done.size === set.pairs.length;
  const pick = (gloss: string) => {
    if (sel === null) return;
    if (set.pairs[sel][1] === gloss) { setDone(new Set([...done, sel])); setSel(null); setWrong(null); }
    else { setMistakes(mistakes + 1); setWrong(gloss); }
  };
  const glossDone = new Set([...done].map((i) => set.pairs[i][1]));
  return (
    <div className="item">
      <div className="ask"><p className="es">Empareja cada palabra con su significado</p><p><small>Toca una palabra italiana y luego su significado.</small></p></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <ul className="options" aria-label="Palabras en italiano">
          {set.pairs.map(([it], i) => <li key={it}><button type="button" lang="it" disabled={done.has(i) || finished} aria-pressed={sel === i} data-state={done.has(i) ? "correct" : undefined} onClick={() => { setSel(i); setWrong(null); }}>{it}</button></li>)}
        </ul>
        <ul className="options" aria-label="Significados">
          {right.map((g) => <li key={g}><button type="button" disabled={glossDone.has(g) || finished || sel === null} data-state={glossDone.has(g) ? "correct" : wrong === g ? "wrong" : undefined} onClick={() => pick(g)}>{g}</button></li>)}
        </ul>
      </div>
      {wrong !== null && sel !== null && <p className="match-miss" role="status">✗ «{wrong}» no es <span lang="it">{set.pairs[sel][0]}</span>. Prueba con otro significado.</p>}
      {finished && <Feedback ok={mistakes === 0} title={mistakes ? "Terminaste, con algún error" : undefined} why={mistakes ? `Te equivocaste ${mistakes} ${mistakes === 1 ? "vez" : "veces"}: repasa esas palabras.` : undefined} onContinue={() => onAnswer(mistakes === 0)} />}
    </div>
  );
}
