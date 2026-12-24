import type { ContentPack, Course } from "../content/load";
import type { Item } from "../generated/item";
import type { DayProgress } from "./store";
import { lastDates } from "./strands";
import { withoutReserve } from "./steps";
import type { PackSentence } from "../content/load";
import { writeItemOf } from "./write";

/** Intentos mínimos de un tema para opinar sobre él, aciertos por debajo de los cuales es «débil» y días que se miran. Valores del proyecto. */
export const WEAK_MIN_ATTEMPTS = 5;
export const WEAK_ACCURACY = 0.8;
export const WEAK_WINDOW_DAYS = 21;
/** Un tema se «cura» al acertarlo: con al menos 5 intentos en la última semana y el 80 % o más a la primera, sale de la lista aunque las 3 semanas sigan bajas. */
export const WEAK_RECENT_DAYS = 7;
/** Una oración respondida bien en los últimos 7 días no vuelve al refuerzo (mientras queden otras). */
export const WEAK_REST_DAYS = 7;

export type WeakSpot = { code: string; unitId: string; title: string; ok: number; n: number; accuracy: number };

/**
 * Lo que más te cuesta: los temas (códigos de error) con peor precisión en el primer intento durante las últimas 3 semanas (contando hoy).
 * Solo se opina de un tema con al menos 5 intentos; un tema sin unidad en el curso se omite. `attempts` es el total de intentos de la ventana
 * y `evaluated` cuántos temas (con unidad) llegaron al mínimo de intentos: juntos distinguen «aún no hay datos» de «no hay temas débiles».
 */
export function weakSpots(days: DayProgress[], course: Course, today: string, max = 3): { spots: WeakSpot[]; attempts: number; evaluated: number } {
  const keep = new Set(lastDates(today, WEAK_WINDOW_DAYS));
  const recentDates = new Set(lastDates(today, WEAK_RECENT_DAYS));
  const totals = new Map<string, { ok: number; n: number }>();
  const recent = new Map<string, { ok: number; n: number }>();
  let attempts = 0;
  for (const d of days) {
    if (!keep.has(d.date)) continue;
    for (const [code, a] of Object.entries(d.attempts ?? {})) {
      if (!a || !Number.isFinite(a.ok) || !Number.isFinite(a.n)) continue;   // datos dañados (copia editada): se ignoran
      const t = totals.get(code) ?? { ok: 0, n: 0 };
      totals.set(code, { ok: t.ok + a.ok, n: t.n + a.n });
      if (recentDates.has(d.date)) { const r = recent.get(code) ?? { ok: 0, n: 0 }; recent.set(code, { ok: r.ok + a.ok, n: r.n + a.n }); }
      attempts += a.n;
    }
  }
  const unitOf = new Map(course.units.map((u) => [u.codes[0], u]));
  const spots: WeakSpot[] = [];
  let evaluated = 0;
  for (const [code, t] of totals) {
    const unit = unitOf.get(code);
    const accuracy = t.n ? t.ok / t.n : 1;
    const r = recent.get(code);
    const cured = !!r && r.n >= WEAK_MIN_ATTEMPTS && r.ok / r.n >= WEAK_ACCURACY;   // lo de esta semana ya va bien: el tema sale
    if (unit && t.n >= WEAK_MIN_ATTEMPTS) evaluated++;
    if (unit && t.n >= WEAK_MIN_ATTEMPTS && accuracy < WEAK_ACCURACY && !cured) spots.push({ code, unitId: unit.id, title: unit.title, ok: t.ok, n: t.n, accuracy });
  }
  spots.sort((a, b) => a.accuracy - b.accuracy || b.n - a.n);
  return { spots: spots.slice(0, max), attempts, evaluated };
}

const TYPES = new Set(["choice_l1_distractor", "cloze", "reorder"]);
const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h; };

/** Ids de ejercicios respondidos bien a la primera en los últimos `WEAK_REST_DAYS` días (para dejarlos descansar). */
export function recentlyRight(days: DayProgress[], today: string): Set<string> {
  const keep = new Set(lastDates(today, WEAK_REST_DAYS));
  const ok = new Set<string>();
  for (const d of days) if (keep.has(d.date)) for (const a of d.answers ?? []) if (a.ok) ok.add(a.id);
  return ok;
}

/**
 * Una tanda de ejercicios de los puntos débiles: reparte por turnos entre ellos (el más débil primero), hasta `max`. UNA sola vez cada
 * oración (si no, la misma frase salía elegida, escrita y ordenada en la misma tanda) y, mientras haya otras, sin las que acertaste esta
 * semana. Tampoco dos frases casi iguales («non può / non possono andare a casa…»), mientras haya otras. Cada tema empieza en una posición que depende de `seed` (la fecha y la hora de la tanda), para que no sea siempre la misma.
 */
export function weakItems(spots: WeakSpot[], pack: Pick<ContentPack, "itemsByCode"> & Partial<Pick<ContentPack, "course" | "sentences">>, seed: string, max = 10, rested: Set<string> = new Set()): Item[] {
  const sentenceOf = (i: Item) => (i as Item & { sentence_id?: string }).sentence_id ?? i.id;
  const pools = spots.map((s) => {
    const all = withoutReserve((pack.itemsByCode[s.code] ?? []).filter((i) => TYPES.has(i.type ?? "")), pack.course);
    const restedSentences = new Set(all.filter((i) => rested.has(i.id)).map(sentenceOf));
    const fresh = all.filter((i) => !restedSentences.has(sentenceOf(i)));
    const base = fresh.length >= 3 ? fresh : all;   // si casi todo está «descansando», se usa todo antes que quedarse sin tanda
    const start = base.length ? hash(`${seed}:${s.code}`) % base.length : 0;
    return [...base.slice(start), ...base.slice(0, start)];
  });
  const out: Item[] = [];
  const seen = new Set<string>();
  const sentences = new Set<string>(), texts = new Map((pack.sentences ?? []).map((s) => [s.id, new Set(s.it.toLowerCase().match(/\p{L}+/gu) ?? [])]));
  const alike = (item: Item) => { const a = texts.get(sentenceOf(item)); return !!a && [...sentences].some((id) => { const b = texts.get(id); if (!b) return false; const both = [...a].filter((w) => b.has(w)).length; return both / (a.size + b.size - both) >= 0.5; }); };
  for (const strict of [true, false]) for (let round = 0; out.length < max && pools.some((p) => round < p.length); round++) {
    for (const p of pools) {
      const item = p[round];
      if (item && !seen.has(item.id) && !sentences.has(sentenceOf(item)) && !(strict && alike(item)) && out.length < max) { seen.add(item.id); sentences.add(sentenceOf(item)); out.push(item); }
    }
  }
  return out;
}

/**
 * Ciclo error → práctica con producción: en el refuerzo, uno de cada dos ejercicios se pide escribiendo la frase entera desde el español.
 * Reconocer el error no basta para dejar de cometerlo (diagnóstico 2026-12-17, J-2; tarea 5.5 del plan).
 */
export function withWriting(items: Item[], sentences: Map<string, PackSentence>): Item[] {
  return items.map((it, i) => {
    const s = i % 2 === 1 ? sentences.get((it as Item & { sentence_id?: string }).sentence_id ?? "") : undefined;
    return s?.es ? (writeItemOf(s, (it as { target_error_codes?: string[] }).target_error_codes?.[0]) as Item) : it;
  });
}
