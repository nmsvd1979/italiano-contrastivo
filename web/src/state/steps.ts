import { synonymsOf } from "./synonyms";
import type { ContentPack, PackSentence, Unit } from "../content/load";
import type { Item } from "../generated/item";
import type { StepId } from "./store";
import type { Kind, Samples } from "./timing";
import { estimateSeconds } from "./timing";

import { DILO_SECONDS, TARGET_MINUTES } from "./targets";
import { askGloss } from "./words";
import { writeItemOf } from "./write";

export const PRACTICE_TARGET_SECONDS = TARGET_MINUTES.practica * 60; // cada tanda de práctica
/** Presupuesto de cada bloque de la sesión de las fuentes (segundos): lectura 7 min, voz 8 min. */
export const LECTURA_SECONDS = 7 * 60;
export const VOZ_SECONDS = TARGET_MINUTES.escucha * 60;
export const DICTATIONS_IN_VOICE = 6;
/** Frases para repetir en voz alta (sombreo): pocas. Nadie corrige la pronunciación y el dictado es lo que más rinde en este paso; la fluidez se entrena en el módulo. */
export const SHADOWS_IN_VOICE = 6;
export const TEST_ITEMS = 10;
/** Ejercicios de una tanda de práctica. Eran hasta 40 (≈ 22 de mediana, más 15 huecos antes y otra tanda igual después): docs/loop/ronda-00.md. */
export const PRACTICE_MAX = 12;
/** Dictados que van dentro de la práctica de la lección (el bloque de 6 dictados y 6 repeticiones pasó a práctica extra). */
export const DICTATIONS_IN_PRACTICE = 3;

export const kindOf = (item: Item): Kind =>
  item.type === "choice_l1_distractor" ? "choice" : item.type === "cloze" ? "cloze" : item.type === "reorder" ? "reorder" : "translate";

const sentenceIndex = (pack: ContentPack) => new Map(pack.sentences.map((s) => [s.id, s]));
const unitItems = (unit: Unit, pack: ContentPack, sentenceIds: string[]): Map<string, Item[]> => {
  const wanted = new Set(sentenceIds);
  const map = new Map<string, Item[]>(sentenceIds.map((id) => [id, []]));
  for (const it of pack.itemsByCode[unit.codes[0]] ?? []) {
    const sid = (it as Item & { sentence_id?: string }).sentence_id;
    if (sid && wanted.has(sid)) map.get(sid)!.push(it);
  }
  return map;
};
/** La forma que la lección enseña en cada frase: la respuesta de su ejercicio de completar. */
const targetOf = (items: Item[] | undefined): string | undefined => {
  const gap = items?.find((x) => x.type === "cloze") as { answers?: string[] } | undefined;
  return gap?.answers?.[0];
};
/** Lo que la lección enseña dentro de una frase: la palabra que se pregunta y, en vocabulario, las de su lista. Para corregir los dictados. */
export const taughtIn = (unit: Unit, pack: ContentPack) => (s: PackSentence): { codes: string[]; words: string[] } =>
  ({ codes: unit.codes, words: [targetOf(unitItems(unit, pack, [s.id]).get(s.id)) ?? pack.testTargets?.[`${unit.codes[0]}|${s.id}`], ...(isVocab(unit) ? unit.words!.map((w) => w.form) : [])].filter((w): w is string => !!w) });
