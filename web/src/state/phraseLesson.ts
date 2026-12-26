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

/**
 * Las líneas del texto de entrada que sirven para la situación del módulo, elegidas a mano. Sin elegir se tomaban las ocho primeras cortas: el último
 * módulo de A2 practicaba «Mi chiamo Chiara…» y dejaba fuera «Secondo me…» y «mi fa male la gola» (docs/loop/ronda-14-principiante.md, menor 1).
 */
const KEY_LINES: Record<string, readonly number[]> = {
  m02: [2, 3, 4, 5, 7], m04: [1, 2, 8, 9, 10, 11, 14, 15], m06: [0, 1, 2, 3, 4], m07: [0, 2, 3, 4, 6, 7, 10, 11], m09: [3, 8], m11: [0, 1, 7, 12, 16, 17],
  a2m01: [0, 3, 5, 6, 7, 9, 13], a2m02: [0, 2, 3, 7, 9, 11, 12], a2m03: [0, 1, 3, 6, 8, 9, 10, 14], a2m04: [4, 7, 18, 19, 21, 23, 24, 25], a2m05: [0, 1, 2, 3, 5, 7, 9, 11],
  a2m07: [0, 2, 3, 5, 6, 8, 9, 11], a2m08: [0, 1, 2, 4, 5, 8, 12, 13], a2m09: [0, 1, 2, 3, 6, 7, 8, 13], a2m10: [1, 2, 5, 6, 8, 9, 10, 13],
};
export const PHRASES_MAX = 8, CHUNK = 4, LINE_MAX_WORDS = 7, DIALOGUE_MAX = 4, ANSWERS_MAX = 3;
const words = (it: string) => it.trim().split(/\s+/).length;
const norm = (it: string) => it.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").trim();

/** «Verdi: vu, e, erre, di, i.»: deletrear un apellido ajeno no es una frase para usar, y se reconocía por el apellido (docs/loop/ronda-15-principiante.md, menor 7). */
const SPELLED = /^\p{L}+:(?:\s+\p{L}{1,5},){3,}/u;
/** Hasta 8 frases: primero las del cuadro de frases útiles del módulo (máximo 6), luego las líneas cortas de su texto de entrada. */
export function keyPhrases(module: CourseModule, reading: Reading | undefined, speaking: Speaking | null | undefined): Phrase[] {
  const out: Phrase[] = [];
  const add = (p: Phrase) => { if (p.it && p.es && !SPELLED.test(p.it) && !out.some((x) => norm(x.it) === norm(p.it))) out.push({ it: p.it, es: p.es }); };
  for (const g of speaking?.phrases?.groups ?? []) if (module.phrase_groups.includes(g.id)) for (const p of g.items) if (out.length < 6) add(p);
  const full = out.length >= 6;   // con el cuadro completo, las líneas del narrador («Carlo non ha una sorella») no ayudan a la situación
  const chosen = KEY_LINES[module.id];
  if (chosen && reading) for (const i of chosen) { const s = reading.sentences[i]; if (s && out.length < PHRASES_MAX) add(s); }
  else if (reading && reading.kind !== "documento") for (const s of reading.sentences) if (out.length < PHRASES_MAX && words(s.it) >= 2 && words(s.it) <= LINE_MAX_WORDS && (s.speaker || !full)) add(s);
  return out;
}

const rotate = <T,>(xs: T[], k: number): T[] => xs.map((_, i) => xs[(i + k) % xs.length]);
/** Casi la misma frase («Cosa prendi?» / «Tu cosa prendi?»): una contiene a la otra o comparten casi todas las palabras. No puede ser la «falsa». */
export function nearSame(a: string, b: string): boolean {
  const A = new Set(norm(a).split(/\s+/)), B = new Set(norm(b).split(/\s+/));
  const common = [...A].filter((w) => B.has(w)).length;
  return common === Math.min(A.size, B.size) || common / Math.max(A.size, B.size) >= 0.75;
}
function options(right: string, pool: string[], k: number): string[] {
  const all = [...new Set(pool)].filter((x) => x !== right), clear = all.filter((x) => !nearSame(x, right));
  const others = rotate(clear.length >= 2 ? clear : all, k).slice(0, 2);
  return rotate([right, ...others], k % (others.length + 1));
}

