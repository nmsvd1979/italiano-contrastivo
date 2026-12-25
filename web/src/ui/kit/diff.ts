/** Resalta lo que cambia: devuelve las palabras de la respuesta correcta marcando las que no aparecen en lo que escribió el usuario. */
import type { Seg } from "../../state/align";
import { joinSpelling } from "../../state/equivalents";
export type { Seg };

const strip = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");

/** Palabras que siguen en su sitio al comparar dos órdenes (la secuencia común más larga): las demás son las que hay que mover. */
export function inPlace(mine: readonly string[], right: readonly string[]): { mine: Set<number>; right: Set<number> } {
  const dp = Array.from({ length: mine.length + 1 }, () => new Array<number>(right.length + 1).fill(0));
  for (let i = mine.length - 1; i >= 0; i--) for (let j = right.length - 1; j >= 0; j--) dp[i][j] = mine[i] === right[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = { mine: new Set<number>(), right: new Set<number>() };
  for (let i = 0, j = 0; i < mine.length && j < right.length;) {
    if (mine[i] === right[j]) { out.mine.add(i++); out.right.add(j++); } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  return out;
}
export function diffWords(correct: string, chosen: string): Seg[] {
  const right = joinSpelling(correct).split(/\s+/).filter(Boolean), mine = joinSpelling(chosen).split(/\s+/).filter(Boolean);
  const rk = right.map(strip), mk = mine.map(strip);
  if ([...rk].sort().join(" ") === [...mk].sort().join(" ")) {   // las mismas palabras: se marca lo que va en otro lugar
    const ok = inPlace(mk, rk).right;
    return right.map((text, i) => ({ text, changed: !ok.has(i) }));
  }
  const have = new Map<string, number>();
  for (const w of joinSpelling(chosen).split(/\s+/).filter(Boolean)) have.set(strip(w), (have.get(strip(w)) ?? 0) + 1);
  const noSubject = /^(?:io|tu|noi|voi)$/.test(rk[0] ?? "") && !/^(?:io|tu|lui|lei|noi|voi|loro)$/.test(mk[0] ?? "");   // el sujeto se puede omitir: no es lo que falló
  return joinSpelling(correct).split(/\s+/).filter(Boolean).map((w, i) => {
    if (i === 0 && noSubject) return { text: w, changed: false };
    const k = strip(w), n = have.get(k) ?? 0;
    if (n > 0) { have.set(k, n - 1); return { text: w, changed: false }; }
    return { text: w, changed: true };
  });
}

/**
 * Las mismas palabras en otro orden: se marca lo que hay que mover, y si puede ser una cosa u otra, la palabra corta. Con «io chiamo mi» el texto habla
 * del pronombre y se marcaba «chiamo» (docs/loop/ronda-16-disenador.md, menor 2).
 */
export function orderSegs(correct: string, chosen: string): Seg[] {
  const right = joinSpelling(correct).split(/\s+/).filter(Boolean), r = right.map(strip), m = joinSpelling(chosen).split(/\s+/).filter(Boolean).map(strip);
  const dp = Array.from({ length: m.length + 1 }, () => new Array<number>(r.length + 1).fill(0));
  for (let i = m.length - 1; i >= 0; i--) for (let j = r.length - 1; j >= 0; j--) dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1], m[i] === r[j] ? dp[i + 1][j + 1] + 100 + m[i].length : 0);
  const keep = new Set<number>();
  for (let i = 0, j = 0; i < m.length && j < r.length;) { if (m[i] === r[j] && dp[i][j] === dp[i + 1][j + 1] + 100 + m[i].length) { keep.add(j); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  return right.map((text, i) => ({ text, changed: !keep.has(i) }));
}

/** Frase completa con el hueco rellenado y la respuesta resaltada. */
export function fillSegments(text: string, answer: string): Seg[] {
  const [before, after = ""] = text.split("___");
  return [{ text: before, changed: false }, { text: answer, changed: true }, { text: after, changed: false }];
}