/** Mínimo de ejercicios de una tanda de práctica aunque haya que repetir oración (unidades con muy pocas frases). */
export const PRACTICE_MIN = 10;
/** Clave para reconocer oraciones casi iguales: sin el pronombre sujeto inicial, sin mayúsculas ni puntuación. */
export const sameSentenceKey = (it: string): string =>
  it.toLowerCase().replace(/[^\p{L}\p{N}'’\s]/gu, "").trim().replace(/^(io|tu|lui|lei|noi|voi|loro)\s+/, "").replace(/\s+/g, " ");
const ORDER: Record<string, number> = { choice_l1_distractor: 0, cloze: 1, reorder: 2, translate_es_it: 3 };

/**
 * Práctica: da vueltas por las oraciones de la unidad; en cada vuelta toma un tipo de ejercicio distinto por oración
 * (elección → hueco → orden) hasta llegar al tiempo objetivo. Sin repetir ítems.
 */
export function practiceItems(unit: Unit, pack: ContentPack, samples: Samples = {}, targetSeconds = PRACTICE_TARGET_SECONDS, part: 1 | 2 = 1, order: PracticeOrder = "trenzado"): Item[] {
  const sentences = sentenceIndex(pack);
  // Dos oraciones casi iguales («Io ho uno zio ricco» / «Ho uno zio ricco») cuentan como una: se practica solo la primera.
  const seenText = new Set<string>();
  const distinct = unit.parts.practica.filter((id) => { const k = sameSentenceKey(sentences.get(id)?.it ?? id); if (seenText.has(k)) return false; seenText.add(k); return true; });
  // Las oraciones de «Descubre» ya se vieron dos veces (leerlas y reconstruirlas): en la práctica van al final de cada vuelta, para que la tanda empiece por frases nuevas.
  const seen = new Set(unit.parts.descubre);
  const practica = [...distinct.filter((id) => !seen.has(id)), ...distinct.filter((id) => seen.has(id))];
  const bySentence = unitItems(unit, pack, practica);
  if (unit.productive === false) {
    // Lo que solo se reconoce (futuro, «ne», «ci», fórmulas de Lei) no se pide escribir: ni la frase entera ni la forma en un hueco.
    // Antes la ficha decía «solo reconocer» y la práctica hacía producir (diagnóstico 2026-12-17, C-3). Quedan elegir y ordenar.
    for (const [id, list] of bySentence) bySentence.set(id, list.filter((x) => x.type !== "cloze"));
  } else {
    for (const [id, list] of bySentence) { const sen = sentences.get(id); if (sen) list.push(writeItemOf(sen, unit.codes[0], targetOf(list) ?? pack.testTargets?.[`${unit.codes[0]}|${id}`])); } // producir: escribir la frase entera desde el español
  }
  for (const list of bySentence.values()) list.sort((a, b) => (ORDER[a.type ?? ""] ?? 9) - (ORDER[b.type ?? ""] ?? 9));
  // Secuencia completa: en cada vuelta cada oración aporta un tipo distinto (elección → hueco → orden), sin repetir ítems.
  const seq: Item[] = [];
  for (let round = 0; round < 3; round++) {
    for (const [i, id] of practica.entries()) {
      const list = bySentence.get(id) ?? [];
      const it = list[(i + round) % Math.max(1, list.length)];
      if (it && !seq.includes(it)) seq.push(it);
    }
  }
  // Al final van los ejercicios del texto de la lectura de la unidad (traducir, ordenar, completar), que completan la tanda 2 si el corpus no alcanza.
  const rid = unit.readings?.[0];
  const fromReading = [...(rid ? pack.readingItems?.[`${unit.id}:${rid}`] ?? [] : [])].sort((a, b) => (ORDER[a.type ?? ""] ?? 9) - (ORDER[b.type ?? ""] ?? 9));
  const mixed = fromReading.filter((_, i) => i % 3 === 0).concat(fromReading.filter((_, i) => i % 3 !== 0));
  for (const it of mixed) if (!seq.includes(it)) seq.push(it);
  // Relatos con huecos (passato prossimo o imperfetto): ejercicio propio de la unidad; no pasan por el repaso espaciado.
  // Se intercalan (uno cada ≈12 ejercicios, desde el 8.º) para que salgan en las tandas y no queden al final de la secuencia.
  (pack.readingItems?.[`${unit.id}:relatos`] ?? []).forEach((it, k) => { if (!seq.includes(it)) seq.splice(Math.min(seq.length, 8 + k * 12), 0, it); });
  // La tanda 1 toma ítems hasta el tiempo objetivo; la tanda 2 sigue donde terminó la 1 (otras frases u otros tipos).
  // Una tanda no repite oración: se corta cuando la siguiente ya salió en ella (con un mínimo, para unidades con pocas frases). La misma
  // oración vuelve en la tanda siguiente con OTRO tipo de ejercicio. Antes una tanda de 40 traía cada frase dos o tres veces seguidas.
  const sid = (it: Item) => (it as Item & { sentence_id?: string }).sentence_id;
  const take = (from: number): Item[] => {
    const out: Item[] = [];
    const used = new Set<string>();
    let seconds = 0;
    for (let i = from; i < seq.length && seconds < targetSeconds && out.length < PRACTICE_MAX; i++) {
      const id = sid(seq[i]);
      if (id && used.has(id) && out.length >= PRACTICE_MIN) break;
      if (id) used.add(id);
      out.push(seq[i]);
      seconds += estimateSeconds(kindOf(seq[i]), samples);
    }
    return out;
  };
  const first = take(0);
  const chosen = part === 1 ? first : take(first.length);
  // Toda tanda pide escribir alguna frase entera: si por azar no tocó, entra una que no salga en la otra tanda, en lugar del último de elegir.
  const isWrite = (it: Item) => it.type === "translate_es_it";
  if (unit.productive !== false && !chosen.some(isWrite)) {
    const other = part === 1 ? take(first.length) : first;
    const w = seq.find((it) => isWrite(it) && !other.includes(it) && !chosen.some((c) => sid(c) === sid(it)));
    const at = chosen.map((it) => it.type).lastIndexOf("choice_l1_distractor");
    if (w && at >= 0) chosen[at] = w;
  }
  return arrangePractice(chosen, order);
}

export type PracticeOrder = "bloques" | "trenzado";
/**
 * Orden de una tanda. «bloques»: todos los de elegir, luego todos los huecos, luego ordenar y al final escribir (como era). «trenzado»:
 * igual de menos a más, pero alternando dos tipos vecinos (elegir/hueco en la primera mitad, ordenar/escribir en la segunda), para que no
 * salgan más de dos ejercicios iguales seguidos. Se midieron los dos caminos en la ronda 1 del loop (docs/loop/ronda-01.md).
 */
export function arrangePractice(items: Item[], order: PracticeOrder = "trenzado"): Item[] {
  const rank = (it: Item) => ORDER[it.type ?? ""] ?? 9;
  const sorted = items.map((it, i) => ({ it, i })).sort((a, b) => rank(a.it) - rank(b.it) || a.i - b.i).map((x) => x.it);
  if (order === "bloques") return sorted;
  const tier = (lo: number, hi: number) => sorted.filter((it) => rank(it) >= lo && rank(it) <= hi);
  const braid = (a: Item[], b: Item[]) => { const out: Item[] = []; for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) out.push(a[i]); if (b[i]) out.push(b[i]); } return out; };
  return [...braid(tier(0, 0), tier(1, 1)), ...braid(tier(2, 2), tier(3, 3)), ...tier(4, 99)];
}

