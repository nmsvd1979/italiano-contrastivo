import { adjOf, conjugate, GERUND_WHY, gerundFix, isInfinitive, isItalian, isVerbForm, nounOf, tagsOf, verbForms } from "./lexicon";
import { madeUpVerb } from "./madeUpVerb";
import type { Rule } from "./ownRules";
import { spanishPerson } from "./spanishPerson";
import type { VerbsDoc } from "./verbs";

/**
 * Reglas del verbo para un texto propio, preguntando al diccionario: gerundios y personas mal formadas, «sto mangiare», «io capo», «smetto lavorare»,
 * «qualcosa buono». «Ahora tú» no las veía (docs/loop/ronda-12-profesor.md, I5). Ninguna frase de la app debe salir marcada (ronda11profesor.test.ts).
 */
const lower = (s: string) => s.toLowerCase();
const GER: Record<string, string> = { fare: "facendo", dire: "dicendo", bere: "bevendo", porre: "ponendo", tradurre: "traducendo" };
const gerundOf = (inf: string): string | undefined => GER[inf] ?? conjugate(inf, "g") ?? [inf.replace(/are$/, "ando"), inf.replace(/[ei]re$/, "endo")].find((x) => x !== inf && isItalian(x));

/** Terminación escrita → persona, y las buenas por grupo de verbos (-are, -ere, -ire). */
const ENDINGS: [RegExp, number, [string, string, string]][] = [
  [/^(\p{L}{2,})(?:amo|emo|imo)$/u, 3, ["iamo", "iamo", "iamo"]],
  [/^(\p{L}{2,})(?:ate|ete|ite)$/u, 4, ["ate", "ete", "ite"]],
  [/^(\p{L}{2,})(?:ano|eno|ono)$/u, 5, ["ano", "ono", "ono"]],
];
const WHO = ["io", "tu", "lui, lei", "noi", "voi", "loro"];
/** «Vivimo» → «viviamo», «dormeno» → «dormono»: el verbo existe y esa terminación no. */
export function personFix(w: string): { good: string; inf: string; person: number } | undefined {
  if (isItalian(w) || /^(?:barite|capate|issimo)$/.test(w)) return undefined;
  for (const [re, person, ends] of ENDINGS) {
    const stem = re.exec(w)?.[1];
    if (!stem) continue;
    for (const [i, end] of (["are", "ere", "ire"] as const).entries()) {
      const inf = stem.replace(/i$/, end === "are" ? "i" : "") + end, base = person === 3 ? stem.replace(/i$/, "") : stem, good = base + ends[i];
      if (isItalian(inf) && isInfinitive(inf) && isItalian(good) && (isVerbForm(good) || !tagsOf(good).length)) return { good, inf, person };
    }
  }
  return undefined;
}

/** Los verbos de todos los días que meten «-isc-»: capisco, finisci, preferisce… */
const ISC: Record<string, string> = { cap: "capire", prefer: "preferire", fin: "finire", pul: "pulire", sped: "spedire", costru: "costruire", restitu: "restituire" };
const ISC_END: Record<string, [string, number]> = { o: ["isco", 0], i: ["isci", 1], e: ["isce", 2], a: ["isce", 2], ono: ["iscono", 5], eno: ["iscono", 5], ano: ["iscono", 5] };
const PERSON: Record<string, number[]> = { io: [0], tu: [1], lui: [2], lei: [2], loro: [5] };

/** Qué preposición pide cada verbo delante de otro. */
export const NEEDS: Record<string, "di" | "a"> = {
  smettere: "di", cercare: "di", finire: "di", sperare: "di", decidere: "di", dimenticare: "di", evitare: "di", credere: "di", pensare: "di",
  riuscire: "a", provare: "a", cominciare: "a", iniziare: "a", continuare: "a", imparare: "a", aiutare: "a", andare: "a", venire: "a",
};
const PART: Record<string, string> = { smesso: "smettere", cercato: "cercare", finito: "finire", sperato: "sperare", deciso: "decidere", dimenticato: "dimenticare", evitato: "evitare", pensato: "pensare", riuscito: "riuscire", riuscita: "riuscire", provato: "provare", cominciato: "cominciare", iniziato: "iniziare", continuato: "continuare", imparato: "imparare", aiutato: "aiutare" };
const MORE: Record<string, string> = { vado: "andare", vai: "andare", va: "andare", andiamo: "andare", andate: "andare", vanno: "andare", vengo: "venire", vieni: "venire", viene: "venire", vengono: "venire", riesco: "riuscire", riesci: "riuscire", riesce: "riuscire", riescono: "riuscire", smetto: "smettere", smetti: "smettere", smette: "smettere", smettono: "smettere" };
/** Infinitivos que también son una cosa: «provo piacere», «cerca potere». */
const THING = /^(?:(?:dis)?piacere|potere|dovere|sapere|parere|volere|essere|avere|dire|fare|cenere|genere|mare|altare)$/;

