import { useTopOn } from "./kit/useScrollTop";
import { useEffect, useMemo, useState } from "react";
import type { ContentPack } from "../content/load";
import type { Item } from "../generated/item";
import { finishRefuerzo } from "../state/progress";
import { localDate, type Store } from "../state/store";
import { recentlyRight, weakItems, weakSpots, withWriting } from "../state/weak";
import { fromItems, ItemRunner, type RunResult } from "./ItemRunner";
import { useStrandTimer } from "./kit/useStrandTimer";
import { PreLesson, topicsOf } from "./PreLesson";
import { MissedList } from "./StepScreen";
import { introSeen, markIntroSeen } from "../state/intro";

/** Una tanda de hasta 10 ejercicios de los temas que más te cuestan (los de peor precisión en las últimas 3 semanas). */
export function WeakScreen({ pack, store }: { pack: ContentPack; store: Store }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [measured, setMeasured] = useState(false);   // ¿hay ya algún tema con intentos suficientes? Sin datos no se dice «no tienes puntos débiles»
  const byId = useMemo(() => new Map(pack.sentences.map((s) => [s.id, s])), [pack]);
  const [result, setResult] = useState<RunResult | null>(null);
  const [intro, setIntro] = useState(true);
  useTopOn(result ? "result" : intro);
  useStrandTimer(store, "foco", items !== null && items.length > 0 && result === null);
  useEffect(() => {
    store.allDays().then((days) => {
      const today = localDate(new Date()), weak = weakSpots(days, pack.course, today);
      setMeasured(weak.evaluated > 0);
      setItems(withWriting(weakItems(weak.spots.slice(0, 2), pack, `${today}:${Date.now()}`, 10, recentlyRight(days, today)), byId));   // los 2 temas más flojos, con producción (5.5)
    });
  }, [store, pack, byId]);
  if (!items) return <p>Cargando…</p>;
  if (items.length === 0) {
    return <main><h1>Lo que más te cuesta</h1><p>{measured ? "No tienes puntos débiles ahora: ningún tema con al menos 5 intentos está por debajo del 80 % en las últimas 3 semanas." : "Todavía no hay datos suficientes. Un tema se puede juzgar cuando llevas al menos 5 intentos en él; con unas lecciones más, aquí saldrán los que más te cuestan."}</p><p><a className="button" href="#/">Volver al camino</a></p></main>;
  }
  if (result) {
    return (
      <main className="center">
        <h1>Tanda terminada</h1>
        <p>Acertaste {result.correct} de {result.total} a la primera. Cada intento cuenta para saber qué te cuesta menos con el tiempo.</p>
        <MissedList items={items.filter((_, i) => result.answers[i] === false)} byId={byId} />
        <div className="actions-bottom" style={{ gap: 10 }}>
          <a className="button primary" style={{ flex: 1 }} href="#/">Volver al camino</a>
          <a className="button" style={{ flex: 1 }} href="#/progreso">Ver Progreso</a>
        </div>
      </main>
    );
  }
  const today = localDate(new Date());
  const codes = [...new Set(items.flatMap((i) => (i as { target_error_codes?: string[] }).target_error_codes?.slice(0, 1) ?? []))].sort(), kind = `refuerzo:${codes.join("+")}`;   // la regla vuelve a salir si la tanda es de otro tema
  if (intro && !introSeen(kind, today)) {
    const topics = topicsOf(codes, pack.course, 2);
    if (topics.length) {
      return <PreLesson heading="Lo que más te cuesta" topics={topics}
        howto={[
          "Son 10 frases de estos temas, siempre distintas; no repite las que ya acertaste esta semana.",
          "Si fallas, te damos una pista y un segundo intento al momento (en escribir y completar); la nota cuenta solo el primer intento.",
          "Lo que fallas vuelve una vez al final de la tanda. Un tema sale de esta lista cuando esta semana lo aciertas (5 intentos o más, 80 % o más).",
        ]}
        onStart={() => { markIntroSeen(kind, today); setIntro(false); }} />;
    }
  }
  return <main className="focus"><ItemRunner items={fromItems(items)} requeueWrong exitHref="#/" onFinish={(r) => { setResult(r); void finishRefuerzo(store, new Date()).catch(() => undefined); }} /></main>;
}
