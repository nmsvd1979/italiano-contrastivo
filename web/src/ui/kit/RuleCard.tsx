import type { LessonCard } from "../../content/load";
import { keepEndings } from "./ending";

/** La última columna acompaña a la forma (un ejemplo en italiano o lo que significa): va debajo de ella. Así caben las palabras enteras en el teléfono. */
const UNDER = /ejemplo|significa|español|quiere decir/i;

/**
 * La regla de la lección para mirarla, no para leerla: una idea, una tabla corta (español → italiano) y el error típico. Antes era un párrafo
 * con todas las formas seguidas (docs/loop/ronda-01-principiante.md, I3). `text`: la explicación de siempre, para lo que no tenga tarjeta.
 */
export function RuleCard({ card, text, brief }: { card?: LessonCard; text: string; /** Solo la tabla y el error: la idea ya está a la vista. */ brief?: boolean }) {
  if (!card) return <p>{keepEndings(text)}</p>;
  const last = card.head[card.head.length - 1];
  const under = card.head.length === 3 && UNDER.test(last);
  const head = under ? card.head.slice(0, 2) : card.head;
  return (
    <div className="rulecard">
      {!brief && <p className="lead">{keepEndings(card.lead)}</p>}
      <table data-cols={head.length}>
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {card.rows.map((r, i) => (
            <tr key={i}>
              <th scope="row">{keepEndings(r[0])}</th>
              <td><b lang="it">{keepEndings(r[1])}</b>{under && <small lang={/ejemplo/i.test(last) ? "it" : undefined}>{keepEndings(r[2])}</small>}</td>
              {!under && r.length === 3 && <td><b lang="it">{keepEndings(r[2])}</b></td>}
            </tr>
          ))}
        </tbody>
      </table>
      {card.trap && (
        <dl className="trap">
          <dt>No digas</dt><dd lang="it"><del>{card.trap.wrong}</del></dd>
          <dt>Di</dt><dd lang="it"><b>{card.trap.right}</b></dd>
        </dl>
      )}
    </div>
  );
}