/** «Reagan divenne presidente», «Salas è il mio dottore»: al comienzo de la frase, ante un verbo, es un nombre propio. */
const NAME_THEN_VERB = (rest: string): boolean => { const w = lower(/^\s+(?:non\s+)?(\p{L}+)/u.exec(rest)?.[1] ?? ""); return /^(?:è|ha|era|aveva|sono|hanno)$/.test(w) || verbForms(w).length > 0; };
export function ownVerbRules(text: string, verbs?: VerbsDoc): Rule[] {
  const out: Rule[] = [], add = (start: number, bad: string, good: string, why: string) => out.push({ start, bad, good: /^\p{Lu}/u.test(bad) ? good[0].toUpperCase() + good.slice(1) : good, why });
  const all = (s: string, flags = "giu") => text.matchAll(new RegExp(s, flags));
  for (const m of all("(?<![\\p{L}'’])\\p{L}{4,}(?![\\p{L}'’])")) {
    const w = lower(m[0]), named = /^\p{Lu}/u.test(m[0]) && !/(?:^|[.!?:]\s*)$/.test(text.slice(0, m.index));
    if (named) continue;
    const ger = w === "accando" ? undefined : gerundFix(w), who = ger ? undefined : personFix(w);
    const made = ger || who ? undefined : madeUpVerb(w, verbs);
    let slip: ReturnType<typeof spanishPerson>;
    if (made) add(m.index, m[0], made.good, made.why);
    else if (ger) add(m.index, m[0], ger.good, GERUND_WHY(ger.inf, ger.good));
    else if (!who && !(/^\p{Lu}/u.test(m[0]) && NAME_THEN_VERB(text.slice(m.index + m[0].length))) && !/(?<!\p{L})(?:il|lo|la|i|gli|le|un|uno|una|di|a|da|in|con|su|per|del|della|dei|delle|degli|al|alla|ai|alle|molt[ie]|due|tre|quest[ie]|e|o)\s+$/iu.test(text.slice(0, m.index)) && (slip = spanishPerson(w, verbs))) add(m.index, m[0], slip.good, `«${m[0]}» no existe en italiano. «${slip.inf[0].toUpperCase() + slip.inf.slice(1)}» con «${WHO[slip.person]}» es «${slip.good}».`);
    else if (who) add(m.index, m[0], who.good, `Es la forma de «${WHO[who.person]}» de «${who.inf}».`);
  }
  // «Sto mangiare», «cosa stai dici»: detrás de «stare» va el gerundio.
  for (const m of all("(?<![\\p{L}'’])(sto|stai|sta|stiamo|state|stanno|stavo|stavi|stava|stavano)\\s+(\\p{L}+)(?![\\p{L}'’])")) {
    const w = lower(m[2]), hit = verbForms(w).find((v) => v.tense === "p"), person = ["sto", "stai", "sta", "stiamo", "state", "stanno"].indexOf(lower(m[1]));
    const inf = isInfinitive(w) && !THING.test(w.replace(/^(?:fare|dire)$/, "")) ? w : hit && hit.person === person && !nounOf(w) && !adjOf(w) && !/^(?:bene|male|attent\p{L}|sicur\p{L}|ferm\p{L})$/u.test(w) ? hit.inf : undefined, good = inf && gerundOf(inf);
    if (good) add(m.index, m[0], `${m[1]} ${good}`, `Detrás de «${lower(m[1])}» va el gerundio, la forma en «-ando» o «-endo».`);
  }
  // «Io capo», «tu capi l'italiano»: «capire» mete «-isc-».
  for (const m of all("(?<=(?<!\\p{L})(?:(io|tu|lui|lei|loro)\\s+)?(?:(non)\\s+)?(?:(?:mi|ti|lo|la|li|le|ci|vi)\\s+)?)(?<![\\p{L}'’])(cap|prefer|fin|pul|sped|costru|restitu)(o|i|e|a|ono|eno|ano)(?![\\p{L}'’])")) {
    const w = lower(m[3] + m[4]), [end, person] = ISC_END[lower(m[4])], pron = m[1] ? PERSON[lower(m[1])] : undefined, first = /(?:^|[.!?]\s*)$/.test(text.slice(0, m.index));
    if (!(pron?.includes(person) || (!isItalian(w) && !pron) || (lower(m[3]) === "cap" && (m[2] || (first && /^\s+(?:l['’]|(?:il|lo|la|quello|bene|cosa|tutto)(?!\p{L}))/iu.test(text.slice(m.index + m[0].length))))))) continue;
    if (lower(m[3]) === "fin" && (!pron || /^\s+(?:a|ad|al|allo|alla|ai|agli|alle|all|da|in|qui|qua)(?!\p{L})/iu.test(text.slice(m.index + m[0].length)))) continue;
    add(m.index, m[0], lower(m[3]) + end, `«${ISC[lower(m[3])][0].toUpperCase() + ISC[lower(m[3])].slice(1)}» mete «-isc-»: capisco, capisci, capisce, capiscono.`);
  }
  // «Smetto lavorare», «cerco dormire», «vado comprare»: entre los dos verbos falta la preposición.
  for (const m of all("(?<![\\p{L}'’])(\\p{L}+)(?=(\\s+)(\\p{L}{4,})(?![\\p{L}'’]))")) {
    const a = lower(m[1]), w = lower(m[3]), inf = MORE[a] ?? PART[a] ?? (Object.hasOwn(NEEDS, a) ? a : verbForms(a).find((v) => Object.hasOwn(NEEDS, v.inf))?.inf), prep = inf && NEEDS[inf];
    if (!prep || THING.test(w) || nounOf(w) || adjOf(w) || !isInfinitive(w)) continue;
    add(m.index, m[1] + m[2] + m[3], `${m[1]} ${prep} ${m[3]}`, `«${inf![0].toUpperCase() + inf!.slice(1)}» pide «${prep}» delante de otro verbo.`);
  }
  // «Qualcosa buono», «niente interessante»: con «di».
  for (const m of all("(?<![\\p{L}'’])(qualcosa|niente|nulla)\\s+(\\p{L}+)(?![\\p{L}'’])")) {
    const w = lower(m[2]), a = adjOf(w);
    if (/(?<!\p{L})per\s+$/iu.test(text.slice(0, m.index))) continue;   // «per niente interessante»
    if (a?.kind !== "A" || a.g === "f" || a.n === "p" || isVerbForm(w) || /^(?:altro|male|meno|più|proprio|solo|pure|simile|tutto|troppo|molto|poco|tale|vicino|insieme|meglio|peggio|subito|dopo|prima|sotto|sopra|dentro|fuori|accanto)$/.test(w) || (lower(m[1]) !== "qualcosa" && !/^(?:buono|nuovo|bello|interessante|speciale|strano|importante|grave|facile|difficile|brutto|serio|utile)$/.test(w))) continue;
    add(m.index, m[0], `${m[1]} di ${m[2]}`, `Entre «${lower(m[1])}» y el adjetivo va «di».`);
  }
  for (const m of all("(?<![\\p{L}'’])(nessuno|alcuno)\\s+(\\p{Ll}+)(?![\\p{L}'’])", "gu")) {
    const w = m[2], n = nounOf(w);
    if (n?.g === "m" && n.n === "s" && !verbForms(w).some((v) => v.person === 2 || v.person === 5) && !adjOf(w) && !/^(?:s[^aeiou]|z|gn|ps|pn|x|y|i[aeou])/.test(w)) add(m.index, m[1], m[1].slice(0, -1), "Delante de una cosa se corta, como «un»; «nessuno» entero es «nadie» o va delante de s + consonante y z.");
  }
  // «Dame il libro»: «dame» son unas damas.
  for (const m of all("(?<=^|[.!?,]\\s*)(dame|dime)(?=\\s+(?:il|lo|la|i|gli|le|un|una|uno|l['’]|cosa|che|se|quando|dove|perché)(?!\\p{L})|\\s+l['’])")) add(m.index, m[1], lower(m[1]) === "dame" ? "dammi" : "dimmi", "Con los pedidos cortos la «m» va doble.");
  // «Un mail», «il app»: préstamos que en italiano son femeninos.
  for (const m of all("(?<![\\p{L}'’])(un|il|questo|quel)\\s+(mail|email|e-mail|app|chat|foto|password|moto|radio)(?![\\p{L}'’])")) {
    const a = lower(m[1]), w = lower(m[2]), vowel = /^[ae]/.test(w), good = { un: vowel ? "un'" : "una ", il: vowel ? "l'" : "la ", questo: vowel ? "quest'" : "questa ", quel: vowel ? "quell'" : "quella " }[a]!;
    if (!(w === "radio" && a !== "il" && a !== "un") && !(w === "moto" && /^\s+(?:ondoso|perpetuo|di|a|del)/.test(text.slice(m.index + m[0].length)))) add(m.index, m[0], good + m[2], `«${m[2]}» es femenino en italiano.`);
  }
  return out;
}
