/**
 * Lo que se sabe de un hueco mal contestado por lo que se escribió en él, sin mirar el resto palabra por palabra (barrido de la ronda 19,
 * docs/loop/ronda-19.md): el sujeto metido donde no cabe, y el auxiliar con su participio, que son un solo verbo.
 */
import { gapAccepts } from "./equivalents";
import { verbForms } from "./lexicon";

const PERSON = ["yo (io)", "tú (tu)", "él o ella (lui / lei)", "nosotros (noi)", "ustedes / vosotros (voi)", "ellos (loro)"];
const HAVE = ["ho", "hai", "ha", "abbiamo", "avete", "hanno"], BE = ["sono", "sei", "è", "siamo", "siete", "sono"];
const PAST = /^(ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete)\s+(\p{L}+[oaie])$/u;
const POSS: [RegExp, string][] = [[/^mi(?:o|a|e|ei)$/, "«mi»"], [/^tu(?:o|a|e|oi)$/, "«tu»"], [/^su(?:o|a|e|oi)$/, "«su»"], [/^nostr[oaie]$/, "«nuestro»"], [/^vostr[oaie]$/, "«de ustedes»"], [/^loro$/, "«su», de ellos"]];
const root = (w: string) => w.slice(0, 3);

const plain = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** ¿El español de la consigna trae esa glosa («el jabón», «la tina, la bañera»)? Por el comienzo de la palabra: «los jabones» también. */
const inEs = (gloss: string, es: string) => gloss.split(/[,;]\s*/).some((x) => { const w = plain(x.replace(/^(?:el|la|los|las|un|una) /, "")); return w.length > 2 && new RegExp(`(?<![a-zñ])${w.slice(0, Math.max(3, Math.min(5, w.length - 2))).replace(/[^a-zñ ]/g, ".")}`).test(plain(es)); });

export function gapNote(text: string, answers: readonly string[], value: string, es?: string, gloss?: (w: string) => string | undefined): string | undefined {
  const said = value.trim().toLowerCase().replace(/\s+/g, " "), good = answers.map((a) => a.trim().toLowerCase()), before = text.split("___")[0].trim();
  const own = /^(io|tu|lui|lei|noi|voi|loro) (.+)$/.exec(said);
  if (own && gapAccepts(text, answers, own[2], es)) return /(?:^|\s)non$/i.test(before) ? `Orden de las palabras: «${own[1]}» va delante de «non»: «${own[1]} non ${own[2]}».` : `Sobra «${own[1]}» en ese lugar: el verbo ya dice quién, o la frase ya lo nombra. Basta «${own[2]}».`;
  const whose = POSS.find(([re]) => re.test(said)), asked = POSS.find(([re]) => good.length > 0 && re.test(good[0]));
  if (whose && asked && whose !== asked && !good.some((a) => whose[0].test(a))) return `Posesivo: «${said}» es ${whose[1]}. Aquí es ${asked[1]}: «${good[0]}».`;
  // «Sapone» donde va «doccia»: la app sabe qué dice cada una, y la consigna solo trae la segunda. Decía «no sabe si lo tuyo también vale».
  const noun = (w: string) => { const g = /\s/.test(w) ? undefined : gloss?.(w)?.replace(/\s*\([^()]*\)/g, "").trim(); return g && /^(?:el|la|los|las) /.test(g) ? g : undefined; };
  const [own1, asked1] = [noun(said), noun(good[0] ?? "")];
  if (own1 && asked1 && es && own1 !== asked1 && inEs(asked1, es) && !inEs(own1, es)) return `Significado: «${said}» es «${own1}». Aquí va «${good[0]}», «${asked1}».`;
  const mine = PAST.exec(said), theirs = good.map((a) => PAST.exec(a)).filter((m) => !!m);
  if (!theirs.length || !PAST.test(good[0])) return undefined;
  const all = answers.map((a) => `«${a.trim().toLowerCase()}»`).slice(0, 2).join(" o ");
  if (mine && theirs.every((t) => root(t[2]) !== root(mine[2]))) return `Verbo: aquí va ${all}. «${said}» es de otro verbo, y el auxiliar cambia con él.`;
  if (!mine && !/\s/.test(said) && verbForms(said).length && !HAVE.includes(said) && !BE.includes(said) && theirs.every((t) => root(t[2]) !== root(said))) return `Verbo: aquí va ${all}. «${said}» es de otro verbo.`;
  // «Abbiamo dovuto» por «sono dovuto», que también se dice «ho dovuto»: falla la persona, no el auxiliar.
  const row = mine && [HAVE, BE].find((r) => r.includes(mine[1])), twin = row && theirs.find((t) => row.includes(t[1]) && t[2].slice(0, -1) === mine[2].slice(0, -1));
  if (row && twin && twin[1] !== mine![1]) return `Conjugación: «${mine![1]}» es la forma de ${PERSON[row.indexOf(mine![1])]}; aquí va la de ${PERSON[row.indexOf(twin[1])]}: ${all}.`;
  return undefined;
}
