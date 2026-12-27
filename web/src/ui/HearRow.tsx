import { useState } from "react";
import { useSay } from "../audio/AudioContext";
import { Icon } from "./kit/Icon";

/** Una palabra o frase que se toca para oírla: dibujo, italiano, español y, si ayuda, cómo suena. Toda la fila es el botón. */
export function HearRow({ it, es, emoji, as, onHeard }: { it: string; es: string; emoji?: string; as?: string; onHeard?: () => void }) {
  const { play } = useSay(it);
  const [heard, setHeard] = useState(false), [mute, setMute] = useState(false);
  const go = async () => { const r = await play(); if (r === "superseded") return; setMute(r === "no_voice"); setHeard(true); onHeard?.(); };
  return (
    <>
      <button type="button" className="srow" data-heard={heard} aria-label={`Oír «${it}»: ${es}${as ? `. Suena parecido a ${as}` : ""}`} onClick={() => void go()}>
        <span className="emo" aria-hidden="true">{emoji}</span>
        <span><span lang="it" className="it">{it}</span><small>{es}</small></span>
        <span className="as">{as !== it ? as : ""}</span>
        <span className="hear"><Icon name="voz" /></span>
      </button>
      {mute && <small role="status">Tu iPhone no tiene voz italiana instalada.</small>}
    </>
  );
}
