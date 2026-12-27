import examTopics from "../../../schemas/data/exam-topics.json";
import type { Course, Unit } from "../content/load";
import type { LevelRecord, UnitProgress } from "./store";

/**
 * Tu nivel sale del examen oficial de muestra, que haces fuera de la app (biblioteca/prueba-de-nivel). La prueba de la app solo dice qué
 * lecciones sabes. El examen entrega un código con puntajes y temas fallados: nunca preguntas, que tienen derechos de autor.
 */
export type Skill = "lectura" | "escucha" | "gramatica" | "escritura" | "habla";
export const SKILLS: { id: Skill; label: string }[] = [
  { id: "lectura", label: "Lectura" }, { id: "escucha", label: "Escucha" }, { id: "gramatica", label: "Gramática" }, { id: "escritura", label: "Escritura" }, { id: "habla", label: "Habla" },
];
/** Las tres que corrige el examen; las otras dos las evalúa una persona. */
export const CORE: Skill[] = ["lectura", "escucha", "gramatica"];
export const LEVEL_ORDER = ["A1", "A2", "B1", "B2"];
/** Lo que se guarda en `skills` cuando alguien evaluó y todavía no llegas a A1. */
export const BELOW_A1 = "Aún no A1";
/** CILS A1 y A2: 12 puntos por habilidad y se aprueba con 7 en cada una (Linee guida CILS, Università per Stranieri di Siena, p. 18 del PDF). */
export const MAX_POINTS = 12;
export const PASS_POINTS = 7;
const rank = (level?: string) => (level ? LEVEL_ORDER.indexOf(level) : -1);
const TOPICS: Record<string, { label_es: string; units: string[] }> = examTopics.topics;

// --- El código del examen ---

const LETTER: Record<string, Skill> = { L: "lectura", E: "escucha", G: "gramatica" };
/** Suma de control: la misma cuenta que hace la página del examen (`control` en biblioteca/prueba-de-nivel/index.html). */
export function checksum(text: string): string {
  let n = 0;
  for (let i = 0; i < text.length; i++) n = (n + text.charCodeAt(i) * (i + 1)) % 1296;
  return `0${n.toString(36).toUpperCase()}`.slice(-2);
}
export type ExamCode = Pick<LevelRecord, "scores" | "topics">;
export type CodeResult = { ok: true; exam: ExamCode } | { ok: false; error: string };
const CUT = "El código está incompleto o cambió al copiarlo. Vuelve al examen, usa «Copiar resultado» y pégalo entero.";

/** Lee el código, p. ej. `ITA1;A1:L11/12,E10/12,G9/12;T:art2/10;K7F`. Acepta espacios y saltos de línea que añada el correo o las notas. */
export function readExamCode(raw: string): CodeResult {
  const text = raw.replace(/\s+/g, "");
  if (!text) return { ok: false, error: "Pega aquí el código que te dio el examen." };
  if (!/^ITA\d/.test(text)) return { ok: false, error: "Ese texto no es el código del examen. Empieza con ITA y aparece en «Código para tu app»." };
  if (!text.startsWith("ITA1;")) return { ok: false, error: "Ese código es de otra versión del examen. Actualiza la app y vuelve a pegarlo." };
  const m = text.match(/^(.+);K([0-9A-Z]{2})$/);
  if (!m || checksum(m[1]) !== m[2]) return { ok: false, error: CUT };
  const scores: Record<string, Record<string, number>> = {}, topics: Record<string, [number, number]> = {};
  for (const part of m[1].split(";").slice(1)) {
    const [head, body = ""] = part.split(":");
    if (head === "T") {
      for (const t of body.split(",")) { const x = t.match(/^([a-z]+)(\d+)\/(\d+)$/); if (!x || !TOPICS[x[1]]) return { ok: false, error: CUT }; topics[x[1]] = [Number(x[2]), Number(x[3])]; }
    } else if (head === "A1" || head === "A2") {
      scores[head] = {};
      for (const s of body.split(",")) { const x = s.match(/^([LEG])(\d+(?:\.\d+)?)\/12$/); if (!x || Number(x[2]) > MAX_POINTS) return { ok: false, error: CUT }; scores[head][LETTER[x[1]]] = Number(x[2]); }
    } else return { ok: false, error: CUT };
  }
  return Object.keys(scores).length ? { ok: true, exam: { scores, ...(Object.keys(topics).length ? { topics } : {}) } } : { ok: false, error: CUT };
}

