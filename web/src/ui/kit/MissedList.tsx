import type { PackSentence } from "../../content/load";
import type { Item } from "../../generated/item";

export type MissedLine = { it: string; es: string };
/** Lo que había que decir en un ejercicio y qué significa. `byId`: las frases de la app, para dar la traducción; un ejercicio de elegir solo trae la consigna. */
export function missedLine(item: Item, byId?: ReadonlyMap<string, PackSentence>): MissedLine {
  const x = item as { sentence_id?: string; source_es?: string; accepted_it?: string[]; hint_es?: string; /** Repaso de una corrección: la frase entera que escribiste, no solo la primera diferencia (docs/loop/ronda-20-disenador.md, m1). */ said_before?: string; text?: string; answers?: string[]; options?: { text: string; correct: boolean }[] };
  const saved = byId?.get(x.sentence_id ?? "");
  const filled = x.text && x.answers?.length ? x.text.replace("___", x.answers[0]) : undefined;
  return { it: x.accepted_it?.[0] ?? filled ?? x.options?.find((o) => o.correct)?.text ?? saved?.it ?? "", es: x.said_before ? `Antes escribiste: «${x.said_before}»` : x.source_es ?? saved?.es ?? x.hint_es ?? "" };
}

/** Al terminar una tanda: lo que falló, con su forma correcta. Sin fallos no muestra nada. */
export function MissedList({ items, title = "Lo que falló: así se dice" }: { items: MissedLine[]; title?: string }) {
  const list = [...new Map(items.filter((x) => x.it).map((x) => [x.it, x])).values()];   // cada cosa una vez
  if (!list.length) return null;
  return (
    <section className="learned" aria-label={title.split(":")[0]}>
      <h2>{title}</h2>
      <ul>{list.map((x) => <li key={x.it}><span lang="it">{x.it}</span>{x.es && <small>{x.es}</small>}</li>)}</ul>
    </section>
  );
}
