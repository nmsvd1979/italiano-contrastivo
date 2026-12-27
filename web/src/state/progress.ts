import type { Course, Unit } from "../content/load";
import type { Card } from "../generated/card";
import { applyPractice, applyTest, closeWanted, emptyProgress, markStep, masterByCheck } from "./course";
import { applyModuleTest, fluidezKey, hablaKey, hablaMissing, markModuleStep, audioKey, moduleProgressId, salidaKey, salidaMissing, textoKey, textosMissing, unvoicedKey, type ModuleStepId, type SalidaPart } from "./modules";
import { newCard, review } from "./srs";
import { localDate, type DayMinutes, type PartnerSessionLog, type Store, type StepId, type UnitProgress } from "./store";
import { normalizeDay } from "./session";
import { updateDayStrict } from "./attempts";
import { EXTERNA_KEY, HABLA_KEY, REFUERZO_KEY } from "./dayplan";
import { DIFERIDA_KEY } from "./deferred";
import { addSeconds, type Strand } from "./strands";
import { CHAT_KEY, listenKey, PARTNER_KEY, WRITE_KEY, type ListenMode } from "./weekplan";

// Todas las escrituras del día pasan por la misma cola que los intentos y el tiempo medido: si no, dos que leen a la vez se pisan.
const bumpDay = (store: Store, key: string, now: Date): Promise<void> =>
  updateDayStrict(store, now, (day) => { const steps = day.stepsDone ?? []; return steps.includes(key) ? day : { ...day, stepsDone: [...steps, key] }; });

/** Anota que hoy se hizo la tanda de «Lo que más te cuesta» (el Refuerzo del plan de hoy). */
export const finishRefuerzo = (store: Store, now: Date): Promise<void> => bumpDay(store, REFUERZO_KEY, now);

/** Anota que hoy se registró tiempo con italiano real (la fila «Italiano real» de Hoy). */
export const finishExterna = (store: Store, now: Date): Promise<void> => bumpDay(store, EXTERNA_KEY, now);

/** Deshace un registro hecho por error: resta los minutos y, si la fila de Hoy quedó hecha con él, la abre otra vez. */
export const undoExterna = (store: Store, strand: Strand, seconds: number, wasDone: boolean, now: Date): Promise<void> =>
  updateDayStrict(store, now, (day) => ({ ...day, seconds: { ...day.seconds, [strand]: Math.max(0, (day.seconds?.[strand] ?? 0) - seconds) }, stepsDone: wasDone ? day.stepsDone : (day.stepsDone ?? []).filter((s) => s !== EXTERNA_KEY) }));

/** Anota que hoy hiciste «Hablar» del plan (los segundos ya se sumaron a «Fluidez» en TalkRun). */
export const finishHablaDiaria = (store: Store, now: Date): Promise<void> => bumpDay(store, HABLA_KEY, now);

/** Anota la prueba diferida de hoy: el resultado (se suma al de hoy si se hizo más de una vez) y la marca para el plan de Hoy. */
export const finishDeferred = (store: Store, correct: number, total: number, now: Date): Promise<void> =>
  updateDayStrict(store, now, (day) => {
    const steps = day.stepsDone ?? [];
    return { ...day, stepsDone: steps.includes(DIFERIDA_KEY) ? steps : [...steps, DIFERIDA_KEY], deferred: { ok: (day.deferred?.ok ?? 0) + correct, n: (day.deferred?.n ?? 0) + total } };
  });

const load = async (store: Store, unitId: string) => (await store.getUnit(unitId)) ?? emptyProgress(unitId);

/** Marca un paso como hecho (los pasos completados no se «des-hacen» al repetirlos). */
export async function finishStep(store: Store, unitId: string, step: StepId, now: Date, /** Aciertos a la primera (en la práctica decide si la segunda es opcional). */ score?: { correct: number; total: number }): Promise<UnitProgress> {
  const before = await load(store, unitId);
  const marked = markStep(before, step, now);
  const p = step === "practica" && score && !before.completed && !before.done.practica ? applyPractice(marked, score.correct, score.total) : marked;
  await store.putUnit(step === "practica" && before.completed && before.mastery !== "comprobada" ? closeWanted(p, now) : p);   // una lección ya hecha se recupera con su práctica
  await bumpDay(store, `${unitId}:${step}`, now);
  return p;
}

