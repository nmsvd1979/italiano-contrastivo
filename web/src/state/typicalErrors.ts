/**
 * Errores típicos del hispanohablante que se reconocen por su causa, no frase por frase: el mandato negativo, «c'è che», la concordancia, la
 * preposición que falta, el auxiliar, los falsos amigos… (docs/loop/ronda-08-profesor.md, I1 e I2). Se miran la frase escrita, la respuesta más
 * parecida y el español de la consigna, con el diccionario de lexicon/.
 *
 * Regla de oro: solo se nombra lo SEGURO. Cada regla exige que ninguna respuesta aceptada diga lo mismo y, si la forma puede ser correcta en otra
 * frase, que la respuesta y el español la descarten. erroresTipicos.test.ts comprueba que ninguna oración del paquete recibe un error.
 */
import { adverbOf, menteFix } from "./adverbs";
import { tenseSwaps, tenseText, verbGroups } from "./tenses";
import { distance, EITHER_PERSON, likeness, numberWord, wordsOf } from "./equivalents";
import { ALSO_SPANISH, FALSE_FRIENDS, GROUPS, numberEs } from "./falseFriends";
import { adjOf, GERUND_WHY, gerundFix, inflect, isInfinitive, isItalian, isVerbForm, nounOf, tagsOf, verbForms, type Gender, type Num } from "./lexicon";
import { frequentErrors } from "./frequentErrors";
import { lessonTraps } from "./lessonTraps";
import { CITIES, SPANISH_PLACES } from "./places";
import { spanishWays } from "./spanishWays";
import { timeSlips, timeUses } from "./timeWords";
import { verbIndex } from "./verbForms";
import { personHint } from "./write";
import { clearPerson, otherClitic } from "./otherPerson";
import type { VerbsDoc } from "./verbs";
import { spanishImperfect } from "./spanish";

export type TypicalCtx = { verbs?: VerbsDoc; es?: string; tongue?: (word: string) => "it" | "es" | undefined };
/** `of`: tus palabras de las que habla; `want`: las de la respuesta que lo arreglan; `kind`: qué clase de error es (para saber si es el de la lección). */
export type Typical = { kind: string; text: string; of: string[]; want: string[] };

/** Clase de error → lecciones que enseñan justo eso: ahí no suma como acierto. */
const TAUGHT: Record<string, RegExp> = {
  sempre: /AVVERBI/, "adverb-order": /AVVERBI/, "al-lato": /SPAZIO_PREP/, anche: /CONNETTIVI|PRONOME_TONICO/, "più-meglio": /COMPARATIV/, "quello-che": /RELATIVO/, stuck: /CLITICO_POSIZIONE|CLITIC/, "in-fondo": /SPAZIO_PREP/, hour: /DATE_ORARI|ORA_ES/, "non-bisogna": /BISOGNA/, andarsene: /CLITIC_CI|SE_SI|COLLOCATION/,
  "neg-imp": /IMPERATIVO_NEG/, "hay-que": /BISOGNA/, "tener-que": /MODAL|DOVERE/, "di-sobra": /BISOGNA|MODAL|DOVERE/, "agr-essere": /PARTICIPLE_AGREEMENT$|REFLEXIVE_AUX|AUX_ESSERE/,
  "agr-clitic": /PARTICIPLE_AGREEMENT_CLITIC/, pronoun: /CLITIC_DIRECT|AGREEMENT_CLITIC/, "pron-es": /CLITICO_MI_TI|RIFLESSIVO_PRONOME|PIACERE/, primo: /VOC_TEMPO$/, number: /VOC_NUMERI/, "hay": /CE_AGREEMENT|CE_IMPERFETTO/, "hay-num": /CE_AGREEMENT|CE_IMPERFETTO/, siate: /IMPERATIVO/, di: /IMPERATIVO_FORMA/, "modal-inf": /MODAL|DOVERE/, "quant-gen": /VOC_QUANTITA/, "lei-clitic": /IMPERATIVO_LEI/, "extra-refl": /AUX_ESSERE|PARTICIPLE_AGREEMENT/, dolore: /VOC_SALUTE|VOC_CORPO/, "l-influenza": /VOC_SALUTE/, "imperf-io": /IMPERFETTO/, "non-ancora": /AVVERBI/, doccia: /IGIENE|COLLOCATION/, ordinal: /VOC_TEMPO$|DATE_ORARI|VOC_NUMERI/, arrivo: /VOC/, "hay-avere": /CE_AGREEMENT|CE_IMPERFETTO/, piace: /PIACERE/,
  doble: /PIACERE|TONICO/, "in-dove": /VOC_INTERROG|RELATIVO/, "volare": /MODAL/, tense: /PP_VS_IMPERFETTO|DOVERE_PASSATO/, tenere: /TENERE_AVERE|ESSERE_AVERE/, "essere-avere": /TENERE_AVERE|ESSERE_AVERE|VOC_NUMERI/, "essere-stare": /ESSERE_STARE|VOC_EMOZIONI/, fa: /TEMPO_FA_DA/, ci: /CLITIC_CI/, "clitic-order": /CLITIC|PRONOM|RIFLESSIVO/, "a-personal": /PERSONAL_A/, bisogno: /BISOGNA/, "prima-di": /PRIMA_DI/, aux: /AUX/, neg: /VOC_AVVERBI/, demo: /DIMOSTRATIVI/, prep: /VOC_PREPOSIZIONI|PREP_FIXED/, "stare-per": /STARE_PER/, irreg: /PRESENT_IRREGULAR/, meglio: /COMPARATIVO_IRREG/, saber: /SAPERE_CONOSCERE/, mezza: /ORA_ES/, conto: /COLLOCATION/, agr: /GENERE_ES|INDEFINITI/, allomorph: /ARTICLE_ALLOMORPH|INDEFINITE_ARTICLE|VOC_CASA$/, accordo: /VOC_ACCORDO|OPINIONE/, ritorno: /MANCARE/, mancare: /MANCARE/, friend: /VOC_FALSI/, male: /VOC_CORPO/, gerund: /STARE_GERUNDIO/, mente: /AVVERBI_MENTE/, "voi-te": /IMPERATIVO_(?:VOI|FORMA)/, "non-lo": /IMPERATIVO_(?:NEG|PRONOMI)/, "imp-pron": /IMPERATIVO_PRONOMI/, ne: /CLITIC_NE/, nos: /PIACERE|CLITIC/, vorrei: /CONDIZIONALE/, usted: /IMPERATIVO_LEI/,
};
/** Errores que explican los demás de la frase: se dice la causa y no sus consecuencias, aunque la comparación haya nombrado esas palabras. */
export const ROOT_CAUSES: ReadonlySet<string> = new Set(["hour", "mancare", "piace", "hay-avere", "tense", "voi-te", "non-lo", "neg-imp", "usted", "a-personal", "vorrei", "nos", "ci", "extra-clitic", "clitic-order", "whom", "stuck", "non-bisogna", "tonic", "andarsene", "siate", "di", "dolore", "arrivo", "male", "lei-clitic", "extra-refl", "mentre-impf", "si-cosa", "dopo-de", "elision", "che-di", "ci-uno", "order-to", "hubo", "bisogna", "ci-tempo", "per-questo", "anche", "body-poss", "a-tempo", "continuare"]);
/** Presentes irregulares conjugados como si fueran regulares. */
const REGULARIZED: Record<string, string> = {
  sapo: "so", sapi: "sai", sape: "sa", sapiamo: "sappiamo", sapono: "sanno", uscio: "esco", usco: "esco", usci: "esci", usce: "esce", uscono: "escono", usciono: "escono", esciamo: "usciamo", escite: "uscite",
  bero: "bevo", beri: "bevi", beono: "bevono", berono: "bevono", beriamo: "beviamo", diciate: "dite", dicete: "dite", dano: "danno", dao: "do",
};
/** Cómo empieza cada explicación si el texto no trae ya su etiqueta: por ella se sabe que es un error seguro (`isCertain`). */
const LABEL: Record<string, string> = {
  "hay-que": "Verbo equivocado", "tener-que": "Verbo equivocado", bisogno: "Verbo equivocado", tenere: "Verbo equivocado", "essere-avere": "Verbo equivocado", "essere-stare": "Verbo equivocado", hay: "Verbo equivocado", "hay-avere": "Verbo equivocado", "hay-num": "Concordancia", saber: "Verbo equivocado",
  mancare: "Expresión", number: "Número", weather: "Verbo equivocado", conto: "Expresión", spanish: "Expresión", mezza: "Expresión", primo: "Expresión", prep: "Expresión", "prima-di": "Expresión", spelling: "Ortografía", unknown: "Ortografía", mente: "Forma del adverbio",
};
const LABELLED = /^(?:(?:Falta|Sobra) (?:«[^»]+»|la «a»|la «a» delante|el artículo|el segundo «[^»]+»|la preposición «[^»]+»): |Ortografía|Verbo equivocado|Expresión|Mandato negativo|Concordancia|Artículo: |Forma corta|Participio|Pronombre: |Número|Palabra del español|Falso amigo|Significado|Auxiliar|Negación|Orden de las palabras|Preposición: |Conjugación de|Relativo|Tiempo: |Comparación|Trato|Bien o bueno|Forma del verbo|Forma del adverbio)/;
export const isTaught = (kind: string, codes: readonly string[] = []): boolean => codes.some((c) => TAUGHT[kind]?.test(c));

const VOWEL = /^h?[aeiouàèéìòù]/, LONG = /^(?:s[^aeiouàèéìòù]|z|gn|ps|pn|x|y)/;
const fits = (next: string): "v" | "l" | "c" => (VOWEL.test(next) ? "v" : LONG.test(next) ? "l" : "c");
const DEF: Record<string, [string, string, string]> = { ms: ["il", "lo", "l'"], mp: ["i", "gli", "gli"], fs: ["la", "la", "l'"], fp: ["le", "le", "le"] };   // consonante, s + consonante, vocal
const UN: Record<string, [string, string, string]> = { ms: ["un", "uno", "un"], fs: ["una", "una", "un'"] };
const QUEL: Record<string, [string, string, string]> = { ms: ["quel", "quello", "quell'"], mp: ["quei", "quegli", "quegli"], fs: ["quella", "quella", "quell'"], fp: ["quelle", "quelle", "quelle"] };
const FUSE: Record<string, string> = { a: "a", da: "da", di: "de", in: "ne", su: "su" };
type Det = { set: "def" | "un" | "quel" | "four"; g?: Gender; n: Num; prep?: string; stem?: string };
export const DETS = new Map<string, Det>();
for (const [k, forms] of Object.entries(DEF)) for (const f of new Set(forms)) {
  const add = (w: string, prep?: string) => DETS.set(w, { set: "def", g: f === "l'" ? undefined : (k[0] as Gender), n: k[1] as Num, prep });
  add(f);
  for (const [p, s] of Object.entries(FUSE)) add(f === "il" ? `${s}l` : f === "i" ? `${s}i` : f === "gli" ? `${s}gli` : `${s}l${f}`, p);
}
for (const [k, forms] of Object.entries(UN)) for (const f of forms) DETS.set(f, { set: "un", g: k[0] as Gender, n: "s" });
for (const [k, forms] of Object.entries(QUEL)) for (const f of new Set(forms)) DETS.set(f, { set: "quel", g: f === "quell'" ? undefined : (k[0] as Gender), n: k[1] as Num });
const ENDS: Record<string, string> = { ms: "o", fs: "a", mp: "i", fp: "e" };
for (const stem of ["quest", "molt", "tant", "tropp", "quant", "stess", "altr", "tutt", "nostr", "vostr"]) for (const [k, e] of Object.entries(ENDS)) DETS.set(stem + e, { set: "four", g: k[0] as Gender, n: k[1] as Num, stem });
for (const [stem, mp] of [["mi", "miei"], ["tu", "tuoi"], ["su", "suoi"]] as const) for (const [k, e] of Object.entries(ENDS)) DETS.set(k === "mp" ? mp : stem + e, { set: "four", g: k[0] as Gender, n: k[1] as Num, stem });
for (const [w, k] of [["poco", "ms"], ["poca", "fs"], ["pochi", "mp"], ["poche", "fp"], ["alcuni", "mp"], ["alcune", "fp"]] as const) DETS.set(w, { set: "four", g: k[0] as Gender, n: k[1] as Num, stem: w.startsWith("poc") ? "poc" : "alcun" });
const POSS = /^(?:mi[oae]|miei|tu[oae]|tuoi|su[oae]|suoi|nostr[oaie]|vostr[oaie]|loro)$/;
/** El determinante que va con ese género y número delante de `next`. */
export function determiner(d: Det, g: Gender, n: Num, next: string): string | undefined {
  const k = g + n, i = { c: 0, l: 1, v: 2 }[fits(next)];
  if (d.set === "four") return d.stem === "poc" ? { ms: "poco", fs: "poca", mp: "pochi", fp: "poche" }[k] : k === "mp" && /^(?:mi|tu|su)$/.test(d.stem!) ? { mi: "miei", tu: "tuoi", su: "suoi" }[d.stem!] : d.stem + ENDS[k];
  if (d.set === "un") return UN[k]?.[i];
  if (d.set === "quel") return QUEL[k][i];
  const f = DEF[k][i];
  return !d.prep ? f : f === "il" ? `${FUSE[d.prep]}l` : f === "i" ? `${FUSE[d.prep]}i` : f === "gli" ? `${FUSE[d.prep]}gli` : `${FUSE[d.prep]}l${f}`;
}
const join = (...ws: string[]) => ws.join(" ").replace(/' /g, "'");
const KIND = (g: Gender, n?: Num) => `${g === "m" ? "masculino" : "femenino"}${n === "p" ? " plural" : ""}`;

const PERSON: Record<"avere" | "essere", string[]> = { avere: ["ho", "hai", "ha", "abbiamo", "avete", "hanno"], essere: ["sono", "sei", "è", "siamo", "siete", "sono"] };
const AVERE = /^(?:ho|hai|ha|abbiamo|avete|hanno|avev\p{L}+|avr\p{L}+|avere|aver)$/u, ESSERE = /^(?:sono|sei|è|c'è|siamo|siete|ero|eri|era|eravamo|eravate|erano|sar(?:ò|ai|à|emo|ete|anno|ei|esti|ebbe|emmo|este|ebbero)|essere|esser)$/;
const TENERE = /^(?:tengo|tieni|tiene|teniamo|tenete|tengono|tenev\p{L}+|terr\p{L}+|tenere)$/u, STARE = /^(?:sto|stai|sta|stiamo|state|stanno|stavo|stavi|stava|stavamo|stavate|stavano|star\p{L}+|stare)$/u;
const ADV = /^(?:non|molto|così|più|meno|troppo|sempre|già|tanto|poco|proprio|davvero|ancora|appena|mai|abbastanza|piuttosto|quasi|anche|tutt[oaie]|stat[oaie]|veramente|completamente|totalmente|ora|adesso|oggi|assai)$/;
const WEEKDAY = /^(?:lunedì|martedì|mercoledì|giovedì|venerdì|sabato)$/;
const CLITIC = /^(?:mi|ti|si|ci|vi|lo|la|l'|li|le|gli|ne|me|te|se|ce|ve)$/;
/** Tras «essere», estas no concuerdan o son otra cosa: «siamo solo in due», «è vicino al fiume», «è tutto vero». */
export const FIXED = /^(?:davanti|dietro|accanto|parecchio|solo|sol[aie]|vicino|lontano|certo|proprio|molto|poco|tanto|quanto|tutt[oaie]|primo|mezzo|circa|bene|male|meglio|peggio|d'accordo|contro|sotto|sopra|dentro|fuori|presto|tardi|insieme|vero|forse|ogni|altr[oaie]|quell[oaie]|quest[oaie]|un[oa]?|qualche|nostr[oaie]|vostr[oaie]|mi[aeo]|miei|tu[aeo]|tuoi|su[aeo]|suoi|incluso|escluso|compreso|chiaro|giusto|ovvio|strano|bell[oaie]|brutto|buono|mezzogiorno|esatto|sicuro|tale|quale|fatto|detto|stato|tenere|a|da|di|in|ex|blu|rosa|viola|sud|nord|est|ovest|parte|colpa|domani|sabato)$/;
const NUMBER = new Map<string, number>(Array.from({ length: 100 }, (_, k) => [numberWord(k + 1).normalize("NFC"), k + 1]));
NUMBER.set("ventitre", 23); NUMBER.delete("uno");
const TIME_UNIT = /^(?:second|minut|or|giorn|settiman|mes|ann|secol|temp)\p{L}*$/u;
const COUNT = /^(?:un|un'|una|uno|molt[oaie]|tant[oaie]|poch[ie]|poco|qualche|alcun[ie]|mezz'?ora)$/;
/** Lista de verbos que en italiano piden «a» o «di» antes de otro verbo: raíz → preposición. */
const BEFORE_INF: [RegExp, string][] = [
  [/^(?:vado|vai|va|andiamo|andate|vanno|andare|andando|andat[oaie]|andr\p{L}+|andav\p{L}+|vieni|vengo|viene|veniamo|venite|vengono|venire|venut[oaie]|venga|riesc\p{L}*|riusc\p{L}+|cominci\p{L}*|inizi[oaie]\p{L}*|impar\p{L}+|aiut\p{L}+|continu\p{L}+|prov(?:o|i|a|iamo|ate|ano|at[oaie]|are)|usc(?:iamo|ite|ire|it[oaie])|esc(?:o|i|e|ono))$/u, "a"],
  [/^(?:decis[oaie]|decid\p{L}+|cerc(?:o|hi|a|hiamo|ate|ano|are|ato|ando)|fini(?:sco|sci|sce|amo|te|scono|re|to)|smett\p{L}+|smess[oa]|sper(?:o|i|a|iamo|ate|ano|are|ato)|promett\p{L}+|promess[oa]|dimentic\p{L}+|cred(?:o|i|e|iamo|ete|ono|eva|evo)|pens(?:o|i|a|iamo|ate|ano|avo|ava)|paura|voglia|bisogno|tempo|ricord\p{L}+)$/u, "di"],
];
/** Una palabra que manda sobre la preposición: [cabeza, preposición del español o equivocada, la que va, por qué]. */
const GOVERN: [RegExp, RegExp, string, string][] = [
  [/^innamorat[oaie]$/, /^(?:da|con)$/, "di", "«Enamorado de» es «innamorato di»"], [/^sposat[oaie]$/, /^di$/, "con", "«Casado con» es «sposato con»"],
  [/^paura$/, /^a$/, "di", "«Miedo a» es «paura di»"], [/^attenzione$/, /^(?:di|in)$/, "a", "«Cuidado con» o «cuidado de» es «attenzione a»"], [/^contrari[oaie]$/, /^di$/, "a", "«Contrario» lleva «a»"],
  [/^(?:smett\p{L}+|smess[oa]|finit[oa]|cerc\p{L}+|decis[oa]|sper\p{L}+|promess[oa]|dimentic\p{L}+)$/u, /^(?:a|da|in)$/, "di", "Este verbo lleva «di» antes de otro verbo"], [/^(?:brav[oaie]|abituat[oaie]|dispost[oaie])$/, /^(?:di|per)$/, "a", "Antes de un verbo, este adjetivo lleva «a»"],
  [/^(?:riesc\p{L}*|riusc\p{L}+|cominci\p{L}*|inizi\p{L}+|impar\p{L}+|continu\p{L}+|provat?[oaie]\p{L}*)$/u, /^di$/, "a", "Este verbo lleva «a» antes de otro verbo"],
  [/^lontan[oaie]$/, /^(?:di|a)$/, "da", "«Lejos de» es «lontano da»"], [/^vicin[oaie]$/, /^(?:da|di)$/, "a", "«Cerca de» es «vicino a»"], [/^(?:divers[oaie]|divers[ai]|dipend\p{L}+)$/u, /^di$/, "da", "Esta palabra lleva «da»"],
  [/^(?:difficil[ei]|facil[ei])$/, /^(?:di|a)$/, "da", "«Difícil de» o «fácil de» más un verbo es «difficile da», «facile da»"], [/^(?:pens\p{L}+)$/u, /^in$/, "a", "«Pensar en» es «pensare a»"], [/^partecip\p{L}+$/u, /^in$/, "a", "«Participar en» es «partecipare a»"], [/^pien[oaie]$/, /^(?:con|da)$/, "di", "«Lleno de» es «pieno di»"],
  [/^(?:veng(?:o|ono)|vien[ie]|veniamo|venite|venire|arriv\p{L}+|part(?:o|i|e|iamo|ite|ono|ire|it[oaie])|torn\p{L}+|usc\p{L}+|esc[oie])$/u, /^di$/, "da", "De dónde se viene se dice con «da»"], [/^(?:nord|sud|est|ovest)$/, /^da$/, "di", "«Al norte de» es «a nord di»"],
  [/^sogn\p{L}+$/u, /^(?:con|in|a)$/, "di", "«Soñar con» hacer algo es «sognare di»"], [/^interessat[oaie]$/, /^(?:in|di|per|da)$/, "a", "«Interesado en» es «interessato a»"],
  [/^gioc\p{L}+$/u, /^(?:in|di)$/, "a", "«Jugar a» es «giocare a»"], [/^(?:parl\p{L}+)$/u, /^su$/, "di", "«Hablar de» es «parlare di»"], [/^sa(?:nno)?$/, /^a$/, "di", "«Saber a» algo es «sapere di»"],
];
const TRANSITIVE = /^(?:conosc|odi|am(?:o|i|a|iamo|ate|ano|are|ato)$|chiam|ved|vist|guard|ospit|aiut|aspett|cerc|trov|incontr|visit|salut|spos|attir|distru|ascolt|ringrazi|ammir|cur|lasci|baci|abbracc|accompagn|rend|assum|licenzi|convin|sostitu|svegli|disturb|salv|protegg|rispett(?!o$)|critic|sogn)/;
const PEOPLE_JOB = /(?:ista|medico|dottore|dottoressa|parrucchier[ea]|avvocato|nonn[aio]|zi[oa]|veterinario|barbiere|macellaio|professor\p{L}+|amic[oa])$/u;
/** Verbos que forman el pasado con «essere», y otros que, sin objeto, solo con «avere». */
const WITH_ESSERE = /^(?:andat|venut|arrivat|partit|nat|mort|uscit|entrat|tornat|rimast|riuscit|diventat|cadut|success|stat|piaciut|scappat)[oaie]$/, WITH_AVERE = /^(?:pranzat|cenat|dormit|camminat|viaggiat|lavorat|nuotat|ballat|parlat|mangiat|bevut|pensat|studiat)o$/;
const MODAL = /^(?:voglio|vuoi|vuole|vogliamo|volete|vogliono|vorre\p{L}+|posso|puoi|può|possiamo|potete|possono|potre\p{L}+|potr[òà]|devo|devi|deve|dobbiamo|dovete|devono|dovre\p{L}+|dovr[òà])$/u;
/** La consigna dice que es una mujer: «ella», «nosotras» o un adjetivo en femenino («estoy furiosa»). Sin esa prueba no se afirma: «nací» vale para los dos. */
const MALE = /(?<!\p{L}|(?<!\p{L})(?:a|de|con|para|por|en|sin|que|entre|hacia|como) )(?:él|ellos|nosotros)(?!\p{L})/iu, FEMALE = /(?<!\p{L}|(?<!\p{L})(?:a|de|con|para|por|en|sin|que|entre|hacia|como) )(?:ella|ellas|nosotras|vosotras)(?!\p{L})/iu, FEMALE_ADJ = /(?<!\p{L})(?:soy|eres|somos|son|es|estoy|estás|está|estamos|están|sentirme|siento|era|estaba|estés|seas)\s+(?:(?:tan|muy|bastante|casi|un poco|más|menos|totalmente|completamente|ya)\s+)*(\p{L}+(?<!ist|idiot|un)as?)(?!\p{L})/iu;
const femaleWord = (es: string): string | undefined => FEMALE.exec(es)?.[0] ?? FEMALE_ADJ.exec(es)?.[1];
const TOPICS = { female: /(?<!\p{L})(?:ella|ellas|señoras?|señorita|madre|mamá|hermanas?|hijas?|niñas?|mujer(?:es)?|amigas?|chicas?|abuelas?|novia|esposa|tías?|reina|profesora|doctora)(?!\p{L})/iu };
const FAMILY = /^(?:padre|madre|fratello|sorella|figlio|figlia|marito|moglie|nonno|nonna|zio|zia|cugino|cugina|cognato|cognata|suocero|suocera|nipote)$/;
const STUCK = /(?:mi|ti|si|ci|vi|lo|la|li|ne)$/;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300\u0301\u0308\u0303]/g, "").toLowerCase();

/** Personas y tiempos que puede ser una forma: las tablas de «Verbos» y, para los demás verbos, el diccionario. */
const TENSE_OF: Record<string, string> = { p: "presente", i: "imperfetto", f: "futuro", c: "condizionale", s: "congiuntivo" };
const personsOf = (w: string, verbs?: VerbsDoc): { inf: string; tense: string; person: number }[] =>
  [...((verbs && verbIndex(verbs).get(w)) ?? []).map(({ inf, tense, person }) => ({ inf, tense: tense as string, person })), ...verbForms(w).map((v) => ({ ...v, tense: TENSE_OF[v.tense] }))];

/** Empareja las palabras de las dos frases en orden: iguales, parecidas o en el mismo hueco. a[i] ↔ b[pair[i]]. */
function align(a: readonly string[], b: readonly string[]): number[] {
  const same = (x: string, y: string) => (x === y ? 2 : DETS.has(x) && DETS.has(y) ? 0.9 : likeness(x, y) >= 0.55 ? likeness(x, y) : 0.15);
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1], dp[i + 1][j + 1] + same(a[i], b[j]));
  const out = new Array<number>(a.length).fill(-1);
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (Math.abs(dp[i][j] - dp[i + 1][j + 1] - same(a[i], b[j])) < 1e-9) out[i++] = j++; else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  return out;
}

