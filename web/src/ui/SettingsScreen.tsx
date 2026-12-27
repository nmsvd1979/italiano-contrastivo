import { useEffect, useRef, useState } from "react";
import { audioUrls, cachedCount, cacheSupported, downloadAudio } from "../audio/offline";
import { isPreview, setPreview } from "../state/preview";
import { loadSound, saveSound } from "../state/sound";
import { loadReadAloud, saveReadAloud } from "../state/voice";
import { applyTheme, loadTheme, saveTheme, type Theme } from "../state/theme";
import { buildInfo, checkForUpdate, repairApp } from "../pwa";
import { BackupError, exportBackup, lastBackup, markBackup, parseBackup, restoreBackup } from "../state/backup";
import { localDate, type Store } from "../state/store";
import { AiSettings } from "./AiSettings";

const installed = () => { try { return window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true; } catch { return false; } };

type Notice = { kind: "ok" | "error"; text: string; /** Junto a qué botón se muestra; sin esto, al pie. */ near?: "copia" };

/** «Empezar de cero»: borra el avance, pero antes ofrece la copia. Dos toques, el segundo con el nombre de lo que pasa. */
/** Lo que queda a medias fuera de la base (ejercicios abiertos, borradores, prueba de ubicación): sin borrarlo, una lección nueva se abriría por la mitad. */
const HALF_DONE = /^italiano-contrastivo\.(run|plan-normal|words|borrador|ubicacion|failed-test|pareja|intro\.(?!off))/;
const clearHalfDone = () => { try { for (const k of Object.keys(localStorage)) if (HALF_DONE.test(k)) localStorage.removeItem(k); } catch { /* sin almacenamiento */ } };

function RestartSection({ store, onSave, saved }: { store: Store; onSave: () => Promise<void>; /** La copia se acaba de guardar en esta pantalla. */ saved: boolean }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const wipe = async () => {
    try { await store.replaceAll({ cards: [], logs: [], days: [], units: [], capsules: [], levels: [] }); clearHalfDone(); window.location.hash = "#/"; }
    catch { setFailed(true); }
  };
  if (!open) return <p><button type="button" onClick={() => setOpen(true)}>Empezar de cero…</button></p>;
  return (
    <section className="note" aria-label="Empezar de cero">
      <h3>Empezar de cero</h3>
      <p>Se borran tus lecciones, repasos, días, resultados y borradores, y vuelves a «Primeros pasos». Tus ajustes se conservan. Sin una copia no se puede deshacer.</p>
      <p><button type="button" className="primary" onClick={() => void onSave()}>{saved ? "Copia guardada. Guardar otra" : "1. Guardar una copia antes"}</button></p>
      <p><button type="button" onClick={() => void wipe()}>{saved ? "2. Borrar y empezar de cero" : "2. Borrar sin copia y empezar de cero"}</button></p>
      <p><button type="button" className="link" onClick={() => setOpen(false)}>Cancelar</button></p>
      {failed && <p role="alert" className="alert">No se pudo borrar. Tu progreso sigue igual.</p>}
    </section>
  );
}

