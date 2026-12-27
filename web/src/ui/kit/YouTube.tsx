import { useEffect, useRef, useState } from "react";

/** Lo que se usa del reproductor de YouTube (https://developers.google.com/youtube/iframe_api_reference). */
type Player = { playVideo(): void; pauseVideo(): void; seekTo(s: number, ahead: boolean): void; getCurrentTime(): number; setPlaybackRate(r: number): void; loadModule?(m: string): void; unloadModule?(m: string): void; setOption?(m: string, k: string, v: unknown): void; destroy(): void };
type Api = { Player: new (el: HTMLElement, o: unknown) => Player };
type Win = Window & { YT?: Api; onYouTubeIframeAPIReady?: () => void };

let api: Promise<Api> | null = null;
function loadApi(): Promise<Api> {
  const w = window as Win;
  if (w.YT?.Player) return Promise.resolve(w.YT);
  api ??= new Promise<Api>((resolve, reject) => {
    const s = document.createElement("script"), fail = () => { api = null; s.remove(); reject(new Error("sin YouTube")); };
    const t = setTimeout(fail, 15_000);
    w.onYouTubeIframeAPIReady = () => { clearTimeout(t); resolve(w.YT!); };
    s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => { clearTimeout(t); fail(); };
    document.head.append(s);
  });
  return api;
}

export type VideoHandle = { playFrom(s: number): void };

/** El video dentro de la app, sin cookies de YouTube hasta tocarlo. Solo el tramo que sirve: al llegar al final se detiene. */
export function YouTube({ id, title, start, end, subs, handle, onEnd, onPlaying, onFail }: {
  id: string; title: string; start: number; end: number; subs: "italiano" | "automaticos" | "no";
  handle: React.RefObject<VideoHandle | null>; onEnd: () => void; onPlaying: (on: boolean) => void; onFail: () => void;
}) {
  const box = useRef<HTMLDivElement>(null), player = useRef<Player | null>(null), cb = useRef({ onEnd, onPlaying, onFail });
  cb.current = { onEnd, onPlaying, onFail };
  const [ready, setReady] = useState(false), [slow, setSlow] = useState(false), [cc, setCc] = useState(false);
  useEffect(() => {
    let live = true, ended = false;
    const el = document.createElement("div");
    box.current!.append(el);
    loadApi().then((yt) => {
      if (!live) return;
      const p = new yt.Player(el, {
        host: "https://www.youtube-nocookie.com", videoId: id, width: "100%", height: "100%",
        playerVars: { playsinline: 1, rel: 0, start, hl: "es", origin: window.location.origin },
        events: {
          onReady: () => { if (live) { player.current = p; setReady(true); } },
          onError: () => { if (live) cb.current.onFail(); },
          onStateChange: (e: { data: number }) => { if (!live) return; cb.current.onPlaying(e.data === 1); if (e.data === 0 && !ended) { ended = true; cb.current.onEnd(); } },
        },
      });
    }).catch(() => { if (live) cb.current.onFail(); });
    const watch = setInterval(() => {
      const p = player.current;
      if (!p || ended || p.getCurrentTime() < end) return;
      ended = true; p.pauseVideo(); cb.current.onEnd();   // después puede seguir viéndolo si quiere
    }, 400);
    return () => { live = false; clearInterval(watch); try { player.current?.destroy(); } catch { /* ya no estaba */ } player.current = null; };
  }, [id, start, end]);
  useEffect(() => { handle.current = { playFrom: (s) => { player.current?.seekTo(s, true); player.current?.playVideo(); } }; }, [handle]);
  const back = () => { const p = player.current; if (p) { p.seekTo(Math.max(start, p.getCurrentTime() - 10), true); p.playVideo(); } };
  const toggleCc = () => {
    const p = player.current; if (!p) return;
    if (cc) p.unloadModule?.("captions"); else { p.loadModule?.("captions"); setTimeout(() => p.setOption?.("captions", "track", { languageCode: "it" }), 400); }
    setCc(!cc);
  };
  return (
    <>
      <div className="vid" ref={box} role="group" aria-label={`Video: ${title}`} />
      <p className="vtools">
        <button type="button" disabled={!ready} onClick={back}>Repetir 10 s</button>
        <button type="button" disabled={!ready} aria-pressed={slow} onClick={() => { player.current?.setPlaybackRate(slow ? 1 : 0.75); setSlow(!slow); }}>Más lento</button>
        {subs !== "no" && <button type="button" disabled={!ready} aria-pressed={cc} onClick={toggleCc}>Subtítulos</button>}
      </p>
    </>
  );
}
