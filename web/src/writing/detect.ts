/**
 * Detector de errores típicos de hispanohablantes en texto italiano libre, 100 % local y determinista (sin modelo).
 * Es la inversa de `pipeline/exercises/calques.py`: busca el calco que allí se genera. Cubre los códigos de `explanations.json`
 * con listas cerradas; lo que no encaja en un patrón seguro NO se marca (preferimos no decir nada a marcar italiano correcto).
 * Cada aviso trae una sugerencia que deja la frase corregida al reemplazar el tramo; "" solo cuando hay que borrar (la «a» personal).
 */
import { inflect, isItalian, nounOf, onlyVerb } from "../state/lexicon";
import { PEOPLE } from "../state/places";
import explanations from "./explanations.json";

export type WritingError = {
  code: keyof typeof explanations;
  start: number;
  end: number;
  found: string;
  /** Texto con el que se reemplaza el tramo; "" = quitarlo. */
  suggestion: string;
  message: string;
};

/** Cuántos tipos de error sabe buscar el detector (lo que la pantalla declara). */
export const DETECTED_KINDS = Object.keys(explanations).length;

const L = String.raw`\p{L}`;
const B = String.raw`(?<![\p{L}'’])`;
const E = String.raw`(?![\p{L}])`;
const CITIES = "Roma|Milano|Napoli|Torino|Firenze|Venezia|Bologna|Genova|Palermo|Bari|Verona|Pisa|Siena|Padova|Trieste|Catania|Parma|Parigi|Londra|Madrid|Barcellona|Siviglia|Valencia|Lisbona|Berlino|Monaco|Vienna|Praga|Atene|Mosca|Bruxelles|Amsterdam|Dublino|Varsavia|Budapest|Stoccolma|Zurigo|Ginevra|Santiago|Valparaíso|Lima|Bogotà|Quito|Caracas|Montevideo|Tokyo|Pechino|Istanbul|Capri";
const COUNTRIES = "Italia|Spagna|Francia|Germania|Cile|Argentina|Messico|Inghilterra|Portogallo|Grecia|Svizzera|Austria|Olanda|Belgio|Irlanda|Polonia|Russia|Cina|Giappone|India|Brasile|Perù|Colombia|Venezuela|Uruguay|Paraguay|Bolivia|Ecuador|Canada|Europa|America|Asia|Africa|Sicilia|Sardegna|Toscana|Lombardia|Puglia|Calabria|Liguria|Umbria|Campania|Veneto|Piemonte";
const PLACES = `(?:${CITIES}|${COUNTRIES})`;
const POSS_KIN = "(?:mia|mio|tua|tuo|sua|suo|nostra|nostro|vostra|vostro)";
const PEOPLE_VERBS = "[Vv]edo|[Vv]edi|[Vv]ede|[Cc]onosco|[Cc]onosci|[Cc]onosce|[Aa]mo|[Aa]mi|[Aa]ma|[Aa]spetto|[Aa]spetti|[Aa]spetta|[Cc]erco|[Cc]erchi|[Cc]erca|[Cc]hiamo|[Cc]hiami|[Cc]hiama";
/** Las demás personas, el infinitivo y el pasado: «vado a vedere a mia nonna» (docs/loop/ronda-21-disenador.md, I1). Sin «invito», «aiuto», «saluto» ni «visita», que también son nombres. */
const MORE_PEOPLE_VERBS = "(?:ved|conosc)(?:ere|iamo|ete|ono|evo|evi|eva|evamo|evate|evano)|(?:am|aspett|cerc|chiam|incontr|salut|invit|visit|aiut|ringrazi)(?:are|iamo|hiamo|ate|ano|avo|avi|ava|avamo|avate|avano)|incontr[oia]|visit[oi]|salut[a]|invita|aiuta|ringrazi[oa]?";
const PAST_PEOPLE = "(?:visto|conosciuto|incontrato|chiamato|aspettato|cercato|salutato|invitato|ringraziato|aiutato|visitato|amato)";
/** «Faccio vedere a Marco le foto» es enseñárselas y «ci vediamo a Natale» es una fecha: ahí la «a» está bien. */
const NOT_PERSONAL = /(?:(?<!\p{L})(?:far|fare|faccio|fai|fa|facciamo|fate|fanno|fatto|farò|farai|farà|faremo|farete|faranno|facendo|facevo|faceva|farei|farebbe|lascio|lasciare|lascia|far(?:mi|ti|lo|la|gli|le|ci|vi|li)|ci|vi|si|mi|ti)|\p{L}+(?:arci|erci|irci|arsi|ersi))\s+$/iu;
export const KIN = new Set(["padre", "madre", "fratello", "sorella", "figlio", "figlia", "nonno", "nonna", "zio", "zia", "marito", "moglie", "cugino", "cugina", "nipote", "papà", "mamma", "famiglia", "genero", "nuora", "suocero", "suocera", "cognato", "cognata", "patrigno", "matrigna", "bisnonno", "bisnonna"]);
/** Familiares escritos con una sola consonante: «nono», «mama», «fratelo» (docs/loop/ronda-11-profesor.md, G2). */
export const KIN_ONE = new Map([...KIN].map((w) => [w.replace(/([^aeiou])\1/g, "$1"), w] as const).filter(([one, w]) => one !== w));
// Tras «casa mia», «amico mio»… el posesivo va pospuesto y sin artículo: si lo que sigue es verbo, pronombre, adverbio o nexo, no es un error.
const AFTER_POSTPOSED = new Set(["qual", "quale", "quali", "quanto", "dove", "a", "al", "alla", "alle", "ai", "agli", "allo", "in", "nel", "nella", "di", "del", "per", "con", "da", "dal", "dalla", "su", "sul", "tra", "fra", "verso", "dopo", "prima", "è", "era", "sono", "ha", "hanno", "e", "ed", "o", "ma", "che", "non", "mi", "ti", "si", "ci", "lo", "la", "li", "le", "ne", "ieri", "oggi", "domani", "ora", "adesso", "molto", "tanto", "sempre", "ancora", "anche", "già", "subito", "qui", "là", "lì", "stamattina", "stasera", "stanotte", "per", "con", "a", "di", "in", "da", "su", "tra", "fra", "se", "come", "quando", "dove", "poi", "però", "perché", "mai", "più", "meno", "vive", "abita", "sta", "va", "viene", "fa", "dice", "vuole", "può", "deve"]);
// Sustantivos que llevan el posesivo detrás en frases hechas («a casa mia», «colpa tua», «mamma mia»): ahí el posesivo no pide artículo.
const POSTNOUN = new Set(["casa", "colpa", "mamma", "dio", "cara", "caro", "amore", "affari", "fatti", "parte", "conto"]);
const NUM_WORDS = "due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici|tredici|quattordici|quindici|sedici|diciassette|diciotto|diciannove|venti|ventuno|ventidue|ventitré|trenta|trentuno|quaranta|cinquanta|sessanta|settanta|ottanta|novanta|cento";
const COPULA = new Set(["è", "era", "sia", "sono", "siano", "fu", "sarà", "sarebbe", "fosse", "essere", "stato", "stata", "siamo", "siete", "sei", "ero", "eri", "eravamo", "erano", "diventa", "diventato", "sembra", "resta", "rimane"]);

