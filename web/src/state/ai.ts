/**
 * Corrección con IA en vivo. La app es pública y no guarda llaves: llama al intermediario del usuario (un Cloudflare Worker con el
 * modelo gratuito de Workers AI, ver worker/LEEME.md). Funciona sin configurar nada; en Ajustes se puede apagar, o pegar otra dirección
 * y la clave que pide la transcripción de voz (se guardan solo en este dispositivo). Sin conexión, la app sigue igual que antes.
 *
 * La IA no es un nativo y puede equivocarse: por eso solo se usa como segunda opinión, y la interfaz lo dice.
 */
import { joinSpelling } from "./equivalents";

export type AiConfig = { url: string; token: string };
const KEY = "italiano-contrastivo.ai";

/** El intermediario del usuario. Desde el 2026-12-19 la corrección funciona sin configurar nada: la dirección no es secreta y el Worker solo atiende a la app publicada. */
export const DEFAULT_AI_URL = "https://italiano-corrector.nmsvd1979.workers.dev";
const OFF_KEY = "italiano-contrastivo.ai.off";

/** ¿Está apagada la IA? En la app, solo si el usuario la apagó en Ajustes. En las pruebas empieza apagada (para no llamar a la red) y se enciende a propósito. */
export function aiOff(): boolean {
  try { const v = localStorage.getItem(OFF_KEY); return v === "1" || (v === null && import.meta.env?.MODE === "test"); } catch { return false; }
}
export function setAiOff(off: boolean): void {
  try { localStorage.setItem(OFF_KEY, off ? "1" : "0"); } catch { /* sin almacenamiento */ }
}

/** Lo que el usuario pegó en Ajustes (otra dirección, o la clave que pide la transcripción de voz), si pegó algo. */
export function savedAi(): AiConfig | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return v && typeof v.url === "string" && typeof v.token === "string" && v.url && v.token ? { url: v.url, token: v.token } : null;
  } catch {
    return null;
  }
}
/** La IA que se usa: la de Ajustes si existe; si no, la dirección por defecto sin clave. `null` solo si el usuario la apagó. */
export function loadAi(): AiConfig | null {
  if (aiOff()) return null;
  return savedAi() ?? { url: DEFAULT_AI_URL, token: "" };
}
export function saveAi(cfg: AiConfig | null): void {
  try {
    if (cfg) { localStorage.setItem(KEY, JSON.stringify({ url: cfg.url.trim().replace(/\/+$/, ""), token: cfg.token.trim() })); localStorage.setItem(OFF_KEY, "0"); }
    else localStorage.removeItem(KEY);
  } catch { /* sin almacenamiento: no se recordará */ }
}

export class AiError extends Error {}

async function call<T>(path: string, body: unknown, cfg = loadAi(), timeoutMs = 25000): Promise<T> {
  if (!cfg) throw new AiError("La corrección con IA está apagada (Ajustes).");
  if (typeof navigator !== "undefined" && navigator.onLine === false) throw new AiError("Sin conexión: la IA necesita internet.");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  let r: Response;
  try {
    r = await fetch(`${cfg.url}${path}`, { method: "POST", headers: { "Content-Type": "application/json", ...(cfg.token ? { "X-App-Token": cfg.token } : {}) }, body: JSON.stringify(body), signal: ctrl.signal });
  } catch {
    throw new AiError("No pude conectar con la IA. Revisa tu conexión o la dirección en Ajustes.");
  } finally {
    clearTimeout(timer);
  }
  const data = await r.json().catch(() => ({}));
  if (r.status === 401) throw new AiError("La clave de la IA no coincide (Ajustes).");
  if (r.status === 429) throw new AiError("La IA está ocupada ahora: vuelve a intentarlo en un minuto. Puedes seguir sin ella; tu avance no cambia.");
  if (r.status === 503) throw new AiError("La IA no respondió ahora: es gratuita y a veces se agota por hoy. Puedes seguir sin ella; tu avance no cambia.");
  if (!r.ok) throw new AiError(typeof data?.error === "string" ? data.error : "La IA no respondió bien. Inténtalo más tarde.");
  return data as T;
}

/** Una parte de la respuesta según la IA: lo que está mal, sobra o dice otra cosa (citado de la respuesta) o lo que falta. */
/** `why`: por qué te equivocaste (qué del español te llevó ahí); `tip`: cómo no volver a fallar. Llegan solo si la IA los da. */
export type CheckIssue = { kind: "error" | "sobra" | "cambia el sentido" | "falta"; fragment: string; fix: string; note: string; why?: string; tip?: string };
export type CheckVerdict = { verdict: "correcta" | "incorrecta" | "dudosa"; explanation: string; correction?: string; ok?: string; issues?: CheckIssue[] };
/** ¿Tu traducción también es correcta? La IA compara con el español y con las respuestas guardadas. */
export const checkAnswer = (es: string, refs: string[], answer: string) => call<CheckVerdict>("/check", { es, refs, answer: joinSpelling(answer) });   // «Buon giorno» es otra grafía de «buongiorno»: la IA la marcaba como error (docs/loop/ronda-05-principiante.md, G1)