const GREETING = /^(ciao|salve|buongiorno|buonasera|buon pomeriggio|pronto)(?!\p{L})/iu;
/** Para qué sirve una línea dentro de una conversación. Dos líneas que sirven para lo mismo se pueden cambiar una por otra. */
const USES: [string, RegExp][] = [
  ["saludo", GREETING],
  ["despedida", /(?<!\p{L})(arrivederci|a (?:presto|dopo|domani|più tardi|stasera|sabato|lunedì)|ci vediamo|buona (?:giornata|serata|notte)|ciao)(?!\p{L})/iu],
  ["gracias", /(?<!\p{L})(grazie|prego|figurati)(?!\p{L})/iu],
  ["cómo estás", /(?<!\p{L})(bene|benissimo|male|così così)(?!\p{L})/iu],
  ["aceptar", /^(sì|certo|certamente|va bene|ok|d'accordo|volentieri|perfetto|ottimo|benissimo|bene|ecco|subito|perché no|buona idea|se vuole|possiamo)(?!\p{L})/iu],
  ["no", /^(no|purtroppo|mi dispiace|non)(?!\p{L})/iu],
  ["pedir", /(?<!\p{L})(per favore|vorrei|per me)(?!\p{L})/iu],
  ["pregunta", /\?/],
];
const usesOf = (it: string) => new Set(USES.filter(([, re]) => re.test(it)).map(([n]) => n));

/**
 * ¿Lo que se acaba de decir deja una sola clase de respuesta? Sí tras una pregunta y en las parejas cerradas (grazie → prego, adiós → adiós).
 * Tras una frase cualquiera caben muchas, y elegir «la del texto» sería adivinar.
 */
const asksForReply = (before: string, reply: string): boolean => {
  if (/\?/.test(before)) return true;
  const b = usesOf(before), r = usesOf(reply);
  return (b.has("gracias") && /(?<!\p{L})(prego|figurati)(?!\p{L})/iu.test(reply)) || (b.has("despedida") && !b.has("saludo") && r.has("despedida"));
};

/** «Completa el diálogo»: se ve lo que dice una persona y se elige qué responde la otra (la línea real del texto, entre tres del mismo texto). */
export function dialogueSteps(reading: Reading | undefined): PhraseStep[] {
  if (!reading || reading.kind !== "dialogo") return [];
  const s = reading.sentences, out: PhraseStep[] = [];
  for (let i = 1; i < s.length && out.length < DIALOGUE_MAX; i++) {
    const before = s[i - 1], right = s[i];
    if (!right.speaker || !before.speaker || right.speaker === before.speaker || words(right.it) > 9 || !asksForReply(before.it, right.it)) continue;
    // Las falsas son líneas del mismo texto lejos de esta (a 3 o más turnos) y que sirven para otra cosa: «Abbastanza bene, grazie» y «Non c'è
    // male, grazie» responden las dos a «Come sta?», y marcar una como error era falso (simulación 2026-12-23).
    // Tampoco vale una línea que en el texto contesta a la misma clase de pregunta («Cosa prendi?» y «Tu cosa prendi?»).
    const uses = usesOf(right.it), asked = asks(before.it);
    const sameQuestion = (j: number) => j > 0 && /\?/.test(before.it) && /\?/.test(s[j - 1].it) && !asked.has("sí o no") && [...asks(s[j - 1].it)].some((k) => asked.has(k));
    const far = s.filter((x, j) => Math.abs(j - i) >= 3 && words(x.it) <= 9 && !nearSame(x.it, right.it) && !nearSame(x.it, before.it) && !sameQuestion(j) && ![...usesOf(x.it)].some((u) => uses.has(u))).map((x) => x.it);
    if (new Set(far).size < 2) continue;
    out.push({ kind: "dialogue", context: s.slice(Math.max(0, i - 2), i).filter((x) => x.speaker === before.speaker || x.speaker === right.speaker).map((x) => ({ speaker: x.speaker, it: x.it })), speaker: right.speaker, right: { it: right.it, es: right.es }, options: options(right.it, far, i) });
    // El contexto solo lleva a quienes hablan en este turno: una línea de otra escena confundía (lectura completa, 2026-12-26).
    i++;   // no se pregunta por dos turnos seguidos
  }
  return out;
}

/** Qué pide una pregunta: dos que piden lo mismo aceptan las mismas respuestas («Cosa fai la sera?» y «Cosa fai nel tempo libero?»). */
export function asks(q: string): Set<string> {
  const t = norm(q).replace(/\s+/g, " "), out = new Set<string>();
  const add = (k: string, re: RegExp) => { if (re.test(t)) out.add(k); };
  add("qué", /(?<!\p{L})(cosa|che|quale|quali|qual|com'?era|cosè)(?!\p{L})/u);
  add("cómo", /(?<!\p{L})(come|comè|comera|comeri)(?!\p{L})/u);
  add("dónde", /(?<!\p{L})(dove|dovè)(?!\p{L})/u);
  add("quién", /(?<!\p{L})(chi)(?!\p{L})/u);
  add("cuándo", /(?<!\p{L})(quando|a che ora|che ora|che ore)(?!\p{L})/u);
  add("cuánto", /(?<!\p{L})(quanto|quanta|quanti|quante)(?!\p{L})/u);
  add("por qué", /(?<!\p{L})(perché)(?!\p{L})/u);
  add("qué", /(?<!\p{L})(fai|fate|facevi|farai|hai fatto|ti piace|ti piaceva)(?!\p{L})/u);
  if (/(?<!\p{L})come(?!\p{L})/u.test(t) && /(?<!\p{L})(era|sono|è|eri)(?!\p{L})/u.test(t)) out.add("qué");
  return out.size ? out : new Set(["sí o no"]);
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
    const mine = asks(q.it);   // y si su pregunta pide lo mismo que esta, su respuesta también valdría
    if (/(?<!\p{L})(fai|farai|fatto|facevi|fare)(?!\p{L})/iu.test(q.it)) { mine.add("dónde"); mine.add("quién"); }   // «¿Qué harás?» se contesta también con adónde vas o con quién
    const safe = (from: InterviewQuestion[]) => from.filter((o) => o.id !== q.id && ![...asks(o.it)].some((k) => mine.has(k)) && ![...content(answers[o.id].it)].some((w) => words.has(w))).map((o) => answers[o.id].it);
    const own = safe(qs);
    return own.length >= 2 ? own : safe(bank.filter((o) => o.module.startsWith("a2") === module.id.startsWith("a2")));   // si el módulo tiene pocas preguntas «seguras», se toman del banco de su nivel
  };
  const picked = [...qs.slice(from), ...qs.slice(0, from)].slice(0, ANSWERS_MAX);   // primero las que aún no salieron; se completa con las primeras
  return picked.map((q, i) => ({ kind: "answer", question: { it: q.it, es: q.es }, right: { it: answers[q.id].it, es: answers[q.id].es }, options: options(answers[q.id].it, distractors(q), from + i + 1) }));
}

/** Significado de cada frase que puede salir como opción: líneas del texto, frases clave y respuestas modelo. */
export function meaningsOf(phrases: Phrase[], reading: Reading | undefined, answers: ContentPack["speakingAnswers"]): Record<string, string> {
  return Object.fromEntries([...(reading?.sentences ?? []), ...phrases, ...Object.values(answers ?? {})].map((p) => [p.it, p.es]));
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