// --- El nivel ---

/** Una habilidad: el nivel que tienes, o el más bajo que no aprobaste si todavía no apruebas ninguno. */
export type SkillLevel = { level?: string; below?: string; points: Partial<Record<string, number>> };
export type Nivel = {
  skills: Partial<Record<Skill, SkillLevel>>;
  /** El de la habilidad más baja de las medidas. */ general: { level?: string; below?: string };
  /** Falta medir alguna habilidad. */ partial: boolean; missing: Skill[];
  /** El nivel que toca lograr. */ target?: string;
  /** Lo más débil frente a ese nivel, sin la gramática (se trata tema por tema). La peor primero. */ weak: { skill: Skill; points?: number; level?: string }[];
  /** El último examen con código: sus temas fallados son los que se comprueban. */ exam?: LevelRecord;
  /** Cambia con cada resultado nuevo: volver al plan normal vale solo para este. */ id: string;
};

const chrono = (a: LevelRecord, b: LevelRecord) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
export function nivelOf(records: LevelRecord[]): Nivel | null {
  const official = records.filter((r) => r.kind === "oficial").sort(chrono);
  if (!official.length) return null;
  const skills: Nivel["skills"] = {};
  for (const { id } of SKILLS) {
    const points: Partial<Record<string, number>> = {};
    let noted: string | undefined, notedLast = false;
    for (const r of official) {
      let scored = false;
      for (const [level, s] of Object.entries(r.scores ?? {})) if (s[id] !== undefined) { points[level] = s[id]; scored = true; }
      if (scored) notedLast = false;
      else if (r.skills?.[id]) { noted = r.skills[id]; notedLast = true; }
    }
    const passed = LEVEL_ORDER.filter((l) => (points[l] ?? 0) >= PASS_POINTS).at(-1), failed = LEVEL_ORDER.find((l) => points[l] !== undefined && points[l]! < PASS_POINTS);
    if (notedLast) skills[id] = noted === BELOW_A1 ? { below: "A1", points } : { level: noted, points };
    else if (passed) skills[id] = { level: passed, points };
    else if (failed) skills[id] = noted && rank(noted) >= 0 && rank(noted) < rank(failed) ? { level: noted, points } : { below: failed, points };
  }
  const measured = SKILLS.map((s) => s.id).filter((s) => skills[s]);
  if (!measured.length) return null;
  const below = measured.map((s) => skills[s]!.below).filter((x) => !!x).sort((a, b) => rank(a) - rank(b))[0];
  const general = below ? { below } : { level: measured.map((s) => skills[s]!.level!).sort((a, b) => rank(a) - rank(b))[0] };
  const target = general.below ?? LEVEL_ORDER[rank(general.level) + 1];
  const best = Math.max(...measured.map((s) => rank(skills[s]!.level)));
  const weak = measured.filter((s) => s !== "gramatica").flatMap((s) => {
    const k = skills[s]!, points = target ? k.points[target] : undefined;
    const short = target !== undefined && rank(k.level) < rank(target);   // aún no llega al nivel que toca
    return short && (points !== undefined || rank(k.level) < best) ? [{ skill: s, points, level: points !== undefined ? target : undefined }] : [];
  }).sort((a, b) => (a.points ?? PASS_POINTS) - (b.points ?? PASS_POINTS));
  const missing = SKILLS.map((s) => s.id).filter((s) => !skills[s]);
  return { skills, general, partial: missing.length > 0, missing, target, weak, exam: official.filter((r) => r.scores).at(-1), id: official.at(-1)!.id };
}

/** Lo que ya midió el examen por completo (lectura, escucha y gramática) y su nivel. */
export const coveredLevel = (n: Nivel | null): string | undefined => (n && CORE.every((s) => n.skills[s]) ? n.general.level : undefined);
export const nivelName = (n: Nivel): string => n.general.level ?? `Aún no ${n.general.below}`;