const AUX = { ho: "sono", hai: "sei", ha: "è", abbiamo: "siamo", avete: "siete", hanno: "sono" } as const;
const AVERE_OF: Record<string, string> = { sono: "ho", sei: "hai", "è": "ha", siamo: "abbiamo", siete: "avete" };
const TENERE = { tengo: "ho", tieni: "hai", tiene: "ha", teniamo: "abbiamo", tenete: "avete", tengono: "hanno" } as const;
const ART = ["il", "lo", "la", "i", "gli", "le"] as const;
const CONTRACT: Record<string, Record<string, string>> = {
  a: { il: "al", lo: "allo", la: "alla", i: "ai", gli: "agli", le: "alle", "l'": "all'" },
  in: { il: "nel", lo: "nello", la: "nella", i: "nei", gli: "negli", le: "nelle", "l'": "nell'" },
  su: { il: "sul", lo: "sullo", la: "sulla", i: "sui", gli: "sugli", le: "sulle", "l'": "sull'" },
  da: { il: "dal", lo: "dallo", la: "dalla", i: "dai", gli: "dagli", le: "dalle", "l'": "dall'" },
  di: { il: "del", lo: "dello", la: "della", i: "dei", gli: "degli", le: "delle", "l'": "dell'" },
};

const DET = new Set(["il", "lo", "la", "i", "gli", "le", "l", "un", "uno", "una", "questo", "questa", "questi", "queste", "quel", "quello", "quella", "quei", "quegli", "quelle", "ogni", "altro", "altra", "altri", "altre", "due", "tre", "quattro", "cinque", "molti", "molte", "pochi", "poche", "tanti", "tante", "alcuni", "alcune", "ciascun", "ciascuna", "nessun", "nessuna", "mamma", "dio", "madonna",
  ...Object.values(CONTRACT).flatMap((m) => Object.values(m)), "col", "coi"]);

// El artículo concuerda con el posesivo, que siempre empieza por consonante simple: il mio, la mia, i miei, le mie.
function possArticle(w: string): string {
  if (/^(miei|tuoi|suoi|nostri|vostri)$/.test(w)) return "i";
  if (/e$/.test(w)) return "le";
  if (/a$/.test(w)) return "la";
  return "il";
}

