import type { Reading, ReadingSentence, RolePlay, Speaking, SpeakingTask } from "../content/load";

/** Un turno del juego de roles: la voz que habla y su frase (el texto es el del libro). */
export type Turn = { index: number; sentence: ReadingSentence; speaker: string };

export const turnsOf = (rp: RolePlay, reading: Reading): Turn[] =>
  reading.sentences.slice(rp.from, rp.to + 1).map((sentence, i) => ({ index: rp.from + i, sentence, speaker: sentence.speaker ?? "" }));

/** Voces del diálogo en el orden en que aparecen. */
export const speakersOf = (turns: Turn[]): string[] => [...new Set(turns.map((t) => t.speaker))];

/**
 * Los papeles que puedes elegir. Si el tramo une dos conversaciones de dos personas («Rossi y Bianchi», luego «Francesca y Stefano»), un papel es una
 * voz de cada una: con una sola hablabas una vez en nueve turnos (docs/loop/ronda-14.md, barrido de pantallas).
 */
export const rolesOf = (turns: Turn[]): string[][] => {
  const all = speakersOf(turns), cut = turns.findIndex((t) => t.speaker === all[2]);
  const [a, b] = [turns.slice(0, cut), turns.slice(cut)].map(speakersOf);
  return all.length === 4 && a.length === 2 && b.length === 2 && !a.some((x) => b.includes(x)) ? [[a[0], b[0]], [a[1], b[1]]] : all.map((x) => [x]);
};

/** Tiempo de una vuelta: cada turno cuenta como mucho 90 s (una pausa larga no es estudio). */
export const TURN_CAP_SECONDS = 90;
export const cappedSeconds = (gaps: number[], cap = TURN_CAP_SECONDS): number => Math.round(gaps.reduce((t, g) => t + Math.min(Math.max(g, 0), cap), 0));

export type Rating = "bien" | "casi" | "otra";
export const ratingSummary = (r: Rating[]) => ({ bien: r.filter((x) => x === "bien").length, casi: r.filter((x) => x === "casi").length, otra: r.filter((x) => x === "otra").length });

/** «Se sumó ~1 min», «se sumaron ~3 min». */
export const addedMinutes = (secs: number): string => { const m = Math.max(1, Math.round(secs / 60)); return `Se ${m === 1 ? "sumó" : "sumaron"} ~${m} min a «Escribir y hablar».`; };
/** Las cinco letras de fuera, que la tabla del libro no trae y muchos nombres llevan (Javier, Karen, Ximena). Las añade la app. */
export const EXTRA_LETTERS = [["j", "i lunga"], ["k", "cappa"], ["w", "doppia vu"], ["x", "ics"], ["y", "ipsilon"]].map(([letter, name]) => ({ letter, name }));
/** Nombre de cada letra de un texto, sin tildes: la tabla del libro y las cinco de fuera. */
export type SpelledLetter = { ch: string; name?: string; audio?: string };
export function spell(text: string, alphabet: Speaking["alphabet"]): SpelledLetter[] {
  const by = new Map<string, { letter: string; name: string; audio?: string }>([...EXTRA_LETTERS, ...alphabet.letters].map((l) => [l.letter, l]));
  return [...text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()].filter((c) => /[a-z]/.test(c)).map((ch) => ({ ch, name: by.get(ch)?.name, audio: by.get(ch)?.audio }));
}

/** Encargo para el modo de voz de una IA gratuita: la app no corrige; lo que dice la IA es una opinión sin verificar. */
export function voicePrompt(task: SpeakingTask): string {
  const qs = task.questions.map((q) => `- ${q.it}`).join("\n");
  return [
    `Eres mi interlocutor de italiano. Soy hispanohablante (Chile) y mi nivel es ${task.level}. Hablemos solo en italiano, con frases cortas y despacio.`,
    `Tema: ${task.title}. Hazme, de una en una, estas preguntas y espera mi respuesta:`,
    qs,
    "Si me equivoco, no me interrumpas: al final dime, en español, los 3 errores más importantes (cita lo que dije y cómo se dice bien), y cuáles son calcos del español.",
    "Si no estás seguro de una corrección, dilo.",
  ].join("\n");
}

/** Qué unidades sugeridas faltan por completar (solo orientativo: nada se bloquea). */
export const missingBefore = (after: string[], done: Set<string>): string[] => after.filter((u) => !done.has(u));
