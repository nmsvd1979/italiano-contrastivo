import type { Capsule } from "../generated/capsule";
import type { VerbsDoc } from "../state/verbs";
import type { WordCard } from "../state/wordLesson";
import type { Item } from "../generated/item";
import { ruleText } from "./ruleText";
import { schemaValidator } from "./schemas";

/**
 * Valida cápsulas e ítems contra el esquema. No corre al abrir la app (eran 16.000 ítems en cada arranque): lo corren las pruebas
 * sobre el paquete publicado (`load.test.ts`), y el contenido no cambia en el teléfono.
 */
export function validatePack(pack: Pick<ContentPack, "capsules" | "itemsByCode">): void {
  const vCapsule = schemaValidator("capsule");
  const vItem = schemaValidator("item");
  for (const c of pack.capsules) {
    if (!vCapsule(c)) throw new ContentError(`La cápsula ${c.id} no cumple el esquema.`);
  }
  for (const [code, items] of Object.entries(pack.itemsByCode)) {
    for (const it of items) if (!vItem(it)) throw new ContentError(`El ítem ${it.id} del código ${code} no cumple el esquema.`);
  }
}

export type Lexeme = { id: string; form: string; gloss_es: string; lexical_type: "false_friend" | "neutral"; source: string; audio?: string; art?: string; gdiv?: boolean; ff?: boolean };
export type PackSentence = {
  id: string; it: string; es: string; author?: string; es_author?: string; license?: string;
  source_id?: string; es_source_id?: string; translation_kind?: "direct" | "llm"; cefr_estimate: string; audio?: string;
  /** Otras traducciones italianas de Tatoeba de la misma oración española: solo se usan para aceptar respuestas al escribir. */
  alt?: string[];
  /** Otras traducciones propuestas por una IA y aprobadas por otra (sin nativo): solo para aceptar respuestas. */
  alt_ia?: string[];
  /** Palabras de la oración que la ruta aún no enseñó cuando aparece, con su glosa si la hay (`scripts/palabras_nuevas.py`): se muestran como ayuda al escribir. */
  new_words?: [string, string | null][];
  /** "authored" = escrita por la IA para la app (no es de Tatoeba ni de un libro); la interfaz lo declara. */
  source?: "authored";
};
export type Manifest = {
  capsules: string[];
  codes: Record<string, { usable: number; capsule: boolean; reason: string | null }>;
  /** Archivos de ejercicios por nivel (`items_A1.json`…); si falta, el paquete antiguo trae uno solo (`items_by_code.json`). */
  item_files?: Record<string, string>;
  levels: Record<string, number>;
  reviewers: Record<string, number>;
  sentences_used: number;
  translation_kind: Record<string, number>;
};
/** La regla de la lección en una tabla corta, y la tarea de «Ahora tú» con un modelo (scripts/tarjetas_regla.py). Texto escrito por la IA. */
export type LessonCard = { lead: string; head: string[]; rows: string[][]; trap: { wrong: string; right: string } | null; say: string | null; model: { it: string; es: string } | null };
export type Unit = {
  id: string; level: string; title: string; goal_es: string; why_here: string; codes: string[]; status: "active"; explanation_es: string;
  parts: { descubre: string[]; practica: string[]; escucha: string[]; prueba: string[]; /** Frases apartadas de la práctica al cargar: solo las ven el Cierre del módulo y el hito. */ reserva?: string[] };
  divergences: { id: string; start: number; end: number; wrong: string }[];
  readings?: string[];
  /** Su lectura es el texto de entrada del módulo: el paso «Lectura» no se repite en la unidad. */
  reading_is_entry?: boolean;
  words?: { form: string; gender: string; num: string; gloss: string; audio?: string; art?: string; gdiv?: boolean; ff?: boolean; sieve?: "transparente" | "regular" | "opaca"; rule?: string; note?: string }[];
  ficha_es?: string;
  /** false = solo se reconoce (no se escribe ni se exige en la prueba, el Cierre y el hito de escritura). Por defecto, se produce. */
  productive?: boolean;
  /** Se une al cargar desde lesson_cards.json. */
  card?: LessonCard;
};
export type ReadingSentence = { id: string; it: string; es: string; audio?: string; speaker?: string };
export type ReadingQuestion = { prompt_es: string; options: string[]; answer: number; evidence?: number };
export type Reading = {
  id: string; title: string; level: string; kind: "lectura" | "dialogo" | "documento";
  /** Lectura NO vista: solo la usa el examen de hito (ninguna unidad). */
  exam?: boolean;
  /** Comprensión auditiva del examen: se escucha sin ver el texto. */
  listen?: boolean;
  /** Escrito por la IA para esta app (no es de un libro). */
  authored?: boolean;
  /** Recortado o corregido respecto del libro: la licencia pide decirlo. */ adapted?: boolean;
  /** Documento (horario, agenda): tabla con las celdas tal cual del libro. */
  table?: { head: string[]; rows: string[][] };
  source: { book: string; authors: string; url: string; license: string };
  translation: string; sentences: ReadingSentence[]; questions: ReadingQuestion[];
};
export type ReadingWord = { g: string; k: "transparente" | "regular" | "opaca"; r?: string; ff?: boolean; n?: string };
/** Un recurso externo verificado (la app solo enlaza: no copia ni aloja su contenido). */
export type ResourceKind = "video" | "podcast" | "audio" | "lectura" | "diccionario" | "pronunciacion" | "curso" | "examen" | "referencia";
export type Resource = {
  id: string; title: string; url: string; kind: ResourceKind;
  levels: ("A1" | "A2" | "B1" | "B2")[];            // niveles para los que lo recomendamos (criterio del proyecto + lo que declara el sitio)
  lang: "it" | "es" | "en" | "mixto";                // idioma en que se explica
  cost: "gratis" | "freemium" | "pago";
  strand: "entrada" | "foco" | "fluidez";            // a qué hebra suma el tiempo que registres
  note: string; task: string; warning?: string; verified: string;
};
/** Habla guiada (`speaking.json`): juegos de roles sobre diálogos de las lecturas, tareas orales del libro y el alfabeto. */
export type SpeakingQuestion = { it: string; es: string; audio?: string };
export type RolePlay = { id: string; title: string; function_es: string; reading: string; from: number; to: number; after: string[]; goal_es: string };
export type SpeakingTask = {
  id: string; title: string; function_es: string; level: string; minutes: number; /** Cuánto hay que hablar, si es menos que la tarea entera («habla unos 60 segundos»). */ speak_min?: number; after: string[]; intro_es: string; adaptation: string;
  source: { book: string; authors: string; url: string; license: string; chapter: string };
  questions: SpeakingQuestion[]; checklist_es: string[];
};
export type Speaking = {
  version: number; note: string;
  alphabet: { source: { book: string; authors: string; url: string; license: string }; letters: { letter: string; name: string; audio?: string }[]; missing_es: string };
  phrases?: { title: string; intro_es: string; groups: { id: string; title: string; missing_es: string; source: { book: string; authors: string; url: string; license: string; chapter: string }; items: SpeakingQuestion[] }[] };
  roleplays: RolePlay[]; tasks: SpeakingTask[];
  /** Preguntas por voz de la Salida: las de las tareas orales (Piacere!) y las escritas por la IA para los módulos sin tarea (`authored`). */
  interview?: { note: string; questions: InterviewQuestion[] };
  /** «¿Qué día nos vemos?»: tarea de información incompleta (plan de mejoras 3.5). */
  agenda?: { note: string; days: { it: string; es: string }[]; can: string; cannot: string; propose: string; agree: string };
};
export type HumanSentence = { id: string; module: string; it: string; es: string; tatoeba: string };
/** Frase grabada por una persona para «¿Pregunta, afirmación u orden?» (`scripts/entonacion.py`; el tono está medido). */
export type IntonationClip = { tatoeba: string; it: string; es: string; type: "pregunta" | "afirmacion" | "orden" };
export type InterviewQuestion = { id: string; module: string; it: string; es: string; audio?: string; authored?: boolean; task?: string };
export type PlannedUnit = { level: string; title: string; reason: string };
/** Módulo temático: una situación comunicativa con su texto de entrada, sus cápsulas (unidades), su salida y su cierre. */
export type CourseModule = {
  id: string; level: string; title: string;
  can_do_es: string[];                 // «sé hacer»: lo que podrás hacer al terminar
  units: string[];                     // cápsulas (ids de unidad), en orden
  entry_reading: string;               // texto real de entrada
  roleplays: string[]; tasks: string[]; phrase_groups: string[];   // salida (ids de speaking.json)
  extra_readings?: string[];           // textos reales opcionales (documentos, mensajes) del tema
  writing_es?: string;                 // propuesta del mensaje escrito de la Salida
  writing_message?: { from: string; it: string; es: string };   // mensaje en italiano que se contesta (A2, plan de mejoras 2.19)
  /** Palabras mínimas del mensaje (si falta, 20). */ writing_min?: number;
  writing_check_es?: string[];         // qué debe hacer la respuesta (lista de comprobación)
  writing_find?: [string, string][];   // lo pedido que se puede buscar en el texto: nombre y patrón. Solo dice «no lo encuentro»; no juzga si está bien usado
  library: string; library_task_es: string;                        // 10 minutos sugeridos de la Biblioteca
  gap_es?: string;                     // lo que le falta al módulo, declarado
};
export type CourseLevel = { id: string; title: string; guided_hours: string; /** Horas guiadas acumuladas de referencia (Cambridge, para quien aprende inglés): una sola cifra por nivel. */ ref_hours?: number; /** El nivel tiene examen de hito que bloquea el paso al siguiente (A2 lo activa al cerrarse). */ milestone?: boolean };
/** «Entrena el acento»: palabra italiana partida en [antes, sílaba con acento, después]; `wrong` pone el acento donde va en español. */
export type TransformPair = { id: string; from: string; to: string; unit: string };
export type StressWord = { it: string; es: string; right: [string, string, string]; wrong: [string, string, string]; /** Se acentúa igual que en español: va mezclada para que no se acierte sin oír. */ same?: boolean; note_es?: string; audio: string };
export type MinimalPair = { id: string; a: string; b: string; gloss_a: string; gloss_b: string; kind: string; clips: { voice: string; a: string; b: string }[] };
export type Course = { version: number; levels: CourseLevel[]; modules?: CourseModule[]; units: Unit[]; planned: PlannedUnit[] };
/** Un enlace externo de escucha o video. La app no copia el audio: solo abre la página. */
export type ListeningLink = { id: string; title: string; url: string; source: string; /** Lo que dura un episodio de pódcast, en minutos. */ min?: number } & Partial<VideoInfo>;
export type VideoQuestion = { prompt_es: string; options: string[]; answer: number; /** Lo que se oye en el video y en qué segundo. */ it: string; at: number };
/** Un video de YouTube que se ve dentro de la app: el tramo que sirve, qué palabras saber antes y qué se pregunta. Lo describió una IA: unos los vio y de otros leyó la transcripción (`docs/videos-elegidos-2026-12-27.md`). */
export type VideoInfo = {
  yt: string; /** Segundos del tramo. */ start: number; end: number; /** Qué se ve y cómo hablan, en una frase. */ about_es: string; /** Qué buscar al verlo. */ look_es: string;
  subs: "italiano" | "automaticos" | "no"; words: { it: string; es: string; audio?: string }[]; questions: VideoQuestion[];
};
/** [italiano, español, dibujo, cómo suena (aproximado)] */
export type FirstWord = [string, string, string, string?];
export type FirstStep =
  | { t: "sound"; title: string; text?: string; groups: { head: string; as: string; words: FirstWord[] }[] }
  | { t: "words" | "phrases"; title: string; words: FirstWord[] }
  /** `hear`: oye y elige el dibujo; `read`: lee y elige; `sound`: elige cómo suena; `say`: elige qué dirías. */
  | { t: "pick"; ask: "hear" | "read" | "sound" | "say"; prompt?: string; it: string; options: [string, string][]; answer: number; why: string }
  | { t: "pair"; title: string; text: string; /** [situación, italiano, español, dibujo, lo que cambia] */ sides: [string, string, string, string, string][] }
  | { t: "dialog"; title: string; lines: [string, string, string][] }
  /** [lo que oyes, lo que respondes, qué decir] */
  | { t: "say"; title: string; text: string; turns: [string, string, string][] };
