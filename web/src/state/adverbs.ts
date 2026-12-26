import { adjOf, isItalian } from "./lexicon";

/**
 * «Facilemente», «lentomente», «regolaremente»: el adverbio en -mente mal formado, y cómo es. Solo si el bueno está en el diccionario
 * (docs/loop/ronda-13-profesor.md, I4 e I6).
 */
export function menteFix(word: string): { good: string; why: string } | undefined {
  // «Leggero» y «violento» no siguen la regla: daba un adjetivo inventado, «leggere» (docs/loop/ronda-19.md).
  if (/^legger[aoe]mente$/i.test(word)) return { good: "leggermente", why: "Es una excepción: leggero → leggermente, sin la «a»." };
  if (/^violent[ao]mente$/i.test(word)) return { good: "violentemente", why: "Es una excepción: violento → violentemente." };
  const w = word.toLowerCase(), m = /^(\p{L}{2,}?)[aeio]?mente$/u.exec(w);
  if (!m || isItalian(w)) return undefined;
  const stem = m[1].normalize("NFD").replace(/\p{M}/gu, ""), good = [...new Set(["a", "e", ""].map((v) => `${stem}${v}mente`))].filter((x) => x !== w && isItalian(x));
  if (good.length !== 1) return undefined;
  const fem = `${stem}a`, base = `${stem}e`;
  return { good: good[0], why: good[0] === `${stem}mente` ? `Los adjetivos en «-le» y «-re» pierden la «e» delante de «-mente»: ${isItalian(base) ? `${base} → ` : ""}${good[0]}.`
    : good[0] === `${fem}mente` ? `El adverbio sale del femenino: ${fem} → ${good[0]}.` : `Sale de «${base}», que no cambia: ${good[0]}.` };
}
/** Adjetivos que también se usan solos como adverbio («corre veloce», «parla piano», «solo due»): ahí no hay error. */
const ALSO_ADVERB = /^(?:veloce|solo|solito|forte|piano|chiaro|alto|basso|sodo|giusto|dritto|diritto|vicino|lontano|certo|sicuro|proprio|circa|stesso|spesso|storto|duro|secco)$/;
/** «Si stanca facile» por «facilmente»: el adjetivo donde va el adverbio. `before`: lo escrito antes («in modo facile» está bien). */
export const adverbOf = (adj: string, adverb: string, before: readonly string[]): boolean =>
  /mente$/.test(adverb) && !ALSO_ADVERB.test(adj) && adjOf(adj)?.kind === "A" && adverb.startsWith(adj.replace(/[oaie]$/, "")) && adverb.length - adj.length <= 6 && !/^(?:di|in|modo|maniera|è|sembra)$/.test(before.at(-1) ?? "") && !before.some((w) => /^(?:modo|maniera)$/.test(w));
