import { useEffect, useState } from "react";

/** mm:ss (o h:mm:ss si pasa de una hora). */
export const clock = (secs: number): string => {
  const s = Math.max(0, Math.floor(secs)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  return `${h > 0 ? `${h}:` : ""}${mm}:${String(r).padStart(2, "0")}`;
};

/**
 * Cronómetro del examen: el de verdad tiene tiempo, y practicar sin él deja la sorpresa para el día. Solo informa (no corta el examen):
 * muestra lo que llevas frente al tiempo sugerido y avisa en rojo al pasarlo (revisión 2026-12-21, «simulacro con tiempos»).
 */
export function ExamClock({ startedAt, suggestedSecs, resumed = false }: { startedAt: number; suggestedSecs: number; /** Retomado: lo de antes no se midió, así que no se compara con el tiempo del examen. */ resumed?: boolean }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const elapsed = (now - startedAt) / 1000;
  if (resumed) return <p className="runner-meta" role="timer" aria-label="Tiempo del examen">Desde que lo retomaste: {clock(elapsed)}</p>;
  return (
    <p className="runner-meta" role="timer" aria-label="Tiempo del examen" data-over={elapsed > suggestedSecs ? "true" : undefined}>
      Tiempo: {clock(elapsed)} de unos {Math.round(suggestedSecs / 60)} min{elapsed > suggestedSecs ? " · te pasaste del tiempo sugerido" : ""}
    </p>
  );
}

/**
 * Cronómetro de la tarea oral: en el examen real se habla un tiempo fijo, y quedarse corto es lo habitual. Aquí llegar a la meta es lo bueno
 * (al revés que en ExamClock): muestra lo que llevas hablando frente a los minutos de la tarea y avisa al alcanzarlos. Solo informa.
 */
export function SpeakClock({ startedAt, targetMinutes }: { startedAt: number; targetMinutes: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const elapsed = (now - startedAt) / 1000, reached = elapsed >= targetMinutes * 60;
  return (
    <p className="runner-meta" role="timer" aria-label="Tiempo hablando" data-reached={reached ? "true" : undefined}>
      Hablando: {clock(elapsed)} de unos {targetMinutes} min{reached ? " · ya llegaste al tiempo del examen" : ""}
    </p>
  );
}
