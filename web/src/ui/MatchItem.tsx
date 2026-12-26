import { reveal } from "./kit/reveal";
import { useMemo, useState } from "react";
import type { MatchSet } from "../state/match";
import { Feedback } from "./kit/Feedback";

/** Empareja cada palabra italiana con su significado. Cuenta como acierto si no te equivocas ninguna vez (tarea 2.5 del plan). */
export function MatchItem({ set, onAnswer }: { set: MatchSet; onAnswer: (correct: boolean) => void }) {
  const right = useMemo(() => [...set.pairs.map((p) => p[1])].sort((a, b) => a.localeCompare(b, "es")), [set]);
  const [sel, setSel] = useState<number | null>(null);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [missed, setMissed] = useState<Set<number>>(new Set());   // las palabras falladas: al final se nombran
  const [wrong, setWrong] = useState<string | null>(null);
  const finished = done.size === set.pairs.length;
  const pick = (gloss: string) => {
    if (sel === null) return;
    if (set.pairs[sel][1] === gloss) { setDone(new Set([...done, sel])); setSel(null); setWrong(null); }
    else { setMissed(new Set([...missed, sel])); setWrong(gloss); }
  };
  const glossDone = new Set([...done].map((i) => set.pairs[i][1]));
  return (
    <div className="item">
      <div className="ask"><p className="es">Empareja cada palabra con su significado</p><p><small>Toca una palabra italiana y luego su significado.</small></p></div>
      <div className="match" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 8 }}>
        <ul className="options" aria-label="Palabras en italiano">
          {set.pairs.map(([it], i) => <li key={it}><button type="button" lang="it" disabled={done.has(i) || finished} aria-pressed={sel === i} data-state={done.has(i) ? "correct" : undefined} onClick={() => { setSel(i); setWrong(null); }}>{it}</button></li>)}
        </ul>
        <ul className="options" aria-label="Significados">
          {right.map((g) => <li key={g}><button type="button" disabled={glossDone.has(g) || finished || sel === null} data-state={glossDone.has(g) ? "correct" : wrong === g ? "wrong" : undefined} onClick={() => pick(g)}>{g}</button></li>)}
        </ul>
      </div>
      {wrong !== null && sel !== null && <p ref={reveal} className="match-miss" role="status">✗ «{wrong}» no es <span lang="it">{set.pairs[sel][0]}</span>. Prueba con otro significado.</p>}
      {finished && <Feedback ok={!missed.size} noRule title={missed.size ? "Terminaste, con algún error" : undefined} extra={missed.size ? <><p className="why">Repasa {missed.size === 1 ? "esta palabra" : "estas palabras"}:</p><ul className="match-missed">{[...missed].map((i) => <li key={i}><b lang="it">{set.pairs[i][0]}</b>: {set.pairs[i][1]}</li>)}</ul></> : undefined} onContinue={() => onAnswer(!missed.size)} />}
    </div>
  );
}
