import { nounOf } from "./lexicon";

/**
 * Órdenes que el italiano no admite, se mire como se mire: con ellos no se ofrece «Mi orden también es correcto» ni cuenta la opinión de la IA.
 * «Lui ha mi aiutato» acababa con un visto verde (docs/loop/ronda-06-disenador.md, I1). Solo reglas seguras; ante la duda, no se dice nada.
 */
const AUX = /^(?:ho|hai|ha|abbiamo|avete|hanno)$/;
const PARTICIPLE = /(?:[aiu]t|tt|rt|st|s|lt|nt)o$/;
/** Acaban igual que un participio y no lo son: «hai il numero sbagliato», «hanno due occhi soltanto», «ho fame, molto». */
const NOT_PARTICIPLE = /^(?:sbagliato|soltanto|tanto|quanto|molto|tutto|questo|spesso|adesso|stesso|presto|certo)$/;
const BETWEEN = /^(?:non|già|mai|sempre|ancora|appena|anche|almeno|solo|più|proprio|quasi|spesso|subito|finalmente|tutto|tutti|tutte|niente|nulla|molto|bene|male|\p{L}+mente)$/u;
const CLITIC = /^(?:mi|ti|ci|vi|si|ne|m'|t'|l'|c'|v'|s')$/;
const ARTICLE = /^(?:il|lo|i|gli|un|uno|una|un')$/;   // «la» y «le» también son pronombres
const FUNCTION = /^(?:ho|hai|ha|abbiamo|avete|hanno|è|sono|sei|siamo|siete|non|mi|ti|ci|vi|si|a|di|da|in|con|su|per|e|che|dove|dov'è|come|com'è|quando|perché|cos'è|c'è|qual|il|lo|la|i|gli|le|un|una)$/;

const SPLITS = /^(?:non|mi|ti|si|ci|vi|ne|il|lo|i|gli|un|una|uno|del|dello|della|delle|dei|degli|nel|nella|nelle|nei|al|alla|alle|ai|dal|dalla|sul|sulla|ogni|qualche)$/;
/** Estas también cierran la frase, y ahí el sujeto cabe detrás: «Sono mie loro». */
const SPLITS_BEFORE_NOUN = /^(?:(?:mi|tu|su)[oa]|miei|tuoi|suoi|mie|tue|sue|quest[oaie]|nuov[oaie]|molt[oaie])$/;

export function impossibleOrder(mine: readonly string[], right: readonly string[]): boolean {
  const m = mine.map((w) => w.toLowerCase()), r = right.map((w) => w.toLowerCase());
  const next = (list: string[], w: string) => list[list.indexOf(w) + 1];
  const once = (w: string) => r.indexOf(w) === r.lastIndexOf(w);
  // «Io Sara mi chiamo»: el nombre va detrás de «mi chiamo», no entre el sujeto y el verbo (docs/loop/ronda-17-disenador.md, menor 12).
  const name = /(?:^| )(?:mi chiamo|ti chiami|si chiama) (\p{L}+)$/u.exec(r.join(" ").replace(/[.!?]/g, ""))?.[1];
  if (name && /^(?:io|tu|lui|lei) (\p{L}+) (?:mi|ti|si) chiam/u.exec(m.join(" "))?.[1] === name) return true;
  // «Una nuova lui macchina», «mi io chiamo»: el sujeto no parte un grupo ni separa el pronombre de su verbo (docs/loop/ronda-18-disenador.md, G1).
  if (m.some((w, i) => /^(?:io|tu|lui|lei|noi|voi|loro)$/.test(w) && r.includes(w) && (SPLITS.test(m[i - 1] ?? "") || (i < m.length - 1 && SPLITS_BEFORE_NOUN.test(m[i - 1] ?? ""))) && r[r.indexOf(w) - 1] !== m[i - 1])) return true;
  return r.some((w, i) => {
    if (!once(w)) return false;
    const mineNext = next(m, w);
    // «Ho mangiato»: entre el auxiliar y el participio solo cabe un adverbio, y el participio no va antes.
    if (AUX.test(w) && PARTICIPLE.test(r[i + 1] ?? "") && !NOT_PARTICIPLE.test(r[i + 1])) {
 const a = m.indexOf(w), p = m.indexOf(r[i + 1]); return p < a || m.slice(a + 1, p).some((x) => !BETWEEN.test(x)); }
    // «Già urlando sta», «ricevuta la dov'è» (docs/loop/ronda-18-profesor.md, menor 15).
    if (/^(?:sto|stai|sta|stiamo|state|stanno|stavo|stavi|stava|stavamo|stavate|stavano)$/.test(w) && /ndo$/.test(r[i + 1] ?? "")) return m.indexOf(r[i + 1]) < m.indexOf(w);
    if (/^l[ae]$/.test(w) && nounOf(r[i + 1] ?? "")?.g === "f") return mineNext === undefined || /^(?:dov'è|com'è|c'è|cos'è|è|ho|hai|ha|sono|sei|di|da|in|con|per|e|che|non)$/.test(mineNext);
    if (CLITIC.test(w)) return mineNext !== r[i + 1];   // pegado a su verbo
    if (w === "non") return mineNext === undefined || (mineNext !== r[i + 1] && !BETWEEN.test(mineNext) && !BETWEEN.test(r[i + 1] ?? ""));   // «non sempre ha ragione» sí existe
    // «Treno un prendiamo»: el artículo no va detrás de su palabra.
    if (ARTICLE.test(w)) return m[m.indexOf(w) - 1] === r[i + 1] && !FUNCTION.test(r[i + 1] ?? "") && !BETWEEN.test(r[i + 1] ?? "") || mineNext === undefined || (FUNCTION.test(mineNext) && !FUNCTION.test(r[i + 1] ?? ""));
    return false;
  });
}

/** Las fichas con coma («Ciao,») cierran su parte: «Tu ciao, sei Ana?» no es otro orden de «Ciao, tu sei Ana?», aunque sin comas se parezcan. */
export function sameClauses(mine: readonly string[], right: readonly string[]): boolean {
  const parts = (ws: readonly string[]) => ws.join(" ").toLowerCase().split(/[,;:]\s*/).map((p) => p.split(" ").filter(Boolean).sort().join(" "));
  const a = parts(mine), b = parts(right);
  return a.length === 1 && b.length === 1 ? true : [...a].sort().join("|") === [...b].sort().join("|");
}