/** Registra la prueba de la unidad; si aprueba, la unidad queda completada. */
export async function finishTest(store: Store, unitId: string, correct: number, total: number, now: Date): Promise<{ progress: UnitProgress; passed: boolean }> {
  const r = applyTest(await load(store, unitId), correct, total, now);
  await store.putUnit(r.progress);
  await bumpDay(store, `${unitId}:prueba`, now);
  return r;
}

/** Prueba corta: las lecciones con sus dos aciertos quedan hechas y su tema entra al repaso espaciado (primer repaso «Bien»). Lo que ya estaba hecho no cambia. */
export async function placeUnits(store: Store, mastered: Unit[], now: Date): Promise<void> {
  const have = new Set((await store.allCards()).map((c: Card) => c.id));
  for (const u of mastered) {
    const p = await load(store, u.id);
    await store.putUnit(p.completed ? closeWanted(p, now) : masterByCheck(p, now));
    const id = `error_code:${u.codes[0]}`;
    if (!have.has(id)) {
      const { card, log } = review(newCard({ kind: "error_code", ref: u.codes[0] }, "not_applicable", now), 3, now, { origin: "review" });
      await store.putCard(card);
      await store.addReviewLog(log);
    }
  }
}

/** Estas lecciones entran primero al plan. */
export async function wantUnits(store: Store, units: Unit[], by: NonNullable<UnitProgress["wanted"]>["by"], now: Date): Promise<void> {
  for (const u of units) { const p = await load(store, u.id); if (!p.wanted) await store.putUnit({ ...p, wanted: { at: now.toISOString(), by } }); }
}
/** Fallaste en un repaso el tema de una lección que solo habías comprobado con dos preguntas: vuelve al plan. */
export async function wantFromReview(store: Store, course: Course, code: string, now: Date): Promise<void> {
  const unit = course.units.find((u) => u.codes[0] === code);
  if (unit && (await store.getUnit(unit.id))?.mastery === "comprobada") await wantUnits(store, [unit], "repaso", now);
}
/** Deja atrás los módulos sin terminar de un nivel que tu examen oficial ya cubre, o vuelve a ellos (`on` = false). */
export async function leaveLevel(store: Store, course: Course, level: string, on: boolean, now: Date): Promise<void> {
  for (const m of (course.modules ?? []).filter((x) => x.level === level)) {
    const { skipped, ...p } = await load(store, moduleProgressId(m));
    if (on && !p.completed) await store.putUnit({ ...p, skipped: skipped ?? now.toISOString() });
    else if (!on && skipped) await store.putUnit(p);
  }
}

export const unitOf = (course: Course, id: string): Unit | undefined => course.units.find((u) => u.id === id);


/** Marca un paso del módulo (Entrada, Fluidez…). Los ya hechos no se deshacen. */
export async function finishModuleStep(store: Store, moduleId: string, step: ModuleStepId, now: Date): Promise<UnitProgress> {
  const p = markModuleStep(await load(store, moduleProgressId(moduleId)), step, now);
  await store.putUnit(p);
  await bumpDay(store, `${moduleProgressId(moduleId)}:${step}`, now);
  return p;
}

/** Marca la primera parte de la Fluidez (releer y reescuchar a tres velocidades); la segunda, el 4/3/2, completa el paso. */
export async function finishFluidezEscucha(store: Store, moduleId: string, now: Date): Promise<UnitProgress> {
  const p = await load(store, moduleProgressId(moduleId));
  const q = { ...p, done: { ...p.done, [fluidezKey("escucha")]: p.done[fluidezKey("escucha")] ?? now.toISOString() } };
  await store.putUnit(q);
  return q;
}

/** Marca un texto real del módulo como leído; cuando están todos, el paso «Textos reales» queda hecho. */
export async function finishModuleText(store: Store, module: import("../content/load").CourseModule, textId: string, now: Date): Promise<UnitProgress> {
  let p = await load(store, moduleProgressId(module.id));
  p = { ...p, done: { ...p.done, [textoKey(textId)]: p.done[textoKey(textId)] ?? now.toISOString() } };
  if (textosMissing(module, p).length === 0) p = markModuleStep(p, "textos", now);
  await store.putUnit(p);
  await bumpDay(store, `${moduleProgressId(module.id)}:${textoKey(textId)}`, now);
  return p;
}