export type FirstLesson = { id: string; title: string; sub: string; minutes: number; steps: FirstStep[] };
/** «Primeros pasos» (`first_steps.json`, escrito por la IA en `content/primeros_pasos.json`): lo que va antes del módulo 1. */
export type FirstSteps = { authored: boolean; note_es: string; lessons: FirstLesson[]; audio: Record<string, string> };
export type ModuleLinks = { /** Semanas orientativas del módulo. */ weeks: number; /** «Avanzas cuando puedes…»: la meta del módulo. */ goal_es: string; listen: ListeningLink[]; video: ListeningLink[]; again: ListeningLink[]; help: ListeningLink[]; /** Por qué no hay video, si no lo hay. */ no_video_es?: string };
export type ListeningLinks = { checked: string; /** Cuentos con audio para el sábado. */ story?: ListeningLink; /** El primer video, al final de «Primeros pasos». */ first?: ListeningLink; modules: Record<string, ModuleLinks> };
/** Guion de los 30 minutos con la pareja (`partner_scripts.json`). */
export type PartnerScript = { listen_it: string; you_es: string; partner_it: string; twist_it: string; change_es: string; change_it: string; free_it: string[]; help: { it: string; es: string }[] };
export type PartnerScripts = { authored: boolean; review: string; parts: { id: string; title: string; minutes: number }[]; pairs: [string, string][]; modules: Record<string, PartnerScript> };

