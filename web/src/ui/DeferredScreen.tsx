import { useTopOn } from "./kit/useScrollTop";
import { useEffect, useState } from "react";
import type { ContentPack, Unit } from "../content/load";
import type { Item } from "../generated/item";
import { DEFERRED_AFTER_DAYS, deferredDays, deferredItems } from "../state/deferred";
import { hub } from "../state/hub";
import { finishDeferred } from "../state/progress";
import type { Store } from "../state/store";
import { fromItems, ItemRunner, type RunResult } from "./ItemRunner";
import { useStrandTimer } from "./kit/useStrandTimer";

const verdict = (pct: number) =>
  pct >= 80 ? "Lo recuerdas bien: lo que aprendiste sigue ahí." : pct >= 60 ? "Se te escapan algunos puntos. Repásalos en las lecciones de abajo." : "Se está perdiendo bastante. Conviene repasar estas unidades antes de seguir.";

/**
 * Prueba diferida: 10 frases escritas desde el español, de lecciones que terminaste hace 14 días o más. Sin pista ni segundo intento: mide lo que
 * queda en la memoria. Cuenta solo el primer intento; con pocas frases es una muestra, no un diagnóstico.
 */
export function DeferredScreen({ pack, store }: { pack: ContentPack; store: Store }) {
  const [list, setList] = useState<{ item: Item; unit: Unit }[] | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  useTopOn(!!result);
  const [back] = useState(hub);
  useStrandTimer(store, "salida", list !== null && list.length > 0 && result === null);
  useEffect(() => {
    Promise.all([store.allUnits(), store.allDays()]).then(([units, days]) => setList(deferredItems(pack.course, pack.sentences, units, new Date(), deferredDays(days).length)));
  }, [store, pack]);
  if (!list) return <p>Cargando…</p>;
  if (list.length === 0) {
    return <main><h1>Prueba diferida</h1><p>Todavía no hay lecciones con {DEFERRED_AFTER_DAYS} días o más desde que las terminaste. Cuando las haya, aquí te preguntaré qué recuerdas.</p><p><a className="button" href={back.href}>{back.label}</a></p></main>;
  }
  if (result) {
    const pct = Math.round((100 * result.correct) / Math.max(1, result.total));
    const failed = [...new Map(list.filter((_, i) => !result.answers[i]).map((x) => [x.unit.id, x.unit])).values()];
    return (
      <main className="center">
        <h1>Prueba terminada</h1>
        <p>Acertaste {result.correct} de {result.total} a la primera ({pct} %). {verdict(pct)}</p>
        {failed.length > 0 && (
          <section aria-label="Para repasar">
            <h2>Para repasar</h2>
            <ul className="rows">{failed.map((u) => <li key={u.id}><a href={`#/unidad/${u.id}`}><span>{u.title}<small>Abrir la unidad</small></span></a></li>)}</ul>
          </section>
        )}
        <p><small>Son {result.total} frases: una muestra, no un diagnóstico. La tendencia de tus pruebas está en Progreso.</small></p>
        <div className="actions-bottom" style={{ gap: 10 }}>
          <a className="button primary" style={{ flex: 1 }} href={back.href}>{back.label}</a>
          <a className="button" style={{ flex: 1 }} href="#/progreso">Ver Progreso</a>
        </div>
      </main>
    );
  }
  return (
    <main className="focus">
      <p className="runner-meta">Prueba diferida: frases de lecciones que terminaste hace dos semanas o más, sin pistas</p>
      <ItemRunner items={fromItems(list.map((x) => x.item))} overrideBudget={2} exitHref={back.href}
        onFinish={(r) => { setResult(r); void finishDeferred(store, r.correct, r.total, new Date()).catch(() => undefined); }} />
    </main>
  );
}