const cap = (s: string, like: string) => (/^\p{Lu}/u.test(like) ? s[0].toUpperCase() + s.slice(1) : s);
const norm = (s: string) => s.replace(/’/g, "'");
const words = (s: string) => s.toLowerCase().match(/[\p{L}']+/gu) ?? [];
const prevWord = (text: string, at: number) => words(text.slice(0, at)).pop();

function personalSubject(verb: string, before: string): boolean {
  const w = words(before).filter((x) => !["non", "anche", "ancora", "proprio", "davvero"].includes(x));
  const p = w[w.length - 1] ?? "";
  if (/^(lo|la|li|le|ti|vi|ci|mi)$/.test(p)) return false;
  return /^(tengo|tieni|teniamo|tenete)$/i.test(verb) || /^(lui|lei|loro)$/.test(p);
}

function afterCopula(before: string): boolean {
  const w = words(before);
  while (w.length && ["sempre", "ancora", "anche", "già", "solo", "proprio", "davvero", "ormai", "mai", "non", "più", "ora", "adesso"].includes(w[w.length - 1])) w.pop();
  return w.length > 0 && COPULA.has(w[w.length - 1]);
}

/** Vale para los dos géneros: «estate» es femenino y la regla del artículo masculino no la explica (barrido de la ronda 8). */
const ELIDED = "Delante de vocal, el artículo singular («il», «lo», «la») se escribe «l'»: l'inverno, l'estate, all'ombra.";
type Hit = { start: number; end: number; suggestion: string; message?: string };
type Rule = { code: WritingError["code"]; run: (text: string) => Hit[] };

const GOING = "vado|vai|va|andiamo|andate|vanno|andare|andando|andavo|andat[oaie]|andrò|andrai|andrà|vengo|vieni|viene|venire|torno|tornare";
const all = (re: RegExp, text: string) => [...text.matchAll(re)];
const span = (m: RegExpMatchArray, g: number): [number, number] => {
  const idx = (m as unknown as { indices: [number, number][] }).indices[g];
  return [idx[0], idx[1]];
};

const IMPURE = /^(?:s[^aeiouàèéìòù]|z|gn|ps|x|pn)/, VOWEL = /^[aeiouàèéìòù]/;
/** Género de una palabra: el del diccionario o, si no la trae, el de su terminación más segura. */
export const genderOf = (w: string): { g?: "m" | "f"; n?: "s" | "p" } => { const n = nounOf(w); return n ? { g: n.g, n: n.n } : /(?:zione|sione|tà|trice|ssa)$/.test(w) || (/[^mt]a$/.test(w) && !isItalian(w)) || /uta$|ata$/.test(w) ? { g: "f", n: "s" } : {}; };
/** El artículo definido que va delante de `w`, si alguien puso `art`: «il scarpa» → la, «i scarpe» → le, «il stivali» → gli, «la una» → l'. */
export function fitArticle(art: string, w: string): string {
  const { g, n } = genderOf(w), many = n ? n === "p" : /^(?:i|gli|le)$/.test(art), fem = g ? g === "f" : /^l[ae]$/.test(art);
  return many ? (fem ? "le" : IMPURE.test(w) || VOWEL.test(w) ? "gli" : "i") : VOWEL.test(w) ? "l'" : fem ? "la" : IMPURE.test(w) ? "lo" : "il";
}
const RULES: Rule[] = [
  {
    code: "ERR_AUX_ESSERE",
    // Moverse sin llegar a un lugar pide avere: «sono viaggiato» → ho viaggiato (el participio queda en -o).
    run: (t) => all(new RegExp(`${B}(sono|sei|è|siamo|siete)\\s+((?:camminat|viaggiat|nuotat|passeggiat|dormit)[oaie])${E}`, "dgiu"), t).map((m) => ({ start: span(m, 1)[0], end: span(m, 2)[1], suggestion: `${cap(AVERE_OF[m[1].toLowerCase()], m[1])} ${m[2].slice(0, -1)}o` })),
  },
  {
    code: "ERR_AUX_ESSERE",
    run: (t) => all(new RegExp(`${B}(ho|hai|ha|abbiamo|avete|hanno)\\s+((?:andat|venut|arrivat|partit|tornat|ritornat|entrat|uscit|rimast|diventat|nat|mort)([oaie]))${E}`, "dgiu"), t).filter((m) => !/^(?:uscit|entrat|partit)e$/i.test(m[2])).map((m) => {
      const [s, e] = span(m, 1), many = /^(?:abbiamo|avete|hanno)$/i.test(m[1]), be = cap(AUX[m[1].toLowerCase() as keyof typeof AUX], m[1]);
      // Con varios, también cambia el participio: «abbiamo tornato» → siamo tornati.
      return many && /^[oa]$/i.test(m[3]) ? { start: s, end: span(m, 2)[1], suggestion: `${be} ${m[2].slice(0, -1)}${/a/i.test(m[3]) ? "e" : "i"}` } : { start: s, end: e, suggestion: be };
    }),
  },
  {
    code: "ERR_PREP_PLACE",
    run: (t) => [
      ...all(new RegExp(`${B}([Ii]n)\\s+(?=(?:${CITIES})${E})`, "dgu"), t).map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap("a", m[1]) })),
      ...all(new RegExp(`${B}([Aa])\\s+(?=(?:${COUNTRIES})${E})`, "dgu"), t).map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap("in", m[1]) })),
      // «Vado al dentista»: a ver a una persona se va con «da» (docs/loop/ronda-17.md). «Chiedo al medico» está bien: solo tras ir y venir.
      ...all(new RegExp(`${B}(?:${GOING})\\s+(al|alla|all['’])\\s*(?=(?:dentista|medico|dottore|dottoressa|parrucchiere|parrucchiera|meccanico|avvocato|veterinario|oculista)${E})`, "dgiu"), t)
        .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: /^all['’]$/i.test(m[1]) ? "dall'" : `d${m[1].toLowerCase()}`, message: "A ver a una persona se va con «da»: vado dal dentista, dalla dottoressa." })),
      ...all(new RegExp(`${B}(?:vieni|vengo|viene|veniamo|venite|vengono)\\s+(a)\\s+(?:me|te|lui|lei|noi|voi|loro)(?=\\s*(?:[.!?,]|$))`, "dgiu"), t)
        .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: "da", message: "Hacia una persona se va y se viene con «da»: vieni da me." })),
      // Los países en plural llevan artículo: negli Stati Uniti, nei Paesi Bassi.
      ...all(new RegExp(`${B}([Ii]n)\\s+(?=(Stati Uniti|Paesi Bassi)${E})`, "dgu"), t)
        .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap(m[2] === "Paesi Bassi" ? "nei" : "negli", m[1]), message: "Un país en plural lleva artículo: negli Stati Uniti, nei Paesi Bassi." })),
      ...all(new RegExp(`${B}(?:${GOING})\\s+(agli|ai)\\s+(?=(Stati Uniti|Paesi Bassi)${E})`, "dgiu"), t)
        .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: /^paesi/i.test(m[2]) ? "nei" : "negli", message: "A un país se va con «in»; en plural se une al artículo: negli Stati Uniti, nei Paesi Bassi." })),
    ],
  },
  {
    code: "ERR_CE_AGREEMENT",
    run: (t) => [
      ...all(new RegExp(`(?<![Cc]hi\\s)${B}([Cc]['’]è)\\s+(?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|molti|molte|pochi|poche|tanti|tante|dei|delle|degli|alcuni|alcune|parole|persone|cose|ragazze|macchine|scuse|regole|differenze|notizie|scelte|nuvole|stelle|(?!(?:crisi|tesi|ipotesi|analisi|oasi|sintesi|metropoli|brindisi|enfasi|alibi|taxi|kiwi|safari|bikini|ieri|oggi|domani|qualsiasi|quasi|anzi|fuori|dentro|avanti|davanti|altrimenti|ogni|chi|qui|poi|mai|noi|voi|lei|lui)${E})\\p{Ll}{2,}i)${E}`, "dgu"), t)
        .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap("ci sono", m[1]) })),
      // «C'era molti alberi», «c'erano molta gente» (docs/loop/ronda-11-profesor.md, I6).
      ...all(new RegExp(`${B}([Cc]['’]era)\\s+(?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|molti|molte|pochi|poche|tanti|tante|dei|delle|degli|alcuni|alcune)${E}`, "dgu"), t)
        .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap("c'erano", m[1]) })),
      ...all(new RegExp(`${B}([Cc]['’]erano|[Cc]i sono)\\s+(?:(?:molta|tanta|poca)${E}|(?:molta |tanta )?gente${E}|nessun[oa]?${E}|tempo per${E})`, "dgu"), t)
        .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap(/^ci/i.test(m[1]) ? "c'è" : "c'era", m[1]) })),
      ...all(new RegExp(`${B}([Cc]['’]erano)\\s+(?:un|una|uno)${E}(?![^.!?;]*\\se\\s+(?:un|una|uno|due|tre|dei|degli|delle)${E})(?!\\s+(?:${L}+ina|sacco|paio|centinaio|migliaio|mucchio)\\s+di${E})(?!\\s+po['’])`, "dgu"), t)
        .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap("c'era", m[1]) })),
      ...all(new RegExp(`${B}([Cc]i sono)\\s+(?:un|una|uno)${E}(?![^.!?;]*\\se\\s+(?:un|una|uno|due|tre|dei|degli|delle)${E})(?!\\s+(?:${L}+ina|sacco|paio|centinaio|migliaio|mucchio)\\s+di${E})(?!\\s+po['’])`, "dgu"), t)
        .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap("c'è", m[1]) })),
    ],
  },
  {
    code: "ERR_PERSONAL_A",
    run: (t) => all(new RegExp(`${B}(?:${PEOPLE_VERBS}|(?:[Hh]o|[Hh]ai|[Hh]a|[Aa]bbiamo|[Aa]vete|[Hh]anno)\\s+(?:visto|conosciuto|incontrato|chiamato|aspettato|cercato|salutato|invitato|ringraziato))\\s+(a)\\s+(?:(?=\\p{Lu})(?!${PLACES}${E})|(?=${POSS_KIN}\\s+(${L}+)))`, "dgu"), t)
      .concat(all(new RegExp(`${B}(?:${MORE_PEOPLE_VERBS}|(?:ho|hai|ha|abbiamo|avete|hanno|aver)\\s+${PAST_PEOPLE})\\s+(a)\\s+(?:(?=${PEOPLE}${E})|(?=(?:${POSS_KIN})\\s+(${L}+)))`, "dgu"), t.replace(/(?:^|[.!?]\s+)\p{Lu}/gu, (x) => x.toLowerCase())).filter((m) => !NOT_PERSONAL.test(t.slice(0, m.index))))
      .filter((m, i, ms) => ms.findIndex((x) => span(x, 1)[0] === span(m, 1)[0]) === i)
      .filter((m) => m[2] === undefined || KIN.has(m[2].toLowerCase()))
      .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1] + 1, suggestion: "" })),
  },
  {
    code: "ERR_POSSESSIVE_ARTICLE",
    run: (t) => all(new RegExp(`${B}((?:mi|tu|su|nostr|vostr)[oaie]|miei|tuoi|suoi|mie|tue|sue)\\s+(${L}+)`, "dgiu"), t).filter((m) => {
      const [s] = span(m, 1);
      const w = m[1].toLowerCase();
      if (!/^(mio|mia|miei|mie|tuo|tua|tuoi|tue|suo|sua|suoi|sue|nostro|nostra|nostri|nostre|vostro|vostra|vostri|vostre)$/.test(w)) return false;
      if (KIN.has(m[2].toLowerCase()) || KIN_ONE.has(m[2].toLowerCase()) || !isItalian(m[2])) return false;   // «mio nono» es «mio nonno» mal escrito, no un posesivo sin artículo
      if (afterCopula(t.slice(0, s)) && !/(?<!\p{L})qual(?:i|e)?\s+(?:è|sono)\s+$/iu.test(t.slice(0, s))) return false;   // «qual è vostro libro?» sí
      const p = prevWord(t, s);
      if (p !== undefined && DET.has(p) && !/(^|[.!?…]\s*)$/.test(t.slice(0, s))) return false;
      if (p !== undefined && /^(?:el|los|las)$/.test(p)) return false;   // «el mio gatto»: el artículo ya está, en español. Los dos avisos juntos daban «il il mio» (docs/loop/ronda-23-principiante.md, menor 8)
      if (p === "a" && /^(?:umile|modesto)?(?:parere|avviso|giudizio|modo|nome|favore|carico|agio|tempo|disposizione|umile|modesto|volta)$/.test(m[2].toLowerCase())) return false;
      if ((p === "in" && /^(?:compagnia|presenza|assenza|difesa)$/i.test(m[2])) || (p === "con" && /^(?:rammarico|sorpresa|gran|grande|piacere)$/i.test(m[2])) || /^(?:dio|car[oaie]|signor[ei])$/i.test(m[2]) || (p !== undefined && /^(?:solo|sola|soli|sole|stess[oaie])$/.test(p))) return false;   // «in sua compagnia», «con mia sorpresa», «mio Dio», «gli stessi tuoi problemi»   // «a mio parere», «a suo tempo»: frases hechas sin artículo
      if (p !== undefined && POSTNOUN.has(p)) return false;   // «a casa mia questo pomeriggio», «colpa mia»: posesivo pospuesto
      return !AFTER_POSTPOSED.has(m[2].toLowerCase());
    }).map((m) => {
      const [s, e] = span(m, 1);
      const art = possArticle(m[1].toLowerCase());
      // «a mia casa» → «alla mia casa»: si antes hay una preposición simple, se funde con el artículo.
      const pm = /(?<![\p{L}'’])(a|in|su|da|di)\s+$/iu.exec(t.slice(0, s));
      if (pm) return { start: pm.index, end: e, suggestion: `${cap(CONTRACT[pm[1].toLowerCase()][art], pm[1])} ${m[1]}` };
      return { start: s, end: e, suggestion: cap(`${art} ${m[1].toLowerCase()}`, m[1]) };
    }),
  },
  {
    code: "ERR_PREP_ARTICLE_CONTRACTION",
    run: (t) => all(new RegExp(`${B}(a|in|su|da|di)\\s+(?:(${ART.join("|")})(?=(\\s+)(${L}+|\\d))|(l['’])(?=${L}))`, "dgiu"), t)
      .map((m) => {
        const [s] = span(m, 1), p = m[1].toLowerCase(), g = m[2] ? 2 : 5, next = (m[4] ?? "").toLowerCase(), end = span(m, g)[1];
        // El artículo que se funde es el que pide la palabra: «in il zaino» → nello zaino; «a la una» → all'una (docs/loop/ronda-14.md, G).
        const art = !next || /\d/.test(next) ? norm(m[g].toLowerCase()) : fitArticle(m[2].toLowerCase(), next), to = CONTRACT[p]?.[art];
        return { start: s, end: art === "l'" && m[3] ? end + m[3].length : end, suggestion: to ? cap(to, m[1]) : "" };
      }).filter((h) => h.suggestion !== ""),
  },
  {
    code: "ERR_COMPARATIVE_DI",
    run: (t) => [...all(new RegExp(`${B}(?:[Pp]iù|[Mm]eno)\\s+${L}+\\s+(che)\\s+(?:me|te|lui|lei|noi|voi|loro|\\p{Lu}${L}*)${E}`, "dgu"), t)
      .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: "di" })),
      // «Più forte che il lupo»: dos cosas con un adjetivo. Solo si la frase acaba ahí: «è più facile che il treno arrivi tardi» está bien.
      ...all(new RegExp(`${B}(?:[Pp]iù|[Mm]eno)\\s+(?!(?:probabile|improbabile|facile|difficile|possibile|importante|necessario|giusto|normale|strano)${E})\\p{Ll}+[oaei]\\s+(che\\s+(?:il|lo|la|i|gli|le)(?=\\s)|che\\s+l['’])(?=\\s*\\p{L}+\\s*(?:[.!?,]|$))`, "dgu"), t)
        .map((m) => {
          const art = m[1].replace(/^che\s+/, "").replace("’", "'"), joined = ({ il: "del", lo: "dello", la: "della", "l'": "dell'", i: "dei", gli: "degli", le: "delle" } as Record<string, string>)[art];
          return { start: span(m, 1)[0], end: span(m, 1)[1], suggestion: joined, message: `Al comparar a uno con otro va «di», no «che»: di + ${art} = ${joined}.` };
        }),
      // Igualdad: «alta che me» → «alta come me». Lista corta de adjetivos: «che» tras otras palabras suele ser correcto.
      ...all(new RegExp(`(?<!(?:[Pp]iù|[Mm]eno)\\s)${B}(?:alt|brav|simpatic|veloc|comod)[aeio]\\s+(che)\\s+(?:me|te|quell[oa]|(?:lui|lei|noi|voi|loro|\\p{Lu}${L}*)(?=\\s*[.!?,]|$))${E}`, "dgu"), t)
        .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: "come", message: "Para decir que son iguales va «come» o «quanto», no «che»: «alta come me», «comodo quanto quello»." })),
      // «Alta come io»: el calco de «alta como yo». Con un verbo detrás («come io ho detto») está bien.
      ...all(new RegExp(`${B}${L}+[aeio]\\s+come\\s+(io|tu)(?=\\s*(?:[.!?,]|$))`, "dgu"), t)
        .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: m[1] === "io" ? "me" : "te", message: `Detrás de «come», al comparar, va «${m[1] === "io" ? "me" : "te"}», no «${m[1]}».` }))],
  },
  {
    code: "ERR_TENERE_AVERE",
    run: (t) => all(new RegExp(`${B}([Tt]engo|[Tt]ieni|[Tt]iene|[Tt]eniamo|[Tt]enete|[Tt]engono)\\s+(?:(?:molt[oa]|tant[oa]|poc[oa]|un\\s+po['’]\\s+di)\\s+)?(?:fame|sete|sonno|paura|ragione|fretta|(?:\\d+|${NUM_WORDS})\\s+anni|(?:vent|trent|quarant|cinquant|sessant|settant|ottant|novant)['’]anni|(freddo|caldo))${E}`, "dgu"), t)
      // «tieni caldo il bambino», «il cappotto tiene caldo», «lo tengo caldo»: tenere + caldo/freddo = mantener. Solo se marca con sujeto persona (1.ª/2.ª persona, o lui/lei/loro delante), sin pronombre átono ni objeto detrás: «tengo freddo», «Lei non tiene caldo?».
      .filter((m) => !m[2] || (personalSubject(m[1], t.slice(0, span(m, 1)[0])) && !/^\s+\p{L}/u.test(t.slice(span(m, 2)[1]))))
      .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap(TENERE[m[1].toLowerCase() as keyof typeof TENERE], m[1]) }))
      .concat(all(new RegExp(`${B}anni\\s+([Tt]engo|[Tt]ieni|[Tt]iene|[Tt]eniamo|[Tt]enete|[Tt]engono)${E}`, "dgu"), t)   // «quanti anni tieni?»
        .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap(TENERE[m[1].toLowerCase() as keyof typeof TENERE], m[1]) }))),
  },
  {
    code: "ERR_POSSESSIVE_ARTICLE",   // *il mio fratello → mio fratello. Solo si detrás viene verbo, nexo o fin de frase: con adjetivo sí lleva artículo (la sua madre adottiva).
    run: (t) => all(new RegExp(`${B}((il|la)\\s+(mio|mia|tuo|tua|suo|sua|nostro|nostra|vostro|vostra))\\s+(${L}+)(?:\\s+(${L}+))?`, "dgiu"), t)
      .filter((m) => KIN.has(m[4].toLowerCase()) && !["mamma", "papà", "famiglia"].includes(m[4].toLowerCase()) && (m[5] === undefined || AFTER_POSTPOSED.has(m[5].toLowerCase()) || /^(si|vive|lavora|abita|studia|parla|ha|è)$/i.test(m[5])))
      .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap(m[3].toLowerCase(), m[2]) })),
  },
  {
    code: "ERR_ARTICLE_ALLOMORPH",   // *nella università → nell'università: el artículo se apostrofa ante vocal (no «alla una», la hora)
    run: (t) => all(new RegExp(`${B}((?:n|d|a|s|da)?(?:el)?l[oa]|lo|la)\\s+(?=[aeiouàèéìòùAEIOU])(?!un[ao]?${E})(${L}+)`, "dgu"), t)
      // Solo preposición + artículo: «lo/la» sueltos pueden ser pronombres («la amo»).
      .filter((m) => /^(nello|nella|dello|della|allo|alla|dallo|dalla|sullo|sulla)$/i.test(m[1]))
      .map((m) => ({ start: span(m, 1)[0], end: span(m, 2)[0], suggestion: m[1].slice(0, -1) + "'", message: ELIDED })),
  },
];


