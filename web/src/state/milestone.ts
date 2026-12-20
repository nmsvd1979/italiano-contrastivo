import type { ContentPack, PackSentence, Reading, SpeakingTask, Unit } from "../content/load";
import type { Item } from "../generated/item";
import { emptyProgress } from "./course";
import type { UnitProgress } from "./store";
import { recognitionItems, reserveAllItems, rotate } from "./steps";
import { writeItemOf } from "./write";

/**
 * Examen de nivel (fuentes): A1 pondera 35 % léxico / 65 % gramática en las 40 preguntas de reconocimiento. Desde 2026-11-23 suma
 * producción (12 frases escritas desde el español, sin «mi versión también es correcta»), escucha (6 dictados), lectura de textos NO vistos
 * (una lectura y un horario, sin traducción) y una tarea oral
 * autoevaluada con rúbrica. Se aprueba con ≥65 % global y ≥60 % en cada parte (con 2 opciones, adivinar da 50 %: por eso el reconocimiento
 * mezcla elegir, completar y ordenar), y la parte oral exige cumplir la mitad de la rúbrica. A2 suma un texto propio de 70–90 palabras.
 */
export type Part = "lex" | "gram" | "write" | "listen" | "read";
/** Tamaño del examen de cada nivel. `min` = preguntas mínimas por parte para que la parte cuente: una parte con menos no se aprueba sola (A1 no exige mínimos: se mantiene como estaba). */
export type HitoSize = { lex: number; total: number; write: number; listen: number; listenWords: number; writeWords: number; min: Partial<Record<Part, number>>; /** Texto propio: entre `min` y `max` palabras (solo A2; A1 no lo pide). */ text?: { min: number; max: number } };
const SIZES: Record<string, HitoSize> = {
  A1: { lex: 0.35, total: 40, write: 12, listen: 6, listenWords: 9, writeWords: 10, min: {} },
  // A2 sigue el examen CILS A2: más escucha (dos escuchas de examen además de los dictados) y producción de frases con passato prossimo e imperfetto.
  A2: { lex: 0.25, total: 40, write: 14, listen: 6, listenWords: 12, writeWords: 12, min: { lex: 8, gram: 24, write: 12, listen: 14, read: 12 }, text: { min: 70, max: 90 } },
};
export const hitoOf = (level: string): HitoSize => SIZES[level] ?? SIZES.A1;
export const HITO = { A1: { lex: SIZES.A1.lex, total: SIZES.A1.total }, WRITE: SIZES.A1.write, LISTEN: SIZES.A1.listen, PASS_GLOBAL: 0.65, PASS_PART: 0.6, PASS_ORAL: 0.5, /** Errores típicos que el detector puede dejar en el texto final (con más, no cuenta: se corrige y se vuelve a revisar). */ TEXT_MAX_ERRORS: 2 } as const;
export const partOf = (u: Unit): Part => (u.codes[0].startsWith("ERR_VOC_") ? "lex" : "gram");
export const hitoId = (level: string) => `hito:${level}`;

export type MilestoneItems = { items: Item[]; parts: Part[] };

/** Unidades del nivel en el orden de la ruta: las de sus módulos si el nivel tiene módulos (una unidad sin módulo no se ofrece), si no, las que declaran el nivel. */
export function levelUnits(pack: ContentPack, level: string): Unit[] {
  const inModules = new Set((pack.course.modules ?? []).filter((m) => m.level === level).flatMap((m) => m.units));
  return inModules.size ? pack.course.units.filter((u) => inModules.has(u.id)) : pack.course.units.filter((u) => u.level === level);
}

/** Tipos de pregunta que se turnan entre unidades: completar y ordenar no se aciertan adivinando; elegir entre 2 sí (50 %), por eso es solo un tercio. */
const MIX = ["cloze", "reorder", "choice_l1_distractor"] as const;
const sentenceOf = (i: Item) => (i as { sentence_id?: string }).sentence_id ?? "";

/**
 * Los ejercicios de una unidad en el orden en que se toman: cada vuelta toca un tipo distinto (según la unidad `k` y la vuelta), siempre de una frase
 * distinta; si no hay del tipo que toca, el más parecido que no se acierte adivinando. `attempt` gira los candidatos para que un reintento no repita las mismas frases.
 */
export function mixedPool(cands: Item[], k: number, attempt: number): Item[] {
  const left = rotate(cands, attempt);
  const seen = new Set<string>();
  const out: Item[] = [];
  for (let r = 0; left.length && r < 12; r++) {
    const want = MIX[(k + r) % MIX.length];
    // Si no hay del tipo que toca, primero el otro tipo que no se acierta adivinando y solo al final elegir (de ordenar casi no hay en el contenido).
    const prefer = want === "choice_l1_distractor" ? [want, "cloze", "reorder"] : [want, ...MIX.filter((t) => t !== want && t !== "choice_l1_distractor"), "choice_l1_distractor"];
    let idx = -1;
    for (const t of prefer) { idx = left.findIndex((x) => x.type === t && !seen.has(sentenceOf(x))); if (idx >= 0) break; }
    if (idx < 0) idx = left.findIndex((x) => !seen.has(sentenceOf(x)));
    if (idx < 0) break;
    const [it] = left.splice(idx, 1);
    out.push(it);
    seen.add(sentenceOf(it));
  }
  return out;
}

