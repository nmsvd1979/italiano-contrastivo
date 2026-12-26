import type { Unit } from "../content/load";
import { synonymsOf } from "./synonyms";
import { sameSense, shortGloss } from "./wordLesson";

/** Cada palabra de una lección de vocabulario con su significado: las de su tabla («olla, sartén» ↔ «la pentola, la padella») y las de su lista. */
export function lessonWords(unit: { codes: string[]; card?: { head?: readonly string[]; rows: readonly (readonly (string | null | undefined)[])[] }; words?: Unit["words"] }): Map<string, string[]> {
  const out = new Map<string, string[]>(), add = (it: string, es: string) => {
    const k = it.trim().toLowerCase().replace(/^(?:il|lo|la|i|gli|le|un|uno|una)\s+|^(?:l|un)'/, ""), g = es.trim();
    if (!/^\p{L}{3,}$/u.test(k) || !g) return;
    const had = out.get(k) ?? [];
    if (!had.some((x) => x === g || sameSense(x, g))) out.set(k, [...had, g]);
  };
  if (!unit.codes[0]?.startsWith("ERR_VOC_")) return out;
  for (const w of unit.words ?? []) if (w.gloss) add(w.form, shortGloss(w.gloss));
  // En la de los saludos, la primera columna dice cuándo («De día») y el significado va en la tercera (docs/loop/ronda-21-disenador.md, menor 2).
  const head = unit.card?.head, at = Math.max(0, head?.indexOf("Significa") ?? 0);
  const glossed = !head || at > 0 || /^(?:Español|Color|Para decir)$/.test(head[0]);   // «Para lavarte» o «Termina en -o» no son la traducción de nada
  if (glossed) for (const r of unit.card?.rows ?? []) {
    const es = (r[at] ?? "").split(/,\s*/), it = (r[1] ?? "").split(/,\s*/);
    if (es.length === it.length) it.forEach((x, i) => add(x, es[i]));
  }
  return out;
}

/**
 * «Pranzo» por «ceno», «la pentola» por «la padella»: las dos son de la lección y significan otra cosa. La app decía que no sabía si valía y ofrecía
 * el comodín (docs/loop/ronda-12-profesor.md, I4). Solo si ninguna respuesta aceptada trae la palabra escrita.
 */
export function mixUp(said: string, ref: string, accepted: readonly string[], words: ReadonlyMap<string, string[]>): string | undefined {
  if (!words.size) return undefined;
  const ws = (t: string) => t.toLowerCase().normalize("NFC").match(/\p{L}+/gu) ?? ([] as string[]), mine = ws(said), good = ws(ref), any = new Set(accepted.flatMap(ws));
  // «Mi ha invitato» es el verbo, no «el invitado» (docs/loop/ronda-19.md).
  const verb = (w: string) => /^(?:ho|hai|ha|abbiamo|avete|hanno)$/.test(mine[mine.indexOf(w) - 1] ?? "") && /[aiu]t[oaie]$/.test(w);
  const swapped = mine.filter((w) => words.has(w) && !any.has(w) && !verb(w)), missing = good.filter((w) => words.has(w) && !mine.includes(w));
  if (swapped.length !== 1 || missing.length !== 1) return undefined;
  // «Il caffè non è buono» por «está malo»: con «non» dice lo contrario de «buono» (docs/loop/ronda-17-profesor.md, menor 1).
  if (mine.slice(0, mine.indexOf(swapped[0])).includes("non") && !good.includes("non")) return undefined;
  const [w, r] = [swapped[0], missing[0]], gw = words.get(w)!, gr = words.get(r)!, stem = (x: string) => x.replace(/h?[aeioàèìòù]$/, "");
  if (stem(w) === stem(r) || gw.some((x) => gr.some((y) => sameSense(x, y))) || [...synonymsOf(r)].some((x) => ws(x).includes(w)) || [...synonymsOf(w)].some((x) => ws(x).includes(r))) return undefined;
  const plain = (g: string[]) => g.map((x) => x.replace(/\s*\(yo\)$/, "")), say = (g: string[]) => plain(g).map((x) => `«${x}»`).join(" o ");
  return `Significado: «${w}» es ${say(gw)}. Aquí va «${r}»${plain(gr).includes(r) ? "" : `, que es ${say(gr)}`}.`;
}