/** Práctica de la lección según las veces que se intentó la prueba: tras reprobar se practica con otras frases u otro tipo de ejercicio, no con los mismos en el mismo orden. */
export function lessonPractice(unit: Unit, pack: ContentPack, tries = 0, failed: string[] = []): Item[] {
  if (failed.length) {
    // Primero lo que falló en la prueba, completando y ordenando; luego el resto de la tanda. La prueba que sigue usa otras frases.
    const own = unitItems(unit, pack, failed);
    const of = (type: string) => failed.flatMap((id) => (own.get(id) ?? []).find((x) => x.type === type) ?? []).slice(0, 3), fill = of("cloze"), order = of("reorder");
    const rest = lessonPractice(unit, pack, tries).filter((x) => !fill.includes(x) && !order.includes(x)).slice(-Math.max(1, PRACTICE_MAX - fill.length - order.length));
    // La tanda va de fácil a difícil: se recorta por el principio (elegir). Cortando el final se perdían siempre los de escribir la frase entera (docs/loop/ronda-08-profesor.md, menor 8).
    // Entre completar una frase y ordenarla van otras: seguidas, la segunda se contestaba copiando la primera (docs/loop/ronda-14-principiante.md, menor 10).
    return [...fill, ...rest.slice(0, 3), ...order, ...rest.slice(3)];
  }
  if (tries % 2 === 0) return practiceItems(unit, pack);
  const other = practiceItems(unit, pack, {}, undefined, 2);
  return other.length >= PRACTICE_MIN ? other : practiceItems(unit, pack);
}

/** Dictados de la práctica de la lección: las primeras frases de escucha de la unidad. */
/** Al repetir la práctica tras fallar la prueba salen otros: ya se sabían de memoria (docs/loop/ronda-12-principiante.md, menor 3). */
export const practiceDictations = (unit: Unit, pack: ContentPack, tries = 0): PackSentence[] => rotate(dictationSentences(unit, pack), tries * DICTATIONS_IN_PRACTICE).slice(0, DICTATIONS_IN_PRACTICE);

