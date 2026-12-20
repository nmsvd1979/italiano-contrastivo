import { useState } from "react";
import type { Item } from "../../generated/item";
import { personHint } from "../../state/write";

export type TranslateItem = Extract<Item, { type?: "translate_es_it" }>;

const words = (s: string) => s.split(/\s+/).filter(Boolean);
const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");

/** Calentamiento (trigger): el usuario intenta traducir y luego ve el contraste. No se califica. */
export function Translate({ item, onDone }: { item: TranslateItem; onDone: () => void }) {
  const [attempt, setAttempt] = useState("");
  const [shown, setShown] = useState(false);
  const mine = new Set(words(attempt).map(clean));
  const target = item.accepted_it[0];
  return (
    <div className="item">
      <div className="ask"><p className="eyebrow">Intenta traducirla al italiano</p><p className="es">{item.source_es}</p>{personHint(item.source_es, item.accepted_it) && <p className="es-line">{personHint(item.source_es, item.accepted_it)}</p>}</div>
      <textarea lang="it" aria-label="Tu traducción" value={attempt} rows={2} disabled={shown} autoCapitalize="off" autoCorrect="off" spellCheck={false} onChange={(e) => setAttempt(e.target.value)} />
      {!shown ? (
        <p><button type="button" className="primary block" onClick={() => setShown(true)}>Ver la respuesta</button></p>
      ) : (
        <div role="status">
          <p className="big">En italiano se dice: {words(target).map((w, i) => (mine.has(clean(w)) ? <span key={i}>{w} </span> : <mark key={i}>{w} </mark>))}</p>
          <p><small>Lo resaltado es lo que tu intento no tenía.</small></p>
          <button type="button" className="primary block" onClick={onDone}>Continuar</button>
        </div>
      )}
    </div>
  );
}
