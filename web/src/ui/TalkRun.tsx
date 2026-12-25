import { Icon } from "./kit/Icon";
import { useEffect, useRef, useState } from "react";
import { SaveRecording } from "./SaveRecording";
import { PauseMeter } from "./PauseMeter";
import { addDaySeconds } from "../state/strands";
import type { Store } from "../state/store";
import { FocusHead } from "./kit/FocusHead";
import { useRecorder } from "./recorder";

const mmss = (s: number) => { const t = Math.max(0, Math.ceil(s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };   // redondeado antes de partirlo: a 59,8 s decía 0:00
const label = (s: number) => (s >= 60 && s % 60 === 0 ? `${s / 60} min` : s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`);

/**
 * 4/3/2 (Nation): cuentas lo MISMO tres veces, cada vez en menos tiempo. Con el mismo contenido y menos plazo hablas con menos pausas, que es lo que
 * entrena la fluidez. La app no oye ni corrige: cuenta el tiempo, te graba si tu teléfono lo permite (el audio no sale de él ni se guarda) y te deja
 * escucharte. El tiempo hablado se suma a «Fluidez». Se completa al terminar las tres rondas.
 */
export function TalkRun({ topics, rounds, store, exitHref, onComplete }: { topics: string[]; rounds: number[]; store: Store; exitHref: string; onComplete: () => void }) {
  const rec = useRecorder();
  const [round, setRound] = useState(-1);                 // -1 = explicación; 0..n-1 = ronda; n = terminado
  const [phase, setPhase] = useState<"ready" | "talking" | "after">("ready");
  const [left, setLeft] = useState(0);
  const started = useRef(0);
  const logged = useRef(0);
  const finished = useRef(false);

  const finishRound = (elapsed: number) => {
    if (finished.current) return;
    finished.current = true;
    rec.stop();
    logged.current += elapsed;
    void addDaySeconds(store, "fluidez", Math.round(elapsed));
    setPhase("after");
  };
  useEffect(() => {
    if (phase !== "talking") return;
    const t = setInterval(() => {
      const elapsed = (Date.now() - started.current) / 1000;
      const remaining = rounds[round] - elapsed;
      setLeft(Math.max(0, remaining));
      if (remaining <= 0) finishRound(rounds[round]);
    }, 250);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, round]);

  const begin = () => {
    finished.current = false;
    rec.reset();
    started.current = Date.now();
    setLeft(rounds[round]);
    setPhase("talking");
    void rec.start();
  };

  if (round < 0) {
    return (
      <main className="focus">
        <FocusHead progress={0} exitHref={exitHref} />
        <h1>Cuéntalo tres veces</h1>
        <p>Vas a hablar sobre lo mismo en tres rondas, cada vez con menos tiempo: <strong>{rounds.map(label).join(" → ")}</strong>. Con el mismo contenido y menos plazo hay que decirlo con menos pausas: eso es fluidez.</p>
        <p>De qué hablar (sin leer, en italiano, con lo que viste en el módulo):</p>
        <ul>{topics.map((t) => <li key={t}>{t}</li>)}</ul>
        <p><small>Si te falta una palabra, di otra cosa y sigue: no te detengas. La app no corrige lo que dices: te graba para que te escuches (el audio no sale de tu teléfono ni se guarda) y cuenta el tiempo.</small></p>
        <div className="actions-bottom"><button type="button" className="primary block" onClick={() => setRound(0)}>Empezar</button></div>
      </main>
    );
  }
  if (round >= rounds.length) {
    return (
      <main className="center">
        <h1>Tres rondas hechas</h1>
        <p>Contaste lo mismo tres veces, con un tope de {rounds.map(label).join(", ")}. Si la última te salió con menos pausas que la primera, la fluidez está subiendo. Dentro de unos días repítelo con el tema de otro módulo.</p>
        <div className="actions-bottom"><button type="button" className="primary block" onClick={onComplete}>Seguir</button></div>
      </main>
    );
  }
  const total = rounds[round];
  return (
    <main className="focus">
      <FocusHead progress={(round + (phase === "after" ? 1 : 0)) / rounds.length} exitHref={exitHref} />
      <p className="runner-meta">Ronda {round + 1} de {rounds.length} · {label(total)}</p>
      <ul>{topics.map((t) => <li key={t}>{t}</li>)}</ul>
      {phase === "ready" && (
        <>
          <p>{round === 0 ? "Cuenta todo lo que puedas." : `Lo mismo otra vez, ahora en ${label(total)}.`} Cuando estés listo, pulsa el botón y habla.</p>
          <div className="actions-bottom"><button type="button" className="primary block" onClick={begin}><Icon name="mic" /> Empezar a hablar</button></div>
        </>
      )}
      {phase === "talking" && (
        <>
          <p className="talk-timer" role="timer" aria-label="Tiempo que queda">{mmss(left)}</p>
          <progress max={total} value={total - left} aria-label="Avance de la ronda" />
          {rec.problem && <p role="status"><small>{rec.problem}</small></p>}
          {/* No se cierra antes de la mitad del tiempo: antes «Terminé» cerraba la ronda sin hablar (diagnóstico 2026-12-17, G-2). */}
          {total - left < total / 2 && <p><small>Sigue hablando: podrás terminar en {mmss(Math.ceil(left - total / 2))}.</small></p>}
          <div className="actions-bottom"><button type="button" className="block" disabled={total - left < total / 2} onClick={() => finishRound((Date.now() - started.current) / 1000)}>Terminé</button></div>
        </>
      )}
      {phase === "after" && (
        <>
          <p role="status">Ronda {round + 1} lista.</p>
          {rec.blob && <PauseMeter blob={rec.blob} />}
          {rec.url ? <p><audio controls src={rec.url} aria-label="Tu grabación" /></p> : rec.problem ? <p><small>{rec.problem}</small></p> : null}
          {rec.url && <SaveRecording url={rec.url} mime={rec.blob?.type} label={`4-3-2 ronda ${round + 1}`} />}
          <div className="actions-bottom">
            <button type="button" className="primary block" onClick={() => { rec.reset(); setPhase("ready"); setRound(round + 1); }}>
              {round + 1 < rounds.length ? `Siguiente ronda (${label(rounds[round + 1])})` : "Terminar"}
            </button>
          </div>
        </>
      )}
    </main>
  );
}
