import type { Item } from "../generated/item";
import type { PackSentence } from "../content/load";

/**
 * Corrección de «Escribe en italiano». Compara con la traducción guardada, que es UNA de varias posibles: por eso se tolera lo que no
 * cambia el sentido (mayúsculas, puntuación, apóstrofo con espacio, pronombre sujeto io/tu/noi/voi, que el italiano puede omitir) y,
 * para lo demás, quien responde puede declarar que su versión también es válida. Los acentos NO se perdonan: «perche» no es «perché».
 */
export type WriteResult = { result: "ok" | "accent" | "wrong"; best: string };

const SUBJECT = /^(io|tu|noi|voi)\s+/;
const clean = (s: string) =>
  s.normalize("NFC").toLowerCase().replace(/[’`´]/g, "'").replace(/'\s+/g, "'").replace(/[.,;:!?¡¿«»"“”()]/g, " ").replace(/\s+/g, " ").trim().replace(SUBJECT, "");
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "");

const shared = (a: string, b: string) => {
  const A = new Set(clean(a).split(" "));
  return clean(b).split(" ").filter((w) => A.has(w)).length;
};

/**
 * Si la consigna en español nombra al sujeto («Él…», «Ella…»), poner u omitir «lui»/«lei» al comienzo no cambia el sentido: se tolera
 * (auditoría 2026-11-25: «Él no sabe tocar…» → «Non sa suonare…» marcaba error al escribir «Lui non sa…»). Sin esa pista no se tolera.
 */
const thirdPerson = (es?: string): RegExp | undefined => {
  const words = new Set((es ?? "").toLowerCase().normalize("NFC").split(/[^\p{L}]+/u));
  const p = [words.has("él") ? "lui" : "", words.has("ella") ? "lei" : ""].filter(Boolean);
  return p.length ? new RegExp(`^(${p.join("|")})\\s+`) : undefined;
};

export function gradeWrite(answer: string, accepted: string[], es?: string): WriteResult {
  const third = thirdPerson(es);
  const norm = (s: string) => (third ? clean(s).replace(third, "") : clean(s));
  const mine = norm(answer);
  for (const a of accepted) if (norm(a) === mine) return { result: "ok", best: a };
  for (const a of accepted) if (fold(norm(a)) === fold(mine)) return { result: "accent", best: a };
  const best = accepted.reduce((b, a) => (shared(answer, a) > shared(answer, b) ? a : b), accepted[0]);
  return { result: "wrong", best };
}

/**
 * Pista tras un primer intento fallido: no da la respuesta, solo ayuda a reconstruirla. Si las palabras eran las correctas y fallaba el
 * acento, lo dice; si no, muestra la primera palabra y el largo de las demás («Ho ___ ______»).
 */
export function writeHint(first: WriteResult): string {
  if (first.result === "accent") return "Las palabras son las correctas, pero falta o sobra un acento.";
  const [head, ...rest] = first.best.split(/\s+/).filter(Boolean);
  const blanks = rest.map((w) => "_".repeat(Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, "").length)));
  return `Pista: «${[head, ...blanks].join(" ")}».`;
}

export type WriteItem = Extract<Item, { type?: "translate_es_it" }>;
/** Ítem de escritura armado desde una oración validada: el español de pista y el italiano como respuesta. */
export const writeItemOf = (s: PackSentence, code?: string): WriteItem =>
  ({ id: `write_${s.id}`, type: "translate_es_it", source_es: s.es, accepted_it: [s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])], sentence_id: s.id, requires_server: false, review_status: "validated", ...(code ? { target_error_codes: [code] } : {}) }) as WriteItem;

/**
 * «Corrige el error»: se ve la frase con el error típico del hispanohablante y hay que escribirla bien. Es el mismo ejercicio de escribir
 * (misma corrección), con otra consigna: en vez de traducir, se repara. El error mostrado sale de una pregunta de elegir ya publicada.
 */
export type FixItem = WriteItem & { fix_wrong: string };
export const fixItemOf = (s: PackSentence, code: string | undefined, wrong: string): FixItem =>
  ({ ...writeItemOf(s, code), id: `fix_${s.id}`, fix_wrong: wrong }) as FixItem;
/** Errores que lo son por su forma: la frase mostrada no es italiano (no vale «otra palabra» ni otro tiempo, que son frases correctas). */
const FIXABLE = new Set(["l1_calque", "omission", "morphological", "hypercorrection"]);
/** La frase errónea de una pregunta de elegir, si su error es de forma; si no, nada. */
export function fixableWrong(item: Item): string | undefined {
  if (item.type !== "choice_l1_distractor" || (item as { listen?: boolean }).listen) return undefined;   // las de escucha son de oído, no de corregir
  const calque = (item as { target_error_codes?: string[] }).target_error_codes?.[0];
  return item.options.find((o) => !o.correct && FIXABLE.has(o.distractor_kind ?? "") && (!o.error_code || o.error_code === calque))?.text;
}

export type WordGrade = { rating: 1 | 2 | 3; result: "ok" | "sin_articulo" | "articulo" | "acento" | "wrong"; expected: string };
/**
 * Corrige el repaso de una palabra en dirección español → italiano: se escribe la palabra CON su artículo («il latte»). Un sustantivo con
 * el artículo equivocado cuenta como fallo (es justo la trampa de género); sin artículo o con un acento mal, como «difícil».
 */
export function gradeWord(answer: string, form: string, art?: string): WordGrade {
  const expected = art ? (art.endsWith("'") ? art + form : `${art} ${form}`) : form;
  const mine = clean(answer), want = clean(expected);
  if (mine === want) return { rating: 3, result: "ok", expected };
  if (art && mine === clean(form)) return { rating: 2, result: "sin_articulo", expected };
  if (fold(mine) === fold(want)) return { rating: 2, result: "acento", expected };
  if (art && fold(mine.replace(/^(il|lo|la|l'|i|gli|le)\s*/, "")) === fold(clean(form))) return { rating: 1, result: "articulo", expected };
  return { rating: 1, result: "wrong", expected };
}
