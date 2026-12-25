import { useTopOn } from "./kit/useScrollTop";
import { Icon } from "./kit/Icon";
import { useEffect, useMemo, useState } from "react";
import { useClipPlayer } from "../audio/AudioContext";
import type { ContentPack } from "../content/load";
import { trackAttemptCode } from "../state/attempts";
import { buildRound, clipOf, OIDO_CODE, ROUND_SIZE, weakKinds, wordOf, type Trial } from "../state/oido";
import type { Store } from "../state/store";
import { FocusHead } from "./kit/FocusHead";
import { useStrandTimer } from "./kit/useStrandTimer";

const KIND_HINT: Record<string, string> = {
  oclusiva: "con «t», «p», «c», «b» o «d», la doble es una pausa más larga antes de soltar el sonido",
  nasal: "con «n» y «m», la doble se sostiene más",
  lateral: "con «l», la doble se sostiene más",
  vibrante: "con «r», la doble vibra más tiempo",
};

/**
 * «Entrena el oído»: oyes una palabra de un par simple/doble (nono/nonno) y eliges cuál fue; enseguida ves si acertaste y puedes oír
 * las dos. Solo se usan pares que la voz distingue de verdad (medido). Cada respuesta cuenta para el tema de las consonantes dobles.
 */
export function OidoScreen({ pack, store, seed: fixed }: { pack: ContentPack; store: Store; seed?: number }) {
  const [seed, setSeed] = useState(() => fixed ?? Date.now());   // una sola vez al abrir: con un valor por defecto se volvía a sortear en cada repintado (docs/loop/ronda-08-disenador.md, G1)
  const round = useMemo(() => buildRound(pack.minimalPairs ?? [], seed), [pack.minimalPairs, seed]);
  const [i, setI] = useState(0);
  useTopOn(i);
  const [picked, setPicked] = useState<"a" | "b" | null>(null);
  const [results, setResults] = useState<{ trial: Trial; ok: boolean }[]>([]);
  const play = useClipPlayer();
  const done = i >= round.length;
  useStrandTimer(store, "foco", round.length > 0 && !done);
  const trial = round[i];
  useEffect(() => { if (trial) void play(wordOf(trial), clipOf(trial)); }, [i, seed]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (round.length === 0) return <main><p>Todavía no hay pares para entrenar el oído en este paquete.</p><p><a className="button" href="#/practicar">Volver a Práctica extra</a></p></main>;
  if (done) {
    const ok = results.filter((r) => r.ok).length;
    const weak = weakKinds(results), missed = [...new Map(results.filter((r) => !r.ok).map((r) => [`${r.trial.pair.a}|${r.trial.pair.b}`, r.trial])).values()];
    return (
      <main className="center">
        <h1>Tanda terminada</h1>
        <p>Distinguiste {ok} de {results.length}.</p>
        {weak.length === 1 ? <p>Para la próxima: {KIND_HINT[weak[0]] ?? weak[0]}.</p> : weak.length > 1 && <><p>Para la próxima:</p><ul className="tips">{weak.map((k) => <li key={k}>{(KIND_HINT[k] ?? k).replace(/^./, (c) => c.toUpperCase())}.</li>)}</ul></>}
        {missed.length > 0 && <section aria-label="Para repasar"><h2>Los pares que confundiste</h2>{missed.map((t) => <p key={t.pair.a} className="chips"><button type="button" lang="it" onClick={() => void play(t.pair.a, clipOf(t, "a"))}><Icon name="voz" /> {t.pair.a}</button><button type="button" lang="it" onClick={() => void play(t.pair.b, clipOf(t, "b"))}><Icon name="voz" /> {t.pair.b}</button></p>)}</section>}
        <p><small>Las voces son sintéticas: solo se usan los pares en que la voz alarga de verdad la consonante doble (lo medimos). Con italiano real (en Práctica extra › Más italiano real) el oído se afina más.</small></p>
        <div className="actions-bottom" style={{ gap: 10 }}>
          <button type="button" className="primary" style={{ flex: 1 }} onClick={() => { setSeed((n) => n + 1); setI(0); setPicked(null); setResults([]); }}>Otra tanda</button>
          <a className="button" style={{ flex: 1 }} href="#/practicar">Volver a Práctica extra</a>
        </div>
      </main>
    );
  }
  const answer = (which: "a" | "b") => {
    if (picked) return;
    const ok = which === trial.play;
    setPicked(which);
    setResults((r) => [...r, { trial, ok }]);
    void trackAttemptCode(store, OIDO_CODE, ok, new Date()).catch(() => undefined);
  };
  const stateOf = (w: "a" | "b") => (!picked ? "idle" : w === trial.play ? "correct" : w === picked ? "wrong" : "idle");
  return (
    <main className="focus">
      <FocusHead progress={i / ROUND_SIZE} exitHref="#/practicar" />
      <p className="runner-meta">Entrena el oído · {i + 1} de {round.length}</p>
      <div className="item">
        <div className="ask">
          <p className="es">¿Cuál de las dos oíste?</p>
          <p><button type="button" onClick={() => void play(wordOf(trial), clipOf(trial))}><Icon name="voz" /> Oír otra vez</button></p>
        </div>
        <ul className="options">
          {(["a", "b"] as const).map((w) => (
            <li key={w}>
              <button type="button" lang="it" data-state={stateOf(w)} disabled={!!picked} onClick={() => answer(w)}>
                {trial.pair[w]} <small lang="es">{w === "a" ? trial.pair.gloss_a : trial.pair.gloss_b}</small>
              </button>
            </li>
          ))}
        </ul>
        {picked && (
          <div className="feedback" role="status" data-state={picked === trial.play ? "correct" : "wrong"}>
            <div>
              <p className="head">{picked === trial.play ? "¡Bien oído!" : `Era «${wordOf(trial)}»`}</p>
              <p>Escucha las dos, una tras otra:</p>
              <p className="speak">
                <button type="button" lang="it" onClick={() => void play(trial.pair.a, clipOf(trial, "a"))}><Icon name="voz" /> {trial.pair.a}</button>{" "}
                <button type="button" lang="it" onClick={() => void play(trial.pair.b, clipOf(trial, "b"))}><Icon name="voz" /> {trial.pair.b}</button>
              </p>
              {picked !== trial.play && <p className="why">La diferencia: {KIND_HINT[trial.pair.kind] ?? "la doble dura más"}.</p>}
              <button type="button" className="primary" onClick={() => { setPicked(null); setI(i + 1); }}>Continuar</button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