// Futuro y condicional: la raíz regular que el español sugiere (*anderò) frente a la irregular (andrò). Lista cerrada; «volerò» (de volare) y «viverò» son válidos y no están.
const FUT_STEMS: [string, string][] = [["ander", "andr"], ["venir", "verr"], ["poter", "potr"], ["saper", "sapr"], ["veder", "vedr"], ["dover", "dovr"], ["aver", "avr"], ["esser", "sar"]];
const FUT_ENDINGS = ["ò", "ai", "à", "emo", "ete", "anno", "ei", "esti", "ebbe", "emmo", "este", "ebbero"];
const FUT_FIX = new Map<string, string>(FUT_STEMS.flatMap(([bad, good]) => FUT_ENDINGS.map((e) => [bad + e, good + e] as [string, string])));
// «qualche» + plural: solo las terminadas en -i; estos singulares en -i son válidos.
const SING_I = new Set(["crisi", "analisi", "tesi", "ipotesi", "brindisi", "bici", "sintesi", "diagnosi", "parentesi", "oasi", "pausa", "metropoli", "alibi", "safari", "taxi", "menù"]);
const A2_RULES: Rule[] = [
  {
    code: "ERR_REFLEXIVE_AUX",   // *mi ho alzato → mi sono alzato (mi ho, ti hai y vi avete no existen; «ci abbiamo pensato» sí, y «mi ha detto» también: no se tocan)
    run: (t) => all(new RegExp(`${B}(?:mi\\s+(ho)|ti\\s+(hai)|vi\\s+(avete))\\s+${L}+(?:at|ut|it)[oaie]${E}`, "dgiu"), t).map((m) => {
      const g = m[1] ? 1 : m[2] ? 2 : 3;
      return { start: span(m, g)[0], end: span(m, g)[1], suggestion: cap(({ ho: "sono", hai: "sei", avete: "siete" } as Record<string, string>)[m[g].toLowerCase()], m[g]) };
    }),
  },
  {
    code: "ERR_PP_AUSILIARE",   // *ho stato, *ha piaciuto. «ha costato/bastato» se aceptan con avere: no se marcan.
    run: (t) => [
      // *abbiamo stato → siamo stati: con essere el participio concuerda con el sujeto (plural si el auxiliar lo es).
      ...all(new RegExp(`${B}((ho|hai|ha|abbiamo|avete|hanno)\\s+(stat[oaie]))${E}`, "dgiu"), t).map((m) => {
        const aux = m[2].toLowerCase() as keyof typeof AUX;
        const plural = ["abbiamo", "avete", "hanno"].includes(aux);
        const pp = plural && /o$/i.test(m[3]) ? m[3].slice(0, -1) + "i" : m[3];
        return { start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap(`${AUX[aux]} ${pp}`, m[2]) };
      }),
      // *ho piaciuto → mi è piaciuto: lo que gusta es el sujeto y la persona va como pronombre (mi, ti, ci, vi).
      ...all(new RegExp(`${B}(?:(mi|ti|gli|le|ci|vi)\\s+)?(ho|hai|ha|abbiamo|avete|hanno)\\s+(piaciut([oaie]))${E}`, "dgiu"), t).map((m) => {
        const be = /[ie]$/i.test(m[4]) ? "sono" : "è";
        const clitic = m[1] ? "" : ({ ho: "mi ", hai: "ti ", abbiamo: "ci ", avete: "vi " } as Record<string, string>)[m[2].toLowerCase()] ?? "";
        const [s, e] = span(m, 2);
        return { start: s, end: e, suggestion: cap(clitic + be, m[2]) };
      }),
    ],
  },
  {
    code: "ERR_RELATIVO_CHE",    // *lo che → quello che
    run: (t) => all(new RegExp(`${B}([Ll]o)\\s+che${E}`, "dgu"), t).map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1] + 4, suggestion: cap("quello che", m[1]) })),
  },
  {
    code: "ERR_OPINIONE",        // *di accordo → d'accordo; *secondo io → secondo me
    run: (t) => [
      ...all(new RegExp(`${B}(?:sono|siamo|sei|è|siete|era|ero)\\s+(di\\s+accordo)${E}`, "dgiu"), t).map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: "d'accordo" })),
      ...all(new RegExp(`${B}((sto|stai|sta|stiamo|state|stanno)\\s+(?:di\\s+accordo|d['’]accordo))${E}`, "dgiu"), t).map((m) => ({
        start: span(m, 1)[0], end: span(m, 1)[1],
        suggestion: cap(`${({ sto: "sono", stai: "sei", sta: "è", stiamo: "siamo", state: "siete", stanno: "sono" } as Record<string, string>)[m[2].toLowerCase()]} d'accordo`, m[2]),
      })),
      ...all(new RegExp(`${B}[Ss]econdo\\s+(io|tu)${E}`, "dgu"), t).map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: m[1] === "io" ? "me" : "te" })),
    ],
  },
  {
    code: "ERR_INDEFINITI",      // *qualche libri → alcuni libri (solo plurales en -i; los nombres en -e son ambiguos y no se marcan)
    run: (t) => all(new RegExp(`${B}([Qq]ualche)\\s+(${L}+i)${E}`, "dgu"), t)
      .filter((m) => !SING_I.has(m[2].toLowerCase()))
      .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap("alcuni", m[1]) })),
  },
  {
    code: "ERR_FUTURO_RADICE",   // *anderò → andrò, *venirò → verrò, *poterei → potrei…
    run: (t) => all(new RegExp(`${B}(${L}+)${E}`, "dgu"), t).filter((m) => FUT_FIX.has(m[1].toLowerCase()))
      .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap(FUT_FIX.get(m[1].toLowerCase())!, m[1]) })),
  },
  {
    code: "ERR_SUBORDINATE",     // *para mangiare → per mangiare («para» no es italiano)
    run: (t) => all(new RegExp(`${B}([Pp]ara)\\s+${L}+(?:are|ere|ire|arsi|ersi|irsi)${E}`, "dgu"), t).map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap("per", m[1]), message: "«Para» es español. Delante de un verbo se dice «per»: «per mangiare», «per studiare»." })),
  },
  {
    code: "ERR_PREP_PENSARE",    // *penso in te → penso a te
    run: (t) => all(new RegExp(`${B}(?:penso|pensi|pensa|pensiamo|pensate|pensano|pensavo|pensavi|pensava|pensato|pensare|penserò)(?:\\s+(?:sempre|spesso|molto|ancora|anche|mai|tanto))?\\s+(in)\\s+(?!quest|quel|modo|grande|positivo|negativo|italiano|spagnolo|inglese)`, "dgiu"), t)
      .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap("a", m[1]) })),
  },
  {
    code: "ERR_PREP_FIXED_GOV",  // *dipende di te → dipende da te; *vengo di Madrid → vengo da Madrid; *interessato in → a
    run: (t) => [
      ...all(new RegExp(`${B}(?:dipend\\p{L}*|vengo|vieni|viene|veniamo|venite|vengono)\\s+(di)\\s+(?=\\p{Lu}|(?:me|te|lui|lei|noi|voi|loro)${E})`, "dgiu"), t)
        .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap("da", m[1]) })),
      ...all(new RegExp(`${B}interessat[oaie]\\s+(in)${E}`, "dgiu"), t)
        .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap("a", m[1]) })),
    ],
  },
  {
    code: "ERR_ARTICLE_ALLOMORPH", // *il studente → lo studente; *il amore → l'amore; *i amici → gli amici; *un studente → uno studente
    run: (t) => all(new RegExp(`${B}(il|i|un)\\s+(${L}+)`, "dgiu"), t).flatMap((m) => {
      const a = m[1].toLowerCase(), w = m[2].toLowerCase(), { g, n } = genderOf(w);
      const impura = /^(s[^aeiouàèéìòù]|z|gn|ps|x)/.test(w);
      const vowel = /^[aeiouàèéìòù]/.test(w);
      if (/^(?:\p{Lu}{2,}|sms|mms|mp3)$/u.test(m[2])) return [];   // «un SMS», «un MP3»: las siglas se leen letra a letra («esse…»)
      const [s] = span(m, 1);
      const e = span(m, 2)[0];
      // «Il stiamo studiando»: delante de un verbo no hay artículo. Se explicaba con «lo studente», y esa regla lleva a «il mangiamo» (docs/loop/ronda-18-profesor.md, G2).
      if (a === "il" && onlyVerb(w)) {
        const el = /^h|^(?:abbiamo|avete)$/.test(w); return [{ start: s, end: e, suggestion: cap(el ? "l'" : "lo ", m[1]), message: `Delante de un verbo no va artículo: aquí «lo» es el pronombre («lo hago», «lo veo»), y en italiano es «${el ? "l'" : "lo"}», nunca «il».` }];
      }
      // Primero el género y el número de la cosa: «un sciarpa» es una sciarpa, no «uno» (docs/loop/ronda-14.md, G).
      if ((impura || vowel) && (g === "f" || (a === "il" && n === "p"))) {
        const one = a === "un" && n === "p" ? inflect(w, "Fs") : undefined, right = a === "un" ? (vowel ? "un'" : "una ") : `${fitArticle(a, w)} `.replace("' ", "'");
        return a === "un" && n === "p" ? (one ? [{ start: s, end: span(m, 2)[1], suggestion: cap(right + one, m[1]), message: `«${m[2]}» son varias; una sola es «${one}».` }] : []) : [{ start: s, end: e, suggestion: cap(right, m[1]), message: g === "f" ? `«${m[2]}» es ${n === "p" ? "femenino plural" : "femenino"}${vowel && n !== "p" ? ", y delante de vocal el artículo se apostrofa" : ""}.` : `«${m[2]}» es plural: delante de vocal, s + consonante, z, gn o ps va «gli».` }];
      }
      const to = a === "il" ? (impura ? "lo " : vowel ? "l'" : null) : a === "i" ? (impura || vowel ? "gli " : null) : (impura ? "uno " : null);
      return to ? [{ start: s, end: e, suggestion: cap(to, m[1]), ...(to === "l'" ? { message: ELIDED } : to === "gli " ? { message: "En masculino plural va «gli» delante de vocal, s + consonante, z, gn o ps: gli amici, gli studenti." } : {}) }] : [];
    }),
  },
  {
    code: "ERR_ACCENT_TRANSFER", // *piu → più, *perchè → perché, *pò → po', *pérdere → perdere, *parlaró → parlerò (solo el acento)
    run: (t) => all(new RegExp(`${B}(${L}+)${E}`, "dgu"), t).flatMap((m) => {
      const w = m[1], lw = w.toLowerCase();
      const fixed = ACCENT_FIX.get(lw);
      if (fixed) return [{ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap(fixed, w), message: w === "pò" ? "Es «poco» recortado: lleva apóstrofo, no acento." : /[èé]$/.test(w) ? "El acento va hacia el otro lado." : "Lleva acento en la última vocal." }];
      // Tilde española dentro de la palabra: el italiano no escribe acento en una vocal que no sea la final.
      // Los nombres propios (con mayúscula y fuera de inicio de frase o no) se dejan: Valparaíso, Bogotá.
      if (/^\p{Lu}/u.test(w) || lw === "él" || LEAKS.has(lw) || ES_ORDER.test(lw)) return [];   // «él» es español («lui»), no «el» con tilde
      let out = w.replace(/[áéíóú](?=\p{L})/gu, (c) => ({ á: "a", é: "e", í: "i", ó: "o", ú: "u" } as Record<string, string>)[c]);
      // Acento final: grave en a, o (y en i, u, que es la grafía más común); agudo solo en e cerrada (perché), que no se toca.
      out = out.replace(/[áó]$/u, (c) => (c === "á" ? "à" : "ò"));
      // Sin la tilde tiene que ser italiano: «està» no existe, y se proponía por «está» (docs/loop/ronda-13-disenador.md, G1).
      return out !== w && isItalian(out.toLowerCase()) ? [{ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: out }] : [];
    }),
  },
];

