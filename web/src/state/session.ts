import type { ContentPack, Course, Lexeme } from "../content/load";
import type { Capsule } from "../generated/capsule";
import type { Card } from "../generated/card";
import type { Item } from "../generated/item";
import type { ReviewLog } from "../generated/review-log";
import { score, type CapsuleState } from "./capsuleMachine";
import { currentView, isOptional, summary, type UnitView } from "./course";
import { stageSeconds, stepSeconds } from "./moduleTime";
import { currentModule, moduleViews, type ModuleStepId, type ModuleView } from "./modules";
import { dueCards, newCard, review } from "./srs";
import { kindOf } from "./steps";
import { estimateSeconds, type Samples } from "./timing";
import { type DayProgress, localDate, type StepId, type UnitProgress } from "./store";
import { hitoId } from "./milestone";
import { WORD_PREFIX } from "./words";

/** Minutos del bloque de repaso de Hoy. Antes la tanda paraba en 12 tarjetas (3 a 5 min) y las vencidas se acumulaban (revisión del 2026-12-22). */
export const REVIEW_SECONDS = 8 * 60;
/** Tarjetas de una tanda: las que caben en el bloque a tu ritmo medido, entre 12 y 40 (32 mientras no hay mediciones). */
export const reviewCap = (samples: Samples = {}): number => Math.min(40, Math.max(12, Math.round(REVIEW_SECONDS / estimateSeconds("flashcard", samples))));
export const NEW_LEXEMES_PER_BATCH = 3;
/** Los falsos amigos nuevos entran al repaso solo cuando ya completaste algunas unidades: el primer día no se repasa lo que no has estudiado. */
export const FRESH_AFTER_UNITS = 2;
const freshAllowed = (units: UnitProgress[] | undefined) => (units ?? []).filter((u) => u.completed).length >= FRESH_AFTER_UNITS;

/** Palabras nunca vistas que se abren por día: el resto de las tarjetas nuevas espera, sin perderse, para los días siguientes. */
export const NEW_WORDS_PER_DAY = 12;
/** Si al empezar el día esperan más de 40 palabras nuevas (vas más rápido que el repaso), el cupo sube a 18 hasta vaciar la fila. */
export const NEW_WORDS_BACKLOG = 40;
export const NEW_WORDS_CATCHUP = 18;
/** Con más de 40 tarjetas ya vistas vencidas, primero se repasa: entra la mitad de palabras nuevas hasta ponerse al día. */
export const OVERDUE_LIMIT = 40;
export const newWordsCap = (backlog: number, overdue = 0): number => (overdue > OVERDUE_LIMIT ? NEW_WORDS_PER_DAY / 2 : backlog > NEW_WORDS_BACKLOG ? NEW_WORDS_CATCHUP : NEW_WORDS_PER_DAY);
export const isNewWord = (c: Card): boolean => c.subject.kind === "lexeme" && c.subject.ref.startsWith(WORD_PREFIX) && c.fsrs.reps === 0;

/** Quita las palabras nuevas que no caben hoy (las más antiguas entran primero). Las tarjetas ya vistas nunca se recortan. */
export function withinNewWordQuota(cards: Card[], day?: DayProgress, /** Vuelves de una pausa: hoy no se abren palabras nuevas. */ pauseNew = false): { cards: Card[]; waiting: number; cap: number } {
  // La fila del comienzo del día = las que esperan + las que ya abriste hoy: así el cupo no cambia mientras repasas.
  const cap = pauseNew ? 0 : newWordsCap(cards.filter(isNewWord).length + (day?.newWords ?? 0), cards.filter((c) => !isNewWord(c)).length);
  let room = Math.max(0, cap - (day?.newWords ?? 0));
  const ordered = [...cards].sort((a, b) => new Date(a.fsrs.due).getTime() - new Date(b.fsrs.due).getTime());
  const skip = new Set<string>();
  for (const c of ordered) if (isNewWord(c)) { if (room > 0) room--; else skip.add(c.id); }
  return { cards: cards.filter((c) => !skip.has(c.id)), waiting: skip.size, cap };
}

