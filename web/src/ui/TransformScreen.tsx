import { useTopOn } from "./kit/useScrollTop";
import { useEffect, useMemo, useState } from "react";
import type { ContentPack } from "../content/load";
import type { Item } from "../generated/item";
import { moduleViews } from "../state/modules";
import type { Store, UnitProgress } from "../state/store";
import { buildTransformRound, transformItem } from "../state/transform";
import { fromItems, ItemRunner, type RunResult } from "./ItemRunner";
import { useStrandTimer } from "./kit/useStrandTimer";
import { MissedList } from "./kit/MissedList";

/**
 * «Transformar»: ves una frase italiana y la reescribes para que diga lo que pide el español. Las dos frases son reales y validadas. Se corrige
 * con el mismo ejercicio que «Escribe en italiano»: antes tenía un corrector propio, más pobre, y la hoja tapaba la respuesta
 * (docs/loop/ronda-08-disenador.md, I1).
 */
export function TransformScreen({ pack, store, seed: fixed }: { pack: ContentPack; store: Store; seed?: number }) {
  const [seed, setSeed] = useState(() => fixed ?? Date.now());   // una sola vez al abrir: con un valor por defecto se volvía a sortear en cada letra (docs/loop/ronda-08-disenador.md, G2)
  const [units, setUnits] = useState<UnitProgress[] | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  useTopOn(!!result);
  useEffect(() => { void store.allUnits().then(setUnits); }, [store]);
  const round = useMemo(() => {
    if (!units) return [];
    const open = new Set(moduleViews(pack.course, units).units.filter((v) => v.state !== "locked").map((v) => v.unit.id));
    return buildTransformRound(pack.transforms ?? [], pack.sentences, pack.course, open, seed);
  }, [units, pack, seed]);
  const items = useMemo(() => fromItems(round.map((t) => transformItem(t) as Item)), [round]);
  useStrandTimer(store, "foco", round.length > 0 && !result);
  if (!units) return <main><p role="status">Cargando…</p></main>;
  if (round.length === 0) return <main><h1>Transformar frases</h1><p>Todavía no hay frases para transformar en las lecciones que tienes abiertas. Aparecen al avanzar en la ruta.</p><p><a className="button" href="#/practicar">Volver a Práctica extra</a></p></main>;
  if (result) {
    return (
      <main className="center">
        <h1>Tanda terminada</h1>
        <p>Transformaste bien {result.correct} de {result.total} a la primera.</p>
        <MissedList title="Para mirar otra vez: así lo tiene la app" items={round.filter((_, k) => !result.answers[k]).map((t) => ({ it: t.to.it, es: t.to.es }))} />
        <div className="actions-bottom" style={{ gap: 10 }}>
          <button type="button" className="primary" style={{ flex: 1 }} onClick={() => { setResult(null); setSeed((n) => n + 1); }}>Otra tanda</button>
          <a className="button" style={{ flex: 1 }} href="#/practicar">Volver a Práctica extra</a>
        </div>
      </main>
    );
  }
  return <main className="focus"><p className="runner-meta">Transformar</p><ItemRunner key={seed} items={items} requeueWrong exitHref="#/practicar" onFinish={setResult} /></main>;
}
