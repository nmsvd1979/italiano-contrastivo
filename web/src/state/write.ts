import { madeUpVerb } from "./madeUpVerb";
import { synonymsOf } from "./synonyms";
import type { Item } from "../generated/item";
import type { PackSentence } from "../content/load";
import { alignWords } from "./align";
import { adjOf, isInfinitive, isItalian, nounOf, verbForms } from "./lexicon";
import { asClose, closeness, equivalents, joinSpelling, NEAR_ENOUGH, samePerson } from "./equivalents";

/**
 * Corrección de «Escribe en italiano». Compara con la traducción guardada, que es UNA de varias posibles: por eso se tolera lo que no
 * cambia el sentido (mayúsculas, puntuación, apóstrofo con espacio, pronombre sujeto io/tu/noi/voi, que el italiano puede omitir) y,
 * para lo demás, quien responde puede declarar que su versión también es válida. Los acentos NO se perdonan: «perche» no es «perché».
 */
export type WriteResult = { result: "ok" | "typo" | "accent" | "wrong"; best: string; /** Con `typo`: las palabras mal escritas (tuyas → guardadas). */ typos?: [string, string][]; /** Se explica solo respecto de `best`, no de otra versión aceptada. */ only?: boolean };

/** Unidades cuyo tema ES la ortografía y el sonido: ahí una letra de más o de menos sí es el error. */
export const SPELLING_CODES = new Set(["ERR_CONSONANTE_DOPPIA", "ERR_C_G_PALATAL", "ERR_SC_PALATAL", "ERR_GLI_PALATAL", "ERR_GN_Z_SPELLING"]);

/** Distancia de edición con trasposición de letras vecinas (atomsfera ↔ atmosfera cuenta 1). */
function distance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
const doubles = (w: string) => w.replace(/([b-df-hj-np-tv-z])\1/g, "$1");
/** «Imparito» por «imparato»: la terminación del participio equivocada es gramática, no un descuido (docs/loop/ronda-04-profesor.md, I1). */
const otherEnding = (mine: string, want: string): boolean => { const a = mine.match(/([aiu])t[oaie]$/), b = want.match(/([aiu])t[oaie]$/); return !!a && !!b && a[1] !== b[1]; };
/**
 * ¿Es un descuido de ortografía y no otra palabra? Palabra larga (6 letras o más; de 9 o más se toleran 2 letras), mismo comienzo y mismo final (las dos últimas letras:
 * «cinese»/«cinesi» o «abito»/«abita» son gramática y NO se perdonan) y la diferencia solo en medio.
 */
/** «Pagado» por «pagando», «utilizzamo» por «utilizziamo», «tornarò» por «tornerò»: es la forma del verbo, no un descuido (barrido de la ronda 8). */
const otherForm = (mine: string, want: string): boolean =>
  // «Apriendo», «doveresti», «ripeterelo», «porché»: la regla que se enseña, no un descuido. En un gerundio solo se perdona la doble (docs/loop/ronda-14.md, G).
  !!madeUpVerb(mine) || /^(?:dov|pot|and|av|sap|ved|viv|cad)r(?:o|ai|a|emo|ete|anno|ei|esti|ebbe|emmo|este|ebbero)$/.test(want) ||
  // «Razione» no es «ragione» mal escrita: es otra palabra.
  (isItalian(mine) && isItalian(want)) || (/[ae]ndo$/.test(want) && doubles(mine) !== doubles(want)) || (/rr(?:o|ai|a|emo|ete|anno|ei|esti|ebbe|emmo|este|ebbero)$/.test(want) && !/rr/.test(mine)) || /^porche$/.test(mine) || (/[aei]re(?:l[oaie]|[mtcv]i)$/.test(mine) && !/[aei]re(?:l[oaie]|[mtcv]i)$/.test(want))
  // «Lontano dell'aeroporto»: la preposición va pegada por el apóstrofo, y es otra.
  || (/^\p{L}+'\p{L}/u.test(mine) && /^\p{L}+'\p{L}/u.test(want) && mine.split("'")[0] !== want.split("'")[0]) ||
  (/[ai]d[oaie]$/.test(mine) && !/[ai]d[oaie]$/.test(want)) || (/iamo$/.test(want) && !/iamo$/.test(mine)) || (/er(?:o|ai|a|emo|ete|anno)$/.test(want) && /ar(?:o|ai|a|emo|ete|anno)$/.test(mine));
/**
 * «Cenendo» por «cenando», «parlevo» por «parlavo», «dormete» por «dormite»: la vocal de delante de la terminación dice de qué grupo es el verbo. Es
 * gramática, no un descuido (docs/loop/ronda-12-profesor.md, G1: una prueba con los ocho gerundios mal formados daba 8 de 8).
 */
const VERB_TAIL = /^(?:ndo|v(?:[oia]|amo|ate|ano)|t[oaie]|r(?:e|o|a|ai|emo|ete|anno|ei|esti|ebbe|emmo|este|ebbero)|ss(?:i|e|imo|ero)|st[ei]|mmo|rono)$/;
const otherVowel = (mine: string, want: string): boolean => {
  const i = mine.length === want.length ? [...mine].findIndex((c, k) => c !== want[k]) : -1;
  const tail = want.slice(i + 1);
  if (i <= 1 || mine.slice(i + 1) !== tail) return false;
  return (/[aei]/.test(mine[i]) && /[aei]/.test(want[i]) && VERB_TAIL.test(tail)) || (tail === "no" && /[aeo]/.test(mine[i]) && /[ao]/.test(want[i]));   // «costono» por «costano»
};
const slip = (mine: string, want: string): boolean =>
  mine.length >= 6 && want.length >= 6 && !otherEnding(mine, want) && !otherForm(mine, want) && !otherVowel(mine, want) && mine[0] === want[0] && mine.slice(-2) === want.slice(-2) && distance(mine, want) <= (want.length >= 9 ? 2 : 1);

