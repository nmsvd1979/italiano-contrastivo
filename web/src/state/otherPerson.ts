import { verbForms } from "./lexicon";
import { verbIndex } from "./verbForms";
import type { VerbsDoc } from "./verbs";

/** «Io veniamo» por «io vengo»: el mismo verbo con otra persona (docs/loop/ronda-15-profesor.md, menor 2). */
export const otherPerson = (right: string, wrong: string, verbs?: VerbsDoc): boolean => {
  const of = (w: string) => [...verbForms(w.toLowerCase()), ...((verbs && verbIndex(verbs).get(w.toLowerCase())) ?? [])];
  return of(wrong).some((a) => of(right).some((b) => a.inf === b.inf && a.person !== b.person));
};
