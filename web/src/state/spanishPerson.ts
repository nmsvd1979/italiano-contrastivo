import { conjugate, isInfinitive, isItalian } from "./lexicon";
import { formsOf, type VerbsDoc } from "./verbs";

/**
 * El verbo italiano con la persona a la española: «beves», «parlas», «sapes», «volen», «vene». Con el sujeto omitido, que es lo natural, la app decía «no
 * reconozco ningún error» y dejaba darlo por bueno (docs/loop/ronda-16-principiante.md, I1; barrido BARRIDO_CALCOS).
 */
export type Slip = { good: string; inf: string; person: number };
const WHO = ["io", "tu", "lui» o «lei", "noi", "voi", "loro"];
const ENDS: [RegExp, number, string[]][] = [
  [/^(\p{L}{2,})[aá]s$/u, 1, ["are", "ere", "ire"]], [/^(\p{L}{2,})[eé]s$/u, 1, ["ere", "ire", "are"]],
  [/^(\p{L}{2,})amos$/u, 3, ["are", "ere", "ire"]], [/^(\p{L}{2,})emos$/u, 3, ["ere", "ire", "are"]], [/^(\p{L}{2,})imos$/u, 3, ["ire", "ere", "are"]],
  [/^(\p{L}{2,})[aá]is$/u, 4, ["are", "ere", "ire"]], [/^(\p{L}{2,})[eé]is$/u, 4, ["ere", "ire", "are"]], [/^(\p{L}{2,})ís$/u, 4, ["ire"]],
  [/^(\p{L}{2,})an$/u, 5, ["are", "ere", "ire"]], [/^(\p{L}{2,})en$/u, 5, ["ere", "ire", "are"]],
];
/** Las terminaciones del presente en las dos lenguas, por persona: con ellas y las raíces de cada verbo salen «sapes», «volen», «potes», «sapono». */
const PERSON_ENDS = [["o"], ["i", "as", "es"], ["a", "e"], ["iamo", "amos", "emos", "imos", "emo", "amo", "imo"], ["ate", "ete", "ite", "áis", "ais", "éis", "eis", "ís"], ["ano", "ono", "eno", "an", "en"]];
const OWN_END = [/o$/, /i$/, /[aeò]$/, /i?amo$/, /[aei]te$/, /(?:[oa]no|nno)$/];
const cache = new WeakMap<VerbsDoc, Map<string, Slip>>();
function table(verbs: VerbsDoc): Map<string, Slip> {
  const hit = cache.get(verbs);
  if (hit) return hit;
  const m = new Map<string, Slip>();
  for (const v of verbs.verbs) {
    const forms = formsOf(v, "presente", verbs.verbs);
    if (!forms.length || /si$/.test(v.inf) || v.inf === "essere") continue;
    const roots = new Set([v.inf.slice(0, -3), ...forms.map((f, p) => f.toLowerCase().replace(OWN_END[p], ""))].filter((r) => r.length > 1));
    for (const root of roots) PERSON_ENDS.forEach((ends, person) => { for (const e of ends) { const bad = root + e; if (bad.length > 2 && !m.has(bad) && !forms.some((f) => f.toLowerCase() === bad) && !isItalian(bad)) m.set(bad, { good: forms[person].toLowerCase(), inf: v.inf, person }); } });
  }
  cache.set(verbs, m);
  return m;
}
/** Una palabra que no es italiana y es un verbo italiano mal terminado. */
export function spanishPerson(word: string, verbs?: VerbsDoc): Slip | undefined {
  const w = word.toLowerCase();
  if (isItalian(w) || /^(?:files|reagan)$/.test(w)) return undefined;
  const known = verbs && table(verbs).get(w);
  if (known) return known;
  for (const [re, person, groups] of ENDS) {
    const stem = re.exec(w)?.[1];
    for (const end of stem ? groups : []) for (const inf of [stem + end, stem!.replace(/h$/, "") + end]) {
      const good = isInfinitive(inf) && isItalian(inf) ? conjugate(inf, `p${person}`) : undefined;
      if (good && good !== w) return { good, inf, person };
    }
  }
  return undefined;
}
/** Los verbos cortos: lo que se escribe del español o por la regla, aunque exista y sea otra cosa («so» es «sé», «volo» es «vuelo»). Solo con la respuesta a la vista. */
const SHORT: Record<string, [string, number, string]> = {
  sono: ["essere", 0, "soi soy so son esso"], sei: ["essere", 1, "eres ses sees esses"], "è": ["essere", 2, "esse este"], siamo: ["essere", 3, "somo somos semo semos siemo essemos"], siete: ["essere", 4, "sois sete siéis esséis"],
  ho: ["avere", 0, "he avo habo"], hai: ["avere", 1, "has haes aves"], ha: ["avere", 2, "he ave hay"], abbiamo: ["avere", 3, "hemos avemo avemos aviamo habiamo habemos abbemos"], avete: ["avere", 4, "avéis aveis habéis habete"], hanno: ["avere", 5, "han aven avono avano haven"],
  vado: ["andare", 0, "voy vo ando"], vai: ["andare", 1, "vas andas"], va: ["andare", 2, "anda"], andate: ["andare", 4, "vate vais andáis vadete"], vanno: ["andare", 5, "van vano andan"],
  sto: ["stare", 0, "stoy estoy"], stai: ["stare", 1, "stas estas estás"], sta: ["stare", 2, "esta está"], stanno: ["stare", 5, "stan stano estan están"], do: ["dare", 0, "doy"], dai: ["dare", 1, "das"], danno: ["dare", 5, "dan dano"],
  so: ["sapere", 0, "se sé sapo"], sai: ["sapere", 1, "sabes sas sapes"], sa: ["sapere", 2, "sabe sape"], fai: ["fare", 1, "fas faces"], fa: ["fare", 2, "face"], faccio: ["fare", 0, "fo faco"], fanno: ["fare", 5, "fan fano facen"],
  voglio: ["volere", 0, "volo volio"], vuoi: ["volere", 1, "voles voi"], vuole: ["volere", 2, "vole"], vogliono: ["volere", 5, "volen"], viene: ["venire", 2, "vene"], dite: ["dire", 4, "dís dicéis"], dici: ["dire", 1, "dices"], vieni: ["venire", 1, "venes veni"], puoi: ["potere", 1, "potes poi"], "può": ["potere", 2, "po puo'"], devono: ["dovere", 5, "doven"],
};
/** La regla de la terminación, si el verbo la cumple: «prendamo» no solo no existe; con «noi» siempre es «-iamo». */
const ending = (inf: string, person: number, good: string): string => {
  if (person === 1 && /i$/.test(good)) return " Con «tu» termina en «-i».";
  if (person === 3 && /iamo$/.test(good)) return " Con «noi» termina siempre en «-iamo».";
  const end = inf.slice(-3), want = person === 4 ? `${end[0]}te` : person === 5 ? (end === "are" ? "ano" : "ono") : undefined;
  return want && /^[aei]re$/.test(end) && good.endsWith(want) ? ` Los verbos en «-${end}» terminan ahí en «-${want}».` : "";
};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** «Beves» por «bevi»: la causa, con la respuesta a la vista. */
export function verbSlip(w: string, r: string, verbs?: VerbsDoc): string | undefined {
  if (w === r) return undefined;
  const short = Object.hasOwn(SHORT, r) && SHORT[r][2].split(" ").includes(w) ? SHORT[r] : undefined;
  if (short) return isItalian(w) ? `Forma del verbo: «${w}» existe, pero no es de «${short[0]}». Con «${WHO[short[1]]}» es «${r}».` : `Forma del verbo: «${w}» no existe en italiano. «${cap(short[0])}» con «${WHO[short[1]]}» es «${r}».`;
  const hit = spanishPerson(w, verbs);
  if (!hit) return undefined;
  const same = hit.good === r || conjugate(r, "n") === hit.inf || !!verbs?.verbs.some((v) => v.inf === hit.inf && formsOf(v, "presente", verbs.verbs).includes(r));
  return same ? `Forma del verbo: «${w}» no existe en italiano. «${cap(hit.inf)}» con «${WHO[hit.good === r ? hit.person : personOf(r, hit, verbs)]}» es «${r}».${ending(hit.inf, hit.good === r ? hit.person : personOf(r, hit, verbs), r)}` : undefined;
}
const personOf = (r: string, hit: Slip, verbs?: VerbsDoc): number => {
  const v = verbs?.verbs.find((x) => x.inf === hit.inf), i = v ? formsOf(v, "presente", verbs!.verbs).indexOf(r) : [0, 1, 2, 3, 4, 5].findIndex((p) => conjugate(hit.inf, `p${p}`) === r);
  return i < 0 ? hit.person : i;
};