export function SettingsScreen({ store, memoryOnly }: { store: Store; memoryOnly: boolean }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const [theme, setTheme] = useState<Theme>(loadTheme);
  const pick = (t: Theme) => { setTheme(t); saveTheme(t); applyTheme(t); };
  const [sound, setSound] = useState(loadSound);
  const [readAloud, setReadAloud] = useState(loadReadAloud);
  const toggleSound = (on: boolean) => { setSound(on); saveSound(on); };
  const [protectedStorage, setProtectedStorage] = useState<boolean | null>(null);
  useEffect(() => {
    navigator.storage?.persisted?.().then(setProtectedStorage).catch(() => setProtectedStorage(null));
  }, []);

  const [audio, setAudio] = useState<{ have: number; total: number; busy: boolean; failed: number; stopped?: boolean } | null>(null), stop = useRef<AbortController>(null);
  useEffect(() => {
    if (!cacheSupported()) return;
    audioUrls().then(async (urls) => setAudio({ have: await cachedCount(urls), total: urls.length, busy: false, failed: 0 })).catch(() => undefined);
  }, []);
  const getAudio = async () => {
    try {
      const urls = await audioUrls();
      const { signal } = (stop.current = new AbortController());
      setAudio({ have: 0, total: urls.length, busy: true, failed: 0 });
      const r = await downloadAudio(urls, (have, total) => setAudio({ have, total, busy: true, failed: 0 }), signal);
      setAudio({ have: r.saved, total: urls.length, busy: false, failed: r.failed, stopped: signal.aborted });
    } catch {
      setNotice({ kind: "error", text: "No se pudo descargar el audio. Revisa tu conexión e inténtalo de nuevo." });
    }
  };
  const update = async () => {
    try {
      const r = await checkForUpdate();
      setNotice({ kind: "ok", text: r === "downloading" ? "Hay una versión nueva descargándose; la app se reiniciará sola." : r === "unsupported" ? "Este navegador no guarda la app para uso sin conexión." : "Ya tienes la última versión." });
    } catch {
      setNotice({ kind: "error", text: "No se pudo buscar actualización (¿sin conexión?)." });
    }
  };
  const save = async () => {
    try {
      const now = new Date();
      const file = new File([JSON.stringify(await exportBackup(store, now), null, 1)], `italiano-progreso-${localDate(now)}.json`, { type: "application/json" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Progreso de Italiano contrastivo" });
      } else {
        const url = URL.createObjectURL(file);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        URL.revokeObjectURL(url);
      }
      markBackup(now);
      setNotice({ kind: "ok", near: "copia", text: "Copia lista. Guárdala en un lugar seguro (iCloud Drive, correo a ti mismo…)." });
    } catch (e) {
      if ((e as Error).name === "AbortError") return; // el usuario cerró la hoja de compartir
      setNotice({ kind: "error", near: "copia", text: "No se pudo crear la copia." });
    }
  };

  const restore = async (file: File | undefined) => {
    if (!file) return;
    try {
      const backup = parseBackup(await file.text());
      if (!window.confirm(`Esto reemplaza tu progreso actual por el de la copia (${backup.cards.length} tarjetas, ${backup.logs.length} repasos). ¿Continuar?`)) return;
      await restoreBackup(store, backup);
      setNotice({ kind: "ok", text: "Progreso restaurado. Vuelve a Camino para verlo." });
    } catch (e) {
      setNotice({ kind: "error", text: e instanceof BackupError ? e.message : "No se pudo restaurar la copia." });
    }
  };

  return (
    <main>
      <p><a className="tap" href="#/progreso" style={{ textDecoration: "none" }}>‹ Progreso</a></p>
      <h1>Ajustes</h1>
      <h2>Apariencia</h2>
      <p><small>«Claro» es el diseño de la app. «Como el teléfono» usa el modo oscuro cuando tu teléfono lo tiene activado.</small></p>
      <p className="seg">
        {([["claro", "Claro"], ["oscuro", "Oscuro"], ["auto", "Como el teléfono"]] as const).map(([t, label]) => (
          <button key={t} type="button" aria-pressed={theme === t} onClick={() => pick(t)}>{label}</button>
        ))}
      </p>
      <h2>Voz</h2>
      <p><label className="check"><input type="checkbox" checked={readAloud} onChange={(e) => { setReadAloud(e.target.checked); saveReadAloud(e.target.checked); }} /> Leer en voz alta la respuesta al corregir</label><br /><small>Encendido por defecto: oyes la frase correcta justo al verla. Siempre puedes repetirla u oírla más lenta.</small></p>
      <h2>Sonido</h2>
      <p><label className="check"><input type="checkbox" checked={sound} onChange={(e) => toggleSound(e.target.checked)} /> Sonido breve al acertar o fallar</label><br /><small>Apagado por defecto. Solo suena si el teléfono no está en silencio.</small></p>
      <ul className="rows">
        <li><a href="#/ubicacion"><span>Qué lecciones ya sabes<small>Dos preguntas por lección para saltarte lo que sabes</small></span></a></li>
        <li><a href="#/nivel"><span>Mi nivel<small>El examen de muestra y qué hacer con su resultado</small></span></a></li>
        <li><a href="#/acerca"><span>Acerca de<small>Licencias y cómo se revisó el contenido</small></span></a></li>
      </ul>
      <h2>Tu progreso</h2>
      <p>Tu progreso vive solo en este teléfono. Si borras los datos del navegador o desinstalas la app, se pierde. Haz una copia de vez en cuando.</p>
      {memoryOnly && <p role="alert" className="alert">Este navegador no permite guardar el progreso: se perderá al cerrar la app.</p>}
      {protectedStorage === false && <p><small>El sistema aún no marcó tu almacenamiento como protegido; instalar la app en la pantalla de inicio ayuda.</small></p>}
      {!installed() && (
        <details className="how">
          <summary>Instalar la app en el iPhone</summary>
          <ol>
            <li>Abre esta página en <strong>Safari</strong>.</li>
            <li>Toca el botón <strong>Compartir</strong> (el cuadrado con la flecha hacia arriba).</li>
            <li>Elige <strong>«Añadir a pantalla de inicio»</strong> y luego «Añadir».</li>
          </ol>
          <p><small>Instalada, se abre a pantalla completa, funciona sin conexión y el sistema protege mejor tu progreso que en una pestaña de Safari. Los datos de Safari y los de la app instalada no se comparten: si ya avanzaste en Safari, guarda una copia aquí y restáurala en la app.</small></p>
        </details>
      )}
      <p><button type="button" className="primary" onClick={save}>Guardar copia</button></p>
      {notice?.near === "copia" && <p role={notice.kind === "error" ? "alert" : "status"} className={notice.kind === "error" ? "alert" : undefined}>{notice.text}</p>}
      <p><small>{(() => { const d = lastBackup(); return d ? `Última copia: ${d.toLocaleDateString("es", { day: "numeric", month: "long" })}.` : "Aún no has guardado ninguna copia."; })()}</small></p>
      {/* Botón propio en español: el campo de archivo del navegador muestra su texto en el idioma del sistema («Choose File»). */}
      <p><label htmlFor="restore-file" className="button file-button">Restaurar desde una copia…</label></p>
      <input id="restore-file" className="sr" type="file" accept="application/json,.json" aria-label="Restaurar desde una copia" onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = ""; }} />
      <RestartSection store={store} onSave={save} saved={notice?.near === "copia" && notice.kind === "ok"} />
      <AiSettings />
      <h2>Audio sin conexión</h2>
      {audio ? (
        <>
          <p>{audio.have} de {audio.total} clips guardados en este teléfono. {audio.have >= audio.total ? "Todo el audio funciona sin conexión." : "Sin conexión solo suena lo que ya escuchaste; baja el resto con internet."}</p>
          {audio.busy && <progress max={audio.total} value={audio.have} aria-label="Descarga de audio" />}
          {audio.failed > 0 && <p role="alert" className="alert">No se pudieron bajar {audio.failed} clips; inténtalo de nuevo.</p>}
          {audio.stopped && <p role="status">Descarga detenida. Lo que ya bajó queda guardado.</p>}
          <p>{audio.busy ? <button type="button" onClick={() => stop.current?.abort()}>Detener la descarga</button> : <button type="button" disabled={audio.have >= audio.total} onClick={getAudio}>Descargar el audio</button>}</p>
        </>
      ) : <p><small>Este navegador no guarda audio para uso sin conexión.</small></p>}
      <details className="how">
        <summary>Herramientas</summary>
        <ul className="rows">
          <li><a href="#/prueba-dictado"><span>Prueba técnica del dictado<small>Para saber si el iPhone puede comprobar tu pronunciación</small></span></a></li>
        </ul>
        <h3>Modo de prueba</h3>
        <p>Para revisar el contenido sin esperar a desbloquearlo: abre todas las lecciones y todos los pasos, y guarda el avance en un lugar aparte. Tu progreso real no cambia.</p>
        <p className="acts">
          <button type="button" onClick={() => { setPreview(!isPreview()); window.location.reload(); }}>{isPreview() ? "Salir del modo de prueba" : "Activar el modo de prueba"}</button>
          {isPreview() && <button type="button" onClick={async () => { if (window.confirm("Se borra solo el avance del modo de prueba. ¿Continuar?")) { await store.clearAll(); window.location.reload(); } }}>Reiniciar la prueba</button>}
        </p>
        <h3>Versión de la app</h3>
        <p>Versión <strong>{buildInfo().id}</strong>{buildInfo().date ? ` · ${buildInfo().date}` : ""}.</p>
        <p><button type="button" onClick={update}>Buscar actualización</button></p>
        <p><small>Si algo se ve desactualizado o raro, «Reparar la app» vuelve a bajar los archivos de la app (textos y pantallas). Tu progreso y tus copias de seguridad no se tocan.</small></p>
        <p><button type="button" onClick={() => { if (window.confirm("Se bajarán de nuevo los archivos de la app y se recargará. Tu progreso se conserva. ¿Continuar?")) void repairApp(); }}>Reparar la app</button></p>
      </details>
      {notice && !notice.near && <p role={notice.kind === "error" ? "alert" : "status"} className={notice.kind === "error" ? "alert" : undefined}>{notice.text}</p>}
    </main>
  );
}
