import { useEffect, useRef, useState } from "react";

export const canRecord = () => typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";

/** Grabación local: el audio no se guarda y solo sale del teléfono si encendiste la transcripción en Ajustes y tocas «Ver lo que dije» (juegos de rol). */
export function useRecorder() {
  const [phase, setPhase] = useState<"idle" | "recording" | "done">("idle");
  const [url, setUrl] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);   // duración real de lo grabado: lo que cuenta como habla (plan de mejoras, 3.2)
  const [blob, setBlob] = useState<Blob | null>(null);
  const began = useRef(0);
  const rec = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  useEffect(() => () => { stream.current?.getTracks().forEach((t) => t.stop()); }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const start = async () => {
    setProblem(null);
    if (!canRecord()) { setProblem("Este navegador no puede grabar: dilo en voz alta igualmente."); setPhase("done"); return; }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const r = new MediaRecorder(stream.current);
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        stream.current?.getTracks().forEach((t) => t.stop());
        const b = new Blob(chunks, { type: r.mimeType || "audio/mp4" });
        setBlob(b);
        setSeconds(Math.round((Date.now() - began.current) / 1000));
        setUrl(URL.createObjectURL(b));
        setPhase("done");
      };
      rec.current = r;
      began.current = Date.now();
      r.start();
      setPhase("recording");
    } catch {
      setProblem("No pude usar el micrófono (¿permiso denegado?): dilo en voz alta igualmente.");
      setPhase("done");
    }
  };
  const stop = () => rec.current?.stop();
  const reset = () => { setUrl(null); setProblem(null); setSeconds(0); setBlob(null); setPhase("idle"); };
  return { phase, url, problem, seconds, blob, start, stop, reset };
}