/** Elige ítems de las pruebas de las unidades del nivel, de a uno por unidad y por vuelta, respetando la ponderación. */
export function milestoneItems(pack: ContentPack, level = "A1", attempt = 0): MilestoneItems {
  const size = hitoOf(level);
  const units = levelUnits(pack, level);
  const want = { lex: Math.round(size.total * size.lex), gram: size.total - Math.round(size.total * size.lex) };
  const out: MilestoneItems = { items: [], parts: [] };
  for (const part of ["gram", "lex"] as const) {
    const all = units.filter((u) => partOf(u) === part).map((u, k) => mixedPool([...reserveAllItems(u, pack), ...recognitionItems(u, pack)], k, attempt)).filter((p) => p.length);   // primero frases de la reserva (que no viste practicando)
    // Si hay más unidades que preguntas, se toman unidades repartidas a lo largo de TODA la ruta (no solo las primeras); si hay menos, se da otra vuelta.
    const pools = all.length > want[part] ? Array.from({ length: want[part] }, (_, i) => all[Math.floor(((i + 0.5) * all.length) / want[part])]) : all;
    for (let round = 0; out.parts.filter((p) => p === part).length < want[part] && round < 12; round++) {
      let added = false;
      for (const pool of pools) {
        if (out.parts.filter((p) => p === part).length >= want[part]) break;
        const it = pool[round];
        if (it) { out.items.push(it); out.parts.push(part); added = true; }
      }
      if (!added) break;
    }
  }
  // Relato de examen (cloze_text, `exam: true`): uno por intento, cuenta como gramática (passato prossimo / imperfetto). Los relatos de práctica no entran aquí.
  const relatos = pack.readingItems?.[`hito:${level}:relatos`] ?? [];
  if (relatos.length) { out.items.push(relatos[attempt % relatos.length]); out.parts.push("gram"); }
  return out;
}

/** Elige `n` unidades repartidas por toda la ruta del nivel (no solo las primeras); `shift` desplaza la elección para no coincidir con otra parte. */
const spreadUnits = (units: Unit[], n: number, shift = 0.5): Unit[] =>
  units.length <= n ? units : Array.from({ length: n }, (_, i) => units[Math.min(units.length - 1, Math.floor(((i + shift) * units.length) / n))]);

/** Producción: una frase por unidad, escrita desde el español, de las reservadas de la prueba y distinta de las que ya salieron como reconocimiento. */
export function milestoneWriteItems(pack: ContentPack, level = "A1", used: Set<string> = new Set(), attempt = 0): Item[] {
  const sentences = new Map(pack.sentences.map((s) => [s.id, s]));
  const size = hitoOf(level);
  const units = levelUnits(pack, level).filter((u) => u.productive !== false);   // lo que solo se reconoce no se pide escrito
  const out: Item[] = [];
  for (const u of spreadUnits(units, size.write, 0.5)) {
    const s = [...rotate(u.parts.reserva ?? [], attempt), ...rotate(u.parts.prueba, attempt)].map((id) => sentences.get(id)).find((x): x is PackSentence => !!x && !used.has(x.id) && x.it.split(/\s+/).length <= size.writeWords);
    if (s) { out.push(writeItemOf(s, u.codes[0])); used.add(s.id); }
  }
  return out;
}

/** Escucha: dictados de oraciones de «Escucha» de unidades repartidas (otras unidades y otras frases que las de producción). */
export function milestoneListenSentences(pack: ContentPack, level = "A1", used: Set<string> = new Set()): PackSentence[] {
  const sentences = new Map(pack.sentences.map((s) => [s.id, s]));
  const out: PackSentence[] = [];
  const size = hitoOf(level);
  for (const u of spreadUnits(levelUnits(pack, level), size.listen, 0.15)) {
    const s = u.parts.escucha.map((id) => sentences.get(id)).find((x): x is PackSentence => !!x && !!x.audio && !used.has(x.id) && x.it.split(/\s+/).length <= size.listenWords);
    if (s) { out.push(s); used.add(s.id); }
  }
  return out;
}

/** Lecturas NO vistas del examen (ninguna unidad las usa): un texto y un documento, sin traducción. */
export const milestoneReadings = (pack: ContentPack, level = "A1"): Reading[] =>
  (pack.readings ?? []).filter((r) => r.exam && !r.listen && r.level === level).sort((a, b) => a.id.localeCompare(b.id));

