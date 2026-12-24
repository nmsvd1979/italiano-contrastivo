/** Al terminar una tanda: lo que falló, con su forma correcta. Sin fallos no muestra nada. */
export function MissedList({ items }: { items: { it: string; es: string }[] }) {
  if (!items.length) return null;
  return (
    <section className="learned" aria-label="Lo que falló">
      <h2>Lo que falló: así se dice</h2>
      <ul>{items.map((x, k) => <li key={`${x.it}-${k}`}><span lang="it">{x.it}</span><small>{x.es}</small></li>)}</ul>
    </section>
  );
}