// Dos errores que el detector no veía (diagnóstico 2026-12-17: «la latte», «sto stanco»). Listas cerradas: no se arriesga.
// «un studente» ya lo marca ERR_ARTICLE_ALLOMORPH, así que no se repite aquí.
const MASC_NOUNS = "latte|miele|sangue|fiore|mare|ponte|colore|dolore|sapore|odore|valore|naso";   // femeninos en español, masculinos en italiano
const STATES = "stanc[oa]|stanch[ie]|content[oaie]|felic[ei]|trist[ei]|malat[oaie]|sposat[oaie]|arrabbiat[oaie]|occupat[oaie]|d['’]accordo";
const STARE = { sto: "sono", stai: "sei", sta: "è", stiamo: "siamo", state: "siete", stanno: "sono" } as const;
// Palabras españolas que se cuelan tal cual o italianizadas (no existen en italiano). Lista cerrada: fuera las que en italiano son otra cosa
// («calle» es una calle de Venecia, «Silla» un nombre, «mesa» un término de geografía, «pero» se confunde con «però»).
/** Formas de verbo del español que sin tilde son otra palabra italiana: «lávate», «cómete», «continúan». */
const ES_ORDER = /^(?:lávate|cómete|pórtate|guárdate|págal[ao]|póngale|continúan|menús)$/;
const LEAKS = new Map<string, string>([
  ["cansato", "stanco"], ["cansata", "stanca"], ["cansati", "stanchi"], ["cansate", "stanche"], ["cansado", "stanco"], ["cansada", "stanca"],
  // Con la tilde quitada existen en italiano, pero son otra cosa: «día» se corregía a «dia» y «país» a «pais» (docs/loop/ronda-19-disenador.md, G1).
  ["día", "giorno"], ["días", "giorni"], ["país", "paese"], ["países", "paesi"], ["río", "fiume"], ["ríos", "fiumi"], ["plátano", "banana"], ["plátanos", "banane"],
  ["periódico", "giornale"], ["periódicos", "giornali"], ["género", "genere"], ["géneros", "generi"], ["zoológico", "zoo"], ["perdón", "scusa"], ["capitán", "capitano"],
  ["mórbido", "morboso"], ["trámite", "pratica"], ["trámites", "pratiche"], ["sería", "sarebbe"], ["básico", "di base"], ["básica", "di base"],
  ["pregunta", "domanda"], ["preguntas", "domande"], ["hermano", "fratello"], ["hermana", "sorella"], ["trabajo", "lavoro"], ["ventana", "finestra"],
  ["cuchillo", "coltello"], ["queso", "formaggio"], ["llave", "chiave"], ["manzana", "mela"], ["lluvia", "pioggia"], ["hijo", "figlio"], ["hija", "figlia"],
]);
// Tras «uno», palabras con vocal inicial que no son un sustantivo («uno alla volta», «uno o l'altro», «uno anche»).
const UNO_OK = new Set(["alla", "alle", "allo", "agli", "anche", "ancora", "oppure", "ogni", "entro", "invece", "almeno", "intanto", "ieri", "oggi", "adesso"]);
const GREETING: [RegExp, string, string][] = [
  [/^buen(?:o|os)?\s+d[ií]as?$/i, "buongiorno", "«Buenos días» y «buen día» se dicen «buongiorno», en una sola palabra."], [/^buon(?:o|i)?\s+d[ií]a$/i, "buongiorno", "«Día» es «giorno», y el saludo va en una sola palabra: «buongiorno»."],
  [/^buenas\s+tardes$/i, "buonasera", "«Buenas tardes» es «buon pomeriggio» o, desde media tarde, «buonasera»."], [/^buenas\s+noches$/i, "buonasera", "«Buenas noches» al llegar es «buonasera»; al irse a dormir, «buonanotte»."],
];
const EXTRA_RULES: Rule[] = [
  {
    code: "ERR_LEXICAL_LEAK",         // «Buen día» entero, no palabra por palabra (docs/loop/ronda-19-disenador.md, G1)
    run: (t) => all(new RegExp(`${B}(bu[eo]n[oai]?s?\\s+(?:d[ií]as?|tardes|noches))${E}`, "dgiu"), t).flatMap((m) => { const g = GREETING.find(([re]) => re.test(m[1])); return g ? [{ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap(g[1], m[1]), message: g[2] }] : []; }),
  },
  {
    code: "ERR_LEXICAL_LEAK",         // «ci vediamo pronto» → presto. «Sono pronto», «Pronto?» y «pronto soccorso» son italiano correcto.
    run: (t) => all(new RegExp(`${B}(?:(?:vediamo|vedremo|sentiamo|sentiremo|vediate|torno|torni|torna|tornerò|vengo|verrò|scrivo|scrivi|scrivimi|rispondi|finisco|guarisci)|a)\\s+(pronto)${E}(?!\\s+(?:soccorso|per|a)${E})`, "dgiu"), t)
      .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap("presto", m[1]), message: "Falso amigo: «pronto» en italiano es «listo». El «pronto» del español se dice «presto»." })),
  },
  {
    code: "ERR_INDEFINITE_ARTICLE",   // «uno amico» → un amico: «uno» solo ante s + consonante, z, gn, ps (el resto ya lo ve ERR_ARTICLE_ALLOMORPH)
    run: (t) => all(new RegExp(`${B}([Uu]no)\\s+([aeiouàèéìòù]${L}{3,})`, "dgu"), t).filter((m) => !UNO_OK.has(m[2].toLowerCase()))
      .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap("un", m[1]) })),
  },
  {
    code: "ERR_LEXICAL_LEAK",         // «sono cansato» → stanco
    run: (t) => all(new RegExp(`${B}(${L}+)${E}`, "dgu"), t).filter((m) => LEAKS.has(m[1].toLowerCase()))
      .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap(LEAKS.get(m[1].toLowerCase())!, m[1]), message: /^cansat/i.test(m[1]) ? `«${m[1]}» no existe en italiano: sale de «cansad${m[1].slice(-1) === "a" || m[1].slice(-1) === "e" ? "a" : "o"}».` : `«${m[1]}» es español.` })),
  },
  {
    code: "ERR_GENERE_ES",            // «la latte», «una fiore» → il latte, un fiore
    run: (t) => all(new RegExp(`${B}([Ll]a|[Uu]na)\\s+(?=(?:${MASC_NOUNS})${E})`, "dgu"), t).map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap(m[1].toLowerCase() === "la" ? "il" : "un", m[1]) })),
  },
  {
    code: "ERR_ESSERE_STARE",         // «sto stanco», «stiamo d'accordo» → sono stanco, siamo d'accordo
    run: (t) => all(new RegExp(`${B}(sto|stai|sta|stiamo|state|stanno)\\s+(?:(?:molto|tanto|troppo|un po['’])\\s+)?(?:${STATES})${E}`, "dgiu"), t)
      .filter((m) => m[1].toLowerCase() !== "state" || !/(?:siete|sono|siamo|ess(?:er|ere|endo)|sar\p{L}+|er(?:a|ano|avate|avamo)|foss\p{L}+)\s+(?:mai\s+|già\s+|sempre\s+)?$/iu.test(t.slice(0, span(m, 1)[0])))   // «siete state occupate»: ahí es el participio
      .map((m) => ({ start: span(m, 1)[0], end: span(m, 1)[1], suggestion: cap(STARE[m[1].toLowerCase() as keyof typeof STARE], m[1]) })),
  },
];

