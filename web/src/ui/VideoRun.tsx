import { useEffect, useRef, useState } from "react";
import type { ListeningLink, VideoInfo } from "../content/load";
import type { ListenMode } from "../state/weekplan";
import { FocusHead } from "./kit/FocusHead";
import { type VideoHandle, YouTube } from "./kit/YouTube";
import { HearRow } from "./HearRow";
import { HOW } from "./ListeningScreen";

export const isVideo = (l: ListeningLink): l is ListeningLink & VideoInfo => !!l.yt && l.end !== undefined;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
/** Con qué modos se pregunta: los que ven algo nuevo. Los demás vuelven sobre un video ya entendido. */
const asks = (mode: ListenMode) => mode === "nuevo" || mode === "segundo" || mode === "video";
const SUBS = { italiano: "Tiene subtítulos en italiano.", automaticos: "Sus subtítulos son automáticos y pueden tener errores.", no: "No tiene subtítulos." };

/** Un video en tres pasos: las palabras que hacen falta, verlo, y responder. Se cuenta el tiempo de verdad, no el previsto. */
export function VideoRun({ link, mode, place, back, onDone }: { link: ListeningLink & VideoInfo; mode: ListenMode; /** Módulo o etapa. */ place: string; back: string; onDone: (minutes: number) => Promise<void> }) {
  const ask = asks(mode), questions = ask ? link.questions : [];
  const [phase, setPhase] = useState<"antes" | "ver" | "preguntas" | "fin">(link.words.length ? "antes" : "ver");
  const [n, setN] = useState(0), [picked, setPicked] = useState<number | null>(null), [right, setRight] = useState(0);
  const [failed, setFailed] = useState(false), [error, setError] = useState(false);
  const [online, setOnline] = useState(() => navigator.onLine !== false);
  const handle = useRef<VideoHandle | null>(null), playing = useRef(false), touched = useRef(Date.now()), seconds = useRef(0), saving = useRef(false);
  useEffect(() => {
    const on = () => setOnline(navigator.onLine !== false), mark = () => { touched.current = Date.now(); };
    window.addEventListener("online", on); window.addEventListener("offline", on); window.addEventListener("pointerdown", mark, true);
    const t = setInterval(() => { if (document.visibilityState === "visible" && (playing.current || Date.now() - touched.current < 60_000)) seconds.current++; }, 1000);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", on); window.removeEventListener("pointerdown", mark, true); clearInterval(t); };
  }, []);
  const save = async () => {
    if (saving.current) return;
    saving.current = true;
    try { await onDone(Math.max(1, Math.round(seconds.current / 60))); window.location.hash = back; }
    catch { saving.current = false; setError(true); }
  };
  const q = questions[n], total = questions.length + 2, step = phase === "antes" ? 0 : phase === "ver" ? 1 : phase === "preguntas" ? 1 + n + (picked === null ? 0 : 1) : total;
  if (!online) return (
    <main className="focus">
      <FocusHead progress={0} exitHref={back} />
      <h1>Sin internet no se puede ver el video</h1>
      <p>Queda pendiente y no bloquea nada. Si vuelve la conexión, sigues donde ibas.</p>
      <p><a className="button block" href="#/practicar">Practicar algo sin internet</a></p>
      <p><a href={back}>Volver al plan</a></p>
    </main>
  );
  if (phase === "antes") return (
    <main className="focus">
      <FocusHead progress={0} exitHref={back} segments={{ total, done: 0 }} label="Avance del video" count={clock(link.end - link.start)} />
      <p className="runner-meta">{place}</p>
      <h1>{link.title}</h1>
      <p>{link.about_es}</p>
      <h2>Antes de verlo, {link.words.length === 1 ? "una expresión" : `${link.words.length} expresiones`}</h2>
      <ul className="slist">{link.words.map((w) => <li key={w.it}><HearRow it={w.it} es={w.es} /></li>)}</ul>
      <p><small>No tienes que entender todo. {link.look_es}</small></p>
      <div className="actions-bottom"><button type="button" className="primary block" onClick={() => setPhase("ver")}>Ver el video, {clock(link.end - link.start)}</button></div>
    </main>
  );
  return (
    <main className="focus">
      <FocusHead progress={step / total} exitHref={back} segments={{ total, done: step }} label="Avance del video" />
      {failed
        ? <div className="said" data-ok="false" role="status"><b>El video no se pudo abrir aquí</b><p>Míralo en YouTube, desde el {clock(link.start)} hasta el {clock(link.end)}, y vuelve{questions.length ? " a responder" : ""}.</p><p><a className="button block" href={`https://www.youtube.com/watch?v=${link.yt}&t=${link.start}s`} target="_blank" rel="noopener noreferrer">Abrirlo en YouTube ↗</a></p></div>
        : <YouTube id={link.yt} title={link.title} start={link.start} end={link.end} subs={link.subs} handle={handle} onPlaying={(on) => { playing.current = on; }} onFail={() => setFailed(true)} onEnd={() => undefined} />}
      {phase === "ver" && (
        <>
          <h1>{link.title}</h1>
          {ask ? <p>{link.words.length ? "" : `${link.about_es} `}{link.look_es} Míralo dos veces si hace falta.</p> : <ol className="howto">{HOW[mode].steps.map((s) => <li key={s}>{s}</li>)}</ol>}
          <p><small>Video de {link.source}, en YouTube, que puede mostrar un anuncio. {SUBS[link.subs]}{ask && !questions.length ? " Nadie lo analizó antes de enlazarlo: si no entiendes nada tras dos vistas, déjalo." : ""}</small></p>
          <div className="actions-bottom"><button type="button" className="primary block" onClick={() => (questions.length ? setPhase("preguntas") : void save())}>{questions.length ? `Ya lo vi: ${questions.length} preguntas` : "Hecho"}</button></div>
        </>
      )}
      {phase === "preguntas" && q && (
        <>
          <h2 className="ask">{q.prompt_es}</h2>
          <ul className="options">{q.options.map((o, i) => <li key={o}><button type="button" disabled={picked !== null} data-state={picked === null ? undefined : i === q.answer ? "correct" : i === picked ? "wrong" : undefined} onClick={() => { setPicked(i); if (i === q.answer) setRight(right + 1); }}>{o}</button></li>)}</ul>
          {picked !== null && (
            <div className="said" role="status" data-ok={picked === q.answer}>
              <b>{picked === q.answer ? "Sí. Se oye:" : `Era «${q.options[q.answer]}». Se oye:`}</b>
              <p lang="it" className="line">{q.it}</p>
              <p>{failed ? `Está en el ${clock(q.at)}.` : <button type="button" className="link" onClick={() => handle.current?.playFrom(Math.max(0, q.at - 2))}>Oírlo en el video, {clock(q.at)}</button>}</p>
            </div>
          )}
          {picked !== null && <div className="actions-bottom"><button type="button" className="primary block" onClick={() => { setPicked(null); if (n + 1 < questions.length) setN(n + 1); else setPhase("fin"); }}>Seguir</button></div>}
        </>
      )}
      {phase === "fin" && (
        <>
          <h1>{right} de {questions.length} respuestas correctas</h1>
          <p>{right === questions.length ? "Entendiste lo principal." : "Es normal que se escapen cosas. Vuelve a verlo: la segunda vez se entiende más."} Ahora di en voz alta una palabra o frase que hayas reconocido.</p>
          <p><small>Las preguntas las escribió una IA a partir de lo que se dice en el video; no las revisó un hablante nativo.</small></p>
          {error && <p role="alert" className="alert">No se pudo guardar. Inténtalo de nuevo.</p>}
          <div className="actions-bottom"><button type="button" className="primary block" onClick={() => void save()}>Terminar</button></div>
        </>
      )}
    </main>
  );
}
