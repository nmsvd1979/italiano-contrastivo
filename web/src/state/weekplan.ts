import type { ContentPack, CourseModule, ListeningLink, ModuleLinks } from "../content/load";
import type { Card } from "../generated/card";
import { isPlaced, needed, STEP_LABEL, stepsFor, type UnitView } from "./course";
import { DIFERIDA_KEY, DEFERRED_SIZE } from "./deferred";
import { HABLA_KEY, REFUERZO_KEY } from "./dayplan";
import { milestoneListening, milestoneReadings, milestoneTexts } from "./milestone";
import { audioKey, MODULE_STEP_LABEL, moduleProgressId, moduleViews, salidaKey, type ModuleStepId, type ModuleView } from "./modules";
import { type SessionKind, STAGE_KIND } from "./kinds";
import { lessonSeconds, stageParts, stageSeconds, stepSeconds, talkSeconds, textSeconds, writeSeconds } from "./moduleTime";
import { isNewWord, type TodayPlan } from "./session";
import { type DayMinutes, type DayProgress, localDate, type StepId, type UnitProgress } from "./store";
import { isActive } from "./streak";
import { estimateSeconds, type Samples } from "./timing";
import type { WeakSpot } from "./weak";
import { MAX_POINTS, type Nivel } from "./nivel";

/**
 * La semana tipo (docs/plan-de-estudio-a1-a2.md §4): qué toca cada día en 15, 45 o 75 minutos. Nada bloquea ni se acumula: si faltas un día,
 * sigue el plan del día en que estás. Los minutos son criterio propio, no medido.
 */
export const DEFAULT_MINUTES: DayMinutes = 45;
export const DAY_OPTIONS: { minutes: DayMinutes; label: string }[] = [{ minutes: 15, label: "Corto" }, { minutes: 45, label: "Normal" }, { minutes: 75, label: "Largo" }];

/** Qué se hace con un enlace externo. Cada modo tiene su propia marca del día. */
export type ListenMode = "nuevo" | "segundo" | "video" | "dictado" | "repetir" | "reoir" | "facil" | "cuento";
export const LISTEN_KEY = "escucha-real";
export const listenKey = (mode: ListenMode) => `${LISTEN_KEY}:${mode}`;
export const PARTNER_KEY = "pareja";
export const CHAT_KEY = "charla-ia";
export const WRITE_KEY = "escribir";

/** 0 = lunes … 6 = domingo. */
export const weekday = (date: string): number => (new Date(`${date}T12:00:00`).getDay() + 6) % 7;
export const WEEKDAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
export const WEEK_HINT = [
  "Audio nuevo y lección", "Reoír, dictado y contarlo en voz alta", "Video y lección", "Repetir en voz alta y escribir",
  "Segundo audio, lección y hablar con la IA", "Cuento con audio y rehacer lo de la semana pasada", "30 minutos en italiano con tu pareja",
];

type Use = "contar" | "escribir" | "ia" | "reescribir" | "pareja";
type DayShape = { review: number; listen?: [ListenMode, number]; lesson: number; use: [Use, number][] };
/** La semana de 45 minutos, de lunes a domingo (el domingo son los 30 con la pareja). */
export const WEEK_SHAPE: DayShape[] = [
  { review: 8, listen: ["nuevo", 15], lesson: 22, use: [] },
  { review: 8, listen: ["dictado", 7], lesson: 20, use: [["contar", 10]] },
  { review: 8, listen: ["video", 12], lesson: 25, use: [] },
  { review: 8, listen: ["repetir", 7], lesson: 15, use: [["escribir", 15]] },
  { review: 8, listen: ["segundo", 12], lesson: 15, use: [["ia", 10]] },
  { review: 8, listen: ["cuento", 12], lesson: 0, use: [["contar", 10], ["reescribir", 15]] },
  { review: 0, lesson: 0, use: [["pareja", 30]] },
];

/** Qué queda del examen y cuánto toma: entero, o lo que falte de uno a medias (lecturas, textos, parte oral). */
const examRest = (pack: ContentPack, level: string, pending?: UnitProgress["pendingExam"]) => {
  if (!pending) return { subtitle: "Antes de medirte: todo el nivel", minutes: level === "A2" ? 120 : 45 };
  const texts = milestoneTexts(level).slice(pending.texts.length);
  const reads = pending.score ? 0 : Math.max(0, milestoneListening(pack, level, pending.attempt).length + milestoneReadings(pack, level, pending.attempt).length - (pending.readDone ?? 0));
  const minutes = 10 + reads * 4 + texts.reduce((n, t) => n + t.minutes, 0);
  if (reads || texts.length) return { subtitle: `Lo dejaste a medias: faltan ${[reads > 0 && "lecturas", texts.length > 0 && "textos"].filter(Boolean).join(", ")} y la parte oral`, minutes };
  return { subtitle: milestoneTexts(level).length ? "Te falta la parte oral, con tu pareja" : "Te falta la parte oral", minutes };
};

