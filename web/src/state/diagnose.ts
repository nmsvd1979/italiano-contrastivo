/**
 * «Tu error»: explica el error concreto comparando lo que escribiste (o elegiste) con la respuesta correcta, palabra por palabra.
 * Es local (sin internet): reconoce conjugación (con las tablas de Verbos), auxiliar, artículo, preposición, pronombre, acento,
 * consonante doble, terminación (género y número), ortografía, palabras que faltan o sobran y el orden. Auditoría 2026-12-20, B1.
 */
import type { VerbsDoc } from "./verbs";
import { formsOf, type AnyTense } from "./verbs";

export type DiagnoseCtx = { verbs?: VerbsDoc; gloss?: (word: string) => string | undefined };

const PERSON_ES = ["yo (io)", "tú (tu)", "él o ella (lui / lei)", "nosotros (noi)", "ustedes / vosotros (voi)", "ellos (loro)"];
const TENSE_ES: Record<AnyTense, string> = { presente: "presente", imperfetto: "imperfetto", futuro: "futuro", condizionale: "condicional", passato: "passato prossimo" };
const ARTICLES = new Set(["il", "lo", "la", "l'", "i", "gli", "le", "un", "uno", "una", "un'"]);
const PREPS = new Set(["a", "di", "da", "in", "con", "su", "per", "tra", "fra",
  "al", "allo", "alla", "all'", "ai", "agli", "alle", "del", "dello", "della", "dell'", "dei", "degli", "delle",
  "dal", "dallo", "dalla", "dall'", "dai", "dagli", "dalle", "nel", "nello", "nella", "nell'", "nei", "negli", "nelle",
  "sul", "sullo", "sulla", "sull'", "sui", "sugli", "sulle"]);
const PRONOUNS = new Set(["mi", "ti", "si", "ci", "vi", "lo", "la", "li", "le", "gli", "ne", "me", "te", "se", "ce", "ve", "glielo", "gliela", "lui", "lei", "loro", "noi", "voi", "io", "tu"]);

