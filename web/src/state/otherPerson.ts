import { verbForms } from "./lexicon";
import { verbIndex } from "./verbForms";
import type { VerbsDoc } from "./verbs";
import { wordsOf } from "./equivalents";

/** «Io veniamo» por «io vengo»: el mismo verbo con otra persona (docs/loop/ronda-15-profesor.md, menor 2). */
export const otherPerson = (right: string, wrong: string, verbs?: VerbsDoc): boolean => {
  const of = (w: string) => [...verbForms(w.toLowerCase()), ...((verbs && verbIndex(verbs).get(w.toLowerCase())) ?? [])];
  return of(wrong).some((a) => of(right).some((b) => a.inf === b.inf && a.person !== b.person));
};

/** La respuesta no lleva «ti», sino «mi» (o al revés): además de copiar la forma española, se habló de otra persona. */
export const otherClitic = (own: string, all: readonly string[]): string | undefined => { const to = own === "ti" ? "mi" : "ti"; return !all.some((t) => wordsOf(t).includes(own)) && wordsOf(all[0]).includes(to) ? to : undefined; };
export const clearPerson = (spanish: string, to: string, verb?: string): string => `Pronombre: del español sale «${spanish}», pero esta frase habla de «${to[0]}e», que en italiano es «${to}»${verb ? `: «${to} ${verb}»` : ""}.`;