// Palabras frecuentes que llevan acento final obligatorio (o lo llevan mal puesto). Lista cerrada: sin ambigüedad con otra palabra.
const ACCENT_FIX = new Map<string, string>([
  ["piu", "più"], ["gia", "già"], ["cosi", "così"], ["puo", "può"], ["citta", "città"], ["perche", "perché"], ["perchè", "perché"],
  ["poichè", "poiché"], ["benchè", "benché"], ["finchè", "finché"], ["affinchè", "affinché"], ["nè", "né"], ["pò", "po'"],
  ["universita", "università"], ["lunedi", "lunedì"], ["martedi", "martedì"], ["mercoledi", "mercoledì"], ["giovedi", "giovedì"],
  ["venerdi", "venerdì"], ["caffe", "caffè"], ["percio", "perciò"],
]);

export function detectErrors(text: string): WritingError[] {
  const out: WritingError[] = [];
  for (const rule of [...RULES, ...A2_RULES, ...EXTRA_RULES]) {
    for (const h of rule.run(text)) {
      out.push({ code: rule.code, start: h.start, end: h.end, found: text.slice(h.start, h.end), suggestion: h.suggestion, message: h.message ?? explanations[rule.code] });
    }
  }
  // Dos reglas pueden ver el mismo tramo («un zaino», «sto d'accordo»): queda la primera, para no aplicar la corrección dos veces.
  const kept: WritingError[] = [];
  for (const e of out) if (!kept.some((k) => e.start < k.end && k.start < e.end)) kept.push(e);
  return kept.sort((a, b) => a.start - b.start);
}