const dayNumber = (date: string) => { const [y, m, d] = date.split("-").map(Number); return Date.UTC(y, m - 1, d) / 86_400_000; };
/** Días seguidos sin estudiar justo antes de `today` (0 si estudiaste ayer o si aún no empiezas). */
export function missedDays(days: DayProgress[], today: string): number {
  const last = days.filter((d) => d.date < today && isActive(d)).map((d) => d.date).sort().at(-1);
  return last ? Math.max(0, dayNumber(today) - dayNumber(last) - 1) : 0;
}
export const PAUSE_AFTER = 2;     // 2 a 6 días sin estudiar: cero palabras nuevas hasta ponerse al día
export const COMEBACK_AFTER = 7;  // 7 o más: ese día solo se repasa y se repite la última lección
/** Volviste hace menos de una semana tras 2 días o más sin estudiar: mientras queden tarjetas ya vistas por repasar, no se abren palabras nuevas. */
export function catchingUp(days: DayProgress[], today: string): boolean {
  const from = dayNumber(today) - 6;
  const dates = [...new Set([...days.filter((d) => d.date < today && isActive(d)).map((d) => d.date), today])].sort();
  return dates.some((d, i) => i > 0 && dayNumber(d) >= from && dayNumber(d) - dayNumber(dates[i - 1]) - 1 >= PAUSE_AFTER);
}
/** ¿Hay que dejar las palabras nuevas para después? Solo si vuelves de una pausa y te quedan tarjetas ya vistas vencidas. */
export const pauseNewWords = (days: DayProgress[], today: string, cards: Card[], now: Date): boolean =>
  catchingUp(days, today) && cards.some((c) => !isNewWord(c) && new Date(c.fsrs.due).getTime() <= now.getTime());

/** Semana orientativa del módulo, contada desde su primer paso. Pasado el plazo se dice «Semana 3», sin tono de atraso. */
export function moduleWeek(module: CourseModule, units: UnitProgress[], today: string, planned?: number): { n: number; of?: number } | null {
  const ids = new Set([moduleProgressId(module), ...module.units]);
  const first = units.filter((u) => ids.has(u.unitId) && !isPlaced(u)).flatMap((u) => Object.values(u.done)).filter((x): x is string => !!x).sort()[0];
  if (!planned) return null;
  const n = first ? Math.floor(Math.max(0, dayNumber(today) - dayNumber(first.slice(0, 10))) / 7) + 1 : 1;
  return n <= planned ? { n, of: planned } : { n };
}

export type WeekRow = { id: string; kind: SessionKind; label: string; subtitle?: string; minutes: number; href: string; done: boolean; /** Se abre al terminar la fila anterior: aún no es un enlace. */ after?: boolean };
export type WeekPlan = {
  minutes: DayMinutes; rows: WeekRow[]; /** Día que toca (0 = lunes). */ today: number; /** Por qué el plan de hoy es distinto, si lo es. */ note?: string;
  /** Módulo del que salen la escucha, el tema para hablar y el guion: el actual o, si aún no terminas ninguna lección suya, el anterior. */ focus?: CourseModule;
  week: ("done" | "today" | "todo")[];
  /** Lecciones y etapas terminadas hoy: siguen a la vista cuando el plan pasa a lo siguiente. */ finished: string[];
  /** Minutos de la ruta ya hechos hoy que no salen en ninguna fila (la lección sigue abierta). */ spent?: number;
  /** Por qué las sesiones no suman lo que elegiste, si no lo suman. */ timeNote?: string;
  /** Segundos que le quedan a cada lección y etapa del módulo en curso, por su id. */ times?: Record<string, number>;
};

