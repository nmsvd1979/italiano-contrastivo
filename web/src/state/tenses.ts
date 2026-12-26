import type { VerbsDoc } from "./verbs";
import { adjOf, isInfinitive, isItalian, tagsOf, verbForms } from "./lexicon";
import { verbIndex } from "./verbForms";

/**
 * El tiempo de cada verbo de una frase, para comparar dos frases: «ho mangiato» es el passato prossimo de «mangiare» y «mangiavo», su imperfetto.
 * Antes la app comparaba palabra por palabra y con «mangiavo» por «ho mangiato» decía «falta «ho»» o no decía nada, y en la lección que
 * contrasta los dos pasados daba el punto (docs/loop/ronda-13-principiante.md, G1 e I1).
 */
export type Tense = "presente" | "imperfetto" | "futuro" | "condizionale" | "passato";
export type Group = { inf: string[]; tense: Tense; words: string[]; from: number; to: number; /** «Mi» de «mi sono sbagliato». */ pron?: string };
const HAVE = /^(?:ho|hai|ha|abbiamo|avete|hanno)$/, BE = /^(?:sono|sei|è|siamo|siete)$/;
const BETWEEN = /^(?:già|mai|sempre|appena|anche|ancora|non|più|quasi|subito|solo|tutto|proprio|finalmente|davvero|molto|poi)$/;
const TENSE: Record<string, Tense> = { p: "presente", i: "imperfetto", f: "futuro", c: "condizionale" };
/** Participios irregulares que la tabla de «Verbos» no trae. */
const IRREGULAR: Record<string, string> = {
  pianto: "piangere", interrotto: "interrompere", riso: "ridere", sorriso: "sorridere", visto: "vedere", rivisto: "rivedere", acceso: "accendere", spento: "spegnere", chiuso: "chiudere", aperto: "aprire", coperto: "coprire", scoperto: "scoprire",
  offerto: "offrire", sofferto: "soffrire", morto: "morire", nato: "nascere", vissuto: "vivere", vinto: "vincere", convinto: "convincere", corso: "correre", perso: "perdere", preso: "prendere", sorpreso: "sorprendere", speso: "spendere", sceso: "scendere",
  messo: "mettere", permesso: "permettere", promesso: "promettere", smesso: "smettere", successo: "succedere", rotto: "rompere", letto: "leggere", scritto: "scrivere", detto: "dire", fatto: "fare", bevuto: "bere", chiesto: "chiedere", risposto: "rispondere",
  rimasto: "rimanere", deciso: "decidere", ucciso: "uccidere", diviso: "dividere", tolto: "togliere", scelto: "scegliere", raccolto: "raccogliere", tradotto: "tradurre", prodotto: "produrre", stato: "essere", venuto: "venire", cotto: "cuocere", mosso: "muovere", dipinto: "dipingere", raggiunto: "raggiungere", aggiunto: "aggiungere", condiviso: "condividere", nascosto: "nascondere", proposto: "proporre",
};
/** Con «essere» y sin «si»: solo estos hacen passato prossimo. «È chiuso» es un estado, no «ha cerrado». */
const GOES_WITH_BE = /^(?:essere|stare|andare|venire|uscire|piacere|arrivare|tornare|ritornare|partire|rimanere|restare|salire|nascere|succedere|riuscire|sembrare|entrare|servire|mancare|diventare|scendere|cadere|morire|costare|bastare|crescere|dipendere|cambiare|crollare|scappare|suonare|iniziare|cominciare|finire|passare|sparire|scomparire|svenire|dimagrire|ingrassare|esplodere|scoppiare|fuggire|volare|correre|migliorare|peggiorare)$/;
const REFLEXIVE = /^(?:mi|ti|si|ci|vi|s'|m'|t')$/;
const lower = (w: string) => w.toLowerCase();
/** Un imperfetto que el diccionario no trae («perdeva»), si existe el infinitivo que le toca. */
const regularPast = (w: string): { inf: string; tense: Tense }[] => { const m = /^(\p{L}{2,}[aei])v(?:o|i|a|amo|ate|ano)$/u.exec(w); return m && isItalian(`${m[1]}re`) ? [{ inf: `${m[1]}re`, tense: "imperfetto" }] : []; };
const infsOf = (w: string, verbs?: VerbsDoc): { inf: string; tense: Tense }[] => [
  ...verbForms(w).filter((f) => TENSE[f.tense]).map((f) => ({ inf: f.inf, tense: TENSE[f.tense] })),
  ...(verbForms(w).length ? [] : regularPast(w)),
  ...(verbs ? verbIndex(verbs).get(w) ?? [] : []).filter((f) => f.tense !== ("passato" as string)).map((f) => ({ inf: f.inf, tense: f.tense as Tense })),
];
function participleInfs(w: string, verbs?: VerbsDoc): string[] {
  const base = w.replace(/[aie]$/, "o"), out = new Set<string>();
  if (IRREGULAR[base]) out.add(IRREGULAR[base]);
  for (const v of verbs?.verbs ?? []) if (v.participio && v.participio.replace(/[aie]$/, "o") === base) out.add(v.inf);
  const m = /^(\p{L}+?)([aiu])to$/u.exec(base);
  if (m) for (const inf of m[2] === "a" ? [`${m[1]}are`] : m[2] === "i" ? [`${m[1]}ire`] : [`${m[1]}ere`, `${m[1].replace(/i$/, "")}ere`]) if (tagsOf(inf).includes("n") || isItalian(inf)) out.add(inf);
  return [...out];
}
/** Los verbos conjugados de la frase, con su tiempo. Las palabras van en minúscula y sin signos. */
export function verbGroups(words: readonly string[], verbs?: VerbsDoc): Group[] {
  const w = words.map(lower), out: Group[] = [];
  for (let i = 0; i < w.length; i++) {
    if (HAVE.test(w[i]) || BE.test(w[i])) {
      let j = i + 1;
      while (j < w.length && j < i + 3 && BETWEEN.test(w[j])) j++;
      const all = w[j] && adjOf(w[j]) ? participleInfs(w[j], verbs) : [], modal = isInfinitive((w[j + 1] ?? "").replace(/r(?:mi|ti|si|ci|vi|ne|lo|la|li|le|cene|mene|tene|sene)$/, "re"));
      // «Siamo dovuti andare»: «dovere», «potere» y «volere» toman el auxiliar del verbo que sigue (docs/loop/ronda-17-profesor.md, I1).
      const inf = HAVE.test(w[i]) || REFLEXIVE.test(w[i - 1] ?? "") ? all : all.filter((x) => GOES_WITH_BE.test(x) || (modal && /^(?:dovere|potere|volere)$/.test(x)));
      if (inf.length) { out.push({ inf, tense: "passato", words: [...new Set([w[i], w[j]])], from: i, to: j, pron: BE.test(w[i]) && REFLEXIVE.test(w[i - 1] ?? "") ? w[i - 1] : undefined }); i = j; continue; }
    }
    const found = infsOf(w[i], verbs), tenses = new Set(found.map((f) => f.tense));
    if (tenses.size === 1) out.push({ inf: [...new Set(found.map((f) => f.inf))], tense: [...tenses][0], words: [w[i]], from: i, to: i });
  }
  return out;
}
const same = (a: Group, b: Group) => a.inf.some((x) => b.inf.includes(x));
export type TenseSwap = { said: Group; want: Group };
/**
 * Los verbos que están en los dos lados pero en el otro pasado: «ha cantato» por «cantava». Con el presente
 * no: «invitamos» es también pasado en español, y en «stiamo stati» falla el auxiliar. Con «essere» tampoco: «era solo un anno fa» y «è stato» valen.
 */
export function tenseSwaps(said: readonly string[], ref: readonly string[], verbs?: VerbsDoc): TenseSwap[] {
  const mine = verbGroups(said, verbs), good = verbGroups(ref, verbs), used = new Set<Group>();
  const apart = (x: Group, y: Group) => ((x.tense === "passato" && y.tense === "imperfetto") || (x.tense === "imperfetto" && y.tense === "passato")) && !y.inf.includes("essere");
  return good.flatMap((want) => {
    if (mine.some((g) => same(g, want) && g.tense === want.tense)) return [];
    const hit = mine.find((g) => !used.has(g) && same(g, want) && apart(g, want));
    if (!hit) return [];
    used.add(hit);
    return [{ said: hit, want }];
  });
}
export const tenseText = ({ said, want }: TenseSwap): string => {
  const mine = said.words.join(" "), good = [want.pron, ...want.words].filter(Boolean).join(" ").replace(/' /, "'");
  if (said.tense === "imperfetto" && want.tense === "passato") return `Tiempo: aquí la acción pasó y terminó, así que va el passato prossimo: «${good}». «${mine}» es imperfetto: lo que estaba pasando o era costumbre.`;
  return `Tiempo: aquí se cuenta cómo era, lo que estaba pasando o una costumbre, así que va el imperfetto: «${good}». «${mine}» es passato prossimo: algo que pasó y terminó.`;
};

const PERSON = [["ho", "hai", "ha", "abbiamo", "avete", "hanno"], ["sono", "sei", "è", "siamo", "siete", "sono"]];
const OWN_PAST: Record<string, string> = { fare: "face", dire: "dice", bere: "beve", tradurre: "traduce", produrre: "produce", proporre: "propone" };
/** «Ho dormito» → «dormivo»: el mismo verbo y la misma persona, en imperfetto. Nada si no se sabe el infinitivo. */
export function toImperfetto(aux: string, participle: string, verbs?: VerbsDoc): string | undefined {
  const a = aux.toLowerCase(), person = PERSON.map((p) => p.indexOf(a)).find((k) => k >= 0), inf = participleInfs(participle.toLowerCase(), verbs)[0];
  if (person === undefined || !inf) return undefined;
  if (inf === "essere") return ["ero", "eri", "era", "eravamo", "eravate", "erano"][person];
  const who = a === "sono" && /[ie]$/.test(participle) ? 5 : person;   // «sono andati»: ellos
  return (OWN_PAST[inf] ?? inf.slice(0, -2)) + ["vo", "vi", "va", "vamo", "vate", "vano"][who];
}
/** Verbos que cuentan un estado: «all'improvviso era buio» puede estar bien. */
const STATE = /^(?:essere|avere|stare|sapere|volere|potere|dovere|sembrare|esserci|piacere)$/;
/** ¿Es un imperfetto de acción («suonava»)? */
export const isActionImperfetto = (w: string, verbs?: VerbsDoc): boolean => { const f = infsOf(w.toLowerCase(), verbs); return f.length > 0 && f.every((x) => x.tense === "imperfetto" && !STATE.test(x.inf)); };
