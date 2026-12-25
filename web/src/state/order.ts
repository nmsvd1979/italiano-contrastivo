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

export function impossibleOrder(mine: readonly string[], right: readonly string[]): boolean {
  const m = mine.map((w) => w.toLowerCase()), r = right.map((w) => w.toLowerCase());
  const next = (list: string[], w: string) => list[list.indexOf(w) + 1];
  const once = (w: string) => r.indexOf(w) === r.lastIndexOf(w);
  // «Io Sara mi chiamo»: el nombre va detrás de «mi chiamo», no entre el sujeto y el verbo (docs/loop/ronda-17-disenador.md, menor 12).
  const name = /(?:^| )(?:mi chiamo|ti chiami|si chiama) (\p{L}+)$/u.exec(r.join(" ").replace(/[.!?]/g, ""))?.[1];
  if (name && /^(?:io|tu|lui|lei) (\p{L}+) (?:mi|ti|si) chiam/u.exec(m.join(" "))?.[1] === name) return true;
  return r.some((w, i) => {
    if (!once(w)) return false;
    const mineNext = next(m, w);
    // «Ho mangiato»: entre el auxiliar y el participio solo cabe un adverbio, y el participio no va antes.
    if (AUX.test(w) && PARTICIPLE.test(r[i + 1] ?? "") && !NOT_PARTICIPLE.test(r[i + 1])) {
 const a = m.indexOf(w), p = m.indexOf(r[i + 1]); return p < a || m.slice(a + 1, p).some((x) => !BETWEEN.test(x)); }
    if (CLITIC.test(w)) return mineNext !== r[i + 1];   // pegado a su verbo
    if (w === "non") return mineNext === undefined || (mineNext !== r[i + 1] && !BETWEEN.test(mineNext) && !BETWEEN.test(r[i + 1] ?? ""));   // «non sempre ha ragione» sí existe
    // «Treno un prendiamo»: el artículo no va detrás de su palabra.
    if (ARTICLE.test(w)) return m[m.indexOf(w) - 1] === r[i + 1] && !FUNCTION.test(r[i + 1] ?? "") && !BETWEEN.test(r[i + 1] ?? "") || mineNext === undefined || (FUNCTION.test(mineNext) && !FUNCTION.test(r[i + 1] ?? ""));
    return false;
  });
}
