import { useState } from "react";
import { AiError, aiOff, pingAi, saveAi, savedAi, setAiOff, setTranscribe, transcribeOn } from "../state/ai";

/** Ajustes → «Corrección con IA»: encendida sin configurar nada; aquí se apaga, o se pega otra dirección y la clave (para la voz). */
export function AiSettings() {
  const saved = savedAi();
  const [off, setOff] = useState(aiOff());
  const [url, setUrl] = useState(saved?.url ?? "");
  const [token, setToken] = useState(saved?.token ?? "");
  const [status, setStatus] = useState<{ kind: "ok" | "error" | "busy"; text: string } | null>(null);
  const valid = /^https:\/\/\S+$/.test(url.trim()) && token.trim().length >= 8;
  const test = async () => {
    setStatus({ kind: "busy", text: "Probando…" });
    try {
      await pingAi({ url: url.trim().replace(/\/+$/, ""), token: token.trim() });
      saveAi({ url, token });
      setStatus({ kind: "ok", text: "Conectado. La IA queda activa en este teléfono." });
    } catch (e) {
      setStatus({ kind: "error", text: e instanceof AiError ? e.message : "No se pudo probar la conexión." });
    }
  };
  return (
    <section aria-label="Corrección con IA">
      <h2>Corrección con IA</h2>
      <label className="check"><input type="checkbox" checked={!off} onChange={(e) => { setAiOff(!e.target.checked); setOff(!e.target.checked); setStatus(null); }} /> Explicar mis errores con IA</label>
      <p><small>{off ? "Está apagada: nada sale del teléfono, tampoco tu voz. Si la enciendes, no hay que configurar nada: al fallar, la app manda" : "Viene encendida y no hay que configurar nada: al fallar, la app manda"} tu respuesta a tu intermediario gratuito de Cloudflare y la IA te explica el error. La IA no es un nativo: se usa como segunda opinión. Solo se envía la frase o el texto que se corrige. Necesita internet.</small></p>
      {!off && <TranscribeToggle />}
      <p><small>Opcional: usar otro intermediario (dirección y clave).</small></p>
      <label htmlFor="ai-url">Dirección del intermediario</label>
      <input id="ai-url" inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="https://italiano-corrector….workers.dev" value={url} onChange={(e) => { setUrl(e.target.value); setStatus(null); }} style={{ width: "100%" }} />
      <label htmlFor="ai-token">Clave</label>
      <input id="ai-token" type="password" autoCapitalize="off" autoCorrect="off" spellCheck={false} value={token} onChange={(e) => { setToken(e.target.value); setStatus(null); }} style={{ width: "100%" }} />
      <p className="acts" style={{ marginTop: 16 }}>
        <button type="button" className="primary" disabled={!valid || status?.kind === "busy"} onClick={() => void test()}>Probar conexión</button>
        {saved && <button type="button" onClick={() => { saveAi(null); setUrl(""); setToken(""); setStatus({ kind: "ok", text: "Clave borrada. La corrección sigue activa sin clave." }); }}>Borrar la clave</button>}
      </p>
      {status && <p role={status.kind === "error" ? "alert" : "status"} className={status.kind === "error" ? "alert" : undefined}>{status.text}</p>}
      {!status && saved && <p><small>Clave guardada en este teléfono.</small></p>}
    </section>
  );
}

/** Interruptor de la transcripción de voz. Encendido por defecto desde el 2026-12-20: apagarlo hace que el audio no salga del teléfono. */
function TranscribeToggle() {
  const [on, setOn] = useState(transcribeOn());
  return (
    <div>
      <label className="check"><input type="checkbox" checked={on} onChange={(e) => { setTranscribe(e.target.checked); setOn(e.target.checked); }} /> Transcribir lo que digo al hablar</label>
      <p><small>Viene encendido: cuando te grabas en los juegos de rol, en «Escuchar y repetir» y en las tareas orales, esa grabación <strong>sale de tu teléfono</strong> hacia tu intermediario de Cloudflare, que la pasa a texto con Whisper (Cloudflare declara que no guarda ese audio). Luego la IA corrige ese texto y te explica el error. Whisper entiende bien el italiano, pero a veces oye mal o «corrige» sin querer (no distingue «a le» de «alle»). Apágalo y el audio no sale del teléfono.</small></p>
    </div>
  );
}
