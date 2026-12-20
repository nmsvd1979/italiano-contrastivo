import type { ContentPack, CourseModule, InterviewQuestion, Reading, Speaking } from "../content/load";

/**
 * «Frases clave» del módulo (plan «aprender italiano a fondo», tareas 11–12): después de leer el texto de entrada se aprenden las frases
 * hechas de la situación, listas para usar, y se completa el diálogo. Nada se escribe aquí: las frases son las del cuadro de frases útiles
 * del módulo (libros abiertos) y las líneas cortas de su propio diálogo de entrada. Los ejercicios son en italiano: qué significa, cómo se
 * dice y qué se responde; no parten de un error del español.
 */
export type Phrase = { it: string; es: string };
export type PhraseStep =
  | { kind: "card"; phrase: Phrase }
  | { kind: "meaning"; phrase: Phrase; options: string[] }   // oyes y lees la frase: eliges qué significa
  | { kind: "say"; phrase: Phrase; options: string[] }       // ves lo que quieres decir: eliges cómo se dice
  | { kind: "dialogue"; context: { speaker?: string; it: string }[]; speaker?: string; right: Phrase; options: string[] }   // qué se responde
  | { kind: "answer"; question: Phrase; right: Phrase; options: string[] };   // pregunta por voz: eliges cómo se responde en italiano

export const PHRASES_MAX = 8, CHUNK = 4, LINE_MAX_WORDS = 7, DIALOGUE_MAX = 4, ANSWERS_MAX = 3;
const words = (it: string) => it.trim().split(/\s+/).length;
const norm = (it: string) => it.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").trim();

/** Hasta 8 frases: primero las del cuadro de frases útiles del módulo (máximo 6), luego las líneas cortas de su texto de entrada. */
export function keyPhrases(module: CourseModule, reading: Reading | undefined, speaking: Speaking | null | undefined): Phrase[] {
  const out: Phrase[] = [];
  const add = (p: Phrase) => { if (p.it && p.es && !out.some((x) => norm(x.it) === norm(p.it))) out.push({ it: p.it, es: p.es }); };
  for (const g of speaking?.phrases?.groups ?? []) if (module.phrase_groups.includes(g.id)) for (const p of g.items) if (out.length < 6) add(p);
  if (reading && reading.kind !== "documento") for (const s of reading.sentences) if (out.length < PHRASES_MAX && words(s.it) >= 2 && words(s.it) <= LINE_MAX_WORDS) add(s);
  return out;
}

const rotate = <T,>(xs: T[], k: number): T[] => xs.map((_, i) => xs[(i + k) % xs.length]);
function options(right: string, pool: string[], k: number): string[] {
  const others = rotate([...new Set(pool)].filter((x) => x !== right), k).slice(0, 2);
  return rotate([right, ...others], k % (others.length + 1));
}

/** «Completa el diálogo»: se ve lo que dice una persona y se elige qué responde la otra (la línea real del texto, entre tres del mismo texto). */
export function dialogueSteps(reading: Reading | undefined): PhraseStep[] {
  if (!reading || reading.kind !== "dialogo") return [];
  const s = reading.sentences, out: PhraseStep[] = [];
  for (let i = 1; i < s.length && out.length < DIALOGUE_MAX; i++) {
    if (!s[i].speaker || s[i].speaker === s[i - 1].speaker || words(s[i].it) > 9) continue;
    // Las falsas son líneas del mismo texto lejos de esta (a 3 o más turnos): cerca podrían servir también de respuesta.
    const far = s.filter((x, j) => Math.abs(j - i) >= 3 && norm(x.it) !== norm(s[i].it) && words(x.it) <= 9).map((x) => x.it);
    if (new Set(far).size < 2) continue;
    out.push({ kind: "dialogue", context: s.slice(Math.max(0, i - 2), i).map((x) => ({ speaker: x.speaker, it: x.it })), speaker: s[i].speaker, right: { it: s[i].it, es: s[i].es }, options: options(s[i].it, far, i) });
    i++;   // no se pregunta por dos turnos seguidos
  }
  return out;
}

/**
 * «Pregunta → respuesta»: hasta tres preguntas por voz del módulo (las del banco de la Salida) con su respuesta modelo; las opciones son respuestas
 * de las otras preguntas del mismo módulo. `from` elige desde qué pregunta: la Entrada usa las primeras y el calentamiento del Cierre las siguientes
 * (si el módulo no tiene tantas, se completa con las primeras: también sirve, días después).
 */
export function answerSteps(module: CourseModule, speaking: Speaking | null | undefined, answers: ContentPack["speakingAnswers"], from = 0): PhraseStep[] {
  if (!answers) return [];
  const qs = (speaking?.interview?.questions ?? []).filter((q) => q.module === module.id && answers[q.id]);
  // Una distractora no puede responder también a la pregunta: si comparte una palabra de contenido con ella («casa», «fronte»), se descarta.
  const content = (t: string) => new Set(t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().match(/[a-z]{4,}/g) ?? []);
  const bank = (speaking?.interview?.questions ?? []).filter((q) => answers[q.id]);
  const distractors = (q: InterviewQuestion) => {
    const words = content(q.it);
    const safe = (from: InterviewQuestion[]) => from.filter((o) => o.id !== q.id && ![...content(answers[o.id].it)].some((w) => words.has(w))).map((o) => answers[o.id].it);
    const own = safe(qs);
    return own.length >= 2 ? own : safe(bank);   // si el módulo tiene pocas preguntas «seguras», se toman del banco entero
  };
  const picked = [...qs.slice(from), ...qs.slice(0, from)].slice(0, ANSWERS_MAX);   // primero las que aún no salieron; se completa con las primeras
  return picked.map((q, i) => ({ kind: "answer", question: { it: q.it, es: q.es }, right: { it: answers[q.id].it, es: answers[q.id].es }, options: options(answers[q.id].it, distractors(q), from + i + 1) }));
}

export function phraseSteps(phrases: Phrase[], reading?: Reading, answers: PhraseStep[] = []): PhraseStep[] {
  const out: PhraseStep[] = [];
  if (phrases.length >= 3) {
    for (let at = 0; at < phrases.length; at += CHUNK) {
      const chunk = phrases.slice(at, at + CHUNK);
      for (const phrase of chunk) out.push({ kind: "card", phrase });
      chunk.forEach((phrase, i) => out.push(i % 2 === 0
        ? { kind: "meaning", phrase, options: options(phrase.es, phrases.map((p) => p.es), at + i + 1) }
        : { kind: "say", phrase, options: options(phrase.it, phrases.map((p) => p.it), at + i + 1) }));
    }
  }
  return [...out, ...dialogueSteps(reading), ...answers];
}

/** Qué enseña un módulo, en cifras: palabras nuevas, frases clave de la situación y lecciones (unidades de vocabulario, gramática o contraste). */
export function moduleTeaches(module: CourseModule, pack: Pick<ContentPack, "course" | "readings" | "speaking">): { words: number; phrases: number; capsules: number } {
  const units = pack.course.units.filter((u) => module.units.includes(u.id));
  const reading = (pack.readings ?? []).find((r) => r.id === module.entry_reading);
  return { words: new Set(units.flatMap((u) => (u.words ?? []).map((w) => w.form))).size, phrases: keyPhrases(module, reading, pack.speaking).length, capsules: module.units.length };
}
