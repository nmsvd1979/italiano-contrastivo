import { useEffect, useRef, useState } from "react";
import { useSay } from "../audio/AudioContext";
import { Icon } from "./kit/Icon";
import { stopSay } from "./speech";
import { loadReadAloud } from "../state/voice";

// «comunitaria» no es «nativo»: son voluntarios que no están verificados como hablantes nativos.
const LABEL: Record<"native" | "comunitaria" | "clip" | "system", string> = {
  native: "grabación de un hablante nativo",
  comunitaria: "voz de un voluntario de Common Voice (no verificada como nativa)",
  clip: "voz sintética",
  system: "voz del sistema",
};

/** `autoPlay`: suena solo al aparecer si «Leer en voz alta» está encendido (la respuesta al corregir). `autoPlayAlways`: suena siempre (el ejercicio de escucha es el audio). */
export function SpeakButton({ text, autoPlay = false, autoPlayAlways = false }: { text: string; autoPlay?: boolean; autoPlayAlways?: boolean }) {
  const { source, play } = useSay(text);
  const [noVoice, setNoVoice] = useState(false);
  const started = useRef(false);
  useEffect(() => () => { if (started.current) stopSay(); }, []); // al pasar al ítem siguiente el audio no sigue sonando
  const go = async (rate: number) => {
    started.current = true;
    const r = await play(rate);
    if (r === "superseded") return;
    setNoVoice(r === "no_voice");
    setHeard(r === "no_voice" ? null : r);
  };
  // En la hoja de corrección la respuesta suena sola (si el ajuste está encendido); los botones sirven para repetirla o oírla lenta.
  useEffect(() => { if (autoPlayAlways || (autoPlay && loadReadAloud())) { const t = setTimeout(() => void go(1), 250); return () => clearTimeout(t); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [heard, setHeard] = useState<"native" | "comunitaria" | "clip" | "system" | null>(null); // lo que sonó de verdad, no lo previsto
  return (
    <span className="speak">
      <button type="button" onClick={() => go(1)}><Icon name="voz" />Escuchar</button>
      <button type="button" aria-label="Escuchar más lento" onClick={() => go(0.7)}>Lento</button>
      <small> {LABEL[heard ?? source]}</small>
      {noVoice && <small role="status"> Tu iPhone no tiene voz italiana instalada.</small>}
    </span>
  );
}
