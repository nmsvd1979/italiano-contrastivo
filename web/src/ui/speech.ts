import type { AudioIndex } from "../audio/clips";

/** «comunitaria»: voz de un voluntario de Common Voice (CC0), no verificada como nativa. Su archivo lleva el prefijo «cv_» en human/. */
export type SpeakResult = "native" | "comunitaria" | "clip" | "system" | "no_voice" | "superseded";

/** De las voces italianas instaladas elige la mejor: Premium/Mejorada > Siri > el resto > «compacta». */
export function pickVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const it = voices.filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith("it"));
  const score = (v: SpeechSynthesisVoice) => {
    const n = `${v.name ?? ""} ${v.voiceURI ?? ""}`.toLowerCase();
    return (/premium|enhanced|migliorata|mejorada/.test(n) ? 40 : 0) + (/siri/.test(n) ? 20 : 0) + (/compact|compatta/.test(n) ? -20 : 0) + (v.lang.toLowerCase().replace("_", "-") === "it-it" ? 5 : 0) + (v.localService ? 1 : 0);
  };
  return [...it].sort((a, b) => score(b) - score(a))[0];
}

/** Las voces del navegador a veces llegan vacías en la primera llamada: se espera un momento a «voiceschanged». */
async function voicesReady(synth: SpeechSynthesis): Promise<SpeechSynthesisVoice[]> {
  const now = synth.getVoices();
  if (now.length || typeof synth.addEventListener !== "function") return now;
  await new Promise<void>((r) => { const t = setTimeout(r, 800); synth.addEventListener("voiceschanged", () => { clearTimeout(t); r(); }, { once: true }); });
  return synth.getVoices();
}

let systemEnd: Promise<void> | null = null;   // termina cuando la voz del sistema acaba de hablar

/** La voz no lee «cileno/a» bien («cileno barra a»): de una forma con barra de género se dice solo la primera (cileno, stato). */
export function forVoice(text: string): string {
  return text.replace(/(\p{L}+[oe])\/[aei](?!\p{L})/gu, "$1");
}

/** Lee un texto en italiano con la voz del sistema (iPhone: voz it-IT instalada; se prefiere la Premium o Mejorada). */
export async function speakItalian(text: string, rate = 1): Promise<"ok" | "no_voice"> {
  const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
  if (!synth) return "no_voice";
  const voice = pickVoice(await voicesReady(synth));
  if (!voice) return "no_voice";
  const u = new SpeechSynthesisUtterance(forVoice(text));
  u.voice = voice;
  u.lang = "it-IT";
  u.rate = rate;
  systemEnd = new Promise<void>((resolve) => { u.onend = () => resolve(); u.onerror = () => resolve(); });
  synth.cancel();
  synth.speak(u);
  return "ok";
}

/** ¿Es un archivo de voluntarios de Common Voice? (human/cv_…, ver scripts/voz_humana.py). */
export function comunitariaFile(file: string): boolean {
  return file.startsWith("human/cv_");
}

let current: HTMLAudioElement | null = null;
let seq = 0; // cada `say` toma un turno: si llega otro antes de que el primero arranque, el primero se descarta
const waiters = new Set<() => void>();
const flushWaiters = () => { for (const w of [...waiters]) w(); };

// Un solo elemento de audio para toda la app. iOS solo deja reproducir un elemento si un toque suyo lo inició una vez; con un
// `new Audio()` por frase, las frases 2, 3… de «Escuchar todo» (lanzadas sin toque) eran rechazadas y caían a la voz del sistema.
let shared: HTMLAudioElement | null = null;
let sharedCtor: unknown = null;
function sharedAudio(): HTMLAudioElement {
  const ctor = (globalThis as { Audio?: unknown }).Audio;
  if (!shared || sharedCtor !== ctor) { shared = new Audio(); sharedCtor = ctor; }
  return shared;
}
/** Un clip mudo de 0,1 s: reproducirlo con el primer toque deja el elemento desbloqueado para el resto de la sesión. */
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
let unlocked = false;
export function unlockAudio(): void {
  if (unlocked || typeof window === "undefined" || typeof Audio === "undefined") return;
  unlocked = true;
  try { const a = sharedAudio(); if (!a.src) { a.src = SILENCE; void a.play?.().catch(() => { unlocked = false; }); } } catch { unlocked = false; }
}

/** Detiene lo que esté sonando y descarta cualquier `say` aún por arrancar. */
export function stopSay(): void {
  seq++;
  current?.pause();
  current = null;
  if (typeof window !== "undefined") window.speechSynthesis?.cancel?.();
  flushWaiters();
}

/** Reproduce un texto: grabación nativa → clip precalculado → voz del sistema → "no_voice". Un nuevo `say` detiene el audio anterior. */
export async function say(text: string, opts: { nativeFile?: string; clipId?: string; index?: AudioIndex; base?: string; rate?: number } = {}): Promise<SpeakResult> {
  const turn = ++seq;
  current?.pause();
  current = null;
  if (typeof window !== "undefined") window.speechSynthesis?.cancel?.();
  flushWaiters();
  const { nativeFile, clipId, index, base = import.meta.env.BASE_URL ?? "/", rate = 1 } = opts;
  const attempts: [SpeakResult, string][] = [];
  if (nativeFile) attempts.push([comunitariaFile(nativeFile) ? "comunitaria" : "native", `${base}audio/${nativeFile.includes("/") ? nativeFile : `words/${nativeFile}`}`]);   // «human/…»: frase con voz humana
  if (clipId && index?.has(clipId)) attempts.push(["clip", `${base}audio/tts/${clipId}.mp3`]);
  for (const [kind, url] of attempts) {
    const audio = sharedAudio();
    audio.src = url;
    audio.playbackRate = rate;
    current = audio;
    try {
      await audio.play();
      if (turn !== seq) {
        audio.pause();
        return "superseded";
      }
      return kind;
    } catch {
      if (turn !== seq) return "superseded";
      if (current === audio) current = null; // sin permiso o archivo ausente: sigue con la siguiente opción
    }
  }
  if (turn !== seq) return "superseded";
  return (await speakItalian(text, rate)) === "ok" ? "system" : "no_voice";
}

/** Resuelve cuando termina lo que esté sonando (clip o voz del sistema), al detenerlo, o pasado `maxMs` por si el navegador no avisa. */
export function waitCurrentEnd(maxMs = 20000): Promise<void> {
  return new Promise((resolve) => {
    const audio = current;
    const sys = audio ? null : systemEnd;
    const done = () => { clearTimeout(t); waiters.delete(done); audio?.removeEventListener("ended", done); audio?.removeEventListener("error", done); resolve(); };
    const t = setTimeout(done, maxMs);
    waiters.add(done);
    if (audio) { audio.addEventListener("ended", done, { once: true }); audio.addEventListener("error", done, { once: true }); if (audio.ended) done(); }
    else if (sys) void sys.then(done);
    else done();
  });
}
