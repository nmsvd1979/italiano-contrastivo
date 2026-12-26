import type { ContentPack, CourseModule, Reading, Unit } from "../content/load";
import { fluidezKey, hablaMissing, type ModuleNext, type ModuleStepId, type ModuleView, moduleTestItems, salidaKey, textosMissing } from "./modules";
import { stepsFor, needed } from "./course";
import type { StepId } from "./store";
import { talkRounds } from "./fluency";
import { HUMAN_DICTATION_SIZE, isHumanDictation } from "./humanDictation";
import { INTERVIEW_ID } from "./interview";
import { INTONATION_SIZE, isIntonation } from "./intonation";
import { answerSteps, keyPhrases, phraseSteps } from "./phraseLesson";
import { stepSeconds as rawStepSeconds } from "./steps";
import { estimateSeconds, remember, type Samples } from "./timing";

/**
 * Cuánto dura cada etapa de un módulo, según lo que contiene. Antes era una cifra fija por etapa (6 min de textos hubiera 2 o 7), y por eso el plan del
 * día no cuadraba. Los ritmos son criterio propio, no medido; los de los ejercicios se ajustan a los tiempos reales de uso (`timing.ts`).
 */
const WORD_SECONDS = 1;        // leer u oír una palabra italiana, a ritmo de principiante
const QUESTION_SECONDS = 20;   // leer la pregunta en italiano, volver al texto y contestar
const OPEN_SECONDS = 45;       // abrir, leer la consigna y ver el resultado
const TURN_SECONDS = 25;       // cada turno de un juego de rol: oír la otra voz, o responder y compararte
const INTERVIEW_SECONDS = 5 * 60;
const WRITE_WORD_SECONDS = 15; // escribir un mensaje propio, con su revisión

export const stepSeconds = (unit: Unit, step: StepId, pack: ContentPack, samples: Samples = {}): number => remember(pack, `${unit.id}:${step}`, samples, () => rawStepSeconds(unit, step, pack, samples));

const count = (s?: string) => (s ? s.split(/\s+/).filter(Boolean).length : 0);
const wordsOf = (r: Reading): number => {
  const table = (r as { table?: { rows?: string[][] } }).table;
  return r.sentences.reduce((n, s) => n + count(s.it), 0) + (table?.rows ?? []).flat().reduce((n, c) => n + count(String(c)), 0);
};

/** Un texto, dictado o ronda de entonación de la etapa «Textos». Se lee u oye dos veces y se contestan las preguntas. */
export function textSeconds(id: string, pack: ContentPack, samples: Samples = {}): number {
  if (isHumanDictation(id)) return OPEN_SECONDS + HUMAN_DICTATION_SIZE * estimateSeconds("dictation", samples);
  if (isIntonation(id)) return OPEN_SECONDS + INTONATION_SIZE * estimateSeconds("choice", samples);
  const r = pack.readings?.find((x) => x.id === id);
  return r ? OPEN_SECONDS + 2 * WORD_SECONDS * wordsOf(r) + r.questions.length * QUESTION_SECONDS : 0;
}

/** Una práctica hablada (juego de rol, tarea oral o preguntas por voz). */
export function talkSeconds(id: string, pack: ContentPack): number {
  if (id === INTERVIEW_ID) return INTERVIEW_SECONDS;
  const rp = pack.speaking?.roleplays.find((x) => x.id === id);
  if (rp) return OPEN_SECONDS + (Number(rp.to) - Number(rp.from) + 1) * TURN_SECONDS;
  return (pack.speaking?.tasks.find((x) => x.id === id)?.minutes ?? 4) * 60;
}
export const writeSeconds = (m: CourseModule): number => OPEN_SECONDS + (m.writing_min ?? 20) * WRITE_WORD_SECONDS;

/** Las partes de una etapa que aún faltan, cada una con su duración: es lo que se puede hacer un día y dejar el resto para otro. */
export function stageParts(view: ModuleView, step: ModuleStepId, pack: ContentPack, samples: Samples = {}, all = false): { label: string; seconds: number }[] {
  const { module } = view, progress = all ? { ...view.progress, done: {} } : view.progress;
  const entry = pack.readings?.find((r) => r.id === module.entry_reading);
  switch (step) {
    case "entrada": {
      const phrases = phraseSteps(keyPhrases(module, entry, pack.speaking), entry, answerSteps(module, pack.speaking, pack.speakingAnswers)).length;
      return [{ label: "Entrada", seconds: OPEN_SECONDS + (entry ? 2 * WORD_SECONDS * wordsOf(entry) + entry.questions.length * QUESTION_SECONDS : 0) + phrases * estimateSeconds("choice", samples) }];
    }
    case "textos": return textosMissing(module, progress).map((id) => ({ label: "texto", seconds: textSeconds(id, pack, samples) }));
    case "salida": return [
      ...hablaMissing(module, progress).map((id) => ({ label: "práctica hablada", seconds: talkSeconds(id, pack) })),
      ...(progress.done[salidaKey("escritura")] ? [] : [{ label: "mensaje escrito", seconds: writeSeconds(module) }]),
    ];
    case "fluidez": return [
      ...(progress.done[fluidezKey("escucha")] ? [] : [{ label: "escuchar", seconds: OPEN_SECONDS + 3 * WORD_SECONDS * (entry ? wordsOf(entry) : 60) }]),
      { label: "contar", seconds: OPEN_SECONDS * 2 + talkRounds(module.level).reduce((a, b) => a + b, 0) },
    ];
    case "cierre": return [{ label: "Prueba final", seconds: remember(pack, `${module.id}:cierre`, samples, () => moduleTestItems(view, pack).length * estimateSeconds("translate", samples)) }];
  }
}
const sum = (xs: { seconds: number }[]) => xs.reduce((n, x) => n + x.seconds, 0);

/** Segundos de una etapa: lo que falta o, con `all`, la etapa entera. */
export function stageSeconds(view: ModuleView, step: ModuleNext, pack: ContentPack, samples: Samples = {}, all = false): number {
  if (step !== "capsulas") return sum(stageParts(view, step, pack, samples, all));
  return view.units.reduce((n, u) => n + (u.progress.completed && !all ? 0 : lessonSeconds(u, pack, samples, all)), 0);
}
/** Segundos de una lección: los pasos que faltan o, con `all`, todos. */
export const lessonSeconds = (u: ModuleView["units"][number], pack: ContentPack, samples: Samples = {}, all = false): number =>
  stepsFor(u.unit).filter((s) => all || needed(u.progress, s)).reduce((n, s) => n + stepSeconds(u.unit, s, pack, samples), 0);

/** Lo que dura el módulo entero y lo que le queda (solo la ruta obligatoria: sin audios de internet ni la sesión con la pareja). */
export function moduleSeconds(view: ModuleView, pack: ContentPack, samples: Samples = {}): { total: number; left: number } {
  const of = (all: boolean) => view.steps.reduce((n, s) => n + (s.done && !all ? 0 : stageSeconds(view, s.id, pack, samples, all)), 0);
  return { total: of(true), left: of(false) };
}