const heard = (l: ListeningLink, p?: UnitProgress) => p?.done[audioKey(l.id)];
/** Qué enlace toca: uno nuevo (el primero sin oír) o, para reoír, el último que oíste. */
export function pickLink(links: ModuleLinks, p: UnitProgress | undefined, mode: ListenMode): { link: ListeningLink; mode: ListenMode } | null {
  if (mode === "facil") { const link = links.again.find((l) => !heard(l, p)) ?? links.again[0]; return link ? { link, mode } : null; }
  const last = links.listen.filter((l) => heard(l, p)).sort((a, b) => heard(a, p)!.localeCompare(heard(b, p)!)).at(-1);
  if (mode === "dictado" || mode === "repetir" || mode === "reoir") return last ? { link: last, mode } : { link: links.listen[0], mode: "nuevo" };   // sin nada oído todavía, primero se oye
  if (mode === "video") {
    if (!links.video.length) return pickLink(links, p, "segundo");
    return { link: links.video.find((l) => !heard(l, p)) ?? links.video[0], mode };
  }
  const fresh = links.listen.find((l) => !heard(l, p));
  return fresh ? { link: fresh, mode } : { link: last ?? links.listen[0], mode: "reoir" };
}
/** Minutos que toma un enlace según lo que se hace con él: un video, dos vistas (una, en un día corto) más sus palabras y preguntas; un episodio corto, dos veces. Sin ese dato, los que propone la semana. */
export function linkMinutes(l: ListeningLink, mode: ListenMode, planned: number): number {
  const once = l.end !== undefined ? (l.end - (l.start ?? 0)) / 60 : l.min;
  if (once === undefined) return planned;
  if (mode === "nuevo" || mode === "segundo" || mode === "video") return Math.max(4, Math.ceil((planned < 10 ? 1 : 2) * once + (l.words?.length ?? 0) * 0.2 + (l.questions?.length ?? 0) * 0.5));
  if (mode === "facil") return Math.max(3, Math.ceil(once > 5 ? once : 2 * once));
  return Math.min(planned, Math.max(4, Math.ceil(2 * once)));
}
const LISTEN_SUB: Record<ListenMode, (t: string) => string> = {
  nuevo: (t) => `«${t}» · sin texto primero`, segundo: (t) => `«${t}» · sin texto primero`, video: (t) => `«${t}» · con subtítulos en italiano`,
  dictado: (t) => `Vuelve a oír «${t}» y escribe dos frases`, repetir: (t) => `«${t}» · repite en voz alta encima del audio`,
  reoir: (t) => `Vuelve a oír «${t}»`, facil: (t) => `«${t}»`, cuento: (t) => `«${t}»`,
};

const MODULE_STEPS = new Set(["entrada", "fluidez", "cierre"]);
/** Segundos (estimados) de la ruta ya hechos hoy, según las marcas del día. */
export function pathSecondsToday(day: DayProgress, pack: ContentPack, samples: Samples = {}, views: ModuleView[] = []): number {
  let total = 0;
  for (const key of day.stepsDone ?? []) {
    const unit = key.match(/^(u\d+):(\w+)$/);
    if (unit) { const u = pack.course.units.find((x) => x.id === unit[1]); if (u && stepsFor(u).includes(unit[2] as StepId)) total += stepSeconds(u, unit[2] as StepId, pack, samples); continue; }
    const mod = key.match(/^mod:(\w+):(\w+)(?::(.+))?$/);
    const view = mod && views.find((v) => v.module.id === mod[1]);
    if (!mod || !view) continue;
    if (mod[2] === "texto") total += textSeconds(mod[3], pack, samples);
    else if (mod[2] === "salida") total += mod[3] === "escritura" ? writeSeconds(view.module) : mod[3]?.startsWith("habla:") ? talkSeconds(mod[3].slice(6), pack) : 0;
    else if (MODULE_STEPS.has(mod[2]) && !mod[3]) total += stageSeconds(view, mod[2] as ModuleStepId, pack, samples, true);
  }
  return total;
}