export type AiError1 = { fragment: string; fix: string; rule: string; why?: string; tip?: string };
export type Correction = { errors: AiError1[]; corrected: string; comment?: string };
/** Corrección de un texto libre: como máximo 3 errores, cada uno con el fragmento exacto, la forma correcta y una pista. */
/** Cambiar «buon giorno» por «buongiorno» no es corregir: son dos grafías de lo mismo. */
const realErrors = <T extends { errors?: { fragment: string; fix: string }[] }>(r: T): T => {
  const same = (t: string) => joinSpelling(t ?? "").trim().toLowerCase();
  return Array.isArray(r.errors) ? { ...r, errors: r.errors.filter((e) => same(e.fragment) !== same(e.fix)) } : r;
};
export const correctText = (text: string, level: string, task?: string) => call<Correction>("/correct", { text, level, task }).then(realErrors);

/** Un error de tu último mensaje en la conversación: qué falla, cómo queda, por qué y cómo mejorarlo. */
export type ChatError = { fragment: string; fix: string; why?: string; tip?: string };
export type ChatReply = { reply: string; reply_es: string; errors: ChatError[]; corrected?: string; done: boolean };
export const chatTurn = (body: { level: string; situation: string; goals: string[]; history: { who: "ai" | "me"; it: string }[] }) => call<ChatReply>("/chat", body).then(realErrors);

export const pingAi = (cfg: AiConfig) => call<{ ok: boolean; model: string }>("/ping", {}, cfg, 15000);

/** Dónde está el fragmento como palabras completas («a» no se marca dentro de «Roma»); si no aparece así, donde aparezca. */
function wordIndex(text: string, fragment: string): number {
  if (!fragment) return -1;
  const m = new RegExp(`(?<![\\p{L}'’])${fragment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "u").exec(text);
  return m ? m.index : text.indexOf(fragment);
}

/** Partes del texto con los fragmentos señalados por la IA marcados (para pedir autocorrección antes de mostrar la solución). */
export function markFragments(text: string, errors: AiError1[]): { text: string; error?: number }[] {
  const spans = errors
    .map((e, i) => ({ i, start: wordIndex(text, e.fragment), len: e.fragment.length }))
    .filter((s) => s.start >= 0)
    .sort((a, b) => a.start - b.start);
  const out: { text: string; error?: number }[] = [];
  let pos = 0;
  for (const s of spans) {
    if (s.start < pos) continue;   // se solapa con uno anterior: se omite
    if (s.start > pos) out.push({ text: text.slice(pos, s.start) });
    out.push({ text: text.slice(s.start, s.start + s.len), error: s.i });
    pos = s.start + s.len;
  }
  if (pos < text.length) out.push({ text: text.slice(pos) });
  return out;
}

/**
 * Transcripción de tu voz con Whisper (en tu Worker). Apagada por defecto: al encenderla en Ajustes, el audio que grabas SALE del teléfono
 * hacia tu Worker de Cloudflare, que lo transcribe y no lo guarda (Cloudflare declara «zero data retention» para este modelo).
 * El usuario lo aceptó el 2026-12-17, tras medir la calidad (docs/whisper-medicion-2026-12-17.md).
 */
const TRANSCRIBE_KEY = "italiano-contrastivo.transcribe";
/** Desde el 2026-12-20 viene encendida y no pide clave (el usuario lo pidió para que la IA corrija lo que dice); se apaga en Ajustes. */
export function transcribeOn(): boolean {
  try { return localStorage.getItem(TRANSCRIBE_KEY) !== "0" && !aiOff(); } catch { return false; }
}
export function setTranscribe(on: boolean): void {
  try { localStorage.setItem(TRANSCRIBE_KEY, on ? "1" : "0"); } catch { /* sin almacenamiento */ }
}
const toBase64 = async (b: Blob): Promise<string> => {
  const bytes = new Uint8Array(await b.arrayBuffer());
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};
/** Lo que dijiste, según Whisper. */
export const transcribeAudio = async (audio: Blob) => call<{ text: string }>("/transcribe", { audio: await toBase64(audio), mime: audio.type }, loadAi(), 45000);
