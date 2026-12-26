import { Icon } from "./kit/Icon";
import { useMemo, useState } from "react";
import { usePlayer } from "../audio/AudioContext";
import type { Speaking } from "../content/load";
import { agendaRound, fill } from "../state/agenda";
import type { Store } from "../state/store";
import { useStrandTimer } from "./kit/useStrandTimer";
import { useRecorder } from "./recorder";

/** «¿Qué día nos vemos?»: escuchas qué días puede la otra persona, miras tu agenda y propones en voz alta el día que sirve a los dos. */
export function AgendaRun({ store, agenda, onExit, seed: fixed }: { store: Store; agenda: NonNullable<Speaking["agenda"]>; onExit: () => void; seed?: number }) {
  const [seed] = useState(() => fixed ?? Date.now());   // una sola vez al abrir: con un valor por defecto se volvía a sortear en cada repintado (docs/loop/ronda-08-disenador.md, G1)
  const [n, setN] = useState(0);
  useStrandTimer(store, "salida");
  const round = useMemo(() => agendaRound(seed + n * 7919, agenda.days.length), [seed, n, agenda.days.length]);
  const player = usePlayer();
  const rec = useRecorder();
  const [picked, setPicked] = useState<number | null>(null);
  const day = (i: number) => agenda.days[i];
  const partnerLines = agenda.days.map((d, i) => fill(round.partnerFree.includes(i) ? agenda.can : agenda.cannot, d.it));
  const listen = async () => { for (const l of partnerLines) { const r = await player(l); if (r === "no_voice" || r === "superseded") break; } };
  const next = () => { setPicked(null); rec.reset(); setN(n + 1); try { window.scrollTo(0, 0); } catch { /* sin ventana */ } };
  return (
    <main>
      <h1>¿Qué día nos vemos?</h1>
      <p>Tu amiga quiere verte esta semana. Escucha qué días puede (sin leer), mira tu agenda y <strong>propón en voz alta, en italiano,</strong> el único día en que pueden verse: «Ci vediamo…?».</p>
      <p><button type="button" className="primary" onClick={() => void listen()}><Icon name="voz" /> Escuchar a tu amiga</button></p>
      <details key={n}><summary>Ver lo que dice (si no lo entendiste)</summary><ul>{partnerLines.map((l) => <li key={l} lang="it">{l}</li>)}</ul></details>
      <h2>Tu agenda</h2>
      <ul className="agenda">{agenda.days.map((d, i) => <li key={d.it} data-free={round.mineFree.includes(i) ? "true" : undefined}><span lang="it">{d.it}</span><span>{round.mineFree.includes(i) ? "libre" : "ocupado"}</span></li>)}</ul>
      <p>
        {rec.phase === "idle" && <button type="button" onClick={() => void rec.start()}><Icon name="mic" /> Grabar mi propuesta</button>}
        {rec.phase === "recording" && <button type="button" onClick={rec.stop}>⏹ Terminar</button>}
        {rec.phase === "done" && (rec.url ? <audio controls src={rec.url} aria-label="Tu propuesta" /> : <small>{rec.problem}</small>)}
      </p>
      {rec.phase === "done" && picked === null && (
        <section aria-label="¿Qué día propusiste?">
          <p>¿Qué día propusiste?</p>
          <ul className="options">{agenda.days.map((d, i) => <li key={d.it}><button type="button" lang="it" onClick={() => { setPicked(i); void player(fill(agenda.agree, day(round.meet).it)); }}>{d.it}</button></li>)}</ul>
        </section>
      )}
      {picked !== null && (
        <div className="feedback" role="status" data-state={picked === round.meet ? "correct" : "wrong"}>
          <div>
            <p className="head">{picked === round.meet ? "¡Bien! Es el único día en que pueden verse." : `No era ese: el único día en que podían verse era ${day(round.meet).es} (${day(round.meet).it}).`}</p>
            <p lang="it">«{fill(agenda.propose, day(round.meet).it)}» — «{fill(agenda.agree, day(round.meet).it)}»</p>
            <p><button type="button" onClick={onExit}>‹ Volver</button></p>
            <button type="button" className="primary" onClick={next}>Otra semana</button>
          </div>
        </div>
      )}
      {picked === null && <p><button type="button" onClick={onExit}>‹ Volver</button></p>}
      <p><small>{agenda.note}</small></p>
    </main>
  );
}