/** Comprensión auditiva: diálogos de examen que solo se escuchan (el texto no se ve) y se responden con preguntas. Cuentan en la parte «escuchar». */
export const milestoneListening = (pack: ContentPack, level = "A1"): Reading[] =>
  (pack.readings ?? []).filter((r) => r.exam && r.listen && r.level === level).sort((a, b) => a.id.localeCompare(b.id));

/** Tarea oral del hito: una del nivel que cambia con cada intento (se autoevalúa con su rúbrica). */
export const milestoneOralTask = (pack: ContentPack, level = "A1", attempt = 0): SpeakingTask | undefined => {
  const tasks = (pack.speaking?.tasks ?? []).filter((t) => t.level === level);
  return tasks.length ? tasks[attempt % tasks.length] : undefined;
};

export function scoreMilestone(parts: Part[], answers: boolean[], level = "A1") {
  const tally = (p: Part) => ({ correct: answers.filter((a, i) => a && parts[i] === p).length, total: parts.filter((x) => x === p).length });
  const lex = tally("lex"), gram = tally("gram"), write = tally("write"), listen = tally("listen"), read = tally("read");
  const total = answers.length ? answers.filter(Boolean).length / answers.length : 0;
  const need = hitoOf(level).min;
  const partOk = (t: { correct: number; total: number }, part: Part) => t.total >= (need[part] ?? 0) && (t.total ? t.correct / t.total : 1) >= HITO.PASS_PART;   // sin el mínimo de preguntas, la parte no se aprueba sola
  const passed = total >= HITO.PASS_GLOBAL && partOk(lex, "lex") && partOk(gram, "gram") && partOk(write, "write") && partOk(listen, "listen") && partOk(read, "read");
  return { lex, gram, write, listen, read, total, passed };
}

/** Consignas del texto propio (A2): una distinta por intento. Piden lo que el nivel debe poder hacer: contar en pasado y describir. */
const TEXT_PROMPTS: Record<string, string[]> = {
  A2: [
    "Cuenta cómo fue tu último fin de semana o un viaje: qué hiciste, con quién estuviste y cómo era el lugar. Usa el passato prossimo para lo que hiciste y el imperfetto para describir.",
    "Escríbele a un amigo italiano cómo era tu casa o tu barrio cuando eras pequeño/a y qué hacías allí. Cierra contando qué haces ahora.",
    "Cuenta un día que te salió muy bien o muy mal: qué pasó, qué decidiste hacer y cómo terminó.",
  ],
};
export const milestoneTextPrompt = (level = "A1", attempt = 0): string | undefined => {
  const list = TEXT_PROMPTS[level];
  return hitoOf(level).text && list ? list[attempt % list.length] : undefined;
};
/** Rúbrica del texto (autoevaluación), inspirada en los criterios de las pruebas CILS (adecuación, coherencia, léxico, corrección); no es la rúbrica oficial. */
export const TEXT_RUBRIC_ES = [
  "Respondí a todo lo que pedía la consigna: no me quedé a medias.",
  "Las frases se conectan entre sí (e, ma, perché, poi, quando) y se entiende la historia.",
  "Usé palabras en italiano que conozco, sin dejar palabras en español.",
  "Revisé los verbos (sono / ho + participio, imperfetto) y los artículos antes de terminar.",
];
export type TextResult = { words: number; errors: number; checked: number; total: number };
/** El texto cuenta si tiene las palabras pedidas, no deja más de 2 errores típicos detectados y cumples la mitad de la rúbrica. */
export const textPassed = (r: TextResult, level = "A1"): boolean => {
  const t = hitoOf(level).text;
  return !!t && r.words >= t.min && r.errors <= HITO.TEXT_MAX_ERRORS && r.total > 0 && r.checked / r.total >= HITO.PASS_ORAL;
};

/** La parte oral es autoevaluación: se pasa cumpliendo la mitad de la rúbrica. */
export const oralPassed = (checked: number, total: number): boolean => total > 0 && checked / total >= HITO.PASS_ORAL;

export const milestoneProgress = (prev: UnitProgress | undefined, level: string, score: number, passed: boolean, now: Date): UnitProgress => {
  const p = prev ?? emptyProgress(hitoId(level));
  return { ...p, tries: (p.tries ?? 0) + 1, testBest: Math.max(p.testBest ?? 0, score), completed: passed || p.completed, completedAt: passed && !p.completed ? now.toISOString() : p.completedAt };
};

/** El examen se abre al completar todas las unidades del nivel (las de sus módulos, si los tiene) o en modo de prueba. */
export const milestoneOpen = (pack: ContentPack, done: Set<string>, level = "A1", preview = false): boolean =>
  preview || levelUnits(pack, level).every((u) => done.has(u.id));