const SKILL_IN = { lectura: "lectura", escucha: "escucha", gramatica: "gramática", escritura: "escritura", habla: "habla" } as const;
const min = (s: number) => Math.max(1, Math.round(s / 60));
const REVIEW_CARD_SECONDS = 25;   // tarjeta de Repaso: leer, escribir y mirar la corrección (criterio propio, no medido)
const FIT_SLACK = 2 * 60;      // un paso que se pasa por 2 minutos igual cabe
const MIN_BLOCK = 4 * 60;      // con menos de esto ya no se empieza otro paso
const NEW_BLOCK = 6 * 60;      // con menos de esto no se abre otra lección o etapa: quedaría en un pedazo suelto
type Block = { id: string; kind: SessionKind; label: string; subtitle: (fit: { label: string }[]) => string; steps: { label: string; seconds: number }[]; href: string };
const join = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} y ${names.at(-1)}` : names[0]);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
/** Por qué una lección entra antes que las demás. */
export const WANTED_WHY: Record<NonNullable<UnitProgress["wanted"]>["by"], string> = { examen: "por tu examen", prueba: "por tu prueba corta", repaso: "la fallaste en un repaso" };
/** La lección adelantada: entera o, si ya la habías estudiado, solo su práctica. */
function wantedBlock(v: UnitView, pack: ContentPack, samples: Samples): Block {
  const p = v.progress, again = p.completed && p.mastery !== "comprobada";
  const steps: StepId[] = again ? ["practica"] : stepsFor(v.unit).filter((s) => needed(p, s));
  return {
    id: v.unit.id, kind: "estudiar", label: again ? "Repetir una lección" : "Lección", href: `#/unidad/${v.unit.id}/${steps[0] ?? "prueba"}`,
    subtitle: () => `${v.unit.title}, ${WANTED_WHY[p.wanted!.by]}`, steps: steps.map((s) => ({ label: STEP_LABEL[s], seconds: stepSeconds(v.unit, s, pack, samples) })),
  };
}
/** Lo que queda de la ruta desde donde estás, en orden: la lección en curso, las que siguen en el módulo y sus etapas. */
function pathBlocks(plan: TodayPlan, pack: ContentPack, samples: Samples): Block[] {
  const view = plan.module?.view ?? plan.place?.view;
  const lesson = (u: ModuleView["units"][number]): Block => ({
    id: u.unit.id, kind: "estudiar", label: "Lección", href: `#/unidad/${u.unit.id}/${stepsFor(u.unit).find((s) => needed(u.progress, s)) ?? "practica"}`,
    subtitle: (fit) => `${u.unit.title} · ${join(fit.map((s) => (s.label === "Prueba de la unidad" ? "Prueba" : s.label)))}`,
    steps: stepsFor(u.unit).filter((s) => needed(u.progress, s)).map((s) => ({ label: STEP_LABEL[s], seconds: stepSeconds(u.unit, s, pack, samples) })),
  });
  const stage = (v: ModuleView, id: ModuleStepId): Block => {
    const parts = stageParts(v, id, pack, samples);
    return {
      id, kind: STAGE_KIND[id], label: MODULE_STEP_LABEL[id], href: `#/modulo/${v.module.id}/${id}`, steps: parts,
      subtitle: (fit) => {
        if (id === "textos") return fit.length < parts.length ? `${fit.length} de los ${parts.length} textos que quedan` : plural(fit.length, "texto", "textos");
        if (id !== "salida") return v.module.title;
        const talks = fit.filter((p) => p.label === "práctica hablada").length;
        return join([...(talks ? [plural(talks, "práctica hablada", "prácticas habladas")] : []), ...(talks < fit.length ? ["un mensaje escrito"] : [])]);
      },
    };
  };
  const first = plan.first, unit = plan.unit?.view.unit.id === first?.unit.id ? undefined : plan.unit?.view, out: Block[] = first ? [wantedBlock(first, pack, samples)] : [];
  if (unit) out.push({ ...lesson(unit), href: `#/unidad/${unit.unit.id}/${plan.unit!.step}` });
  if (!view) return out;
  const from = plan.module ? view.steps.findIndex((s) => s.id === plan.module!.step) : -1;
  view.steps.forEach((s, i) => {
    if (s.id === "capsulas") out.push(...view.units.filter((u) => !u.progress.completed && u.unit.id !== unit?.unit.id && u.unit.id !== first?.unit.id).map(lesson));
    else if (!s.done && (s.id !== "entrada" || from >= 0) && i >= from) out.push(stage(view, s.id));
  });
  return out.filter((b) => b.steps.length > 0);
}
/** Las sesiones de la ruta: los pasos que caben en el bloque. El primero va siempre, aunque sea más largo; con hueco de sobra se abre lo siguiente. */
function pathRows(plan: TodayPlan, day: DayProgress, pack: ContentPack, samples: Samples, budget: number, spent: number): WeekRow[] {
  const left = budget - spent;
  const blocks = pathBlocks(plan, pack, samples), first = blocks[0];
  const did = (label: string, kind: SessionKind, subtitle = "Hecho hoy"): WeekRow[] => [{ id: "leccion", kind, label, subtitle, minutes: min(spent), href: first?.href ?? "#/ruta", done: true }];
  if (!first) return spent > 0 ? did("Lección", "estudiar") : [];
  if (spent > 0 && (left < MIN_BLOCK || first.steps[0].seconds > left + FIT_SLACK)) {
    // Si lo de hoy fue otra lección, no se da por hecha la que tocaba (docs/loop/ronda-15-disenador.md, menor 12).
    const only = (day.stepsDone ?? []).filter((k) => /^(?:u\d+|mod):/.test(k)), at = (id: string) => pack.course.units.findIndex((u) => u.id === id);
    const studied = only.flatMap((k) => /^(u\d+):/.exec(k)?.[1] ?? []), all = (re: RegExp) => only.length > 0 && only.every((k) => re.test(k));
    // Un día de solo prueba final, o de solo una etapa, no es «Lección ✓»: se dice lo que fue (rondas 17 y 21).
    if (all(/^mod:\w+:cierre$/)) return did("Prueba final", "prueba");
    if (all(/^mod:\w+:entrada$/)) return did("Entrada", "entender");
    if (all(/^mod:\w+:texto/)) return did("Textos", "entender");
    if (all(/^mod:\w+:salida/)) return did("Hablar y escribir", "producir");
    if (all(/^mod:\w+:fluidez/)) return did("Soltura", "soltura");
    const unit = plan.unit?.view.unit.id;
    const touched = !unit || !studied.length || studied.some((id) => at(id) <= at(unit)) || studied.length < (day.stepsDone ?? []).length;
    return did("Lección", "estudiar", touched ? undefined : "Tu tiempo de lección de hoy ya está");
  }
  const rows: WeekRow[] = [];
  let acc = 0;
  for (const block of blocks) {
    if (rows.length && left - acc < NEW_BLOCK) break;
    const fit: Block["steps"] = [];
    const before = acc;
    for (const s of block.steps) {
      const fits = acc + s.seconds <= left + Math.max(FIT_SLACK, rows.length ? 0 : (left - acc) / 2);   // si queda mucho hueco, cabe un paso algo más largo
      if (!fits && (fit.length || rows.length)) break;
      fit.push(s); acc += s.seconds;
    }
    if (!fit.length) break;
    rows.push({ id: rows.length ? `sigue-${block.id}` : "leccion", kind: block.kind, label: block.label, subtitle: block.subtitle(fit), minutes: min(acc - before), href: block.href, done: false, ...(rows.length ? { after: true } : {}) });
    if (fit.length < block.steps.length) break;   // lo siguiente se abre al terminar esto
  }
  return rows;
}