/** El español del que sale una palabra que no es italiana: «reservare» ← «reservar», «cebolle» ← «cebollas». Se busca en la consigna y, exacta, en los textos de la app. */
export function spanishSource(w: string, es: string, tongue?: TypicalCtx["tongue"]): string | undefined {
  const x = plain(w), root = (s: string) => plain(s).replace(/(?:arsi|ersi|irsi|are|ere|ire|ar|er|ir|as|es|os|[aeiou])$/, "").replace(/[ck]$/, "c").replace(/t$/, "d");
  for (const t of es.toLowerCase().match(/\p{L}{3,}/gu) ?? []) {
    const y = plain(t);
    if (x === y || (root(w).length >= 3 && root(w) === root(t)) || (x.length >= 5 && y.length >= 5 && x.slice(0, 3) === y.slice(0, 3) && distance(x, y) <= (Math.min(x.length, y.length) >= 7 ? 2 : 1)) || (x.length >= 6 && y.length >= 6 && x.slice(0, 5) === y.slice(0, 5) && distance(x, y) <= 4)) return t;
  }
  if (!tongue) return undefined;
  const tries = [w, w.replace(/([aei]r)e$/, "$1"), w.replace(/([aei]r)si$/, "$1"), w.replace(/([aei]r)si$/, "$1se"), w.replace(/([ai])t([oa])$/, "$1d$2"), w.replace(/i$/, "os"), w.replace(/e$/, "as"), w.replace(/e$/, "a"), w.replace(/i$/, "es"), w.replace(/zione$/, "ción")];
  return tries.find((t) => t.length > 3 && tongue(t) === "es" && (t === w || !isItalian(t)));
}

