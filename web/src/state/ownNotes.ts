import { detectErrors, KIN_ONE } from "../writing/detect";
import type { VerbsDoc } from "./verbs";
import { isDeterminer, mixedRegister } from "./diagnose";
import { wordsOf } from "./equivalents";
import { adjOf, inflect, isInfinitive, isItalian, nounOf, tagsOf, verbForms } from "./lexicon";
import { lessonCalques } from "./ownCalques";
import { ownPatterns } from "./ownPatterns";
import { ownRules } from "./ownRules";
import { fromSpanish, type Known, present } from "./spanish";
import { SPANISH_PLACES } from "./places";
import { isActionImperfetto, toImperfetto, verbGroups } from "./tenses";
import { verbIndex } from "./verbForms";

/**
 * Lo que la app sabe ver sola en un texto propio («Ahora tú»), sin IA: su detector y los errores que son el tema de una lección. Antes solo se
 * mostraba el modelo, y con «ho mangiado» la IA llegó a decir que no había errores (docs/loop/ronda-02-profesor.md, I2). Solo patrones seguros:
 * ninguna oración del paquete debe salir marcada (ownNotes.test.ts).
 */
const NOT_PARTICIPLE = /^(?:strada|spada|rugiada|grado|guado|contrada|guida|sfida|grida|corrida)$/i;
const NOT_GERUND = /^\s+(?:sempre\s+|ancora\s+|già\s+)?(?:quando|stupendo|tremendo|orrendo|comando|bando|reverendo)(?!\p{L})/iu;
const MADE_UP: Record<string, string> = {
  chieduto: "chiesto", chiedito: "chiesto", rispondito: "risposto", risponduto: "risposto", leggiuto: "letto", leggito: "letto", leguto: "letto", prenduto: "preso", prendito: "preso",
  scrivuto: "scritto", scrivito: "scritto", spenduto: "speso", spendito: "speso", mettuto: "messo", mettito: "messo", aprito: "aperto", romputo: "rotto", rompito: "rotto", diciuto: "detto", dicito: "detto", faciuto: "fatto", facito: "fatto",
  deciduto: "deciso", decidito: "deciso", chiuduto: "chiuso", chiudito: "chiuso", vincuto: "vinto", perditto: "perso", venito: "venuto", rimanuto: "rimasto", vivuto: "vissuto",
};
const B = "(?<![\\p{L}'’])", E = "(?![\\p{L}])";
const re = (s: string) => new RegExp(`${B}${s}${E}`, "giu");
const TO_A: Record<string, string> = { di: "a", del: "al", dello: "allo", della: "alla", dei: "ai", degli: "agli", delle: "alle" };

/** El participio italiano de un «-ado / -ido» español, solo si se sabe: «mangiado» → mangiato, «vendido» → venduto. Nunca se inventa («vendito»). */
function participleOf(stem: string, end: string, last: string, verbs?: VerbsDoc): string | undefined {
  const s = stem.toLowerCase(), inf = verbs?.verbs.find((v) => (end === "ad" ? [`${s}are`] : [`${s}ire`, `${s}ere`]).includes(v.inf));
  if (inf?.participio) return /o$/.test(inf.participio) ? inf.participio.slice(0, -1) + last : inf.participio;
  return end === "ad" && !verbs ? `${s}at${last}` : undefined;   // con la tabla a mano no se adivina: «cerrado» no da «cerrato»
}
/** «È facendo»: la acción en curso no se hace con «essere». */
const IN_COURSE: Record<string, string> = { sono: "sto", sei: "stai", è: "sta", siamo: "stiamo", siete: "state", ero: "stavo", eri: "stavi", era: "stava", eravamo: "stavamo", eravate: "stavate", erano: "stavano" };

/** Un error que se ve en la frase sola: el aviso y, si se sabe cómo queda, el tramo y su arreglo. */
type Slip = { note: string; start?: number; end?: number; good?: string; code?: string };

