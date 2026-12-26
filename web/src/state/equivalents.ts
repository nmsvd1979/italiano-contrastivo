import { adjOf, conjugate, inflect, isInfinitive, isVerbForm, nounOf, onlyVerb, verbForms } from "./lexicon";
/**
 * Respuestas igual de correctas que la guardada. La clave trae UNA forma de decirlo, y a veces el español de la consigna admite otra sin
 * ninguna pista que la descarte: «Hola» es «Ciao» o «Salve» si no se dice el trato, y «buongiorno» también se escribe «buon giorno».
 * Aquí viven esas equivalencias, una sola vez, para todos los ejercicios donde se escribe (huecos, traducir, lecturas).
 *
 * Solo sirven para ACEPTAR: no se enseñan. Cada regla exige la palabra española que la hace válida («dinero» → soldi / denaro) y, si hace
 * falta, el lugar de la frase. Escritas por una IA (2026-12-23), sin revisión de un hablante nativo: ante la duda, la regla no está.
 */

/** Saludos que el italiano admite en una o en dos palabras («arrivederci» no: solo se escribe junto) y «dove è», que es «dov'è» sin apóstrofo. */
const UNITS = ["zero", "uno", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci", "undici", "dodici", "tredici", "quattordici", "quindici", "sedici", "diciassette", "diciotto", "diciannove"];
const TENS = ["", "", "venti", "trenta", "quaranta", "cinquanta", "sessanta", "settanta", "ottanta", "novanta"];
/** 2–100 en palabras: «alle 9» es «alle nove». El 1 no, porque cambia (uno, una, un). */
export const numberWord = (n: number): string => n < 20 ? UNITS[n] : n === 100 ? "cento" : n % 10 === 0 ? TENS[n / 10] : `${/^[18]$/.test(String(n % 10)) ? TENS[Math.floor(n / 10)].slice(0, -1) : TENS[Math.floor(n / 10)]}${n % 10 === 3 ? "tré" : UNITS[n % 10]}`;
export const joinSpelling = (s: string): string =>
  s.replace(/(?<![\p{L}\d.,:])(\d{1,3})(?![\d\p{L}]|[.,:]\d)/gu, (m, d: string) => (+d >= 2 && +d <= 100 ? numberWord(+d) : m)).replace(/(?<!\p{L})(buon)\s+(giorno)(?!\p{L})/giu, "$1$2").replace(/(?<!\p{L})(buona)\s+(sera|notte)(?!\p{L})/giu, "$1$2").replace(/(?<!\p{L})(dov|com)e è(?!\p{L})/giu, "$1'è")
    .replace(/(?<!\p{L})([mts])['’](è|era)(?!\p{L})/giu, "$1i $2")   // «chi s'è sposato», «t'è piaciuta»
    .replace(/(?<!\p{L})debbo(no)?(?!\p{L})/giu, (_m, more?: string) => (more ? "devono" : "devo"))   // «debbo» es otra forma de «devo», menos usada
    .replace(/(?<!\p{L})(men)u(?!['’\p{L}])/giu, "$1ù")   // «menu» y «menù» son la misma palabra (Treccani trae «menu»)
    .replace(/^(\s*)(d)ì(?=\s)/iu, "$1$2i'");   // «Dì la verità»: la orden de «dire» con acento es menos usada, no un error

/** Personas que se dicen igual en masculino y en femenino: «un insegnante» es él y «un'insegnante», ella. Suenan igual. */
export const EITHER_PERSON = /^(?:insegnante|artista|autista|atleta|amante|adolescente|assistente|agente|abitante|interprete|ospite|erede|aiutante|utente|analista|economista|elettricista|estetista|ottimista|egoista|idealista|emigrante|immigrante)$/;
/** Lo que no se distingue de oído: «un insegnante» y «un'insegnante» (docs/loop/ronda-14.md, barrido de pantallas). */
export const byEar = (s: string): string => s.replace(/(?<!\p{L})un['’]\s?(\p{L}+)/giu, (m, w: string) => (EITHER_PERSON.test(w.toLowerCase()) ? `un ${w}` : m));

/** Se le habla a alguien por su título: «signora», «professore»… piden usted. */
const TITLE = /(?:^|[,\s])(?:signor[aei]?|signorina|professor(?:e|essa)?|dottor(?:e|essa)?)(?!\p{L})/iu;
/** El español trata de usted: ahí «ciao» y «scusa» no sirven. */
export const formal = (es: string, it: string): boolean => /\busted\b|trato formal/i.test(es) || /\bcome (?:sta|si chiama)\b/i.test(it) || TITLE.test(it);

type Ctx = { es: string; it: string; before: string; after: string; from: string; to: string };
type Rule = {
  /** Lo que tiene que decir el español. */
  es: RegExp;
  /** Formas intercambiables. Cada lista es un juego: masculino con masculino, plural con plural. */
  sets: string[][];
  when?: (c: Ctx) => boolean;
};

const ARTICLE_BEFORE = /(?:^|[\s'(«"])(?:il|lo|la|i|gli|le|un|uno|una|del|dello|della|dei|degli|delle|al|allo|alla|ai|agli|alle|nel|nello|nella|nei|negli|nelle|sul|sullo|sulla|sui|sugli|sulle|dal|dallo|dalla|dai|dagli|dalle|quel|quello|quella|quei|quegli|quelle|molti|molte|pochi|poche|tanti|tante|miei|tuoi|suoi)\s+$/iu;
/** Artículos y contracciones que solo van delante de consonante. */
const BEFORE_CONSONANT = /(?:^|[\s(«"'’])(?:il|i|del|dei|al|ai|dal|dai|nel|nei|sul|sui|quel|quei)\s+$/iu;
const startsClause = (before: string) => /(?:^|[.,;:!?«"]\s*)$/.test(before);
/** Tras «molto» va un comparativo o un adverbio: «molto meglio» es «mucho mejor», pero «tanto meglio» es «mejor así». */
const COMPARATIVE = /^\s+(?:di\s+)?(?:più|meno|meglio|peggio|maggior|minor|miglior|peggior|spesso|presto|prima|dopo)/iu;

/** «la macchina» y «l'auto»: al cambiar la palabra cambia también el artículo que la precede. */
const FEMININE: [string, string][] = [["la ", "l'"], ["una ", "un'"], ["della ", "dell'"], ["alla ", "all'"], ["nella ", "nell'"], ["sulla ", "sull'"], ["dalla ", "dall'"], ["quella ", "quell'"]];
const withArticle = (consonant: string, vowel: string): string[][] => FEMININE.map(([c, v]) => [c + consonant, v + vowel]);
/** «i soldi» es plural y «il denaro» singular: cambia lo que va delante; si después viene el verbo, también cambiaría, y no se toca. */
const MONEY: string[][] = [["i", "il"], ["dei", "del"], ["ai", "al"], ["nei", "nel"], ["sui", "sul"], ["dai", "dal"], ["quei", "quel"], ["molti", "molto"], ["tanti", "tanto"], ["troppi", "troppo"], ["pochi", "poco"]].map(([p, s]) => [`${p} soldi`, `${s} denaro`]);
const QUANTITY_BEFORE = /(?:^|\s)(?:molt|tant|poc|poch|tropp|quant|abbastanz)[oaie]\s+$/iu;
const PLURAL_VERB = /^\s+(?:non\s+)?(?:sono|erano|hanno|possono|servono|bastano|mancano|vanno|vengono|fanno)(?!\p{L})/iu;
/** Con el verbo detrás no se cambia uno por otro: de «Il denaro è importante» salía «I soldi è importante», y se daba por correcta (docs/loop/ronda-18-profesor.md, G1). */
const NEXT_WORD = /^\s+(?:non\s+)?(?:(?:mi|ti|si|ci|vi|gli|le)\s+)?(\p{L}+)/iu;
const VERB_AFTER = (after: string): boolean => { const w = NEXT_WORD.exec(after)?.[1].toLowerCase() ?? ""; return PLURAL_VERB.test(after) || /^(?:era|sarà|serve|basta|manca)$/.test(w) || onlyVerb(w) || (isVerbForm(w) && !nounOf(w) && !adjOf(w)); };

const LANGS: [string, string][] = [["italiano", "l'italiano"], ["inglese", "l'inglese"], ["spagnolo", "lo spagnolo"], ["francese", "il francese"], ["tedesco", "il tedesco"], ["portoghese", "il portoghese"], ["russo", "il russo"], ["cinese", "il cinese"], ["giapponese", "il giapponese"], ["arabo", "l'arabo"], ["esperanto", "l'esperanto"], ["latino", "il latino"], ["greco", "il greco"], ["coreano", "il coreano"]];
const LIVE: [string, string][] = [["vivo", "abito"], ["vivi", "abiti"], ["vive", "abita"], ["viviamo", "abitiamo"], ["vivete", "abitate"], ["vivono", "abitano"], ["vivere", "abitare"], ["vivevo", "abitavo"], ["vivevi", "abitavi"], ["viveva", "abitava"], ["vivevamo", "abitavamo"], ["vivevate", "abitavate"], ["vivevano", "abitavano"]];
const NEAR = /(?:davanti|di fronte|intorno|attorno|vicino|accanto|di fianco)\s+$/i;

/**
 * «¿Qué le gusta?» no dice si es a él, a ella o a usted: valen «gli» y «le» (docs/loop/ronda-08-principiante.md, G1). Solo si la frase española
 * empieza por ese «le», sin nadie nombrado antes ni aclarado después.
 */
const LE_ANYONE = /^[¿¡\s]*(?:(?:pero|y|cuál|cuáles|qué|por qué|cuándo|cuánto|no|ya|también|siempre|yo|tú|él|ella|nosotros|hace todo lo que)\s+)*le\s(?!.*(?<!\p{L})(?:a (?:él|ella|usted|la|mi|tu|su|\p{Lu}\p{L}+)|al)(?!\p{L}))(?!.*(?:\(|(?<!\p{L})(?:usted|él|ella|señora?|enferm[oa]|sol[oa])(?!\p{L})))/isu;
const TAKES_DATIVE = /^\s+(?:è\s+|ha\s+|ho\s+|hanno\s+|sono\s+)?(?:piac|manc|dà|da(?:i|nno|rò|to)|dev|telefon|sembr|serv|va(?!\p{L})|chie|dic|dett|scri|occorr|bast|interess|dispiac|fa(?!\p{L}))/iu;

/** «A ella le gusta…»: «A lei piace…» y «Le piace…», las dos. Con «anche», «solo» o un contraste hace falta la forma larga, y ahí no se toca. */
const LONG_SHORT: [RegExp, string, string][] = [["mí", "a me", "mi"], ["ti", "a te", "ti"], ["él", "a lui", "gli"], ["ella", "a lei", "le"], ["nosotr[oa]s", "a noi", "ci"], ["ustedes", "a voi", "vi"]].map(([p, long, short]) => [new RegExp(`^[¿¡\\s]*a ${p}(?!\\p{L})(?!.*(?:,|(?<!\\p{L})pero(?!\\p{L})))`, "isu"), long, short]);

/** La hora de antes de «e mezza»: «alle due», «all'una», «mezzogiorno». */
export const HOUR_BEFORE = /(?<!\p{L})(?:(?:le|alle|dalle|delle|sulle|verso le|per le)\s+(?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici)|(?:l|all|dall|dell|un)['’]una|mezzogiorno|mezzanotte)\s+$/iu;
const SHOPS = ["pasticceria", "gelateria", "libreria", "macelleria", "pescheria", "tabaccheria", "profumeria", "cartoleria", "gioielleria", "lavanderia", "panetteria"];
const MONTHS = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
/** El número del día, justo antes del mes: «il dieci», «l'undici», «il 3», «il primo». */
const DAY = "(?:primo|1°|\\d{1,2}|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici|\\p{L}+dici|dicia\\p{L}+|vent\\p{L}+|trent\\p{L}+)";
const DATE_DI = new RegExp(`(?<!\\p{L})((?:il\\s+|l['’])${DAY}) di (${MONTHS.join("|")})(?!\\p{L})`, "iu");
/** «Porto i vestiti alla lavanderia» vale, pero lo de todos los días es «in lavanderia»: el aviso, si lo guardado lleva «in». */
export function usualIn(said: string, stored: string): string | undefined {
  // «Il dieci di novembre» existe y se marcaba como error; la lección dice que es menos frecuente (docs/loop/ronda-23-profesor.md, I4).
  const date = DATE_DI.exec(said);
  if (date && !DATE_DI.test(stored)) return `Vale, pero lo normal es sin «di»: «${date[1].toLowerCase()} ${date[2].toLowerCase()}».`;
  const m = new RegExp(`(?<!\\p{L})(alla|nella) (${SHOPS.join("|")})(?!\\p{L})`, "iu").exec(said);
  return m && new RegExp(`(?<!\\p{L})in ${m[2]}(?!\\p{L})`, "iu").test(stored) ? `Vale: «${m[0].toLowerCase()}» se dice si piensas en una en particular. Lo habitual con las tiendas es «in ${m[2].toLowerCase()}», sin artículo.` : undefined;
}
const RULES: Rule[] = [
  // «Il mio miglior amico»: delante de un sustantivo, las dos (barrido de la ronda 19). «Miglior di» no existe.
  { es: /./, sets: [["migliore", "miglior"], ["peggiore", "peggior"], ["maggiore", "maggior"]], when: (c) => { const w = /^\s+(\p{L}+)/u.exec(c.after)?.[1].toLowerCase(); return !!w && !!nounOf(w) && !/^(?:s[^aeiou]|z|gn|ps|x|di$|che$)/.test(w); } },
  { es: /lo que(?!\p{L})/iu, sets: [["quello che", "quel che", "ciò che"]] },
  ...LONG_SHORT.map(([es, long, short]): Rule => ({ es, sets: [[`${long} non`, `non ${short}`], [long, short]], when: (c) => c.before === "" && /^\s+(?:è\s+|sono\s+)?(?:piac|manc|sembr|serv|interess|dispiac|bast|va di )/i.test(c.after) })),
  { es: LE_ANYONE, sets: [["gli", "le"]], when: (c) => TAKES_DATIVE.test(c.after) },
  { es: LE_ANYONE, sets: [["a lui", "a lei"]], when: (c) => c.before === "" && /^\s+(?:non\s+)?piac/i.test(c.after) },
  // Variantes que la revisión de la ronda 1 encontró rechazadas (docs/loop/ronda-01-profesor.md, G1).
  { es: /./, sets: LANGS, when: (c) => /(?:^|\s)(?:parl|studi|impar)\p{L}*\s+(?:(?:bene|anche|solo|molto bene|un po')\s+)?$/iu.test(c.before) },
  { es: /\bviv/i, sets: LIVE, when: (c) => /^\s+(?:a|ad|in|qui|qua|lì|là|vicino|accanto|di fianco|di fronte|davanti|con|da|al|alla|nel|nella|nell'|sopra|sotto)(?![\p{L}])/iu.test(c.after) },
  { es: /\bcasas?\b/i, sets: [["a casa mia", "alla mia casa"], ["a casa tua", "alla tua casa"], ["a casa sua", "alla sua casa"], ["a casa nostra", "alla nostra casa"], ["a casa vostra", "alla vostra casa"]], when: (c) => NEAR.test(c.before) },
  { es: /\bjunt[oa]s\b/i, sets: [["insieme", "assieme"]] },
  // Lo que la prueba final dio por «versión distinta» (docs/loop/ronda-14.md, barrido de pantallas).
  { es: /qué/i, sets: [["che cos'è", "cos'è", "che cosa è", "cosa è"], ["che cos'era", "cos'era", "che cosa era", "cosa era"]] },
  { es: /\bpiano\b/i, sets: [["pianoforte", "piano"]], when: (c) => !/(?<!\p{L})(?:al|primo|secondo|terzo|ultimo)\s+$/iu.test(c.before) },
  { es: /\bguap[oa]s?\b/i, sets: [["bello", "carino"], ["bella", "carina"], ["belli", "carini"], ["belle", "carine"]], when: (c) => !/^\s+\p{L}/u.test(c.after) },
  { es: /\bcorreos?\b|\be-?mails?\b|\bmails?\b/i, sets: [["una e-mail", "un'e-mail", "una email", "un'email", "una mail"], ["la e-mail", "l'e-mail", "la email", "l'email", "la mail"]] },
  // «Irse», sin decir adónde: «andare», «andarsene» o «andare via» (docs/loop/ronda-13-disenador.md, I6).
  ...([["irnos", "andarcene"], ["irte", "andartene"], ["irme", "andarmene"], ["irse", ""]] as const).map(([es, own]) => ({ es: new RegExp(`\\b${es}\\b`, "i"), sets: [["andare", "andare via", ...(own ? [own] : [])]], when: (c: { after: string }) => /^\s*(?:[.,;:!?]|$)/.test(c.after) })),
  { es: /\bde (?:repente|pronto|golpe)\b/i, sets: [["all'improvviso", "improvvisamente", "di colpo", "a un tratto", "tutto a un tratto"]] },
  { es: /\bnormalmente\b|\bpor lo general\b|\bgeneralmente\b/i, sets: [["di solito", "normalmente", "solitamente", "generalmente"]] },
  { es: /\btodos los días\b|\bcada día\b/iu, sets: [["ogni giorno", "tutti i giorni"]] },
  { es: /\btodas las mañanas\b|\bcada mañana\b/iu, sets: [["ogni mattina", "tutte le mattine"]] },
  // «Todos los sábados»: «ogni sabato» o «tutti i sabati» (barrido de pruebas de la ronda 22).
  { es: /\btodos los (?:lunes|martes|miércoles|jueves|viernes|sábados|domingos)\b|\bcada (?:lunes|martes|miércoles|jueves|viernes|sábado|domingo)\b/iu, sets: [...["lunedì", "martedì", "mercoledì", "giovedì", "venerdì"].map((d) => [`ogni ${d}`, `tutti i ${d}`]), ["ogni sabato", "tutti i sabati"], ["ogni domenica", "tutte le domeniche"]] },
  { es: /./, sets: [["tra", "fra"]] },
  { es: /\bde (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/i, sets: MONTHS.map((m) => [m, `di ${m}`]), when: (c) => c.to.startsWith("di ") && new RegExp(`(?<!\\p{L})(?:il\\s+|l['’])${DAY}\\s+$`, "iu").test(c.before) },
  { es: /\bmuch[oa]s?\b/i, sets: [["molto", "tanto"], ["molta", "tanta"], ["molti", "tanti"], ["molte", "tante"]], when: (c) => !/\bmuy\b|\btant[oa]s?\b/i.test(c.es) && !COMPARATIVE.test(c.after) && !/\btant[oaie]\b.*\bquant[oaie]\b/i.test(c.it) },
  { es: /\bahora\b/i, sets: [["adesso", "ora"]], when: (c) => !/\bhoras?\b/i.test(c.es) && !/['’]\s*$/.test(c.before) && !/\bogni\s+$/i.test(c.before) },
  { es: /(?<!\p{L})(aquí|acá)(?!\p{L})/iu, sets: [["qui", "qua"]] },
  { es: /\bpero\b/i, sets: [["ma", "però"]], when: (c) => !/\bsino\b/i.test(c.es) && (c.from === "ma" ? !/^\s*(?:che|no|dai|come|certo)\b/i.test(c.after) : startsClause(c.before)) },
  { es: /\bautos?\b|\bautomóvil\b|\bcoche\b|\bcarro\b/i, sets: [["macchina", "auto"]], when: (c) => !ARTICLE_BEFORE.test(c.before) && !/['’]\s*$/.test(c.before) },
  { es: /\bempresa\b/i, sets: [["azienda", "impresa"]] },
  { es: /\bempresa\b/i, sets: [["azienda", "ditta"]], when: (c) => !ARTICLE_BEFORE.test(c.before) && !/['’]\s*$/.test(c.before) },
  { es: /\bempresa\b/i, sets: withArticle("ditta", "azienda") },
  { es: /\bautos?\b|\bautomóvil\b|\bcoche\b|\bcarro\b/i, sets: withArticle("macchina", "auto") },
  { es: /\bmapa\b/i, sets: [["mappa", "cartina"]] },
  { es: /\brefrigerador\b|\bnevera\b/i, sets: [["frigorifero", "frigo"]] },
  // «È migliore» y «è meglio»: la primera es la de manual y la segunda, la de todos los días. «È meglio andare» es otra cosa (docs/loop/ronda-17-profesor.md, G1).
  ...([["meglio", "migliore", "è|era|sarà|sembra"], ["meglio", "migliori", "sono|erano|saranno|sembrano"]] as const).map(([from, to, be]) => ({ es: /\bmejor(?:es)?\b/i, sets: [[from, to]], when: (c: { from: string; before: string; after: string }) => c.from === from && new RegExp(`(?<!\\p{L})(?:${be})\\s+(?:(?:molto|tanto|anche|ancora|decisamente|sicuramente|assai)\\s+)?$`, "iu").test(c.before) && /^\s*(?:[.!?,]|$|(?:il|lo|la|i|gli|le|di|del|dello|della|dei|degli|delle|quest\p{L}|quell?\p{L}?|mi[ao]|tu[ao])(?!\p{L})|(?:l|dell|quest|quell)['’])/iu.test(c.after) && !/^\s*di (?:no|sì|niente|così|solito)(?!\p{L})/iu.test(c.after) })),
  { es: /\bplan(?:es)?\b/i, sets: [["piani", "programmi", "progetti"]], when: (c) => !/(?<!\p{L})(?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|\d+)\s+$/iu.test(c.before) },
  ...([["merito", "mi merito"], ["meriti", "ti meriti"], ["merita", "si merita"], ["meritano", "si meritano"]] as const).map(([one, own]) => ({ es: /\bmere[cz]/i, sets: [[one, own]], when: (c: { before: string; after: string }) => !/(?<!\p{L})(?:mi|ti|si|lo|la|li|le|se)\s+$/iu.test(c.before) && /^\s+(?:un|una|il|lo|la|i|gli|le|di)(?!\p{L})/iu.test(c.after) })),
  { es: /\bbicicleta\b|\bbici\b/i, sets: [["bicicletta", "bici"]] },
  { es: /\bbicicletas\b|\bbicis\b/i, sets: [["biciclette", "bici"]] },
  { es: /\bfotos\b|\bfotografías\b/i, sets: [["foto", "fotografie"]] },
  { es: /\bfoto\b|\bfotografía\b/i, sets: [["foto", "fotografia"]] },
  { es: /\btele(visión)?\b/i, sets: [["televisione", "tv"]] },
  { es: /\bllamada\b/i, sets: [["chiamata", "telefonata"]] },
  { es: /\bdinero\b/i, sets: [["soldi", "denaro"]], when: (c) => !ARTICLE_BEFORE.test(c.before) && !(QUANTITY_BEFORE.test(c.before) && !/abbastanza\s+$/i.test(c.before)) && !VERB_AFTER(c.after) && !/\bne\b/i.test(c.after) },
  { es: /\bdinero\b/i, sets: MONEY, when: (c) => !VERB_AFTER(c.after) },
  // «Fare la doccia», «una doccia», «farmi la doccia» dicen lo mismo, y la lección enseña la primera (docs/loop/ronda-16-profesor.md, I1).
  { es: /\bduch/i, sets: [["la doccia", "una doccia"]], when: (c) => /(?<!\p{L})(?:f[ao]\p{L}*)\s+$/iu.test(c.before) },
  ...([["me", "mi", "farmi", "faccio"], ["te", "ti", "farti", "fai"], ["se", "si", "farsi", "fa"], ["nos", "ci", "farci", "facciamo"], ["se", "si", "farsi", "fanno"]] as const).map(([es, clitic, inf, form]) => ({ es: new RegExp(`\\b(?:${es} (?:\\p{L}+ )?duch|duchar${es}\\b)`, "iu"), sets: [["fare", inf], [form, `${clitic} ${form}`]], when: (c: { before: string; after: string }) => /^\s+(?:la|una) doccia(?!\p{L})/iu.test(c.after) && !/(?<!\p{L})(?:mi|ti|si|ci|vi)\s+(?:\p{L}+\s+)*$/iu.test(c.before) })),
  // «Alla lavanderia», «nella libreria» están bien si se piensa en una; lo habitual es «in» (docs/loop/ronda-16-profesor.md, I5). `usualIn` lo dice.
  ...SHOPS.map((shop) => ({ es: /(?<!\p{L})(?:en|a) la \p{L}+r[ií]a(?!\p{L})/iu, sets: [[`in ${shop}`, `alla ${shop}`, `nella ${shop}`]], when: (c: { es: string; to: string }) => c.to.startsWith("in ") || new RegExp(`(?<!\\p{L})${c.to.startsWith("alla") ? "a" : "en"} la \\p{L}+r[ií]a(?!\\p{L})`, "iu").test(c.es) })),
  { es: /\bsopa\b/i, sets: [["minestra", "zuppa"]] },
  { es: /\bayuntamiento\b/i, sets: [["municipio", "comune"]] },
  { es: /\bmédico\b|\bdoctor\b/i, sets: [["medico", "dottore"]], when: (c) => c.to === "medico" ? !/,\s*$/.test(c.before) && !/^,/.test(c.after) && !/^\s*$/.test(c.before) : !/\bcertificato\s+$/i.test(c.before) && !/^\s+di\s+professione/i.test(c.after) },
  { es: /\bbolígrafo\b|\blapicera\b/i, sets: [["penna", "biro"]] },
  { es: /\bbilletera\b|\bcartera\b/i, sets: [["portafoglio", "portafogli"]] },
  { es: /\bcelular\b|\bmóvil\b/i, sets: [["telefono", "cellulare", "telefonino"]] },
  { es: /\bhotel\b/i, sets: [["albergo", "hotel"]], when: (c) => !/\p{Lu}\p{L}*\s+$/u.test(c.before) && !/^\s+\p{Lu}/u.test(c.after) },
  { es: /\bhabitación\b|\bcuarto\b/i, sets: [["stanza", "camera"]], when: (c) => c.from === "stanza" || ARTICLE_BEFORE.test(c.before) },
  { es: /\btranquil[oa]s?\b|\bcalmad[oa]s?\b/i, sets: [["calmo", "tranquillo"], ["calma", "tranquilla"], ["calmi", "tranquilli"], ["calme", "tranquille"]], when: (c) => !ARTICLE_BEFORE.test(c.before) },
  { es: /\borgullos[oa]s?\b/i, sets: [["orgoglioso", "fiero"], ["orgogliosa", "fiera"], ["orgogliosi", "fieri"], ["orgogliose", "fiere"]], when: (c) => /^\s+(?:di|del|dello|della|dell['’]|dei|degli|delle)/i.test(c.after) },
  { es: /\binvitados\b/i, sets: [["ospiti", "invitati"]], when: (c) => c.from === "ospiti" },
  { es: /\binvitado\b/i, sets: [["ospite", "invitato"]], when: (c) => c.from === "ospite" },
  { es: /\bocupad[oa]s?\b/i, sets: [["occupato", "impegnato"], ["occupata", "impegnata"], ["occupati", "impegnati"], ["occupate", "impegnate"]], when: (c) => /(?<!\p{L})(?:sono|sei|è|siamo|siete|ero|eri|era|eravamo|erano|sembra|sarò|sarà|stat[oaie])\s+(?:(?:molto|troppo|così|tanto|sempre|già|ancora|un po')\s+)?$/iu.test(c.before) && !/\b(?:línea|baño|asiento|puesto|teléfono|mesa)\b/i.test(c.es) },
  { es: /\bprofesoras?\b/i, sets: [["professoressa", "prof"]] },
  { es: /\bprofesor(?:es)?\b/i, sets: [["professore", "prof"]] },
  // El artículo cambia con la palabra: aceptaba «il impiegato» y «i impiegati» (docs/loop/ronda-20-profesor.md, G1).
  { es: /\bempleados\b/i, sets: [["dipendenti", "impiegati"]], when: (c) => !BEFORE_CONSONANT.test(c.before) },
  { es: /\bempleados\b/i, sets: [["i dipendenti", "gli impiegati"], ["dei dipendenti", "degli impiegati"], ["ai dipendenti", "agli impiegati"]] },
  { es: /\bempleado\b/i, sets: [["dipendente", "impiegato"]], when: (c) => !/^\s+(?:di|del|bancario)/i.test(c.after) && !/['’]\s*$/.test(c.before) && !BEFORE_CONSONANT.test(c.before) },
  { es: /\bempleado\b/i, sets: [["il dipendente", "l'impiegato"], ["del dipendente", "dell'impiegato"], ["al dipendente", "all'impiegato"]], when: (c) => !/^\s+(?:di|del|bancario)/i.test(c.after) },
  // La tabla de la lección da «ma, però» para «pero, sin embargo», y las rechazaba (docs/loop/ronda-20-profesor.md, I5).
  { es: /\bsin embargo\b/i, sets: [["però", "ma", "tuttavia"]], when: (c) => startsClause(c.before) },
  { es: /(?<!(?:aquel|desde|hasta) )\bentonces\b/i, sets: [["allora", "dunque", "quindi"]], when: (c) => startsClause(c.before) },
  { es: /\bfrente a\b|\ben frente\b|\bdelante de\b/i, sets: [["davanti", "di fronte"]], when: (c) => /^\s+(?:a|al|allo|alla|all|ai|agli|alle)(?!\p{L})/iu.test(c.after) && !/\b(?:file|passat[oaie])\s+$/i.test(c.before) },
  { es: /\bal lado\b|\ba mi lado\b|\bjunto a\b/i, sets: [["accanto", "di fianco", "vicino"]], when: (c) => /^\s+(?:a|ad|al|allo|alla|all|ai|agli|alle)(?!\p{L})/iu.test(c.after) },
  { es: /\ben mi opinión(?!\p{L})/iu, sets: [["secondo me", "per me", "a mio parere", "a mio avviso"]] },
  { es: /\bcreo\b/i, sets: [["penso", "credo"]], when: (c) => /^\s+(?:di|che)\b/i.test(c.after) },
  // «Disculpe» / «Disculpa»: con o sin el pronombre. El trato no se toca: «scusa» no vale por «scusi».
  { es: /\bdisculpe\b|\bperdone\b/i, sets: [["scusi", "mi scusi"]], when: (c) => startsClause(c.before) },
  { es: /\bdisculpa\b|\bperdona\b/i, sets: [["scusa", "scusami"]], when: (c) => startsClause(c.before) },
  // Fórmulas con más de una forma habitual (auditoría de los saludos, ronda 3 del loop).
  { es: /\bgracias\b/i, sets: [["grazie mille", "mille grazie", "molte grazie", "tante grazie", "grazie tante"]] },
  { es: /\bde nada\b/i, sets: [["prego", "di niente", "di nulla", "non c'è di che"]], when: (c) => startsClause(c.before) },
  { es: /cumpleaños/i, sets: [["tanti auguri", "auguri", "buon compleanno", "tanti auguri di buon compleanno"]], when: (c) => startsClause(c.before) },
  { es: /\bfelicitaciones\b|\bfelicito\b/i, sets: [["complimenti", "congratulazioni", "felicitazioni"]], when: (c) => startsClause(c.before) },
  { es: /(?<!\p{L})(?:adiós|hasta luego)(?!\p{L})/iu, sets: [["arrivederci", "arrivederla"]], when: (c) => startsClause(c.before) && formal(c.es, c.it) },
  // Variantes rechazadas en la ronda 2 (docs/loop/ronda-02-profesor.md, I3).
  { es: /dónde est/i, sets: [["dov'è", "dove si trova"], ["dove sono", "dove si trovano"]] },
  { es: /\b(?:me|te|se|nos) qued|\bquedad/i, sets: [["rimasto", "restato"], ["rimasta", "restata"], ["rimasti", "restati"], ["rimaste", "restate"]] },
  // «Quedarse / estar en casa»: «a casa» y «in casa» (docs/loop/ronda-11-principiante.md, I1). Con «casa mia» o «casa di…» no se toca.
  { es: /\ben (?:la )?casa\b/i, sets: [["a casa", "in casa"]], when: (c) => /(?<!\p{L})(?:rest|riman|rimas|sta(?!\p{L})|st[aoei]|è|sono|sei|siamo|siete|er[aioe])\p{L}*\s+(?:\p{L}+\s+)?$/iu.test(c.before) && !/^\s+(?:mia|tua|sua|nostra|vostra|loro|di|d['’]|del|dello|della|dell['’]|dei|degli|delle)(?!\p{L})/iu.test(c.after) },
  { es: /\b(?:entend|comprend)/i, sets: [["capito", "compreso"]], when: (c) => /(?:^|\s)(?:ho|hai|ha|abbiamo|avete|hanno)\s+(?:non\s+)?$/i.test(c.before) },
  { es: /\blas doce\b|\bmediodía\b/i, sets: [["a mezzogiorno", "alle dodici"]] },
  { es: /\bsentad/i, sets: [["ero seduto", "stavo seduto"], ["ero seduta", "stavo seduta"], ["eri seduto", "stavi seduto"], ["eri seduta", "stavi seduta"], ["era seduto", "stava seduto"], ["era seduta", "stava seduta"]] },
  { es: /hasta luego/i, sets: [["arrivederci", "a dopo"], ["arrivederci", "a più tardi"]], when: (c) => c.from === "arrivederci" && startsClause(c.before) },
  { es: /\blado\b|\bjunto a\b/i, sets: [["accanto a", "di fianco a", "a fianco di", "a fianco a"]], when: (c) => !/^\s+(?:il|lo|la|i|gli|le|l['’])(?!\p{L})/iu.test(c.after) },
  { es: /cómo est[áa]s(?!\p{L})/iu, sets: [["come stai", "come va"]], when: (c) => /^\s*\?/.test(c.after) },
  // «A fianco di» y «di fianco a» existen las dos, también con artículo; «al mio fianco» = «accanto a me» (docs/loop/ronda-06-profesor.md, G1).
  { es: /\blado\b|\bjunto a\b/i, sets: [["al", "del"], ["allo", "dello"], ["alla", "della"], ["ai", "dei"], ["agli", "degli"], ["alle", "delle"]].map(([a, d]) => [`accanto ${a}`, `di fianco ${a}`, `a fianco ${d}`, `a fianco ${a}`]) },
  { es: /\blado\b|\bjunto a\b/i, sets: [["me", "mio"], ["te", "tuo"], ["lui", "suo"], ["lei", "suo"], ["noi", "nostro"], ["voi", "vostro"]].flatMap(([p, m]) => ["accanto", "di fianco"].map((x) => [`${x} a ${p}`, `al ${m} fianco`])), when: (c) => !/^al/i.test(c.from) },
  { es: /\bentre\b/i, sets: ["noi", "voi", "loro"].map((p) => [`in mezzo a ${p}`, `tra ${p}`]), when: (c) => c.from.startsWith("in mezzo") },
  { es: /\bafeit/i, sets: [["mi rado", "mi faccio la barba"], ["ti radi", "ti fai la barba"], ["si rade", "si fa la barba"], ["ci radiamo", "ci facciamo la barba"], ["vi radete", "vi fate la barba"], ["si radono", "si fanno la barba"]], when: (c) => c.from.includes("rad") && !/^\s+la barba/i.test(c.after) },
  { es: /\bse llama usted\b/i, sets: [["come si chiama", "qual è il suo nome"]], when: (c) => c.from.startsWith("come") && /^\s*\?/.test(c.after) },
  { es: /\bme llamo\b/i, sets: [["io mi chiamo", "mi chiamo", "il mio nome è"]], when: (c) => c.from !== "il mio nome è" && startsClause(c.before) && /^\s+\p{Lu}/u.test(c.after) },
  { es: /\bte llamas\b/i, sets: [["come ti chiami", "qual è il tuo nome"]], when: (c) => c.from.startsWith("come") && /^\s*\?/.test(c.after) },
  // «Mi piace» = «a me piace»; «gli piace» = «a lui piace»: unas frases lo aceptaban y otras decían «sobra la «a»» (docs/loop/ronda-19.md).
  ...([["me", "mi", ["me"]], ["te", "ti", ["te"]], ["les?", "gli", ["lui", "loro"]], ["le", "le", ["lei"]], ["nos", "ci", ["noi"]], ["les", "vi", ["voi"]]] as const).map(([who, short, long]) => ({
    es: new RegExp(`(?<!\\p{L})${who} (?:gust|encant)`, "iu"), sets: ["piace", "piacciono", "piaceva", "piacevano", "piacerebbe"].flatMap((v) => long.flatMap((l) => [[`non ${short} ${v}`, `a ${l} non ${v}`], [`${short} ${v}`, `a ${l} ${v}`]])),
    when: (c: { from: string; es: string; before: string; after: string; to: string }) => !/(?<!\p{L})(?:non|a \p{L}+|anche|neanche|nemmeno|pure|solo|soltanto|\p{Lu}\p{L}+)\s+$/u.test(c.before.toLowerCase() === c.before ? c.before : c.before.replace(/^\p{Lu}/u, (x) => x.toLowerCase()))
      && !/(?<!\p{L})a (?:me|te|lui|lei|noi|voi|loro)(?!\p{L})/u.test(c.after) && (!/ loro /.test(` ${c.to}`) || /(?<!\p{L})(?:les|ell[oa]s)(?!\p{L})/iu.test(c.es)) && !(/ lui /.test(` ${c.to}`) && /(?<!\p{L})(?:les|ella|ellas)(?!\p{L})/iu.test(c.es)),
  })),
  // «Niente» y «nulla» dicen lo mismo, salvo delante de una cosa («niente zucchero»).
  { es: /\bnada\b/i, sets: [["niente", "nulla"]], when: (c) => !nounOf(/^\s+(\p{L}+)/u.exec(c.after)?.[1].toLowerCase() ?? "") },
  { es: /\bsueldo\b|\bsalario\b/i, sets: [["lo stipendio", "il salario"], ["uno stipendio", "un salario"], ["mio stipendio", "mio salario"], ["tuo stipendio", "tuo salario"], ["suo stipendio", "suo salario"], ["di stipendio", "di salario"], ["dello stipendio", "del salario"], ["allo stipendio", "al salario"]] },
  // «Va'», «fa'», «da'», «sta'» son la orden a un amigo igual que «vai», «fai», «dai», «stai».
  { es: /^(?!.*\?)(?!.*(?<!\p{L})(?:vas|haces|das|estás|quedas)(?!\p{L}))/iu, sets: [["vai", "va'"], ["fai", "fa'"], ["dai", "da'"], ["stai", "sta'"]], when: (c) => startsClause(c.before) && /^\s+\p{L}/u.test(c.after) },
  { es: /qué hora es/i, sets: [["che ora è", "che ore sono"]] },
  { es: /\bcada\b|\btod[oa]s l[oa]s\b/i, sets: [["ogni anno", "tutti gli anni"], ["ogni mese", "tutti i mesi"], ["ogni settimana", "tutte le settimane"], ["ogni mattina", "tutte le mattine"], ["ogni sera", "tutte le sere"], ["ogni notte", "tutte le notti"]] },
  { es: /pasad[oa]/i, sets: [["la settimana scorsa", "la scorsa settimana", "la settimana passata"], ["l'anno scorso", "lo scorso anno", "l'anno passato"], ["il mese scorso", "lo scorso mese", "il mese passato"]] },
  { es: /\bhoteles\b/i, sets: [["alberghi", "hotel"]] },
  { es: /\ba diario\b/i, sets: [["quotidianamente", "ogni giorno", "tutti i giorni"]] },
  // «Hola» sin trato dicho: los dos. Con usted, «salve» o «buongiorno», nunca «ciao».
  { es: /\bhola\b/i, sets: [["ciao", "salve"]], when: (c) => startsClause(c.before) && (c.to !== "ciao" || !formal(c.es, c.it)) },
  { es: /\bhola\b/i, sets: [["salve", "buongiorno"]], when: (c) => c.from === "salve" && startsClause(c.before) && formal(c.es, c.it) },
  { es: /(?<!\p{L})(?:adiós|hasta luego|chao)(?!\p{L})/iu, sets: [["arrivederci", "ciao"]], when: (c) => c.from === "arrivederci" && startsClause(c.before) && !formal(c.es, c.it) },
  // La hora: «le due e mezza», «e mezzo» y «e trenta»; «e un quarto» y «e quindici» (docs/loop/ronda-13-profesor.md, I2). «Un'ora e mezza» es duración y no se toca.
  { es: /\by media\b/i, sets: [["e mezza", "e mezzo", "e trenta"]], when: (c) => HOUR_BEFORE.test(c.before) },
  { es: /\by cuarto\b/i, sets: [["e un quarto", "e quindici"]], when: (c) => HOUR_BEFORE.test(c.before) },
  { es: /\bqué\b|(?<!\p{L})qué(?!\p{L})/iu, sets: [["cosa", "che", "che cosa"]], when: (c) => /(?<!\p{L})(?:so|sai|sa|sappiamo|sapete|sanno|sap\p{L}+)\s+$/iu.test(c.before) && /^\s+\p{L}+(?:are|ere|ire|rre)(?!\p{L})/iu.test(c.after) },
  { es: /\b(?:completa|total)mente\b/i, sets: [["completamente", "totalmente"]] },
  { es: /\bgeneralmente\b|\bpor lo general\b|\ben general\b/i, sets: [["generalmente", "in genere"]] },
  { es: /(?<!\p{L})(?:mi|tu|su) (?:cuarto|habitación|dormitorio)(?!\p{L})/iu, sets: ["mia", "tua", "sua"].map((p) => [`in camera ${p}`, `nella ${p} camera`, `nella ${p} stanza`]) },
  { es: /\b(?:cuarto|habitación|dormitorio)(?!\p{L})/iu, sets: [["camera", "stanza"]], when: (c) => !/^\s+(?:da|d['’]|matrimoniale|singola|doppia)/iu.test(c.after) },
  // Preguntas.
  { es: /¿[^?]*\bqué(?!\p{L})|\blo que\b/iu, sets: [["cosa", "che cosa"]], when: (c) => !/\bche\s+$/i.test(c.before) && !ARTICLE_BEFORE.test(c.before) && /^\s/.test(c.after) && !/\b(?:qualche|qualunque|qualsiasi|ogni|stessa|altra)\s+$/i.test(c.before) },
  { es: /¿[^?]*\bqué(?!\p{L})/iu, sets: [["cosa", "che"]], when: (c) => c.from === "cosa" && !/\bche\s+$/i.test(c.before) && !ARTICLE_BEFORE.test(c.before) && /^\s+(?!non\b)/.test(c.after) && /\?/.test(c.after) && !/\b(?:qualche|qualunque|qualsiasi|ogni|stessa|altra)\s+$/i.test(c.before) },
  { es: /¿\s*por qué(?!\p{L})/iu, sets: [["perché", "come mai"]], when: (c) => /^\W*$/.test(c.before) && /\?/.test(c.after) && !/^\s+\p{L}+(?:are|ere|ire|rsi)(?!\p{L})/iu.test(c.after) && !/^\s+non\s+(?:ci\s+|lo\s+|la\s+)?(?:\p{L}+iamo|vieni|viene|venite|esci|esce|uscite)(?!\p{L})/iu.test(c.after) },
  // «Hay que» + infinitivo.
  { es: /\bhay que\b/i, sets: [["bisogna", "occorre", "è necessario"]] },
  { es: /\bhay que\b/i, sets: [["bisogna", "si deve"]], when: (c) => /^\s+\p{L}+(?:re|r)(?!\p{L})/iu.test(c.after) && !/^\s+\p{L}+si(?!\p{L})/iu.test(c.after) && !/\b(?:i|gli|le|dei|degli|delle|tutti|tutte|quali|meno|due|tre)\b/i.test(c.it) },
  { es: /\bhabía que\b/i, sets: [["bisognava", "occorreva", "era necessario"]] },
  { es: /\bhabrá que\b/i, sets: [["bisognerà", "occorrerà", "sarà necessario"]] },
  { es: /\balgun[oa]s\b/i, sets: [["dei", "alcuni"], ["degli", "alcuni"], ["delle", "alcune"]], when: (c) => c.to.startsWith("alcun") && /\b(?:ho|hai|ha|abbiamo|avete|hanno|sono|ancora|vorrei|voglio|compro)\s+$/i.test(c.before) },
  // Del barrido de sinónimos de la ronda 21: 130 pares corrientes probados en todas las frases. Van al final para no quitarles sitio a las demás.
  { es: /(?<!\p{L})(?:s[oó]lo|solamente|únicamente|apenas)(?!\p{L})/iu, sets: [["solo", "soltanto", "solamente"]], when: (c) => /^\s+\p{L}/u.test(c.after) && !/(?<!\p{L})(?:da|un|uno|il|lo|sento|senti|sente|sentono|sto|stai|sta|viv\p{L}+)\s+$/iu.test(c.before) && !/(?<!\p{L})(?:est\p{L}+|sient\p{L}+|viv\p{L}+|viaj\p{L}+) sol[oa]/iu.test(c.es) },
  { es: /(?<!\p{L})(?:padre|papá)(?!\p{L})/iu, sets: ["mio", "tuo", "suo", "nostro", "vostro"].map((p) => [`${p} padre`, `${p} papà`, `il ${p} papà`]), when: (c) => !/(?<!\p{L})il\s+$/iu.test(c.before) && !(/^il /.test(c.to) && /(?<!\p{L})(?:di|a|da|in|su)\s+$/iu.test(c.before)) },
  { es: /(?<!\p{L})(?:madre|mamá)(?!\p{L})/iu, sets: ["mia", "tua", "sua", "nostra", "vostra"].map((p) => [`${p} madre`, `${p} mamma`, `la ${p} mamma`]), when: (c) => !/(?<!\p{L})la\s+$/iu.test(c.before) && !(/^la /.test(c.to) && /(?<!\p{L})(?:di|a|da|in|su)\s+$/iu.test(c.before)) },
  { es: /(?<!\p{L})(?:autob[uú]s|bus)(?!\p{L})/iu, sets: [["l'autobus", "il bus"], ["un autobus", "un bus"], ["dell'autobus", "del bus"], ["all'autobus", "al bus"], ["sull'autobus", "sul bus"], ["nell'autobus", "nel bus"], ["quest'autobus", "questo bus"], ["questo autobus", "questo bus"], ["in autobus", "in bus"]] },
  { es: /(?<!\p{L})(?:autobuses|buses)(?!\p{L})/iu, sets: [["gli autobus", "i bus"], ["degli autobus", "dei bus"]] },
  { es: /(?:termin|acab|finaliz)/iu, sets: [["finire", "terminare"], ["finito", "terminato"], ["finita", "terminata"], ["finiti", "terminati"], ["finisco", "termino"], ["finisce", "termina"], ["finiscono", "terminano"], ["finirò", "terminerò"], ["finirà", "terminerà"]], when: (c) => !/^\s+con(?!\p{L})/iu.test(c.after) },
  { es: /(?:volv|vuelv|vuelt|regres)/iu, sets: ["tornare", "torno", "torni", "torna", "torniamo", "tornate", "tornano", "tornato", "tornata", "tornati", "tornerò", "tornerai", "tornerà", "torneremo", "torneranno"].map((x) => [x, `ri${x}`]) },
  { es: /(?:entend|entiend|comprend)/iu, sets: [["capire", "comprendere"], ["capisco", "comprendo"], ["capisci", "comprendi"], ["capisce", "comprende"], ["capiamo", "comprendiamo"], ["capiscono", "comprendono"]] },
  { es: /(?:enseguida|en seguida|de inmediato|inmediatamente|ahora mismo)/iu, sets: [["subito", "immediatamente"]] },
  { es: /(?:de verdad|realmente|verdaderamente|en serio)/iu, sets: [["davvero", "veramente"]] },
  { es: /\bdinero\b/iu, sets: ["mio miei", "tuo tuoi", "suo suoi", "nostro nostri", "vostro vostri"].map((x) => x.split(" ")).map(([s, p]) => [`i ${p} soldi`, `il ${s} denaro`]), when: (c) => !VERB_AFTER(c.after) && !/(?:ono|è)\s+$/iu.test(c.before) },
  { es: /(?:\bmand|envi|envíe)/iu, sets: [["mandare", "inviare"], ["mandato", "inviato"], ["mandata", "inviata"], ["mando", "invio"], ["mandi", "invii"], ["manda", "invia"], ["mandami", "inviami"], ["mandano", "inviano"]] },
  { es: /(?<!\p{L})us[aoeé]|utiliz/iu, sets: ["usare", "usarlo", "usarla", "usi", "usa", "usiamo", "usate", "usano", "usando"].map((x) => [x, `utilizz${x.slice(2)}`]) },
  { es: /(?<!\p{L})(?:allí|allá|ahí)(?!\p{L})/iu, sets: [["lì", "là"]], when: (c) => !/(?<!\p{L})(?:al di|qui e|qua e)\s+$/iu.test(c.before) },
  { es: /(?<!\p{L})avi[oó]n(?:es)?(?!\p{L})/iu, sets: [["aereo", "aeroplano"], ["aerei", "aeroplani"]] },
  { es: /(?<!\p{L})(?:error(?:es)?|equivocaci(?:ón|ones))(?!\p{L})/iu, sets: [["un errore", "uno sbaglio"], ["l'errore", "lo sbaglio"], ["dell'errore", "dello sbaglio"], ["nessun errore", "nessuno sbaglio"], ["mio errore", "mio sbaglio"], ["tuo errore", "tuo sbaglio"], ["suo errore", "suo sbaglio"], ["questo errore", "questo sbaglio"], ["errori", "sbagli"]] },
  // «Los encontré», sin decir a quién: pueden ser personas, y entonces «li ho incontrati» vale. Completar ya lo aceptaba (docs/loop/ronda-22-disenador.md, menor 6).
  { es: /encontr/iu, sets: [["trovati", "incontrati"], ["trovate", "incontrate"], ["trovato", "incontrato"], ["trovata", "incontrata"]], when: (c) => /^(?:non\s+)?(?:l'|(?:li|le)\s+)(?:ho|hai|ha|abbiamo|avete|hanno)\s+$/iu.test(c.before) && /^\W*$/.test(c.after) },
  { es: /enferm/iu, sets: [["malato", "ammalato"], ["malata", "ammalata"], ["malati", "ammalati"]], when: (c) => !/(?<!\p{L})(?:mi|ti|si|ci|vi)\s+(?:sono|sei|è|siamo|siete)\s+$/iu.test(c.before) },
  { es: /rápid|deprisa|de prisa/iu, sets: [["velocemente", "rapidamente"]] },
  { es: /rápid|deprisa|de prisa/iu, sets: [["veloce", "velocemente", "rapidamente"]], when: (c) => /(?:corr|parl|guid|cammin|mang|lavor)\p{L}*\s+(?:(?:molto|più|così|troppo)\s+)?$/iu.test(c.before) },
  { es: /(?<!\p{L})profesor(?!\p{L})/iu, sets: [["un insegnante", "un professore"], ["l'insegnante", "il professore"], ["mio insegnante", "mio professore"], ["tuo insegnante", "tuo professore"], ["suo insegnante", "suo professore"], ["nostro insegnante", "nostro professore"], ["come insegnante", "come professore"], ["è insegnante", "è professore"]] },
  { es: /(?<!\p{L})profesora(?!\p{L})/iu, sets: [["un'insegnante", "una professoressa"], ["l'insegnante", "la professoressa"], ["mia insegnante", "mia professoressa"], ["tua insegnante", "tua professoressa"], ["sua insegnante", "sua professoressa"], ["nostra insegnante", "nostra professoressa"], ["questa insegnante", "questa professoressa"]] },
  { es: /(?:cada mañana|todas las mañanas)/iu, sets: [["ogni mattina", "ogni mattino"]] },
  { es: /por la mañana/iu, sets: [["di mattina", "la mattina", "al mattino"]] },
  { es: /de la mañana/iu, sets: [["del mattino", "di mattina"]] },
  { es: /también/iu, sets: [["anche", "pure"]], when: (c) => !/^\s+se(?!\p{L})/iu.test(c.after) },
  { es: /./, sets: [["insieme", "assieme"]] },
  // El teléfono «ha suonato» o «è suonato»: se dicen los dos (docs/loop/ronda-21-profesor.md, menor 8; sin fuente que lo confirme, ver docs/dudas-italiano.md).
  { es: /(?:son[óo]|suen|sonad)/iu, sets: [["ha suonato", "è suonato"]], when: (c) => /^\s+il (?:telefono|cellulare|campanello)/iu.test(c.after) || /(?<!\p{L})il (?:telefono|cellulare|campanello)\s+$/iu.test(c.before) },
  { es: /(?:son[óo]|suen|sonad)/iu, sets: [["ha suonato", "è suonata"]], when: (c) => /^\s+la (?:sveglia|campana|campanella)/iu.test(c.after) || /(?<!\p{L})la (?:sveglia|campana|campanella)\s+$/iu.test(c.before) },
  { es: /\bcalle\b/iu, sets: [["prima strada", "prima via"], ["seconda strada", "seconda via"], ["terza strada", "terza via"], ["questa strada", "questa via"], ["fondo alla strada", "fondo alla via"], ["fine della strada", "fine della via"]] },
];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const capital = (like: string, s: string) => (/^\p{Lu}(?!\p{Lu})/u.test(like) ? s[0].toUpperCase() + s.slice(1) : s);
const MAX = 40;

/**
 * «Una macchina nuova» y «una nuova macchina»: nuovo, piccolo y bellissimo van a los dos lados sin cambiar lo que se entiende en A1–A2. Solo
 * cuando el artículo no cambia al moverlos («un amico nuovo» → «un nuovo amico» sí vale; «uno zaino nuovo» → «un nuovo zaino», no se toca).
 */
export function adjectiveOrder(it: string): string | undefined {
  const adj = "(?:nuov|piccol|bellissim)[oaie]", det = "(?:un|una|la|le|i|il|mia|mio|sua|suo|tua|tuo|dei|delle)";
  const after = new RegExp(`(?<!\\p{L})(${det}) (\\p{Ll}+) (${adj})(?!\\p{L})`, "iu"), before = new RegExp(`(?<!\\p{L})(${det}) (${adj}) (\\p{Ll}+)(?!\\p{L})`, "iu");
  const special = (n: string) => /^(?:s[^aeiou]|z|gn|ps)/i.test(n);
  const m = after.exec(it) ?? before.exec(it);
  if (!m || special(m[2]) || special(m[3]) || (/^(?:una|la|i|il)$/i.test(m[1]) && /^[aeiou]/i.test(m[3]))) return undefined;
  return it.slice(0, m.index) + `${m[1]} ${m[3]} ${m[2]}` + it.slice(m.index + m[0].length);
}

const WHEN = "(?:oggi|ieri|domani|adesso|stasera|stamattina|stanotte|ogni (?:giorno|mattina|sera|settimana|mese|anno)|tutti i giorni|tutte le (?:mattine|sere|settimane)|quest[ao] (?:mattina|sera|settimana|mese|anno)|tutto il giorno)";
/**
 * «Come ti senti oggi?» y «Oggi come ti senti?»: en una oración simple, cuándo pasa va al principio o al final. Solo si ya está en una de las
 * dos puntas y no depende de una preposición («il pane di ieri», «a domani»); con comas o nexos no se toca (docs/loop/ronda-07-profesor.md).
 */
export function timeOrder(it: string): string | undefined {
  const m = /^(.*[.!?]\s+)?([^.!?]+)([.!?]*)$/su.exec(it.trim());
  if (!m || /,|(?<!\p{L})(?:e|ed|o|ma|che|se|perché|quando|mentre|finché)(?!\p{L})|(?:oggi|ieri|domani) (?:pomeriggio|mattina|sera|notte)|(?<!\p{L})non(?!\p{L}).*(?:ogni|tutt[ie]) /iu.test(m[2])) return undefined;   // «non viene ogni giorno» no es «ogni giorno non viene»
  const lower = (s: string) => s[0].toLowerCase() + s.slice(1), upper = (s: string) => s[0].toUpperCase() + s.slice(1);
  const first = new RegExp(`^(${WHEN})\\s+(.+)$`, "iu").exec(m[2]), last = new RegExp(`^(.+?)\\s+(${WHEN})$`, "iu").exec(m[2]);
  // Hace falta un resto con sentido propio: dos palabras o más, y sin «è» pegado («Oggi è lunedì» tiene «oggi» de sujeto).
  if (first && first[2].includes(" ") && !/^(?:è|era|sarà)\s/i.test(first[2])) return `${m[1] ?? ""}${upper(first[2])} ${lower(first[1])}${m[3]}`;
  if (last && last[1].includes(" ") && !/(?:^|\s)(?:a|di|da|per|fino a|entro|in|con|è|era|sarà|non|come|solo|anche|quasi|molto)$/i.test(last[1])) return `${m[1] ?? ""}${upper(last[2])} ${/^(?!(?:Io|Tu|Lui|Lei|Noi|Voi|Loro|Non|Mi|Ti|Si|Ci|Vi|Cosa|Dove|Come|Chi)\s)\p{Lu}\p{Ll}+\s+(?:è|ha|si|va|fa|deve|sta)\s/u.test(last[1]) ? last[1] : lower(last[1])}${m[3]}`;
  return undefined;
}

/** «È sempre stato così» y «è stato sempre così»; en preguntas, también «sei mai stato» y «sei stato mai» (docs/loop/ronda-11-principiante.md, I2). */
export function adverbOrder(it: string): string | undefined {
  // «Ho finalmente trovato» y «Finalmente ho trovato», que es a lo que lleva el español (barrido de pruebas de la ronda 22).
  const AUX = "ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete", PART = "\\p{Ll}+[ts][oaie](?!\\p{L}).*";
  const inside = new RegExp(`^(${AUX}) finalmente (${PART})$`, "iu").exec(it), ahead = new RegExp(`^Finalmente (${AUX}) (${PART})$`, "u").exec(it);
  if (inside) return `Finalmente ${inside[1].toLowerCase()} ${inside[2]}`;
  if (ahead) return `${ahead[1][0].toUpperCase()}${ahead[1].slice(1)} finalmente ${ahead[2]}`;
  const aux = "(?:ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete)", part = "\\p{Ll}+[ts][oaie]", adv = /\?\s*$/.test(it) || /(?<!\p{L})non(?!\p{L}).*(?<!\p{L})mai(?!\p{L})/iu.test(it) ? "(?:sempre|mai)" : "sempre";
  const a = new RegExp(`(?<!\\p{L})(${aux}) (${adv}) (${part})(?!\\p{L})`, "iu"), b = new RegExp(`(?<!\\p{L})(${aux}) (${part}) (${adv})(?!\\p{L})`, "iu");
  return a.test(it) ? it.replace(a, "$1 $3 $2") : b.test(it) ? it.replace(b, "$1 $3 $2") : undefined;
}

/** «Comincia» e «inizia» son lo mismo, y se rechazaba uno según cuál estuviera guardado (docs/loop/ronda-21-principiante.md, I2). «L'inizio» es la cosa. */
export function begin(it: string): string[] {
  const swap = (re: RegExp, to: (m: string) => string) => (re.test(it) ? [it.replace(re, (m) => (/^\p{Lu}/u.test(m) ? to(m)[0].toUpperCase() + to(m).slice(1) : to(m)))] : []);
  return [
    ...swap(/(?<!\p{L})cominc(?:i(?:[aoò]|amo|ate|ano|are|ando|at[oaie]|av\p{L}+|arono)?|er\p{L}+)(?!\p{L})/iu, (m) => m.toLowerCase().replace(/^comincer/, "inizier").replace(/^cominci/, "inizi")),
    ...swap(/(?<!['’]\s?|(?<!\p{L})(?:un|di|gli|dagli|agli)\s)(?<!\p{L})inizi(?:[aoò]|amo|ate|ano|are|ando|at[oaie]|av\p{L}+|arono|er\p{L}+)?(?!\p{L})/iu, (m) => m.toLowerCase().replace(/^inizier/, "comincer").replace(/^inizi/, "cominci")),
  ];
}
/** «Sotto il tavolo» y «sotto al tavolo»; «in fondo al corridoio» y «alla fine del corridoio» (docs/loop/ronda-21-principiante.md, I2). */
export function under(it: string): string[] {
  const a = it.replace(/(?<!\p{L})(sotto) (?:(il|lo|la|i|gli|le)(?!\p{L})|l['’])/iu, (_, s: string, d = "") => `${s} ${({ il: "al", lo: "allo", la: "alla", i: "ai", gli: "agli", le: "alle" } as Record<string, string>)[d.toLowerCase()] ?? "all'"}`);
  const b = it.replace(/(?<!\p{L})(in) fondo (al|alla) (corridoio|strada|via|sala)(?!\p{L})/iu, (_, i: string, d: string, n: string) => `${i === "In" ? "Alla" : "alla"} fine de${d.slice(1)} ${n}`);
  return [a, b].filter((x) => x !== it);
}

/** «Non ho ancora mangiato», «ancora non ho mangiato» y «non ho mangiato ancora» son corrientes. */
export function notYet(it: string): string[] {
  const m = /(?<!\p{L})(non) ((?:(?:mi|ti|si|ci|vi|l'|lo|la) ?)?(?:ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete)) ancora (?!\p{L}+mente)(\p{Ll}+[ts][oaie])(?!\p{L})/iu.exec(it);
  if (!m) return [];
  const put = (x: string) => it.slice(0, m.index) + x + it.slice(m.index + m[0].length);
  return [put(`${/^N/.test(m[1]) ? "Ancora" : "ancora"} non ${m[2]} ${m[3]}`), put(`${m[1]} ${m[2]} ${m[3]} ancora`)];
}

/**
 * «Poca gente vive…» y «Poche persone vivono…»: «gente» es singular y su verbo también. Se rechazaba y se corregía el verbo, que estaba bien
 * (docs/loop/ronda-20-profesor.md, G2).
 */
/** Verbos frecuentes que el diccionario compacto no conjuga. */
const ONE_OF: Record<string, string> = { vivono: "vive", hanno: "ha", vanno: "va", fanno: "fa", sanno: "sa", stanno: "sta", vogliono: "vuole", possono: "può", devono: "deve", dicono: "dice", credono: "crede", vengono: "viene", leggono: "legge", vedono: "vede" };
const CROWD: Record<string, string> = { molte: "molta", tante: "tanta", poche: "poca", troppe: "troppa" };
export function crowd(it: string, es: string): string[] {
  if (!/(?<!\p{L})gente(?!\p{L})/iu.test(es)) return [];
  const same = (from: string, to: string) => (/^\p{Lu}/u.test(from) ? to[0].toUpperCase() + to.slice(1) : to);
  const there = /(?<!\p{L})(ci sono|c'erano|ci saranno) (molte|tante|poche|troppe) persone(?!\p{L})/iu.exec(it);
  if (there) return [it.replace(there[0], `${same(there[1], ({ "ci sono": "c'è", "c'erano": "c'era", "ci saranno": "ci sarà" } as Record<string, string>)[there[1].toLowerCase()])} ${CROWD[there[2].toLowerCase()]} gente`)];
  const start = /^(Molte|Tante|Poche|Troppe|Le) persone (non )?(\p{L}+)(?!\p{L})/u.exec(it);
  if (start) {
    // Lo que concuerda detrás («sono gentili», «sono morte») también cambiaría: ahí no se arma nada.
    const w = start[3].toLowerCase(), rest = it.slice(start[0].length).match(/\p{L}+/gu) ?? [], hit = verbForms(w).find((v) => v.person === 5), verb = ONE_OF[w] ?? (hit && conjugate(w, `${hit.tense}2`));
    return !verb || rest.slice(0, 3).some((x) => adjOf(x.toLowerCase())?.n === "p") ? [] : [it.replace(start[0], `${start[1] === "Le" ? "La" : same(start[1], CROWD[start[1].toLowerCase()])} gente ${start[2] ?? ""}${verb}`)];
  }
  // Como complemento y al final: «odio le persone». No con «mi piacciono le persone», donde manda el verbo.
  const thing = /(\p{L}+) (le|molte|tante|poche|troppe) persone(?=[.!?,;]|$)/iu.exec(it);
  return thing && !/(?:ono|ano|nno)$/i.test(thing[1]) ? [it.replace(thing[0], `${thing[1]} ${thing[2] === "le" ? "la" : CROWD[thing[2].toLowerCase()]} gente`)] : [];
}

/** «Se vuoi parlare, parla» y «Parla se vuoi parlare»; «In macelleria compro la carne» y «Compro la carne in macelleria» (docs/loop/ronda-16-profesor.md, menor 1). */
export function clauseOrder(it: string): string[] {
  const up = (s: string) => s[0].toUpperCase() + s.slice(1), low = (s: string) => s[0].toLowerCase() + s.slice(1);
  const first = /^(Se [^,.!?]+), ([^,.!?]+)([.!?])$/u.exec(it), last = /^([^,.!?]+?) (se [^,.!?]+)([.!])$/u.exec(it), shop = new RegExp(`^(In (?:${SHOPS.join("|")})) ([^,.!?]+)([.!?])$`, "u").exec(it);
  if (first && !/^(?:allora|e|ma|anche|perché|come|dove|cosa|chi)(?!\p{L})/iu.test(first[2])) return [`${up(first[2])} ${low(first[1])}${first[3]}`];
  if (last && /\s/.test(last[1]) && !/(?<!\p{L})(?:so|sai|sa|sappiamo|sapete|sanno|sap\p{L}+|chied\p{L}+|chiest\p{L}|domand\p{L}+|vedere|vedi|dim\p{L}+|anche|come|importa|ricord\p{L}+|cap\p{L}+|cert[oaie]|sicur[oaie])$/iu.test(last[1])) return [`${up(last[2])}, ${/^\p{Lu}\p{Ll}+\s+(?:è|ha|si|va)\s/u.test(last[1]) ? last[1] : low(last[1])}${last[3]}`];
  return shop ? [`${up(shop[2])} ${low(shop[1])}${shop[3]}`] : [];
}

/** «Tan cómodo como»: «comodo come», «comodo quanto», «così comodo come» y «tanto comodo quanto» dicen lo mismo (docs/loop/ronda-18-principiante.md, menor 2). */
export function equalTo(it: string, es: string): string[] {
  if (!/(?<!\p{L})tan\s+\p{L}+\s+como(?!\p{L})/iu.test(es)) return [];
  const m = /(?<!\p{L})(?:(?:così|tanto)\s+)?(\p{L}+[aeio])\s+(?:come|quanto)(?=\s+\p{L})/iu.exec(it);
  return m && adjOf(m[1].toLowerCase()) ? [`${m[1]} come`, `${m[1]} quanto`, `così ${m[1]} come`, `tanto ${m[1]} quanto`].map((x) => it.slice(0, m.index) + x + it.slice(m.index + m[0].length)).filter((x) => x !== it) : [];
}

/** «Está cenando» también se dice en presente: «Ora cena». Antes unas frases lo aceptaban y otras no (docs/loop/ronda-12-profesor.md, menor 11). */
const STARE_NOW = ["sto", "stai", "sta", "stiamo", "state", "stanno"];
const OWN_PRESENT: Record<string, string[]> = { dicendo: ["dico", "dici", "dice", "diciamo", "dite", "dicono"], facendo: ["faccio", "fai", "fa", "facciamo", "fate", "fanno"] };
export function presentOf(it: string, es: string): string | undefined {
  const m = /(?<!\p{L})(sto|stai|sta|stiamo|state|stanno)\s+(\p{L}+[ae]ndo)(?!\p{L})/iu.exec(it);
  const verb = m && /(?<!\p{L})est(?:oy|ás|á|amos|áis|án)\s+\p{L}+ndo/iu.test(es) ? OWN_PRESENT[m[2].toLowerCase()]?.[STARE_NOW.indexOf(m[1].toLowerCase())] ?? conjugate(m[2].toLowerCase(), `p${STARE_NOW.indexOf(m[1].toLowerCase())}`) : undefined;
  return m && verb ? it.slice(0, m.index) + (/^\p{Lu}/u.test(m[1]) ? verb[0].toUpperCase() + verb.slice(1) : verb) + it.slice(m.index + m[0].length) : undefined;
}
/**
 * «Salgo dentro de diez minutos», «la próxima vez tomo el tren»: el español usa el presente y el italiano admite también el futuro. Decía «aquí va
 * presente» (docs/loop/ronda-19.md). Solo con un verbo y con una palabra que diga que es después.
 */
export function futureOf(it: string, es: string): string[] {
  if (!/(?<!\p{L})(?:mañana|próxim[oa]|dentro de|esta noche|esta tarde|más tarde|que viene|cuando)(?!\p{L})/iu.test(es) || /(?<!\p{L})(?:por|de|en|a) la mañana|(?<!\p{L})(?:hoy|cada|siempre)(?!\p{L})/iu.test(es) || !/(?<!\p{L})(?:domani|prossim[oa]|tra|fra|stasera|più tardi|stanotte|quando \p{L}*(?:rà|rò|rai|remo|rete|ranno))(?!\p{L})/iu.test(it) || /\?$/.test(it.trim())) return [];
  const hits = [...it.matchAll(/\p{L}+/gu)].flatMap((m) => { const w = m[0].toLowerCase(), next = nounOf(w) || adjOf(w) || (w === "sei" && /(?:le|alle|delle|dalle|di) $/iu.test(it.slice(0, m.index))) ? undefined : otherTense(w, "p"); return next ? [{ m, next: next.word }] : []; });
  if (hits.length !== 1 || /(?<!\p{L})(?:sto|stai|sta|stiamo|state|stanno)(?!\p{L})/iu.test(it) || /(?<!\p{L})(?:ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete)\s+(?:già |appena )?\p{L}+[aiu]t[oaie](?!\p{L})/iu.test(it)) return [];
  const [{ m, next }] = hits;
  return [it.slice(0, m.index) + (/^\p{Lu}/u.test(m[0]) ? next[0].toUpperCase() + next.slice(1) : next) + it.slice(m.index + m[0].length)];
}
/** «Cuando llegue», «cuando esté»: el subjuntivo español habla de algo que todavía no pasó. */
const FUT = ["ò", "ai", "à", "emo", "ete", "anno"], TWO_TENSES: [string, string][] = [
  ["sono sei è siamo siete sono", "sar"], ["ho hai ha abbiamo avete hanno", "avr"], ["vado vai va andiamo andate vanno", "andr"], ["faccio fai fa facciamo fate fanno", "far"], ["so sai sa sappiamo sapete sanno", "sapr"],
  ["posso puoi può possiamo potete possono", "potr"], ["devo devi deve dobbiamo dovete devono", "dovr"], ["voglio vuoi vuole vogliamo volete vogliono", "vorr"], ["sto stai sta stiamo state stanno", "star"], ["esco esci esce usciamo uscite escono", "uscir"],
  ["do dai dà diamo date danno", "dar"], ["scrivo scrivi scrive scriviamo scrivete scrivono", "scriver"], ["vedo vedi vede vediamo vedete vedono", "vedr"], ["vengo vieni viene veniamo venite vengono", "verr"],
];
/** La misma persona en el otro tiempo: «verrà» → «viene» (futuro a presente) o al revés. */
function otherTense(w: string, from: "p" | "f"): { word: string; person: number } | undefined {
  for (const [now, stem] of TWO_TENSES) {
    const p = now.split(" "), f = FUT.map((e) => stem + e), at = (from === "f" ? f : p).indexOf(w);
    if (at >= 0) return { word: (from === "f" ? p : f)[at], person: at };
  }
  const hit = verbForms(w).find((h) => h.tense === from), word = hit && conjugate(w, `${from === "f" ? "p" : "f"}${hit.person}`);
  return word ? { word, person: hit!.person } : undefined;
}
const CUANDO_SUBJ = /(?<!\p{L})cuando (?:(?:no|se|me|te|lo|la|le|nos|les|él|ella|usted|ustedes) )*(?:est[ée][ns]?|(?:teng|veng|salg|hag|vay|pued|quier|sep|vuelv|ve|se|oig|dig|pong|le|viv|conozc|escrib)a[ns]?|(?:llegu|entr|termin|regres|acab|empiec|necesit|pas)e[ns]?|cumpla[ns]?|den?|des)(?!\p{L})/iu;
/**
 * Con idea de futuro, detrás de «quando» valen el futuro y el presente: «quando verrà» y «quando viene». Unas frases aceptaban los dos y otras
 * no (docs/loop/ronda-14-profesor.md, I4 e I5). La primera versión cambia solo el verbo de «quando»; la segunda, si era futuro, también el otro
 * cuando es un plan de quien habla («quando finisco, vado a casa»), menos con «essere» y «avere», que en presente dirían lo que pasa siempre.
 * «Quando sarò grande» no se toca, ni las preguntas («¿cuándo…?»).
 */
export function quandoTense(it: string, es: string): string[] {
  const m = /(?<!\p{L})(quando\s+(?:(?:non|mi|ti|si|ci|vi|lo|la|li|le|gli|ne|l'|io|tu|lui|lei|noi|voi)\s+)*)(\p{L}+)(?!\p{L})(?!\s+grand[ei])/iu.exec(it), form = m?.[2].toLowerCase();
  if (!m || !form || !/(?<!\p{L})cuando(?!\p{L})/iu.test(es)) return [];
  const future = otherTense(form, "f"), other = future ?? (CUANDO_SUBJ.test(es) ? otherTense(form, "p") : undefined);
  if (!other) return [];
  const at = m.index + m[1].length, first = it.slice(0, at) + other.word + it.slice(at + m[2].length), out = [first];
  if (future && !/^(?:sar|avr|star|potr|dovr|vorr|sapr)/.test(form)) {
    const both = first.replace(/\p{L}+/gu, (w) => { const p = otherTense(w.toLowerCase(), "f"); return p && (p.person === 0 || p.person === 3) ? (/^\p{Lu}/u.test(w) ? p.word[0].toUpperCase() + p.word.slice(1) : p.word) : w; });
    if (both !== first) out.push(both);
  }
  return out;
}
const HOURS = ["l'una", "le due", "le tre", "le quattro", "le cinque", "le sei", "le sette", "le otto", "le nove", "le dieci", "le undici", "le dodici"];
/** «Sono le otto meno un quarto» = «sono le sette e quarantacinque» = «manca (è) un quarto alle otto» (docs/loop/ronda-13-profesor.md, menores 1 y 10). */
export function quarterTo(it: string, es: string): string[] {
  const m = /(?<!\p{L})(sono)\s+(le \p{L}+)\s+meno un quarto(?!\p{L})/iu.exec(it), k = m ? HOURS.indexOf(m[2].toLowerCase()) : -1;
  if (!m || k < 1 || !/menos cuarto|cuarto para/i.test(es)) return [];
  const up = (s: string) => (/^S/.test(m[1]) ? s[0].toUpperCase() + s.slice(1) : s), put = (s: string) => it.slice(0, m.index) + up(s) + it.slice(m.index + m[0].length);
  return [`${k === 1 ? "è" : "sono"} ${HOURS[k - 1]} e quarantacinque`, `manca un quarto a${m[2].toLowerCase().replace(/^le/, "lle")}`, `è un quarto a${m[2].toLowerCase().replace(/^le/, "lle")}`].map(put);
}
const JOBS = "attore|attrice|medico|avvocato|infermier[ea]|cuoc[oa]|camerier[ea]|commess[oa]|segretari[oa]|giornalista|traduttore|traduttrice|muratore|pilota|tassista|autista|meccanico|idraulico|architetto|ingegnere|programmatore|programmatrice|poliziott[oa]|pompiere|contadin[oa]|barista|parrucchier[ea]|professore|professoressa|maestr[oa]|elettricista|scrittore|scrittrice|musicista|cantante|pittore|pittrice|postin[oa]|insegnante|operai[oa]|dentista|veterinari[oa]|farmacista|panettiere|macellaio|falegname";
const DO: Record<string, string> = { sono: "faccio", sei: "fai", è: "fa" };
/** «Soy actor»: «sono un attore», «sono attore» y «faccio l'attore» (docs/loop/ronda-13-profesor.md, I7). Con un adjetivo detrás («un attore famoso») no. */
export function asJob(it: string, es: string): string[] {
  if (!/(?<!\p{L})(?:soy|eres|es)(?!\p{L})/iu.test(es)) return [];
  const m = new RegExp(`(?<!\\p{L}|(?<!\\p{L})(?:[Ll]oro|[Cc]i|[Cc]he)\\s)(sono|sei|è)\\s+(?:(?:un|uno|una)\\s+|un['’])?(${JOBS})(?=\\s*[.!?,]|\\s*$|\\s+(?:e|in|a|da|ma)(?!\\p{L}))`, "iu").exec(it);
  if (!m) return [];
  const verb = DO[m[1].toLowerCase()], job = m[2], both = /(?:ista|pilota|ante)$/.test(job);   // «giornalista» es él o ella: lo dice el artículo o el sujeto
  const she = /(?<!\p{L})(?:lei|una)(?!\p{L})|un['’]/iu.test(it.slice(0, m.index + m[0].length)), fem = both ? she : /(?:trice|essa|a)$/.test(job), he = /(?<!\p{L})(?:lui|un)(?!\p{L}|['’])/iu.test(it.slice(0, m.index + m[0].length));
  const art = (f: boolean) => (/^[aeiou]/.test(job) ? "l'" : f ? "la " : /^(?:s[^aeiou]|z|gn|ps)/.test(job) ? "lo " : "il ");
  return [...new Set((both && !she && !he ? [false, true] : [fem]).map(art))].map((x) => it.slice(0, m.index) + (/^\p{Lu}/u.test(m[1]) ? verb[0].toUpperCase() + verb.slice(1) : verb) + ` ${x}${job}` + it.slice(m.index + m[0].length));
}
const MODAL = "(?:poss(?:o|iamo|ono)|puoi|può|potete|pot(?:rei|resti|rebbe|remmo|reste|rebbero|evo|eva)|vogli(?:o|amo|ono)|vuoi|vuole|volete|vorr(?:ei|esti|ebbe|emmo|este|ebbero)|dev(?:o|i|e|ono)|dobbiamo|dovete|dovr(?:ei|esti|ebbe|emmo|este|ebbero)|sai|sa|so)";
const STARE = "(?:sto|stai|sta|stiamo|state|stanno|stav(?:o|i|a|amo|ate|ano))";
/** El pronombre va pegado al infinitivo (o al gerundio) o delante del primer verbo: «lo stavo per usare» = «stavo per usarlo» (docs/loop/ronda-21-profesor.md, I1). */
function climb(it: string): string[] {
  if (/^(?:sembra|pare)/i.test(it)) return [];
  const swap = (at: number, len: number, was: string, now: string) => `${it.slice(0, at)}${/^\p{Lu}/u.test(was) ? now[0].toUpperCase() + now.slice(1) : now}${it.slice(at + len)}`, low = (x: string) => x[0].toLowerCase() + x.slice(1);
  const down = new RegExp(`(?<![\\p{L}'’])(${MODAL}|${STARE}(?=\\s+per\\s))(\\s+per)?\\s+(\\p{L}+[aei]r|(?:di|por|tradur|produr))(mi|ti|ci|vi|lo|la|li|le|gli)(?!\\p{L})`, "iu").exec(it);
  if (down) return [swap(down.index, down[0].length, down[1], `${down[4]} ${low(down[1])}${down[2] ?? ""} ${down[3]}${/(?:di|por|tradur|produr)$/.test(down[3]) && !/[aei]r$/.test(down[3]) ? "re" : "e"}`)];
  const running = new RegExp(`(?<![\\p{L}'’])(${STARE})\\s+(\\p{L}+[ae]ndo)(mi|ti|ci|vi|lo|la|li|le|gli)(?!\\p{L})`, "iu").exec(it);
  if (running) return [swap(running.index, running[0].length, running[1], `${running[3]} ${low(running[1])} ${running[2]}`)];
  const up = new RegExp(`(?<![\\p{L}'’])(?<!(?<!\\p{L})(?:me|te|se|ce|ve|glie|mi|ti|ci|vi)\\s)(mi|ti|ci|vi|lo|la|li|le|gli)\\s+(?:(${MODAL}|${STARE}(?=\\s+per\\s))(\\s+per)?\\s+(\\p{L}+[aei]r)e|(${STARE})\\s+(\\p{L}+[ae]ndo))(?!\\p{L})`, "iu").exec(it);
  return up ? [swap(up.index, up[0].length, up[1], `${low(up[2] ?? up[5])}${up[3] ?? ""} ${up[4] ?? up[6]}${up[1].toLowerCase()}`)] : [];
}
const fullThis = (it: string): string[] => { const m = /(?<!\p{L})([Qq]uest)['’](\p{L}+)/u.exec(it), n = m && nounOf(m[2].toLowerCase()); return m && n?.g ? [`${it.slice(0, m.index)}${m[1]}${n.g === "f" ? "a" : "o"} ${it.slice(m.index + m[1].length + 1)}`] : []; };
/**
 * La frase guardada y las que dicen lo mismo según las reglas (la guardada va primero). Se combinan entre sí: «Hola… ahora» da cuatro.
 * Sin español no hay con qué decidir y se devuelve solo la frase.
 */
/**
 * «Alcuni animali si riproducono negli zoo» = «Qualche animale si riproduce negli zoo»: «qualche» va con el singular, y el verbo también. Se le
 * corregía «riproducono», que con «qualche» está mal (docs/loop/ronda-17-profesor.md, I6). Si algo más concuerda con el sujeto, no se arma nada.
 */
export function withQualche(it: string, es: string): string[] {
  const m = /^(.*?)(?<!\p{L})(alcuni|alcune)\s+(\p{L}+)(.*)$/iu.exec(it), noun = m && nounOf(m[3].toLowerCase());
  if (!m || !noun || noun.n === "s" || !/(?<!\p{L})(?:algun[oa]s|un[oa]s)(?!\p{L})/iu.test(es)) return [];
  const one = noun.n === "p" ? inflect(m[3].toLowerCase(), noun.g === "m" ? "Ms" : "Fs") : m[3], after = /^\s+(\p{L}+)/u.exec(m[4])?.[1].toLowerCase() ?? "";
  if (!one || (adjOf(after)?.n === "p" && !verbForms(after).length)) return [];   // «alcuni amici simpatici»
  const head = m[1].trim(), start = !head || /[,:;]$/.test(head) || /^(?:e|ma|perché|quando|che)$/iu.test(head), word = start && !head ? "Qualche" : "qualche";
  if (/(?:^|\s)ci sono$/iu.test(head)) return [`${m[1].replace(/ci sono(\s+)$/iu, (x, gap: string) => (x[0] === "C" ? "C'è" : "c'è") + gap)}${word} ${one}${m[4]}`];
  if (!start) return / (?:sono|erano|hanno|avevano) $/iu.test(m[1]) ? [] : [`${m[1]}${word} ${one}${m[4]}`];
  const verb = /^(\s+(?:non\s+)?(?:(?:si|ci|mi|ti|lo|la|li|le|gli)\s+)?)(\p{L}+)(.*)$/iu.exec(m[4]), form = verb && verbForms(verb[2].toLowerCase()).find((f) => f.person === 5);
  if (!verb || !form || /^(?:essere|avere|stare)$/.test(form.inf)) return [];
  const single = conjugate(verb[2].toLowerCase(), `${form.tense}2`);
  return single ? [`${m[1]}${word} ${one}${verb[1]}${single}${verb[3]}`] : [];
}
const FLIP: Record<string, string> = { o: "a", a: "o", i: "e", e: "i" };
/** Verbos que hacen el pasado con «essere» y cambian con quien lo hace. No entran los que hablan de un suceso («è successo», «è piovuto»). */
const GOES = "andat|venut|tornat|ritornat|arrivat|partit|uscit|entrat|rimast|restat|stat|nat|salit|sces|cadut|mort|cresciut|diventat|riuscit|scappat|piaciut";
const WITH_BE = /^(?:andare|venire|tornare|ritornare|arrivare|partire|uscire|entrare|rimanere|restare|stare|salire|scendere|crescere|diventare|andarci|venirci|tornarci)$/;
/** El español dice si es hombre o mujer, o hay alguien nombrado: entonces manda eso. */
const SEX_ES = /(?<!\p{L})(?:él|ell[ao]s?|nosotr[ao]s|vosotr[ao]s|sol[ao]s?|junt[ao]s|mism[ao]s?|señor\p{L}*|chic[ao]s?|niñ[ao]s?|hombres?|mujer(?:es)?|papá|mamá|(?:cans|sent|ocup|cas|atasc|bloque|sorprend|enoj)[ai]d[ao]s?)(?!\p{L})/iu;
const NO_ONE_BEFORE = /^(?:(?:io|non|ci|mi|si|vi|ne|me|se|ce|ieri|oggi|stamattina|stanotte|poi|già|perché|quando|dove|ma|e|forse|domenica|l['’]anno|la settimana|scors[oa]|anche)\s+)*$/iu;
const AFTER_PAST = /^(?:a|ad|al|allo|alla|all['’].*|ai|agli|alle|in|nel|nello|nella|nell['’].*|nei|negli|nelle|di|del|della|dell['’].*|da|dal|dallo|dalla|dall['’].*|con|per|su|sul|sulla|tra|fra|fino|prima|dopo|ieri|oggi|stamattina|stanotte|sempre|spesso|molto|tanto|tardi|presto|subito|via|là|lì|qui|qua|bene|male|insieme|puntuale|puntuali|felice|felici|giovane|giovani|perché|quando|mentre|che|e|ma|tutt[oa])$/iu;
/**
 * «Llegué ayer» lo dice un hombre («sono arrivato») o una mujer («sono arrivata»): si el español no lo aclara, valen los dos. A quien no coincidía con
 * la versión guardada se le decía «Terminación: «arrivato», no «arrivata»» (docs/loop/ronda-24.md). Con «è» y «sono» solo si no se nombra a nadie:
 * de «è arrivato il treno» no sale «è arrivata il treno».
 */
export function eitherSex(it: string, es: string): string[] {
  const m = new RegExp(`^(.*?)(?<!\\p{L})(sono|sei|è|siamo|siete)\\s+((?:(?:già|appena|sempre|mai|anche|più|proprio)\\s+)*)(\\p{L}{2,})([oaie])(?!\\p{L})(.*)$`, "isu").exec(it);
  if (!m || SEX_ES.test(es) || /(?<!\p{L})(?:lui|lei|loro|chi|qualcuno|nessuno)(?!\p{L})/iu.test(m[1])) return [];
  const [, before, be, mid, stem, end, after] = m, self = /(?<!\p{L})(?:mi|ti|ci|vi|si|me|te|ce|ve|se)(?:\s+(?:ne|lo|la|li|le))?\s+$/iu.test(before), next = /^\s+([\p{L}'’]+)/u.exec(after)?.[1].toLowerCase();
  const plural = /^(?:siamo|siete)$/i.test(be) || (/^sono$/i.test(be) && /[ie]$/.test(end)), modal = /^(?:dovut|potut|volut)$/i.test(stem) && !!next && isInfinitive(next);
  if (plural !== /[ie]/.test(end) || !(new RegExp(`^(?:${GOES})$`, "iu").test(stem) || modal || (self && adjOf(`${stem}o`.toLowerCase())?.kind === "P"))) return [];
  if (self && /(?:lo|la|li|le)\s+$/iu.test(before)) return [];   // «me la sono mangiata»: el participio va con la cosa
  const first = /^(?:sei|siamo|siete)$/i.test(be) || (/^sono$/i.test(be) && /(?<!\p{L})mi\s+$/iu.test(before)), thing = self && /^(?:il|lo|la|l['’].*|i|gli|le|un|una|uno)$/iu.test(next ?? "");
  if (!first && !NO_ONE_BEFORE.test(before)) return [];
  if (next && !modal && !AFTER_PAST.test(next) && !(adjOf(next) && !adjOf(next)!.g && !nounOf(next)) && !(first && thing) && !/^[^\p{L}]/u.test(after.trimStart())) return [];
  if (/(?<!\p{L})(?:sono|sei|è|siamo|siete|era|ero)(?!\p{L})/iu.test(after)) return [];   // «mi sono alzato ed è uscito»: habría que cambiar los dos
  return [`${before}${be} ${mid}${stem}${FLIP[end.toLowerCase()]}${after}`];
}
/**
 * «Anna è dovuta tornare a casa» y «Anna ha dovuto tornare a casa»: con dovere, potere y volere delante de un verbo que va con «essere» valen los dos
 * auxiliares. Se decía que «venire» va con «avere» (docs/loop/ronda-24.md).
 */
export function modalAux(it: string): string[] {
  const HAVE = ["ho", "hai", "ha", "abbiamo", "avete", "hanno"], BE = ["sono", "sei", "è", "siamo", "siete", "sono"];
  const m = /(?<!\p{L})(ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete)\s+(dovut|potut|volut)([oaie])\s+(\p{L}+)(?!\p{L})/iu.exec(it);
  if (!m || !WITH_BE.test(m[4].toLowerCase()) || /(?<!\p{L})(?:mi|ti|si|ci|vi|me|te|se|ce|ve|ne)\s+$/iu.test(it.slice(0, m.index))) return [];
  const put = (aux: string, end: string) => it.slice(0, m.index) + capital(m[1], aux) + ` ${m[2]}${end} ${m[4]}` + it.slice(m.index + m[0].length), have = HAVE.indexOf(m[1].toLowerCase()), be = BE.indexOf(m[1].toLowerCase());
  if (have >= 0) {
    // «Mia moglie non è potuta venire»: con «essere» concuerda con quien lo hace. De un nombre propio no se sabe, y salía «Anna è dovuto tornare».
    const who = it.slice(0, m.index).replace(/^.*[,;:]/u, ""), noun = who.match(/\p{L}+/gu)?.map((w) => nounOf(w.toLowerCase())?.g).find(Boolean);
    const sex = /(?<!\p{L})lui(?!\p{L})/iu.test(who) ? "m" : /(?<!\p{L})lei(?!\p{L})/iu.test(who) ? "f" : noun;
    if (!sex && !NO_ONE_BEFORE.test(who.trim() ? `${who.trim()} ` : "") && !/^(?:tu|noi|voi|loro)(?!\p{L})/iu.test(who.trim())) return [];
    return (have > 2 ? ["i", "e"] : ["o", "a"]).filter((e) => !sex || /[oi]/.test(e) === (sex === "m")).map((e) => put(BE[have], e));
  }
  return [put(HAVE[be === 0 && /[ie]/.test(m[3]) ? 5 : be], "o")];
}
export function equivalents(it: string, es: string | undefined): string[] {
  const out = [it];
  if (!es) return out;
  const moved = adjectiveOrder(it);
  if (moved) out.push(moved);
  const when = timeOrder(it);
  if (when) out.push(when);
  out.push(...clauseOrder(it), ...equalTo(it, es));
  const adverb = adverbOrder(it);
  if (adverb) out.push(adverb);
  out.push(...notYet(it), ...crowd(it, es), ...begin(it), ...under(it));
  const present = presentOf(it, es);
  if (present) out.push(present);
  out.push(...quandoTense(it, es));
  for (const x of [...out]) out.push(...futureOf(x, es));
  for (const x of [...out]) out.push(...quarterTo(x, es), ...asJob(x, es), ...withQualche(x, es));
  // «Posso aiutarti» = «ti posso aiutare»; «quest'orologio» = «questo orologio» (docs/loop/ronda-14.md, I).
  for (const x of [...out]) out.push(...climb(x), ...fullThis(x));
  // Solo desde lo guardado: con las dos versiones ya puestas no hace falta más.
  for (const x of [...out]) out.push(...eitherSex(x, es));
  for (const x of [...out]) if (x === it) out.push(...modalAux(x));
  const usual = /^(È|Era|Sono) (generalmente|normalmente|probabilmente) (?=\p{Ll})/u.exec(it);   // «È generalmente difficile» = «Generalmente è difficile»
  if (usual) out.push(`${usual[2][0].toUpperCase()}${usual[2].slice(1)} ${usual[1].toLowerCase()} ${it.slice(usual[0].length)}`);
  for (let i = 0; i < out.length && out.length < MAX; i++) {
    for (const rule of RULES) {
      if (!rule.es.test(es)) continue;
      for (const set of rule.sets) for (const from of set) {
        for (const m of out[i].matchAll(new RegExp(`(?<![\\p{L}])${esc(from)}(?![\\p{L}])`, "giu"))) {
          const before = out[i].slice(0, m.index), after = out[i].slice(m.index + m[0].length);
          for (const to of set) {
            if (to === from || (rule.when && !rule.when({ es, it: out[i], before, after, from, to }))) continue;
            const next = before + capital(m[0], to) + after;
            if (out.length < MAX && !out.some((s) => s.toLowerCase() === next.toLowerCase())) out.push(next);
          }
        }
      }
    }
  }
  return out;
}

const normal = (s: string) => joinSpelling(s.normalize("NFC").replace(/[’`´]/g, "'").replace(/\s+/g, " ").trim()).toLowerCase();

/**
 * ¿Lo escrito en el hueco es correcto? Se compara la FRASE completa, no la palabra suelta: así valen las equivalencias que dependen de lo
 * que hay alrededor. Sin `es` (los huecos de escucha: hay que escribir lo que se oyó) solo se admite otra grafía de lo mismo.
 */
export function gapAccepts(text: string, answers: readonly string[], value: string, es?: string): boolean {
  const fill = (v: string) => normal(text.replace("___", () => v.trim()));
  if (/^\s*\d+\s*$/.test(value) && !answers.some((a) => /\d/.test(a))) return false;   // si lo que falta es el número, se pide en palabras
  const mine = fill(value);
  // «Tu sei arrivato» en el hueco de «sei»: el sujeto se puede decir. Solo donde cabe, y si la persona es la del verbo (barrido de la ronda 19).
  const own = /^(io|tu|lui|lei|noi|voi|loro)\s+((?:(?:non|mi|ti|si|ci|vi|ne|lo|la|li|le|gli)\s+)*(\p{L}+).*)$/iu.exec(value.trim()), before = text.split("___")[0];
  if (own && es && /(?:^|(?<!\p{L})(?:perché|quando|che|e|ma|se|mentre)\s|[,.?!]\s)$/iu.test(before) && !answers.every((a) => /^(?:io|tu|lui|lei|noi|voi|loro)\s/i.test(a)) && !(own[3].toLowerCase() === "sono" && /^io$/i.test(own[1]) && !/(?<!\p{L})(?:yo|me|soy|estoy|fui|tuve|estuve)(?!\p{L})/iu.test(es))
    && !(/^lui$/i.test(own[1]) && /(?<!\p{L})(?:ella|usted)(?!\p{L})/iu.test(es)) && !(/^lei$/i.test(own[1]) && /(?<!\p{L})él(?!\p{L})/iu.test(es))) {
    const who = { io: 0, tu: 1, lui: 2, lei: 2, noi: 3, voi: 4, loro: 5 }[own[1].toLowerCase()]!;
    const verb = own[3].toLowerCase(), short = [/^(?:ho|sono|sto|vado|devo|posso|voglio|so)$/, /^(?:hai|sei|stai|vai|devi|puoi|vuoi|sai)$/, /^(?:ha|è|sta|va|deve|può|vuole|sa)$/, /^(?:abbiamo|siamo|stiamo|\p{L}+iamo)$/u, /^(?:avete|siete|state|andate|dovete|potete|volete|sapete)$/, /^(?:hanno|sono|stanno|vanno|devono|possono|vogliono|sanno)$/];
    const was = [/(?:[aei]vo|^ero)$/, /(?:[aei]vi|^eri)$/, /(?:[aei]va|^era)$/, /(?:vamo)$/, /(?:vate)$/, /(?:[aei]vano|^erano)$/];
    if ((short[who].test(verb) || was[who].test(verb) || verbForms(verb).some((v) => v.person === who && v.tense !== "s")) && gapAccepts(text, answers, own[2], es)) return true;
  }
  return answers.some((a) => equivalents(text.replace("___", () => a.trim()), es).some((s) => normal(s) === mine));
}

const ELISION = /(?<![\p{L}'])(l|un|dell|all|nell|sull|dall|quest|quell|nessun|d)'(?=\p{L})(?!ac+ordo)/gu;
/** Palabras de una frase para compararla: minúsculas, sin puntuación y con el artículo apostrofado aparte («l'amica» = «l'» + «amica»). */
export const wordsOf = (s: string): string[] =>
  joinSpelling(s.normalize("NFC").replace(/[’`´]/g, "'")).toLowerCase().replace(ELISION, "$1' ").split(/\s+/).map((w) => w.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "")).filter(Boolean);

/** Letras que hay que cambiar, poner o quitar para pasar de una palabra a la otra. */
export function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next.push(Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
    row = next;
  }
  return row[b.length];
}
/** Parecido de dos palabras por sus letras, de 0 a 1. */
export const likeness = (a: string, b: string): number => (a === b ? 1 : 0.95 - distance(a, b) / Math.max(a.length, b.length, 1) * 0.95);
/** Palabras cortas del mismo tipo: «la computer» se parece a «il computer», no a «computer». */
const KINDS = [/^(?:il|lo|la|l'|i|gli|le|un|uno|una|un')$/, /^(?:(?:de|a|da|ne|su)(?:l|llo|lla|ll'|i|gli|lle)|di|a|da|in|su|con|per|tra|fra)$/, /^(?:mi|ti|si|ci|vi|me|te|se)$/];
const paired = (a: string, b: string): number => { const s = likeness(a, b); return s >= 0.5 ? s : KINDS.some((k) => k.test(a) && k.test(b)) ? 0.5 : 0; };
/** El sujeto del comienzo se omite: no cuenta. */
const noSubject = (ws: string[]): string[] => (ws.length > 1 && /^(?:io|tu|lui|lei|noi|voi|loro)$/.test(ws[0]) ? ws.slice(1) : ws);
/** Parecido de dos frases, de 0 a 1: en orden, y una palabra casi igual («piza» / «pizza») cuenta casi entera. */
export function closeness(mine: string, other: string): number {
  const a = noSubject(wordsOf(mine)), b = noSubject(wordsOf(other));
  let row = new Array<number>(b.length + 1).fill(0);
  for (const w of a) { const next = [0]; for (let j = 0; j < b.length; j++) { const s = paired(w, b[j]); next.push(Math.max(row[j + 1], next[j], s ? row[j] + s : 0)); } row = next; }
  return (2 * row[b.length]) / Math.max(1, a.length + b.length);
}
/**
 * Entre las versiones que solo cambian de persona («piangeva mentre leggeva» y «piangevo mentre leggevo»), la que comparte más palabras enteras con lo
 * escrito. Por letras, «pianto» se parece más a «piangevo», y a «ha pianto mentre leggeva» se le corregía «leggeva» (docs/loop/ronda-13-principiante.md, I3).
 */
export function samePerson(mine: string, best: string, all: readonly string[]): string {
  const a = wordsOf(mine), b = wordsOf(best), shared = (x: string[]) => x.filter((w) => a.includes(w)).length;
  let pick = best, top = shared(b);
  for (const x of all) {
    const w = wordsOf(x);
    if (w.length !== b.length || !w.some((y, i) => y !== b[i]) || !w.every((y, i) => y === b[i] || (/[oia]$/.test(y) && y.length > 3 && y.slice(0, -1) === b[i].slice(0, -1)))) continue;
    const n = shared(w);
    if (n > top) { pick = x; top = n; }
  }
  return pick;
}
/** Parecido mínimo (0 a 1) para comparar con otra versión aceptada en vez de con la guardada. */
export const NEAR_ENOUGH = 0.7;
/**
 * ¿Lo escrito es un intento de `main` y no de `other`? Lo es si solo le falla una palabra, o si le fallan las mismas que a `other` y por no más
 * letras: «quando entrare» enseñaba «quando entrerai» en vez de «quando entri» solo porque es más larga (barrido al cerrar la ronda 14).
 */
export const asClose = (mine: string, main: string, other: string): boolean => {
  const [a, b, c] = [mine, main, other].map((x) => noSubject(wordsOf(x)));
  if (a.length !== b.length) return false;
  const miss = (w: string[]) => w.filter((x, i) => x !== a[i]).length;
  if (a.length !== c.length) return a.length > 2 && miss(b) === 1;
  const letters = (w: string[]) => w.reduce((n, x, i) => n + distance(x, a[i]), 0);
  return miss(b) <= miss(c) && letters(b) <= letters(c);
};
/** La respuesta más parecida a lo escrito; la primera gana los empates. */
export const closest = (mine: string, all: readonly string[]): string => {
  // «Ci è un gatto» es «c'è» sin juntar: comparado con «vi è», que también valía, se explicaba «vi» como «os» (docs/loop/ronda-21-profesor.md, G2).
  if (/(?<!\p{L})ci\s+(?:è|e|era|erano)(?!\p{L})/iu.test(mine)) { const there = all.filter((x) => /(?<!\p{L})c['’](?:è|era|erano)(?!\p{L})/iu.test(x)); if (there.length && there.length < all.length) return closest(mine, there); }
  // «L'uno settembre»: el modelo es «il primo», no «l'1» (docs/loop/ronda-23-profesor.md, I5).
  if (new RegExp(`(?<!\\p{L})uno (?:di )?(?:${MONTHS.join("|")})(?!\\p{L})`, "iu").test(mine)) { const first = all.filter((x) => /(?<!\p{L})il primo(?!\p{L})/iu.test(x)); if (first.length && first.length < all.length) return closest(mine, first); }
  let best = all[0], top = -1;
  for (const x of all) { const n = closeness(mine, x); if (n > top + 1e-9 && !(top >= 0 && asClose(mine, all[0], x))) { best = x; top = n; } }
  return samePerson(mine, best, all);
};