export const FILLER_MAX = 30;
/** Lo que toma, más o menos, una respuesta del repaso: 8 minutos son unas 32. */
const ANSWER_SECONDS = 15;
/** `filler` = práctica de recuperación de unidades ya completadas, para llenar el bloque cuando hay pocas tarjetas vencidas. */
export type ReviewEntry = ({ card: Card } | { lexeme: Lexeme } | { filler: Item }) & { /** Lo que fallaste vuelve una vez al final de la tanda; ahí ya no cuenta para la nota. */ again?: true };

export const entrySeconds = (e: ReviewEntry, samples: Samples = {}): number =>
  "filler" in e ? estimateSeconds(kindOf(e.filler), samples) : estimateSeconds("card" in e ? (e.card.subject.kind === "error_code" ? "choice" : e.card.subject.kind === "writing_fix" ? "cloze" : "flashcard") : "flashcard", samples);
export type TodayPlan = {
  review: { due: number; newAvailable: number; /** Palabras nuevas que esperan a los próximos días por el cupo diario. */ waitingWords?: number; /** Cupo de palabras nuevas de hoy (12, o 18 si la fila es larga). */ newWordsCap?: number; doneToday: number; cap: number; seconds: number; filler: number };
  /** Unidad actual y su siguiente paso (null si no queda ninguna unidad por hacer). */
  unit: { view: UnitView; step: StepId; seconds: number } | null;
  /** La lección que entra primero por tu examen, tu prueba corta o un repaso (una por día). */
  first?: UnitView;
  /** Paso propio del módulo actual (Entrada, Salida, Fluidez o Cierre) cuando no toca una lección. */
  module: { view: ModuleView; step: ModuleStepId; seconds: number } | null;
  route: { done: number; total: number };
  stepsToday: number;
  /** Dónde vas en el contenido: módulo actual y, si toca una lección, cuál es (i de k). */
  /** Todos los módulos del nivel están completos: toca el examen de hito (o ya está aprobado). */
  milestone?: { level: string; passed: boolean } | null;
  place?: { level: string; module: number; modules: number; title: string; capsule: number | null; capsules: number; view: ModuleView };
};

/** El progreso de otra fecha local equivale a un día vacío (la sesión cambia a medianoche local). */
export function normalizeDay(day: DayProgress, now: Date): DayProgress {
  const date = localDate(now);
  return day.date === date ? day : { date, reviewsDone: 0, capsulesDone: [] };
}

export const afterReview = (day: DayProgress, openedNewWord = false): DayProgress => ({ ...day, reviewsDone: day.reviewsDone + 1, ...(openedNewWord ? { newWords: (day.newWords ?? 0) + 1 } : {}) });
export const afterCapsule = (day: DayProgress, capsuleId: string): DayProgress =>
  day.capsulesDone.includes(capsuleId) ? day : { ...day, capsulesDone: [...day.capsulesDone, capsuleId] };

const unseenLexemes = (pack: ContentPack, cards: Card[]) => {
  const have = new Set(cards.map((c) => c.id));
  return pack.lexemes.filter((l) => !have.has(`lexeme:${l.id}`));
};

/**
 * El examen de hito que toca: el primer nivel que lo declara, con todos sus módulos completos y el examen sin aprobar. Si no hay ninguno
 * pendiente, el del último nivel con módulos cuando ya está aprobado (para decir «nivel completo»); si ese nivel no lo declara o hay otro
 * nivel después, nada.
 */
export function pendingMilestone(course: Course, modules: ModuleView[], units: UnitProgress[]): TodayPlan["milestone"] {
  if (!modules.length) return null;
  const passed = (level: string) => !!units.find((u) => u.unitId === hitoId(level))?.completed;
  const levels = course.levels.map((l) => l.id).filter((id) => modules.some((m) => m.module.level === id));
  const flagged = (id: string) => course.levels.find((l) => l.id === id)?.milestone === true;
  const complete = (id: string) => modules.filter((m) => m.module.level === id).every((m) => m.state === "completed");
  const pending = levels.find((id) => flagged(id) && complete(id) && !passed(id));
  if (pending) return { level: pending, passed: false };
  const last = levels[levels.length - 1];
  return last && flagged(last) && complete(last) && passed(last) ? { level: last, passed: true } : null;
}