const names = (skills: Skill[]) => { const l = skills.map((s) => SKILLS.find((x) => x.id === s)!.label.toLowerCase()); return l.length > 1 ? `${l.slice(0, -1).join(", ")} y ${l.at(-1)}` : l[0] ?? ""; };
/** Título y explicación del resultado. */
export function nivelText(n: Nivel): { title: string; text: string } {
  const core = CORE.filter((s) => n.skills[s]), t = n.target;
  const ready = core.filter((s) => t && rank(n.skills[s]!.level) >= rank(t)), short = core.filter((s) => t && rank(n.skills[s]!.level) < rank(t));
  const other = SKILLS.map((s) => s.id).filter((s) => !CORE.includes(s) && n.skills[s] && t && rank(n.skills[s]!.level) < rank(t));
  const tried = !!t && core.some((s) => n.skills[s]!.points[t] !== undefined);
  if (n.general.below) {
    const lack = [...short, ...other];
    return { title: ready.length ? `Lo que falta es ${names(lack)}` : `Todavía no tienes ${n.general.below}`, text: ready.length ? `Aprobaste ${names(ready)}. Tu plan refuerza lo que falta, sin repetir lecciones que ya hiciste.` : "Sigue tu camino en la app: enseña justo lo que pide ese examen. Después te mides otra vez." };
  }
  const title = `Tienes ${n.general.level} en lo que ya mediste`;
  if (tried && short.length) return { title, text: ready.length ? `En ${t} ya apruebas ${names(ready)}. Te ${short.length === 1 ? "falta" : "faltan"} ${names(short)}.` : `En ${t} todavía no apruebas. Tu plan refuerza lo que falta.` };
  if (other.length) return { title, text: `Lo que te frena es ${names(other)}. Tu plan lo refuerza.` };
  return { title, text: n.general.level === "A1" ? "El paso siguiente es A2. Cuando quieras, haz también ese examen." : "La app llega hasta A2. Úsala para encontrar vacíos y no perder lo que sabes." };
}

// --- Las lecciones ---

export type TopicCheck = { topic: string; label: string; failed: number; total: number; units: Unit[] };
/**
 * Temas fallados en el último examen con sus lecciones por comprobar. Una lección que todavía no llega en tu camino se ofrece solo si tu
 * gramática ya cubre el nivel anterior: a quien empieza, el curso se la enseñará en su momento. `later`: esas lecciones que llegarán solas.
 */
export function topicsToCheck(n: Nivel | null, course: Course, units: UnitProgress[], reached: ReadonlySet<string>): { check: TopicCheck[]; later: Unit[]; words?: [number, number] } {
  const exam = n?.exam, byId = new Map(course.units.map((u) => [u.id, u])), have = new Map(units.map((u) => [u.unitId, u]));
  const known = rank(n?.skills.gramatica?.level), checked = new Set(exam?.checked);
  const check: TopicCheck[] = [], later: Unit[] = [];
  for (const [topic, [failed, total]] of Object.entries(exam?.topics ?? {})) {
    const pending = (TOPICS[topic]?.units ?? []).flatMap((id) => byId.get(id) ?? []).filter((u) => !checked.has(u.id) && !have.get(u.id)?.wanted);
    const now = pending.filter((u) => have.get(u.id)?.completed || reached.has(u.id) || rank(u.level) <= known + (known >= 0 ? 1 : 0));
    later.push(...pending.filter((u) => !now.includes(u)));
    if (now.length) check.push({ topic, label: TOPICS[topic].label_es, failed, total, units: now });
  }
  return { check, later, words: exam?.topics?.voc };
}

// --- Usar o no el resultado en el plan ---

const NORMAL_KEY = "italiano-contrastivo.plan-normal";
/** «Volver al plan normal» vale para este resultado; con uno nuevo, el plan vuelve a usarlo. */
export function planIsNormal(id: string): boolean { try { return localStorage.getItem(NORMAL_KEY) === id; } catch { return false; } }
export function setPlanNormal(id: string | null): void { try { if (id) localStorage.setItem(NORMAL_KEY, id); else localStorage.removeItem(NORMAL_KEY); } catch { /* sin almacenamiento: el plan sigue adaptado */ } }