const key = (w: string) => w.normalize("NFC").toLowerCase().replace(/[’`´]/g, "'").replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "");
const words = (s: string) => s.split(/\s+/).map(key).filter(Boolean);
const noAccent = (w: string) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const single = (w: string) => w.replace(/([a-z])\1/g, "$1");

function distance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

type VerbHit = { inf: string; es: string; tense: AnyTense; person: number };
const indexCache = new WeakMap<VerbsDoc, Map<string, VerbHit[]>>();
/** Cada forma conjugada de las tablas (una palabra; el passato cuenta por su auxiliar) → qué verbo, tiempo y persona es. */
function verbIndex(doc: VerbsDoc): Map<string, VerbHit[]> {
  const hit = indexCache.get(doc);
  if (hit) return hit;
  const m = new Map<string, VerbHit[]>();
  for (const v of doc.verbs) for (const tense of ["presente", "imperfetto", "futuro", "condizionale"] as const) {
    formsOf(v, tense, doc.verbs).forEach((f, person) => {
      const k = key(f);
      m.set(k, [...(m.get(k) ?? []), { inf: v.inf, es: v.es, tense, person }]);
    });
  }
  indexCache.set(doc, m);
  return m;
}

/** Explica un par «escribiste X / va Y» de una palabra. `next`: la palabra que sigue a la correcta (para artículos). */
function explainPair(w: string, r: string, next: string | undefined, ctx: DiagnoseCtx): string {
  if (noAccent(w) === noAccent(r)) {
    const rAcc = r !== noAccent(r), wAcc = w !== noAccent(w);
    return rAcc && !wAcc ? `Falta el acento: se escribe «${r}», no «${w}». En italiano el acento cambia la palabra (e = y, è = es).`
      : !rAcc && wAcc ? `Sobra el acento: se escribe «${r}», sin tilde.`
      : `El acento va distinto: «${r}» (no «${w}»).`;
  }
  if (single(w) === single(r)) {
    return r.length > w.length ? `Consonante doble: se escribe «${r}». En italiano la doble se pronuncia más larga y cambia el significado.`
      : `Aquí la consonante es simple: «${r}», no «${w}».`;
  }
  if (ctx.verbs) {
    const idx = verbIndex(ctx.verbs);
    const hw = idx.get(w), hr = idx.get(r);
    if (hr) {
      const right = hr[0];
      const same = hw?.find((x) => x.inf === right.inf);
      if (same && same.tense === right.tense) return `Conjugación de «${right.inf}» (${right.es}): «${w}» es la forma de ${PERSON_ES[same.person]}; aquí la persona es ${PERSON_ES[right.person]}, así que va «${r}».`;
      if (same) return `Tiempo verbal: «${w}» es ${TENSE_ES[same.tense]} de «${right.inf}»; aquí va ${TENSE_ES[right.tense]}: «${r}».`;
      if (hw && (right.inf === "essere" || right.inf === "avere") && (hw[0].inf === "essere" || hw[0].inf === "avere") && next && /(ato|uto|ito|ata|uta|ita|ati|uti|iti|ate|ute|ite|so|sto|tto|rto)$/.test(next))
        return `Auxiliar: este verbo forma el pasado con «${right.inf}», no con «${hw[0].inf}». Va «${r} ${next}».`;
      if (hw) return `Verbo: «${w}» es de «${hw[0].inf}» (${hw[0].es}); aquí va «${right.inf}» (${right.es}): «${r}».`;
      return `Verbo: aquí va «${r}» (${right.inf}, ${right.es}, ${PERSON_ES[right.person]}).`;
    }
  }
  if (ARTICLES.has(r) && ARTICLES.has(w)) return `Artículo: delante de «${next ?? "esta palabra"}» va «${r}», no «${w}». Depende del género y de cómo empieza la palabra (lo/gli ante s + consonante, z, gn; l' ante vocal).`;
  if (PREPS.has(r) && PREPS.has(w)) return `Preposición: aquí va «${r}», no «${w}». Las preposiciones no se traducen palabra por palabra desde el español.`;
  if (PRONOUNS.has(r) && PRONOUNS.has(w)) return `Pronombre: aquí va «${r}», no «${w}».`;
  const stem = Math.min(w.length, r.length) - 1;
  if (stem >= 3 && w.slice(0, stem) === r.slice(0, stem) && w.length === r.length && /[aeio]$/.test(r))
    return `Terminación: «${r}», no «${w}». Concuerda en género y número con la palabra a la que se refiere.`;
  if (distance(w, r) <= 2) return `Ortografía: se escribe «${r}» (escribiste «${w}»).`;
  const g = ctx.gloss?.(r);
  return `«${w}» no va aquí: se dice «${r}»${g ? ` (${g})` : ""}.`;
}

/**
 * Las causas del error, de una a tres frases. Vacío si las respuestas son iguales. Para una respuesta muy distinta (menos de un tercio
 * de las palabras en común) no se inventa una causa: se dice que no se parece.
 */
export function diagnose(said: string, right: string, ctx: DiagnoseCtx = {}): string[] {
  const a = words(said), b = words(right);
  if (!a.length || a.join(" ") === b.join(" ")) return [];
  if ([...a].sort().join(" ") === [...b].sort().join(" ")) return [`Las palabras están bien, pero el orden no: en italiano se dice «${right.trim()}».`];
  // alineación en orden (subsecuencia común más larga) → tramos de diferencia
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  if (dp[0][0] < Math.max(1, b.length) / 3 && b.length > 2) return ["Tu respuesta no se parece a la frase esperada: compárala palabra por palabra con la correcta y vuelve a oírla."];
  const hunks: { del: string[]; ins: string[]; next?: string }[] = [];
  let cur: { del: string[]; ins: string[] } | null = null;
  let i = 0, j = 0;
  const close = () => { if (cur) { hunks.push({ ...cur, next: b[j] }); cur = null; } };
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { close(); i++; j++; continue; }
    cur ??= { del: [], ins: [] };
    if (j < b.length && (i >= a.length || dp[i][j + 1] >= dp[i + 1][j])) { cur.ins.push(b[j]); j++; }
    else { cur.del.push(a[i]); i++; }
  }
  close();
  const out: string[] = [];
  for (const h of hunks) {
    if (out.length >= 3) break;
    if (h.del.length === 1 && h.ins.length === 1) out.push(explainPair(h.del[0], h.ins[0], h.next, ctx));
    else if (h.del.length === h.ins.length && h.del.length <= 3) h.del.forEach((w, k) => out.length < 3 && out.push(explainPair(w, h.ins[k], h.ins[k + 1] ?? h.next, ctx)));
    else if (!h.del.length) out.push(ARTICLES.has(h.ins[0]) ? `Falta el artículo: «${h.ins.join(" ")}». En italiano se usa más que en español (il mio libro).` : `Falta «${h.ins.join(" ")}».`);
    else if (!h.ins.length) out.push(h.del[0] === "a" && h.del.length === 1 ? "Sobra la «a»: en italiano no hay «a» personal (vedo Maria, no «vedo a Maria»)." : ARTICLES.has(h.del[0]) && h.del.length === 1 ? `Sobra el artículo «${h.del[0]}».` : `Sobra «${h.del.join(" ")}».`);
    else out.push(`Escribiste «${h.del.join(" ")}»; se dice «${h.ins.join(" ")}».`);
  }
  return out;
}
