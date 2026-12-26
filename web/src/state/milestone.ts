import type { ContentPack, PackSentence, Reading, SpeakingTask, Unit } from "../content/load";
import type { Item } from "../generated/item";
import { emptyProgress } from "./course";
import type { UnitProgress } from "./store";
import { recognitionItems, reserveAllItems, rotate } from "./steps";
import { linksHeard, moduleProgressId } from "./modules";
import { writeItemOf } from "./write";

/**
 * Examen de nivel (fuentes): A1 pondera 35 % léxico / 65 % gramática en las 40 preguntas de reconocimiento. Desde 2026-11-23 suma
 * producción (12 frases escritas desde el español, sin «mi versión también es correcta»), escucha (6 dictados), lectura de textos NO vistos
 * (una lectura y un horario, sin traducción) y una tarea oral
 * autoevaluada con rúbrica. Se aprueba con ≥65 % global y ≥60 % en cada parte (con 2 opciones, adivinar da 50 %: por eso el reconocimiento
 * mezcla elegir, completar y ordenar), y la parte oral exige cumplir la mitad de la rúbrica. A2 suma un texto propio de 70–90 palabras.
 */
export type Part = "lex" | "gram" | "write" | "listen" | "read";
/** Un texto propio del examen: palabras, minutos y una consigna por intento. */
export type ExamText = { title: string; min: number; max: number; minutes: number; prompts: string[] };
/** Tamaño del examen de cada nivel. `min` = preguntas mínimas por parte para que la parte cuente: una parte con menos no se aprueba sola (A1 no exige mínimos: se mantiene como estaba). */
export type HitoSize = { lex: number; total: number; write: number; listen: number; listenWords: number; writeWords: number; min: Partial<Record<Part, number>>; /** Texto propio: entre `min` y `max` palabras (solo A2; A1 no lo pide). */ texts?: ExamText[] };
/** Como en las pruebas de A2 de CILS y PLIDA, dos textos: un mensaje breve y uno más largo. Los minutos son criterio propio. */
const A2_TEXTS: ExamText[] = [
  { title: "Un mensaje", min: 30, max: 50, minutes: 15, prompts: [
    "Escríbele un mensaje a Marta: no puedes ir a su cena. Discúlpate, explica por qué y propón otro día.",
    "Escríbele al dueño de tu departamento: algo de la casa no funciona. Explica qué pasa y desde cuándo, y pregunta cuándo puede venir. Trátalo de «Lei».",
    "Luca llega mañana a tu ciudad. Escríbele cómo llegar desde la estación hasta tu casa y qué van a hacer el primer día.",
  ] },
  { title: "Un texto", min: 70, max: 90, minutes: 25, prompts: [
    "Cuenta cómo fue tu último fin de semana o un viaje: qué hiciste, con quién estuviste y cómo era el lugar. Usa el passato prossimo para lo que hiciste y el imperfetto para describir.",
    "Escríbele a un amigo italiano cómo era tu casa o tu barrio cuando eras pequeño/a y qué hacías allí. Cierra contando qué haces ahora.",
    "Cuenta un día que te salió muy bien o muy mal: qué pasó, qué decidiste hacer y cómo terminó.",
  ] },
];
const SIZES: Record<string, HitoSize> = {
  A1: { lex: 0.35, total: 40, write: 12, listen: 6, listenWords: 9, writeWords: 10, min: {} },
  // A2 sigue el examen CILS A2: más escucha (dos escuchas de examen además de los dictados) y producción de frases con passato prossimo e imperfetto.
  A2: { lex: 0.25, total: 40, write: 14, listen: 6, listenWords: 12, writeWords: 12, min: { lex: 8, gram: 24, write: 12, listen: 14, read: 12 }, texts: A2_TEXTS },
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

/** Versiones del examen con frases distintas. En A2 también cambian los textos y audios (FORMS); en A1 no hay otros, y se repiten. */
const VERSIONS: Record<string, number> = { A1: 2, A2: 2 };
/**
 * Qué frases puede usar este intento. Con dos versiones, las frases de cada parte de cada unidad se reparten una y una, y cada versión solo usa las
 * suyas: así dos intentos seguidos no comparten ninguna, tampoco entre partes distintas (elegir, escribir, dictado). Sin versiones, todas.
 */
function inForm(pack: ContentPack, level: string, attempt: number): (sentenceId: string) => boolean {
  const n = VERSIONS[level];
  if (!n) return () => true;
  const form = new Map<string, number>();
  for (const u of levelUnits(pack, level)) for (const ids of Object.values(u.parts)) { let k = 0; for (const id of ids ?? []) if (!form.has(id)) form.set(id, k++ % n); }
  return (id) => (form.get(id) ?? attempt % n) === attempt % n;
}
/** Vuelta dentro de la misma versión: el tercer intento repite versión, pero gira las frases. */
const turnOf = (level: string, attempt: number) => Math.floor(attempt / (VERSIONS[level] ?? 1));

/** Elige ítems de las pruebas de las unidades del nivel, de a uno por unidad y por vuelta, respetando la ponderación. */
export function milestoneItems(pack: ContentPack, level = "A1", attempt = 0): MilestoneItems {
  const size = hitoOf(level);
  const units = levelUnits(pack, level), mine = inForm(pack, level, attempt), turn = turnOf(level, attempt);
  const want = { lex: Math.round(size.total * size.lex), gram: size.total - Math.round(size.total * size.lex) };
  const out: MilestoneItems = { items: [], parts: [] };
  for (const part of ["gram", "lex"] as const) {
    const all = units.filter((u) => partOf(u) === part).map((u, k) => mixedPool([...reserveAllItems(u, pack), ...recognitionItems(u, pack)].filter((i) => mine(sentenceOf(i))), k, turn)).filter((p) => p.length);   // primero frases de la reserva (que no viste practicando)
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
  const mine = inForm(pack, level, attempt), turn = turnOf(level, attempt);
  const out: Item[] = [];
  for (const u of spreadUnits(units, size.write, 0.5)) {
    const s = [...rotate((u.parts.reserva ?? []).filter(mine), turn), ...rotate(u.parts.prueba.filter(mine), turn)].map((id) => sentences.get(id)).find((x): x is PackSentence => !!x && !used.has(x.id) && x.it.split(/\s+/).length <= size.writeWords);
    if (s) { out.push(writeItemOf(s, u.codes[0], undefined, pack.testTargets?.[`${u.codes[0]}|${s.id}`])); used.add(s.id); }
  }
  return out;
}

/** Escucha: dictados de oraciones de «Escucha» de unidades repartidas (otras unidades y otras frases que las de producción). */
export function milestoneListenSentences(pack: ContentPack, level = "A1", used: Set<string> = new Set(), attempt = 0): PackSentence[] {
  const sentences = new Map(pack.sentences.map((s) => [s.id, s]));
  const out: PackSentence[] = [];
  const size = hitoOf(level), mine = inForm(pack, level, attempt), turn = turnOf(level, attempt);
  const units = levelUnits(pack, level), first = spreadUnits(units, size.listen, 0.15);
  for (const u of [...first, ...units.filter((x) => !first.includes(x))]) {   // si una unidad no tiene frase que sirva, la reemplaza otra
    if (out.length >= size.listen) break;
    const s = rotate(u.parts.escucha.filter(mine), turn).map((id) => sentences.get(id)).find((x): x is PackSentence => !!x && !!x.audio && !used.has(x.id) && x.it.split(/\s+/).length <= size.listenWords);
    if (s) { out.push(s); used.add(s.id); }
  }
  return out;
}

/** Dos versiones del examen de A2 sin textos ni audios en común: se alternan en cada intento, así que el tercero vuelve a la primera. */
const FORMS: Record<string, { listen: string[]; read: string[] }[]> = {
  A2: [
    { listen: ["ls_a2hito_01", "ls_a2hito_03", "ls_a2m05_largo"], read: ["rd_a2hito_relato", "rd_a2hito_email", "rd_a2hito_avviso"] },
    { listen: ["ls_a2hito_02", "ls_a2hito_04", "ls_a2m10_largo"], read: ["rd_a2hito_casa", "rd_a2hito_albergo", "rd_a2hito_corso"] },
  ],
};
const examTexts = (pack: ContentPack, level: string, attempt: number, kind: "listen" | "read"): Reading[] => {
  const forms = FORMS[level];
  const all = (pack.readings ?? []).filter((r) => r.exam && !!r.listen === (kind === "listen") && r.level === level);
  if (!forms) return all.sort((a, b) => a.id.localeCompare(b.id));
  return forms[attempt % forms.length][kind].map((id) => all.find((r) => r.id === id)).filter((r): r is Reading => !!r);
};
/** Lecturas NO vistas del examen (ninguna unidad las usa), sin traducción. */
export const milestoneReadings = (pack: ContentPack, level = "A1", attempt = 0): Reading[] => examTexts(pack, level, attempt, "read");
/** Comprensión auditiva: diálogos de examen que solo se escuchan (el texto no se ve) y se responden con preguntas. Cuentan en la parte «escuchar». */
export const milestoneListening = (pack: ContentPack, level = "A1", attempt = 0): Reading[] => examTexts(pack, level, attempt, "listen");

/** Tareas orales reservadas para el examen: no se muestran en «Hablar», para que lleguen sin haberlas visto. */
export const isExamTask = (t: { id: string }): boolean => /^ht_\w*hito_/.test(t.id);
/** Tarea oral del examen: una distinta por intento. Si el nivel tiene tareas reservadas (A2), solo esas. */
export const milestoneOralTask = (pack: ContentPack, level = "A1", attempt = 0): SpeakingTask | undefined => {
  const mine = (pack.speaking?.tasks ?? []).filter((t) => t.level === level), reserved = mine.filter(isExamTask);
  const tasks = reserved.length ? reserved : mine;
  return tasks.length ? tasks[attempt % tasks.length] : undefined;
};

/**
 * Lo que la app no supo juzgar sale de la nota: contarlo como fallo suspendía a quien contestó bien de otra manera (docs/loop/ronda-14.md, barrido
 * de pantallas). Solo si queda juzgada al menos la mitad; con menos, la prueba no mide nada y cuenta todo.
 */
export function judged(answers: boolean[], unsure: readonly boolean[] = []): { correct: number; total: number; set: boolean[] } {
  const out = answers.map((a, i) => !a && !!unsure[i]), left = out.filter((x) => !x).length, set = left * 2 >= answers.length ? out : answers.map(() => false);
  return { correct: answers.filter(Boolean).length, total: set.filter((x) => !x).length, set };
}
export type MilestoneScore = ReturnType<typeof scoreMilestone>;
export function scoreMilestone(parts: Part[], answers: boolean[], level = "A1", unsure: readonly boolean[] = []) {
  const { set, total: counted } = judged(answers, unsure);
  const tally = (p: Part) => ({ correct: answers.filter((a, i) => a && parts[i] === p).length, total: parts.filter((x, i) => x === p && !set[i]).length, asked: parts.filter((x) => x === p).length });
  const lex = tally("lex"), gram = tally("gram"), write = tally("write"), listen = tally("listen"), read = tally("read");
  const total = counted ? answers.filter(Boolean).length / counted : 0;
  const need = hitoOf(level).min;
  const partOk = (t: { correct: number; total: number; asked: number }, part: Part) => t.asked >= (need[part] ?? 0) && (t.total ? t.correct / t.total : 1) >= HITO.PASS_PART;   // sin el mínimo de preguntas, la parte no se aprueba sola
  const passed = total >= HITO.PASS_GLOBAL && partOk(lex, "lex") && partOk(gram, "gram") && partOk(write, "write") && partOk(listen, "listen") && partOk(read, "read");
  return { lex, gram, write, listen, read, total, passed, ...(set.some(Boolean) ? { unsure: set.filter(Boolean).length } : {}) };
}

/** Los textos de este intento, con su consigna. */
export const milestoneTexts = (level = "A1", attempt = 0): (Omit<ExamText, "prompts"> & { prompt: string })[] =>
  (hitoOf(level).texts ?? []).map(({ prompts, ...t }) => ({ ...t, prompt: prompts[attempt % prompts.length] }));
/** Rúbrica del texto (autoevaluación), inspirada en los criterios de las pruebas CILS (adecuación, coherencia, léxico, corrección); no es la rúbrica oficial. */
export const TEXT_RUBRIC_ES = [
  "Respondí a todo lo que pedía la consigna: no me quedé a medias.",
  "Las frases se conectan entre sí (e, ma, perché, poi, quando) y se entiende la historia.",
  "Usé palabras en italiano que conozco, sin dejar palabras en español.",
  "Revisé los verbos (sono / ho + participio, imperfetto) y los artículos antes de terminar.",
];
/** Lo que quedó al entregar: se entrega una sola vez. `late` = pasaste el tiempo sugerido (se informa, no reprueba). */
export type TextResult = { words: number; errors: number; checked: number; total: number; min: number; late?: boolean };
/** El texto cuenta si tiene las palabras pedidas, no tiene más de 2 errores típicos detectados al entregarlo y cumples la mitad de la rúbrica. */
export const textPassed = (r: TextResult): boolean => r.words >= r.min && r.errors <= HITO.TEXT_MAX_ERRORS && r.total > 0 && r.checked / r.total >= HITO.PASS_ORAL;

/** Lo que le falta al texto para contar, en palabras; vacío si cuenta. Antes, con 0 errores, decía igual «hacen falta 2 errores o menos» (docs/loop/ronda-14-disenador.md, menor 4). */
export const textMissing = (r: TextResult): string[] => [
  r.words < r.min && `llega a ${r.words} palabras y hacen falta ${r.min}`,
  r.errors > HITO.TEXT_MAX_ERRORS && `tiene ${r.errors} errores típicos y el máximo es ${HITO.TEXT_MAX_ERRORS}`,
  !(r.total > 0 && r.checked / r.total >= HITO.PASS_ORAL) && `cumpliste ${r.checked} de ${r.total} puntos de la lista y hacen falta ${Math.ceil(r.total * HITO.PASS_ORAL)}`,
].filter((x): x is string => !!x);

/** Quién valoró la parte oral: tu pareja (0, 1 o 2 puntos por criterio) o tú (casillas). */
export type Oral = { checked: number; total: number; by: "pareja" | "yo"; /** Algún criterio quedó en «No». */ zero?: boolean };
/** Con tu pareja hace falta el 60 % de los puntos, como en las demás partes, y ningún criterio en «No»; si te evalúas tú, la mitad de la rúbrica. */
export const oralPassed = (o: { checked: number; total: number; by?: Oral["by"]; zero?: boolean }): boolean => !o.zero && o.total > 0 && o.checked / o.total >= (o.by === "pareja" ? HITO.PASS_PART : HITO.PASS_ORAL);
/** Lo que valora tu pareja, en italiano. Criterio propio, inspirado en lo que miran CILS y PLIDA (cumplir la tarea, hacerse entender, extensión, corrección); no es una rúbrica oficial. */
export const PARTNER_RUBRIC_IT = [
  "Ha risposto a quello che ho chiesto.",
  "Ho capito senza dover chiedere di ripetere.",
  "Ha detto più di una frase per risposta.",
  "Gli errori non mi hanno impedito di capire.",
  "Quando ha raccontato qualcosa, ha usato il passato.",
];

export const milestoneProgress = (prev: UnitProgress | undefined, level: string, score: number, passed: boolean, now: Date): UnitProgress => {
  const p = prev ?? emptyProgress(hitoId(level));
  return { ...p, pendingExam: undefined, tries: (p.tries ?? 0) + 1, testBest: Math.max(p.testBest ?? 0, score), completed: passed || p.completed, completedAt: passed && !p.completed ? now.toISOString() : p.completedAt };
};

/**
 * Las lecciones de las preguntas falladas, de la que más a la que menos: a eso se vuelve antes de reintentar. `codes` trae el error que la app
 * reconoció en cada fallo: manda la lección de ese error, si ya se vio (`seen`), y no la de la frase.
 */
export function missedUnits(pack: ContentPack, level: string, run: { item?: Item; dictation?: PackSentence }[], answers: boolean[], codes: (string | null)[] = [], seen?: ReadonlySet<string>, unsure: readonly boolean[] = []): string[] {
  const units = levelUnits(pack, level), n = new Map<string, number>();
  run.forEach((q, i) => {
    if (answers[i] !== false || unsure[i]) return;
    const code = (q.item as { target_error_codes?: string[] } | undefined)?.target_error_codes?.[0], id = q.dictation?.id;
    const known = codes[i] ? pack.course.units.find((x) => x.codes.includes(codes[i]!) && (!seen || seen.has(x.id))) : undefined;
    const u = known ?? units.find((x) => (code ? x.codes.includes(code) : !!id && Object.values(x.parts).some((p) => p?.includes(id))));
    if (u) n.set(u.id, (n.get(u.id) ?? 0) + 1);
  });
  return [...n].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

/** El examen se abre al completar todas las unidades del nivel (las de sus módulos, si los tiene) o en modo de prueba. */
export const milestoneOpen = (pack: ContentPack, done: Set<string>, level = "A1", preview = false): boolean =>
  preview || levelUnits(pack, level).every((u) => done.has(u.id));

/** Lo que te falta antes del examen y no se ve en las notas: audios reales sin oír, módulos sin sesión con tu pareja y prácticas habladas sin grabar. Avisa; no bloquea. */
export type BeforeExam = { audios: { heard: number; total: number }; noPartner: number; modules: number; unvoiced: number };
export function beforeExam(pack: ContentPack, units: UnitProgress[], level: string): BeforeExam | null {
  const mods = (pack.course.modules ?? []).filter((m) => m.level === level);
  const at = (id: string) => units.find((u) => u.unitId === moduleProgressId(id));
  const out: BeforeExam = { audios: { heard: 0, total: 0 }, noPartner: 0, modules: mods.length, unvoiced: 0 };
  for (const m of mods) {
    const p = at(m.id), links = pack.links?.modules[m.id]?.listen ?? [];
    out.audios.total += links.length;
    out.audios.heard += p ? linksHeard(links, p) : 0;
    if (pack.partnerScripts?.modules[m.id] && !(p?.sessions ?? []).length) out.noPartner += 1;
    out.unvoiced += Object.keys(p?.done ?? {}).filter((k) => k.startsWith("sinvoz:")).length;
  }
  return out.audios.heard < out.audios.total || out.noPartner || out.unvoiced ? out : null;
}
