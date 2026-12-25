/** Palabras de la frase que ninguna lección enseñó todavía, con su significado. `hide`: lo que el ejercicio pregunta, que no se regala. */
export function NewWords({ words, hide = [] }: { words?: [string, string | null][]; hide?: string[] }) {
  const asked = new Set(hide.flatMap((h) => h.toLowerCase().split(/\s+/)));
  const list = (words ?? []).filter(([it, es]) => es && !asked.has(it.toLowerCase()));
  if (!list.length) return null;
  return <p className="newwords"><span>Ayuda</span> {list.map(([it, es], i) => <span key={it}>{i > 0 && " · "}<b lang="it">{it}</b> {it.toLowerCase() === es!.toLowerCase() ? "(igual que en español)" : `= ${es}`}</span>)}</p>;
}