/** Todos los errores típicos de la frase, en el orden en que se leen. `ref`: la respuesta aceptada más parecida. */
export function typicalErrors(said: string, ref: string, accepted: readonly string[], ctx: TypicalCtx = {}): Typical[] {
  // «Sono la tosse» ante «Io ho la tosse»: el «io» que no hace falta corría las palabras de sitio y el error quedaba sin explicar.
  const subject = /^(?:io|tu|lui|lei|noi|voi|loro)$/, bare = wordsOf(ref), silent = subject.test(bare[0] ?? "") && bare.length === wordsOf(said).length + 1 && !wordsOf(said).some((w) => subject.test(w));
  const a = wordsOf(said), b = silent ? bare.slice(1) : bare, all = accepted.map(wordsOf), es = (ctx.es ?? "").toLowerCase().normalize("NFC"), out: Typical[] = [];
  if (!a.length || a.join(" ") === b.join(" ")) return out;
  const texts = all.map((x) => ` ${x.join(" ")} `), has = (...seq: string[]) => { const s = ` ${seq.join(" ")} `; return texts.some((t) => t.includes(s)); };
  const refHas = (re: RegExp) => b.some((w) => re.test(w)), right = ` ${b.join(" ")} `, mine = ` ${a.join(" ")} `;
  const names = new Set([...said.normalize("NFC").matchAll(/(?<=[\p{L},;'’] ?)\p{Lu}\p{L}+/gu)].map((m) => m[0].toLowerCase())), refNames = new Set([...ref.matchAll(/(?<=[\p{L},;'’] ?)\p{Lu}\p{L}+/gu)].map((m) => m[0].toLowerCase()));
  const pair = align(a, b), done = new Set<number>();
  /** La palabra de la respuesta en el lugar de a[i]. */
  const at = (i: number): string => (pair[i] >= 0 ? b[pair[i]] : "");
  const say = (kind: string, said_: string, from: number, to = from, want: string[] = []) => { const text = LABELLED.test(said_) || !LABEL[kind] ? said_ : `${LABEL[kind]}: ${said_}`; if (out.some((o) => o.text === text)) return; for (let i = from; i <= to; i++) done.add(i); out.push({ kind, text, of: a.slice(from, to + 1), want }); };
  /** Misma frase salvo una o dos palabras: solo ahí se puede decir «aquí va esta otra persona o este otro pronombre». */
  const near2 = a.length === b.length && a.filter((w, i) => w !== b[i]).length <= 2;
  /** Se le habla a alguien de usted: lo dice la consigna, o el español solo se entiende así («No piense…»). */
  const toUsted = /(?<!\p{L})usted(?!\p{L})/u.test(es) || personHint(ctx.es ?? "", accepted.length ? accepted : [ref]) === "(usted = Lei)";
  const inf = (w?: string) => !!w && isInfinitive(w);
  const esHas = (re: RegExp) => re.test(es);
  /** ¿Alguna respuesta trae esta palabra? Entonces no se le echa la culpa. */
  const anywhere = (w: string) => all.some((x) => x.includes(w));
  const verbs_ = (w: string) => /^(?:fate|fa|dà|dai|sale|vai)$/.test(w) || (!!ctx.verbs && !!verbIndex(ctx.verbs).get(w));
  /** Los nombres propios se muestran con su mayúscula. */
  const nm = (w: string) => (refNames.has(w) || names.has(w) ? cap(w) : w);
  /** Un sustantivo sin otra lectura («modulo»), o que la respuesta usa como sustantivo («la porta»). */
  const surelyNoun = (w: string): ReturnType<typeof nounOf> => { const n = /^(?:papa|bene|male)$/.test(w) && !anywhere(w) ? undefined : nounOf(w); return n && (!verbs_(w) || (/^\p{L}{5,}$/u.test(w) && all.some((x) => x.some((y, k) => y === w && DETS.has(x[k - 1] ?? ""))))) && !inf(w) && !NUMBER.has(w) && !/tré$/.test(w) && ((!isVerbForm(w) && !adjOf(w)) || all.some((x) => x.some((y, k) => y === w && k > 0 && (DETS.has(x[k - 1]) || POSS.test(x[k - 1]))))) ? n : undefined; };

  // --- 0. El mismo verbo en el otro pasado: «mangiavo» por «ho mangiato» (docs/loop/ronda-13-principiante.md, G1 e I1).
  // Si la más parecida es otra variante («dovetti dire»), se busca el otro pasado en las demás: «dovevo dire» por «ho dovuto dire» (ronda-17-profesor.md, I1).
  const swaps = tenseSwaps(a, b, ctx.verbs), other = swaps.length ? undefined : all.find((x) => { const [s] = tenseSwaps(a, x, ctx.verbs); return !!s && a.filter((w, i) => (i < s.said.from || i > s.said.to) && !x.includes(w)).length <= 1; });
  for (const s of other ? tenseSwaps(a, other, ctx.verbs) : swaps) if (!all.some((x) => verbGroups(x, ctx.verbs).some((g) => g.tense === s.said.tense && g.inf.some((v) => s.said.inf.includes(v))))) say("tense", tenseText(s), s.said.from, s.said.to, s.want.words);

  for (const t of lessonTraps(a, b, all, es, (w) => isVerbForm(w) || personsOf(w, ctx.verbs).length > 0)) if (t.kind !== "ordinal" || !/\d\s*[°º]/.test(said)) say(t.kind, t.text, t.from, t.to, t.want);

  // Las palabras cortas del español que más se cuelan. «Es mio figlio» salía como «puede ser otra forma de decirlo» (docs/loop/ronda-13-disenador.md, I1).
  for (let i = 0; i < a.length; i++) {
    if (a[i] === "es" && !anywhere("es")) say("spanish", "Palabra del español: «es» no es italiano. Se dice «è», con acento.", i, i, ["è"]);
    { const imp = spanishImperfect(a[i]); if (imp && !anywhere(a[i])) { const good = b.find((x) => x.slice(0, 3) === imp.inf.slice(0, 3) && x.slice(-2) === a[i].slice(-2)); say("spanish", `Palabra del español: «${a[i]}» sale de «${imp.es}». En italiano ese verbo es «${imp.inf}»${good ? `: «${good}»` : ""}.`, i, i, good ? [good] : []); } }
    if (a[i] === "tú") say("spanish", "Ortografía: «tú» no lleva tilde en italiano: «tu».", i, i, ["tu"]);
    if (a[i] === "mí") say("spanish", /^(?:di|a|da|per|con|su|in|tra|fra|secondo)$/.test(a[i - 1] ?? "") ? `Palabra del español: detrás de «${a[i - 1]}» se dice «me», no «mí».` : "Ortografía: «mí» no lleva tilde en italiano: «mi».", i, i, ["me", "mi"]);
  }

  for (let i = 0; i + 2 < a.length; i++) if (/^(?:fa|fanno|fare|far|faceva|facevano|farà|faranno|fatto)$/.test(a[i]) && /^(?:bene|male)$/.test(a[i + 1]) && /^(?:per|para)$/.test(a[i + 2]) && !has(a[i + 1], "per")) {
    const j = b.findIndex((y, k) => b[k - 1] === a[i + 1] && /^(?:a|ad|al|allo|alla|all'|ai|agli|alle)$/.test(y));
    if (j >= 0) say("prep", `Preposición: «fare ${a[i + 1]}» va con «a»: «${a[i]} ${a[i + 1]} ${b.slice(j, j + 2).join(" ").replace(/' /g, "'")}», no «${a.slice(i + 2, i + 5).join(" ")}».`, i + 2, i + 3, [b[j]]);
  }

  // «Stiamo sempre stati», «dove state stati»: «stato» es también el participio de «essere», y su auxiliar es «essere».
  for (let i = 0; i + 1 < a.length; i++) {
    let k = i + 1; while (/^(?:mai|già|sempre|ancora|non|più|anche)$/.test(a[k] ?? "")) k++;
    const p = ["sto", "stai", "sta", "stiamo", "state", "stanno"].indexOf(a[i]);
    if (p >= 0 && /^stat[oaie]$/.test(a[k] ?? "") && b.includes(PERSON.essere[p])) say("essere-stare", `«He estado» y «he sido» se dicen con «essere»: «${PERSON.essere[p]} ${a[k]}», no «${a[i]} ${a[k]}».`, i, i, [PERSON.essere[p]]);
  }

  // «Da chi sono?», «è da Kyoto»: el dueño y la ciudad van con «di»; «da» es el origen con «venire» (docs/loop/ronda-13-profesor.md, menor 2).
  for (let i = 0; i + 1 < a.length; i++) if (a[i] === "da" && has("di", a[i + 1]) && !has(...a.slice(Math.max(0, i - 1), i + 2))) {
    if (a[i + 1] === "chi" && !has("da", "chi") && a.some((w) => ESSERE.test(w))) say("prep", "Preposición: de quién es algo se pregunta con «di»: «di chi», no «da chi».", i, i, ["di"]);
    else if (ESSERE.test(a[i - 1] ?? "") && has(a[i - 1], "di", a[i + 1]) && refNames.has(a[i + 1])) say("prep", `Preposición: de qué ciudad es alguien se dice con «di»: «${a[i - 1]} di ${nm(a[i + 1])}». «Da» va con «venire»: «viene da ${nm(a[i + 1])}».`, i, i, ["di"]);
  }
  // --- 1. «Hay que» y «tener que»
  for (let i = 0; i < a.length; i++) {
    const [w, x, y] = [a[i], a[i + 1], a[i + 2]], hay = /^(?:c'(?:è|era)|ha|è)$/.test(w) ? 1 : w === "ci" && /^(?:sarà|sono|è|era|erano)$/.test(x ?? "") ? 2 : 0;
    if (hay && a[i + hay] === "che" && inf(a[i + hay + 1]) && !(w === "ha" && !/hay que|había que|habrá que/.test(es)) && !/ a che /.test(mine) && !has(w, ...a.slice(i + 1, i + hay + 2)) && (a[i - 1] !== "non" || /bisogn|occorr/.test(right))) {
      const good = b.find((r) => /^(?:bisogn|occorr)/.test(r)) ?? (/era/.test(a.slice(i, i + hay).join(" ")) ? "bisognava" : /sarà/.test(x) ? "bisognerà" : "bisogna");
      say("hay-que", `«Hay que» no se traduce palabra por palabra: «${a.slice(i, i + hay + 1).join(" ")}» no existe en italiano. Se dice «${good} ${a[i + hay + 1]}».`, i, i + hay, [good, "si", "deve", "è", "necessario"]);
    }
    if (/^(?:ho|hai|ha|abbiamo|avete|hanno|avevo|avevi|aveva|avevamo|avevate|avevano|tengo|tieni|tiene|teniamo|tenete|tengono)$/.test(w) && x === "che" && inf(y) && !/fare|vedere|dire/.test(y) && !done.has(i) && !has(w, x, y)) {
      const good = b.find((r) => /^(?:dev|dobb|dov)/.test(r));
      say("tener-que", `«Tener que» se dice con «dovere», sin «che»: «${good ?? "devo"} ${y}», no «${w} che ${y}».`, i, i + 1, good ? [good] : []);
    }
    if (/^(?:bisogn(?:a|ava|erà|erebbe))$/.test(w) && (x === "di" || x === "che") && inf(y)) say("hay-que", `Sobra «${x}»: después de «${w}» va el verbo sin nada en medio: «${w} ${y}».`, i + 1);
    else if (MODAL.test(w) && x === "di" && inf(y)) say("di-sobra", `Sobra «di»: después de «${w}» va el verbo sin preposición: «${w} ${y}».`, i + 1);
    else if (MODAL.test(w) && x && !inf(x) && isVerbForm(x) && !nounOf(x) && !adjOf(x) && !has(w, x) && !/^(?:e|ma)$/.test(a[i + 1])) {
      const good = verbForms(x)[0]?.inf;
      if (good && b.includes(good)) say("infinitive", `Forma del verbo: después de «${w}» el segundo verbo no cambia de persona: «${w} ${good}», no «${w} ${x}».`, i + 1, i + 1, [good]);
    }
    if (/^necessit(?:o|i|a|iamo|ate|ano)$/.test(w) && esHas(/necesit/) && !anywhere(w) && / bisogno | serv/.test(right)) say("bisogno", `«Necesitar» se dice «avere bisogno di»: «ho bisogno di…». «${cap(w)}» suena a traducción del español.`, i, i, b.filter((r) => AVERE.test(r) || /^(?:bisogno|d[ie]\p{L}*|mi|serv\p{L}+)$/u.test(r)));
  }

  // --- «Sta cenendo», «sta cena», «loro sono parlando»: lo que está pasando ahora (docs/loop/ronda-12-profesor.md, G1, I1 e I3)
  const isGer = (w?: string) => !!w && /^\p{L}{2,}[ae]ndo$/u.test(w) && !/^(?:quando|mando|comando|bando|mondo|prendo|vendo|rendo|spendo|attendo|scendo|intendo|difendo|dipendo|offendo|stupendo|tremendo|orrendo)$/.test(w);
  const now = all.find((x) => x.some((w, k) => STARE.test(w) && isGer(x[k + 1]))), nowAt = now ? now.findIndex((w, k) => STARE.test(w) && isGer(now[k + 1])) : -1;
  a.forEach((w, i) => {
    const fix = anywhere(w) ? undefined : gerundFix(w);
    if (fix && (!now || now.includes(fix.good))) { say("gerund", `Forma del verbo: el gerundio es «${fix.good}», no «${w}». ${GERUND_WHY(fix.inf, fix.good)}`, i, i, [fix.good]); return; }
    if (!now) return;
    const sta = now[nowAt], ger = now[nowAt + 1], next = a[i + 1];
    if (ESSERE.test(w) && isGer(next)) say("gerund", `Verbo equivocado: para lo que está pasando ahora se usa «stare», no «essere»: «${sta} ${ger}», no «${w} ${next}».`, i, i, [sta]);
    else if (STARE.test(w) && next && !isGer(next) && !has(w, next) && (inf(next) || isVerbForm(next) || verbs_(next)) && next.slice(0, 2) === ger.slice(0, 2)) say("gerund", `Forma del verbo: detrás de «${w}» va el gerundio, la forma en «-ando» o «-endo»: «${sta} ${ger}», no «${w} ${next}».`, i + 1, i + 1, [ger]);
  });

  // --- 2. Mandato negativo: «non» + una persona, donde la respuesta lleva el infinitivo
  const order = (x: string[]) => { const k = x.indexOf("non"); return k >= 0 && k <= 3 && !x.slice(0, k).some((w) => /^(?:io|tu|che|se)$/.test(w)) && (inf(x[k + 1]) || (CLITIC.test(x[k + 1] ?? "") && inf(x[k + 2]))); };
  const notAt = a.indexOf("non");
  if (notAt >= 0 && order(b) && (!es || /(?<!\p{L})no(?!\p{L})/iu.test(es))) {
    let k = notAt + 1;
    while (CLITIC.test(a[k] ?? "")) k++;
    const w = a[k] ?? "", own: Record<string, string> = { sii: "essere", sei: "essere", hai: "avere", abbi: "avere", "di'": "dire", di: "dire", dici: "dire", "fa'": "fare", fai: "fare", fa: "fare", "va'": "andare", vai: "andare", va: "andare", "sta'": "stare", stai: "stare", sta: "stare", "da'": "dare", dai: "dare", fallo: "farlo", dillo: "dirlo", dammi: "darmi", dirlo: "" };
    const hit = personsOf(w, ctx.verbs).find((h) => h.tense === "presente" && (h.person === 1 || (h.person === 2 && h.inf.endsWith("are"))));
    const good = own[w] ?? hit?.inf;
    if (good && !/^(?:dovere|potere|volere|sapere)$/.test(good) && !inf(w) && !has("non", ...a.slice(notAt + 1, k + 1))) say("neg-imp", `Mandato negativo: para decirle a un amigo que no haga algo va «non» y el verbo como en el diccionario: «${join("non", ...a.slice(notAt + 1, k), good)}», no «${join("non", ...a.slice(notAt + 1, k + 1))}».`, k, k, b.filter((x) => inf(x)));
  }

  // --- 3. Determinante y sustantivo: género, número y forma ante vocal o «s» + consonante
  /** «quella bella casa» si la respuesta lo dice así; si no, solo el determinante: «della … altezza». */
  const whole = (good: string, i: number, k: number) => (k === i + 1 || has(good, ...a.slice(i + 1, k + 1)) ? join(good, ...a.slice(i + 1, k + 1)) : `${good} … ${a[k]}`);
  for (let i = 0; i + 1 < a.length; i++) {
    const w = a[i], d = DETS.get(w);
    if (/^(?:ogni|qualche|qualsiasi|qualunque)$/.test(w)) {
      const n = surelyNoun(a[i + 1]);
      if (n?.n === "p" && !has(w, a[i + 1]) && !isVerbForm(a[i + 1])) { const one = inflect(a[i + 1], (n.g === "m" ? "M" : "F") + "s"); if (one) say("agr", `Concordancia: después de «${w}» va siempre el singular: «${w} ${one}», no «${a[i + 1]}».`, i + 1, i + 1, [one]); }
      continue;
    }
    const num = NUMBER.get(w);
    if (num && num > 1 && !/^(?:le|alle|dalle|delle|nelle|sulle|e|numero|pagina)$/.test(a[i - 1] ?? "")) {
      const n = surelyNoun(a[i + 1]);
      if (n?.n === "s" && !has(w, a[i + 1])) { const many = inflect(a[i + 1], (n.g === "m" ? "M" : "F") + "p"); if (many && many !== a[i + 1] && b.includes(many)) say("agr", `Concordancia: con «${w}» va el plural: «${w} ${many}», no «${a[i + 1]}».`, i + 1, i + 1, [many]); }
      continue;
    }
    if (!d || /^cost(?:e|en|an)$/.test(a[i + 1])) continue;   // «quanto coste» es el «cueste» del español, no el plural de «costa»
    // Entre el determinante y el sustantivo puede ir un posesivo o un adjetivo: «le tue mani», «un buon amico».
    let k = i + 1;
    while (k < a.length - 1 && k < i + 3 && !surelyNoun(a[k]) && (POSS.test(a[k]) || (adjOf(a[k]) && !isVerbForm(a[k])) || /^(?:buon|bel|bei|begli|gran|san)$/.test(a[k])) && surelyNoun(a[k + 1])) k++;
    const word = a[k], n = surelyNoun(word), next = a[i + 1];
    const accHas = all.some((x) => x.some((y, j) => y === word && j > 0 && (DETS.has(x[j - 1]) || POSS.test(x[j - 1]))));
    if (d.stem === "tutt" && k === i + 1) continue;   // «siamo tutti scimmie»
    const pronoun = /^(?:lo|la|le|gli|l'|i)$/.test(w) && isVerbForm(next) && !accHas;
    if (d.set === "four" && /^(?:molto|tanto|troppo|poco|quanto|tutto)$/.test(w) && k > i + 1) continue;   // «molto bella donna»
    if (/^(?:questo|quello|tutto|altro|stesso)$/.test(w) && !accHas) continue;
    if (n && !pronoun && !has(w, next) && !(d.set === "def" && w === "le" && /^or[ae]$/.test(word))) {
      const wrongG = !!d.g && d.g !== n.g, wrongN = !!n.n && n.n !== d.n;
      const good = wrongG || wrongN ? determiner(d, n.g, wrongN && !wrongG && !b.includes(word) ? d.n : n.n ?? d.n, next) : undefined;
      if (wrongG && good && good !== w) { say("agr", `Concordancia: «${word}» es ${KIND(n.g, n.n)}: «${whole(good, i, k)}», no «${join(...a.slice(i, k + 1))}».`, i, i, [good, at(i)]); continue; }
      if (wrongN) {
        const other = inflect(word, (n.g === "m" ? "M" : "F") + d.n);
        if (other && other !== word && b.includes(other)) { say("agr", `Concordancia: «${w}» es ${d.n === "p" ? "plural" : "singular"}, así que va «${other}», no «${word}».`, k, k, [other]); continue; }
        if (good && b.includes(word) && b.includes(good)) { say("agr", `Concordancia: «${word}» es ${KIND(n.g, n.n)}: «${whole(good, i, k)}», no «${join(...a.slice(i, k + 1))}».`, i, i, [good, at(i)]); continue; }
      }
    }
    // «Quel studente», «sui alberi», «al aeroporto»: el género está bien y falla la forma.
    if (d.set !== "four" && !(w === "dai" && /^(?:mi|ti|ci|gli|le|lo|la|li|ne|tu|non)$/.test(a[i - 1] ?? "")) && !(/^un'?$/.test(w) && EITHER_PERSON.test(next)) && !(next === "uno" && b.includes("primo")) && !GROUPS.at(-1)!.some(([m]) => m === next) && !(d.set === "un" && DETS.has(a[i - 1] ?? "")) && !(nounOf(next) && d.g && nounOf(next)!.g !== d.g) && w !== "una" && w !== "quella" && !/^(?:lo|gli|la|l'|uno|quello)$/.test(d.set === "def" && !d.prep ? w : "") && !has(w, next)) {
      const good = d.g ? determiner(d, d.g, d.n, next) : undefined, sure = next !== "che" && !!nounOf(next) || !!adjOf(next) || (next !== "che" && has(good ?? "", next));
      if (good && good !== w && sure && (!/^(?:quello|uno|quelli)$/.test(w) || (!isVerbForm(next) && !!nounOf(next)) || has(good, next)) && !(d.g === "f" && !has(good, next)) && !/^i[aeou]/.test(next))
        say(d.set === "quel" ? "demo" : "allomorph", `Artículo: delante de «${next}» (${fits(next) === "v" ? "empieza por vocal" : fits(next) === "l" ? "empieza por s + consonante, z, gn o ps" : "empieza por consonante simple"}) va «${good}», no «${w}»: «${join(good, next)}».`, i, i, [good]);
    }
  }
  // «Quanto clienti»: «cliente» vale para él y para ella, y sin género no se decía nada (docs/loop/ronda-17-profesor.md, menor 11).
  for (let i = 0; i + 1 < a.length; i++) {
    const [w, next] = [a[i], a[i + 1]], d = DETS.get(w), r = at(i), rd = DETS.get(r), n = new Set(tagsOf(next).filter((x) => /^[MF]/.test(x)).map((x) => x[1]));
    if (d?.stem && rd?.stem === d.stem && r !== w && rd.n !== d.n && n.size === 1 && [...n][0] === rd.n && b[pair[i] + 1] === next && !anywhere(w) && !done.has(i) && !nounOf(next)) say("agr", `Concordancia: «${next}» es ${rd.n === "p" ? "plural" : "singular"}: «${r} ${next}», no «${w} ${next}».`, i, i, [r]);
    // «Dei immagini»: el diccionario trae la palabra con dos géneros; la respuesta dice cuál. Con personas («gli insegnanti», «le insegnanti») valen los dos.
    else if (d && rd && d.set !== "four" && rd.set === d.set && rd.prep === d.prep && rd.g && d.g && rd.g !== d.g && rd.n === d.n && n.size && !nounOf(next) && !EITHER_PERSON.test(next) && !/(?:ist[aie]|ant[ei]|ent[ei]|collegh?[aie]|nipot[ei]|giovan[ei]|coniug[ei])$/.test(next) && b[pair[i] + 1] === next && !anywhere(w) && !done.has(i)) say("agr", `Concordancia: aquí «${next}» es ${KIND(rd.g, rd.n)}: «${join(r, next)}», no «${join(w, next)}».`, i, i, [r]);
  }
  for (let i = 0; i + 1 < a.length; i++) {
    const [w, next] = [a[i], a[i + 1]];
    // «Una buon iniziativa» (docs/loop/ronda-17-profesor.md, menor 10).
    if (/^(?:buon|bel|quel)$/.test(w) && nounOf(next)?.g === "f" && nounOf(next)?.n !== "p" && !isVerbForm(next) && !has(w, next) && !done.has(i) && b.includes(next)) { const f = { buon: "buona", bel: "bella", quel: "quella" }[w]!; say("agr", `Concordancia: «${next}» es femenino: «${f} ${next}», no «${w} ${next}».`, i, i, [f, at(i)]); continue; }
    if (/^(?:buono|bello|belli)$/.test(w) && !has(w, next) && fits(next) !== "l") {
      const good = w === "buono" ? "buon" : fits(next) === "v" ? (w === "bello" ? "bell'" : "begli") : w === "bello" ? "bel" : "bei", n = inf(next) ? undefined : nounOf(next);
      if (n?.g === "m" && (has(good, next) || (/^(?:un|il|dei|i|che|del)$/.test(a[i - 1] ?? "") && !isVerbForm(next)))) say("allomorph", `Forma corta: delante de «${next}», «${w}» se vuelve «${good}»: «${join(good, next)}».`, i, i, [good]);
      else if (n?.g === "f" && w !== "belli" && !isVerbForm(next)) { const f = w === "buono" ? "buona" : "bella"; say("agr", `Concordancia: «${next}» es femenino: «${f} ${next}», no «${w} ${next}».`, i, i, [f]); }
    }
  }
  // --- 4. Adjetivo o participio con su sujeto
  for (let i = 0; i < a.length; i++) {
    if (!(ESSERE.test(a[i]) || /^(?:sembr[aio]|sembrano|divent\p{L}+|rest[ao]|rimane)$/u.test(a[i])) || a[i] === "c'è" || (a[i] === "sei" && (/^(?:l|all|dall|dell|nell|sull)e$|^(?:ore|numero|per|da|in|ogni)$/.test(a[i - 1] ?? "") || nounOf(a[i + 1] ?? "")?.n === "p"))) continue;
    let k = i + 1;
    while (ADV.test(a[k] ?? "")) k++;
    const w = a[k], adj = w ? adjOf(w) : undefined, r = b.find((x) => x !== w && !a.includes(x) && adjOf(x) && x.slice(0, -1).replace(/h$/, "") === (w ?? "").slice(0, -1).replace(/h$/, "") && x.length > 3);
    if (!w || !adj || FIXED.test(w) || anywhere(w) || (nounOf(w) && !r)) continue;
    const subject = subjectBefore(a, i), plural = /^(?:siamo|siete|eravamo|eravate|erano|saremo|sarete|saranno|sembrano)$/.test(a[i]);
    const g = subject?.g, n = subject?.n ?? (plural ? "p" : /^(?:sei|è|ero|eri|era|sarò|sarai|sarà|sembra)$/.test(a[i]) && a[i - 1] !== "si" ? "s" : undefined);
    const badG = !!g && !!adj.g && g !== adj.g, badN = !!n && !!adj.n && n !== adj.n;
    const kind = "agr-essere";
    if ((badG || badN) && (subject?.sure || r)) {
      const good = r ?? inflect(w, adj.kind + (g ?? adj.g ?? "m") + (n ?? adj.n ?? "s"));
      if (good && good !== w) {
        const goodAdj = adjOf(good);
        if ((!g || !goodAdj?.g || goodAdj.g === g) && (!n || !goodAdj?.n || goodAdj.n === n)) { say(kind, subject ? `Concordancia: «${good}» concuerda con «${subject.word}», que es ${subject.word === "noi" || subject.word === "voi" ? "plural" : badN && !badG && n !== "p" ? "singular" : KIND(g ?? "m", n)}: no «${w}».` : `Concordancia: «${a[i]}» habla de ${n === "p" ? "varias personas o cosas: va el plural" : "una sola persona o cosa: va el singular"}, «${good}», no «${w}».`, k, k, [good]); continue; }
      }
    }
    // «Ella», «nosotras» o una respuesta que solo admite el femenino: lo pide la consigna.
    if (r && es && !subject && !a.slice(0, i).some((x, k) => (nounOf(x) && !/^(?:oggi|ieri)$/.test(x)) || (DETS.get(x)?.set === "def" && k + 1 < i && !CLITIC.test(a[k + 1])))) {
      const want = adjOf(r);
      if (want?.g === "f" && adj.g === "m" && want.n === adj.n) {
        const who = femaleWord(es);
        if (who) say(kind, `Concordancia: «${r}», no «${w}»: la consigna dice «${who}», en femenino, y con «essere» esta palabra concuerda.`, k, k, [r]);
      } else if (want?.g === "m" && adj.g === "f" && want.n === adj.n && MALE.test(es)) say(kind, `Concordancia: «${r}», no «${w}»: la consigna dice «${MALE.exec(es)![0]}», y con «essere» esta palabra concuerda.`, k, k, [r]);
    }
  }
  // Un adjetivo pegado a su sustantivo: «cibo egiziana», «le rose rossi».
  for (let i = 1; i < a.length; i++) {
    const w = a[i], n = surelyNoun(a[i - 1]), adj = adjOf(w), r = at(i);
    if (!n || !adj || done.has(i) || FIXED.test(w) || nounOf(w)?.g || !adjOf(r) || r === w || r.slice(0, -1).replace(/h$/, "") !== w.slice(0, -1).replace(/h$/, "") || anywhere(w) || !b.includes(a[i - 1]) || !new RegExp(`${a[i - 1]}\\s+${w}`, "iu").test(said.normalize("NFC"))) continue;
    const g = adjOf(r)!;
    if ((adj.g && adj.g !== n.g && (!g.g || g.g === n.g)) || (adj.n && n.n && adj.n !== n.n && (!g.n || g.n === n.n))) say("agr", `Concordancia: «${r}» concuerda con «${a[i - 1]}», que es ${KIND(n.g, n.n)}: no «${w}».`, i, i, [r]);
  }
  // --- 5. Pronombre de objeto y participio: «li ho visti», «l'ho vista»
  const CLIT_ES: Record<string, string> = { lo: "«lo» (él o una cosa masculina)", la: "«la» (ella o una cosa femenina)", li: "«los»", le: "«las», o «a ella»", gli: "«le» o «les» (a él, a ellos)" };
  const HAVE = "ho|hai|ha|abbiamo|avete|hanno|avevo|avevi|aveva|avevamo|avevate|avevano";
  for (let i = 0; i + 2 < a.length; i++) {
    const [c, h, p] = [a[i], a[i + 1], a[i + 2]];
    if (!/^(?:lo|la|li|le|l'|gli)$/.test(c) || !new RegExp(`^(?:${HAVE})$`).test(h) || adjOf(p)?.kind === undefined && !/[ts][oaie]$/.test(p)) continue;
    const j = b.findIndex((x, k) => /^(?:lo|la|li|le|l')$/.test(x) && b[k + 1] === h || (x === "l'" && b[k + 1] === h)), rc = j >= 0 ? b[j] : "", rp = j >= 0 ? b[j + 2] ?? "" : "";
    const samePart = rp.slice(0, -1) === p.slice(0, -1);
    const direct = rp.at(-1) === ({ lo: "o", la: "a", li: "i", le: "e" } as Record<string, string>)[rc];   // «le ho chiesto» es «a ella»: ahí no concuerda
    if (rc && direct && rc !== c && c !== "l'" && rc !== "l'" && samePart && !texts.some((t) => t.includes(` ${c} ${h} `))) { say("pronoun", `Pronombre: va «${rc}», que es ${CLIT_ES[rc]}, y el participio termina igual: «${rc} ${h} ${rp}». «${cap(c)}» es ${CLIT_ES[c]}.`, i, i + 2, [rc, rp]); continue; }
    if (rc === c && samePart && rp !== p && !has(c, h, p)) say("agr-clitic", c === "l'" ? `Participio: aquí «l'» es «${rp.endsWith("a") ? "la" : "lo"}» y el participio termina igual: «l'${h} ${rp}», no «${p}».` : `Participio: con «${c}» delante, el participio termina igual que el pronombre: «${c} ${h} ${rp}», no «${p}».`, i + 2, i + 2, [rp]);
    else if (c === "li" && /o$/.test(p) && !rc) { const good = p.slice(0, -1) + "i"; if (adjOf(good) && !has(c, h, p)) say("agr-clitic", `Participio: con «li» delante, el participio termina igual que el pronombre: «li ${h} ${good}», no «${p}».`, i + 2); }
  }
  for (let i = 0; i < a.length; i++) {
    const [w, r] = [a[i], at(i)];
    if (!near2 || done.has(i) || w === r || !/^(?:lo|la|li|le|gli|mi|ti|ci|vi)$/.test(w) || !/^(?:lo|la|li|le|gli|mi|ti|ci|vi)$/.test(r) || a[i + 1] !== b[pair[i] + 1] || !a[i + 1] || nounOf(a[i + 1]) && !isVerbForm(a[i + 1]) || has(w, a[i + 1])) continue;
    if (r === "vi" && w === "ci" && /^(?:è|era|sono|erano)$/.test(a[i + 1])) continue;   // «vi è» es «hay», no «os»
    if ((w === "vi" && /^[lg]/.test(r)) || (r === "vi" && /^[lg]/.test(w))) continue;   // «los» y «les» también son «ustedes»
    if (w === "gli" && r === "le" && !TOPICS.female.test(es)) continue;
    if (w === "le" && r === "gli" && !/(?<!\p{L})(?:él|ellos|padre|hermano|hijo|abuelo)(?!\p{L})/iu.test(es)) continue;
    const who: Record<string, string> = { ...CLIT_ES, le: r === "gli" || w === "gli" || !/^(?:lo|la|li|le)$/.test(r === "le" ? w : r) ? (/(?<!\p{L})(?:ella|señora|mamá|madre)(?!\p{L})/iu.test(es) ? "«a ella»" : "«a ella» o «a usted»") : r === "le" || w === "le" ? (/(?<!\p{L})las(?!\p{L})/u.test(es) ? "«las»" : /(?<!\p{L})(?:ella|señora|mamá|madre)(?!\p{L})/iu.test(es) ? "«a ella»" : "«a ella» o «a usted»") : CLIT_ES.le, mi: "«me»", ti: "«te»", ci: "«nos»", vi: "«os» o «les», de «voi»" };
    if (esHas(/./) && !(w === "vi" && /^(?:è|sono|era|erano|sarà|saranno)$/.test(a[i + 1] ?? ""))) say("pronoun", `Pronombre: va «${r}», que es ${who[r]}. «${cap(w)}» es ${who[w]}.`, i, i, [r]);
  }
  // «Me piace»: «a me piace» sí es italiano, por eso hay que mirar lo que va delante.
  for (let i = 0; i < a.length; i++) {
    const [p, w, x] = [a[i - 1] ?? "", a[i], a[i + 1] ?? ""];
    if (/^(?:me|te)$/.test(w) && !/^(?:a|per|di|con|da|su|tra|fra|secondo|come|e|o|che|anche|solo|senza|verso|in)$/.test(p) && (isVerbForm(x) || personsOf(x, ctx.verbs).length > 0) && !texts.some((t) => new RegExp(`(?<! (?:a|per|di|con|da|secondo|e|come)) ${w} ${x} `).test(t))) { const own = `${w[0]}i`, to = otherClitic(own, [right, ...texts]); say("pron-es", to ? clearPerson(w, to, x) : `Pronombre: del español sale «${w}», pero en italiano es «${own}»: «${own} ${x}».`, i, i, [to ?? own]); }
    if (/^(?:per|con|di|a|da|su|tra|fra)$/.test(p) && w === "egli") say("pron-es", `Pronombre: detrás de «${p}» va «lui», no «egli».`, i, i, ["lui"]);
    // «In dove posso trovare…?» y «voliamo sapere» (docs/loop/ronda-18-profesor.md, I2 y menor 1).
    if (w === "in" && /^dov(?:e|'|’|'è|’è)?$/.test(x) && !has("in", "dove")) say("in-dove", "Sobra «in»: «dónde» y «en dónde» se dicen solo «dove».", i);
    if (/^(?:voliamo|volliamo|volate|vollete|volgliamo)$/.test(w) && (b.includes("vogliamo") || b.includes("volete"))) say("volare", `Forma del verbo: ${w === "voliamo" || w === "volate" ? `«${w}» es de «volare» (volar)` : `«${w}» no existe`}. «Querer» es «volere»: «${/ate|ete/.test(w) ? "volete" : "vogliamo"}».`, i, i, [/ate|ete/.test(w) ? "volete" : "vogliamo"]);
    if (/^(?:me|te|lui|lei|noi|voi|loro)$/.test(w) && p === "a" && CLITIC.test(a[i + 1] === "non" ? a[i + 2] ?? "" : x) && /^(?:piac|manc)/.test(a[i + 1] === "non" ? a[i + 3] ?? "" : a[i + 2] ?? "") && !texts.some((t) => t.includes(` a ${w} ${x === "non" ? `non ${a[i + 2]}` : x} `))) { const c = a[i + 1] === "non" ? i + 2 : i + 1; say("doble", `Sobra «${a[c]}»: en italiano se dice «a ${w}» o «${a[c]}», pero no los dos juntos.`, c); }
  }
  // «Lei manca»: a quién le falta va con «a» o con el pronombre.
  if (/^(?:lui|lei)$/.test(a[0]) && /^(?:manca|mancano|piace|piacciono)$/.test(a[1] ?? "") && !/^(?:a|al|alla|ai|agli|alle)$/.test(a[2] ?? "") && / (?:a l[ue]i|gli|le) (?:non |gli |le )?(?:manc|piac)/.test(right) && !texts.some((t) => t.startsWith(` ${a[0]} ${a[1]} `))) say("mancare", `Falta la preposición «a»: la persona no es el sujeto de «${a[1]}». Va «a ${a[0]} ${a[1]}» o «${a[0] === "lui" ? "gli" : "le"} ${a[1]}».`, 0, 0, ["a", "gli", "le", a[0]]);

  // «Manco i miei genitori», «ti manco» por «te extraño»: la frase española con las personas al revés (docs/loop/ronda-09-profesor.md, G3 e I5).
  const MANC = /^manc(?:o|hi|a|hiamo|ate|ano)$/, v = a.findIndex((w) => MANC.test(w));
  if (v >= 0 && /extrañ|de menos|falt/.test(es) && !out.some((o) => o.kind === "mancare")) {
    const WHO: Record<string, string> = { mi: "1", me: "1", ti: "2", te: "2", ci: "4", noi: "4", vi: "5", voi: "5", gli: "3", le: "3", lui: "3", lei: "3", loro: "3" };
    /** Quién extraña: «mi manca», «a me manca», «a Maria manca». */
    const misses = (x: readonly string[], names_: boolean): string[] => { const k = x.findIndex((w) => MANC.test(w)); return k < 0 ? [] : x.flatMap((w, j) => (j < k && CLITIC.test(w) && WHO[w] ? [WHO[w]] : /^(?:a|ad|al|allo|alla|all'|ai|agli|alle)$/.test(w) ? (w === "a" && WHO[x[j + 1]] ? [WHO[x[j + 1]]] : names_ ? ["3"] : []) : [])); };
    const want = new Set(all.flatMap((x) => misses(x, /extrañ/.test(es)))), got = misses(a, true), next = a[v + 1] ?? "", d = DETS.get(next), n = nounOf(a[v + 2] ?? "")?.n ?? d?.n;
    if (want.size && !got.some((x) => want.has(x))) say("mancare", "las personas quedaron al revés, como en español. Con «mancare» el sujeto es quien no está o lo que falta, y a quien le falta va con «mi, ti, gli, le, ci, vi». «Extraño a mis padres» es «mis padres me faltan»: «mi mancano i miei genitori».", 0, v, b.slice(0, b.findIndex((w) => MANC.test(w)) + 1));
    else if (d?.set === "def" && !d.prep && !has(a[v], next) && !/ (?:e|ed|o) /.test(` ${a.slice(v).join(" ")} `)) {
      if (a[v] === "manca" && (d.n === "p" && n === "p")) say("mancare", `Concordancia: son varios los que faltan: «mancano ${next}…», no «manca ${next}…».`, v, v, ["mancano"]);
      else if (a[v] === "mancano" && d.n === "s") say("mancare", `Concordancia: es uno solo el que falta: «manca ${next}…», no «mancano ${next}…».`, v, v, ["manca"]);
    }
  }
  // «Mi fa male i denti»: el verbo concuerda con lo que duele (docs/loop/ronda-10-principiante.md, I1).
  for (let i = 0; i + 2 < a.length; i++) {
    const d = DETS.get(a[i + 2]);
    if (a[i + 1] !== "male" || !/^f(?:a|anno)$/.test(a[i]) || d?.set !== "def" || d.prep || has(a[i], "male", a[i + 2]) || / (?:e|ed|o) /.test(` ${a.slice(i + 2).join(" ")} `)) continue;
    if (a[i] === "fa" && d.n === "p") say("male", `Concordancia: duelen varios: «fanno male ${a[i + 2]}…», no «fa male ${a[i + 2]}…».`, i, i, ["fanno"]);
    else if (a[i] === "fanno" && d.n === "s") say("male", `Concordancia: duele uno solo: «fa male ${a[i + 2]}…», no «fanno male ${a[i + 2]}…».`, i, i, ["fa"]);
  }
  // «Davanti la casa»: a la palabra de lugar le falta su preposición.
  for (let i = 0; i + 1 < a.length; i++) {
    const w = a[i], d = DETS.get(a[i + 1]), r = b[b.indexOf(w) + 1] ?? "", p = /^lontan[oaie]$/.test(w) ? "da" : "a";
    if ((/^(?:davanti|accanto|fronte)$/.test(w) || /^(?:vicino|lontan[oaie])$/.test(w)) && d?.set === "def" && !d.prep && b.includes(w) && DETS.get(r)?.prep === p && !has(w, a[i + 1])) say("prep", `Falta la preposición «${p}»: «${w}» la lleva siempre: «${w} ${r}».`, i, i + 1, [r]);
  }

  // --- 6. Avere, essere, stare, tenere y «hay»
  for (let i = 0; i < a.length; i++) {
    const [w, next, r] = [a[i], a[i + 1] ?? "", at(i)];
    if (done.has(i)) continue;
    const have = b.find((x) => AVERE.test(x) && !a.includes(x)), be = b.find((x) => ESSERE.test(x) && !a.includes(x) && x !== "c'è");
    if (TENERE.test(w) && esHas(/t[ei]e?n|tuv/) && !a.some((x) => /^(?:man[oi]|tasc[ah]e?|tasche|bracci[oa]|bocca|testa|stretto)$/.test(x)) && have && !anywhere(w)) { say("tenere", `«Tener» casi siempre es «avere»: «${have}», no «${w}». «Tenere» es sujetar o guardar algo.`, i, i, [have]); continue; }
    let j = i + 1; while (ADV.test(a[j] ?? "") || a[j] === "solo") j++;
    const after = a[j] ?? "";
    if (ESSERE.test(w) && have && ((/^(?:fame|sete|sonno|fretta|paura|freddo|caldo|ragione|torto|voglia|bisogno)$/.test(after) && b.includes(after)) || (/^ann[oi]$/.test(a[j + 1] ?? "") && NUMBER.has(after) || (after === "vent'anni")) && /ann/.test(right)) && !anywhere(w)) { say("essere-avere", /ann/.test(`${after}${a[j + 1] ?? ""}`) ? `La edad se dice con «avere»: «${have} … anni», no «${w}».` : `«Tener ${({ fame: "hambre", sete: "sed", sonno: "sueño", fretta: "prisa", paura: "miedo", freddo: "frío", caldo: "calor", ragione: "razón", torto: "culpa", voglia: "ganas", bisogno: "necesidad" } as Record<string, string>)[after]}» va con «avere»: «${have} ${after}», no «${w} ${after}».`, i, i, [have]); continue; }
    if (STARE.test(w) && be && adjOf(after) && !FIXED.test(after) && !/^(?:nascost|chius|apert|appoggiat|piantat|attent|zitt|ferm|calm|tranquill|comod|sol|sedut|buon|bell|brav|strett|larg|bene|male|meglio|peggio|per|pront|simpatic|antipatic|sdraiat|insieme|vicin|fermo)/.test(after) && !anywhere(w) && !texts.some((t) => /  ?sta/.test(t))) { say("essere-stare", `«${cap(w)}» no va aquí: cómo es o cómo está alguien o algo se dice con «essere»: «${join(be, ...a.slice(i + 1, j + 1))}». «Stare» se usa con «bene» y «male», y para lo que está pasando (sto mangiando).`, i, i, [be]); continue; }
    if (STARE.test(w) && be && (/^(?:d'accordo|incinta|buio)$/.test(after) || (after === "in" && /^(?:partenza|ritardo|anticipo|orario|vacanza|servizio)$/.test(a[j + 1] ?? ""))) && b.includes(after) && b.includes(be) && !anywhere(w) && a[j + 1] === b[b.indexOf(after) + 1]) { say("essere-stare", `Verbo equivocado: aquí va «essere», no «stare»: «${be} ${after}».`, i, i, [be]); continue; }
    const st = b.find((x) => STARE.test(x) && !a.includes(x));
    if (ESSERE.test(w) && st && /^(?:bene|male|meglio|peggio)$/.test(after) && b.includes(after) && !anywhere(w)) { say("essere-stare", `Cómo está alguien de salud o de ánimo se dice con «stare»: «${st} ${after}», no «${w} ${after}».`, i, i, [st]); continue; }
    if (/^(?:è|com'è)$/.test(w) && /cómo está/.test(es) && / come sta /.test(right) && !anywhere(w)) { say("essere-stare", "«¿Cómo está?» se dice «come sta?». «Com'è?» pregunta cómo es.", i, i, ["sta", "come"]); continue; }
    // «Hay»: «è un gatto», «ha un bar», «aveva un giardino»
    const c = b.find((x) => /^c'(?:è|era|erano)$/.test(x)) ?? (/ ci (?:sono|erano|sarà|saranno) /.exec(right)?.[0].trim()) ?? ["c'è", "ci sono", "c'era", "c'erano"].find((x) => has(...x.split(" "), next));
    if (c && !/ (?:c'|ci |vi |v')/.test(mine) && /^(?:è|sono|era|erano|ha|hanno|aveva|avevano)$/.test(w) && has(...c.split(" "), next) && !nounOf(a[i - 1] ?? "") && !names.has(a[i - 1] ?? "") && !/^(?:lui|lei|chi|io|loro)$/.test(a[i - 1] ?? "") && !(i === 1 && refNames.has(a[0])) && /(?<!\p{L})(?:hay|había|hubo|habrá|érase)(?!\p{L})/u.test(es) && !anywhere(w)) { say("hay", `«Hay» o «había» se dice con «ci» y «essere»: «${c}», no «${w}».`, i, i, ["ci", ...c.split(" ")]); continue; }
    if (/^c'era(?:no)?$/.test(w) && /(?<!\p{L})(?:hubo|habido)(?!\p{L})/u.test(es) && / (?:c'è|ci sono) stat[oaie] /.test(right) && !texts.some((t) => t.includes(" c'era"))) { say("hay-avere", `«${cap(w)}» es «había». Para algo que pasó («hubo», «ha habido») va «${/ (?:c'è|ci sono) stat[oaie] /.exec(right)![0].trim()}».`, i, i, ["ci", "c'è", "sono", "stato", "stata", "stati", "state"]); continue; }
    // La misma frase con una sola palabra cambiada (barrido automático de la ronda 11: 6162 respuestas estropeadas a propósito).
    if (a.length === b.length && r && a.every((x, k) => (k === i) === (x !== b[k])) && !has(...[a[i - 1], w, a[i + 1]].filter(Boolean))) {
      const prev = a[i - 1] ?? "", stem = w.slice(0, -1) === r.slice(0, -1) && w.length > 3, det = [a[i - 1], a[i - 2]].map((x) => DETS.get(x ?? "")).find((d) => d?.g && d.n);
      const past = adjOf(after)?.kind === "P" || /[aiu]t[oaie]$/.test(after) || a.slice(i + 1, j).some((x) => /^stat[oaie]$/.test(x)),   // «hai mai stato in Asia»: «stato» se salta como adverbio
        both = /^(?:cominciat|iniziat|finit|vissut|cors|saltat|salit|sces|piovut|nevicat|cambiat|passat|continuat|aumentat|diminuit|migliorat|peggiorat|terminat|dovut|potut|volut|suonat|volat)[oaie]$/.test(after);   // con los dos auxiliares
      if (AVERE.test(w) && ESSERE.test(r) && r !== "c'è" && !past) { say("essere-avere", prev === "ci" ? `«Hay» se dice con «essere»: «ci ${r}», no «ci ${w}».` : `«Ser» y «estar» son «essere»: «${r}», no «${w}», que es de «avere» (tener).`, i, i, [r]); continue; }
      if (ESSERE.test(w) && w !== "c'è" && AVERE.test(r) && adjOf(after)?.kind === "P" && !both) { say("aux", `Auxiliar: «${after}» forma el pasado con «avere»: «${r} ${after}», no «${w} ${after}».`, i, i, [r]); continue; }
      if (ESSERE.test(w) && w !== "c'è" && AVERE.test(r) && !past && esHas(/ten[egí]|tien|tuv/)) { say("essere-avere", `«Tener» es «avere»: «${r}», no «${w}», que es de «essere» (ser).`, i, i, [r]); continue; }
      if (ESSERE.test(w) && STARE.test(r) && next === "per") { say("stare-per", `Verbo equivocado: «estar a punto de» es «stare per»: «${r} per», no «${w} per».`, i, i, [r]); continue; }
      if (ESSERE.test(w) && STARE.test(r) && prev === "come") { say("essere-stare", `Cómo está alguien se pregunta con «stare»: «come ${r}?». «Come ${w}?» pregunta cómo es.`, i, i, [r]); continue; }
      if (w === "il" && r === "lo" && (isVerbForm(next) || personsOf(next, ctx.verbs).length > 0)) { say("pronoun", `Pronombre: delante del verbo va «lo». «Il» es el artículo («el»).`, i, i, [r]); continue; }
      if (stem && (/^(?:fame|sete|sonno|fretta|paura|ragione|torto|voglia|bisogno|attenzione|fianco|fronte|fondo|improvviso|all'improvviso)$/.test(r) || (r === "conto" && /^rend|^res/.test(prev)) || (/^(?:come|bene|male|meno)$/.test(r) && !nounOf(prev)))) { say("fixed", `Expresión: aquí esta palabra no cambia nunca: «${r}», no «${w}».`, i, i, [r]); continue; }
      if (/^(?:alle|dalle)$/.test(r) && /^(?:alla|alli|al|dalla|dal|dalli)$/.test(w) && NUMBER.has(next) && next !== "una") { say("allomorph", `Preposición y artículo: con las horas va «${r}», en plural: «${r} ${next}».`, i, i, [r]); continue; }
      if (stem && /^(?:prim|second|terz|quart|quint|sest|settim|ottav|decim)[oa]$/.test(r) && nounOf(next)) { say("agr", `Concordancia: «${r}» va con «${next}», que es ${KIND(nounOf(next)!.g, "s")}: no «${w}».`, i, i, [r]); continue; }
      if (/^cost(?:e|en|an|as)$/.test(w) && /^costa(?:no)?$/.test(r)) { say("agr", `Conjugación de «costare»: con una cosa va «costa»; con varias, «costano». «${w}» no es ninguna de las dos.`, i, i, [r]); continue; }
      if (stem && det && plain(w) !== plain(r) && nounOf(r) && adjOf(r)?.kind !== "A" && !(isVerbForm(r) && /^(?:lo|la|le|li|gli)$/.test(prev)) && (nounOf(r)!.n ?? det.n) === det.n && !(w === "pesco" || (nounOf(w)?.g === det.g && (nounOf(w)?.n ?? det.n) === det.n))) { say("agr", `Concordancia: con «${DETS.has(prev) ? prev : a[i - 2]}» va «${r}», no «${w}».`, i, i, [r]); continue; }
    }
    // «Ha avuto un incidente», «una volta aveva un ponte qui»: el calco de «haber» (docs/loop/ronda-11-profesor.md, I4).
    const there = / (c'(?:è|era|erano)|ci sono|ci sarà|ci saranno)(?: (stat[oaie]))? /.exec([right, ...texts].find((t) => / (?:c'|ci s)/.test(t)) ?? ""), past = AVERE.test(w) && /^avut[oaie]$/.test(a[i + 1] ?? "");
    if (there && !/ (?:c'|ci |vi |v')/.test(mine) && (past || /^(?:aveva|avevano|ha|hanno)$/.test(w)) && (i === 0 || /^(?:volta|tempo|prima|anticamente|qui|qua|lì|là|ieri|oggi|sera|notte|scorsa|scorso|fa|e|non)$/.test(a[i - 1])) && /(?<!\p{L})(?:hay|había|hubo|habrá|habido)(?!\p{L})/u.test(es) && !anywhere(w)) {
      const form = there[0].trim();
      say("hay-avere", `«${past || /hubo|habido/.test(es) ? "Hubo» o «ha habido" : "Hay» o «había"}» se dice con «ci» y «essere»: «${form}», no «${past ? `${w} ${a[i + 1]}` : w}».`, i, past ? i + 1 : i, there[0].trim().split(" ")); continue;
    }
    // Falta la «h» de «ho, hai, ha, hanno».
    if (((w === "a" && r === "ha") || (w === "o" && r === "ho") || (w === "ai" && r === "hai") || (w === "anno" && r === "hanno"))) say("h", `Ortografía: falta la «h». «${cap(r)}» es del verbo «avere»; «${w}», sin «h», es ${w === "a" ? "la preposición «a»" : w === "o" ? "la «o» de «esto o aquello»" : w === "ai" ? "«a los»" : "«año»"}.`, i, i, [r]);
  }
  // «C'è due», «c'erano un gatto»: lo que hay manda en el número.
  for (let i = 0; i < a.length; i++) {
    const one = /^c'(?:è|era)$/.test(a[i]) || (a[i] === "ci" && a[i + 1] === "sarà"), many = a[i] === "c'erano" || (a[i] === "ci" && /^(?:sono|saranno)$/.test(a[i + 1] ?? ""));
    if (!one && !many) continue;
    const len = a[i] === "ci" ? 2 : 1, verb = a.slice(i, i + len).join(" ");
    let k = i + len; while (/^(?:anche|solo|già|ancora|circa|sempre|più|meno)$/.test(a[k] ?? "")) k++;
    const w = a[k] ?? "", noun = [a[k], a[k + 1], a[k + 2]].find((x) => x && nounOf(x) && !DETS.has(x)), n = noun ? nounOf(noun) : undefined, rest = a.slice(k);
    const good = many ? { "ci sono": "c'è", "c'erano": "c'era", "ci saranno": "ci sarà" }[verb]! : { "c'è": "ci sono", "c'era": "c'erano", "ci sarà": "ci saranno" }[verb]!;
    if (rest[0] === "una" && rest[1] === "volta" && /^ c'era una volta /.test(right) && many) { say("hay-num", "«Érase una vez» es «c'era una volta», siempre así.", i, i, ["c'era"]); continue; }
    const pl = (NUMBER.get(w) ?? 0) > 1 || (DETS.get(w)?.n === "p" && !/^(?:le|gli|i)$/.test(w)) || (n?.n === "p" && noun === w && !isVerbForm(w)), sg = /^(?:un|uno|una|un'|molta|molto|tanta|poca)$/.test(w) && n?.n === "s" && !rest.includes("e") && !rest.includes("o") && noun === a[k + 1] || (noun === "gente" && rest.indexOf("gente") <= 1) || (/^(?:un|uno|una|un')$/.test(w) && !/ e | ed | o /.test(` ${rest.join(" ")} `) && n?.n === "s");
    if (has(verb, w) || (many && rest.slice(0, 2).join(" ") === "una volta")) continue;
    if (one && pl) say("hay-num", `Son varios: con el plural va «${good}», no «${verb}»: «${join(good, w)}…».`, i, i + len - 1, good.split(" "));
    else if (many && sg && !/^(?:paio|sacco|centinaio|decina|mucchio|migliaio|quarantina|trentina|ventina|cinquantina)$/.test(noun ?? "")) say("hay-num", `Es uno solo${noun === "gente" ? " («gente» es singular en italiano)" : ""}: va «${good}», no «${verb}»: «${join(good, w)}…».`, i, i + len - 1, good.split(" "));
  }

  // --- 7. El tiempo: «fa due anni», «il uno», «dieci e nove», «mezzo ora»
  for (let i = 0; i < a.length; i++) {
    if (a[i] === "fa" && !/^(?:bel|buon|brutto|cattivo)$/.test(a[i + 2] ?? "") && (COUNT.test(a[i + 1] ?? "") || NUMBER.has(a[i + 1] ?? "")) && a.slice(i + 1, i + 4).some((x) => TIME_UNIT.test(x) || x === "mezz'ora") && / fa /.test(right) && !b.some((x, k) => x === "fa" && b[k + 1] === a[i + 1])) {
      const end = a.findIndex((x, k) => k > i && (TIME_UNIT.test(x) || x === "mezz'ora"));
      say("fa", `Orden de las palabras: «hace…» va al revés que en español, con «fa» después del tiempo: «${join(...a.slice(i + 1, end + 1))} fa».`, i, i, ["fa"]);
    }
    if (/^(?:il|l')$/.test(a[i]) && /^(?:uno|un)$/.test(a[i + 1] ?? "") && (GROUPS.at(-1)!.some(([m]) => m === a[i + 2]) || b.includes("primo"))) say("primo", `El día uno del mes se dice «il primo»${a[i + 2] ? `: «il primo ${a[i + 2]}»` : ""}. Los demás días van con el número normal (il due, il tre).`, i, i + 1, ["primo", "il"]);
    const ten = NUMBER.get(a[i]), unit = a[i + 1] === "e" ? (a[i + 2] === "uno" ? 1 : NUMBER.get(a[i + 2] ?? "")) : undefined;
    if (ten && ten % 10 === 0 && ten < 100 && unit && unit < 10) { const good = numberWord(ten + unit).normalize("NFC"); if (b.includes(good) || (ten > 10 && !/^(?:le|alle|dalle|l')$/.test(a[i - 1] ?? "") && esHas(new RegExp(numberEs(ten + unit))))) say("number", `Los números se escriben en una sola palabra, sin «e»: «${good}», no «${a[i]} e ${a[i + 2]}».`, i, i + 2, [good]); }
    if (/^(?:mezzo|media)$/.test(a[i]) && a[i + 1] === "ora" && /mezz'?ora/.test(right)) say("mezza", "«Media hora» es «mezz'ora», con apóstrofo.", i, i + 1, ["mezz'ora", "mezz", "ora"]);
    else if (a[i] === "quarto" && /^(?:e|meno)$/.test(a[i - 1] ?? "") && has(a[i - 1], "un", "quarto") && !has(a[i - 1], "quarto")) say("mezza", `El cuarto lleva «un»: «${a[i - 1]} un quarto», no «${a[i - 1]} quarto».`, i, i, ["un", "quarto"]);
    else if (a[i] === "media" && a[i - 1] === "e" && b.includes("mezza")) say("mezza", "La media hora del reloj es «e mezza», no «e media».", i, i, ["mezza"]);
    const m = NUMBER.get(a[i]), r = at(i), rn = NUMBER.get(r);
    if (near2 && m && rn && m !== rn && m !== rn + 12 && !anywhere(a[i]) && !done.has(i) && esHas(new RegExp(`(?<!\\p{L})(?:${numberEs(rn)}|${rn})(?!\\p{L})`, "u"))) say("number", `Número: «${a[i]}» es ${m} (${numberEs(m)}); aquí va «${r}», ${rn}.`, i, i, [r]);
    else if (!m && rn && !a[i].includes("'") && !isItalian(a[i]) && likeness(a[i], r) >= 0.5) say("number", `Número: «${a[i]}» no existe; ${rn} se escribe «${r}».`, i, i, [r]);
  }
  // «All improvviso»: en el teclado se olvida el apóstrofo.
  for (let i = 0; i + 1 < a.length; i++) if (/^(?:all|dell|nell|sull|dall|l|d|c|quell|quest|un)$/.test(a[i]) && b.some((y, j) => y === `${a[i]}'` && b[j + 1] === a[i + 1])) say("accent", `Ortografía: falta el apóstrofo: «${a[i]}'${a[i + 1]}».`, i, i, [`${a[i]}'`]);
  if (/(?<!\p{L})un po(?!['’\p{L}])/iu.test(said)) say("accent", "Ortografía: «un po'» lleva apóstrofo, porque es «poco» recortado.", a.indexOf("po"), a.indexOf("po"), ["po'", "po"]);

  // --- 8. Preposiciones
  for (let i = 0; i < a.length; i++) {
    const [p, w, next, r] = [a[i - 1] ?? "", a[i], a[i + 1] ?? "", at(i)], pw = DETS.get(w)?.prep ?? (FUSE[w] || /^(?:con|per|tra|fra)$/.test(w) ? w : ""), pr = DETS.get(r)?.prep ?? (FUSE[r] || /^(?:con|per)$/.test(r) ? r : "");
    if (done.has(i)) continue;
    // Falta: «ho bisogno aiuto», «vado insegnare», «prima mangiare», «un milione dollari»
    if (w === "bisogno" && next && !/^(?:d[ie]\p{L}*'?|d'|che|e|ma|perché|se|quando|urgente|assoluto|subito|adesso|ora|oggi|solo|proprio|anche|qui|per|più)$/u.test(next) && / bisogno (?:di|d'|del|dell'|dello|della|dei|degli|delle) /.test(right) && !has(w, next)) { const good = b[b.indexOf("bisogno") + 1]; say("bisogno", `Falta la preposición «di»: se dice «avere bisogno di» algo${inf(next) ? ` o de hacer algo: «bisogno di ${next}»` : DETS.get(next)?.set === "def" ? `, y «di» se junta con el artículo: «bisogno ${good}»` : `: «bisogno di ${DETS.has(next) ? join(next, a[i + 2] ?? "") : next}»`}.`, i, i, [good, "di"]); continue; }
    if (w === "bisogno" && next === "più" && / bisogno di /.test(right) && !has(w, next)) { say("bisogno", "Falta la preposición «di»: se dice «avere bisogno di» algo: «bisogno di più…».", i, i, ["di"]); continue; }
    if (/^mili(?:one|oni|ardo|ardi)$/.test(w) && next && nounOf(next) && !has(w, next)) say("prep", `Falta la preposición «di»: después de «${w}» va «di»: «${w} di ${next}».`, i, i, ["di"]);
    if (w === "prima" && inf(next) && !has(w, next)) say("prima-di", `Falta la preposición «di»: antes de un verbo se dice «prima di»: «prima di ${next}».`, i, i, ["di"]);
    if (w === "prima" && next === "che" && /^(?:io|tu|me|te|lui|lei|noi|voi|loro)$/.test(a[i + 2] ?? "") && / prima di /.test(right) && !has("prima", "che")) { const who = ({ io: "me", tu: "te" } as Record<string, string>)[a[i + 2]] ?? a[i + 2]; say("prima-di", `«Antes que ${({ me: "yo", te: "tú", lui: "él", lei: "ella", noi: "nosotros", voi: "ustedes", loro: "ellos" } as Record<string, string>)[who]}» es «prima di ${who}», con «di».`, i + 1, i + 2, ["di", who]); }
    if (/^qualcosa|niente|nulla$/.test(w) && adjOf(next)?.g === "m" && new RegExp(` ${w} di ${next} `).test(right)) say("prep", `Falta la preposición «di»: después de «${w}» el adjetivo va con «di»: «${w} di ${next}».`, i, i, ["di"]);
    if (inf(next) && !inf(w) || (inf(w) && inf(next))) for (const [head, prep] of BEFORE_INF) if (head.test(w) && !has(w, next) && !MODAL.test(w) && !(w === "va") && new RegExp(` (?:${prep}|ad) (?:\\p{L}+ )?`, "u").test(right) && all.some((x) => x.some((y, k) => y === next && /^(?:a|ad|di)$/.test(x[k - 1] ?? "")) || x.some((y, k) => y === w && x[k + 1] === prep))) { say("prep", `Falta la preposición «${prep}»: entre «${w}» y otro verbo va «${prep}»: «${w} ${prep} ${next}».`, i, i, [prep, "ad"]); break; }
    if (!pw) continue;
    // «Di che»: tras «paura», «rendersi conto»… la frase empieza con «che» solo.
    if (w === "di" && next === "che" && /^(?:paura|conto|cred[oei]|pens[oia]|sicur[oa]|dic[oei]|sper[oia])$/.test(p) && !has("di", "che") && new RegExp(` ${p} che `).test(right)) { say("prep", `Sobra «di»: delante de «che» no se pone: «${p} che…».`, i); continue; }
    // «Dopo del pranzo»: el mismo error con el artículo pegado (docs/loop/ronda-10-profesor.md, I3).
    if (/^(?:del|dello|della|dell'|dei|degli|delle)$/.test(w) && p === "dopo" && next && / dopo /.test(right) && !has("dopo", w)) { const d = DETS.get(w), art = d?.g ? determiner({ ...d, prep: undefined }, d.g, d.n, next) ?? "" : "l'"; say("prima-di", `Sobra «di»: «después de» es solo «dopo», sin «di»: «dopo ${join(art, next)}», no «dopo ${join(w, next)}».`, i, i, [art, ""]); continue; }
    if (w === "su" && next === "di" && /^pens/.test(p) && /^(?:me|te|lui|lei|noi|voi|loro|sé)$/.test(a[i + 2] ?? "") && !has("su", "di")) { const pre = b[b.lastIndexOf(a[i + 2]) - 1]; if (/^(?:a|di|da|con|per|in)$/.test(pre ?? "")) { say("prep", `Preposición: aquí va «${pre}», no «su di»: «${pre} ${a[i + 2]}».`, i, i + 1, [pre]); continue; } }
    if (w === "di" && p === "dopo" && next && !inf(next) && !/^(?:me|te|lui|lei|noi|voi|loro|che)$/.test(next) && / dopo /.test(right) && !has("dopo", "di")) { say("prep", `Sobra «di»: «después de» es solo «dopo»: «dopo ${next}».`, i); continue; }
    if (/^(?:di|del|dello|della|dell'|dei|degli|delle)$/.test(w) && p === "dietro" && next && !/^(?:me|te|lui|lei|noi|voi|loro)$/.test(next) && !has(p, w) && / dietro /.test(right)) { say("prep", `Sobra «di»: «detrás de» es solo «dietro» y el artículo: «${b[b.indexOf("dietro") + 1] ? `dietro ${join(b[b.indexOf("dietro") + 1], next)}` : "dietro"}».`, i, i, [b[b.indexOf("dietro") + 1] ?? ""]); continue; }
    if (w === "di" && /^cambi/.test(p) && /^(?:idea|argomento|lavoro|casa|tema)$/.test(next) && !has("di", next)) { say("prep", `Sobra «di»: en italiano se dice «${p} ${next}».`, i); continue; }
    // «Vedo a Maria», «chiamare alla polizia»
    if (pw === "a" && next && (TRANSITIVE.test(p) || (TRANSITIVE.test(a[i - 2] ?? "") && /^(?:più|sempre|anche)$/.test(p))) && !inf(next) && !all.some((x) => !(x.includes("bene") && !a.includes("bene")) && x.some((y, k) => y === next && (x[k - 1] === "a" || DETS.get(x[k - 1])?.prep === "a"))) && b.includes(next) && !/(?:l[oaie]|[mtscv]i)$/.test(p) && !GROUPS.at(-1)!.some(([m]) => m === next)) {
      const d = DETS.get(w), good = d?.prep && d.g ? determiner({ ...d, prep: undefined }, d.g, d.n, next) : w === "all'" ? "l'" : "";
      say("a-personal", `Sobra la «a»: en italiano la persona a la que ves, llamas o quieres va sin «a»${good ? `: «${p} ${join(good, next)}», no «${w}»` : `: «${p} ${/^(?:un|una|uno|due|tre)$/.test(next) && a[i + 2] ? `${next} ${a[i + 2]}` : next}»`}.`, i, i, [good ?? ""]); continue;
    }
    // Una preposición por otra, solo si la palabra que manda es la misma o el lugar lo aclara.
    const jp = b.findIndex((x, k) => x === p && !!b[k + 1]), rr = jp >= 0 && (a[i - 1] === b[jp]) ? b[jp + 1] : "", base = DETS.get(rr)?.prep ?? (FUSE[rr] || rr === "con" ? rr : "");
    const gov = GOVERN.find(([head, bad, good]) => head.test(p) && bad.test(pw) && good === base);
    if (gov && !has(p, w)) { say("prep", `Preposición: ${gov[3]}: «${join(p, rr, nm(b[jp + 2] ?? "")).trimEnd()}», no «${p} ${w}».`, i, i, [rr]); continue; }
    if (next && next !== "babbo" && names.has(next) && refNames.has(next) && !has(w, next) && ((w === "in" && has("a", next)) || (w === "a" && has("in", next)))) { say("prep", w === "in" ? `Preposición: con las ciudades va «a», no «in»: «a ${[next, ...(names.has(a[i + 2] ?? "") ? [a[i + 2]] : [])].map(cap).join(" ")}».` : `Preposición: con los países y las regiones va «in», no «a»: «in ${cap(next)}».`, i, i, ["a", "in", "ad"]); continue; }
    if (/^(?:al|allo|alla|all'|ai|nel|nello|nella|nell'|nei)$/.test(w) && next && CITIES.test(cap(next)) && !has(w, next) && has("a", next)) { say("prep", `Preposición: el nombre de una ciudad va sin artículo: «a ${cap(next)}», no «${join(w, cap(next))}».`, i, i, ["a"]); continue; }
    if (pw === "a" && pr === "da" && PEOPLE_JOB.test(next) && !has(w, next) && has(r, next)) { say("prep", `Preposición: donde una persona o un profesional se va con «da»: «${join(r, next)}», no «${join(w, next)}».`, i, i, [r]); continue; }
    if (pw === "per" && pr === "da" && /\b(?:da|dal|dalla|dall'|dalle)\s+(?:\d+|un['a]?|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|molt[oi]|tant[oi]|poc[oh]i?)\s*(?:minut|or|giorn|settiman|mes|ann|temp)/.test(b.join(" "))) { say("prep", `Preposición: lo que empezó antes y sigue va con «da»: «${join(...b.slice(jp + 1, jp + 4))}». «Per» es para lo que ya terminó.`, i, i, [r]); continue; }
    if (pw === "per" && pr === "da" && adjOf(p)?.kind && has(r, next)) { say("prep", `Preposición: quién hace la acción se dice con «da»: «${p} ${join(r, next)}», no «per».`, i, i, [r]); continue; }
    if (/^(?:di|a|per)$/.test(w) && /^(?:mangiare|bere)$/.test(next) && has("da", next) && !has(w, next) && a.some((x) => /^(?:d[aàò]|do|dai|diamo|date|danno|dar\p{L}*|dat[oa]|da'|dia)$/u.test(x))) { say("prep", "Preposición: «dar de comer» y «dar de beber» son «dare da mangiare» y «dare da bere», con «da».", i, i, ["da"]); continue; }
    if (w === "di" && r === "da" && next && b[pair[i] + 1] === next && (a.slice(i + 1, i + 4).some((x) => /^(?:a|al|alla|all')$/.test(x)) || /^(?:qui|qua|lontano)$/.test(next)) && !has("di", next)) { say("prep", `Preposición: el punto de partida va con «da»: «da ${names.has(next) || refNames.has(next) ? cap(next) : next}».`, i, i, ["da"]); continue; }
    if (/^(?:in|a)$/.test(pw) && /^(?:nell'|nel)$/.test(w) && next === "estero" && b.includes("estero")) { say("prep", "«En el extranjero» es una expresión fija: «all'estero».", i, i, ["all'"]); continue; }
    if (w === "in" && /^(?:avanti|poi)$/.test(next) && p === "ora" && a[i - 2] === "di") { say("prep", "«De ahora en adelante» es «d'ora in poi» o «da ora in avanti».", i - 2, i, ["d'", "da", "poi", "avanti"]); continue; }
    if (/^(?:con|di|a|da|per|in|su)$/.test(w) && next === "che" && b.includes("cui") && !has(w, "che")) say("cui", `Relativo: después de una preposición no va «che», sino «cui»: «${w} cui».`, i + 1, i + 1, ["cui"]);
  }
  for (let i = 0; i + 2 < a.length; i++) if (a[i + 1] === "che" && inf(a[i + 2]) && (/^(?:cos[ae]|qualcosa|niente|nulla|molto|tanto)$/.test(a[i]) || (adjOf(a[i]) && /^(?:di|cosa|cose)$/.test(a[i - 1] ?? ""))) && has("da", a[i + 2])) say("prep", `«Que» + verbo, en «cosas que hacer», se dice con «da»: «${a[i]} da ${a[i + 2]}», no «che ${a[i + 2]}».`, i + 1, i + 1, ["da"]);

  for (let i = 0; i < a.length; i++) {
    const w = a[i], next = a[i + 1] ?? "", r = at(i);
    if (!done.has(i) && w === "dove" && DETS.has(next) && !a.some((x) => /[aei]re$/.test(x)) && !has(w, next) && a.length <= 6 && !a.some((x) => (isVerbForm(x) && !nounOf(x)) || AVERE.test(x) || ESSERE.test(x) || STARE.test(x)) && (/ dov'? ?è /.test(right) || b.includes("è") || b.some((x) => /^dov'è$/.test(x)))) { say("no-verb", `Falta «è»: «¿dónde está…?» es «dov'è…?»: «dov'è ${join(next, a[i + 2] ?? "")}?».`, i, i, ["dov'è", "è"]); continue; }
    if (done.has(i) || anywhere(w)) continue;
    // «Dategli da mangiare al cane», «ascoltatemi tutti»: es la forma de voi con un pronombre de más. Decía «es «date», no «dategli»» (docs/loop/ronda-14-profesor.md, I8).
    const stuck = /^(\p{L}+(?:ate|ete|ite|fate|dite))(mi|ci|le|gli)$/u.exec(w), given = stuck && (/^(?:gli|le)$/.test(stuck[2]) ? !/(?: a| al| allo| alla| all'| ai| alle| agli) /.test(right) : (stuck[2] === "mi" ? /(?<!\p{L})(?:me|mí)(?!\p{L})|\p{L}{2}[ae]n?me(?!\p{L})/u : /(?<!\p{L})nos(?!\p{L})|\p{L}nos(?!\p{L})/u).test(es));
    if (stuck && !given && b.includes(stuck[1]) && !isVerbForm(w) && !b.some((x) => x === stuck[2])) { const who = ({ mi: "a mí", ci: "a nosotros", gli: "a él o a ellos", le: "a ella" } as Record<string, string>)[stuck[2]]; say("extra-clitic", `Sobra «-${stuck[2]}»: «${w}» es «${stuck[1]}» + «${stuck[2]}» (${who})${/^(?:gli|le)$/.test(stuck[2]) ? ", y la frase ya dice a quién" : ""}. Aquí basta «${stuck[1]}».`, i, i, [stuck[1]]); continue; }
    // «Dagli» a ella, «dalle» a él.
    const toWhom = /^(\p{L}+?)(gli|l?le)$/u.exec(w), other = toWhom && (toWhom[2] === "gli" ? [`${toWhom[1]}le`, `${toWhom[1]}lle`] : [`${toWhom[1]}gli`]).find((x) => b.includes(x));   // «dagli» / «dalle», «scrivigli» / «scrivile»
    if (toWhom && other && (toWhom[2] === "gli" ? /a ella\)|(?<!\p{L})a ella(?!\p{L})/u : /a él\)|(?<!\p{L})a él(?!\p{L})/u).test(es)) { say("whom", `Pronombre: «${w}» es a ${toWhom[2] === "gli" ? "él" : "ella"}; a ${toWhom[2] === "gli" ? "ella" : "él"} es «${other}».`, i, i, [other]); continue; }
    if (w === "mi" && nounOf(next) && !isVerbForm(next) && b.some((x, j) => x === next && POSS.test(b[j - 1] ?? ""))) { const j = b.indexOf(next); say("possessive", `Pronombre: «mi» es «me» («mi chiamo»), no el posesivo. Se dice «${join(...b.slice(Math.max(0, j - 2), j).filter((x) => DETS.has(x) || POSS.test(x)), next)}».`, i, i, b.slice(Math.max(0, j - 2), j)); continue; }
  }

  // --- 9. Auxiliar del pasado, aunque haya un adverbio en medio
  for (let i = 0; i < a.length; i++) {
    let k = i + 1; while (/^(?:mai|già|appena|ancora|sempre|non|più|anche)$/.test(a[k] ?? "")) k++;
    const [w, x] = [a[i], a[k] ?? ""];
    if (done.has(i) || !x) continue;
    const persona = PERSON.avere.indexOf(w), other = PERSON.essere.indexOf(w);
    if (persona >= 0 && WITH_ESSERE.test(x) && k > i && !has(...a.slice(i, k + 1)) && !(/^(?:entrat|partit|stat|nat|mort)[aei]$/.test(x) && k === i + 1 && nounOf(x) && !b.some((y) => y.slice(0, -1) === x.slice(0, -1)))) {
      const reflex = /^(?:mi|ti|si|ci|vi)$/.test(a[i - 1] ?? "");
      if (!(reflex && /^success/.test(x))) say("aux", `Auxiliar: «${x}» forma el pasado con «essere», no con «avere»: «${PERSON.essere[persona]} ${x}».`, i, i, [PERSON.essere[persona]]);
    } else if (persona >= 0 && (a[i - 1] === ["mi", "ti", "si", "ci", "vi", "si"][persona]) && adjOf(x) && b.includes(PERSON.essere[persona]) && b.some((y) => y.slice(0, -1) === x.slice(0, -1)) && !anywhere(w)) say("aux", `Auxiliar: con «${a[i - 1]}» (verbo reflexivo) el pasado se forma con «essere», no con «avere»: «${a[i - 1]} ${PERSON.essere[persona]} ${x}».`, i, i, [PERSON.essere[persona]]);
    // «Il tempo ha cambiato»: «cambiare» va con los dos, pero aquí nadie lo cambia. Se sabe por la respuesta: mismo participio, otro auxiliar.
    else if (persona >= 0 && !CLITIC.test(a[i - 1] ?? "") && k === i + 1 && adjOf(x) && b.some((y, j) => ESSERE.test(y) && b[j + 1]?.slice(0, -1) === x.slice(0, -1)) && !b.some((y) => AVERE.test(y)) && !anywhere(w) && verbGroups([PERSON.essere[persona], x], ctx.verbs).some((g) => g.tense === "passato")) say("aux", `Auxiliar: aquí «${x}» forma el pasado con «essere», no con «avere»: «${PERSON.essere[persona]} ${x}».`, i, i, [PERSON.essere[persona]]);
    else if (other >= 0 && !CLITIC.test(a[i - 1] ?? "") && (WITH_AVERE.test(x) || (/o$/.test(x) && adjOf(x)?.kind === "P" && DETS.get(a[k + 1] ?? "")?.set === "def" && !DETS.get(a[k + 1])!.prep)) && b.includes(x) && b.some((y) => PERSON.avere.includes(y)) && !b.some((y) => ESSERE.test(y)) && !anywhere(w)) say("aux", `Auxiliar: «${x}» forma el pasado con «avere», no con «essere»: «${b.find((y) => PERSON.avere.includes(y))} ${x}».`, i, i, b.filter((y) => PERSON.avere.includes(y)));
  }

  // --- 10. Negación, orden y fórmulas
  const never = a.findIndex((w) => /^(?:mai|niente|nulla|nessuno)$/.test(w));
  if (never > 0 && !a.includes("no") && !a.includes("non") && !a.includes("senza") && b.includes("non") && all.every((x) => x.includes("non") || x.includes("senza")) && b.some((w) => /^(?:mai|niente|nulla|nessuno)$/.test(w)) && !/^(?:hai|sei|avete|siete|ha|è)$/.test(a[never - 1]) && (a[never] === "mai" || a.slice(0, never).some((w) => personsOf(w, ctx.verbs).length > 0 || AVERE.test(w) || ESSERE.test(w))))
    say("neg", a[never] === "mai" ? "Negación: «mai» no va solo. Se pone «non» delante del verbo y «mai» detrás: «non … mai»." : `Negación: con «${a[never]}» detrás del verbo hace falta también «non» delante: «non … ${a[never]}».`, never, never, ["non", "mai"]);
  // «Mai si arrendono», «mai non si arrendono», «non mai si arrendono», «nunca si arrendono» (docs/loop/ronda-11-profesor.md, G1).
  const noAt = a.indexOf("non"), maiAt = a.findIndex((w) => /^(?:mai|nunca)$/.test(w));
  if (maiAt >= 0 && / non (?:\S+ )+?mai /.test(right) && all.every((x) => !x.includes("mai") || x.indexOf("non") >= 0 && x.indexOf("non") < x.indexOf("mai") - 1)) {
    const why = "«nunca» va en dos partes: «non» delante del verbo y «mai» detrás: «non … mai»";
    if (a[maiAt] === "nunca") say("neg", `Negación: «nunca» es español. En italiano ${why.replace("«nunca» ", "")}.`, maiAt, maiAt, ["non", "mai"]);
    else if (noAt < 0 && maiAt === 0) say("neg", `Negación: «mai» no va solo ni al principio: ${why}.`, 0, 0, ["non", "mai"]);
    else if (noAt >= 0 && (maiAt < noAt || maiAt === noAt + 1)) say("neg", `Negación: ${why}.`, maiAt, maiAt, ["non", "mai"]);
  }
  for (let i = 0; i < a.length; i++) {
    // «Io piace il rock», «noi piacciono i fagioli», «non lui piace» (docs/loop/ronda-11-profesor.md, I2). «A lui piace» y «lui piace a Maria» son correctos.
    const pi = a[i + 1] === "non" ? i + 2 : i + 1, who = ({ io: "mi", tu: "ti", lui: "gli", lei: "le", noi: "ci", voi: "vi", loro: "gli" } as Record<string, string>)[a[i]];
    if (who && /^piac(?:e|ciono|eva|evano|erebbe|erebbero)$/.test(a[pi] ?? "") && !/^(?:a|e|anche|di|da|con|per)$/.test(a[i - 1] ?? "") && a[pi + 1] !== "a" && !texts.some((t) => new RegExp(`(?<! (?:a|e|anche)) ${a[i]} (?:non )?${a[pi]} `).test(t)) && / (?:mi|ti|gli|le|ci|vi|a) (?:\S+ )?(?:non )?piac/.test(right)) say("piace", `Pronombre: quien siente el gusto no va con «${a[i]}», sino con «${who}» o «a ${({ io: "me", tu: "te" } as Record<string, string>)[a[i]] ?? a[i]}»: «${who} ${a[pi]}», no «${a[i]} ${a[pi]}».`, i, i, [who, "a", "me", "te"]);
    if (/^piac(?:e|ciono)$/.test(a[i]) && DETS.get(a[i + 1] ?? "")?.prep === "a" && a[i + 2] && new RegExp(` ${a[i]} (?:il|lo|la|l'|i|gli|le) ${a[i + 2]} `).test(right) && !has(a[i + 1], a[i + 2])) say("piace", `Sobra la «a»: lo que gusta va sin «a»: «${a[i]} ${join(b[b.indexOf(a[i + 2]) - 1], a[i + 2])}», no «${a[i]} ${a[i + 1]} ${a[i + 2]}».`, i + 1, i + 1, [b[b.indexOf(a[i + 2]) - 1]]);
    // «Vengo il venerdì» por «vengo el viernes»: es italiano, pero dice «los viernes» (docs/loop/ronda-15-profesor.md, menor 8).
    if (a[i] === "il" && WEEKDAY.test(a[i + 1] ?? "") && b.includes(a[i + 1]) && !texts.some((t) => t.includes(` il ${a[i + 1]} `)) && /\bel (?:lunes|martes|miércoles|jueves|viernes|sábado|domingo)\b/.test(es) && !/\b(?:todos|cada|próximo|que viene|pasado)\b/.test(es)) say("day", `Significado: «il ${a[i + 1]}» es todas las semanas, «los ${({ lunedì: "lunes", martedì: "martes", mercoledì: "miércoles", giovedì: "jueves", venerdì: "viernes", sabato: "sábados" } as Record<string, string>)[a[i + 1]]}». Con un día concreto no hay artículo: «${a[i + 1]}».`, i, i, [a[i + 1]]);
    // «Lei sape», «uscio tra dieci minuti»: la forma regular que inventa quien no conoce la irregular.
    const irregular = REGULARIZED[a[i]];
    if (irregular && b.includes(irregular) && !b.includes(a[i])) say("irreg", `Forma del verbo: este verbo es irregular: se dice «${irregular}», no «${a[i]}».`, i, i, [irregular]);
    if (/^(?:io|tu|lui|lei|noi|voi|loro)$/.test(a[i]) && a[i + 1] === "anche" && new RegExp(` anch(?:e |'|' ?)${a[i]} `).test(right) && !has(a[i], "anche")) say("anche", `Orden de las palabras: «anche» va delante de la persona: «${a[i] === "io" ? "anch'io" : `anche ${a[i]}`}», no «${a[i]} anche».`, i, i + 1, ["anche", "anch'io", a[i]]);
    if (/^tutt[ie]$/.test(a[i]) && /^(?:giorni|anni|mesi|mattine|sere|notti|settimane|volte)$/.test(a[i + 1] ?? "")) say("agr", `Falta el artículo: con «${a[i]}» va también «${a[i] === "tutti" ? (a[i + 1] === "anni" ? "gli" : "i") : "le"}»: «${a[i]} ${a[i] === "tutti" ? (a[i + 1] === "anni" ? "gli" : "i") : "le"} ${a[i + 1]}».`, i, i, ["i", "gli", "le", "ogni"]);
    if (a[i] === "di" && a[i + 1] === "accordo") say("accordo", "Ortografía: se escribe «d'accordo», con apóstrofo, no «di accordo».", i, i + 1, ["d'accordo"]);
    if (a[i] === "cada" && b.includes("ogni")) say("spanish", "Palabra del español: «cada» se dice «ogni».", i, i, ["ogni"]);
    if (/^(?:il|la|i|le)$/.test(a[i]) && /^(?:più|meno)$/.test(a[i + 1] ?? "") && nounOf(a[i - 1] ?? "") && DETS.has(a[i - 2] ?? "") && has(a[i - 1], a[i + 1])) say("prep", `Sobra el segundo «${a[i]}»: el artículo ya está delante: «${join(a[i - 2], a[i - 1])} ${a[i + 1]}…».`, i);
    if (a[i] === "più" && a[i + 1] === "che" && (NUMBER.has(a[i + 2] ?? "") || /^un(?:o|a|')?$/.test(a[i + 2] ?? "")) && has("più", "di")) say("prep", "Con números, «más de» es «più di», no «più che».", i + 1, i + 1, ["di"]);
  }
  // El pronombre entre dos verbos: «posso lo fare»
  for (let i = 0; i + 2 < a.length; i++) {
    const [v, c, w] = [a[i], a[i + 1], a[i + 2]];
    if (/^(?:mi|ti|si|ci|vi|lo|la|li|le|ne)$/.test(c) && MODAL.test(v) && inf(w) && !STUCK.test(w) && !has(v, c)) say("clitic-place", `Orden de las palabras: el pronombre no va entre los dos verbos. Va antes de los dos («${c} ${v} ${w}») o pegado al final («${v} ${w.replace(/(?:rr)?e$/, (x) => (x === "rre" ? "r" : ""))}${c}»).`, i + 1);
  }
  // «Il mio padre»: con un familiar en singular no va artículo.
  for (let i = 0; i + 2 < a.length; i++) {
    const d = DETS.get(a[i]), [p, n] = [a[i + 1], a[i + 2]];
    if (d?.set === "def" && d.n === "s" && /^(?:mi[oa]|tu[oa]|su[oa]|nostr[oa]|vostr[oa])$/.test(p) && FAMILY.test(n) && !adjOf(a[i + 3] ?? "") && !has(a[i], p, n) && (has(p, n) || !d.prep)) say("family", `Sobra el artículo: con un familiar en singular se dice «${d.prep ? `${d.prep} ` : ""}${p} ${n}», no «${a[i]} ${p} ${n}».`, i, i, [d.prep ?? "", p]);
  }
  for (const [x, y, good] of [["per", "che", "perché"], ["al", "meno", "almeno"], ["ogni", "una", "ognuna"], ["ogni", "uno", "ognuno"]] as const) { const i = a.findIndex((w, k) => w === x && a[k + 1] === y); if (i >= 0 && b.includes(good) && !has(x, y)) say("spelling", `Ortografía: aquí se escribe en una sola palabra: «${good}».`, i, i + 1, [good]); }
  // Palabras cortas del español que se cuelan tal cual.
  for (const [w, r] of [["en", /^(?:in|a|al\p{L}*|n[ei]\p{L}*|su\p{L}*)$/u], ["para", /^per$/], ["mas", /^ma$/], ["y", /^ed?$/], ["el", /^(?:il|lo|l')$/], ["los", /^(?:i|gli|li)$/], ["las", /^le$/], ["pero", /^(?:ma|però)$/], ["muy", /^molto$/], ["pie", /^piedi$/], ["porque", /^perché$/], ["cuando", /^quando$/], ["sin", /^senza$/]] as const) {
    const i = a.indexOf(w), good = b.find((x) => r.test(x) && !a.includes(x));
    if (i >= 0 && good && !anywhere(w)) say("spanish", `Palabra del español: «${w}» no se usa así en italiano. Aquí va «${good}».`, i, i, [good]);
  }
  for (let i = 1; i < a.length; i++) if (a[i] === "chi" && has(a[i - 1], "che") && !anywhere("chi") && (nounOf(a[i - 1]) || /^quell[oaie]$/.test(a[i - 1]))) say("relative", `Relativo: para unir «${a[i - 1]}» con lo que sigue va «che», no «chi». «Chi» es «quién».`, i, i, ["che"]);
  for (let i = 0; i < a.length; i++) {
    const w = a[i], next = a[i + 1] ?? "", k = b.indexOf(w), q = k >= 0 ? b[k + 1] ?? "" : "", d = DETS.get(next);
    if (/^(?:rispo[ns]\p{L}+|chied\p{L}+|partecip\p{L}+|telefon\p{L}+)$/u.test(w) && (q === "a" || q === "ad" || DETS.get(q)?.prep === "a") && next && (d ? !d.prep : false) && b.includes(a[i + 2] ?? "") && !has(w, next)) say("prep", `Falta la preposición «a»: este verbo pide «a»: «${w} ${join(q, b[k + 2] ?? "")}».`, i, i, [q]);
    // «Mentre ho studiato»: lo que estaba en curso va en imperfecto.
    if (w === "mentre" && !/(?:[aei]v(?:o|i|a|amo|ate|ano)|^er(?:o|i|a|avamo|avate|ano))$/.test(a[i + 1] ?? "") && !out.some((o) => o.kind === "tense" && a.slice(i + 1, i + 3).some((x) => o.of.includes(x))) && [a[i + 1], a[i + 2]].some((x) => /^(?:ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete)$/.test(x ?? "")) && adjOf(a[i + 2] ?? "")?.kind) { const good = b.slice(b.indexOf("mentre") + 1).find((x) => /(?:v[oia]|vamo|vate|vano)$/.test(x)); if (good && b.includes("mentre") && !has("mentre", next)) say("imperfetto", `Tiempo: después de «mentre», lo que estaba en curso va en imperfecto: «mentre … ${good}», no «${next} ${a[i + 2]}».`, i + 1, i + 2, [good]); }
    if (/^(?:ha|aveva|avrà)$/.test(w) && /(?<!\p{L})(?:hace|hacía|hizo|hará)(?!\p{L})/u.test(es) && a.slice(i + 1, i + 5).some((x) => /^(?:caldo|freddo|fresco)$/.test(x)) && / f[ae]\p{L}* /u.test(right) && !anywhere(w)) { const good = b.find((x) => /^(?:fa|faceva|farà|fece)$/.test(x)); if (good) say("weather", `El clima se dice con «fare»: «${good} … ${a.includes("caldo") ? "caldo" : "freddo"}», no «${w}».`, i, i, [good]); }
    const r = at(i);
    // «Non ci pensa troppo» a una persona de usted: decía «aquí va la de tú: pensi» (docs/loop/ronda-14-profesor.md, G1).
    if (toUsted && r && w !== r && !anywhere(w) && !done.has(i)) {
      const lei = verbForms(r).find((h) => h.tense === "s" && h.person === 2), same = lei && verbForms(r).some((h) => h.inf === lei.inf && h.tense === "p" && h.person === 2) ? undefined : lei;
      if (same && (w === same.inf || verbForms(w).some((h) => h.inf === same.inf && h.tense === "p"))) {
        const regular = r === same.inf.replace(/are$/, "i") || r === same.inf.replace(/[ei]re$/, "a");
        say("usted", `Trato: la consigna habla de usted (Lei). El mandato de «${same.inf}» para usted es «${r}», no «${w}».${regular ? ` Los verbos en «-${same.inf.slice(-3)}» lo hacen en «-${r.slice(-1)}».` : ""}`, i, i, [r]);
        continue;
      }
    }
    // «Non pensi ci»: el pronombre suelto va delante del verbo conjugado.
    if (/^(?:mi|ti|si|ci|vi|ne|lo|li)$/.test(next) && isVerbForm(w) && !inf(w) && b.some((x, j) => x === next && b[j + 1] && (b[j + 1] === w || b[j + 1] === r)) && !has(w, next) && !b.some((x, j) => x === w && b[j + 1] === next)) { const v = b[b.indexOf(next) + 1]; if (v === w || verbForms(v).some((h) => verbForms(w).some((x) => x.inf === h.inf))) say("clitic-order", `Orden de las palabras: el pronombre va delante del verbo: «${next} ${v}», no «${w} ${next}».`, i, i + 1, [next, v]); }
    if (/\(usted\)/.test(es) && w !== r && !anywhere(w)) {
      const formal: Record<string, string> = { vieni: "venga", vai: "vada", "va'": "vada", fai: "faccia", "fa'": "faccia", dai: "dia", "da'": "dia", stai: "stia", "sta'": "stia", "di'": "dica", tieni: "tenga", esci: "esca" }, stuck = /^(.{3,})a(mi|ci|lo|la|li|le)$/.exec(w);
      if (formal[w] && b.includes(formal[w])) say("usted", `Trato: la consigna habla de usted: «${formal[w]}», no «${w}», que es para tú.`, i, i, [formal[w]]);
      else if (stuck && b.includes(stuck[2]) && b.includes(`${stuck[1]}i`)) say("usted", `Trato: la consigna habla de usted: «${stuck[2]} ${stuck[1]}i», no «${w}», que es para tú.`, i, i, [stuck[2], `${stuck[1]}i`]);
    }
    if (/^(?:il|la|l'|i|le|gli)$/.test(w) && /^(?:nel|nella|nell'|nei|nelle|al|alla|sul|sulla|del|della|dal|dalla|degli|delle|tutt[ie]|questi|queste)$/.test(a[i - 1] ?? "") && !/^tutt/.test(a[i - 1]) && !(/^quest[ie]$/.test(a[i - 1]) && /^(?:sono|erano)$/.test(a[i - 2] ?? "")) && !isVerbForm(next) && !has(a[i - 1], w)) say("prep", `Sobra «${w}»: «${a[i - 1]}» ya lleva el artículo dentro.`.replace("«questi» ya lleva el artículo dentro", "con «questi» no va artículo").replace("«queste» ya lleva el artículo dentro", "con «queste» no va artículo"), i);
    if (/^(?:più|meno)$/.test(w) && adjOf(next) && a[i + 2] === "che" && (/^(?:me|te|lui|lei|noi|voi|loro|il|la|i|gli|le|l')$/.test(a[i + 3] ?? "")) && b.some((x, j) => x === next && b[j - 1] === w && (b[j + 1] === "di" || DETS.get(b[j + 1])?.prep === "di")) && !has(next, "che")) { const j = b.indexOf(next); say("comparative", `Comparación: al comparar a uno con otro va «di», no «che»: «${w} ${next} ${join(b[j + 1], b[j + 2] ?? "")}».`, i + 2, i + 2, [b[j + 1]]); }
  }
  // «Più ragazze di ragazzi»: entre dos cosas, dos cualidades o dos acciones, «che» (docs/loop/ronda-16-profesor.md, I4).
  for (let i = 1; i < a.length - 1; i++) {
    const j = b.findIndex((x, k) => k > 0 && x === "che" && b[k + 1] === a[i + 1]), cmp = a.slice(0, i).find((x) => /^(?:più|meno)$/.test(x));
    if (a[i] === "di" && cmp && j > 0 && b.slice(0, j).includes(cmp) && !has("di", a[i + 1])) say("comparative", `Comparación: ${inf(b[j + 1]) ? "entre dos acciones" : /^(?:a|in|con|per|da|al|alla|nel|nella)$/.test(b[j + 1]) ? `delante de «${b[j + 1]}»` : nounOf(b[j + 1]) && !adjOf(b[j - 1]) ? "entre dos cantidades" : adjOf(b[j + 1]) ? "entre dos cualidades" : "entre dos opciones"} va «che», no «di»: «${b.slice(j - 1, j + 2).join(" ")}».`, i, i, ["che"]);
    const eq = b.findIndex((x, k) => /^(?:come|quanto)$/.test(x) && b[k + 1] === a[i + 1]);
    if (a[i] === "che" && eq > 0 && adjOf(b[eq - 1]) && !b.some((x) => /^(?:più|meno)$/.test(x)) && !has("che", a[i + 1])) say("comparative", `Comparación: para decir que son iguales va «come» o «quanto», no «che»: «${b.slice(eq - 1, eq + 2).join(" ")}».`, i, i, [b[eq]]);
    const to = ({ io: "me", tu: "te" } as Record<string, string>)[a[i + 1]];
    if (/^(?:di|come)$/.test(a[i]) && to && b.some((x, k) => x === to && b[k - 1] === a[i]) && !anywhere(a[i + 1])) say("pron", `Pronombre: detrás de «${a[i]}» va «${to}», no «${a[i + 1]}»: «${a[i]} ${to}».`, i + 1, i + 1, [to]);
  }
  // «Quel è»: solo, sin sustantivo detrás, es «quello».
  { const i = a.findIndex((w, k) => w === "quel" && /^(?:è|era|sarà)$/.test(a[k + 1] ?? "")); if (i >= 0 && b.includes("quello") && !has("quel", a[i + 1])) say("agr", `Forma corta: «quel» solo va pegado a un sustantivo («quel libro»). Si va solo, es «quello»: «quello ${a[i + 1]}».`, i, i, ["quello"]); }
  // «Ci vuole tre giorni»: el verbo concuerda con lo que hace falta. Decía «es la forma de él; aquí va la de ellos» (docs/loop/ronda-14-profesor.md, I1).
  for (let i = 1; i < a.length; i++) {
    const w = a[i], many: Record<string, string> = { vuole: "vogliono", voleva: "volevano", vorrà: "vorranno", vorrebbe: "vorrebbero" }, one = Object.keys(many).find((k) => many[k] === w), good = many[w] ?? one;
    if (/^(?:ci|c'|ce)$/.test(a[i - 1]) && good && has("ci", good) && !has("ci", w)) { const thing = b.slice(b.indexOf(good) + 1, b.indexOf(good) + 3).filter((x) => !/^(?:per|a|di|in|da|solo|circa|più|meno|quasi|almeno|ancora)$/.test(x)); if (one && /^quanto$/.test(b[b.indexOf(good) - 2] ?? "")) { say("ci", `Concordancia: «quanto» pregunta por el tiempo sin nombrarlo, así que va en singular: «quanto ci ${good}». Con varias cosas nombradas sí es «ci ${w}» («ci ${w} due ore»).`, i, i, [good]); continue; } say("ci", `Concordancia: ${thing.length ? `«${join(...thing)}» ${one ? "es una sola cosa" : "son varios"}: ` : ""}«ci ${good}», no «ci ${w}». «Ci vuole» va con una cosa y «ci vogliono», con varias.`, i, i, [good]); }
  }
  // «Quanto si tarderà», «tardo un'ora»: «tardare» es llegar tarde.
  { const i = a.findIndex((w, k) => /^tard(?:o|a|iamo|ate|ano|are|er(?:ò|ai|à|emo|ete|anno)|av\p{L}+)$/u.test(w) || (w === "tardi" && !/^(?:è|più|troppo|molto|tardi|così|era|sarà|fa|a|fino|arriv\p{L}*)$/u.test(a[k - 1] ?? "") && NUMBER.has(a[k + 1] ?? ""))), ci = b.findIndex((w, k) => w === "ci" && /^(?:mett|vuol|vogl|vorr|volev)/.test(b[k + 1] ?? ""));
    if (i >= 0 && ci >= 0 && !anywhere(a[i]) && esHas(/tard/)) { const v = b[ci + 1], from = a[i - 1] === "si" ? i - 1 : i; say("ci", /^mett/.test(v) ? `Verbo equivocado: lo que tarda una persona se dice con «metterci»: «ci ${v}», no «${a.slice(from, i + 1).join(" ")}».` : `Verbo equivocado: lo que «se tarda» se dice con «volerci»: «ci ${v}», no «${a.slice(from, i + 1).join(" ")}».`, from, i, ["ci", v]); } }
  // «Metterci» y «volerci»: sin «ci» no significan «tardar».
  const wants = /(?: ci| c') ?(?:non )?(?:mett|vuol|vogl|vorr|volev|mess)\p{L}*/u;
  if (wants.test(right) && !/ (?:ci|c'\p{L}*|mettici) /u.test(mine)) { const i = a.findIndex((w) => /^(?:mett|mess|vuole$|vogliono$|vorrà$)/.test(w)); if (i >= 0 && !done.has(i) && esHas(/tard|necesit|tom/)) say("ci", `Falta «ci»: «tardar» es «metterci» y «hacer falta» (tiempo) es «volerci»: «ci ${a[i]}…».`, i, i, ["ci"]); }
  const calque = (from: RegExp, to: RegExp, kind: string, text: string, want: string[] = []) => { const m = from.exec(mine); if (m && !(kind === "conto" && / appena /.test(mine)) && to.test(right) && !texts.some((t) => from.test(t))) { const first = mine.slice(0, m.index + 1).trim().split(" ").filter(Boolean).length, n = m[0].trim().split(" ").length; say(kind, text, first, first + n - 1, want); } };
  calque(/ (?:mi|ti|si|ci|vi) (?:sono |sei |è |siamo |siete )?(?:do|dai|dà|diamo|date|danno|dat[oaie]) conto /, / conto /, "conto", "«Darse cuenta» es «rendersi conto»: «mi rendo conto», «mi sono reso conto». Con «dare» no se dice.", b.filter((x) => /^re(?:nd|s)/.test(x)));
  calque(/ (?:d[aào]|dai|diamo|date|danno|dare|dat[oa]|dando) una passeggiata /u, / una passeggiata /, "conto", "«Dar un paseo» es «fare una passeggiata», con «fare», no con «dare».", b.filter((x) => /^(?:f[aào]|fai|facc|fann|fat)/u.test(x)));
  calque(/ (?:av\p{L}+|ho|hai|ha|abbiamo|hanno|mett\p{L}*|abbi|tien\p{L}*) (?:più |molta )?attenzione /u, / f\p{L}+ (?:più |molta )?attenzione /u, "conto", "«Tener cuidado» es «fare attenzione», con «fare».", b.filter((x) => /^(?:f[aào]|fai|facc|fann|fat)/u.test(x)));
  calque(/ senza embargo /, / (?:però|tuttavia|ma|comunque) /, "spanish", "«Sin embargo» no se traduce palabra por palabra: es «però» o «tuttavia».", ["però", "tuttavia", "ma"]);
  calque(/ (?:al lato (?:d[\p{L}']+|mi[oa]|tu[oa]|su[oa]|nostr[oa]|vostr[oa]|me|te)|al (?:mio|tuo|suo|nostro|vostro) lato) /u, / (?:accanto|fianco|vicino) /, "al-lato", "Lo normal para «al lado de» es «accanto a»: «accanto a me», «accanto al bar».", ["accanto", "a", "di", "fianco"]);
  calque(/ così che /, / (?:quindi|perciò|allora|così) /, "conto", "«Así que», para sacar una conclusión, es «quindi» o «perciò».", ["quindi", "perciò"]);
  calque(/ che (?:sì|no) /, / di (?:sì|no) /, "conto", / (?:d[ií]\p{L}*|dic\p{L}*) (?:ella |él )?que (?:sí|no)(?!\p{L})/iu.test(` ${es ?? ""}`) ? "«Decir que sí» y «decir que no» son «dire di sì» y «dire di no», con «di»." : "«Creo que sí» y «espero que no» son «credo di sì» y «spero di no»: con «di», no con «che».", ["di"]);
  calque(/ lasc(?:io|i|ia|iamo|iate|iano|iare|iato|iando|erò|erà) di /, / sm(?:ett|ess)/, "conto", "«Dejar de» hacer algo es «smettere di». «Lasciare» es dejar una cosa o a una persona.", b.filter((x) => /^sm(?:ett|ess)/.test(x)));
  calque(/ (?:fini(?:sco|to|sce|amo|scono)|ven(?:go|iamo|gono)|vien[ei]) di (?=\p{L}+re )/u, / appena (?!finit)/, "conto", "«Acabo de…» es «ho appena…» o «sono appena…» más el participio. «Finire di» es terminar una tarea, y «venire di» no se dice.", ["appena", "ho", "sono"]);
  calque(/ lo sento /, / (?:dispiace|spiacente|scusi|scusa) /, "conto", "«Lo siento», para disculparse, es «mi dispiace». «Lo sento» es «lo oigo».", ["mi", "dispiace", "spiacente"]);
  calque(/ mi dispiaccio /, / (?:dispiace|dispiaciut[oa]) /, "conto", "«Lo siento» es «mi dispiace», siempre en esa forma.", ["dispiace", "dispiaciuto", "dispiaciuta"]);
  calque(/ a piede /, / a piedi /, "conto", "«A pie» va en plural: «a piedi».", ["piedi"]);
  if (/ con /.test(mine) && !/ con /.test(right) && a.some((w) => /^spos/.test(w)) && b.some((w) => /^spos/.test(w))) { const i = a.indexOf("con"); if (/^spos/.test(a[i - 1] ?? "") && !/^(?:mi|ti|si|ci|vi)$/.test(a[a.findIndex((w) => /^(?:ha|ho|hanno)$/.test(w)) - 1] ?? "") && a.some((w) => PERSON.avere.includes(w))) say("prep", "Sobra «con»: «casarse con» es «sposare» a alguien, sin preposición (o «sposarsi con»).", i); }
  // «Ho incontrato con lei»: salía «falta el artículo «l'»» y del «con» no se decía nada (docs/loop/ronda-17-profesor.md, I7).
  { const i = a.findIndex((w, k) => k > 0 && w === "con" && /^incontr/.test(a[k - 1])), who = a[i + 1] ?? "", k = b.findIndex((w) => /^incontr/.test(w)), self = a.slice(0, Math.max(i, 0)).some((w) => /^(?:mi|ti|si|ci|vi)$/.test(w)) || /r(?:mi|ti|si|ci|vi)$/.test(a[i - 1] ?? "");
    if (i > 0 && k >= 0 && !self && !b.includes("con") && !all.some((x) => x.some((w, n) => w === "con" && /^incontr/.test(x[n - 1] ?? "")))) {
      const alone = /^(?:lui|lei|loro|me|te|noi|voi)$/.test(who), c = b.findIndex((w) => /^(?:l'|lo|la|li|le|mi|ti|ci|vi)$/.test(w)), good = c >= 0 && c < k ? join(...b.slice(c, k + 1)) : b[k];
      if (alone) say("pronoun", `Pronombre: «encontrarse con» alguien es «incontrare» a alguien, sin «con». Aquí la persona es un pronombre: «${good}», no «${a[i - 1]} con ${who}».`, i - 1, i + 1, b.slice(Math.max(0, Math.min(c < 0 ? k : c, k)), k + 1));
      else say("prep", `Sobra «con»: «encontrarse con» alguien es «incontrare» a alguien, sin preposición.`, i);
    } }
  if (/ conosc\p{L}+ (?:che|cosa|cos'è|chi|come|com'è|dove|dov'è|quando|perché|quant[oaie]|quale?|quali|se) /u.test(mine) || a.some((w, i) => /^conosc/.test(w) && inf(a[i + 1]))) { const i = a.findIndex((w) => /^conosc/.test(w)), good = b.find((w) => /^(?:so|sai|sa|sappiamo|sapete|sanno|sap\p{L}+)$/u.test(w)); if (good && !anywhere(a[i])) say("saber", `Saber algo, o saber hacerlo, es «sapere»: «${good}», no «${a[i]}». «Conoscere» es para personas y lugares.`, i, i, [good]); }
  { const i = a.findIndex((w) => /^(?:so|sai|sa|sappiamo|sapete|sanno)$/.test(w)), good = b.find((w) => /^conosc/.test(w)); if (i >= 0 && good && esHas(/cono[zc]/) && !esHas(/contraseña|respuesta|camino|nombre|dirección|idioma|número|palabra|canción/) && !anywhere(a[i])) say("saber", `Conocer a una persona o un lugar es «conoscere»: «${good}», no «${a[i]}». «Sapere» es saber algo.`, i, i, [good]); }
  // «Mia madre è migliore» por «está mejor»: fallan el verbo y la palabra a la vez (docs/loop/ronda-16-profesor.md, menor 7).
  { const i = a.findIndex((w, k) => /^miglior[ei]$/.test(w) && /^(?:è|sono|sei|siamo|siete|era|erano|ero)$/.test(a[k - 1] ?? "")), j = b.indexOf("meglio"); if (i > 0 && j > 0 && /^st/.test(b[j - 1]) && !anywhere(a[i]) && !done.has(i) && !done.has(i - 1)) say("meglio", `Bien o bueno: «estar mejor» de salud o de ánimo es «stare meglio»: «${b[j - 1]} meglio». «${cap(a[i - 1])} ${a[i]}» es «${/^(?:sono|siamo|siete|erano)$/.test(a[i - 1]) ? "son mejores" : "es mejor"}», de calidad.`, i - 1, i, [b[j - 1], "meglio"]); }
  // «Una bene iniziativa»: salía «bene es masculino: un bene» (docs/loop/ronda-17-profesor.md, menor 13).
  for (const [w, r] of [["bene", /^buon/], ["male", /^cattiv/]] as const) { const i = a.indexOf(w), good = b.find((x) => r.test(x)); if (i >= 0 && good && !anywhere(w) && (nounOf(a[i + 1] ?? "") || DETS.has(a[i - 1] ?? "")) && !done.has(i)) say("meglio", `Bien o bueno: «${w}» acompaña a un verbo (${w === "bene" ? "sto bene" : "sto male"}). Para describir una cosa va «${good}»${b[b.indexOf(good) + 1] ? `: «${good} ${b[b.indexOf(good) + 1]}»` : ""}.`, i, i, [good]); }
  for (const [w, r, why] of [["migliore", "meglio", "«Migliore» va con un sustantivo (il migliore amico) o con «essere» (è migliore); con otro verbo va «meglio»"], ["migliori", "meglio", "«Migliori» va con un sustantivo o con «essere» (sono migliori); con otro verbo va «meglio»"], ["meglio", "migliore", "«Meglio» va con un verbo (sto meglio); con un sustantivo va «migliore»"], ["buono", "bene", "«Buono» es adjetivo; con un verbo como «stare» va «bene»"]] as const) {
    const i = a.indexOf(w), verb = a.slice(0, Math.max(i, 0)).filter((x) => !ADV.test(x)).at(-1) ?? "";
    // «Il gatto è migliore»: con «essere» es la forma de manual. La app la corregía con una regla falsa (docs/loop/ronda-17-profesor.md, G1).
    if (/^miglior/.test(w) && /^(?:è|sono|sei|siamo|siete|ero|eri|era|eravamo|eravate|erano|fosse|fossero|sia|siano|essere|esser|sar\p{L}+|stat[oaie])$/u.test(verb)) continue;
    if (i >= 0 && b.includes(r) && !anywhere(w) && !b.includes(w) && !done.has(i) && !(w === "meglio" && !nounOf(a[i + 1] ?? ""))) say("meglio", `Bien o bueno: ${why}: aquí va «${r}», no «${w}».`, i, i, [r]);
  }

  // --- 10b. Frases armadas como en español (spanishWays.ts)
  if (es) spanishWays({ a, b, es, at, anywhere, has, say: (kind, text, from, to = from, want) => { for (let i = from; i <= to; i++) if (done.has(i)) return; say(kind, text, from, to, want); } });

  // «Mi io chiamo John», «non io capisco» (docs/loop/ronda-18-disenador.md, G1).
  { const i = a.findIndex((w, k) => /^(?:io|tu|lui|lei|noi|voi|loro)$/.test(w) && /^(?:non|mi|ti|si|ci|vi)$/.test(a[k - 1] ?? "") && isVerbForm(a[k + 1] ?? "") && !has(a[k - 1], w));
    if (i > 0) say("clitic-order", `Orden de las palabras: «${a[i]}» va delante de «${a[i - 1]}»: «${a[i]} ${a[i - 1]} ${a[i + 1]}».`, i - 1, i, [a[i], a[i - 1]]); }
  // «Abbiamo studiato inglese da tre anni»: el «da» está bien y falla el tiempo (docs/loop/ronda-17-profesor.md, menor 11).
  { const mine_ = verbGroups(a, ctx.verbs).find((g) => g.tense === "passato"), good = mine_ && verbGroups(b, ctx.verbs).find((g) => g.tense === "presente" && g.inf.some((x) => mine_.inf.includes(x))), from = timeUses(a).find((u) => u.kind === "da");
    if (mine_ && good && from && timeUses(b).some((u) => u.kind === "da") && !all.some((x) => verbGroups(x, ctx.verbs).some((g) => g.tense === "passato" && g.inf.some((y) => mine_.inf.includes(y))))) say("fa", `Tiempo: lo que empezó antes y todavía sigue va en presente: «${good.words.join(" ")} … da ${from.phrase}», no «${mine_.words.join(" ")}».`, mine_.from, mine_.to, good.words); }
  { const i = a.findIndex((w, k) => /^stat[oaie]$/.test(w) && /^(?:sono|sei|è|siamo|siete|ero|era|erano)$/.test(a[k - 1] ?? "") && WITH_ESSERE.test(a[k + 1] ?? "") && !/^(?:mort|stat)/.test(a[k + 1]));
    if (i > 0 && !b.some((w) => /^stat[oaie]$/.test(w))) say("aux", `Auxiliar: sobra «${a[i]}»: el pasado de este verbo se hace solo con «essere» y el participio: «${a[i - 1]} ${a[i + 1]}».`, i); }
  if (a[0] === "come" && /^(?:siccome|poiché|visto|dato)$/.test(b[0] ?? "") && /^¿?como(?!\p{L})/u.test(es) && !all.some((x) => x[0] === "come")) say("conto", `Expresión: «como», cuando da la razón al principio, es «${b[0]}»: «${b.slice(0, 3).join(" ")}…». «Come» es «cómo», o «como» al comparar.`, 0, 0, [b[0]]);
  for (const t of timeSlips(a, b, all)) if (!done.has(t.at)) say("fa", t.text, t.at, t.at, t.want);

  // --- 11. Palabras que significan otra cosa
  const esWord = (re: RegExp) => new RegExp(`(?<!\\p{L})(?:${re.source})`, "u").test(es);
  if (es) for (let i = 0; i < a.length; i++) {
    const w = a[i];
    if (done.has(i) || anywhere(w)) continue;
    // La palabra buena puede estar en otra respuesta: «una direzione e-mail» se comparaba con «una e-mail» (docs/loop/ronda-19.md).
    const ff = w === "polizia" && a[i - 1] === "di" ? undefined : FALSE_FRIENDS.find(([it, , trigger, good]) => it.test(w) && esWord(trigger) && [b, ...all].some((ws) => ws.some((x) => good.test(x) && !a.includes(x))));
    // «Las encontré» puede ser «le ho incontrate»: con «trovare» solo se corrige si se encuentra una cosa.
    if (ff && /^incontr/.test(w) && (!/^(?:un|una|un'|uno|il|la|l'|qualcosa)$/.test(a[i + 1] ?? "") || /encuentr\p{L}* (?:a|con) |encontr\p{L}* (?:a|con) /u.test(es))) continue;
    if (ff) { const good = [b, ...all].flat().find((x) => ff[3].test(x) && !a.includes(x))!, wrong = out.findIndex((o) => o.kind === "agr" && o.text.startsWith(`Concordancia: «${w}»`)); if (wrong >= 0) out.splice(wrong, 1); say("friend", `Falso amigo: «${w}» existe, pero es otra cosa (${ff[1]}). Aquí va «${good}».`, i, i, [good]); continue; }
    const also = ALSO_SPANISH[w], good = also && es.match(/\p{L}+/gu)?.some((t) => plain(t) === plain(w)) ? b.find((x) => also[1].test(x) && !a.includes(x)) : undefined;
    if (good) { say("spanish", `Palabra del español: «${w}» no se dice así en italiano${also[0] ? ` (allí sería ${also[0]})` : ""}. Aquí va «${good}».`, i, i, [good]); continue; }
    for (const group of GROUPS) {
      const m = group.find(([it]) => it === w), g = group.find(([it, sp]) => it !== w && b.includes(it) && !a.includes(it) && new RegExp(`(?<!\\p{L})(?:${sp.source})(?!\\p{L})`, "u").test(es));
      if (m && g && !new RegExp(`(?<!\\p{L})(?:${m[1].source})(?!\\p{L})`, "u").test(es)) { say("meaning", `Significado: «${w}» es «${m[2]}». La consigna pide «${g[2]}»: «${g[0]}».`, i, i, [g[0]]); break; }
    }
    const this_ = /^(?:quest|quell?|que[ig])/.exec(w)?.[0] ?? "", r = at(i);
    if (!nounOf(a[i + 1] ?? "") || /^(?:mod[oi]|manier[ae]|punto)$/.test(a[i + 1])) continue;   // «in questo modo» vale por «de esa manera»
    if (/^quest(?:o|a|i|e|')$/.test(w) && /^que(?:l|ll\p{L}|ll'|i|gli)$/u.test(r) && /(?<!\p{L})(?:es[eao]s?|aquel\p{L}*)(?!\p{L})/u.test(es) && !/(?<!\p{L})est[eao]s?(?!\p{L})/u.test(es)) say("demo", `Significado: «${w}» es «este, esta». La consigna dice «ese» o «aquel»: «${r}».`, i, i, [r]);
    else if (/^qu/.test(this_) && /^que(?:l|ll\p{L}|ll'|i|gli)$/u.test(w) && /^quest/.test(r) && /(?<!\p{L})est[eao]s?(?!\p{L})/u.test(es) && !/(?<!\p{L})(?:es[eao]s?|aquel\p{L}*)(?!\p{L})/u.test(es)) say("demo", `Significado: «${w}» es «ese, aquel». La consigna dice «este»: «${r}».`, i, i, [r]);
  }

  // --- 12. La persona del verbo, también en los verbos que no están en las tablas
  for (let i = 0; i < a.length; i++) {
    const w = a[i], r = at(i);
    if (!near2 || a.filter((x) => CLITIC.test(x)).join() !== b.filter((x) => CLITIC.test(x)).join() || done.has(i) || !r || w === r || anywhere(w) || nounOf(w) && nounOf(r) || AVERE.test(w) || ESSERE.test(w)) continue;
    const hw = personsOf(w, ctx.verbs), hr = personsOf(r, ctx.verbs), same = hw.filter((x) => hr.some((y) => y.inf === x.inf && y.tense === x.tense && x.tense !== "congiuntivo"));
    if (!same.length || a[i - 1] === "e" && !/^(?:io|tu|noi|voi)$/.test(a[0]) || nounOf(w) && DETS.has(a[i - 1] ?? "")) continue;
    // En un mandato, «guarda» y «guardi» son tú y usted: la persona no se puede nombrar con la tabla del presente.
    const start = i === 0 || (i === 1 && /^(?:non|si|ti|mi)$/.test(a[0])), who = ["yo", "tú", "él, ella o usted", "nosotros", "ustedes (voi)", "ellos"], p = (hits: typeof hw) => [...new Set(hits.filter((h) => h.tense === same[0].tense && h.inf === same[0].inf).map((h) => who[h.person]))];
    if (start && !/\?/.test(ref) && same[0].tense === "presente" && !/^(?:0|3|5)$/.test(String(same[0].person)) && p(hr).some((x) => /tú|él|ustedes/.test(x))) continue;
    const pw = p(hw), pr = p(hr);
    if (pw.some((x) => pr.includes(x)) || [w, r].some((x) => nounOf(x) || adjOf(x)) || (hr.some((x) => x.tense === "congiuntivo") && b.slice(0, pair[i]).some((x) => /^(?:che|nonostante|benché|sebbene|quanto|come|se|perché|prima|magari)$/.test(x)))) continue;
    // El español no siempre dice la persona: «tenía» es yo o él, y «tienen», ustedes o ellos. Ahí no se afirma nada.
    const [x, y] = [same[0].person, hr.find((h) => h.inf === same[0].inf && h.tense === same[0].tense)!.person].sort();
    if ((x === 0 && y === 2 && same[0].tense !== "presente" && same[0].tense !== "futuro") || (x === 4 && y === 5) || (x === 2 && y === 5) || (x === 2 && y === 4)) continue;
    say("person", `Conjugación de «${same[0].inf}»: «${w}» es la forma de ${pw.join(" o ")}; aquí va la de ${pr.join(" o ")}: «${r}».`, i, i, [r]);
  }

  // «Facilemente», «lentomente», y «si stanca facile» por «facilmente».
  for (let i = 0; i < a.length; i++) {
    const fix = done.has(i) || anywhere(a[i]) ? undefined : menteFix(a[i]), r = at(i);
    if (fix) say("mente", `${b.includes(fix.good) ? `«${fix.good}», no «${a[i]}».` : `«${a[i]}» no existe: es «${fix.good}».`} ${fix.why}`, i, i, [fix.good]);
    else if (!done.has(i) && !anywhere(a[i]) && adverbOf(a[i], r, a.slice(0, i))) say("mente", `cómo se hace algo lo dice el adverbio: «${r}», no «${a[i]}» (que describe a una persona o una cosa).`, i, i, [r]);
  }

  // --- 13. Palabras que no son italianas
  for (let i = 0; i < a.length; i++) { const good = Object.hasOwn(SPANISH_PLACES, a[i]) ? SPANISH_PLACES[a[i]] : ""; if (good && !done.has(i) && !anywhere(a[i]) && anywhere(good.toLowerCase())) say("spanish", `Palabra del español: «${cap(a[i])}» en italiano es «${good}».`, i, i, [good.toLowerCase()]); }
  for (let i = 0; i < a.length; i++) {
    const w = a[i].replace(/^'|'$/g, "");
    if (done.has(i) || w.length < 3 || /\d|'/.test(w) || names.has(w) || (i === 0 && /^\p{Lu}/u.test(said.trim()) && refNames.has(w)) || anywhere(w) || isItalian(w) || ctx.tongue?.(w) === "it" || !/^\p{L}+$/u.test(w)) continue;
    const near = b.filter((x) => !a.includes(x) && likeness(w, x) >= 0.7).sort((x, y) => likeness(w, y) - likeness(w, x))[0], source = spanishSource(w, es, ctx.tongue);
    const r = near ?? (at(i) && !a.includes(at(i)) && !DETS.has(at(i)) && at(i).length > 2 && (a[i - 1] === b[pair[i] - 1] || a[i + 1] === b[pair[i] + 1]) ? at(i) : undefined);
    const inPlace = !!near && (a.length === 1 || a[i - 1] === b[b.indexOf(near) - 1] || a[i + 1] === b[b.indexOf(near) + 1]) && !(b[b.indexOf(near) - 1] === "in" && a[i - 1] !== "in");
    // «Il mio borso»: lo que falla es el género, que la tarjeta advierte; no es una errata (docs/loop/ronda-20-principiante.md, menor 3).
    const flip = r && r.length > 3 && w.slice(0, -1) === r.slice(0, -1) && nounOf(r)?.n === "s" && ((w.endsWith("o") && r.endsWith("a") && nounOf(r)!.g === "f") || (w.endsWith("a") && r.endsWith("o") && nounOf(r)!.g === "m")) ? r : undefined;
    if (flip) say("spelling", `Género: en italiano es ${nounOf(flip)!.g === "f" ? "femenino" : "masculino"} y termina en «-${flip.at(-1)}»: «${flip}», no «${w}».`, i, i, [flip]);
    else if (source && r && plain(source) === r && w !== r) say("spelling", `Ortografía: «${w}» no existe en italiano. Se escribe «${r}».`, i, i, [r]);
    else if (/^refrigerator[ei]$/.test(w) && r) say("spanish", `«${w}» es el nombre técnico del aparato. El de la cocina se llama «${r}».`, i, i, [r]);
    else if (source && !(near && likeness(w, near) > likeness(w, plain(source)))) say("spanish", `Palabra del español: «${w}» no existe en italiano${plain(source) === plain(w) ? "" : `; sale de «${source}»`}.${r ? ` Aquí va «${r}».` : ""}`, i, i, r ? [r] : []);
    else if (/^(?:bevere|bevendo)$/.test(w) && b.includes("bere")) say("spelling", "El infinitivo de «bevo» es «bere», no «bevere».", i, i, ["bere"]);
    else if (r && near2 && /[aeiou]s?$/.test(w) && !/[jkwxy]/.test(w) && !(near && near.length > 3)) say("unknown", `«${w}» no existe en italiano. Aquí va «${r}».`, i, i, [r]);
    else if (near && inPlace && !DETS.has(near) && near.length > 3) say("spelling", `Ortografía: «${w}» no existe en italiano. Se escribe «${near}».`, i, i, [near]);
  }
  // Está en el diccionario por otro verbo («temprano» es de «temprare»), pero aquí es la palabra de la consigna tal cual.
  if (es) for (let i = 0; i < a.length; i++) {
    const w = a[i];
    if (done.has(i) || w.length < 4 || anywhere(w) || names.has(w) || ctx.tongue?.(w) !== "es" || !(es.match(/\p{L}+/gu) ?? []).some((t) => plain(t) === plain(w))) continue;
    const r = at(i), good = r && !a.includes(r) && r.length > 2 && !DETS.has(r) && (a[i - 1] === b[pair[i] - 1] || a[i + 1] === b[pair[i] + 1]) ? r : "";
    say("spanish", `Palabra del español: «${w}» no se dice así en italiano.${good ? ` Aquí va «${good}».` : ""}`, i, i, [good]);
  }
  // «Lei piace il gelato»: es un solo error, y se anunciaban tres (docs/loop/ronda-20-profesor.md, menor 6).
  const same = [/^Pronombre: quien siente/, /^Falta la «a»/, /^Falta la preposición «a»/], first = same.find((r) => out.some((x) => r.test(x.text)));
  // --- Ronda 23: errores claros que la app «no reconocía» y contaba como otra manera de decirlo (docs/loop/ronda-23-profesor.md, menores 1, 3, 8 y 9).
  const MONTH = /^(?:gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)$/, MISCOUNT: Record<string, string> = { vinti: "venti", treci: "tredici", treici: "tredici", dodeci: "dodici", quindeci: "quindici", sedeci: "sedici", dui: "due", nueve: "nove", sessenta: "sessanta", settenta: "settanta", ottenta: "ottanta", noventa: "novanta", quarenta: "quaranta", cinquenta: "cinquanta", trenti: "trenta" };
  const HOUR = /^(?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici)$/, MANY = /^(?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|\p{L}{2,}dici|dicia\p{L}+|vent\p{L}+|trent\p{L}+|\p{L}+anta|cento|mille|\p{L}*mila|molt[ie]|tant[ie]|poch[ie]|alcun[ie])$/u;
  for (let i = 0; i < a.length; i++) {
    const w = a[i], next = a[i + 1] ?? "", after = a[i + 2] ?? "";
    if (w === "di" && b.includes("di'") && !a.includes("di'") && (i === 0 || (i === 1 && /^(?:e|ma|dai|allora)$/.test(a[0])))) say("spelling", "Ortografía: la orden de «dire» a un amigo se escribe con apóstrofo, «di'». Sin él, «di» es la preposición «de».", i, i, ["di'"]);
    if (w === "in" && /^cint[aeo]$/.test(next) && b.some((x) => /^incint[ae]$/.test(x))) say("spelling", `Ortografía: «${b.find((x) => /^incint[ae]$/.test(x))}» se escribe junto, en una sola palabra.`, i, i + 1, ["incinta"]);
    if (w === "gente" && b.includes("gente")) { const v = personsOf(next, ctx.verbs), k = b.indexOf("gente"), good = b[k + 1] ?? ""; if ((next === "sono" || (v.length && v.every((x) => x.person === 5))) && !/^(?:sono|\p{L}+no)$/u.test(good) && !anywhere(next)) say("agr", `Concordancia: «gente» es singular, como en español: «la gente ${good}», no «la gente ${next}».`, i + 1, i + 1, [good]); }
    if (/^c'(?:è|era)$/.test(w) && MANY.test(next) && b.includes("ci") && b.some((x) => /^(?:sono|erano)$/.test(x))) say("agr", `Concordancia: con más de una cosa va «ci ${w === "c'è" ? "sono" : "erano"}», no «${w}»: «ci ${w === "c'è" ? "sono" : "erano"} ${next}».`, i, i, ["ci", w === "c'è" ? "sono" : "erano"]);
    if (/^(?:nel|nello|nell['’]?|nella|dal|dallo|dall['’]?|al|allo|all['’]?)$/.test(w) && MONTH.test(next) && !/^(?:del|dell['’]?|di|scorso|prossimo|\d+|duemila\p{L}*)$/u.test(after) && b.includes(next) && !anywhere(w)) say("prep", `Preposición: con los meses no va artículo: ${/^d/.test(w) ? `«da ${next}»` : `«a ${next}» o «in ${next}»`}, no «${w}${/['’]$/.test(w) ? "" : " "}${next}».`, i, i, [/^d/.test(w) ? "da" : "a", "ad", "in"]);
    if (MISCOUNT[w] && b.includes(MISCOUNT[w]) && !anywhere(w)) say("spelling", `Ortografía: el número se escribe «${MISCOUNT[w]}», no «${w}».`, i, i, [MISCOUNT[w]]);
    if (/^(?:è|era)$/.test(w) && next === "le" && HOUR.test(after) && b.includes("le") && b.some((x) => /^(?:sono|erano)$/.test(x))) say("hour", `Concordancia: la hora va en plural desde las dos: «${w === "è" ? "sono" : "erano"} le ${after}». Con «è» solo van «l'una», «mezzogiorno» y «mezzanotte».`, i, i, [w === "è" ? "sono" : "erano"]);
    if (/^(?:altro|altra)$/.test(w) && b[b.indexOf(w) + 1] === next && next && !DETS.has(a[i - 1] ?? "") && !/^(?:qualche|ogni|nessun\p{L}*|quest\p{L}*|quel\p{L}*|un\p{L}*|senza|quell['’]|un['’]|l['’]|\p{L}*['’])$/u.test(a[i - 1] ?? "") && b.some((x, j) => /^un(?:['’])?$/.test(x) && /^altr[oa]$/.test(b[j + 1] ?? "")) && !has(a[i - 1] ?? "", w)) say("article", `Falta el artículo: «otro» y «otra» llevan «un» en italiano: «${w === "altra" ? "un'altra" : "un altro"} ${next}».`, i, i, ["un", "un'"]);
  }
  // Los más repetidos que quedaban sin nombre (docs/loop/ronda-24.md): solo donde ninguna regla de arriba dijo nada.
  for (const t of frequentErrors(a, b, all, es)) if (!done.has(t.from) && !done.has(t.to)) say(t.kind, t.text, t.from, t.to, t.want);

  return out.some((x) => x.kind === "piace") && first ? out.filter((x) => first.test(x.text) || !same.some((r) => r.test(x.text))) : out;

  /** Con quién concuerda lo que sigue a «essere»: el pronombre o el sustantivo que abre la oración. Nada si hay dos cosas unidas o algo dudoso. */
  function subjectBefore(ws: readonly string[], end: number): { word: string; g?: Gender; n?: Num; sure: boolean } | undefined {
    let from = end;
    while (from > 0 && !/^(?:che|perché|se|quando|ma|e|ed|o|però|quindi|mentre|dove|come|cosa|chi|quanto)$/.test(ws[from - 1])) from--;
    let seg = ws.slice(from, end).filter((w) => !/^(?:non|si|ci|mi|ti|vi|mai|già|anche|ora|adesso|oggi|domani|sempre|ieri)$/.test(w));
    if (from > 0 && /^(?:e|ed|o)$/.test(ws[from - 1])) return undefined;
    if (!seg.length) return undefined;
    if (seg.length === 1 && /^(?:noi|voi)$/.test(seg[0])) return { word: seg[0], n: "p", sure: true };
    if (seg.length === 1 && seg[0] === "lui") return { word: "lui", g: "m", n: "s", sure: true };
    if (seg.length === 1 && seg[0] === "lei") return /(?<!\p{L})ella(?!\p{L})/u.test(es) || !/usted/.test(es) && TOPICS.female.test(es) ? { word: "lei", g: "f", n: "s", sure: true } : undefined;
    if (seg.length === 1 && /^quest[oaie]$/.test(seg[0])) return { word: seg[0], g: /[oi]$/.test(seg[0]) ? "m" : "f", n: /[oa]$/.test(seg[0]) ? "s" : "p", sure: false };
    if (!DETS.has(seg[0]) && !NUMBER.has(seg[0])) return undefined;
    const many = NUMBER.has(seg[0]);
    seg = seg.slice(1);
    while (seg.length > 1 && (POSS.test(seg[0]) || (adjOf(seg[0]) && !nounOf(seg[0])) || DETS.has(seg[0]))) seg = seg.slice(1);
    const n = nounOf(seg[0]);
    if (!n || seg.slice(1).some((w, k) => /^(?:e|ed|o)$/.test(w) || (personsOf(w, ctx.verbs).length && !nounOf(w) && !adjOf(w)) || (k > 0 && DETS.has(w) && DETS.get(w)!.prep !== "di"))) return undefined;
    const det = DETS.get(ws[from] === "tutti" || ws[from] === "tutte" ? ws[from + 1] : ws[ws.indexOf(seg[0], from) - 1] ?? "");
    return { word: seg[0], g: n.g, n: n.n ?? (many ? "p" : det?.n), sure: true };
  }
}

/** Clases tan amplias que tener la misma no quiere decir que sea el error de la lección. */
const BROAD = /^(?:spanish|friend|prep|spelling|unknown|meaning|person|agr|number|allomorph)$/;
/** El error seguro que la lección enseña a evitar: el de sus códigos, o el mismo que el «No digas» de su tarjeta. Ahí la frase no demuestra la lección. */
export function taughtError(said: string, ref: string, accepted: readonly string[], ctx: TypicalCtx, codes: readonly string[] = [], trap?: { wrong: string; right: string } | null): string | undefined {
  const mine = typicalErrors(said, ref, accepted, ctx);
  if (!mine.length) return undefined;
  const card = trap ? typicalErrors(trap.wrong, trap.right, [trap.right], { ...ctx, es: "" }) : [];
  /** En la lección de los lugares, «lontano da» y «davanti a» son la lección, no un detalle. */
  const place = (x: Typical) => x.kind === "prep" && codes.includes("ERR_VOC_DIREZIONI") && /«(?:lontan[oaie]|vicin[oaie]|davanti|accanto|di fronte|fronte)(?!\p{L})/u.test(x.text);
  return mine.find((x) => isTaught(x.kind, codes) || place(x) || card.some((y) => y.kind === x.kind && (!BROAD.test(x.kind) || y.of.join() === x.of.join())))?.text;
}

/** Meses y días en medio de la frase con mayúscula: en italiano van con minúscula. Es un aviso, no un fallo. */
export function capitalNote(said: string, ref: string): string | undefined {
  const w = [...said.matchAll(/(?<=[\p{L}\d,;'’]\s?)(?:Gennaio|Febbraio|Marzo|Aprile|Maggio|Giugno|Luglio|Agosto|Settembre|Ottobre|Novembre|Dicembre|Luned[iì]|Marted[iì]|Mercoled[iì]|Gioved[iì]|Venerd[iì]|Sabato|Domenica)(?!\p{L})/gu)].map((m) => m[0]).find((x) => !ref.includes(x));
  return w && `Ojo: los meses y los días van con minúscula en italiano: «${w.toLowerCase()}», no «${w}».`;
}