export function planToday(input: { pack: ContentPack; cards: Card[]; day: DayProgress; now: Date; units?: UnitProgress[]; samples?: Samples; pauseNew?: boolean; /** «Plan normal»: el camino en su orden, sin lecciones adelantadas. */ normal?: boolean }): TodayPlan {
  const { pack, cards, now, units = [], samples = {}, pauseNew = false, normal = false } = input;
  const day = normalizeDay(input.day, now);
  const quota = withinNewWordQuota(dueCards(cards, now, Infinity), day, pauseNew);
  const due = quota.cards.length;
  const cap = reviewCap(samples);
  const room = Math.max(0, cap - Math.min(due, cap));
  const queue = reviewQueue({ pack, cards, now, units, samples, day, pauseNew });
  const seconds = queue.reduce((t, e) => t + entrySeconds(e, samples), 0);
  const mv = moduleViews(pack.course, units);
  const views = mv.units;
  const cm = currentModule(mv.modules);
  const anyCur = currentView(views);
  const cur = anyCur && isOptional(anyCur.unit) && cm ? undefined : anyCur;   // mientras un módulo pide un paso propio, no se ofrece una unidad opcional
  const step = cur?.next ?? null;
  const oneToday = units.some((u) => u.wantedDone && localDate(new Date(u.wantedDone)) === day.date);   // de a una por día: el resto del tiempo sigue tu camino
  const first = normal || oneToday ? undefined : views.find((v) => v.progress.wanted);
  const modStep = cm && cm.next && cm.next !== "capsulas" ? cm.next : null;
  return {
    review: { due, waitingWords: quota.waiting, newWordsCap: quota.cap, newAvailable: freshAllowed(units) && !pauseNew ? Math.min(NEW_LEXEMES_PER_BATCH, room, unseenLexemes(pack, cards).length) : 0, doneToday: day.reviewsDone, cap, seconds, filler: queue.filter((e) => "filler" in e).length },
    unit: cur && step ? { view: cur, step, seconds: stepSeconds(cur.unit, step, pack, samples) } : null,
    module: cm && modStep ? { view: cm, step: modStep, seconds: stageSeconds(cm, modStep, pack, samples) } : null,
    ...(first ? { first } : {}),
    route: { done: summary(views).done, total: views.length },
    stepsToday: (day.stepsDone ?? []).length,
    milestone: pendingMilestone(pack.course, mv.modules, units),
    place: cm ? { level: cm.module.level, module: cm.number, modules: mv.modules.filter((m) => m.module.level === cm.module.level).length, view: cm, title: cm.module.title, capsule: cur && cm.units.some((v) => v.unit.id === cur.unit.id) ? cm.units.findIndex((v) => v.unit.id === cur.unit.id) + 1 : null, capsules: cm.units.length } : undefined,
  };
}

/**
 * Una tanda de repaso: tarjetas vencidas (las más atrasadas primero), falsos amigos nuevos si sobra cupo y, si el bloque no llega a
 * 8 min, práctica de recuperación con ejercicios de unidades ya completadas (intercalados entre unidades). Nunca se inventa relleno
 * si aún no hay unidades completadas: el bloque simplemente dura lo que dura.
 */
