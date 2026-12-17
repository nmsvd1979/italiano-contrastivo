/**
 * Medidor de habla y pausas, sin transcribir (diagnóstico 2026-12-17, G-1; tarea 3.1). Se calcula en el teléfono con el audio grabado:
 * ventanas de 50 ms; una ventana es «voz» si su energía supera un umbral relativo al ruido de fondo de esa grabación. Una pausa larga es un
 * silencio de 1 s o más entre dos tramos de voz (en una charla fluida casi no las hay). No dice si lo dicho está bien: solo cuánto hablaste.
 */
export type PauseReport = { speechSeconds: number; totalSeconds: number; longPauses: number; longestPause: number };

export const WINDOW_S = 0.05;
export const LONG_PAUSE_S = 1;

export function measurePauses(samples: Float32Array, sampleRate: number): PauseReport {
  const win = Math.max(1, Math.round(sampleRate * WINDOW_S));
  const rms: number[] = [];
  for (let i = 0; i + win <= samples.length; i += win) {
    let s = 0;
    for (let j = i; j < i + win; j++) s += samples[j] * samples[j];
    rms.push(Math.sqrt(s / win));
  }
  const totalSeconds = rms.length * WINDOW_S;
  if (!rms.length) return { speechSeconds: 0, totalSeconds: 0, longPauses: 0, longestPause: 0 };
  const sorted = [...rms].sort((a, b) => a - b);
  const floor = sorted[Math.floor(sorted.length * 0.1)];            // ruido de fondo: el 10 % más bajo
  const peak = sorted[Math.floor(sorted.length * 0.95)];
  const threshold = Math.max(0.01, floor + (peak - floor) * 0.15);
  const voiced = rms.map((r) => r > threshold);
  const first = voiced.indexOf(true), last = voiced.lastIndexOf(true);
  if (first < 0) return { speechSeconds: 0, totalSeconds, longPauses: 0, longestPause: 0 };
  let longPauses = 0, longestPause = 0, run = 0;
  for (let k = first; k <= last; k++) {
    if (voiced[k]) {
      if (run * WINDOW_S >= LONG_PAUSE_S) longPauses++;
      longestPause = Math.max(longestPause, run * WINDOW_S);
      run = 0;
    } else run++;
  }
  return { speechSeconds: Math.round(voiced.filter(Boolean).length * WINDOW_S * 10) / 10, totalSeconds: Math.round(totalSeconds * 10) / 10, longPauses, longestPause: Math.round(longestPause * 10) / 10 };
}

/** Decodifica la grabación y la mide. Si el navegador no puede decodificarla, devuelve null (la app sigue sin el medidor). */
export async function measureRecording(blob: Blob): Promise<PauseReport | null> {
  try {
    const Ctx = (globalThis as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext
      ?? (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    void ctx.close();
    return measurePauses(buf.getChannelData(0), buf.sampleRate);
  } catch {
    return null;
  }
}
