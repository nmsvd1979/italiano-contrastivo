import { useTopOn } from "./kit/useScrollTop";
import { useEffect, useState } from "react";
import { usePlayer } from "../audio/AudioContext";
import type { IntonationClip } from "../content/load";
import { INTONATION_LABEL, INTONATION_WHY, type IntonationType } from "../state/intonation";
import { FocusHead } from "./kit/FocusHead";
import { Icon } from "./kit/Icon";

const TYPES: IntonationType[] = ["pregunta", "afirmacion", "orden"];

/**
 * «¿Pregunta, afirmación u orden?»: suena una frase grabada por una persona, sin texto, y eliges qué es por el tono. Al responder ves la
 * frase con su puntuación y por qué. Las frases vienen medidas (scripts/entonacion.py): la pregunta sube al final y las demás no.
 */
export function IntonationRun({ round, exitHref, onFinish }: { round: IntonationClip[]; exitHref: string; onFinish: (ok: number) => void }) {
  const [i, setI] = useState(0);
  useTopOn(i);
  const [picked, setPicked] = useState<IntonationType | null>(null);
  const [ok, setOk] = useState(0);
  const play = usePlayer();
  const clip = round[i];
  useEffect(() => { if (clip) void play(clip.it); }, [i]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!clip) return null;
  const answer = (t: IntonationType) => {
    if (picked) return;
    setPicked(t);
    if (t === clip.type) setOk((n) => n + 1);
  };
  const next = () => {
    if (i + 1 >= round.length) { onFinish(ok); return; }
    setPicked(null);
    setI(i + 1);
  };
  const right = picked === clip.type;
  return (
    <main className="focus">
      <FocusHead progress={i / round.length} exitHref={exitHref} />
      <p className="runner-meta">¿Pregunta, afirmación u orden? · {i + 1} de {round.length}</p>
      <div className="item">
        <div className="ask">
          <p className="eyebrow">Escucha el tono, sobre todo al final</p>
          <p className="es">¿Qué es lo que oíste?</p>
          <p><button type="button" onClick={() => void play(clip.it)}><Icon name="voz" /> Oír otra vez</button></p>
        </div>
        <ul className="options">
          {TYPES.map((t) => (
            <li key={t}>
              <button type="button" data-state={!picked ? "idle" : t === clip.type ? "correct" : t === picked ? "wrong" : "idle"} disabled={!!picked} onClick={() => answer(t)}>
                {INTONATION_LABEL[t]}
              </button>
            </li>
          ))}
        </ul>
        {picked && (
          <div className="feedback" role="status" data-state={right ? "correct" : "wrong"}>
            <div>
              <p className="head">{right ? "¡Bien oído!" : `Era ${INTONATION_LABEL[clip.type].toLowerCase()}`}</p>
              <p lang="it"><strong>{clip.it}</strong></p>
              {clip.es && <p><small>{clip.es}</small></p>}
              <p className="why">{INTONATION_WHY[clip.type]}</p>
              <p><button type="button" onClick={() => void play(clip.it)}><Icon name="voz" /> Oírla otra vez</button></p>
              <button type="button" className="primary" onClick={next}>Continuar</button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
