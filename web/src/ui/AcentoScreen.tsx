import { useTopOn } from "./kit/useScrollTop";
import { Icon } from "./kit/Icon";
import { useEffect, useMemo, useState } from "react";
import { useClipPlayer } from "../audio/AudioContext";
import type { ContentPack, StressWord } from "../content/load";
import { ACENTO_CODE, ACENTO_SIZE, buildStressRound, type StressTrial } from "../state/acento";
import { trackAttemptCode } from "../state/attempts";
import type { Store } from "../state/store";
import { FocusHead } from "./kit/FocusHead";
import { PreLesson, type Topic } from "./PreLesson";
import { useStrandTimer } from "./kit/useStrandTimer";

/** La sílaba tónica en MAYÚSCULAS y negrita: las dos opciones se distinguen a primera vista (antes solo cambiaba un subrayado y no se sabía
 * qué sílaba se miraba hasta fallar; diagnóstico 2026-12-17, A-9). Se sigue eligiendo por el oído: la palabra no se ve escrita aparte. */
function Stressed({ parts }: { parts: [string, string, string] }) {
  return <span lang="it" aria-label={parts.join("")}>{parts[0]}<strong>{parts[1].toUpperCase()}</strong>{parts[2]}</span>;
}


/** Lo que hay que saber antes de la primera tanda (revisión 2026-12-21: la práctica empezaba sin ninguna explicación). */
export const ACENTO_INTRO: Topic[] = [{
  code: "ACENTO_INTRO",
  title: "Vocales y acento",
  goal: "Las vocales italianas suenan como las españolas: a, e, i, o, u, siempre claras. Lo que a veces cambia es la sílaba que se pronuncia más fuerte.",
  rule: "La e y la o pueden sonar un poco más abiertas o cerradas según la palabra, pero si las dices como en español te entienden. El acento suele caer en la penúltima sílaba (aMIco, parLAre), y la tilde solo se escribe cuando cae en la última: città, perché, caffè. La trampa más común son las palabras en -ìa que vienen del griego: terapìa, magìa, democrazìa llevan el golpe de voz en la «i», aunque en español no.",
}];
const ACENTO_HOWTO = [
  "Oyes una palabra (voz sintética) y eliges en qué sílaba cayó el golpe de voz.",
  "La sílaba fuerte se ve en MAYÚSCULAS en cada opción.",
  "Al responder ves la comparación con el español.",
];

/**
 * «Entrena el acento»: oyes una palabra que en italiano lleva el acento en otra sílaba que en español y eliges dónde cayó.
 * Enseguida ves si acertaste y la comparación con el español. Cada respuesta cuenta para el tema del acento de palabra.
 */