export function reviewQueue(input: { pack: ContentPack; cards: Card[]; now: Date; units?: UnitProgress[]; samples?: Samples; day?: DayProgress; pauseNew?: boolean }): ReviewEntry[] {
  const day = input.day && normalizeDay(input.day, input.now);
  const cap = reviewCap(input.samples);
  const due = dueCards(withinNewWordQuota(dueCards(input.cards, input.now, Infinity), day, input.pauseNew).cards, input.now, cap).map((card) => ({ card }));
  const room = cap - due.length;
  const fresh = freshAllowed(input.units) && !input.pauseNew ? unseenLexemes(input.pack, input.cards).slice(0, Math.min(NEW_LEXEMES_PER_BATCH, room)).map((lexeme) => ({ lexeme })) : [];
  const queue: ReviewEntry[] = [...due, ...fresh];
  const samples = input.samples ?? {};
  // Lo ya repasado hoy cuenta para los 8 minutos: salir a mitad y volver no rellena otra vez la tanda. Con el bloque hecho, entrar de nuevo es querer más.
  const spent = (day?.reviewsDone ?? 0) * ANSWER_SECONDS;
  let seconds = queue.reduce((t, e) => t + entrySeconds(e, samples), 0) + (spent < REVIEW_SECONDS ? spent : 0);
  if (seconds >= REVIEW_SECONDS || !input.units?.length) return queue;
  const done = new Set(input.units.filter((u) => u.completed).map((u) => u.unitId));
  const pools = input.pack.course.units.filter((u) => done.has(u.id)).map((u) => {
    const ids = new Set(u.parts.practica);
    return (input.pack.itemsByCode[u.codes[0]] ?? []).filter((it) => ids.has((it as Item & { sentence_id?: string }).sentence_id ?? "") && (it.type === "choice_l1_distractor" || it.type === "cloze"));
  });
  const seen = new Set<string>((day?.answers ?? []).map((a) => a.id));   // lo que ya respondiste hoy no se repite como relleno
  for (let round = 0; seconds < REVIEW_SECONDS && queue.filter((e) => "filler" in e).length < FILLER_MAX; round++) {
    let added = false;
    for (const pool of pools) {
      const it = pool[round * 7 % Math.max(1, pool.length)] ?? pool[round];
      if (!it || seen.has(it.id)) continue;
      seen.add(it.id);
      queue.push({ filler: it });
      seconds += estimateSeconds(kindOf(it), samples);
      added = true;
      if (seconds >= REVIEW_SECONDS) break;
    }
    if (!added && round > 40) break;
  }
  return queue;
}

/**
 * Ejercicios que fallaste en los últimos `days` días y todavía no volviste a acertar (registro de respuestas, tarea 0.1). El repaso los
 * trae primero: así una frase practicada y fallada vuelve días después (diagnóstico 2026-12-17, J-4).
 */
export function pendingMisses(days: { date: string; answers?: { id: string; ok: boolean }[] }[], now: Date, windowDays = 14): Set<string> {
  const from = new Date(now.getTime() - windowDays * 86_400_000).toISOString().slice(0, 10);
  const last = new Map<string, boolean>();
  for (const d of [...days].filter((d) => d.date >= from).sort((a, b) => a.date.localeCompare(b.date))) for (const a of d.answers ?? []) last.set(a.id, a.ok);
  return new Set([...last].filter(([, ok]) => !ok).map(([id]) => id));
}

/** Ítem de repaso de un código: primero uno que fallaste y no volviste a acertar; si no hay, rota con el número de repeticiones y evita repetir el último. */
export function pickItem(items: Item[], reps: number, lastId?: string, missed?: Set<string>): Item {
  const again = missed?.size ? items.find((x) => missed.has(x.id) && x.id !== lastId) : undefined;
  if (again) return again;
  let i = reps % items.length;
  if (items.length > 1 && items[i].id === lastId) i = (i + 1) % items.length;
  return items[i];
}

export const ratingFromAnswer = (correct: boolean): 3 | 1 => (correct ? 3 : 1);
/** Tipos en los que se produce italiano (escribir la frase o la forma): un acierto ahí vale más que reconocerla entre opciones. */
const PRODUCTION = new Set(["translate_es_it", "cloze", "cloze_text"]);
/**
 * Nota FSRS según el tipo: acertar escribiendo = «Bien» (3); acertar eligiendo u ordenando = «Difícil» (2), porque reconocer no es
 * recordar y FSRS sobrestimaba a quien solo reconoce (diagnóstico 2026-12-17, J-1); fallar = «Otra vez» (1). Sin «Fácil» hasta medirlo.
 */
export const ratingFor = (item: { type?: string }, correct: boolean): 1 | 2 | 3 => (!correct ? 1 : PRODUCTION.has(item.type ?? "") ? 3 : 2);

/** Al cerrar una lección nace la tarjeta de su código, con un primer repaso según el acierto (≥80% Bien, ≥50% Difícil). */
export function closeCapsule(c: Capsule, state: CapsuleState, cards: Card[], now: Date): { card: Card; log: ReviewLog } | null {
  const code = c.target_error_codes[0];
  if (cards.some((x) => x.id === `error_code:${code}`)) return null;
  const { correct, total } = score(state, c);
  const accuracy = total ? correct / total : 0;
  const rating = accuracy >= 0.8 ? 3 : accuracy >= 0.5 ? 2 : 1;
  return review(newCard({ kind: "error_code", ref: code }, "not_applicable", now), rating, now, { origin: "capsule", capsuleId: c.id });
}
