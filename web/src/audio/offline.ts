/** Audio sin conexión: baja todos los clips a la caché `audio-v1` (la misma que usa el service worker al reproducir). */
export const AUDIO_CACHE = "audio-v1";

export async function audioUrls(base: string = import.meta.env.BASE_URL ?? "/", fetcher: (u: string) => Promise<Response> = (u) => fetch(u)): Promise<string[]> {
  const [idx, words, human] = await Promise.all([fetcher(`${base}audio/index.json`), fetcher(`${base}audio/words.json`), fetcher(`${base}audio/human.json`).catch(() => null)]);
  const ids = idx.ok ? ((await idx.json()) as { id: string }[]).map((r) => `${base}audio/tts/${r.id}.mp3`) : [];
  const files = words.ok ? ((await words.json()) as { file: string }[]).map((r) => `${base}audio/words/${r.file}`) : [];
  const voices = human?.ok ? ((await human.json()) as { file: string }[]).map((r) => `${base}audio/human/${r.file}`) : [];
  return [...ids, ...files, ...voices];
}

const abs = (u: string) => new URL(u, document.baseURI).href;
export const cacheSupported = () => typeof caches !== "undefined";

export async function cachedCount(urls: string[]): Promise<number> {
  if (!cacheSupported()) return 0;
  const cache = await caches.open(AUDIO_CACHE);
  const have = new Set((await cache.keys()).map((r) => r.url));
  return urls.filter((u) => have.has(abs(u))).length;
}

/** Baja los clips que falten, de a pocos a la vez. Devuelve cuántos quedaron guardados y cuántos fallaron. Con `signal` se puede detener: lo bajado queda guardado y lo que faltaba no cuenta como fallo. */
export async function downloadAudio(urls: string[], onProgress: (done: number, total: number) => void, signal?: AbortSignal, concurrency = 4): Promise<{ saved: number; failed: number }> {
  const cache = await caches.open(AUDIO_CACHE);
  const have = new Set((await cache.keys()).map((r) => r.url));
  const todo = urls.filter((u) => !have.has(abs(u)));
  let done = urls.length - todo.length, failed = 0;
  onProgress(done, urls.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(concurrency, todo.length) }, async () => {
    while (next < todo.length && !signal?.aborted) {
      const u = todo[next++];
      try {
        const res = await (signal ? fetch(u, { signal }) : fetch(u));
        if (!res.ok) throw new Error(String(res.status));
        await cache.put(abs(u), res);
        done++;
      } catch {
        if (signal?.aborted) return;
        failed++;
      }
      onProgress(done, urls.length);
    }
  }));
  return { saved: done, failed };
}

/** Peso medio de un clip (83 MB / 7.709 clips, medido el 2026-12-17): sirve para avisar del tamaño antes de bajar. */
export const AVG_CLIP_KB = 11;

/**
 * Clips de un módulo: las frases de sus unidades (todas sus partes) y de sus textos (entrada, textos reales y lecturas de las unidades).
 * Para bajar solo lo que se usará sin conexión, en vez de todo el audio (diagnóstico 2026-12-17, H-7; tarea 3.12).
 */
export function moduleTexts(module: { units: string[]; entry_reading: string; extra_readings?: string[] }, pack: {
  course: { units: { id: string; parts: Record<string, string[] | undefined>; readings?: string[] }[] };
  sentences: { id: string; it: string }[]; readings?: { id: string; sentences: { it: string }[] }[];
}): Set<string> {
  const byId = new Map(pack.sentences.map((s) => [s.id, s.it]));
  const units = pack.course.units.filter((u) => module.units.includes(u.id));
  const texts = new Set<string>();
  for (const u of units) for (const ids of Object.values(u.parts)) for (const id of ids ?? []) { const it = byId.get(id); if (it) texts.add(it); }
  const readingIds = new Set([module.entry_reading, ...(module.extra_readings ?? []), ...units.flatMap((u) => u.readings ?? [])]);
  for (const r of pack.readings ?? []) if (readingIds.has(r.id)) for (const s of r.sentences) texts.add(s.it);
  return texts;
}

export async function moduleAudioUrls(texts: Set<string>, base: string = import.meta.env.BASE_URL ?? "/", fetcher: (u: string) => Promise<Response> = (u) => fetch(u)): Promise<string[]> {
  const idx = await fetcher(`${base}audio/index.json`);
  if (!idx.ok) return [];
  return ((await idx.json()) as { id: string; text: string }[]).filter((r) => texts.has(r.text)).map((r) => `${base}audio/tts/${r.id}.mp3`);
}
