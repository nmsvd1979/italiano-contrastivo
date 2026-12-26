import { maskHelp } from "../../state/help";

/** Palabras de la frase que ninguna lección enseñó todavía, con su significado. `hide`: lo que el ejercicio pregunta, que no se regala. */
export function NewWords({ words, hide = [], code }: { words?: [string, string | null][]; hide?: string[]; code?: string }) {
  const list = maskHelp(words, hide, code).filter(([, es]) => es);
  if (!list.length) return null;
  return <p className="newwords"><span>Ayuda</span> {list.map(([it, es], i) => <span key={it}>{i > 0 && " · "}<b lang="it">{it}</b> {it.toLowerCase() === es!.toLowerCase() ? "(igual que en español)" : `= ${es}`}</span>)}<MaskNote words={list} /></p>;
}

/** «rubine…o»: qué quieren decir los puntos. */
export const MaskNote = ({ words }: { words: [string, string | null][] }) => words.some(([it]) => it.includes("…")) ? <small> (… son las letras que pones tú)</small> : null;
