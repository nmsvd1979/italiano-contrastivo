import { useEffect, useMemo, useRef, useState } from "react";
import type { Capsule } from "../generated/capsule";
import type { Item } from "../generated/item";
import type { LessonCard, PackSentence } from "../content/load";
import { withProduction } from "../state/capsuleProduction";
import { type CapsuleState, initialState, next, score, toProgress, type CapsuleEvent } from "../state/capsuleMachine";
import { afterCapsule, closeCapsule, normalizeDay } from "../state/session";
import { localDate, type Store } from "../state/store";
import { ItemView } from "./items/ItemView";
import { Translate, type TranslateItem } from "./items/Translate";
import { FocusHead } from "./kit/FocusHead";
import { RunProvider } from "./kit/RunContext";
import { RuleCard } from "./kit/RuleCard";
import { ScoreRing } from "./kit/SessionSummary";
import { SpeakButton } from "./SpeakButton";

export function CapsuleScreen({ capsule: published, store, now, embedded = false, onComplete, exitHref = "#/", sentences, skipTrigger = false, examples, card, words }: { /** Palabras que la regla anuncia: se piden escribir. */ words?: Item[]; /** La regla en tabla. */ card?: LessonCard; capsule: Capsule; store: Store; now?: Date; embedded?: boolean; onComplete?: () => void; exitHref?: string;
  /** Dentro de una lección no se pide el intento «sin ayuda»: la frase ya se vio con su traducción en los ejemplos (docs/loop/ronda-00-profesor.md, I5). */ skipTrigger?: boolean;
  /** Ejemplos con audio que acompañan la regla. */ examples?: { it: string; es: string }[]; /** Las oraciones del paquete: con ellas, la mitad de la práctica se pide escribiendo (sin ellas, solo reconocimiento). */ sentences?: PackSentence[] }) {
  const byId = useMemo(() => new Map((sentences ?? []).map((s) => [s.id, s])), [sentences]);
  const capsule = useMemo(() => (sentences ? withProduction(published, byId, words) : published), [published, byId, sentences, words]);
  const [state, setState] = useState<CapsuleState | null>(null);
  const [saveError, setSaveError] = useState(false);
  const busy = useRef(false); // un segundo toque mientras se guarda no debe registrar dos veces
  useEffect(() => {
    store.getCapsuleProgress(capsule.id).then((saved) => { const s = initialState(capsule, saved); setState(skipTrigger && s.phase === "trigger" ? { ...s, phase: "explanation" } : s); });
  }, [capsule, store, skipTrigger]);
  if (!state) return <p>Cargando…</p>;

  const advance = async (e: CapsuleEvent) => {
    const s = next(state, capsule, e);
    setState(s);
    const p = toProgress(s, capsule.id);
    if (p) await store.putCapsuleProgress(p);
  };
  const finish = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      await close();
      setSaveError(false);
      onComplete?.();
    } catch {
      setSaveError(true); // el progreso de la lección sigue guardado: se puede volver a pulsar «Terminar»
    } finally {
      busy.current = false;
    }
  };
  const close = async () => {
    const at = now ?? new Date();
    const res = closeCapsule(capsule, state, await store.allCards(), at);
    if (res) {
      await store.putCard(res.card);
      await store.addReviewLog(res.log);
    }
    const day = normalizeDay(await store.getDay(localDate(at)), at);
    await store.putDay(afterCapsule(day, capsule.id));
    await store.clearCapsuleProgress(capsule.id);
    setState(next(state, capsule, { type: "continue" }));
  };

  const { correct, total } = score(state, capsule);
  const Wrapper = embedded ? "div" : "main";
  const total2 = capsule.retrieval.length;
  const progress = state.phase === "trigger" ? 0.05 : state.phase === "explanation" ? 0.2 : state.phase === "retrieval" ? 0.3 + 0.6 * (state.index / Math.max(1, total2)) : state.phase === "closing" ? 0.95 : 1;
  return (
    <Wrapper className={embedded ? undefined : "focus"}>
      <RunProvider value={{ why: card?.lead ?? capsule.explanation.text_es, retry: true }}>
      <FocusHead progress={progress} exitHref={exitHref} />
      {state.phase === "trigger" && <Translate item={capsule.trigger as TranslateItem} onDone={() => advance({ type: "continue" })} />}
      {state.phase === "explanation" && (
        <section>
          <h2>{skipTrigger ? "La regla" : "Explicación"}</h2>
          <RuleCard card={card} text={capsule.explanation.text_es} />
          {examples?.length ? <div className="prelesson"><ul className="examples">{examples.map((e) => <li key={e.it}><span lang="it">{e.it}</span><small>{e.es}</small><SpeakButton text={e.it} /></li>)}</ul></div> : null}
          <div className="actions-bottom"><button type="button" className="primary block" onClick={() => advance({ type: "continue" })}>Entendido</button></div>
        </section>
      )}
      {state.phase === "retrieval" && (
        <section>
          <h2>Prueba la regla: {state.index + 1} de {total}</h2>
          <ItemView key={capsule.retrieval[state.index].id} item={capsule.retrieval[state.index]}
            onAnswer={(c) => advance({ type: "answer", itemId: capsule.retrieval[state.index].id, correct: c })} />
        </section>
      )}
      {state.phase === "closing" && (
        <section>
          <ScoreRing correct={correct} total={total} />
          <h2>{correct === total ? "La regla ya te sale" : correct * 2 >= total ? "Vas entendiendo la regla" : "La regla todavía cuesta"}</h2>
          <p>{correct === total ? "Ahora úsala con más frases." : "Es normal fallar aquí. En la práctica la usas con más frases."}</p>
          {saveError && <p role="alert" className="alert">No se pudo guardar. Inténtalo de nuevo.</p>}
          <div className="actions-bottom"><button type="button" className="primary block" onClick={finish}>Seguir</button></div>
        </section>
      )}
      {state.phase === "done" && (
        <section>
          <h2>Lección completada.</h2>
          <p><a className="button primary" href="#/">Volver al camino</a></p>
        </section>
      )}
      </RunProvider>
    </Wrapper>
  );
}