/** Palabras sueltas que completan la prueba de una lección de vocabulario. */
export const TEST_WORDS = 4;
const isVocab = (unit: Unit) => unit.codes[0].startsWith("ERR_VOC_") && !!unit.words?.length;
const plain = (t: string) => t.toLowerCase().replace(/\([^)]*\)/g, "").trim();
/** La aclaración entre paréntesis manda: «estadounidense (femenino)» pide «americana», no «americano» (barrido de la ronda 8). «Otra forma de tra» no distingue nada. */
const aside = (t: string) => t.toLowerCase().match(/\(([^)]*)\)/)?.[1] ?? "";
const sameGloss = (asked: string, other: string) => plain(asked) === plain(other) && (!aside(asked) || /otra forma/.test(aside(asked)) || aside(asked) === aside(other));
type Word = NonNullable<Unit["words"]>[number];
const withArticle = (w: Word) => (w.art ? `${w.art}${w.art.endsWith("'") ? "" : " "}${w.form}` : w.form);
/** Una palabra de la lección, para escribirla desde el español. */
const wordItem = (unit: Unit, w: Word): Item => ({
  id: `word_${unit.id}_${w.form}`, type: "translate_es_it", source_es: askGloss(w.gloss ?? ""), requires_server: false, review_status: "validated", target_error_codes: [unit.codes[0]],
  accepted_it: [...new Set(unit.words!.filter((x) => sameGloss(w.gloss!, x.gloss ?? "")).sort((a, b) => Number(b === w) - Number(a === w)).flatMap((x) => [withArticle(x), x.form])), ...synonymsOf(w.form)],
} as unknown as Item);
/**
 * Lo que la regla de una lección de vocabulario anuncia: primero las palabras de su frase principal («burro» es mantequilla) y luego una por fila de
 * la tabla. Sin esto se aprobaba la comida sin haber escrito nunca «burro» ni «torta» (docs/loop/ronda-12-principiante.md, I1).
 */