/** Hasta cuántos minutos de diferencia no hace falta explicar nada. */
const TIME_SLACK = 3;
/** Por qué el plan no suma lo elegido, en una frase. Nada si suma. */
function whyTime(rows: WeekRow[], spent: number, chosen: number, today: number): string | undefined {
  const total = spent + rows.reduce((n, r) => n + r.minutes, 0), diff = total - chosen;
  const exam = rows.find((r) => r.id === "examen");
  if (exam && total > chosen) return `El ensayo dura unos ${exam.minutes} min y hoy ocupa el plan entero. Puedes dejarlo a medias y seguir otro día.`;
  if (Math.abs(diff) <= TIME_SLACK || !rows.length) return undefined;
  if (rows.length === 1 && rows[0].id === "pareja") return `Los domingos son ${rows[0].minutes} min: solo la conversación con tu pareja.`;
  if (diff > 0) return `Son ${diff} min más de los que elegiste, porque cada paso se hace entero.`;
  return rows.some((r) => r.id === "leccion" && !r.done) ? `Son ${-diff} min menos de los que elegiste: el paso que sigue es más largo que ese hueco y queda para otro día.` : `Son ${-diff} min menos de los que elegiste: hoy no hace falta más.`;
}

export function weekPlan(input: { plan: TodayPlan; day: DayProgress; days: DayProgress[]; units: UnitProgress[]; pack: ContentPack; samples?: Samples; weak?: WeakSpot[]; deferredDue?: boolean; /** Tu resultado del examen: refuerza la habilidad más débil. */ nivel?: Nivel | null }): WeekPlan {
  const { plan, day, days, units, pack, samples = {}, weak = [], deferredDue = false, nivel } = input;
  const minutes = day.minutes ?? DEFAULT_MINUTES;
  const today = weekday(day.date);
  const done = new Set(day.stepsDone ?? []);
  const byId = new Map(units.map((u) => [u.unitId, u]));
  const modules = pack.course.modules ?? [];
  // Lo que la prueba de ubicación da por sabido no se hizo en la app: no hay audio, tema ni texto que repetir (docs/loop/ronda-22-disenador.md, I1).
  const studied = (id: string) => { const u = byId.get(id); return !!u?.completed && !isPlaced(u); };
  const anyLesson = units.some((u) => /^u\d+$/.test(u.unitId) && studied(u.unitId));
  const currentId = plan.place?.view.module.id ?? plan.module?.view.module.id;
  let at = currentId ? modules.findIndex((m) => m.id === currentId) : modules.map((m) => !!byId.get(moduleProgressId(m))?.completed).lastIndexOf(true);
  if (currentId && at > 0 && !modules[at].units.some((id) => byId.get(id)?.completed) && modules[at - 1].units.some(studied)) at--;   // módulo recién abierto: se habla de lo que ya estudiaste
  const focus = modules[at];
  const links = focus && pack.links?.modules[focus.id];
  const progress = focus && byId.get(moduleProgressId(focus));

  const monday = dayNumber(day.date) - today;
  const active = new Set(days.filter(isActive).map((d) => dayNumber(d.date)));
  const week = Array.from({ length: 7 }, (_, i) => (i === today ? "today" as const : i < today && active.has(monday + i) ? "done" as const : "todo" as const));

  const pending = plan.review.due + plan.review.newAvailable;
  const finishedUnits = units.filter((u) => u.completed && !isPlaced(u) && /^u\d+$/.test(u.unitId));
  const isToday = (at?: string) => !!at && localDate(new Date(at)) === day.date;
  const finished = [
    ...modules.filter((m) => isToday(byId.get(moduleProgressId(m))?.done.entrada)).map((m) => `Entrada de «${m.title}»`),
    ...finishedUnits.filter((u) => isToday(u.completedAt)).map((u) => pack.course.units.find((x) => x.id === u.unitId)?.title).filter((t): t is string => !!t),
  ];
  const firstDay = finishedUnits.length > 0 && finishedUnits.every((u) => isToday(u.completedAt));   // todo lo terminado es de hoy: el repaso empieza mañana, como dice la lección
  const review = (m: number): WeekRow[] => {
    if (firstDay && day.reviewsDone === 0) return [];
    const finished = day.reviewsDone > 0 && (pending === 0 || day.reviewsDone >= plan.review.cap);   // una tanda completa cierra el bloque aunque queden más
    if (pending + plan.review.filler === 0 && day.reviewsDone === 0) return [];
    // Una o dos tarjetas no son 8 minutos: se dice lo que toma y el resto pasa a la lección (docs/loop/ronda-13-disenador.md, menor 9).
    const cards = day.reviewsDone + pending + plan.review.filler;
    return [{ id: "repaso", kind: "repasar", label: "Repaso", subtitle: finished ? "Hecho hoy" : plan.review.waitingWords ? `${plan.review.waitingWords} palabras nuevas esperan a los próximos días` : "Lo que toca recordar hoy", minutes: Math.min(m, min(cards * REVIEW_CARD_SECONDS)), href: "#/repaso", done: finished || pending + plan.review.filler === 0 }];
  };
  const listen = (mode: ListenMode, m: number): WeekRow[] => {
    const row = (link: ListeningLink, real: ListenMode, key: ListenMode): WeekRow =>
      ({ id: `escucha-${mode}`, kind: "entender", label: real === "video" || (link.yt && mode !== "facil") ? "Video" : mode === "facil" ? "Audio fácil" : mode === "cuento" ? "Cuento con audio" : "Escucha", subtitle: done.has(listenKey(key)) ? "Hecho hoy" : link.yt && (real === "nuevo" || real === "segundo" || real === "video") ? `«${link.title}» · con ${link.questions?.length ? "palabras y preguntas" : "una tarea"}` : LISTEN_SUB[real](link.title), minutes: linkMinutes(link, real, m),
        href: `#/escucha/${focus!.id}/${link.id}/${real}`, done: done.has(listenKey(key)) });
    if (!links) return [{ id: `escucha-${mode}`, kind: "entender", label: "Italiano real", subtitle: `${m} minutos de oír o leer italiano de verdad`, minutes: m, href: "#/real", done: done.has("externa") }];
    if (mode === "cuento") { const story = pack.links?.story; return story ? [row(story, "cuento", "cuento")] : []; }
    // La marca del día se guarda con el modo que de verdad se hizo («dictado» pasa a «nuevo» si aún no oíste nada): se mira cualquiera de los dos.
    const picked = pickLink(links, progress, mode);
    if (!picked) return [];
    const hit = (["nuevo", "segundo", "video", "dictado", "repetir", "reoir"] as ListenMode[]).find((x) => mode !== "facil" && done.has(listenKey(x)));
    return [row(picked.link, picked.mode, hit ?? picked.mode)];
  };
  /** El último día, de los `back` anteriores, en que se hizo algo: solo se pide repetir lo que consta. */
  const lastTime = (back: number, did: (key: string) => boolean) => days.filter((d) => d.date < day.date && dayNumber(d.date) >= dayNumber(day.date) - back && (d.stepsDone ?? []).some(did)).map((d) => d.date).sort().at(-1);
  const useRow = (use: Use, m: number): WeekRow[] => {
    if (!focus) return [];
    const one = (id: string, label: string, subtitle: string, href: string, key: string): WeekRow[] => [{ id, kind: use === "contar" ? "soltura" : "producir", label, subtitle: done.has(key) ? "Hecho hoy" : subtitle, minutes: m, href, done: done.has(key) }];
    const told = today === 5 ? lastTime(5, (k) => k === HABLA_KEY) : undefined;
    if (use === "contar") return one("contar", "Contarlo en voz alta", told ? `Repite lo que contaste el ${WEEKDAYS[weekday(told)].toLowerCase()}, sin mirar` : "Tres veces, sobre el tema de tu módulo", `#/habla/${focus.id}`, HABLA_KEY);
    if (use === "ia") return one("ia", "Hablar con la IA", "Un juego de rol sobre tu módulo", `#/conversar/${focus.id}`, CHAT_KEY);
    if (use === "pareja") return one("pareja", "Con tu pareja", "En italiano, con guion y reloj", `#/pareja/${focus.id}`, PARTNER_KEY);
    const again = use === "reescribir" && !!lastTime(13, (k) => k === WRITE_KEY || k.endsWith(`:${salidaKey("escritura")}`));
    const step = plan.place?.view.steps.find((s) => s.id === "salida");
    const inModule = !again && focus.id === currentId && step?.open && !step.done && !progress?.done[salidaKey("escritura")];
    const key = inModule ? `${moduleProgressId(focus)}:${salidaKey("escritura")}` : WRITE_KEY;
    return one(use, again ? "Escribirlo otra vez" : "Escribir", again ? "Lo último que escribiste, sin mirarlo" : "Un mensaje tuyo sobre el módulo", inModule && !done.has(WRITE_KEY) ? `#/modulo/${focus.id}/salida` : `#/escribir/${focus.id}`, done.has(WRITE_KEY) ? WRITE_KEY : key);
  };
  const exam: WeekRow[] = plan.milestone && !plan.milestone.passed && !plan.unit && !plan.module && !plan.first
    ? [{ id: "examen", kind: "prueba", label: `Ensayo final de ${plan.milestone.level}`, ...examRest(pack, plan.milestone.level, byId.get(`hito:${plan.milestone.level}`)?.pendingExam), href: `#/hito/${plan.milestone.level}`, done: false }] : [];
  /** El bloque de lección: refuerzo y prueba diferida le quitan minutos el día en que tocan, no se suman. */
  const lesson = (m: number): WeekRow[] => {
    if (exam.length) return exam;
    const out: WeekRow[] = [];
    let budget = m * 60;
    if (deferredDue || done.has(DIFERIDA_KEY)) { const s = DEFERRED_SIZE * estimateSeconds("translate", samples); out.push({ id: "diferida", kind: "repasar", label: "Prueba diferida", subtitle: done.has(DIFERIDA_KEY) ? "Hecho hoy" : "Frases de lecciones que terminaste hace dos semanas o más", minutes: min(s), href: "#/diferida", done: done.has(DIFERIDA_KEY) }); budget -= s; }
    else if ((weak.length > 0 && !firstDay && finishedUnits.length > 0) || done.has(REFUERZO_KEY)) { const s = 10 * estimateSeconds("cloze", samples); out.push({ id: "refuerzo", kind: "repasar", label: "Refuerzo", subtitle: done.has(REFUERZO_KEY) ? "Hecho hoy" : "Lo que más te cuesta: 10 frases", minutes: min(s), href: "#/debiles", done: done.has(REFUERZO_KEY) }); budget -= s; }
    return budget >= MIN_BLOCK || !out.length ? [...out, ...pathRows(plan, day, pack, samples, budget, spent)] : out;
  };

  const spent = pathSecondsToday(day, pack, samples, moduleViews(pack.course, units).modules);
  const place = plan.place?.view ?? plan.module?.view;
  const times = place && Object.fromEntries([...place.units.map((u) => [u.unit.id, lessonSeconds(u, pack, samples)] as const), ...place.steps.filter((s) => s.id !== "capsulas" && !s.done).map((s) => [s.id, stageSeconds(place, s.id, pack, samples)] as const)]);
  /** Cierra el plan: cuenta lo ya hecho que no sale en ninguna fila y explica el total si no es el elegido. */
  const finish = (p: WeekPlan): WeekPlan => {
    const loose = spent > 0 && p.rows.some((r) => r.id === "leccion" && !r.done) ? min(spent) : 0;
    return { ...p, spent: loose, timeNote: whyTime(p.rows, loose, minutes, today), times };
  };
  const missed = missedDays(days, day.date);
  const base = { minutes, today, focus, week, finished };
  // Vuelta tras una semana o más: repasar y repetir la última lección terminada.
  const last = missed >= COMEBACK_AFTER ? units.filter((u) => u.completed && !isPlaced(u) && u.completedAt && /^u\d+$/.test(u.unitId)).sort((a, b) => a.completedAt!.localeCompare(b.completedAt!)).at(-1) : undefined;
  const lastUnit = last && pack.course.units.find((u) => u.id === last.unitId);
  if (lastUnit) {
    const repeat: WeekRow = { id: "repetir-leccion", kind: "estudiar", label: "Repetir tu última lección", subtitle: done.has(`${lastUnit.id}:practica`) ? "Hecho hoy" : lastUnit.title, minutes: 15, href: `#/unidad/${lastUnit.id}/practica`, done: done.has(`${lastUnit.id}:practica`) };
    const rows = minutes === 15 ? review(15) : [...review(15), repeat, ...listen("reoir", 7), ...(minutes === 75 ? [...useRow("ia", 15), ...listen("facil", 15)] : [])];
    return finish({ ...base, rows: rows.length ? rows : [repeat], note: `Volviste después de ${missed} días. Esta vez se repasa y se repite tu última lección, sin palabras nuevas. Nada se acumula.` });
  }
  const note = catchingUp(days, day.date) && missed >= PAUSE_AFTER ? `Pasaron ${missed} días. Hasta que termines el repaso no entran palabras nuevas. Nada se acumula.` : undefined;

  const start = !anyLesson && !plan.milestone;   // aún no terminas ninguna lección: todavía no hay de qué hablar ni qué rehacer
  const placed = start && units.some(isPlaced);   // recién ubicado: la prueba y la Ruta dicen «empiezas en…», y Hoy también
  const shape = start ? WEEK_SHAPE[0] : WEEK_SHAPE[today];
  const rep = review(8);
  // Lo más débil de tu examen suma una sesión los días con lección, y le quita esos minutos a la lección: el total no cambia.
  const turn = nivel?.weak.length && minutes > 15 && shape.lesson > 0 && !exam.length ? nivel.weak[today % nivel.weak.length] : undefined;
  const why = turn && `Por tu examen: ${turn.points !== undefined ? `${turn.points} de ${MAX_POINTS} en ${SKILL_IN[turn.skill]} de ${turn.level}` : `${SKILL_IN[turn.skill]} es de lo que menos tienes`}`.replace(".", ",");
  const boost: WeekRow[] = !turn ? [] : (turn.skill === "escucha" ? listen("facil", minutes === 75 ? 15 : 8)
    : turn.skill === "lectura" ? [{ id: "leer-extra", kind: "entender" as const, label: "Leer más", minutes: 8, href: "#/leer", done: (day.freeRead?.length ?? 0) > 0 }]
    : turn.skill === "escritura" ? (shape.use.some(([u]) => u === "escribir" || u === "reescribir") ? [] : useRow("escribir", 8))
    : shape.use.some(([u]) => u === "contar" || u === "ia") ? [] : useRow("contar", 8)).map((r) => ({ ...r, id: `refuerzo-${turn.skill}`, subtitle: r.done ? "Hecho hoy" : why }));
  const easyFirst = turn?.skill === "escucha" && minutes === 75;   // ese día ya trae un audio fácil: se adelanta, no se suma otro
  const extra = 8 - (rep[0]?.minutes ?? 0) - (easyFirst ? 0 : boost.reduce((n, r) => n + r.minutes, 0));   // lo que el repaso no usa va a la lección
  let rows: WeekRow[];
  if (minutes === 15) rows = [...(exam.length ? exam : rep.length && !placed ? rep : lesson(8)), ...listen("reoir", 7)];
  else {
    // Antes de terminar la primera lección, la lección va primero: abrir la app y encontrar un audio real sin texto como primer paso
    // desanima a quien aún no sabe decir «ciao» (ronda 0 del loop, grave 5). Después el orden es el del plan: oír y luego estudiar.
    const heard = shape.listen ? listen(...shape.listen) : [];
    const easy = minutes === 75 ? listen("facil", 15) : [];
    const spare = (shape.listen && heard.length ? shape.listen[1] - heard[0].minutes : 0) + (easy.length ? 15 - easy[0].minutes : 0);   // lo que el video no usa (o usa de más) también va a la lección
    const lessonMin = shape.lesson ? Math.max(8, shape.lesson + extra + spare) : 0, lessonRows = lessonMin ? lesson(lessonMin) : exam;
    rows = [...(placed ? [...lessonRows, ...rep, ...heard] : start ? [...rep, ...lessonRows, ...heard] : [...(shape.review ? rep : []), ...heard, ...lessonRows]), ...shape.use.flatMap(([u, m]) => useRow(u, u === "ia" && minutes === 75 ? m + 15 : m))];
    if (minutes === 75) {
      if (shape === WEEK_SHAPE[6]) rows = [...rep, ...rows, ...(exam.length ? [] : lesson(22 + extra + spare))];
      else if (!start && !shape.use.some(([u]) => u === "ia")) rows.push(...useRow("ia", 15));
      else if (start) rows = [...(placed ? [...lesson(37 + extra + spare), ...rep] : [...rep, ...lesson(37 + extra + spare)]), ...listen("nuevo", 15)];
      if (!easyFirst) rows.push(...easy);
    }
  }
  if (boost.length) { const k = rows.findIndex((r) => r.id === "leccion"); rows.splice(k < 0 ? rows.length : k, 0, ...boost); }   // antes de la lección: así no queda para el final
  // El día del examen, lo demás solo entra si cabe en el tiempo elegido.
  if (exam.length) { let room = minutes - exam[0].minutes; rows = rows.filter((r) => { if (r.id === "examen") return true; if (r.minutes > room) return false; room -= r.minutes; return true; }); }
  return finish({ ...base, rows, note });
}