export function AcentoScreen({ pack, store, seed: fixed }: { pack: ContentPack; store: Store; seed?: number }) {
  const [seed, setSeed] = useState(() => fixed ?? Date.now());   // una sola vez al abrir: con un valor por defecto se volvía a sortear en cada repintado (docs/loop/ronda-08-disenador.md, G1)
  const round = useMemo(() => buildStressRound(pack.stressWords ?? [], seed), [pack.stressWords, seed]);
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  useTopOn(`${started}:${i}`);
  const [picked, setPicked] = useState<"right" | "wrong" | null>(null);
  const [results, setResults] = useState<{ trial: StressTrial; ok: boolean }[]>([]);
  const play = useClipPlayer();
  const done = i >= round.length;
  useStrandTimer(store, "foco", started && round.length > 0 && !done);
  const trial = round[i];
  const say = (w: StressWord) => void play(w.it, w.audio);
  useEffect(() => { if (started && trial) say(trial.word); }, [i, started, seed]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!started && round.length > 0) return <PreLesson heading="Antes de empezar" topics={ACENTO_INTRO} howto={ACENTO_HOWTO} onStart={() => setStarted(true)} exitHref="#/practicar" />;
  if (round.length === 0) return <main><p>Todavía no hay palabras para entrenar el acento en este paquete.</p><p><a className="button" href="#/practicar">Volver a Práctica extra</a></p></main>;
  if (done) {
    const ok = results.filter((r) => r.ok).length;
    const missed = [...new Map(results.filter((r) => !r.ok).map((r) => [r.trial.word.it, r.trial.word])).values()];
    return (
      <main className="center">
        <h1>Tanda terminada</h1>
        <p>Acertaste {ok} de {results.length}.</p>
        {missed.length > 0 && <section aria-label="Para repasar"><h2>Para repasar</h2><p>Óyelas y dilas en voz alta, con el golpe de voz en la sílaba en mayúsculas.</p><p className="chips">{missed.map((w) => <button key={w.it} type="button" onClick={() => say(w)}><Icon name="voz" /> <Stressed parts={w.right} /></button>)}</p></section>}
        <p><small>La regla que más sirve: las palabras italianas en <span lang="it">-ìa</span> que vienen del griego (<span lang="it">terapìa, magìa, democrazìa</span>) acentúan la «i», aunque en español no. No todas: <span lang="it">commedia</span> y <span lang="it">tragedia</span> van como en español. La voz es sintética.</small></p>
        <div className="actions-bottom" style={{ gap: 10 }}>
          <button type="button" className="primary" style={{ flex: 1 }} onClick={() => { setSeed((n) => n + 1); setI(0); setPicked(null); setResults([]); }}>Otra tanda</button>
          <a className="button" style={{ flex: 1 }} href="#/practicar">Volver a Práctica extra</a>
        </div>
      </main>
    );
  }
  const answer = (which: "right" | "wrong") => {
    if (picked) return;
    const ok = which === "right";
    setPicked(which);
    setResults((r) => [...r, { trial, ok }]);
    void trackAttemptCode(store, ACENTO_CODE, ok, new Date()).catch(() => undefined);
  };
  const order: ("right" | "wrong")[] = trial.rightFirst ? ["right", "wrong"] : ["wrong", "right"];
  const stateOf = (w: "right" | "wrong") => (!picked ? "idle" : w === "right" ? "correct" : w === picked ? "wrong" : "idle");
  const w = trial.word;
  return (
    <main className="focus">
      <FocusHead progress={i / ACENTO_SIZE} exitHref="#/practicar" />
      <p className="runner-meta">Entrena el acento · {i + 1} de {round.length}</p>
      <div className="item">
        <div className="ask">
          <p className="es">Escucha: ¿qué sílaba suena más fuerte?</p>
          <p><small>Cada opción marca en mayúsculas la sílaba que llevaría el acento.</small></p>
          <p><button type="button" onClick={() => say(w)}><Icon name="voz" /> Oír otra vez</button></p>
        </div>
        <ul className="options">
          {order.map((k) => (
            <li key={k}>
              <button type="button" data-state={stateOf(k)} disabled={!!picked} onClick={() => answer(k)}>
                <Stressed parts={k === "right" ? w.right : w.wrong} />
              </button>
            </li>
          ))}
        </ul>
        {picked && (
          <div className="feedback" role="status" data-state={picked === "right" ? "correct" : "wrong"}>
            <div>
              <p className="head">{picked === "right" ? "¡Bien oído!" : "El acento va en otra sílaba"}</p>
              <p>En italiano: <Stressed parts={w.right} />. {w.same ? <>En español ({w.es}) va en la misma sílaba: no todas cambian.</> : <>En español ({w.es}) el acento va en «{w.wrong[1]}».</>}</p>
              {w.note_es && <p className="why">Ojo con el significado: {w.note_es}.</p>}
              <p className="speak"><button type="button" lang="it" onClick={() => say(w)}><Icon name="voz" /> {w.it}</button></p>
              <button type="button" className="primary" onClick={() => { setPicked(null); setI(i + 1); }}>Continuar</button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