export function ruleWords(unit: Unit): { lead: Word[]; rows: Word[] } {
  if (!isVocab(unit) || !unit.card || unit.productive === false) return { lead: [], rows: [] };
  const tokens = (t: string) => t.toLowerCase().normalize("NFC").match(/\p{L}+/gu) ?? [], byForm = (t: string) => unit.words!.find((w) => w.gloss && w.form.toLowerCase() === t);
  const pick = (texts: string[]) => [...new Set(texts.map(byForm).filter((w): w is Word => !!w))];
  const lead = pick([...(unit.card.lead ?? "").matchAll(/«([^»]+)»/g)].flatMap((m) => tokens(m[1]))).filter((w) => w.form.length > 2);
  const rows = unit.card.rows.map((r) => pick(tokens(r[1] ?? "")).find((w) => !lead.includes(w))).filter((w): w is Word => !!w);
  return { lead, rows: [...new Set(rows)] };
}
const ruleCache = new WeakMap<Unit, Item[]>();
/** Para «Prueba la regla»: las palabras de la regla, escritas desde el español. Siempre la misma lista para la misma lección: si cambiara, el paso empezaría de nuevo. */
export function ruleItems(unit: Unit): Item[] {
  let hit = ruleCache.get(unit);
  if (!hit) { const { lead, rows } = ruleWords(unit); hit = [...lead, ...rows].map((w) => wordItem(unit, w)); ruleCache.set(unit, hit); }
  return hit;
}
/** Palabras de la lección que ninguna frase de la prueba pide: se preguntan sueltas («de nada» → prego). Las de la regla van siempre (hasta dos); las demás cambian en cada intento. */
function testWords(unit: Unit, asked: Item[], tries: number): Item[] {
  if (!isVocab(unit)) return [];
  const used = new Set(asked.map((x) => ((x as { target?: string }).target ?? "").toLowerCase()));
  const same = (w: Word) => plain(askGloss(w.gloss!)).replace(/^(?:el|la|los|las)\s+/, "") === w.form.toLowerCase();   // «internet» = internet: escribirla no prueba nada (docs/loop/ronda-12-profesor.md, menor 14)
  const free = unit.words!.filter((w) => w.gloss && !used.has(w.form.toLowerCase()) && !same(w));
  // «Arrabbiato» suelta y «arrabbiata» en una frase es preguntar dos veces lo mismo, si quedan otras (docs/loop/ronda-15-profesor.md, menor 12).
  const root = (s: string) => s.toLowerCase().replace(/[aeio]$/, ""), roots = new Set([...used].map(root)), apart = free.filter((w) => !roots.has(root(w.form))), left = apart.length >= TEST_WORDS ? apart : free;
  const key = ruleWords(unit).lead.filter((w) => left.includes(w)), always = rotate(key, tries * 2).slice(0, 2), rest = left.filter((w) => !always.includes(w));
  // Cada versión avanza de a una tanda por su lista: antes saltaba de a dos y la mitad de las palabras no se preguntaba nunca.
  const n = TEST_WORDS - always.length, from = Math.floor(tries / 2) * n + (tries % 2) * Math.max(n, Math.ceil(rest.length / 2));
  return [...always, ...rotate(rest, from).slice(0, n)].map((w) => wordItem(unit, w));
}
/** De quién habla un verbo, por su final. Solo reparte las frases de la prueba: no juzga nada. */
const personish = (w: string): string => (/(?:no|bbero)$/.test(w) ? "loro" : /mo$/.test(w) ? "noi" : /(?:[aei]te|este)$/.test(w) ? "voi" : /(?:i|sti)$/.test(w) && !/rei$/.test(w) ? "tu" : /(?:[aeèà]|bbe)$/.test(w) ? "lui" : "io");
/** La familia de una forma («ho dormito», «è arrivato», «dormivo», «il mio»): el segundo intento de «trama y fondo» pedía el imperfecto en siete de ocho (docs/loop/ronda-22-profesor.md, I4). */
const family = (form: string): string => (/^gli(?: h|$)/.test(form) ? "gli" : /^(?:lo|la|li)$|^l'? ?h/.test(form) ? "lo" : /^(?:(?:mi|ti|si|ci|vi|gli|le|lo|la|ne|l')\s*)?(?:ho|hai|ha|abbiamo|avete|hanno)(?: |$)/.test(form) ? "avere" : /^(?:(?:mi|ti|si|ci|vi|gli|le)\s)?(?:sono|sei|è|siamo|siete)(?: |$)/.test(form) ? "essere" : /^(?:il|lo|la|i|gli|le|l') ?\p{L}/u.test(form) ? "art" : /(?:v[oia]|vamo|vate|vano)$|^er[oia]$/.test(form) ? "impf" : "otra");
/**
 * Las `n` frases más variadas, respetando el orden dado cuando empatan: la segunda versión de la prueba eran ocho «voglio» o ocho «bisogno», y no medía la
 * lección (docs/loop/ronda-18-profesor.md, I3). Cuenta la forma preguntada, luego la persona y la raíz. De `old` (ya vistas) entra la mitad como mucho, si alcanza.
 */
export function varied(ids: string[], formOf: (id: string) => string, n: number, old: ReadonlySet<string> = new Set()): string[] {
  const out: string[] = [], seen = new Map<string, number>(), left = [...new Set(ids)], keys = (id: string) => { const f = formOf(id).toLowerCase(), w = f.split(" ").at(-1)!; return [["f:" + f, 4], ["p:" + personish(w), 1], ["r:" + f.slice(0, 2), 1], ["k:" + family(f), 2]] as const; };
  const fresh = left.filter((id) => !old.has(id)).length, maxOld = Math.max(Math.floor(n / 2), n - fresh);
  while (out.length < n && left.length) {
    const usedOld = out.filter((id) => old.has(id)).length, can = usedOld >= maxOld ? left.filter((id) => !old.has(id)) : left;
    if (!can.length) break;
    const cost = (id: string) => keys(id).reduce((s, [k, w]) => s + (seen.get(k) ?? 0) * w, old.has(id) ? 0.5 : 0);
    const best = can.reduce((a, b) => (cost(b) < cost(a) ? b : a));
    out.push(best); left.splice(left.indexOf(best), 1);
    for (const [k] of keys(best)) seen.set(k, (seen.get(k) ?? 0) + 1);
  }
  return out;
}
/**
 * Prueba de la unidad: escribir en italiano frases que no están en la práctica, desde el español. Sin opciones: no se puede acertar adivinando.
 * En vocabulario se suman palabras sueltas. En los intentos impares (tras reprobar) usa otras frases, las últimas de la lista de práctica, que
 * no salen en las tandas: con las mismas se aprobaba de memoria (docs/loop/ronda-02-principiante.md, I4).
 */
export function testItems(unit: Unit, pack: ContentPack, tries = 0): Item[] {
  if (unit.productive === false) return recognitionItems(unit, pack);   // lo que solo se reconoce (lecciones [A]) se prueba eligiendo, no escribiendo
  const idx = sentenceIndex(pack);
  let ids = unit.parts.prueba;
  if (tries % 2 === 1) {
    const practised = new Set([...practiceItems(unit, pack), ...practiceItems(unit, pack, {}, undefined, 2)].map((x) => (x as { sentence_id?: string }).sentence_id));
    const spare = unit.parts.practica.filter((id) => !practised.has(id) && !unit.parts.descubre.includes(id)).reverse();
    // Si la práctica usó casi todas, hasta la mitad vuelve de las que solo se eligieron, completaron u ordenaron: con las mismas ocho se aprobaba de memoria (docs/loop/ronda-12-principiante.md, menor 2).
    const written = new Set([...practiceItems(unit, pack), ...practiceItems(unit, pack, {}, undefined, 2)].filter((x) => x.type === "translate_es_it").map((x) => (x as { sentence_id?: string }).sentence_id));
    const again = unit.parts.practica.filter((id) => !spare.includes(id) && !written.has(id) && !unit.parts.descubre.includes(id) && !ids.includes(id));
    const all = [...spare, ...again, ...[...ids].reverse()], of = unitItems(unit, pack, all), first = (id: string) => idx.get(id)?.it.split(/[\s']/)[0] ?? "";
    const form = (id: string) => targetOf(of.get(id)) ?? pack.testTargets?.[`${unit.codes[0]}|${id}`], known = all.filter(form);
    ids = varied(known.length >= ids.length * 2 ? known : all, (id) => form(id) ?? first(id), ids.length, new Set([...again, ...ids]));
  }
  const own = unitItems(unit, pack, ids);
  const sentences = ids.map((id) => idx.get(id)).filter((x): x is PackSentence => !!x).map((x) => writeItemOf(x, unit.codes[0], targetOf(own.get(x.id)) ?? pack.testTargets?.[`${unit.codes[0]}|${x.id}`]));
  return [...testWords(unit, sentences, tries), ...sentences];
}

const reservedCache = new WeakMap<object, Set<string>>();
/** Ids de las frases reservadas de todas las unidades: no deben salir en ningún repaso ni refuerzo (el Cierre y el hito las presentan como no vistas). */
export function reservedIds(course: { units: Unit[] } | undefined): Set<string> {
  if (!course) return new Set();
  let ids = reservedCache.get(course);
  if (!ids) { ids = new Set(course.units.flatMap((u) => u.parts.reserva ?? [])); reservedCache.set(course, ids); }
  return ids;
}
/** Quita de una lista de ejercicios los que son de una frase reservada. */
export const withoutReserve = (items: Item[], course: { units: Unit[] } | undefined): Item[] => {
  const ids = reservedIds(course);
  return ids.size ? items.filter((i) => !ids.has((i as Item & { sentence_id?: string }).sentence_id ?? "")) : items;
};

/** Gira una lista `k` lugares (para que cada reintento empiece en otra frase). */
export const rotate = <T,>(xs: T[], k: number): T[] => (xs.length ? xs.map((_, i) => xs[(i + k) % xs.length]) : xs);

/** Frases de la reserva (apartadas de la práctica al cargar), para escribirlas desde el español: solo las ven el Cierre y el hito. */
export function reserveItems(unit: Unit, pack: ContentPack): Item[] {
  const idx = sentenceIndex(pack);
  const own = unitItems(unit, pack, unit.parts.reserva ?? []);
  return (unit.parts.reserva ?? []).map((id) => idx.get(id)).filter((x): x is PackSentence => !!x).map((x) => writeItemOf(x, unit.codes[0], targetOf(own.get(x.id)) ?? pack.testTargets?.[`${unit.codes[0]}|${x.id}`]));
}

/** Elección (reconocimiento) de las frases de la reserva. */
export function reserveChoiceItems(unit: Unit, pack: ContentPack): Item[] {
  const bySentence = unitItems(unit, pack, unit.parts.reserva ?? []);
  return [...bySentence.values()].map((list) => list.find((x) => x.type === "choice_l1_distractor")).filter((x): x is Item => !!x);
}

/** Todos los ejercicios (elegir, completar, ordenar) de las frases reservadas de la unidad: el examen de hito mezcla los tipos para que no se pueda aprobar adivinando. */
export function reserveAllItems(unit: Unit, pack: ContentPack): Item[] {
  return [...unitItems(unit, pack, unit.parts.reserva ?? []).values()].flat().filter((i) => i.type === "choice_l1_distractor" || i.type === "cloze" || i.type === "reorder");
}

/** Ítems de reconocimiento de las oraciones reservadas (una elección por oración y huecos/orden para completar 10): ubicación y examen de hito. */
export function recognitionItems(unit: Unit, pack: ContentPack): Item[] {
  const bySentence = unitItems(unit, pack, unit.parts.prueba);
  const out: Item[] = [];
  for (const [id] of [...bySentence]) {
    const choice = bySentence.get(id)!.find((x) => x.type === "choice_l1_distractor");
    if (choice) out.push(choice);
  }
  for (const [id, list] of bySentence) {
    if (out.length >= TEST_ITEMS) break;
    const extra = list.find((x) => x.type === "cloze") ?? list.find((x) => x.type === "reorder");
    if (extra && !out.includes(extra)) out.push(extra);
  }
  for (const [id, list] of bySentence) {
    if (out.length >= TEST_ITEMS) break;
    const extra = list.find((x) => !out.includes(x));
    if (extra) out.push(extra);
  }
  return out.slice(0, TEST_ITEMS);
}

/**
 * Reconstrucción (andamiaje inverso): huecos solo en el punto de divergencia, sobre las oraciones de la unidad, hasta llenar
 * lo que le queda al bloque de lectura (7 min menos las tarjetas y preguntas de «Descubre»). Prefiere hueco, luego orden y elección.
 */
export function reconstructionItems(unit: Unit, pack: ContentPack, samples: Samples = {}): Item[] {
  const t = (k: Kind, n = 1) => estimateSeconds(k, samples) * n;
  const target = LECTURA_SECONDS - (t("notice", unit.parts.descubre.length) + t("choice", 2));
  const order = [...new Set([...unit.parts.descubre, ...unit.parts.escucha, ...unit.parts.practica])];
  const bySentence = unitItems(unit, pack, order);
  const out: Item[] = [];
  let seconds = 0;
  for (const type of ["cloze", "reorder", "choice_l1_distractor"]) {
    for (const id of order) {
      if (seconds >= target || out.length >= 18) break;
      const it = bySentence.get(id)?.find((x) => x.type === type);
      if (it) { out.push(it); seconds += estimateSeconds(kindOf(it), samples); }
    }
  }
  return out;
}

/** Frases para repetir en voz alta: cortas y distintas de las del dictado. */
export function shadowSentences(unit: Unit, pack: ContentPack, n = SHADOWS_IN_VOICE): PackSentence[] {
  const idx = sentenceIndex(pack);
  const heard = new Set(unit.parts.escucha.slice(0, DICTATIONS_IN_VOICE));
  const words = (x: PackSentence) => x.it.split(/\s+/).length;
  return unit.parts.practica.filter((id) => !heard.has(id)).map((id) => idx.get(id)).filter((x): x is PackSentence => !!x && !!x.audio && words(x) <= 9)
    .sort((a, b) => words(a) - words(b)).slice(0, n);
}

export type VoiceItem = { kind: "dictation"; sentence: PackSentence } | { kind: "shadow"; sentence: PackSentence };
/** Bloque «Sonidos y voz»: 6 dictados y hasta 6 frases para repetir en voz alta. */
export function voiceItems(unit: Unit, pack: ContentPack, samples: Samples = {}): VoiceItem[] {
  const dict: VoiceItem[] = dictationSentences(unit, pack).slice(0, DICTATIONS_IN_VOICE).map((sentence) => ({ kind: "dictation", sentence }));
  let seconds = dict.length * estimateSeconds("dictation", samples);
  const out = [...dict];
  for (const sentence of shadowSentences(unit, pack)) {
    if (seconds >= VOZ_SECONDS) break;
    out.push({ kind: "shadow", sentence });
    seconds += estimateSeconds("shadow", samples);
  }
  return out;
}

export const dictationSentences = (unit: Unit, pack: ContentPack): PackSentence[] => {
  const idx = sentenceIndex(pack);
  // Primero las que solo llevan palabras ya vistas: en un dictado no hay ayuda («sbadigliando» en A1; docs/loop/ronda-14-profesor.md, menor 8).
  return unit.parts.escucha.map((id) => idx.get(id)).filter((s): s is PackSentence => !!s).sort((a, b) => Number(!!a.new_words?.length) - Number(!!b.new_words?.length));
};

/** Unidades de sonidos: su «forma errónea» es una grafía armada por el generador (p. ej. «Parighi»), no un error documentado de hispanohablantes. */
export const SOUND_CODES = new Set(["ERR_C_G_PALATAL", "ERR_SC_PALATAL", "ERR_GLI_PALATAL", "ERR_GN_Z_SPELLING", "ERR_CONSONANTE_DOPPIA"]);

export type NoticeCard = { sentence: PackSentence; start: number; end: number; wrong: string };
export const unitSentences = (unit: Unit, pack: ContentPack): PackSentence[] => {
  const idx = sentenceIndex(pack);
  return unit.parts.practica.map((id) => idx.get(id)).filter((x): x is PackSentence => !!x);
};
export const noticeCards = (unit: Unit, pack: ContentPack): NoticeCard[] => {
  const idx = sentenceIndex(pack);
  return unit.divergences.flatMap((d) => {
    const sentence = idx.get(d.id);
    return sentence ? [{ sentence, start: d.start, end: d.end, wrong: d.wrong }] : [];
  });
};

export type MeaningQuestion = { sentence: PackSentence; options: string[]; answer: number };
/**
 * Preguntas de inferencia: «¿qué significa?» con 3 traducciones. Se pregunta por frases de la unidad que NO se acaban de mostrar en
 * «Fíjate» y las dos falsas son traducciones de otras frases tampoco mostradas, las de largo más parecido. Antes las tres opciones eran
 * las traducciones que el alumno acababa de leer: se acertaba por eliminación (diagnóstico 2026-12-17, A-7). Si la unidad no tiene
 * frases de sobra, se pregunta por las tarjetas como antes.
 */
export function meaningQuestions(cards: NoticeCard[], pool: PackSentence[] = [], count = 2): MeaningQuestion[] {
  const shown = new Set(cards.flatMap((c) => [c.sentence.it, c.sentence.es]));
  const fresh = pool.filter((s, k) => !shown.has(s.it) && !shown.has(s.es) && pool.findIndex((x) => x.es === s.es) === k);
  const enough = fresh.length >= count + 2;
  const asked = enough ? fresh.slice(0, count) : cards.slice(0, count).map((c) => c.sentence);
  const source = enough ? fresh.slice(count) : [...cards.map((c) => c.sentence), ...pool];
  return asked.map((sentence, qi) => {
    const others: string[] = [];
    const near = enough ? [...source].sort((a, b) => Math.abs(a.es.length - sentence.es.length) - Math.abs(b.es.length - sentence.es.length)) : source;
    for (const s of near) {
      if (others.length >= 2) break;
      if (s.es !== sentence.es && !others.includes(s.es)) others.push(s.es);
    }
    const options = [...others];
    const answer = (qi + 1) % (others.length + 1);
    options.splice(answer, 0, sentence.es);
    return { sentence, options, answer };
  });
}

/** Lectura asignada a la unidad (si la tiene y el paquete la trae). */
export function readingOf(unit: Unit, pack: ContentPack) {
  return (pack.readings ?? []).find((r) => unit.readings?.includes(r.id));
}

/** Segundos estimados de cada paso de la unidad (la lección cuenta explicación + trigger + sus ítems). */
export function stepSeconds(unit: Unit, step: StepId, pack: ContentPack, samples: Samples = {}): number {
  const t = (k: Kind, n = 1) => estimateSeconds(k, samples) * n;
  const sum = (items: Item[]) => items.reduce((s, it) => s + estimateSeconds(kindOf(it), samples), 0);
  switch (step) {
    case "descubre": return t("notice", unit.parts.descubre.length) + t("choice", 2);   // solo mirar ejemplos y dos preguntas de significado: ya no se escribe antes de la regla
    case "dilo": return DILO_SECONDS;
    case "palabras": return t("flashcard", unit.words?.length ?? 0);
    case "lectura": {
      const r = readingOf(unit, pack);
      return r ? t("notice", r.sentences.length) + t("choice", r.questions.length) : 0; // leer + oír + comprobar cada oración, y responder
    }
    case "capsula": {
      const cap = pack.capsules.find((c) => c.target_error_codes[0] === unit.codes[0]);
      return t("translate") + 20 + (cap?.retrieval.reduce((s, it) => s + estimateSeconds(kindOf(it as Item), samples), 0) ?? 0);
    }
    case "practica": return sum(practiceItems(unit, pack, samples, PRACTICE_TARGET_SECONDS, 1)) + t("dictation", practiceDictations(unit, pack).length);
    case "practica2": return sum(practiceItems(unit, pack, samples, PRACTICE_TARGET_SECONDS, 2));
    case "escucha": return voiceItems(unit, pack, samples).reduce((a, v) => a + estimateSeconds(v.kind, samples), 0);
    case "prueba": return sum(testItems(unit, pack));
  }
}
