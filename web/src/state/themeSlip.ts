import { detectErrors, fitArticle, genderOf } from "../writing/detect";
import { isDeterminer } from "./diagnose";
import { distance, wordsOf } from "./equivalents";
import { nounOf } from "./lexicon";
import { ownPatterns } from "./ownPatterns";
import type { VerbsDoc } from "./verbs";

/**
 * ¿El error toca justo lo que la lección evalúa? «Il gatto beve la latte» trae «il», pero el de «latte» está mal; «voglio vado» trae «voglio» y no
 * el infinitivo; «la tua madre» trae «tua» y le sobra el artículo. Contaban como acierto porque la palabra pedida estaba en la frase
 * (docs/loop/ronda-14.md, G). Solo se mira lo que la app reconoce con seguridad y no está en ninguna respuesta aceptada.
 */
const NP = /^(?:il|lo|la|l'|i|gli|le|un|uno|una|un'|quest[oaei]|quel|quell[oaei]|quell'|quei|quegli|quant[oaie]|molt[oaie]|poc[oa]|poch[ie]|tant[oaie]|mi[oae]|miei|tu[oae]|tuoi|su[oae]|suoi|nostr[oaie]|vostr[oaie])$/;
/** «Il mano», «gli cani», «sul mappa», «questo pentola»: ¿la palabrita va con el género, el número y el sonido de la cosa? Si no se sabe, sí. */
const BASE: Record<string, string> = { l: "il", llo: "lo", lla: "la", "ll'": "l'", i: "i", gli: "gli", lle: "le" };
function agrees(d: string, n: string): boolean {
  const { g, n: many } = genderOf(n);
  if (!g || !many) return true;
  const art = /^(?:il|lo|la|l'|i|gli|le)$/.test(d) ? d : BASE[/^(?:de|a|da|ne|su)(l|llo|lla|ll'|i|gli|lle)$/.exec(d)?.[1] ?? ""];
  if (art) return fitArticle(art, n) === art;
  if (/^un/.test(d)) return many === "p" || (g === "f") === /^un(?:a|')$/.test(d);
  if (/^que(?:l|ll'|i|gli)$/.test(d)) return d === "quell'" || g === "m";
  const end = /^(?:quest|quell|quant|molt|poc|poch|tant|mi|tu|su|nostr|vostr)([oaie])$/.exec(d)?.[1];
  return !end || end === { ms: "o", fs: "a", mp: "i", fp: "e" }[g + many as "ms" | "fs" | "mp" | "fp"];
}
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const inNoun = (w: string) => NP.test(w) || isDeterminer(w);
export function themeSlip(said: string, right: string, accepted: readonly string[], target: string | undefined, verbs?: VerbsDoc, codes: readonly string[] = []): boolean {
  if (!target) return false;
  const t = wordsOf(target), mine = wordsOf(said), good = wordsOf(right), all = [right, ...accepted].map((a) => ` ${wordsOf(a).join(" ")} `), has = (ws: readonly string[]) => all.some((a) => a.includes(` ${ws.join(" ")} `));
  // Lo evaluado es un artículo: tiene que ir delante de la misma palabra que en la respuesta.
  if (t.length === 1 && inNoun(t[0])) for (let i = 0; i < good.length - 1; i++) {
    const at = good[i] === t[0] ? mine.indexOf(good[i + 1]) : -1;
    if (at > 0 && inNoun(mine[at - 1]) && mine[at - 1] !== t[0] && !has(mine.slice(at - 1, at + 1))) return true;
  }
  for (const n of t.filter((w) => !inNoun(w) && nounOf(w))) {
    const at = mine.indexOf(n), d = mine[at - 1];
    if (at > 0 && inNoun(d) && !has([d, n]) && !agrees(d, n)) return true;
  }
  const text = said.toLowerCase().replace(/[’`´]/g, "'"), spot = new RegExp(`(?<!\\p{L})${t.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[^\\p{L}\\d]+")}(?!\\p{L})`, "gu"), places = [...text.matchAll(spot)].map((m) => [m.index, m.index + m[0].length] as const);
  // «Non ascolta ai suoi genitori»: la «a» de más se corrige, pero la palabra de la lección está bien (docs/loop/ronda-17-principiante.md, menor 1).
  const aboutNoun = t.some((w) => inNoun(w) || !!nounOf(w));
  const slips = [...ownPatterns(said, { verbs }).filter((r) => codes.includes("ERR_PERSONAL_A") || !/no se pone «a» delante de la persona/.test(r.why)).map((r) => ({ start: r.start, end: r.start + r.bad.trimEnd().length, good: r.good })), ...detectErrors(said).filter((e) => e.code !== "ERR_PERSONAL_A" || codes.includes(e.code)).map((e) => ({ start: e.start, end: e.end, good: e.suggestion }))];
  return slips.some((s) => {
    const bad = wordsOf(said.slice(s.start, s.end)), rest = wordsOf(said.slice(s.end))[0];
    if (!bad.length || has([...bad, ...(rest ? [rest] : [])])) return false;
    if (fold(said.slice(s.start, s.end).trim()) === fold(s.good.trim()) && !places.some(([a, b]) => s.start < b && a < s.end)) return false;   // un acento en otra palabra
    if (bad.every(inNoun) && !aboutNoun) return false;   // «c'è una amica»: el artículo no es lo de «c'è»
    // Lo toca, o solo hay en medio artículos y posesivos.
    return places.some(([a, b]) => (s.start < b && a < s.end) || wordsOf(s.end <= a ? text.slice(s.end, a) : text.slice(b, s.start)).every(inNoun));
  });
}

/**
 * El error que la lección enseña a evitar, en otra palabra de la frase: «non sapeva che lavoravi» en la del imperfecto, «apri la bocca e chiude gli
 * occhi» en la del imperativo, «il radio» en la de esas palabras. Contaba como acierto porque la palabra evaluada estaba bien (docs/loop/ronda-19.md).
 */
export function wideSlip(causes: readonly string[], codes: readonly string[] = [], words: ReadonlySet<string> = new Set(), lacks = false): string | undefined {
  const quoted = (c: string) => [...c.matchAll(/«([^»]*)»/g)].flatMap((m) => wordsOf(m[1]));
  return causes.find((c) => (codes.includes("ERR_IMPERFETTO_FORMA") && /^Conjugación/.test(c) && /«(?:\p{L}+(?:a|e|i)v(?:o|i|a|amo|ate|ano)|er(?:o|i|a|avamo|avate|ano))»/u.test(c))
    || (codes.includes("ERR_IMPERATIVO_FORMA") && /^(?:Conjugación|Las dos son|Forma del verbo: .* es el infinitivo)/.test(c))
    || (codes.includes("ERR_STARE_PER") && /«[^»]* per»|andarsene/.test(c) && /^(?:Forma del verbo|Preposición|Verbo)/.test(c))
    || (codes.includes("ERR_PP_VS_IMPERFETTO") && /^Tiempo/.test(c) && /imperfetto|passato/.test(c))   // «quando sono stati giovani» contaba como acierto (docs/loop/ronda-23-profesor.md, I1)
    || (codes.includes("ERR_PRESENT_MODAL") && /va el infinitivo/.test(c))
    || (lacks && codes.some((x) => x.startsWith("ERR_VOC_")) && /^Palabra del español/.test(c))   // «fare un paseo» en la lección de «passeggiata»
    || (codes.includes("ERR_VOC_NUMERI") && /^Ortografía: el número/.test(c))
    || (codes.includes("ERR_VOC_TEMPO") && /^Preposición: con los meses/.test(c))
    || (codes.includes("ERR_VOC_CLIMA") && /^Expresión: el viento/.test(c))
    || (codes.includes("ERR_VOC_DIREZIONI") && /^Lugar: tras/.test(c))
    || (codes.some((x) => x.startsWith("ERR_VOC_")) && /^(?:Concordancia: «|Artículo: delante)/.test(c) && quoted(c).some((w) => words.has(w) && !!nounOf(w))));
}

/** Las letras que enseña cada lección de ortografía. */
const LETTERS: [code: string, letters: RegExp][] = [
  ["ERR_GN_Z_SPELLING", /gn|z+/g], ["ERR_C_G_PALATAL", /[cg]h?(?=[eiè])/g], ["ERR_SC_PALATAL", /sch?(?=[eiè])/g], ["ERR_GLI_PALATAL", /gli/g],
  ["ERR_CONSONANTE_DOPPIA", /([bcdfglmnpqrstvz])\1/g], ["ERR_ACCENT_TRANSFER", /([bcdfglmnpqrstvz])\1|[àèéìòù]$/g],
];
/**
 * «Spacio» en la lección de la z, «fredo» en la de las dobles, «lecioni» en un dictado: la palabra pedida puede estar bien, pero lo mal escrito es lo que
 * se enseña, esté en la palabra que esté. Se aprobaba «Acentos y dobles» fallando dobles (docs/loop/ronda-18-profesor.md, I1 e I2). Devuelve [escrita, buena].
 */
export function spellingSlip(said: string, right: string, codes: readonly string[] = []): [string, string] | undefined {
  const rule = LETTERS.filter(([c]) => codes.includes(c)).map(([, r]) => r);
  if (!rule.length) return undefined;
  const mine = wordsOf(said), good = wordsOf(right), left = mine.filter((w) => !good.includes(w)), of = (w: string, r: RegExp) => [...w.matchAll(r)].map((m) => m[0]).join(" ");
  for (const g of good) {
    const m = mine.includes(g) ? undefined : left.find((w) => w.length > 2 && distance(fold(w), fold(g)) <= (g.length > 4 ? 2 : 1));
    if (m && rule.some((r) => of(m, r) !== of(g, r))) return [m, g];
  }
  return undefined;
}