/** Lo que se sabe de la lección al revisar «Ahora tú»: sus temas, su tabla y en qué idioma está una palabra. */
export type OwnContext = { codes?: readonly string[]; rows?: readonly (readonly (string | null | undefined)[])[]; tongue?: (w: string) => "it" | "es" | undefined; /** Cómo se dice en italiano una palabra española, si la app la enseña. */ italian?: (w: string) => string | undefined; /** La palabra más parecida a una que no existe: primero las de la lección. */ near?: (w: string, lesson: readonly string[]) => string | undefined };
/** «bebo», «sueño», «celoso»: palabras españolas que el italiano no tiene. Si la tabla de la lección trae la italiana, se dice cuál. */
const spanishWords = (text: string, { rows = [], tongue, italian }: OwnContext, verbs?: VerbsDoc): Slip[] => !tongue ? [] : [...text.matchAll(/(?<!\p{L})(?:\p{Ll}{2,}|(?<=^|[.!?¿¡]\s*)\p{Lu}\p{Ll}+)(?!\p{L})/gu)].flatMap((m): Slip[] => {
  const w = m[0].toLowerCase(), it = fromSpanish(w, { tongue, italian }, { ...around(text, m), verbs }), start = m.index, end = m.index + m[0].length;
  if (!it && (w.length < 3 || isItalian(w) || tongue(w) !== "es")) return [];
  if (it) return [{ note: `«${m[0]}» es español. En italiano es «${it.good}».${it.why ? ` ${it.why}` : ""}`, start, end, good: it.good }];
  const row = rows.find((r) => new RegExp(`(?<!\\p{L})${w}(?!\\p{L})`, "iu").test(r[0] ?? ""));
  return [{ note: `«${m[0]}» es español.${row?.[1] ? ` En la tabla de esta lección: «${row[1]}».` : " Búscala en italiano."}`, start, end }];
});
/** La palabra de antes y la de después. */
const around = (text: string, m: RegExpMatchArray) => ({ before: /(\p{L}+)['’]?\s+$/u.exec(text.slice(0, m.index))?.[1], after: /^\s+(\p{L}+)/u.exec(text.slice(m.index! + m[0].length))?.[1] });
const lessonWords = (rows: OwnContext["rows"] = [], trap?: { right: string } | null) => [...new Set([...rows.flatMap((r) => r.slice(1)), trap?.right].flatMap((x) => (x ?? "").toLowerCase().match(/\p{L}{4,}/gu) ?? []).filter((w) => isItalian(w)))];
/**
 * «Impuesti»: ni el diccionario ni la app la conocen. No se afirma que esté mal, pero callarlo parecía un visto bueno (docs/loop/ronda-12-profesor.md,
 * I5). Si se parece a una palabra de la lección, se nombra: «filia» se quedaba en «puede estar bien» (docs/loop/ronda-14.md).
 */
/** «Cuanti anni hai»: con mayúscula inicial puede ser un nombre, así que solo se mira si se parece a una palabra de la lección (docs/loop/ronda-18-profesor.md, menor 2). */
const startsWith = (text: string, near: OwnContext["near"], lesson: readonly string[]) => [...text.matchAll(/(?<=^|[.!?]\s+)\p{Lu}\p{Ll}{3,}(?![\p{L}\d'’-])/gu)].filter((m) => { const like = near?.(m[0].toLowerCase(), lesson); return !!like && lesson.includes(like); });
const unknownWords = (text: string, { tongue, near, rows }: OwnContext, trap?: { wrong: string; right: string } | null): Slip[] => !tongue ? [] : [...text.matchAll(/(?<![\p{L}\d-])\p{Ll}{4,}(?![\p{L}\d'’-])/gu), ...startsWith(text, near, lessonWords(rows, trap))].filter((m) => !isItalian(m[0].toLowerCase()) && !tongue(m[0].toLowerCase())).slice(0, 2)
  .map((m) => { const like = near?.(m[0].toLowerCase(), lessonWords(rows, trap)); return { note: like && m[0].includes("ñ") ? `En italiano la «ñ» se escribe «gn»: «${like}».` : like ? `«${m[0]}» no existe en italiano, que la app sepa. ¿Querías decir «${like}»?` : `«${m[0]}» no está en el diccionario de la app. Puede estar bien: revisa cómo se escribe.`, start: m.index, end: m.index + m[0].length, ...(like ? { good: like } : {}) }; });
export const ownNotes = (text: string, verbs?: VerbsDoc, trap?: { wrong: string; right: string } | null, about: OwnContext = {}): string[] => {
  const touches = (s: Slip, o: Slip) => o.start !== undefined && s.start !== undefined && o.start < s.end! && s.start < o.end!;
  // Primero lo que explica la causa; las reglas generales, solo donde aquello no dijo nada.
  const sure = patternSlips(text, verbs, about.codes), own = findSlips(text, verbs).filter((s) => !sure.some((o) => touches(s, o))), free = freeSlips(text, verbs, about).filter((s) => ![...sure, ...own].some((o) => touches(s, o)));
  const found = [...sure, ...free, ...own];
  // Lo de la lección que fuera de ella podría ser otra cosa: «se parla greco» (docs/loop/ronda-23.md, barrido).
  found.push(...lessonCalques(text, about.codes).map((r): Slip => ({ note: `Escribiste «${pair(text, r.start + r.bad.length, r.bad, r.good)}». ${r.why}`, start: r.start, end: r.start + r.bad.length, good: r.good })).filter((s) => !found.some((o) => touches(s, o))));
  const all = [...found, ...spanishWords(text, about, verbs).filter((s) => !found.some((o) => touches(s, o)))];
  all.push(...unknownWords(text, about, trap).filter((s) => !all.some((o) => touches(s, o))));
  // «Aveva una piazza» puede ser «tenía una plaza»: en la lección de «había» se pregunta, no se afirma.
  if (about.codes?.some((c) => c.startsWith("ERR_CE_")) && !all.length && /(?:^|[.!?]\s+|(?<!\p{L})e\s+)(?:non\s+)?(?:ha|hanno|aveva|avevano)(?!\p{L})/iu.test(text)) all.push({ note: "Si querías decir «hay», «había» o «hubo», va con «ci» y «essere»: «c'è», «c'era», «c'è stato». «Ha» es «tiene» y «aveva», «tenía»." });
  // «Più libri di riviste» puede ser «más libros de revistas»: en la lección de comparar se pregunta, no se afirma (docs/loop/ronda-16-profesor.md, I4).
  if (about.codes?.includes("ERR_COMPARATIVE_DI")) for (const m of text.matchAll(/(?<!\p{L})(più|meno)\s+((?:\p{L}+\s+)?\p{L}+)\s+di\s+(\p{Ll}+)(?!\p{L})/giu)) {
    const x = m[2].toLowerCase().split(/\s+/).at(-1)!, y = m[3].toLowerCase(), two = isInfinitive(x) && isInfinitive(y) && !/^(?:cercare|smettere|finire|decidere|dire|chiedere|pensare|sperare|credere|dimenticare|evitare|sognare|permettere|rischiare|tentare|promettere|accettare)$/.test(x);
    if ((two || (nounOf(x)?.n === "p" && nounOf(y)?.n === "p")) && !all.some((s) => s.start !== undefined && s.start < m.index + m[0].length && m.index < s.end!)) all.push({ note: `Si comparas ${two ? "dos acciones" : "dos cantidades"}, va «che», no «di»: «${m[0].replace(/\s+di\s+(?=\p{L}+$)/u, " che ")}».`, start: m.index, end: m.index + m[0].length });
  }
  // Varias palabras españolas van en un solo aviso: si no, ocupan los tres y tapan el error de gramática.
  if (all.length <= 3) all.sort((a, b) => (a.start ?? 1e9) - (b.start ?? 1e9));   // si caben todos, en el orden de lo escrito: «la schermo» antes que «nuova»
  const spanish = all.filter((s) => s.good && / es español(?:\.$|:)/.test(s.note)), grouped = spanish.length > 1 ? `Hay palabras en español: ${spanish.map((s) => { const either = / según el caso, (.+)\.$/.exec(s.note)?.[1]; return `«${text.slice(s.start, s.end)}» es ${either ? `${either}, según el caso` : `«${s.good}»`}`; }).join("; ")}.` : undefined;
  const notes = grouped ? [...all.filter((s) => !spanish.includes(s)).map((s) => s.note).slice(0, 2), grouped] : all.map((s) => s.note), copied = trapFinder(trap)(wordsOf(text));
  // El mismo trozo no se explica dos veces.
  const once = (ns: string[]) => { const seen = new Set<string>(); return ns.filter((n) => { const bad = /^Escribiste «([^»]+)»/.exec(n)?.[1] ?? (/ es de tú\. /.test(n) ? /: «([^»]+)» es de tú/.exec(n)?.[1] : undefined) ?? n, had = seen.has(bad); seen.add(bad); return !had; }); };
  if (!copied || !trap) return once(notes).slice(0, 3);
  // El «No digas», copiado: manda la lección, salvo que lo encontrado ya lleve a la misma frase («il pesche» → «il pesce», no «le pesche»).
  let fixed = text;
  for (const s of all.filter((x) => x.good && x.start !== undefined).sort((a, b) => b.start! - a.start!)) fixed = fixed.slice(0, s.start) + s.good!.trim() + (/\s$/.test(text.slice(s.start, s.end)) ? " " : "") + fixed.slice(s.end);
  const key = (x: string) => ` ${wordsOf(x).join(" ")} `, right = key(trap.right).trim().split(" "), mine = key(fixed), solved = right.every((x) => mine.includes(` ${x} `));
  return once(solved && notes.length ? notes : [copied, ...all.filter((s) => s.good && wordsOf(text.slice(s.start, s.end)).every((x) => !key(trap.wrong).includes(` ${x} `))).map((s) => s.note)]).slice(0, 3);
};
const ARTICLE_ALONE = /^(?:il|lo|la|i|gli|le|un|uno|una)$/i;   // «la»: se dice «il» no dice cuál de las tres «la» del texto (docs/loop/ronda-15-profesor.md, menor 10)
/** Participios que dicen cómo está alguien: «era preoccupato». */
const FEELS = /^(?:preoccupat|arrabbiat|innamorat|emozionat|annoiat|spaventat|delus|sorpres|soddisfatt|dispiaciut|depress|agitat|sposat|sedut|malat|stressat|rilassat)[oa]$/;
/** «una»: se dice «un'» no se lee bien: si acaba en apóstrofo, se muestra con la palabra que sigue. */
const pair = (text: string, end: number, bad: string, good: string): string => { const next = /['’]\s*$/.test(good) || (ARTICLE_ALONE.test(good.trim()) && ARTICLE_ALONE.test(bad.trim())) || (/^(?:a|ad|in)$/i.test(good.trim()) && /^(?:a|ad|in)$/i.test(bad.trim()) && /^\s*\p{Lu}/u.test(text.slice(end))) /* «in Lima, a Perù» salían como «in»: se dice «a»» y «a»: se dice «in»» (docs/loop/ronda-17-profesor.md, menor 7) */ ? (/^\s*(\p{L}+)/u.exec(text.slice(end))?.[1] ?? "") : ""; return `${bad.trim()}${next && !/['’]\s*$/.test(bad) ? " " : ""}${next}»: se dice «${good.trim()}${next && !/['’]\s*$/.test(good) ? " " : ""}${next}`; };
/** Los patrones de cada lección, como avisos. */
const patternSlips = (text: string, verbs?: VerbsDoc, codes?: readonly string[]): Slip[] => ownPatterns(text, { verbs, codes }).map((r) => ({ note: `Escribiste «${pair(text, r.start + r.bad.length, r.bad, r.good)}». ${r.why}`, start: r.start, end: r.start + r.bad.length, good: r.good }));
/** El detector, sin lo que un patrón explica mejor: «in mia opinione» es «secondo me», no «nella mia opinione». */
export const reviewErrors = (text: string, verbs?: VerbsDoc) => { const sure = [...patternSlips(text, verbs), ...findSlips(text, verbs, false).filter((s) => s.start !== undefined && /^(?:accanto|di fronte|davanti|intorno|di fianco)\s/iu.test(text.slice(s.start)))];   // «davanti di il» es «davanti al», no «davanti del»
  return detectErrors(text).filter((e) => !sure.some((s) => s.start! < e.end && e.start < s.end!)); };
/** Lo que el detector no trae («me chiamo»), sin repetir lo que él ya marcó. Un mismo error en dos sitios sale dos veces. */
const moreSlips = (text: string, verbs?: VerbsDoc, about: OwnContext = {}): Slip[] => {
  const seen = reviewErrors(text, verbs), out: Slip[] = [];
  for (const s of [...patternSlips(text, verbs), ...freeSlips(text, verbs, about), ...findSlips(text, verbs, false), ...spanishWords(text, about, verbs)]) if (!seen.some((e) => s.start !== undefined && s.start < e.end && e.start < s.end!) && !out.some((o) => (s.start === undefined || o.start === undefined ? o.note === s.note : s.start < o.end! && o.start < s.end!))) out.push(s);
  return out;
};
/** Lo mismo para la revisión de un texto propio, con cada explicación una sola vez. */
export const extraSlips = (text: string, verbs?: VerbsDoc, /** Con las palabras de la app se reconocen también las españolas («amigos»). */ about: OwnContext = {}): { note: string; found?: string; good?: string }[] =>
  moreSlips(text, verbs, about).filter((s, i, all) => all.findIndex((o) => o.note === s.note) === i).map((s) => ({ note: s.note, found: s.start === undefined ? undefined : text.slice(s.start, s.end), good: s.good }));

/** Un error dentro de su trozo de frase: lo de antes, lo que falla y lo de después, y el trozo ya corregido si se sabe. */
export type Spot = { before: string; bad: string; after: string; fixed?: string };
/** Con una sola palabra no se sabía cuál de las seis «a» del texto sobraba (docs/loop/ronda-21-disenador.md, I1): se muestra con las de al lado. */
export function spotOf(text: string, start: number, end: number, good?: string): Spot {
  while (/\s/.test(text[end - 1] ?? "") && end > start) end--;   // «a » → «a»: el espacio no se resalta
  const before = /(?:[\p{L}\d'’-]+[ \t]+){0,2}[\p{L}\d'’-]*$/u.exec(text.slice(0, start))![0], after = /^[\p{L}\d'’-]*(?:[ \t]+[\p{L}\d'’-]+){0,2}/u.exec(text.slice(end))![0], bad = text.slice(start, end);
  const fixed = good === undefined ? undefined : `${before}${good.trim()}${/['’]$/.test(good.trim()) || !good.trim() ? after.trimStart() : after}`.replace(/\s+/g, " ").trim();
  return { before, bad, after, ...(fixed === undefined ? {} : { fixed }) };
}
/** Todo lo que la app ve en un texto propio, en el orden en que se escribió: cada explicación una vez, con todos los sitios donde pasa. */
export function reviewSpots(text: string, verbs?: VerbsDoc, about: OwnContext = {}): { why: string; spots: Spot[] }[] {
  const found = [
    ...reviewErrors(text, verbs).map((e) => ({ why: e.message, start: e.start as number | undefined, end: e.end as number | undefined, good: e.suggestion as string | undefined })),
    ...moreSlips(text, verbs, about).map((s) => ({ why: s.start === undefined ? s.note : s.note.replace(/^Escribiste «[^»]*»: se dice «[^»]*»\. /, ""), start: s.start, end: s.end, good: s.good })),
  ].sort((a, b) => (a.start ?? 1e9) - (b.start ?? 1e9));
  const out: { why: string; spots: Spot[] }[] = [];
  for (const f of found) {
    const group = out.find((g) => g.why === f.why) ?? (out.push({ why: f.why, spots: [] }), out.at(-1)!);
    if (f.start !== undefined) group.spots.push(spotOf(text, f.start, f.end!, f.good));
  }
  return out;
}
/** El «No digas» de la tarjeta, copiado en el texto propio: lo que cambia entre las dos frases, con una palabra a cada lado. */
export function trapFinder(trap?: { wrong: string; right: string } | null): (text: readonly string[]) => string | undefined {
  if (!trap) return () => undefined;
  const w = wordsOf(trap.wrong), r = wordsOf(trap.right);
  let i = 0, k = 0;
  while (i < w.length && w[i] === r[i]) i++;
  while (k < w.length - i && k < r.length - i && w[w.length - 1 - k] === r[r.length - 1 - k]) k++;
  // Una palabra que no existe («professora») basta sola. Si lo que cambia es italiano, hace falta el contexto: «dare una» está bien en «dare una mano» y
  // «molto annoiato», en quien se aburre (docs/loop/ronda-14.md).
  const changed = w.slice(i, w.length - k), side = changed.length && changed.some((x) => !/'/.test(x) && !isItalian(x)) ? 0 : i + k >= w.length ? 2 : 3;
  const cut = (x: string[]) => x.slice(Math.max(0, i - side), Math.min(x.length, x.length - k + side)), bad = cut(w), good = cut(r), key = (x: readonly string[]) => ` ${x.join(" ")} `;
  // Se muestra lo que cambia con una palabra a cada lado, y con sus mayúsculas.
  const near = Math.min(side, changed.length ? 1 : 2), short = (x: string[], whole: string) => { const ws = x.slice(Math.max(0, i - near), Math.min(x.length, x.length - k + near)); return new RegExp(ws.map((y) => y.replace(/'/g, "['’]")).join("[^\\p{L}\\d]*"), "iu").exec(whole)?.[0] ?? ws.join(" ").replace(/' /g, "'"); };
  const note = `Escribiste «${short(w, trap.wrong)}»: es justo lo que esta lección enseña a evitar. Se dice «${short(r, trap.right)}».`;
  return (text) => { const mine = key(text); return (bad.length > 1 || side === 0) && bad.length > 0 && mine.includes(key(bad)) && !mine.includes(key(good)) ? note : undefined; };
}
/** «Parlas», «leggemos»: la terminación española en un verbo italiano. */
function verbFrom(w: string, verbs?: VerbsDoc): string | undefined {
  const m = /^(\p{L}{2,})(as|es|amos|emos|imos)$/u.exec(w);
  if (!m) return undefined;
  for (const end of ["are", "ere", "ire"]) if (isInfinitive(m[1] + end) && isItalian(m[1] + end)) return present(m[1] + end, /mos$/.test(m[2]) ? 3 : 1, verbs);
  return undefined;
}
/** Errores que solo se afirman en un texto propio, sin una respuesta con la que comparar. */
function freeSlips(text: string, verbs?: VerbsDoc, { tongue, italian }: Known = {}): Slip[] {
  const out: Slip[] = [];
  // «Mentre ho dormito», «all'improvviso suonava»: los dos pasados al revés (docs/loop/ronda-13-principiante.md, I2).
  for (const m of text.matchAll(re("(mentre\\s+(?:(?:mi|ti|si|ci|vi|lo|la|li|le)\\s+|l['’])?)(ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete)\\s+(\\p{L}+[ts][oaie])"))) {
    const good = verbGroups([m[1].trim().split(/\s+/).pop()!, m[2], m[3]], verbs).some((g) => g.tense === "passato") ? toImperfetto(m[2], m[3], verbs) : undefined, bad = `${m[2]} ${m[3]}`;
    if (good) out.push({ note: `Escribiste «mentre … ${bad}»: después de «mentre», lo que estaba en curso va en imperfetto: «${good}».`, start: m.index + m[1].length, end: m.index + m[0].length, good });
  }
  for (const m of text.matchAll(re("(all['’]improvviso|improvvisamente)\\s+(?:(?:mi|ti|si|ci|vi|lo|la|li|le)\\s+)?(\\p{L}+[aei]v(?:o|i|a|amo|ate|ano))"))) if (isActionImperfetto(m[2], verbs)) out.push({ note: `«${m[1]} … ${m[2]}»: lo que pasa de repente se cuenta con el passato prossimo («all'improvviso è arrivato»). El imperfetto es para lo que ya estaba pasando.`, start: m.index + m[0].length - m[2].length, end: m.index + m[0].length });
  // «Vive a Londres», «in España»: el nombre español de un lugar. «Florencia» también es nombre de persona: solo tras «a» o «in».
  for (const m of text.matchAll(/(?<!\p{L})\p{Lu}\p{L}+(?!\p{L})/gu)) { const good = Object.hasOwn(SPANISH_PLACES, m[0].toLowerCase()) ? SPANISH_PLACES[m[0].toLowerCase()] : ""; if (good && (m[0] !== "Florencia" || /(?<!\p{L})(?:a|in)\s$/iu.test(text.slice(0, m.index)))) out.push({ note: `Escribiste «${m[0]}»: en italiano es «${good}».`, start: m.index, end: m.index + m[0].length, good }); }
  if (/[¿¡]/.test(text)) out.push({ note: "En italiano no existen «¿» ni «¡»: el signo va solo al final." });
  if (/(?<!\p{L})(?:manco|manchi|manchiamo)\s+(?:molto\s+|tanto\s+)?(?:(?:il|lo|la|i|gli|le|mi[oa]|miei|mie|tu[oa]|tuoi|tue)(?!\p{L})|l['’])/iu.test(text)) out.push({ note: "«Mancare» va al revés que «extrañar»: el sujeto es quien no está. «Extraño a mi familia» es «mi manca la mia famiglia»." });
  if (/^\s*vorremo(?!\p{L})/iu.test(text)) out.push({ note: "«Vorremo», con una eme, es «querremos». Para pedir algo entre varios («quisiéramos») va «vorremmo», con dos." });
  const say = (start: number, bad: string, good: string, why: string) => { if (!out.some((o) => o.start !== undefined && o.start < start + bad.length && start < o.end!)) out.push({ note: `Escribiste «${pair(text, start + bad.length, bad, good)}». ${why}`, start, end: start + bad.length, good }); };
  // Lo que el revisor de textos dejaba pasar (docs/loop/ronda-10-disenador.md, I2).
  const finite = (w: string) => verbForms(w).length > 0 || !!(verbs && verbIndex(verbs).get(w)?.length);
  for (const m of text.matchAll(/(?<![\p{L}'’]|(?<!\p{L})(?:per|a|di|con|da|in|su|tra|fra|secondo|come|e|ed|o|anche|solo|che|tranne|eccetto|senza|verso|quanto|contro|dopo|sotto|sopra|beat[oa]|pover[oa])\s)(me|te)\s+(\p{L}{2,})/giu)) if (finite(m[2].toLowerCase()) && !/^(?:lo|la|li|le|ne|stess[oa]|sola?|sole|insieme|prima|sei|è|ora)$/i.test(m[2])) say(m.index, m[0], `${m[1][0]}i ${m[2]}`, `El pronombre es «${m[1][0].toLowerCase()}i», no «${m[1].toLowerCase()}».`);
  for (const m of text.matchAll(/(?<=(?<!\p{L})come\s)(te)\s+(chiami|senti|trovi)(?!\p{L})/giu)) say(m.index, m[0], `ti ${m[2]}`, "El pronombre es «ti», no «te».");
  for (const m of text.matchAll(/(?<!\p{L})(\p{L}+)\s+(se\s+(chiama|chiamano|sveglia|svegliano|alza|alzano|lava|lavano|veste|vestono))(?!\p{L})/giu)) { const p = m[1].toLowerCase(); if (/^(?:lui|lei|loro)$/.test(p) || (nounOf(p) && !finite(p))) say(m.index + m[0].length - m[2].length, m[2], `si ${m[3]}`, "«Se» en italiano es la condición («si llueve»). El pronombre es «si»."); }
  for (const m of text.matchAll(/(?<=^|[.!?,]\s*|(?<!\p{L})(?:io|e|ma)\s)(sono)(?=\s+(?:\d+|\p{L}+(?:dici|nta|nti|ntuno|ntun|due|tré|quattro|cinque|sei|sette|otto|nove))\s+anni\s*(?:[.!?,]|$|e(?!\p{L})))/giu)) say(m.index, m[0], /^S/.test(m[0]) ? "Ho" : "ho", "La edad se dice con «avere»: «ho vent'anni».");
  for (const m of text.matchAll(/(?<!\p{L})(piace)(?=\s+(?:i|gli|le)\s+(\p{L}+))/giu)) if (nounOf(m[2].toLowerCase())?.n === "p") say(m.index, m[0], "piacciono", "Lo que gusta es plural, y el verbo concuerda con eso.");
  for (const m of text.matchAll(/(?<!\p{L})(piacciono)(?=\s+(?:(?:il|lo|la)\s+|l['’])(\p{L}+)\s*(?:[.!?]|$))/giu)) if (nounOf(m[2].toLowerCase())?.n === "s") say(m.index, m[0], "piace", "Lo que gusta es uno solo, y el verbo concuerda con eso.");
  for (const [w, good, why] of [["es", "è", "«Es» es español."], ["Es(?=\\s+\\p{Ll})", "È", "«Es» es español."], ["tú", "tu", "En italiano no lleva tilde."], ["Tú", "Tu", "En italiano no lleva tilde."], ["y", "e", "«Y» es español."], ["de", "di", "«De» es español."]] as const) for (const m of text.matchAll(new RegExp(`(?<![\\p{L}'’]${w === "de" ? "|(?:P|p)oco\\s|[\\p{L},]\\s\\p{Lu}\\p{L}+\\s" : ""})${w}(?![\\p{L}'’])`, "gu"))) say(m.index, m[0], good, why);
  // Los errores de u02, u34, u66, u94 y u122 que «Ahora tú» dejaba pasar (docs/loop/ronda-10-profesor.md, I2).
  for (const m of text.matchAll(re("(miei|tuoi|suoi)\\s+padri"))) say(m.index, m[0], `${m[1]} genitori`, "«Padri» son solo los papás, en masculino; el papá y la mamá son «i genitori».");
  for (const m of text.matchAll(/(?<=[\p{L}\d,]\s+)\p{Ll}{3,}[aoe]s(?![\p{L}'’])/gu)) {
    if (isItalian(m[0])) continue;
    const it = fromSpanish(m[0], { tongue, italian }, { ...around(text, m), verbs }), stem = m[0].slice(0, -1), n = nounOf(stem) ?? adjOf(stem), good = it?.good ?? (n?.n === "s" ? inflect(stem, tagsOf(stem).find((t) => /^[MFA]/.test(t))!.replace(/s$/, "p")) : undefined);
    const verb = !it && /^(?:tu|noi|e|non|mi|ti|ci)$/i.test(around(text, m).before ?? "") ? verbFrom(m[0], verbs) : undefined;
    if (verb) say(m.index, m[0], verb, "La «-s» es del español: en italiano, «tu» termina en «-i» y «noi», en «-iamo».");
    else if (it) out.push({ note: `«${m[0]}» es español. En italiano es «${it.good}».${it.why ? ` ${it.why}` : ""}`, start: m.index, end: m.index + m[0].length, good: it.good });
    else if (tongue?.(m[0]) !== "es") out.push({ note: `«${m[0]}» lleva la «-s» del plural español.${good ? ` Se dice «${good}»:` : ""} En italiano cambia la vocal final: gatto → gatti, casa → case.`, start: m.index, end: m.index + m[0].length, ...(good ? { good } : {}) });
  }
  for (const m of text.matchAll(/(?<!(?<!\p{L})(?:le|alle|dalle|delle|verso|ore|virgola|numero)\s+)(?<!\p{L})(due|tre|quattro|cinque|sette|otto|nove|dieci)\s+(?!zero|gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)(\p{Ll}{3,}[aoe])(?!\p{L})/giu)) if (nounOf(m[2])?.n === "s") out.push({ note: `«${m[1]} ${m[2]}»: con «${m[1].toLowerCase()}» la palabra va en plural (gatto → gatti, casa → case).`, start: m.index, end: m.index + m[0].length });
  for (const m of text.matchAll(re("nel\\s+((?:primo|secondo|terzo|quarto|quinto|sesto|settimo|ottavo|nono|decimo|ultimo)\\s+piano)"))) say(m.index, m[0], `al ${m[1]}`, "Para decir en qué piso va «a»: «al».");
  for (const m of text.matchAll(re("con\\s+(treno|aereo|autobus|macchina|metro|bici|bicicletta|moto|nave|tram)"))) say(m.index, m[0], `in ${m[1]}`, "El medio de transporte va con «in».");
  for (const m of text.matchAll(re("a\\s+pie"))) say(m.index, m[0], "a piedi", "«Pie» es español.");
  for (const m of text.matchAll(re("(la|una|il|un)\\s+(mio|mia|tuo|tua|suo|sua|nostro|nostra|vostro|vostra)(?:\\s+(\\p{L}+))?"))) {
    const f = /a$/i.test(m[1]); if (f === /a$/i.test(m[2])) continue;
    const g = nounOf((m[3] ?? "").toLowerCase())?.g, fem = g ? g === "f" : f, art = /^u/i.test(m[1]) ? (fem ? "una" : "un") : fem ? "la" : "il";
    say(m.index, `${m[1]} ${m[2]}`, `${/^\p{Lu}/u.test(m[1]) ? art[0].toUpperCase() + art.slice(1) : art} ${m[2].slice(0, -1)}${fem ? "a" : "o"}`, "El artículo y el posesivo llevan el género de la cosa, no el de la persona.");
  }
  // Errores del tema de una lección que «Ahora tú» dejaba pasar (docs/loop/ronda-11-profesor.md, G2 e I6).
  for (const m of text.matchAll(/(?<!\p{L})((?:mi|tu|su|nostr|vostr)[oa])\s+(\p{L}+)(?!\p{L})(?!\s+(?:volta|sinfonia|giorno|edizione|posto|mese|ora))/giu)) { const kin = KIN_ONE.get(m[2].toLowerCase()); if (kin) say(m.index, m[0], `${m[1]} ${kin}`, "Falta la consonante doble, que en italiano suena más larga y cambia la palabra."); }
  for (const m of text.matchAll(re("(ho|hai|ha|abbiamo|avete|hanno)\\s+(sete)(?=\\s+(\\p{L}+))"))) if (nounOf(m[3].toLowerCase())?.n === "p") say(m.index + m[0].length - m[2].length, m[2], "sette", "«Sete», con una te, es la sed; el número lleva dos.");
  for (const m of text.matchAll(/(?<=^|[.!?;,]\s*)(mai)\s+(?:(?:io|tu|lui|lei|noi|voi|loro)\s+)?(?:(?:mi|ti|si|ci|vi|lo|la|li|le|ne|non)\s+)*(\p{L}+)(?=[^.!?]*(.?))/giu)) if (m[3] !== "?" && finite(m[2].toLowerCase()) && adjOf(m[2].toLowerCase())?.kind !== "P") out.push({ note: `«${m[0].trim()}»: «nunca» va en dos partes, «non» delante del verbo y «mai» detrás: «non ${m[2].toLowerCase()} mai».`, start: m.index, end: m.index + m[0].length });
  for (const m of text.matchAll(/(?<!\p{L})(io|tu|lui|lei|noi|voi|loro)\s+mai\s+(\p{L}+)(?=[^.!?]*(.?))/giu)) if (m[3] !== "?" && finite(m[2].toLowerCase()) && !/(?<!\p{L})(?:non|né)(?!\p{L})/iu.test(text.slice(0, m.index))) out.push({ note: `«${m[0].trim()}»: «nunca» va en dos partes, «non» delante del verbo y «mai» detrás: «${m[1]} non ${m[2].toLowerCase()} mai».`, start: m.index, end: m.index + m[0].length });
  for (const m of text.matchAll(re("(conosco|conosci|conosce|conosciamo|conoscete|conoscono)\\s+(\\p{L}+)"))) if (isInfinitive(m[2].toLowerCase()) && !nounOf(m[2].toLowerCase())) say(m.index, m[1], ({ conosco: "so", conosci: "sai", conosce: "sa", conosciamo: "sappiamo", conoscete: "sapete", conoscono: "sanno" } as Record<string, string>)[m[1].toLowerCase()], "Saber hacer algo es «sapere»; «conoscere» es para personas y lugares.");
  for (const m of text.matchAll(/(?<!\p{L})([Tt]elefon(?:o|i|a|iamo|ate|ano))\s+(?=(?:mi[oa]|tu[oa]|su[oa])\s+(\p{L}+)|\p{Lu}\p{Ll}+)/gu)) if (!m[2] || nounOf(m[2].toLowerCase())) say(m.index, m[1], `${m[1]} a`, "«Telefonare» sí lleva «a» delante de la persona; «chiamare», no.");
  // «La mia amica Anna è timido»: el adjetivo con «essere» sigue al sujeto. Solo con el sujeto a la vista, al comienzo de la frase.
  for (const m of text.matchAll(/(?:^|[.!?]\s+)(?:(?:[Ii]l|[Ll]a|[Ll]o|[Uu]n|[Uu]na|[Ll]['’])\s*)?(?:(?:[Mm]i|[Tt]u|[Ss]u|[Nn]ostr|[Vv]ostr)[oa]\s+)?(\p{Ll}+)\s+(?:\p{Lu}\p{Ll}+\s+)?(?:non\s+)?(?:è|era|sembra|sembrava|sarà)\s+(?:(?:molto|così|troppo|sempre|davvero|più|meno|un po['’])\s+)*(\p{Ll}+[oa])(?=\s*(?:[.,!?]|$|e(?!\p{L})|di(?!\p{L})|ma(?!\p{L})))/gu)) {
    const n = nounOf(m[1].toLowerCase()), adj = adjOf(m[2]), end = m[2].slice(-1), want = n?.g === "f" ? "a" : "o", good = m[2].slice(0, -1) + want;
    if (n?.n === "s" && adj?.g && (adj.kind === "A" || FEELS.test(m[2])) && adj.g !== n.g && end !== want && adjOf(good)?.g === n.g && !/^(?:medic|tecnic|politic|music|critic|sindac|ministr|soldat|avvocat|architett|chirurg|psicolog|mit|capolavor|tutt|nient)o$/.test(m[2])) { const at = m.index + m[0].length - m[2].length; say(at, m[2], good, `Va con «${m[1]}», que es ${n.g === "f" ? "femenino" : "masculino"}.`); }
  }
  // «Quando ero piccola mia madre era preoccupato»: a mitad de frase solo con alguien de la familia, que no puede ser complemento de lo de antes.
  for (const m of text.matchAll(/(?<![\p{L}'’])(?:(\p{L}+)\s+)?((?:[mts]ia|tua|sua)\s+(?:madre|mamma|sorella|moglie|figlia|nonna|zia|amica|cugina)|(?:[mt]io|tuo|suo)\s+(?:padre|papà|fratello|marito|figlio|nonno|zio|amico|cugino))\s+(?:non\s+)?(?:è|era|sembra|sembrava|sarà)\s+(?:(?:molto|così|troppo|sempre|davvero|più|meno|un po['’])\s+)*(\p{Ll}+[oa])(?=\s*(?:[.,!?]|$|(?:e|di|ma|per|perché|con|quando|che)(?!\p{L})))/giu)) {
    if (m[1] && !/^(?:quando|perché|ma|che|poi|oggi|ieri|mentre|se|siccome|allora)$/i.test(m[1]) && adjOf(m[1].toLowerCase())?.kind !== "A") continue;
    const kin = m[2].split(/\s+/)[1], she = /a$/.test(m[2].split(/\s+/)[0]), adj = adjOf(m[3]), good = m[3].slice(0, -1) + (she ? "a" : "o"), at = m.index + m[0].length - m[3].length;
    if (adj?.g && (adj.kind === "A" || FEELS.test(m[3])) && adj.g !== (she ? "f" : "m") && adjOf(good) && !nounOf(m[3])) say(at, m[3], good, `Va con «${kin}», que es ${she ? "femenino" : "masculino"}.`);
  }
  // «Marco, apre la porta!»: a un amigo, los verbos en -ere e -ire terminan en «-i».
  for (const m of text.matchAll(/(?:^|[.!?]\s+)\p{Lu}\p{Ll}+,\s+(?:per favore,\s+)?(\p{L}+e)(?!\p{L})[^.!?]*!/gu)) {
    const w = m[1].toLowerCase(), hit = [...((verbs && verbIndex(verbs).get(w)) ?? []).map((h) => ({ inf: h.inf, ok: h.tense === "presente" && h.person === 2 })), ...verbForms(w).map((h) => ({ inf: h.inf, ok: h.tense === "p" && h.person === 2 }))].find((h) => h.ok && !h.inf.endsWith("are"));
    if (hit && !/^[\s.!?]*(?:signor|professor|dottor|direttor|avvocat|(?:sì|no|ah|oh|beh|ma|allora|certo|ecco|dai|bene|però),)/iu.test(m[0])) out.push({ note: `Escribiste «${w}»: así es «él o ella». Para pedirle algo a un amigo, los verbos en -ere e -ire terminan en «-i»: «${w.slice(0, -1)}i».` });
  }
  // Lo general, al final: lo de arriba explica mejor los casos que conoce.
  for (const r of ownRules(text, verbs, tongue)) say(r.start, r.bad, r.good, r.why);
  return out;
}
function findSlips(text: string, verbs?: VerbsDoc, detector = true): Slip[] {
  const out: Slip[] = [];
  const say = (start: number, bad: string, good: string, why: string, code?: string) => out.push({ note: `Escribiste «${pair(text, start + bad.length, bad, good)}». ${why}`, start, end: start + bad.length, good, code });
  const register = mixedRegister(text);
  if (register) out.push({ note: register });
  if (/\bbuona\s?notte\b[^\n]{0,40}\bcome (?:stai|sta|va|state)\b/i.test(text)) out.push({ note: "«Buonanotte» es para despedirse antes de dormir. Para saludar de noche y preguntar cómo está, se dice «buonasera»." });
  for (const m of text.matchAll(re("(ho|hai|ha|abbiamo|avete|hanno)\\s+(?:(?:già|non|sempre|anche)\\s+)?(\\p{L}{2,}?)(ad|id|ud)([oaie])"))) {
    const word = m[2] + m[3] + m[4];
    if (NOT_PARTICIPLE.test(word)) continue;
    const good = participleOf(m[2], m[3].toLowerCase(), m[4], verbs);
    if (good) say(m.index + m[0].length - word.length, word, good, m[3].toLowerCase() === "ad" ? "En italiano el participio lleva «t», no «d»." : /[iu]t[oaie]$/.test(good) ? "Los verbos en -ire terminan en «-ito» y muchos en -ere, en «-uto»." : "Este participio tiene una forma propia.");
    else out.push({ note: `Escribiste «${word}»: en italiano el participio no termina en «-${m[3]}${m[4]}». Es «-ato» (verbos en -are), «-ito» (en -ire), «-uto» (muchos en -ere) o una forma propia: búscala en «Verbos».` });
  }
  for (const m of text.matchAll(re("(?<!(?<!\\p{L})(?:o|se|di|che)\\s)no\\s+(ho|hai|ha|abbiamo|avete|hanno|sono|è|mi|ti|si|ci|vi|lo|la|vado|voglio|posso|so|mangio|parlo|capisco)"))) say(m.index, m[0], `non ${m[1]}`, "Delante del verbo va «non»; «no» solo se usa suelto, para responder.");
  // «Faccio cena», «mangio pranzo»: hay verbo propio. «Faccio la cena» es prepararla y vale (docs/loop/ronda-12-profesor.md, menor 9).
  for (const m of text.matchAll(re("(fare|faccio|fai|fa|facciamo|fate|fanno|mangiare|mangio|mangi|mangia|mangiamo|mangiate|mangiano)\\s+(cena|pranzo)"))) {
    const who = { io: "o", ai: "i", fa: "a", ia: "a", mo: "iamo", te: "ate", no: "ano", re: "are", gi: "i" }[m[1].toLowerCase().slice(-2)]!, stem = m[2].toLowerCase().slice(0, -1);
    say(m.index, m[0], stem + who, `«${stem === "cen" ? "Cenar" : "Almorzar"}» tiene verbo propio, «${stem}are». Con «fare» solo va el desayuno: «faccio colazione».`, "ERR_COLLOCATION_CALQUE");
  }
  for (const m of text.matchAll(re("(mi|me|ti|te)\\s+(vado|vai)"))) say(m.index, m[0], m[2], "«Andare» no lleva ese pronombre: «me voy» es «vado», «vado via» o «me ne vado».");
  for (const m of text.matchAll(re("(?!(?:stadio?|tornado)(?![\\p{L}]))(and|st|arriv|torn|entr|divent)ad([oaie])"))) say(m.index, m[0], `${m[1]}at${m[2]}`, "En italiano el participio lleva «t», no «d».");
  for (const m of text.matchAll(/\p{L}+/gu)) { const good = MADE_UP[m[0].toLowerCase()]; if (good) say(m.index, m[0], good, "Este participio tiene una forma propia."); }
  // «Lo piace il calcio», «la telefono»: a esos verbos se les dice a quién con «gli» o «le» (docs/loop/ronda-08-principiante.md, I2).
  for (const m of text.matchAll(re("(?<!(?:me|te|se|ce|ve)\\s|(?<!\\p{L})(?:ho|hai|ha|abbiamo|avete|hanno)\\s\\p{L}{3,20}\\s)(lo|la|li)\\s+(piace|piacciono|piaceva|piacevano|piacerebbe|piacerebbero|dispiace|telefono(?!\\s+(?:è|era|del\\p{L}*|nuov|rott))|telefoni|telefona|telefoniamo|telefonate|telefonano)")))
    say(m.index, m[0], `${m[1].toLowerCase() === "la" ? "le" : "gli"} ${m[2]}`, `Con «${/^telefon/i.test(m[2]) ? "telefonare" : "piacere"}» la persona va con «gli» (a él, a ellos) o «le» (a ella).`);
  // «Me sveglio», «te piace»: el pronombre español. «Per me», «secondo te», «me lo» son italiano correcto.
  for (const m of text.matchAll(new RegExp(`(?<!${B}(?:per|a|di|con|da|in|su|tra|fra|secondo|come|e|o|anche|solo|che|senza|verso)\\s)${B}(me|te)\\s+(chiamo|sveglio|alzo|lavo|vesto|addormento|sento|riposo|diverto|annoio|arrabbio|preparo|pettino|rado|trucco|siedo|fermo|chiami|svegli|alzi|lavi|vesti|addormenti|senti|riposi|diverti|annoi|prepari|piace|piacciono|manca|mancano)${E}`, "giu")))
    say(m.index, m[0], `${m[1][0]}i ${m[2]}`, `El pronombre es «${m[1][0].toLowerCase()}i», no «${m[1].toLowerCase()}».`);
  // «di fronte di la scuola»: un solo aviso, con la forma final («alla»). Antes salían dos que se contradecían (docs/loop/ronda-03-profesor.md, I5).
  const seen: [number, number][] = [];
  for (const m of text.matchAll(re("(accanto|di fronte|davanti|intorno|di fianco)\\s+(?:di|a)\\s+(il|lo|la|i|gli|le)"))) {
    seen.push([m.index, m.index + m[0].length]);
    const art = m[2].toLowerCase();
    say(m.index, m[0], `${m[1]} ${art === "il" ? "al" : art === "i" ? "ai" : art === "gli" ? "agli" : `al${art}`}`, `Tras «${m[1].toLowerCase()}» va «a», que se junta con el artículo.`);
  }
  for (const m of text.matchAll(re("(accanto|di fronte|davanti|intorno|di fianco)\\s+(di(?!\\s+(?:il|lo|la|i|gli|le)(?![\\p{L}]))|del|dello|della|dei|degli|delle)"))) say(m.index, m[0], `${m[1]} ${TO_A[m[2].toLowerCase()]}`, `Tras «${m[1].toLowerCase()}» va «a», no «di».`);
  // Los errores de las lecciones u57, u65, u86, u92 y u110, que «Ahora tú» dejaba pasar (docs/loop/ronda-09-profesor.md, I4).
  for (const m of text.matchAll(re("(lontan[oaie])\\s+(di|del|dello|della|dei|degli|delle)"))) { const p = m[2].toLowerCase(); say(m.index, m[0], `${m[1]} ${p === "di" ? "da" : p.replace(/^de/, "da")}`, "«Lejos de» es «lontano da»."); }
  for (const m of text.matchAll(re("quisi(?:era|[eé]ramos)"))) say(m.index, m[0], /mos$/i.test(m[0]) ? "vorremmo" : "vorrei", "«Quisiera» es español.");
  for (const m of text.matchAll(/(?<!\p{L})(vas[oi])(?=\s+(?:d['’]\s?acqua|di\s+(?:acqua|vino|latte|birra|succo|aranciata))(?!\p{L}))/giu)) say(m.index, m[0], /i$/i.test(m[0]) ? "bicchieri" : "bicchiere", "«Vaso» en italiano es el florero o la maceta.");
  for (const m of text.matchAll(/(?<!\p{L})(\p{L}*[aei]r)(e?)(mi|me|ti|te|lo|la|li|le|ci|vi|ne|gli)(?!\p{L})/giu)) {
    const [w, stem, e, c] = m, end = /^[mt]e$/i.test(c) ? `${c[0]}i` : c;
    if ((!e && end === c) || isItalian(w) || !isInfinitive(`${stem}e`.toLowerCase())) continue;
    say(m.index, w, stem + end, e ? "Al pegar el pronombre, el infinitivo pierde la «-e» final." : `Pegado al verbo, el pronombre es «${end}».`);
  }
  for (const m of text.matchAll(re("(mi|ti|gli|le|ci|vi)\\s+(manca)(?=\\s+(?:i|gli)\\s)"))) say(m.index, m[0], `${m[1]} mancano`, "Son varios los que faltan, y el verbo concuerda con ellos.");
  // «Vicino di casa» es el vecino; ante un pronombre, siempre es el lugar.
  for (const m of text.matchAll(re("vicino\\s+di\\s+(me|te|lui|lei|noi|voi|loro)"))) say(m.index, m[0], `vicino a ${m[1]}`, "Para decir «cerca de» o «al lado de», tras «vicino» va «a».");
  if (detector) for (const e of detectErrors(text)) if (!seen.some(([a, b]) => e.start < b && a < e.end)) if (e.suggestion) say(e.start, e.found, e.suggestion, e.message, e.code); else if (!out.some((o) => o.start !== undefined && o.start < e.end && e.start < o.end!)) out.push({ note: `Sobra «${e.found.trim()}». ${e.message}`, start: e.start, end: e.end });
  for (const m of text.matchAll(re(`(${Object.keys(IN_COURSE).join("|")})(?=\\s+(?:sempre\\s+|ancora\\s+|già\\s+)?\\p{L}+(?:ando|endo)${E})`))) if (!NOT_GERUND.test(text.slice(m.index + m[0].length))) say(m.index, m[0], /^sono$/i.test(m[1]) && /(?<!\p{L})(?:loro|(?:i|gli|le)\s+(?:(?:miei|tuoi|suoi|mie|tue|sue|nostr[ie]|vostr[ie])\s+)?\p{L}+)\s+(?:non\s+)?$/iu.test(text.slice(0, m.index)) ? "stanno" : IN_COURSE[m[1].toLowerCase()], "Para lo que está pasando ahora se usa «stare» + gerundio, no «essere»: sto parlando.");
  return out;
}

/** Avisos que solo valen si la respuesta lleva esa forma: «in la scuola» no se arregla con «nella» si la frase es «a scuola». */
const NEEDS_ANSWER = new Set(["ERR_PREP_ARTICLE_CONTRACTION", "ERR_POSSESSIVE_ARTICLE", "ERR_PREP_PLACE", "ERR_INDEFINITI"]);
/** Estos arreglan el artículo de una palabra: valen también si la respuesta la trae sin artículo («euro» → «l'euro»). */
const ABOUT_NOUN = new Set(["ERR_ARTICLE_ALLOMORPH", "ERR_INDEFINITE_ARTICLE", "ERR_GENERE_ES"]);

/**
 * Lo mismo para una respuesta de un ejercicio: solo los errores de forma que no contradicen a ninguna respuesta aceptada. Cada uno trae la frase
 * ya arreglada en ese punto, para seguir comparando lo demás.
 */
export function slipsIn(said: string, accepted: readonly string[], verbs?: VerbsDoc, /** También con las reglas generales del texto propio. */ general = false): { note: string; bad: string[]; start: number; end: number; good: string; /** Se ve mejor aquí que comparando: va antes. */ first: boolean }[] {
  const all = accepted.map((a) => wordsOf(a.replace(/(?<!\p{L})a (me|te) /giu, (_m, w: string) => `a_${w} `))), has = (seq: string[]) => all.some((a) => ` ${a.join(" ")} `.includes(` ${seq.join(" ")} `));
  // «Loro sono parlando»: «sono» es «sto» o «stanno»; la respuesta dice cuál (docs/loop/ronda-12-profesor.md, I3).
  const theirs = all.some((x) => x.includes("stanno")) && !all.some((x) => x.includes("sto"));
  // Y los de las reglas generales («non capo», «dame il numero», «no sentiamo»), solo si el arreglo es lo que dice una respuesta (menores 6 y 7).
  const patterns = general ? ownPatterns(said, { verbs }) : [];
  // «In mia opinione» es «secondo me»: el patrón lo explica mejor que «falta el artículo».
  const found = findSlips(said, verbs).filter((s) => s.code !== "ERR_POSSESSIVE_ARTICLE" || !patterns.some((p) => s.start !== undefined && s.start < p.start + p.bad.length && p.start < s.end!)), more = !general ? [] : [...patterns, ...ownRules(said, verbs).filter((r) => !patterns.some((p) => p.start < r.start + r.bad.length && r.start < p.start + p.bad.length))].filter((r) => { const rest = said.slice(r.start + r.bad.length).match(/^\s*[\p{L}'’]+(?:['’]\p{L}+)?/u)?.[0] ?? "", before = said.slice(0, r.start).match(/[\p{L}'’]+\s+$/u)?.[0] ?? ""; return !found.some((s) => s.start !== undefined && s.start < r.start + r.bad.length && r.start < s.end!) && (has(wordsOf(r.good + rest)) || (/^c['’]e?r?[èa]/iu.test(r.good) && has(wordsOf(r.good))) || (!rest && has(wordsOf(before + r.good)))); })
    .map((r): Slip => ({ note: `Escribiste «${pair(said, r.start + r.bad.length, r.bad, r.good)}». ${r.why}`, start: r.start, end: r.start + r.bad.length, good: r.good }));
  // «Non lo piace»: decía «gli piace» y enseguida «aquí va «le», no «gli»» (docs/loop/ronda-21-profesor.md, I3). Con la respuesta a la vista, se dice la que lleva.
  const whom = (s: Slip): Slip => { const g = /^(gli|le)( (?:piac|dispiac|telefon).*)$/iu.exec(s.good ?? ""), other = g && `${/^gli$/i.test(g[1]) ? "le" : "gli"}${g[2]}`; return !other || has(wordsOf(s.good!)) || !has(wordsOf(other)) ? s : { ...s, good: other, note: s.note.replace(`«${s.good}»`, `«${other}»`) }; };
  return [...found, ...more].map(whom).map((s) => (theirs && s.good === "sto" ? { ...s, good: "stanno", note: s.note.replace("«sto»", "«stanno»").replace("sto parlando", "stanno parlando") } : s)).flatMap(({ note, start, end, good, code }) => {
    if (start === undefined || end === undefined || good === undefined || code === "ERR_CE_AGREEMENT") return [];   // «c'erano un castello»: con la respuesta a la vista, typicalErrors dice además si es uno o varios
    const rest = said.slice(end).match(/^\s*[\p{L}'’]+(?:['’]\p{L}+)?/u)?.[0] ?? "", noun = wordsOf(rest)[0];
    if (!more.some((m) => m.note === note) && has(wordsOf(said.slice(start, end) + (code || wordsOf(said.slice(start, end)).length === 1 ? rest : "")))) return [];
    const fits = has(wordsOf(good + rest));
    if (!fits && code && NEEDS_ANSWER.has(code)) return [];
    if (!fits && code && ABOUT_NOUN.has(code) && !(noun && all.some((a) => a.includes(noun)) && all.every((a) => !a.includes(noun) || !isDeterminer(a[a.indexOf(noun) - 1] ?? "")))) return [];
    return [{ note, bad: wordsOf(said.slice(start, end)), start, end, good, first: code === "ERR_PREP_ARTICLE_CONTRACTION" || code === "ERR_RELATIVO_CHE" || code === "ERR_COLLOCATION_CALQUE" }];
  });
}