export type ContentPack = {
  /** Escucha real por módulo (enlaces). Sin el archivo, el módulo simplemente no los muestra. */
  links?: ListeningLinks | null;
  firstSteps?: FirstSteps | null;
  partnerScripts?: PartnerScripts | null;
  course: Course;
  readings?: Reading[];
  /** Ejercicios derivados de cada lectura (texto del libro): traducir, ordenar y completar. */
  /** Clave «unidad:lectura». */
  readingItems?: Record<string, Item[]>;
  /** La forma que evalúa cada frase sin ejercicio de completar: «código|frase» → forma (scripts/formas_prueba.py). */
  testTargets?: Record<string, string>;
  /** Glosa y tamiz de cada palabra de las lecturas (clasificado por IA). */
  readingWords?: Record<string, ReadingWord>;
  library?: Resource[];
  /** Pares mínimos simple/doble de «Entrena el oído», solo con las voces que los distinguen (medido). */
  minimalPairs?: MinimalPair[];
  stressWords?: StressWord[];
  /** «Transformar»: pares de frases validadas que solo cambian una forma del mismo verbo (pipeline/exercises/transform.py). */
  transforms?: TransformPair[];
  /** Tarjeta de cada palabra del vocabulario: imagen (emoji) e id de una oración de ejemplo (`scripts/tarjetas_palabras.py`). */
  wordCards?: Record<string, WordCard>;
  /** Tablas de conjugación de los verbos más usados (`scripts/verbos.py`, formas de Morph-it!). */
  verbs?: VerbsDoc;
  speaking?: Speaking | null;
  /** Respuestas modelo de las preguntas por voz (texto propio de la IA, marcado `authored`): id del banco → respuesta. */
  speakingAnswers?: Record<string, { it: string; es: string; authored: boolean; review: string }>;
  /** Frases A1 grabadas por una persona (Tatoeba, NM1): el dictado con voz humana de cada módulo. */
  listeningHuman?: HumanSentence[];
  /** «¿Pregunta, afirmación u orden?»: frases con voz humana y tono medido. */
  intonation?: IntonationClip[];
  capsules: Capsule[];
  itemsByCode: Record<string, Item[]>;
  lexemes: Lexeme[];
  sentences: PackSentence[];
  manifest: Manifest;
};

