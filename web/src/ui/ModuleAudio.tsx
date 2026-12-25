import { useEffect, useMemo, useRef, useState } from "react";
import type { ContentPack, CourseModule } from "../content/load";
import { AVG_CLIP_KB, cacheSupported, cachedCount, downloadAudio, moduleAudioUrls, moduleTexts } from "../audio/offline";

/** «Audio sin conexión» del módulo: cuántos clips tiene, cuánto pesan (aproximado) y un botón para bajarlos (tarea 3.12). */
export function ModuleAudio({ module, pack }: { module: CourseModule; pack: ContentPack }) {
  const texts = useMemo(() => moduleTexts(module, pack as never), [module, pack]);
  const [s, setS] = useState<{ urls: string[]; have: number; busy: boolean; failed: number; stopped?: boolean } | null>(null), stop = useRef<AbortController>(null);
  useEffect(() => {
    if (!cacheSupported()) return;
    let live = true;
    void moduleAudioUrls(texts).then(async (urls) => { if (live) setS({ urls, have: await cachedCount(urls), busy: false, failed: 0 }); }).catch(() => undefined);
    return () => { live = false; };
  }, [texts]);
  if (!s || !s.urls.length) return null;
  const mb = Math.max(1, Math.round(((s.urls.length - s.have) * AVG_CLIP_KB) / 1024));
  const all = s.have >= s.urls.length;
  const go = async () => {
    const { signal } = (stop.current = new AbortController());
    setS({ ...s, busy: true, failed: 0, stopped: false });
    const r = await downloadAudio(s.urls, (have) => setS((x) => (x ? { ...x, have, busy: true } : x)), signal);
    setS((x) => (x ? { ...x, have: r.saved, busy: false, failed: r.failed, stopped: signal.aborted } : x));
  };
  return (
    <section aria-label="Audio sin conexión">
      <p><small>{all ? "El audio de este módulo ya está en el teléfono: suena sin conexión." : `Audio de este módulo: ${s.have} de ${s.urls.length} clips guardados.`}</small></p>
      {!all && <p>{s.busy ? <button type="button" onClick={() => stop.current?.abort()}>Detener la descarga</button> : <button type="button" onClick={() => void go()}>{`Bajar el audio de este módulo (≈ ${mb} MB)`}</button>}</p>}
      {s.stopped && <p role="status"><small>Descarga detenida. Lo que ya bajó queda guardado.</small></p>}
      {s.failed > 0 && <p role="alert"><small>{s.failed} clips no se pudieron bajar. Revisa la conexión e inténtalo de nuevo.</small></p>}
    </section>
  );
}
