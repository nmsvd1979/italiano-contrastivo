import { useState } from "react";
import { AiError, loadAi, pingAi, saveAi } from "../state/ai";

/** Ajustes → «Corrección con IA»: la dirección del intermediario y la clave, guardadas solo en este teléfono. */
export function AiSettings() {
  const saved = loadAi();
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
      <p><small>Opcional. Usa tu intermediario gratuito de Cloudflare (instrucciones en <code>worker/LEEME.md</code> del proyecto). La IA no es un nativo: se usa como segunda opinión. Solo se envía la frase o el texto que pides corregir.</small></p>
      <label htmlFor="ai-url">Dirección del intermediario</label>
      <input id="ai-url" inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="https://italiano-corrector….workers.dev" value={url} onChange={(e) => { setUrl(e.target.value); setStatus(null); }} style={{ width: "100%" }} />
      <label htmlFor="ai-token">Clave</label>
      <input id="ai-token" type="password" autoCapitalize="off" autoCorrect="off" spellCheck={false} value={token} onChange={(e) => { setToken(e.target.value); setStatus(null); }} style={{ width: "100%" }} />
      <p>
        <button type="button" className="primary" disabled={!valid || status?.kind === "busy"} onClick={() => void test()}>Probar conexión</button>{" "}
        {saved && <button type="button" onClick={() => { saveAi(null); setUrl(""); setToken(""); setStatus({ kind: "ok", text: "Corrección con IA desactivada." }); }}>Desactivar</button>}
      </p>
      {status && <p role={status.kind === "error" ? "alert" : "status"} className={status.kind === "error" ? "alert" : undefined}>{status.text}</p>}
      {!status && saved && <p><small>Activa en este teléfono.</small></p>}
    </section>
  );
}
