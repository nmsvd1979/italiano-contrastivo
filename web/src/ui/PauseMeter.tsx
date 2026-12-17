import { useEffect, useState } from "react";
import { measureRecording, type PauseReport } from "../state/pauses";

/** Después de grabar: cuánto hablaste y cuántas pausas largas hiciste. Se mide en el teléfono; el audio no sale. Sin nota de pronunciación. */
export function PauseMeter({ blob }: { blob: Blob }) {
  const [r, setR] = useState<PauseReport | null | undefined>(undefined);
  useEffect(() => { let live = true; void measureRecording(blob).then((x) => { if (live) setR(x); }); return () => { live = false; }; }, [blob]);
  if (!r) return null;   // midiendo, o el navegador no pudo leer el audio
  return (
    <p role="status" className="pause-meter">
      Hablaste <strong>{r.speechSeconds} s</strong> de {r.totalSeconds} s, con <strong>{r.longPauses}</strong> {r.longPauses === 1 ? "pausa larga" : "pausas largas"} (1 s o más).{" "}
      <small>En la ronda siguiente intenta hablar más y pararte menos. Es una medida del sonido: no sabe si lo dicho está bien.</small>
    </p>
  );
}