const LEVEL_RANK: Record<string, number> = { A1: 0, A2: 1, B1: 2, B2: 3 };
export const RESERVE_SIZE = 5;   // 5 por unidad (eran 3): el Cierre pasa de 8–12 frases a 16–20 y cada reintento trae otras
export const RESERVE_MAX_WORDS = 9;

/**
 * Aparta de la práctica de cada unidad unas pocas frases (repartidas de la más fácil a la más difícil, cortas, que no sean de «Descubre» ni de «Escucha»)
 * para que el Cierre del módulo y el examen de hito midan con frases que no viste practicando. Se hace al cargar: no cambia el contenido publicado.
 */
export function reserveParts(course: Course, sentences: PackSentence[]): void {
  const byId = new Map(sentences.map((s) => [s.id, s]));
  for (const u of course.units) {
    if (u.parts.reserva) continue;
    const skip = new Set([...u.parts.descubre, ...u.parts.escucha]);
    const short = u.parts.practica.filter((id) => !skip.has(id) && (byId.get(id)?.it.split(/\s+/).length ?? 99) <= RESERVE_MAX_WORDS);
    // La reserva mide lo enseñado: frases del nivel de la unidad o de uno menor; si no alcanzan (en A1, u58: el estimador marca A2 el propio passato prossimo), de un nivel más; nunca de dos más.
    const rank = LEVEL_RANK[u.level.replace("+", "")] ?? 0, lv = (id: string) => LEVEL_RANK[byId.get(id)?.cefr_estimate ?? ""] ?? 99;
    const own = short.filter((id) => lv(id) <= rank);
    const candidates = own.length >= RESERVE_SIZE ? own : short.filter((id) => lv(id) <= rank + 1);
    if (u.parts.practica.length < 20 || candidates.length < RESERVE_SIZE) { u.parts.reserva = []; continue; }
    const picked = new Set(Array.from({ length: RESERVE_SIZE }, (_, i) => candidates[Math.floor(((i + 0.5) * candidates.length) / RESERVE_SIZE)]));
    u.parts.reserva = [...picked];
    u.parts.practica = u.parts.practica.filter((id) => !picked.has(id));
  }
}

