import { useEffect, useRef, useState } from "react";
import type { ContentPack } from "../content/load";
import { audioKey, moduleProgressId } from "../state/modules";
import { finishListening } from "../state/progress";
import type { Store } from "../state/store";
import { type ListenMode, linkMinutes } from "../state/weekplan";
import { FocusHead } from "./kit/FocusHead";
import { isVideo, VideoRun } from "./VideoRun";

/** Qué hacer en cada caso (plan de estudio §5) y los minutos que propone la semana. */
export const HOW: Record<ListenMode, { title: string; minutes: number; steps: string[] }> = {
  nuevo: { title: "Audio nuevo", minutes: 15, steps: ["Óyelo entero sin mirar el texto.", "Óyelo otra vez con pausas.", "Óyelo leyendo en italiano, si la página trae el texto.", "Óyelo una última vez sin texto y di en voz alta lo que reconociste: una palabra o una frase en italiano basta."] },
  segundo: { title: "Segundo audio", minutes: 12, steps: ["Óyelo dos veces sin mirar el texto.", "Óyelo leyendo en italiano, si la página trae el texto.", "Di en voz alta lo que reconociste: una palabra o una frase en italiano basta."] },
  video: { title: "Video", minutes: 12, steps: ["Míralo con subtítulos en italiano, si los tiene.", "Si una escena no se entiende, repítela.", "Usa subtítulos en español solo para esa escena."] },
  dictado: { title: "Reoír y dictado", minutes: 7, steps: ["Óyelo una vez sin texto.", "Elige dos frases, óyelas por partes y escríbelas.", "Compáralas con el texto y repite solo donde perdiste la palabra."] },
  repetir: { title: "Repetir encima del audio", minutes: 7, steps: ["Elige de 20 a 60 segundos que ya entiendas.", "Habla encima del audio, imitando el ritmo.", "Repítelo tres veces y corrige una sola cosa cada vez."] },
  reoir: { title: "Volver a oír", minutes: 7, steps: ["Óyelo sin texto.", "Fíjate en algo que antes se te escapó."] },
  facil: { title: "Audio fácil", minutes: 15, steps: ["Óyelo mientras caminas o cocinas.", "Si es corto, óyelo dos veces.", "No hace falta entender cada palabra."] },
  cuento: { title: "Cuento con audio", minutes: 12, steps: ["Elige un cuento de nivel 1 o 2 si estás en A1, y de 3 o 4 si estás en A2.", "Óyelo y síguelo con la vista.", "No busques más de tres palabras."] },
};
const QUESTIONS = ["¿Quiénes hablan?", "¿Dónde están?", "¿Qué pasa o qué quieren?"];
export const isListenMode = (x: string): x is ListenMode => x in HOW;

/** Un audio o video externo: enlace, pasos y minutos. La app no copia el audio ni sabe qué dice; por eso las preguntas son generales y no se corrigen. */
export function ListeningScreen({ pack, store, moduleId, linkId, mode, back }: { pack: ContentPack; store: Store; moduleId: string; linkId: string; mode: ListenMode; /** A dónde se vuelve (Hoy o el módulo). */ back: string }) {
  const links = pack.links?.modules[moduleId];
  const link = links && [...links.listen, ...links.video, ...links.again, ...links.help, ...(pack.links?.story ? [pack.links.story] : [])].find((l) => l.id === linkId);
  const module = (pack.course.modules ?? []).find((m) => m.id === moduleId);
  const how = HOW[mode];
  const planned = link ? linkMinutes(link, mode, how.minutes) : how.minutes;
  const [minutes, setMinutes] = useState(planned);
  const [online, setOnline] = useState(() => navigator.onLine !== false);
  const [heard, setHeard] = useState(false);
  const [failed, setFailed] = useState(false);
  const saving = useRef(false);   // dos toques seguidos no suman dos veces
  useEffect(() => {
    const on = () => setOnline(navigator.onLine !== false);
    window.addEventListener("online", on); window.addEventListener("offline", on);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", on); };
  }, []);
  useEffect(() => { void store.getUnit(moduleProgressId(moduleId)).then((p) => setHeard(!!p?.done[audioKey(linkId)])); }, [store, moduleId, linkId]);
  if (!link || !module) return <main><p>No encuentro ese audio.</p><p><a className="button" href="#/">Volver al camino</a></p></main>;
  if (isVideo(link)) return <VideoRun link={link} mode={mode} place={module.title} back={back} onDone={(m) => finishListening(store, moduleId, linkId, mode, m, new Date())} />;
  const finish = async () => {
    if (saving.current) return;
    saving.current = true;
    try { await finishListening(store, moduleId, linkId, mode, minutes, new Date()); window.location.hash = back; }
    catch { saving.current = false; setFailed(true); }
  };
  const options = [...new Set([5, planned, 10, 20])].sort((a, b) => a - b);
  return (
    <main className="focus">
      <FocusHead progress={0} exitHref={back} />
      <p className="runner-meta">{how.title} · {module.title}</p>
      <h1>{link.title}</h1>
      <p><small>{link.source}{heard ? " · ya lo oíste" : ""}</small></p>
      {!online && <p role="status" className="note">Sin internet no se puede abrir. Queda pendiente y no bloquea nada: <a href="#/">sigue con otra parte del plan</a>.</p>}
      <p><a className="button block" href={link.url} target="_blank" rel="noopener noreferrer">{link.min ? "Abrir el episodio" : `Abrir en ${link.source}`} ↗</a></p>
      <section aria-label="Qué hacer">
        <h2>Qué hacer</h2>
        <ol className="howto">{how.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      </section>
      {(mode === "nuevo" || mode === "segundo" || mode === "video") && (
        <section aria-label="Respóndete">
          <h2>Respóndete</h2>
          <ul>{QUESTIONS.map((q) => <li key={q}>{q}</li>)}</ul>
          <p><small>Contesta en voz alta, en italiano si puedes. Si tras dos escuchas no captas nada, elige un audio más fácil. La app no lo corrige.</small></p>
        </section>
      )}
      <p id="mins-label"><small>¿Cuántos minutos le dedicaste?</small></p>
      <div role="group" aria-labelledby="mins-label" className="minutes">{options.map((m) => <button key={m} type="button" className={minutes === m ? "level primary" : "level"} aria-pressed={minutes === m} onClick={() => setMinutes(m)}>{m} min</button>)}</div>
      <p><small>El audio es de {link.source}: la app solo lo enlaza y nadie lo revisó por ti.</small></p>
      {failed && <p role="alert" className="alert">No se pudo guardar. Inténtalo de nuevo.</p>}
      <div className="actions-bottom"><button type="button" className="primary block" onClick={() => void finish()}>Hecho · registrar {minutes} min</button></div>
    </main>
  );
}