/** Al principio el sujeto se omite, salvo que no sea el del verbo que sigue: «Io e lei siamo amiche», «Tu ciao, sei Ana?», «Tu è perché…». */
const SUBJECT = /^(io|tu|noi|voi)\s+(?!(?:e|ed|o|no|ciao|grazie|salve|buongiorno|è|ha)(?:\s|$))/;
const clean = (s: string) =>
  joinSpelling(s.normalize("NFC").toLowerCase().replace(/[’`´]/g, "'").replace(/'\s+/g, "'").replace(/[.,;:!?¡¿«»"“”()]/g, " ").replace(/\s+/g, " ").trim()).replace(SUBJECT, "");
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "");


/**
 * Si la consigna en español nombra al sujeto («Él…», «Ella…»), poner u omitir «lui»/«lei» al comienzo no cambia el sentido: se tolera
 * (auditoría 2026-11-25: «Él no sabe tocar…» → «Non sa suonare…» marcaba error al escribir «Lui non sa…»). 
 */
const thirdPerson = (es?: string): RegExp | undefined => {
  if (!es) return undefined;
  const words = new Set(es.toLowerCase().normalize("NFC").split(/[^\p{L}]+/u));
  const p = [words.has("él") ? "lui" : "", words.has("ella") ? "lei" : "", words.has("ellos") || words.has("ellas") ? "loro" : ""].filter(Boolean);
  // Sin «él» ni «ella» en la consigna («Se despierta a mediodía») puede ser cualquiera de los dos, siempre que siga un verbo de esa persona.
  return p.length ? new RegExp(`^(${p.join("|")})\\s+`) : /^(?:(?:lui|lei)\s+(?=(?:(?:non|si|mi|ti|lo|la|ci|gli|le|ne)\s+)*(?:ha|è|può|\p{L}{2,}[ae])(?:\s|$))|loro\s+(?=(?:(?:non|si|mi|ti|lo|la|li|le|ci|gli|ne)\s+)*(?:sono|\p{L}+no)(?:\s|$)))/u;
};

const NOT_BEFORE_SUBJECT = /^(?:con|per|di|da|a|su|tra|fra|come|e|o|ma|anche|solo|neanche|nemmeno|pure|sono|sei|siamo|siete|sto|stai|sta|stiamo|state|stanno|ho|hai|ha|abbiamo|avete|hanno|che|di)$/;
/**
 * En medio de la frase el sujeto solo se pone u omite pegado a SU verbo: «normalmente io mi alzo», «parlate voi arabo?». Antes se quitaba de cualquier
 * sitio, y «Mi io chiamo John», «Non io capisco» o «Vuole una nuova lui macchina» salían «¡Correcto!» (docs/loop/ronda-18-disenador.md, G1).
 */
const PERSON: Record<string, [number, RegExp]> = { io: [0, /(?:o|ò|ei|bbi|ssi|ia|ii)$/], tu: [1, /[ia]i?$/], lui: [2, /[aeòàùìè]$/], lei: [2, /[aeòàùìè]$/], noi: [3, /mo$/], voi: [4, /te$/], loro: [5, /no$/] };
const BLOCKS = /^(?:mi|ti|si|ci|vi|ne|lo|la|li|le|gli|il|i|un|una|uno|non|(?:de|da|ne|su|a)(?:l|llo|lla|lle|i|gli)|(?:mi|tu|su)[oa]|miei|tuoi|suoi|mie|tue|sue|nostr[oaie]|vostr[oaie]|quest[oaie]|quel|quell[oaie]|quei|quegli|ogni|qualche|qualsiasi|molt[oaie]|poc[oa]|poch[ie]|tant[oaie]|troppo|più|meno|quasi|in)$/;
const NO_VERB = /^(?:due|tre|quattro|cinque|sette|otto|nove|dieci|piove|nevica|bisogna|occorre|perché|allora|sempre|anche|bene|male|insieme|forse|oltre|dove|quando|mentre|se|quale|ciò|abbastanza|così|troppo|niente|nulla|là|lì|qui|qua|già|più|mai|cosa|chi|che|come)$/;
const BETWEEN = /^(?:non|mi|ti|si|ci|vi|ne|lo|la|li|le|gli|me|te|se|ce|ve|glie\p{L}+|oggi|ieri|domani|stasera|stamattina|adesso|ora|sempre|spesso|già|ancora|solo|poi|proprio|davvero|\p{L}+mente)$/u;
const FINITE = /^(?:sono|sei|è|siamo|siete|ero|eri|era|erano|ho|hai|ha|abbiamo|avete|hanno|vivo|vivi|vive|sto|stai|sta|so|sai|sa|fai|fa|vai|va|dai|dà|dici|dice|bevi|beve|credo|parto|parti|parte|canto|canti|conto|conti|arrivi|studi|lavori|lavoro|gioco|giochi|sogno|sogni|ballo|balli|bisogno|scrive|legge|legga)$/;
const verbOf = (w: string, who: string): boolean => { const [n, end] = PERSON[who]; return !NO_VERB.test(w) && (verbForms(w).some((h) => h.person === n) || (end.test(w) && !BLOCKS.test(w) && !NOT_BEFORE_SUBJECT.test(w) && !isInfinitive(w) && (FINITE.test(w) || (!nounOf(w) && !adjOf(w) && !verbForms(w).length))) || (FINITE.test(w) && end.test(w))); };
/** Participios de los verbos con «essere»: «è lei andata» no se dice. */
const MOVED = /^(?:nat|andat|venut|arrivat|partit|uscit|entrat|tornat|rimast|stat|cadut|mort|salit|sces|diventat|alzat|svegliat)[oaie]$/;
const MODAL = /^(?:vogl\p{L}+|vuo[il]\p{L}*|poss\p{L}+|puoi|può|pote\p{L}+|dev[oie]|devono|dobbiamo|dovete|dov\p{L}+|potr\p{L}+|vorr\p{L}+|s[oa]|sai|sapete|sappiamo|sanno|prefer\p{L}+)$/u;
/** ¿El sujeto, entre `prev` y lo que sigue, está junto a su verbo? */
const besideVerb = (who: string, prev: string, after: string): boolean => {
  const next = after.split(" ").filter(Boolean), k = next.findIndex((w) => !BETWEEN.test(w)), v = (k >= 0 ? next[k] : "").replace(/^(?:l|m|t|s|c|v|n)'/, "");
  if (NOT_BEFORE_SUBJECT.test(prev) || BLOCKS.test(prev)) return false;
  // Detrás del verbo recalca («vengo io»), pero no parte «vuole mangiare», «è andata» ni un sustantivo de su adjetivo («una macchina lui giapponese»).
  return (!!v && verbOf(v, who) && !(adjOf(prev) && nounOf(v) && !FINITE.test(v))) || (verbOf(prev, who) && (FINITE.test(prev) || !nounOf(prev)) && !(MODAL.test(prev) && /^(?:non|più)$|^\p{L}+(?:re|rsi|rlo|rla|rli|rle|rti|rmi|rci|rvi)$/u.test(next[0] ?? "")) && !(/^(?:è|era|ha|aveva|sarà)$/.test(prev) && MOVED.test(next[0] ?? "")));
};
/** «Sei tu Ana?» y «tu sei Ana?» preguntan lo mismo. El sujeto io/tu/noi/voi también se omite en medio («Normalmente io mi alzo»). No tras una preposición ni donde se opone a otro («anche io», «e tu?»). */
const innerSubject = (s: string, es = ""): string => bareThird(innerFirst(s, es), es);
/**
 * «Secondo me lui ha torto» = «secondo me ha torto» (docs/loop/ronda-14.md). Si el español nombra a uno solo («él»), «lui» se pone u omite en medio; si no
 * nombra a nadie, solo tras una palabra que abre la frase. Con los dos («Mientras él leía, ella escribía») el pronombre dice quién hace qué: no se toca.
 */
const OPENS = /^(?:me|te|noi|voi|oggi|ieri|domani|ora|adesso|sempre|spesso|poi|allora|quando|se|mentre|perché|forse|così)$/;
function bareThird(s: string, es: string): string {
  const he = /(?<!\p{L})él(?!\p{L})/iu.test(es), she = /(?<!\p{L})ella(?!\p{L})/iu.test(es), they = /(?<!\p{L})ell[oa]s(?!\p{L})/iu.test(es), said = new Set(s.match(/(?<!\p{L})(?:lui|lei|loro)(?!\p{L})/gu));
  if (said.size !== 1 || +he + +she + +they > 1) return s;
  return s.replace(/(?<=(?:^|\s)(\p{L}+)\s)(lui|lei|loro)\s+(?=(?:(?:non|si|mi|ti|lo|la|ci|gli|le|li|ne|vi)\s+)*(\p{L}+))/gu, (m, prev: string, who: string, verb: string, at: number) =>
    besideVerb(who, prev, s.slice(at + m.length)) && (who === "loro" ? /(?:no|nno)$/ : /^(?:è|può|ha)$|[aeòàù]$/).test(verb) && (he || she || they ? (who === "lui" ? he : who === "lei" ? she : they) : OPENS.test(prev) && !/(?<!\p{L})usted/iu.test(es)) ? "" : m);
}
const innerFirst = (s: string, es: string): string =>
  // «Lei» es «usted» (o «ella»): se puede poner u omitir en «come sta», «come si chiama»… y, si la consigna trata de usted, en cualquier parte como
  // sujeto («Buongiorno, Lei come si chiama?»). Si el español dice «él», no: ahí «lei» cambia de persona.
  (/(?<!\p{L})él(?!\p{L})/iu.test(es) ? s : s.replace(/(^|\s)(come (?:sta|si chiama)|di dov'è) lei(?=\s|$)/gu, "$1$2").replace(/(^|\s)lei (?=(?:come (?:sta|si chiama)|di dov'è)(?:\s|$))/gu, "$1")
    .replace(/(?<=(^|\s)(\p{L}+)\s)lei\s+(?=\p{L})/gu, (m, _s: string, prev: string, at: number, all: string) => (/(?<!\p{L})usted(?!\p{L})/iu.test(es) && besideVerb("lei", prev, all.slice(at + m.length)) ? "" : m)))
    .replace(/(^|\s)(sei|siete) (?:tu|voi) (?=(\p{L}+))/gu, (m, gap: string, be: string, next: string) => (MOVED.test(next) ? m : `${gap}${be} `)).replace(/(?<=(?:^|\s)(\p{L}+)\s)(io|tu|noi|voi)\s+(?=\p{L})/gu, (m, prev: string, who: string, at: number, all: string) => (besideVerb(who, prev, all.slice(at + m.length)) ? "" : m));

/**
 * Si una respuesta guardada vale con «sono stato» y con «sono stata», el español no dice quién habla y las demás también valen con los dos: a una mujer
 * se le tachaba «Alcuni anni fa sono stata» (docs/loop/ronda-12-profesor.md, I7).
 */
const OPEN = /(?<=(?<!\p{L})(?:sono|sei|siamo|siete|ero|eri|sarò|sarai|sarei|saresti|mi sono|ti sei)\s+(?:(?:già|appena|sempre|mai|molto|così|più|non)\s+)?)(\p{L}{2,}(?:t|s|n|r|c|d|l|v|p|z|g))([oaie])(?!\p{L})/u;
const OTHER: Record<string, string> = { o: "a", a: "o", i: "e", e: "i" };
const twinOf = (a: string): string | undefined => { const m = OPEN.exec(a); return m ? a.slice(0, m.index) + m[1] + OTHER[m[2]] + a.slice(m.index + m[0].length) : undefined; };
export function bothGenders(stored: readonly string[]): string[] {
  const twins = stored.map(twinOf);
  if (!twins.some((t) => t && stored.includes(t))) return [...stored];
  return [...stored, ...twins.filter((t): t is string => !!t && !stored.includes(t))];
}
/** Lo guardado y, si se sabe qué se quería decir, sus equivalentes (salve = ciao, ora = adesso…). Lo guardado va primero: gana los empates. */
export const acceptedForms = (stored: readonly string[], es?: string): string[] => { const all = bothGenders(stored); return [...all, ...all.flatMap((a) => equivalents(a, es).slice(1))]; };
/** Terminaciones del imperfetto y del condicional que van con cada sujeto. */
const WITH_SUBJECT: Record<string, RegExp> = { io: /(?:vo|rei|^ero)$/, tu: /(?:vi|resti|^eri)$/, lui: /(?:va|rebbe|^era)$/, lei: /(?:va|rebbe|^era)$/, noi: /(?:vamo|remmo)$/, voi: /(?:vate|reste)$/ };
/**
 * «Hablaba» puede ser yo o él, así que se guardan «Parlavo…» y «Parlava…»; pero quien escribe «Io» ya eligió: «Io parlava» no vale por «Parlava»
 * (barrido de la ronda 8).
 */
const fitsSubject = (answer: string, stored: string): boolean => {
  const said = /^\s*(io|tu|lui|lei|noi|voi)\s/i.exec(answer)?.[1].toLowerCase();
  const verb = /^(?:(?:non|mi|ti|si|ci|vi|lo|la|li|le|gli|ne)\s+)*(\p{L}+)/iu.exec(stored.trim())?.[1].toLowerCase() ?? "";
  return !said || !/(?:[aei]v(?:[oia]|amo|ate)|r(?:ei|esti|ebbe|emmo|este)|^er[oia])$/.test(verb) || WITH_SUBJECT[said].test(verb);
};
/** «Quando io era qui»: el sujeto escrito y su verbo no van juntos, en cualquier parte de la frase. No tras «e» («mio fratello ed io parlavamo»). */
const clash = (answer: string): boolean =>
  [...answer.toLowerCase().matchAll(/(?<!\p{L})(?<!\b(?:e|ed|o|di|a|da|per|con|che|come)\s)(io|tu|noi|voi)\s+((?:(?:non|mi|ti|si|ci|vi|lo|la|li|le|gli|ne)\s+)*\p{L}+)/gu)].some((m) => !fitsSubject(m[0], m[2]))
  // «Lui è arrivata»: con «È arrivata» entre las respuestas, salía correcta. «Lei è arrivato» no se mira: puede ser usted.
  || [...answer.toLowerCase().matchAll(/(?<!\p{L})lui\s+(?:non\s+)?(?:si\s+)?(?:è|era|sarà|sembra)\s+(?:(?:già|molto|più|così|sempre|appena|stat[oa])\s+)?(\p{L}+)/gu)].some((m) => adjOf(m[1])?.g === "f" && !nounOf(m[1]));
/** «Lui è arrivata» se compara con «Lui è arrivato», no con «Lei è arrivata»: el sujeto es el que escribiste. */
const subjectOf = (s: string): string | undefined => /^[^\p{L}]*(lui|lei)(?!\p{L})/iu.exec(s)?.[1].toLowerCase();
const otherSubject = (answer: string, a: string): boolean => { const mine = subjectOf(answer), its = subjectOf(a); return !!mine && !!its && mine !== its; };
export function gradeWrite(answer: string, stored: string[], es?: string, strictSpelling = false, /** Lo que la lección evalúa: ahí una letra mal no se perdona. */ taught?: string, /** ¿La palabra escrita existe en italiano o es del español? Entonces no es un descuido: «pulizia» no es «polizia». */ tongue?: (w: string) => "it" | "es" | undefined, /** Se pregunta una palabra suelta: solo se perdona la consonante doble. */ single = false): WriteResult {
  const strictWords = new Set(taught ? fold(clean(taught)).split(" ") : []);
  const forms = acceptedForms(stored, es), fitting = forms.filter((a) => fitsSubject(answer, a) && !otherSubject(answer, a)), accepted = fitting.length ? fitting : forms;
  const third = thirdPerson(es);
  // «Far colazione» y «fare colazione», «aver detto» y «avere detto» son lo mismo.
  const full = (s: string) => s.replace(/(?<!\p{L})(far|aver|voler|poter|dover|saper)(?=\s\p{L})/gu, "$1e").replace(/(?<!\p{L})co([li])(?=\s\p{L})/gu, (_, x: string) => (x === "l" ? "con il" : "con i"));   // «col programma» = «con il programma»
  // «Lo ha interrotto» y «la ha vista» valen igual que con apóstrofo, si el participio concuerda («lo ha vista» no).
  const elided = (s: string) => s.replace(/(?<!\p{L})(?:lo(?= \p{L}+ (?:\p{L}+ )?\p{L}+[ts]o(?!\p{L}))|la(?= \p{L}+ (?:\p{L}+ )?\p{L}+[ts]a(?!\p{L}))) (?=(?:ho|hai|ha|abbiamo|avete|hanno|avev\p{L}+) )/gu, "l'");
  const norm = (s: string) => innerSubject(full(elided(third ? clean(s).replace(third, (m, ...x) => { const w = clean(String(x.at(-1))).slice(m.length).split(" ").find((y) => !BETWEEN.test(y)) ?? "", h = verbForms(w); return h.some((y) => y.person === 0) && !h.some((y) => y.person === 2 || y.person === 5) ? m : ""; }) : clean(s))), es);
  const mine = norm(answer);
  /** Los nombres propios de la consigna: «Kioto» por «Kyoto» es la grafía española, no el tema (docs/loop/ronda-16-principiante.md, menor 2). */
  const names = new Set([...(es ?? "").matchAll(/(?<=\p{L},?\s)\p{Lu}\p{L}{3,}/gu)].map((m) => fold(m[0].toLowerCase())));
  const off = clash(answer);
  if (!off) for (const a of accepted) if (norm(a) === mine) return { result: "ok", best: a };
  // «Teléfono», «cartolería»: la tilde española en medio de la palabra no la cambia por otra. Se perdonaba «mattita» y no esto (docs/loop/ronda-16-profesor.md,
  // menor 5). El acento final sí distingue («papà», «è») y sigue contando.
  if (!off && !strictSpelling) for (const a of accepted) {
    const aw = norm(a).split(" "), pairs = mine.split(" ").map((w, i): [string, string] => [w, aw[i] ?? ""]).filter(([w, r]) => w !== r);
    if (aw.length === mine.split(" ").length && pairs.length > 0 && pairs.length <= 2 && pairs.every(([w, r]) => w.length === r.length && fold(w) === r && w.at(-1) === r.at(-1))) return { result: "typo", best: a, typos: pairs };
  }
  if (!off) for (const a of accepted) if (fold(norm(a)) === fold(mine)) return { result: "accent", best: a };
  if (!strictSpelling && !off) {
    // Un descuido de ortografía en una palabra larga no es no saber la frase: se acepta, diciendo cuál era (en los temas de ortografía, no).
    const mw = mine.split(" ");
    for (const a of accepted) {
      const aw = norm(a).split(" ");
      if (aw.length !== mw.length) continue;
      const typos: [string, string][] = [];
      let all = true;
      aw.forEach((w, i) => { if (w !== mw[i]) { if (!/^(\p{L}+)re(?:mo \1remmo|mmo \1remo)$/u.test(`${mw[i]} ${w}`) /* «vorremo» es otro tiempo: querremos */ && fold(w) !== fold(mw[i]) && !strictWords.has(fold(w)) && names.has(fold(mw[i])) && mw[i].length === w.length && distance(fold(mw[i]), fold(w)) === 1) typos.push([mw[i], w]); else if (fold(w) !== fold(mw[i]) && !/^(\p{L}+)re(?:mo \1remmo|mmo \1remo)$/u.test(`${mw[i]} ${w}`) && !strictWords.has(fold(w)) && slip(fold(mw[i]), fold(w)) && !(tongue?.(mw[i]) && doubles(mw[i]) !== doubles(w)) && (!single || doubles(fold(mw[i])) === doubles(fold(w)))) typos.push([mw[i], w]); else all = false; } });
      if (all && typos.length > 0 && typos.length <= 2) return { result: "typo", best: a, typos };
    }
  }
  // La guardada más parecida, contando también lo que sobra o falta: «Vive accanto di me» se compara con «Vive accanto a me» y no con «Vive di
  // fianco a me», que llevaba a decir «sobra «accanto»» (docs/loop/ronda-04-profesor.md, G1). Solo si se parece de verdad: si no, se muestra la
  // guardada, que es la que se enseñó («a presto» no debe enseñar «a dopo» en vez de «arrivederci»: docs/loop/ronda-05-principiante.md, I1).
  // Una palabra casi igual cuenta casi entera: «Beve suco» se parece a «Beve succo», no a «Beve del succo» (barrido de la ronda 8).
  const near = (a: string) => closeness(answer, a);
  const mates = off && subjectOf(answer) ? accepted.filter((a) => subjectOf(a) === subjectOf(answer)) : [], pool = mates.length ? mates : accepted;
  const best = pool.reduce((b, a) => (near(a) >= NEAR_ENOUGH && near(a) > near(b) + 1e-9 && !asClose(answer, pool[0], a) ? a : b), pool[0]);
  return { result: "wrong", best: samePerson(answer, best, pool) };
}

/**
 * Pista tras un primer intento fallido: no da la respuesta, solo ayuda a reconstruirla. Si las palabras eran las correctas y fallaba el
 * acento, lo dice; si no, deja a la vista lo que ya estaba bien y tapa solo lo que falla («Mi ______ alle sette»). Si nada coincide, da la
 * primera palabra.
 */
export function writeHint(first: WriteResult, mine: string): string {
  if (first.result === "accent") return "Las palabras son las correctas, pero un acento falta, sobra o va hacia el otro lado.";
  // El sujeto que no escribiste no falta: con «__ vado a _____» se ponía «Io» y se gastaba el segundo intento (docs/loop/ronda-16-principiante.md, menor 1).
  const PRONOUN = /^(?:io|tu|lui|lei|noi|voi|loro)$/i, all = alignWords(first.best, mine).original, segs = all.length > 1 && all[0].changed && PRONOUN.test(all[0].text) && !PRONOUN.test(/\p{L}+/u.exec(mine)?.[0] ?? "") && all.slice(1).some((s) => !s.changed) ? all.slice(1) : all;
  const none = segs.every((s) => s.changed);
  if (segs.every((s) => !s.changed)) return "Pista: tienes todas las palabras; sobra alguna o va en otro orden.";
  // «Arrabbiato», «l'avvocato»: de una sola palabra se deja solo cómo empieza; antes la pista era la respuesta (docs/loop/ronda-15-profesor.md, menor 3).
  if (none && segs.length === 1) { const [, art = "", first_ = "", rest = ""] = /^(\p{L}+['’])?(\p{L})(.*?)[.?!]?$/u.exec(segs[0].text) ?? []; return `Pista: «${art}${first_}${"_".repeat(Math.max(2, rest.length))}».`; }
  const shown = segs.map((s, i) => (!s.changed || (none && i === 0) ? s.text : "_".repeat(Math.max(2, s.text.replace(/[^\p{L}\p{N}]/gu, "").length))));
  return `Pista: «${shown.join(" ").replace(/[.]$/, "")}».`;
}

/** ¿La explicación ya nombra todo lo que la pista taparía? «No va «me», sino «mi». Pista: «Io __ chiamo Luis»» daba la palabra y la escondía. */
export function hintSaid(first: WriteResult, mine: string, why: string): boolean {
  const quoted = new Set([...why.matchAll(/«([^»]+)»/g)].flatMap((m) => clean(m[1]).split(" ")));
  const missing = alignWords(first.best, mine).original.filter((s) => s.changed).flatMap((s) => clean(s.text).split(" "));
  return first.result !== "accent" && missing.length > 0 && missing.every((w) => quoted.has(w));
}

export type WriteItem = Extract<Item, { type?: "translate_es_it" }> & { /** Palabras de la respuesta que aún no se enseñaron: se dan como ayuda, para medir el tema y no el vocabulario. */ new_words?: [string, string | null][]; /** La forma que enseña la lección dentro de la frase: si tu versión la trae, lo que difiere no es el tema. */ target?: string };
/** ¿La versión escrita trae la forma de la lección? */
/** «mail» también está en «e-mail», y «esperienza» en «dell'esperienza»; «un amico» no está en «un'amico», ni «è» en «c'è». */
export const hasTarget = (answer: string, target?: string): boolean => {
  if (!target) return false;
  const said = ` ${clean(answer)} `, want = clean(target);
  if (want.endsWith("'") && said.includes(` ${want}`)) return true;   // «dell'» va pegado a lo que sigue: «vorrei dell'acqua» (docs/loop/ronda-17-profesor.md, menor 3)
  return said.includes(` ${want} `) || (want.length > 2 && (said.includes(`'${want} `) || said.includes(`-${want} `)));
};
/**
 * La forma de la lección tal como queda en la versión con la que se compara: si la guardada dice «Le piace…» y se escribió «Gli piace…», que
 * también vale, lo que hay que buscar es «gli». Solo cuando las dos frases van palabra a palabra.
 */
export const targetIn = (best: string, stored: string, target?: string): string | undefined => {
  if (!target || hasTarget(best, target)) return target;
  const a = clean(stored).split(" "), b = clean(best).split(" "), t = clean(target).split(" ");
  const at = a.length === b.length ? a.findIndex((_, i) => t.every((x, k) => a[i + k] === x)) : -1;
  return at < 0 ? target : b.slice(at, at + t.length).join(" ");
};
const AUX = /^(?:ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete)$/;
const LEI = /(?:^| )(?:come sta|si chiama|scusi|mi scusi)(?: |$)/, TU = /(?:^| )(?:come stai|ti chiami|scusa|scusami)(?: |$)/;
const PLACE = "(?:accanto|di fronte|davanti|di fianco|a fianco|vicino|intorno|attorno)";
/**
 * La forma está, pero falla otra cosa que esa lección también enseña (docs/loop/ronda-04-profesor.md, I2): el trato en los saludos («Salve, come ti
 * chiami?» a un «usted»), la persona del auxiliar en el pasado («ho comprato» por «compró») y la locución entera de lugar («in fronte al»).
 */
export function missesLesson(answer: string, right: string, target: string, codes: readonly string[]): boolean {
  const mine = clean(answer), good = clean(right), t = clean(target);
  if (codes.includes("ERR_VOC_SALUTI")) return (LEI.test(good) && TU.test(mine)) || (TU.test(good) && LEI.test(mine));
  // «Sto ballare», «sta cena»: la lección es el gerundio, no solo «stare». «Tom è fame»: lo que se siente va con «avere» (docs/loop/ronda-12-profesor.md, I1 e I2).
  // «Guardate a la lavagna», «voglio di la pizza»: la preposición sin juntar es la lección, aunque la palabra pedida sea otra de la frase (barrido de gramática).
  if (codes.some((c) => c === "ERR_PREP_ARTICLE_CONTRACTION" || c === "ERR_PARTITIVO") && /(?:^| )(?:a|di|da|in|su) (?:il|lo|la|i|gli|le|l') ?\p{L}/u.test(mine) && !/(?:^| )(?:a|di|da|in|su) (?:il|lo|la|i|gli|le|l') ?\p{L}/u.test(good)) return true;
  // «So ce avete ragione»: en la lección de «c» y «g», «che» y «chi» llevan «h» en cualquier parte de la frase.
  if (codes.includes("ERR_C_G_PALATAL")) { const ms = mine.split(" "), gs = good.split(" "); if (["che", "chi"].some((w) => gs.includes(w) && !ms.includes(w) && ms.some((m) => /^(?:c[ei]|qu[ei]|k[ei])$/.test(m) && !gs.includes(m)))) return true; }
  if (codes.includes("ERR_STARE_GERUNDIO")) { const ger = good.split(" ").find((w) => /[ae]ndo$/.test(w)); if (ger ? !mine.split(" ").includes(ger) : !/[ae]ndo(?: |$)/.test(mine)) return true; }
  if (codes.includes("ERR_VOC_SALUTE")) { const have = good.split(" ").find((w) => /^(?:ho|hai|ha|abbiamo|avete|hanno)$/.test(w)); if (have && !mine.split(" ").includes(have)) return true; }
  // «Porto i vestiti a la lavanderia»: en la lección de las tiendas, la preposición es la mitad de lo que se enseña (docs/loop/ronda-16-profesor.md, I5).
  if (codes.includes("ERR_VOC_NEGOZI")) { const shop = /(?:^| )in (\p{L}+(?:eria|ificio))(?: |$)/u.exec(good)?.[1]; if (shop && ` ${mine} `.includes(` ${shop} `) && !new RegExp(`(?:^| )(?:in|alla|nella|dalla) ${shop}(?: |$)`).test(mine)) return true; }
  if (codes.includes("ERR_COMPARATIVE_DI")) { const than = /(?:^| )((?:di|come) (?:me|te|lui|lei|noi|voi|loro))(?: |$)/.exec(good)?.[1]; if (than && !` ${mine} `.includes(` ${than} `)) return true; }   // «più giovane di io»
  // «Dove ha messi?»: sin el pronombre no se ve con qué concuerda el participio. «Siete state pagati»: uno de los dos participios no concuerda.
  if (codes.some((c) => /PARTICIPLE_AGREEMENT/.test(c))) {
    const clitic = (s: string) => /(?:^| )(li |le |lo |la |l'|mi |ti |ci |vi )(?:ho|hai|ha|abbiamo|avete|hanno)(?: |$)/.exec(s)?.[1], gs = good.split(" "), ms = mine.split(" ");
    if (codes.some((c) => /CLITIC/.test(c)) && clitic(good) && clitic(mine) !== clitic(good)) return true;
    if (gs.some((w) => /(?:[aiu]t|[rst]t|s)[oaie]$/.test(w) && w.length > 4 && !w.startsWith("tutt") && !ms.includes(w) && ms.some((m) => m.slice(0, -1) === w.slice(0, -1)))) return true;
  }
  if (codes.some((c) => /PARTICIP|_PP_|PASSATO|AUX/.test(c))) { const aux = good.split(" ").find((w) => AUX.test(w)); return !!aux && !mine.split(" ").includes(aux); }
  if (codes.includes("ERR_SPAZIO_PREP") && !t.includes(" ")) { const at = (s: string) => new RegExp(`(?:^| )${PLACE} ${t}(?: |$)`).test(s); return at(good) && !at(mine); }
  return false;
}
/**
 * ¿La respuesta demuestra lo que la lección enseña? Trae la forma en su sitio y al menos la mitad de la frase. Con formas de una o dos letras
 * («a», «si») se exige además una palabra vecina: solas aparecen en cualquier frase. En la prueba de una lección esto vale el punto, porque
 * reprobar los saludos por «è libero» no mide los saludos (docs/loop/ronda-02-principiante.md, G1).
 */
export function showsTarget(answer: string, right: string, target?: string, codes: readonly string[] = []): boolean {
  if (codes.includes("ERR_PERSONAL_A") && /(?<!\p{L})ad?\s+\p{Lu}/u.test(answer) && !/(?<!\p{L})ad?\s+\p{Lu}/u.test(right)) return false;   // «vedo Dana e a Corina»
  // Sin «a» personal no hay palabra que buscar: se demuestra con el verbo y la persona pegados, «visto Giorgio» (docs/loop/ronda-11-profesor.md, I5).
  if (!target && codes.includes("ERR_PERSONAL_A")) {
    const who = [...right.matchAll(/(?<!\p{L})(\p{Ll}{2,})\s+(\p{Lu}\p{L}+)/gu)].find((m) => !/^(?:in|di|da|su|con|per|tra|fra|signora?|signor)$/.test(m[1])), mine = clean(answer).split(" "), good = [...new Set(clean(right).split(" "))];
    return !!who && ` ${mine.join(" ")} `.includes(` ${who[1]} ${who[2].toLowerCase()} `) && good.filter((w) => mine.includes(w)).length * 2 >= good.length;
  }
  if (!hasTarget(answer, target) || missesLesson(answer, right, target!, codes)) return false;
  const mine = clean(answer).split(" "), good = clean(right).split(" "), t = clean(target!).split(" ");
  const common = [...new Set(good)].filter((w) => mine.includes(w)).length;
  if (common * 2 < new Set(good).size) return false;
  if (t.join("").length > 2) return true;
  const at = good.findIndex((_, i) => t.every((w, k) => good[i + k] === w));
  const text = ` ${mine.join(" ")} `;
  // «Lei sempre fa qualcosa»: el adverbio está en otro lugar, pero «fa» va con su frase (docs/loop/ronda-15-profesor.md, menor 1).
  if (codes.some((c) => /PRESENT/.test(c)) && at >= 0) { const lean = (ws: string[]) => ws.filter((w) => !/^(?:sempre|spesso|mai|già|ancora|anche|non)$/.test(w)), g = lean(good), a = ` ${lean(mine).join(" ")} `, k = g.findIndex((_, i) => t.every((w, j) => g[i + j] === w)); if ([[g[k - 1], ...t], [...t, g[k + t.length]]].some((x) => k >= 0 && x.every(Boolean) && a.includes(` ${x.join(" ")} `))) return true; }
  return at < 0 || [[good[at - 1], ...t], [...t, good[at + t.length]]].some((x) => x.every(Boolean) && text.includes(` ${x.join(" ")} `));
}

/** Palabras de gramática que salen en cualquier frase: que falte una no dice nada de la lección. */
const COMMON = new Set("una uno del dei gli che con per nel sul dal non mio mia tuo tua suo sua loro essere stare sono altra altro verbo persona lugar una uomo donna plural singular".split(" "));
/**
 * ¿Falta algo de lo que la tabla de la lección enseña y que sí está en la respuesta? Con «Mai si arrendono» estaba «mai», y con «Non ho hambre»
 * estaba «ho», así que la app decía «lo de la lección está bien» (docs/loop/ronda-11-profesor.md, G1 e I1). «non … mai» pide además su orden,
 * con el verbo en medio. No dice que la frase esté mal: solo que no demuestra la lección.
 */
export function missesRow(answer: string, right: string, rows: readonly (readonly (string | null | undefined)[])[] = []): boolean {
  const ws = (s: string) => fold(clean(s)).replace(/'/g, " ").split(" ").filter(Boolean), mine = ws(answer), good = ws(right);
  const inOrder = (x: string[], [p, q]: string[]) => { const i = x.indexOf(p), j = x.lastIndexOf(q); return i >= 0 && j > i + 1; };
  for (const cell of rows.map((r) => r[1] ?? "")) for (const part of cell.split(/[,/;]/)) {
    const two = /^\s*([\p{L}]+)\s*…\s*([\p{L}]+)\s*$/u.exec(part);
    if (two) { const pair = [fold(two[1].toLowerCase()), fold(two[2].toLowerCase())]; if (inOrder(good, pair) && !inOrder(mine, pair)) return true; continue; }
    // Una expresión entera («ho la tosse», «di me», «fa caldo»): si está en la respuesta, tiene que estar en la tuya, también sus palabras cortas.
    const all = ws(part.replace(/[…+()=→-]/g, " ")), at = good.findIndex((w, i) => w === all[0] && all.every((x) => good.slice(i, i + all.length + 1).includes(x)));
    if (all.length > 1 && all.length < 5 && at >= 0) { let i = -1; for (const w of all) if (!/^(?:il|lo|la|i|gli|le|l|un|una|uno)$/.test(w) && (i = mine.indexOf(w, i + 1)) < 0) return true; }
    for (const w of all) if (w.length > 2 && !COMMON.has(w) && (w !== "cosa" || !part.includes("+")) && good.includes(w) && !mine.includes(w)) return true;
  }
  return false;
}

/** La ayuda no puede traer la palabra que se evalúa: «ho bisogno di = necesito» daba copiada la «gn» de la lección (docs/loop/ronda-18-profesor.md, I3). */
const helpFor = (s: PackSentence, target?: string) => (s.new_words ?? []).filter(([w]) => !target || !` ${clean(w)} `.includes(` ${clean(target)} `));
/** Ítem de escritura armado desde una oración validada: el español de pista y el italiano como respuesta. */
export const writeItemOf = (s: PackSentence, code?: string, target?: string): WriteItem =>
  ({ id: `write_${s.id}`, type: "translate_es_it", source_es: s.es, accepted_it: fitsHint(s.es, [s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])]), sentence_id: s.id, requires_server: false, review_status: "validated", ...(code ? { target_error_codes: [code] } : {}), ...(helpFor(s, target).length ? { new_words: helpFor(s, target) } : {}), ...(target ? { target } : {}) }) as WriteItem;

/**
 * «Corrige el error»: se ve la frase con el error típico del hispanohablante y hay que escribirla bien. Es el mismo ejercicio de escribir
 * (misma corrección), con otra consigna: en vez de traducir, se repara. El error mostrado sale de una pregunta de elegir ya publicada.
 */
export type FixItem = WriteItem & { fix_wrong: string };
export const fixItemOf = (s: PackSentence, code: string | undefined, wrong: string): FixItem =>
  ({ ...writeItemOf(s, code, changedIn(wrong, s.it)), id: `fix_${s.id}`, fix_wrong: wrong }) as FixItem;
/** Lo que cambia de la frase con el error a la buena: ahí está la lección, y una letra mal no se perdona (docs/loop/ronda-13-profesor.md, I4). */
export function changedIn(wrong: string, right: string): string | undefined {
  const a = right.trim().split(/\s+/), w = clean(wrong).split(" "), r = clean(right).split(" ");
  let i = 0, k = 0;
  while (i < r.length && w[i] === r[i]) i++;
  while (k < r.length - i && k < w.length - i && w[w.length - 1 - k] === r[r.length - 1 - k]) k++;
  const cut = (a.length === r.length ? a : r).slice(i, r.length - k).join(" ").replace(/[.,;:!?]+$/, "");
  return cut || undefined;
}
/** Devolver la frase del error tal cual no la corrige, aunque la diferencia sea de una letra. */
export const sameSentence = (a: string, b: string): boolean => clean(a) === clean(b);
/** Errores que lo son por su forma: la frase mostrada no es italiano (no vale «otra palabra» ni otro tiempo, que son frases correctas). */
const FIXABLE = new Set(["l1_calque", "omission", "morphological", "hypercorrection"]);
/** La frase errónea de una pregunta de elegir, si su error es de forma; si no, nada. */
export function fixableWrong(item: Item): string | undefined {
  if (item.type !== "choice_l1_distractor" || (item as { listen?: boolean }).listen) return undefined;   // las de escucha son de oído, no de corregir
  const calque = (item as { target_error_codes?: string[] }).target_error_codes?.[0];
  return item.options.find((o) => !o.correct && FIXABLE.has(o.distractor_kind ?? "") && (!o.error_code || o.error_code === calque))?.text;
}

export type WordGrade = { rating: 1 | 2 | 3; result: "ok" | "sin_articulo" | "articulo" | "acento" | "sinonimo" | "wrong"; expected: string };
/**
 * Corrige el repaso de una palabra en dirección español → italiano: se escribe la palabra CON su artículo («il latte»). Un sustantivo con
 * el artículo equivocado cuenta como fallo (es justo la trampa de género); sin artículo o con un acento mal, como «difícil».
 */
export function gradeWord(answer: string, form: string, art?: string): WordGrade {
  const expected = art ? (art.endsWith("'") ? art + form : `${art} ${form}`) : form;
  const mine = clean(answer), want = clean(expected);
  if (mine === want) return { rating: 3, result: "ok", expected };
  if (synonymsOf(form).some((x) => clean(x) === mine)) return { rating: 2, result: "sinonimo", expected };   // es italiano y significa eso: no es un error
  if (art && mine === clean(form)) return { rating: 2, result: "sin_articulo", expected };
  if (fold(mine) === fold(want)) return { rating: 2, result: "acento", expected };
  if (art && fold(mine.replace(/^(il|lo|la|l'|i|gli|le)\s*/, "")) === fold(clean(form))) return { rating: 1, result: "articulo", expected };
  return { rating: 1, result: "wrong", expected };
}

/**
 * Pista de persona cuando el español no la deja clara para el italiano: «ustedes» se dice con voi (o, formal, con Loro)
 * y «usted» con Lei. Sale de la respuesta guardada, así no contradice lo que se corrige. Vacía si no hace falta.
 */
/** Palabras en -ate, -ete, -ite que no son un verbo de «voi». */
const NOT_VOI = new Set(["passeggiate", "estate", "parete", "monete", "karate", "ospite", "nate", "sposate", "emozionate", "preoccupate", "patate", "serate", "sete", "rete", "pulite", "bagnate", "spalancate", "incrociate", "matite", "ripete"]);
/** ¿La frase italiana habla de «voi»? (forma de voi, o vostro); «siamo state» y «sono andate» son participios, no «voi». */
const usesVoi = (it: string): boolean =>
  [...it.toLowerCase().matchAll(/(?<!\p{L})(voi|vostr[oaie]|\p{L}+(?:ate|ete|ite)(?:vi|mi|lo|la|li|le|ci|ne|gli)?)(?!\p{L})/gu)]
    .some((m) => !NOT_VOI.has(m[1]) && !/(?:sono|siamo|erano|eravamo|essere|ho|hai|ha|abbiamo|hanno)\s+(?:\p{L}+\s+)?$/u.test(it.toLowerCase().slice(0, m.index)));

/**
 * Las respuestas que valen según la aclaración que se muestra. Si dice «(ustedes = voi)», «si alzano» ya no es otra traducción posible: es justo el
 * calco que la lección quiere evitar, y se aceptaba con «¡Correcto!» (docs/loop/ronda-05-profesor.md, G1).
 */
export function fitsHint(es: string, accepted: readonly string[]): string[] {
  const rest = accepted.slice(1);
  return [...accepted.slice(0, 1), ...(personHint(es, accepted) === "(ustedes = voi)" && usesVoi(accepted[0]) ? rest.filter((x) => usesVoi(x) || /^attent[ie] /iu.test(x) || /(?<!\p{L})vi(?!\p{L})/iu.test(x)) : rest)];
}

/** «Smetta di leggere» por «Deje de leer»: un pedido a «usted» que la consigna no aclara. «Piensas en mí» termina en -s, y es de tú. */
const formalOrder = (es: string, it: string): boolean => {
  const verb = /^[^\p{L}]*(?:non\s+)?(?:(?:mi|si|ci|lo|la|li|le|gli|ne)\s+)*(\p{L}+)/iu.exec(it)?.[1].toLowerCase() ?? "", said = /^[^\p{L}]*(?:no\s+)?(?:(?:me|se|nos|lo|la|los|las|le|les)\s+)*(\p{L}+)/iu.exec(es)?.[1].toLowerCase() ?? "";
  if (/(?<!\p{L})(?:te|ti|tú|tu|tus|contigo)(?!\p{L})/iu.test(es)) return false;   // «Te extraño»: es de tú
  const hits = verbForms(verb);
  // «Spegni la radio»: en los verbos en -ere e -ire, la forma en -i es de tú; la de usted acaba en -a («spenga», «scenda»).
  if (verb === "spegni" /* el diccionario la da como de un «spegnare» que no se usa */ || hits.some((h) => h.tense === "p" && h.person === 1 && !/are$/.test(h.inf))) return false;
  return hits.some((h) => h.tense === "s" && h.person <= 2) && !hits.some((h) => h.tense === "p" && h.person === 2) && /[ea](?:me|se|nos|lo|la|le)?$/.test(said) && !/s$/.test(said);
};
/**
 * «Haría mejor en volver»: «haría» es yo, él o usted, y solo valía «farei» (docs/loop/ronda-18-profesor.md, I5). Si nada en la frase lo aclara (un «yo», un «me»,
 * otro verbo en primera persona) y todas las respuestas van con «io», se dice.
 */
const EITHER_YO = /(?<!\p{L})(?:(?!(?:había|todavía|mediodía|día|tía|policía|compañía|energía|alegría|fotografía|\p{L}+[td]ería|\p{L}*librería|cafetería|panadería|lavandería|estaba bien)(?!\p{L}))\p{L}+(?:ría|aba|ía)|era|fuera|hubiera)(?!\p{L})/iu;
const SAYS_WHO = /(?<!\p{L})(?:yo|él|ella|usted|me|mí|mi|mis|conmigo|nos|nosotr[oa]s|(?!(?:así|aquí|allí|ahí|sí|mí|café|té|qué|porqué|también|bebé)(?!\p{L}))\p{L}+[éí]|tuve|dije|hice|puse|pude|quise|vine|estuve|supe|traje|he|sé|soy|estoy|voy|doy|\p{L}+zco|tengo|hago|pongo|salgo|vengo|digo)(?!\p{L})/iu;
const onlyIo = (es: string, it: readonly string[]): boolean => EITHER_YO.test(es) && !SAYS_WHO.test(es) && it.length > 0 && it.every((x) => /(?<!\p{L})(?:\p{L}+(?:rei|avo|evo|ivo)|ero)(?!\p{L})/iu.test(x) && !/(?<!\p{L})(?:nuovo|bravo|vivo|scrivo|arrivo|bevo|devo|privo|motivo|positivo)(?!\p{L})/iu.test(x));
export function personHint(es: string, it: readonly string[]): string {
  if (/\bustedes\b/i.test(es)) return it.some((x) => usesVoi(x) || /(?<!\p{L})(?:voi|vi|vostr[oaie]|\p{L}+(?:ate|ete|ite|rvi))(?!\p{L})/iu.test(x)) ? "(ustedes = voi)" : "(ustedes = loro)";
  if (/\(usted\)/i.test(es)) return "";   // la frase ya lo aclara
  if (/\busted\b/i.test(es)) return "(usted = Lei)";
  // «Piense en mí», «Puedo mostrarles los documentos»: el español no dice a quién y la respuesta sí (docs/loop/ronda-12-profesor.md, B2 y menor 1).
  if (/(?<!\p{L})(?:les(?=\s)|\p{L}+[aei]rles(?!\p{L}))/iu.test(es) && /(?<!\p{L})(?:vi|\p{L}+[aei]rvi)(?!\p{L})/iu.test(it[0] ?? "") && !/vosotr/i.test(es)) return "(les = a ustedes, voi)";
  if (/[.!?…]\s*$/.test(es) && formalOrder(es, it[0] ?? "")) return "(usted = Lei)";   // «tarde» → «tardi» no es una orden
  // «¿Cómo están hoy?» puede ser «ellos» o «ustedes»: si la respuesta es de voi, se dice (revisión simulada 2026-12-22).
  if (it[0] && usesVoi(it[0]) && !/(?<!\p{L})vosotr[oa]s(?!\p{L})/iu.test(es)) return "(ustedes = voi)";
  // «Viven en una casa alquilada» y «No creo en su religión» también valen por ustedes y por ellos; si solo se acepta una lectura, se dice cuál
  // (docs/loop/ronda-09-principiante.md, importante 1). La hora («Son las dos») y «Faltan dos días» no dejan duda: ahí ninguna respuesta lleva «loro».
  if (!/(?<!\p{L})(?:ell[oa]s|vosotr[oa]s)(?!\p{L})/iu.test(es) && it.some((x) => /^(?:non )?loro (?!due|tre)/i.test(x)) && !it.some(usesVoi)) return "(ellos = loro)";
  const bare = es.replace(/\([^)]*\)/g, "");
  if (/(?<!\p{L})sus?(?!\p{L})/iu.test(bare) && !/(?<!\p{L})(?:él|ell[oa]s?)(?!\p{L})/iu.test(es) && it.some((x) => /(?<!\p{L})(?:su[oae]|suoi)(?!\p{L})/iu.test(x)) && !it.some((x) => /(?<!\p{L})loro(?!\p{L})/iu.test(x))) return "(su = de una sola persona)";
  return onlyIo(bare, it) ? "(yo = io)" : "";
}