export class ContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContentError";
  }
}

type Fetcher = (url: string) => Promise<Response>;

async function getJson<T>(fetcher: Fetcher, base: string, file: string): Promise<T> {
  let res: Response;
  try {
    res = await fetcher(`${base}content/${file}`);
  } catch {
    throw new ContentError(`No se pudo descargar ${file}.`);
  }
  if (!res.ok) throw new ContentError(`No se pudo descargar ${file} (error ${res.status}).`);
  try {
    return (await res.json()) as T;
  } catch {
    throw new ContentError(`${file} no es un JSON válido.`);
  }
}

/** Repone los campos que al compilar se quitan por valer lo mismo en todos los ejercicios (vite.config.ts). */
export function withDefaults(byKey: Record<string, Item[]>): Record<string, Item[]> {
  for (const items of Object.values(byKey)) for (const x of items) { x.requires_server ??= false; x.review_status ??= "validated"; }
  return byKey;
}

export async function loadContent(fetcher: Fetcher = (u) => fetch(u), base: string = import.meta.env.BASE_URL ?? "/"): Promise<ContentPack> {
  const manifest = await getJson<Manifest>(fetcher, base, "manifest.json");
  const itemFiles = manifest.item_files ? Object.values(manifest.item_files) : ["items_by_code.json"];
  const [capsules, itemParts, lexemes, sentences, course, readings, readingItems, readingWords, library, speaking, listeningHuman, minimalPairs, stressWords, transforms, newWords, wordCards, verbs, speakingAnswers, intonation, links, partnerScripts, firstSteps, lessonCards, testTargets] = await Promise.all([
    getJson<Capsule[]>(fetcher, base, "capsules.json"),
    Promise.all(itemFiles.map((f) => getJson<Record<string, Item[]>>(fetcher, base, f))),   // un archivo por nivel: ninguno pasa el tope por archivo del precache
    getJson<Lexeme[]>(fetcher, base, "lexemes.json"),
    getJson<PackSentence[]>(fetcher, base, "sentences.json"),
    getJson<Course>(fetcher, base, "course.json"),
    getJson<Reading[]>(fetcher, base, "readings.json").catch((): Reading[] => []), // aún no hay lecturas publicadas: no es un error
    getJson<Record<string, Item[]>>(fetcher, base, "reading_items.json").catch((): Record<string, Item[]> => ({})),
    getJson<Record<string, ReadingWord>>(fetcher, base, "reading_words.json").catch((): Record<string, ReadingWord> => ({})),
    getJson<Resource[]>(fetcher, base, "library.json").catch((): Resource[] => []),
    getJson<Speaking | null>(fetcher, base, "speaking.json").catch((): Speaking | null => null),
    getJson<HumanSentence[]>(fetcher, base, "listening_human.json").catch((): HumanSentence[] => []),
    getJson<MinimalPair[]>(fetcher, base, "minimal_pairs.json").catch((): MinimalPair[] => []),
    getJson<StressWord[]>(fetcher, base, "stress_words.json").catch((): StressWord[] => []),
    getJson<TransformPair[]>(fetcher, base, "transform.json").catch((): TransformPair[] => []),
    getJson<Record<string, [string, string | null][]>>(fetcher, base, "new_words.json").catch((): Record<string, [string, string | null][]> => ({})),
    getJson<Record<string, WordCard>>(fetcher, base, "word_cards.json").catch((): Record<string, WordCard> => ({})),
    getJson<VerbsDoc | undefined>(fetcher, base, "verbs.json").catch((): VerbsDoc | undefined => undefined),
    getJson<ContentPack["speakingAnswers"]>(fetcher, base, "speaking_answers.json").catch((): ContentPack["speakingAnswers"] => undefined),
    getJson<IntonationClip[]>(fetcher, base, "intonation.json").catch((): IntonationClip[] => []),
    getJson<ListeningLinks | null>(fetcher, base, "listening_links.json").catch((): ListeningLinks | null => null),
    getJson<PartnerScripts | null>(fetcher, base, "partner_scripts.json").catch((): PartnerScripts | null => null),
    getJson<FirstSteps | null>(fetcher, base, "first_steps.json").catch((): FirstSteps | null => null),
    getJson<Record<string, LessonCard>>(fetcher, base, "lesson_cards.json").catch((): Record<string, LessonCard> => ({})),
    getJson<Record<string, string>>(fetcher, base, "test_targets.json").catch((): Record<string, string> => ({})),
  ]);
  for (const x of sentences) if (newWords[x.id]) x.new_words = newWords[x.id];
  withDefaults(readingItems);
  const itemsByCode: Record<string, Item[]> = withDefaults(Object.assign({}, ...itemParts));
  if (!Array.isArray(manifest.capsules)) throw new ContentError("El manifiesto del contenido está incompleto.");
  if (!Array.isArray(course.units) || !Array.isArray(course.levels)) throw new ContentError("La ruta del curso está incompleta.");
  const known = new Set(sentences.map((x) => x.id));
  for (const u of course.units) {
    for (const id of Object.values(u.parts).flat()) if (!known.has(id)) throw new ContentError(`La unidad ${u.id} usa una oración que no está en el paquete (${id}).`);
    if (!capsules.some((c) => c.target_error_codes[0] === u.codes[0])) throw new ContentError(`La unidad ${u.id} no tiene cápsula.`);
  }
  const rd = new Set(readings.map((r) => r.id));
  for (const u of course.units) for (const id of u.readings ?? []) if (!rd.has(id)) throw new ContentError(`La unidad ${u.id} usa una lectura que no está en el paquete (${id}).`);
  reserveParts(course, sentences);
  for (const u of course.units) { if (lessonCards[u.id]) u.card = lessonCards[u.id]; u.explanation_es = ruleText(u.explanation_es ?? ""); if (u.ficha_es) u.ficha_es = ruleText(u.ficha_es); }
  for (const c of capsules) c.explanation.text_es = ruleText(c.explanation.text_es);
  const pack: ContentPack = { testTargets, capsules, itemsByCode, lexemes, sentences, manifest, course, readings, readingItems, readingWords, library, speaking, listeningHuman, minimalPairs, stressWords, transforms, wordCards, verbs, speakingAnswers, intonation, links, partnerScripts, firstSteps };
  // En desarrollo, un contenido mal formado se detecta al cargar; en el teléfono no se valida (costaba ~16.000 ítems por arranque).
  if (import.meta.env.DEV) validatePack(pack);
  return pack;
}