/**
 * Marca una parte de la Salida. La parte hablada pide TODOS los juegos de rol y tareas orales del módulo: con `itemId` se marca ese y la parte
 * queda hecha cuando están todos; sin `itemId` se da por hecha entera. Con todas las partes, la Salida queda hecha.
 */
export async function finishSalidaPart(store: Store, module: import("../content/load").CourseModule, part: SalidaPart, now: Date, itemId?: string, /** Solo al hablar: ¿grabaste tu voz? Sin grabar cuenta igual, pero queda anotado. */ recorded?: boolean): Promise<UnitProgress> {
  let p = await load(store, moduleProgressId(module.id));
  const at = now.toISOString();
  if (part === "habla" && itemId) {
    p = { ...p, done: { ...p.done, [hablaKey(itemId)]: p.done[hablaKey(itemId)] ?? at } };
    if (recorded !== undefined) {
      const { [unvoicedKey(itemId)]: _old, ...rest } = p.done;
      p = { ...p, done: recorded ? rest : { ...rest, [unvoicedKey(itemId)]: at } };
    }
    if (hablaMissing(module, p).length === 0) p = { ...p, done: { ...p.done, [salidaKey("habla")]: p.done[salidaKey("habla")] ?? at } };
  } else {
    p = { ...p, done: { ...p.done, [salidaKey(part)]: p.done[salidaKey(part)] ?? at } };
  }
  if (salidaMissing(module, p).length === 0) p = markModuleStep(p, "salida", now);
  await store.putUnit(p);
  await bumpDay(store, `${moduleProgressId(module.id)}:${salidaKey(part)}${itemId ? `:${itemId}` : ""}`, now);
  return p;
}

/** Registra la prueba de cierre del módulo; con 80 % o más el módulo queda completado y se abre el siguiente. */
export async function finishModuleTest(store: Store, moduleId: string, correct: number, total: number, now: Date, missed: string[] = []): Promise<{ progress: UnitProgress; passed: boolean }> {
  const r = applyModuleTest(await load(store, moduleProgressId(moduleId)), correct, total, now);
  await store.putUnit({ ...r.progress, lastExam: { at: now.toISOString(), total: total ? correct / total : 0, passed: r.passed, missed } });
  await bumpDay(store, `${moduleProgressId(moduleId)}:cierre`, now);
  return r;
}

/** Guarda cuánto tiempo hay hoy. Solo cambia ese día. */
export const chooseMinutes = (store: Store, minutes: DayMinutes, now: Date): Promise<void> => updateDayStrict(store, now, (day) => ({ ...day, minutes }));

/** Anota un audio o video externo: queda «Oído» en su módulo y suma sus minutos a «Entender», todo o nada en el día. */
export async function finishListening(store: Store, moduleId: string, linkId: string, mode: ListenMode, minutes: number, now: Date): Promise<void> {
  const p = await load(store, moduleProgressId(moduleId));
  await store.putUnit({ ...p, done: { ...p.done, [audioKey(linkId)]: p.done[audioKey(linkId)] ?? now.toISOString() } });
  await updateDayStrict(store, now, (day) => {
    const steps = day.stepsDone ?? [];
    return addSeconds({ ...day, stepsDone: steps.includes(listenKey(mode)) ? steps : [...steps, listenKey(mode)] }, "entrada", minutes * 60);
  });
}

/** Cierra una sesión con la pareja: el tiempo real suma a «Escribir y hablar» y el resultado queda en el módulo. */
export async function finishPartnerSession(store: Store, moduleId: string, session: PartnerSessionLog): Promise<void> {
  const now = new Date(session.at);
  const p = await load(store, moduleProgressId(moduleId));
  await store.putUnit({ ...p, sessions: [...(p.sessions ?? []), session] });
  await updateDayStrict(store, now, (day) => {
    const steps = day.stepsDone ?? [];
    return addSeconds({ ...day, stepsDone: steps.includes(PARTNER_KEY) ? steps : [...steps, PARTNER_KEY] }, "salida", session.seconds);
  });
}

/** Anota que hoy conversaste con la IA o escribiste el texto del plan (el tiempo lo mide cada pantalla). */
export const finishChat = (store: Store, now: Date): Promise<void> => bumpDay(store, CHAT_KEY, now);
export const finishWriting = (store: Store, now: Date): Promise<void> => bumpDay(store, WRITE_KEY, now);
