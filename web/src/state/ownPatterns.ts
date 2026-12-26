import { KIN } from "../writing/detect";
import { EITHER_PERSON } from "./equivalents";
import { adjOf, conjugate, inflect, isInfinitive, isItalian, nounOf, verbForms } from "./lexicon";
import { NOT_SURE, type Rule } from "./ownRules";
import { CITY_NAMES, PEOPLE } from "./places";
import { spanishInfinitive } from "./spanish";
import { formsOf, type AnyTense, type VerbsDoc } from "./verbs";
import { verbIndex } from "./verbForms";

/**
 * Los errores que enseña cada lección, con cualquier palabra y no solo con las del «No digas»: «c'è che comprare», «si piove», «ci vuole venti minuti»,
 * «Anna anche balla». Salen de probar las 143 lecciones con los errores típicos (docs/loop/ronda-14.md). Van antes que las reglas generales, porque
 * explican la causa. Ninguna frase ni lectura de la app debe salir marcada (ronda14.test.ts).
 */
const B = "(?<![\\p{L}'’])", E = "(?![\\p{L}])";
const PRON = "(?:mi|ti|si|ci|vi|lo|la|li|le|gli|ne)", NUM = "(?:\\d+|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici|quindici|venti\\p{L}*|trenta\\p{L}*|quaranta\\p{L}*|cinquanta\\p{L}*|sessanta|tant[ie]|molt[ie]|poch[ie]|alcun[ie])";
const POSS = "(?:mi[oa]|tu[oa]|su[oa]|nostr[oa]|vostr[oa])", KINS = `(?:${[...KIN].join("|")})`, NAME = "\\p{Lu}\\p{Ll}+", TIME = "(?:minut[oi]|or[ae]|giorn[oi]|settiman[ae]|mes[ei]|ann[oi])";
const FINITE_1_2 = "(?:ho|hai|abbiamo|avete|sei|siamo|siete|voglio|vuoi|vogliamo|volete|posso|puoi|possiamo|potete|devo|devi|dobbiamo|dovete|vengo|vieni|venite|veniamo|vado|vai|andiamo|andate)";
const cap = (like: string, s: string) => (/^\p{Lu}/u.test(like) ? s[0].toUpperCase() + s.slice(1) : s);
const lower = (s: string) => s.toLowerCase();
const TONIC: Record<string, string> = { io: "me", tu: "te", mi: "me", ti: "te" };
const WITH_ESSERE = "(?:andat|venut|arrivat|partit|tornat|ritornat|entrat|uscit|rimast|diventat|nat|mort|cadut|riuscit)";
/** Verbos de moverse o hacer que en español llevan «haber» y en italiano, «avere». */
const WITH_AVERE = "(?:camminat|dormit|viaggiat|lavorat|parlat|giocat|ballat|nuotat|cenat|pranzat|studiat|riposat|telefonat)", TAKES_THING = "(?:mangiat|bevut|comprat|spes|lett|vist|fatt|scritt|pres|cucinat|ascoltat|guardat|pagat|vendut|perdut|pers|trovat)";
const TO_AVERE: Record<string, string> = { sono: "ho", sei: "hai", siamo: "abbiamo", siete: "avete" }, TO_ESSERE: Record<string, string> = { ho: "sono", hai: "sei", ha: "è", abbiamo: "siamo", avete: "siete", hanno: "sono" };
/** De qué verbo a qué verbo, con la misma persona: «lascio di fumare» → smetto, «do una passeggiata» → faccio. */
const LEI: Record<string, string> = { vai: "vada", va: "vada", gira: "giri", prendi: "prenda", prende: "prenda", scusa: "scusi", vieni: "venga", guarda: "guardi", senti: "senta", aspetta: "aspetti", apri: "apra", chiudi: "chiuda", entra: "entri", continua: "continui", attraversa: "attraversi", segui: "segua", scendi: "scenda", sali: "salga", dimmi: "mi dica", dammi: "mi dia" };
const PLACE = "(?:camera|stanza|casa|cucina|salotto|soggiorno|bagno|scuola|classe|aula|ufficio|citt[àa]|quartiere|paese|borsa|zaino|tavolo|frigo|frigorifero|giardino|piazza|strada|centro|spiaggia|bosco|parco)";
/** Las tiendas en español, sin tilde, y la italiana. */
const SHOP: Record<string, string> = { panaderia: "panificio", carniceria: "macelleria", pasteleria: "pasticceria", heladeria: "gelateria", pescaderia: "pescheria", papeleria: "cartoleria", perfumeria: "profumeria", joyeria: "gioielleria", tabaqueria: "tabaccheria", peluqueria: "un salone da parrucchiere" };
const SHOPS_ES = Object.keys(SHOP).map((k) => k.replace(/ia$/, "[ií]a")).join("|"), plainEs = (w: string) => w.toLowerCase().normalize("NFC").replace(/í/g, "i");
/** Lugares que van con «in» y sin artículo: «in cucina», «in macelleria». */
const BARE_IN = "(?:\\p{L}+(?:eria|teca)|farmacia|banca|palestra|piscina|cucina|camera|chiesa|montagna|campagna|citt[àa]|ufficio|centro|metro|metropolitana|treno|autobus|macchina|bici|bicicletta|aereo|tram|moto|nave)";
const GAMES = "(?:calcio|tennis|pallavolo|basket|pallacanestro|carte|scacchi|golf|rugby|padel|pallone)", INSTRUMENTS = "(?:chitarra|pianoforte|piano|violino|batteria|flauto|tromba|sassofono|fisarmonica)";
const NATIONS = /^(?:italian|spagnol|cilen|argentin|messican|colombian|peruvian|american|ingles|frances|tedesc|russ|cines|giappones|portoghes|brasilian|venezuelan|ecuadorian|bolivian|uruguaian|cuban|grec|svizzer|arab)(?:h?[oaie])$/i;
const DATES = /^(?:Lunedì|Martedì|Mercoledì|Giovedì|Venerdì|Sabato|Gennaio|Febbraio|Marzo|Aprile|Maggio|Giugno|Luglio|Agosto|Settembre|Ottobre|Novembre|Dicembre)$/;

const DA = "«Da» es la preposición («vengo da Roma»); el verbo «dare» lleva acento: «lui dà».";
/** Cosas de todos los días: delante de ellas, «mi», «tu» y «su» sueltos son el posesivo español. Con otras («mi porti», «tu cosa») no se afirma. */
const COMMON = /^(?:cas|cos'|libr|gatt|can|zain|bors|macchin|cellular|camer|stanz|amic|indirizz|numer|compleann|paes|scuol|uffici|nom|cognom|vestit|scarp|camici|giacc|chiav|orologi|biciclett|citt|quartier|colleg|professor|dottor|appartament|computer|valigi|bigliett|passaport|sold|ragazz)[oaieà]?h?[ei]?$|^(?:lavoro|telefono|famiglia)$/;
/** Nombres de mujer frecuentes: «Marta è andato». Otras palabras con mayúscula al comienzo («Ora», «Cosa») no son nombres. */
const WOMEN = /^(?:Anna|Ana|Maria|Marta|Laura|Sofia|Giulia|Rosa|Paola|Carla|Sara|Elena|Francesca|Chiara|Lucia|Silvia|Monica|Claudia|Luisa|Daniela|Martina|Valentina|Roberta|Barbara|Angela|Teresa|Camila|Alessandra|Federica|Elisa|Giovanna|Cristina|Patrizia|Serena|Ilaria|Marina|Mary)$/;

export type PatternCtx = { verbs?: VerbsDoc; codes?: readonly string[] };
/** Los patrones no cambian de una frase a otra: se preparan una vez. */
const READY = new Map<string, RegExp>();
const regex = (re: string, flags: string): RegExp => { const k = flags + re; let r = READY.get(k); if (!r) READY.set(k, (r = new RegExp(re, flags))); return r; };
/** El último texto mirado: el mismo se consulta varias veces al revisar una frase. */
let last: { text: string; verbs?: VerbsDoc; codes: string; out: Rule[] } | undefined;
export function ownPatterns(text: string, { verbs, codes = [] }: PatternCtx = {}): Rule[] {
  const key = codes.join();
  if (!last || last.text !== text || last.verbs !== verbs || last.codes !== key) last = { text, verbs, codes: key, out: findPatterns(text, { verbs, codes }) };
  return [...last.out];
}
function findPatterns(text: string, { verbs, codes = [] }: PatternCtx): Rule[] {
  const out: Rule[] = [];
  const put = (start: number, bad: string, good: string, why: string) => { const g = lower(bad) === good && /[\p{L},]\s*$/u.test(text.slice(0, start)) ? good : cap(bad, good); if (g.trim() !== bad.trim() && !out.some((o) => o.start < start + bad.length && start < o.start + o.bad.length)) out.push({ start, bad, good: g, why }); };
  /** Cada coincidencia: el arreglo del trozo entero, o nada si no es un error. */
  const on = (re: string, good: string | ((m: RegExpMatchArray) => string | undefined), why: string | ((m: RegExpMatchArray) => string), flags = "giu") => {
    for (const m of text.matchAll(regex(re, flags))) { const g = typeof good === "string" ? good : good(m); if (g) put(m.index, m[0], g, typeof why === "string" ? why : why(m)); }
  };
  const taught = (...c: string[]) => codes.some((x) => c.includes(x));
  const hits = (w: string) => [...((verbs && verbIndex(verbs).get(lower(w))) ?? []).map((h) => ({ inf: h.inf, tense: h.tense as string, person: h.person })), ...verbForms(lower(w)).filter((h) => h.tense !== "s").map((h) => ({ inf: h.inf, tense: ({ p: "presente", i: "imperfetto", f: "futuro", c: "condizionale" } as Record<string, string>)[h.tense] ?? "", person: h.person }))];
  const conj = (inf: string, person: number, tense: AnyTense = "presente"): string | undefined => { const v = verbs?.verbs.find((x) => x.inf === inf); return v ? formsOf(v, tense, verbs!.verbs)[person] : conjugate(inf, `${tense[0]}${person}`); };
  /** «Lasciamo» → «smettiamo»: otro verbo, con el tiempo y la persona que ya lleva. */
  const swap = (w: string, from: string, to: string): string | undefined => { if (lower(w) === from) return to; const h = hits(w).find((x) => x.inf === from); return h ? conj(to, h.person, h.tense as AnyTense) : undefined; };
  const noun = (w: string) => (NOT_SURE.test(lower(w)) && !/^(?:cosa|sera)$/i.test(w) ? undefined : nounOf(lower(w))), before = (m: RegExpMatchArray) => text.slice(0, m.index), after = (m: RegExpMatchArray) => text.slice(m.index! + m[0].length);
  const isKin = (w: string) => KIN.has(lower(w)) || /^(?:amic|collega|genitor|compagn|professor|figl|vicin)/i.test(w);

  // --- Ortografía que cambia la palabra: «perché», «c'è», «ho», «so».
  on(`${B}(?:perqu[eéè]|porch[eéè]|por\\s+qu[eéè]|per\\s+qu[eéè]|per\\s+ché)${E}`, "perché", "«Por qué» y «porque» son una sola palabra: «perché», con el acento en la «é».");
  on(`${B}per\\s+che(?=\\s+(?:non\\s+)?(?:${PRON}\\s+)?(\\p{L}+))`, (m) => (hits(m[1]).length && !/^(?:cosa|motivo|ragione|tipo|ora|ore|squadra|anno|giorno)$/i.test(m[1]) ? "perché" : undefined), "«Porque» y «por qué» son una sola palabra: «perché».");
  on(`${B}perquesto${E}`, "per questo", "Son dos palabras.");
  on(`${B}per(?=\\s+(?:(?:mi|ti|gli|ci|vi)\\s+(?:piace|piacciono|serve|fa|sembra)|non\\s+(?:ho|sono|posso|voglio|devo|mi|è)|ho|hai|abbiamo|avete|hanno|sei\\s+(?:qui|qua|tu|un|una|il|la|molto|felice|stanc\\p{L})|siamo|siete|posso|voglio|devo)${E})`, "perché", "Delante de un verbo conjugado, la causa es «perché». «Per» va con un nombre o un infinitivo.");
  on(`(?<=\\p{L}[^.!?]*\\s)perché(?=\\s+(\\p{L}+)[^?]*(?:[.!]|$))`, (m) => (isInfinitive(lower(m[1])) && !noun(m[1]) ? "per" : undefined), "Para decir «para qué» haces algo va «per» + infinitivo; «perché» lleva un verbo conjugado.");
  on(`(?<![\\p{L}'’]|(?<!\\p{L})(?:me|te|se|ve|glie)\\s)(?:ce|cè|c['’]e|ci\\s+è)(?=\\s+(?:un|una|uno|molt[oa]|tant[oa]|poc[oa]|il|nessun\\p{L}*|anche|sempre)${E}|\\s+la\\s+(?!f)\\p{L}+a${E})`, (m) => { const w = /^\s+(?:molt|tant|poc)\p{L}\s+(\p{L}+)/iu.exec(after(m))?.[1]; return w && /^ci/i.test(m[0]) && adjOf(lower(w)) && !noun(w) ? undefined : "c'è"; }, "«Hay» se escribe «c'è»: «ci» + «è», con apóstrofo y acento.");
  on(`(?<=^|[.!?,]\\s*|(?<!\\p{L})(?:io|e|ma|non)\\s)o(?=\\s+(?:(?:molta|tanta|un po['’] di)\\s+)?(?:fame|sete|sonno|fretta|paura|freddo|caldo|mangiato|studiato|visto|fatto|comprato|dormito|lavorato|letto|bevuto|\\p{L}+anni|(?:\\d+|\\p{L}+)\\s+anni)${E})`, "ho", "«Tengo» lleva una «h» que no suena: «ho». Sin ella, «o» es la «o» de elegir.");
  if (!/\so\s+un/iu.test(text.trim().slice(3)) || /^o\s/i.test(text)) on("(?<=^)o(?=\\s+(?:un|una|uno|due|tre)\\s+[^?]*$)", (m) => (/(?<!\p{L})o\s/iu.test(after(m)) ? undefined : "ho"), "«Tengo» lleva una «h» que no suena: «ho».");
  on(`(?<=^|[.!?,]\\s*|(?<!\\p{L})(?:e|ma|non|io)\\s)(?:io\\s+)?s[eé](?=\\s+(\\p{L}{4,})${E})`, (m) => (isInfinitive(lower(m[1])) && !noun(m[1]) && !/^[^.!?]*(?<!\p{L})o(?!\p{L})/iu.test(text.slice(m.index!)) ? (/^io/i.test(m[0]) ? "io so" : "so") : undefined), "«Sé» es «so»; «se» es la condición: «se piove».");
  on(`(?<=^|[.!?]\\s*|(?<!\\p{L})(?:ok|certo|ah|oh|beh|ma),?\\s)si(?=\\s*[,!.]|\\s*$)`, "sì", "Para decir que sí lleva acento: «sì».");
  on("(?<!\\p{L})\\p{L}*(?:ú|í|é)(?!\\p{L})", (m) => ({ "piú": "più", "cosí": "così", "é": "è", "giú": "giù", "caffé": "caffè", "lunedí": "lunedì", "martedí": "martedì", "mercoledí": "mercoledì", "giovedí": "giovedì", "venerdí": "venerdì", "sí": "sì", "virtú": "virtù" } as Record<string, string>)[lower(m[0])], "El acento va hacia el otro lado.");
  on(`(?<=${B}(?:due|tre|un|il|del|bevo|prendo|vorrei\\s+un)\\s+)te(?=\\s*(?:[.,!?…]|$)|\\s+(?:e|con|per|al|caldo|freddo|verde)${E})`, "tè", "El té lleva acento: «tè». «Te» es la persona.");
  on(`(?<=${B}(?:ho|hai|ha|abbiamo|avete|hanno)\\s+(?:(?:molto|tanto|un po['’] di)\\s+)?)sogno(?=\\s*(?:[.,!?…]|$)|\\s+(?:e|ma)${E})`, "sonno", "«Sogno» es el sueño que sueñas; las ganas de dormir son «sonno».");
  on(`${B}(\\p{L}+[aei])b([oaie]|ano)${E}`, (m) => { const g = `${lower(m[1])}v${lower(m[2])}`; return !isItalian(lower(m[0])) && hits(g).some((h) => h.tense === "imperfetto") ? g : undefined; }, "Lo que hacías se escribe con «v»: «giocavo», «andavo».");

  // --- Palabras del español con un pariente italiano que engaña, según lo que las rodea.
  on(`${B}vass?[oi](?=\\s+(?:d['’]\\s?acqua|(?:di|con)\\s+(?:acqua|vino|latte|birra|succo))${E})`, (m) => (/riemp\p{L}*\s[^.!?]*$/iu.test(before(m)) ? undefined : /i$/i.test(m[0]) ? "bicchieri" : "bicchiere"), "«Vaso» en italiano es el florero o la maceta.");
  on(`${B}mejor(?=\\s+amic([oaih]e?))`, (m) => (/^i|^h/i.test(m[1]) ? "migliori" : "migliore"), "«Mejor» es español. Delante de un nombre es «migliore».");
  on(`${B}meglio(?=\\s+(amic[oa])${E})`, "migliore", "Delante de un nombre va «migliore»; «meglio» acompaña al verbo («canto meglio»).");
  on(`(?<=${B}(\\p{L}+)\\s)migliore(?=\\s+di\\s|\\s*[.!?]|\\s*$)`, (m) => (hits(m[1]).some((h) => !/^(?:essere|sembrare|diventare|rimanere|restare|avere|volere|cercare|trovare)$/.test(h.inf)) && !noun(m[1]) && !/^vista$/i.test(m[1]) ? "meglio" : /^(?:cucina|gioca|balla|canta)$/i.test(m[1]) ? "meglio" : undefined), "Para cómo se hace algo va «meglio»; «migliore» describe a una persona o cosa.");
  on(`${B}più\\s+(bene|male)(?=\\s+(?:di|che|ora|adesso|oggi)${E}|\\s*(?:[.,!?…]|$))`, (m) => (/(?<!\p{L})(?:non|fa|fanno|fare|ha|ho|hai|avere|mai|né)(?!\p{L})/iu.test(before(m).split(/[.!?,]/).pop()!) ? undefined : /bene/i.test(m[1]) ? "meglio" : "peggio"), "«Mejor» y «peor» tienen palabra propia: «meglio» y «peggio».");
  on(`(?<=${B}(?:mand|scriv|scritt|ricev|sped|invi|imbuc|mandat|spedit)\\p{L}*\\s+)(un['’]?a?|la|le|quest[ae])\\s+(cart[ae])(?!\\s+(?:di\\s+credito|d['’]|di\\s+imbarco|geografica|igienica|da|del\\s+menu))${E}`, (m) => `${m[1]} letter${lower(m[2]).slice(-1)}`, "La carta que se escribe y se manda es «la lettera»; «carta» es papel.");
  on(`${B}([Uu]na|[Ll]a)\\s+carta(?=\\s+(?:per|a)\\s+(?:${POSS}\\s+${KINS}|${NAME})${E})`, (m) => `${m[1]} lettera`, "La carta que se manda es «la lettera»; «carta» es papel.", "gu");
  on(`${B}(una\\s+)((?:molto\\s+)?(?:buona|bella|cattiva|brutta|alta|bassa)\\s+)nota(?=\\s*(?:[.,!?…]|$)|\\s+(?:in|a|all|nell|di)${E})`, (m) => `un ${lower(m[2]).replace(/buona/, "buon").replace(/bella/, "bel").replace(/a\s$/, "o ")}voto`, "La nota de un examen es «il voto».");
  on(`(?<=${B}(?:è|sono|gatt[oaie]|can[ei]|colore|scarp[ae]|zain[oi]|borsa|macchina|vestit[oi]|capelli|occhi)\\s+)negr([oaie])${E}`, (m) => `ner${m[1]}`, "El color es «nero». «Negro» en italiano es un insulto.");
  on(`${B}blue${E}`, (m) => (m[0] === "blue" ? "blu" : undefined), "El azul es «blu», y no cambia: una penna blu, due penne blu.");
  on(`(?<=${B}(?!(?:due|tre|le|delle|alle|di|con|quattro|cinque|sei|sette|otto|nove|dieci|poche|molte|tante|belle)\\s)(\\p{L}+)\\s+)rose(?=\\s*(?:[.,!?…]|$)|\\s+(?:e|ma|per|con|sono)${E})`, (m) => (noun(m[1])?.n === "p" && noun(m[1])?.g === "f" && !adjOf(lower(m[1])) ? "rosa" : undefined), "El color «rosa» no cambia: una penna rosa, due penne rosa.");
  on(`${B}(?:il\\s+|un\\s+)?caldo\\s+di\\s+(pollo|carne|verdure|pesce)${E}`, (m) => `brodo di ${m[1]}`, "El caldo que se toma es «il brodo»; «caldo» es calor.");
  on(`${B}una\\s+cita${E}`, "un appuntamento", "La cita es «l'appuntamento».");
  on(`${B}(?:nella|in)\\s+(mia|tua|sua)\\s+opinione${E}`, (m) => `secondo ${{ mia: "me", tua: "te", sua: "lui / lei" }[lower(m[1])]}`, "Para dar tu opinión se dice «secondo me» o «per me».");
  on(`${B}daccordo${E}`, "d'accordo", "Se escribe con apóstrofo.");
  on(`(?<=${B}(?:è|sono|sei|siamo|siete|ero|era|eravamo|erano)\\s+(?:(?:molto|tutti|sempre|completamente)\\s+)?)(?:(?:in|di)\\s+)?accordo${E}`, "d'accordo", "Se dice «essere d'accordo», con apóstrofo.");
  // «Penso avere fame», «credo essere stanco»: el diccionario trae «avere» y «essere» también como nombres (docs/loop/ronda-14-principiante.md, I3).
  on(`${B}(pens(?:o|i|a|iamo|ate|ano)|cred(?:o|i|e|iamo|ete|ono)|sper(?:o|i|a|iamo|ate|ano))\\s+((?:non\\s+)?(?:avere|essere))${E}`, (m) => `${m[1]} di ${m[2]}`, (m) => `Falta «di»: «creo que ${/avere/i.test(m[2]) ? "tengo" : "soy» o «creo que estoy"}» es «credo di ${/avere/i.test(m[2]) ? "avere" : "essere"}».`);
  on(`(?<=${B}(?:penso|pensi|pensa|credo|credi|crede|spero|speri|spera|dico|dice)\\s+)che\\s+(s[iìí]|no)(?=\\s*(?:[.,!?…]|$))`, (m) => `di ${/^n/i.test(m[1]) ? "no" : "sì"}`, "«Creo que sí» es «penso di sì»: con «di».");
  on(`(?<=${B}(?:sono|sei|siamo|siete)\\s+(?:già\\s+|quasi\\s+)?)presto(?=\\s*(?:[!.,]|$)|\\s+per\\s+\\p{L}+re${E})`, (m) => (/(?:siamo|siete)\s+(?:già\s+|quasi\s+)?$/iu.test(before(m)) ? "pronti" : "pronto"), "«Listo» es «pronto»; «presto» es «temprano».");
  on(`${B}sal(go|i|e|iamo|ite|gono)(?=\\s+(?:di|da)\\s+casa${E})`, (m) => conj("uscire", ["go", "i", "e", "iamo", "ite", "gono"].indexOf(lower(m[1]))), "Salir de casa es «uscire»; «salire» es subir.");
  on(`${B}fui(?=\\s+(?:al?|alla|all['’])(?!\\p{L}))`, "sono andato", "«Fui a…» al hablar se cuenta con el passato prossimo: «sono andato» o «sono andata».");
  on(`${B}(?:la|una|della)\\s+arena(?=[^.!?]*(?:spiaggia|mare))|(?<=spiaggia\\s+(?:con|di)\\s+)arena${E}`, (m) => (/^una/i.test(m[0]) ? "la sabbia" : m[0].replace(/arena/i, "sabbia")), "La arena de la playa es «la sabbia»; «arena» es la de los toros o los gladiadores.");

  // --- «Ser», «estar», «haber» y «tener».
  on(`(?<=^|[.!?]\\s*)((?:nell?[aoe]?|nell['’]|sul|sulla|in)\\s*(?:${POSS}\\s+|quest[oa]\\s+)?${PLACE}\\s+)(è|ha|sono|hanno|era|aveva|erano|avevano)(?=\\s+(un|una|uno|due|tre|quattro|molt[oaie]|tant[oaie])\\s+(\\p{L}+))`, (m) => {
    if (/^(?:molt|tant)/i.test(m[3]) && !noun(m[4])) return undefined;
    const many = !/^un/i.test(m[3]) && !/^(?:molt|tant)[oa]$/i.test(m[3]), past = /^(?:er|av)/i.test(m[2]);
    return m[1] + (past ? (many ? "c'erano" : "c'era") : many ? "ci sono" : "c'è");
  }, "«Hay» y «había» son «c'è, ci sono» y «c'era, c'erano». «Avere» necesita a alguien que tenga la cosa.");
  if (/(?:^|[.!?]\s*)(?:nell?[aoe]?|nell['’]|in)\s*(?:\p{L}+\s+)?(?:camera|stanza|casa|cucina|quartiere|scuola|bagno)\s+(?:è|ha)\s/iu.test(text)) on(`(?<=${B}e\\s)(?:sono|ha)(?=\\s+(?:due|tre|quattro|molt[ie]|tant[ie])\\s)`, "ci sono", "«Hay», con varias cosas, es «ci sono».");
  on(`(?<!(?<!\\p{L})non\\s+)${B}(c['’]è|c['’]era)(?=\\s+(?:i|gli|le)\\s+(?:(?:miei|tuoi|suoi|mie|tue|sue|nostr[ie]|vostr[ie])\\s+)?(\\p{L}+))`, (m) => (noun(m[2])?.n === "p" ? (/era/i.test(m[1]) ? "c'erano" : "ci sono") : undefined), "Son varios, y el verbo va en plural.");
  on(`${B}(sono|sei|siamo|siete)(?=\\s+(?:(?:molto|tanto|così)\\s+)?(?:freddo|caldo)\\s*(?:[.,!?…]|$|e\\s))`, (m) => (/(?<!\p{L})(?:loro|quest[ei]|quell[ei])\s+$/iu.test(before(m)) ? undefined : TO_AVERE[lower(m[1])]), "Tener frío o calor es «avere freddo», «avere caldo». «Essere freddo» es ser una persona fría.");
  on(`(?<=^|[.!?,]\\s*|(?<!\\p{L})(?:io|tu|e|ma|lui|lei|non|${NAME})\\s)(tengo|tieni|tiene|teniamo|tenete|tengono)(?=\\s+(?:\\p{L}+\\s+anni${E}|(?:un|una|uno|due|tre|quattro|cinque|molt[oaie]|tant[oaie]|poc[oa]|poch[ie])\\s+(?:sorell[ae]|fratell[oi]|cugin[oaie]|figl[iae]o?|zi[oi]e?|gatt[oaie]|can[ei]|amic\\p{L}+|cas[ae]|macchin[ae]|lavoro|tempo|soldi|problem[ai]|domand[ae]|appuntamento|lezion[ei]|esam[ei]|dubbi[oi]?|libr[oi])${E}|mal\\s+di|(?:la\\s+)?(?:febbre|tosse)|il\\s+raffreddore|tempo|sonno))`, (m) => TO_AVERE[{ tengo: "sono", tieni: "sei", teniamo: "siamo", tenete: "siete" }[lower(m[1])] ?? ""] ?? (/ono$/i.test(m[1]) ? "hanno" : "ha"), "«Tener» es «avere»; «tenere» es sujetar o guardar algo.");
  for (const m of text.matchAll(new RegExp(`${B}(sto|stai|sta|stiamo|stanno|stavo|stavi|stava|stavamo|stavano)(?=\\s+(?:(?:molto|così|un po['’]|già|sempre|troppo|tanto)\\s+)?(\\p{L}+)(?![\\p{L}'’]))`, "giu"))) {
    const w = lower(m[2]), a = adjOf(w), v = lower(m[1]), past = v.startsWith("stav");
    if (a?.kind !== "A" || /^(?:attent|ferm|zitt|buon|comod|tranquill|calm|svegli|sol|insiem|ben|mal|sedut|vicin|lontan|attacc|alt|drit|molt|poc|tropp|tant|quiet|sicur|bell|car|stess|tutt|fresc)/.test(w) || !/^(?:stanc|content|trist|felic|malat|arrabbiat|occupat|nervos|preoccupat|innamorat|timid|curios|gelos|simpatic|allegr|seri|gentil|pigr|emozionat|annoiat|ansios|delus|sorpres|depress|pront|ricc|pover|famos|intelligent|alt|bass|giovan|vecchi|agitat|sudat|sporc|pulit|rott|chius|apert|pien|vuot|scaric)/.test(w)) continue;
    const i = ["sto", "stai", "sta", "stiamo", "state", "stanno"].indexOf(past ? { stavo: "sto", stavi: "stai", stava: "sta", stavamo: "stiamo", stavano: "stanno" }[v]! : v);
    put(m.index, m[1], (past ? ["ero", "eri", "era", "eravamo", "eravate", "erano"] : ["sono", "sei", "è", "siamo", "siete", "sono"])[i], "Cómo es o cómo se siente alguien se dice con «essere»; «stare» va con «bene», «male» y el gerundio.");
  }

  // --- «Tener que», «hay que», «ir a», «estar a punto de», «dejar de».
  const MUST: Record<string, string> = { ho: "devo", hai: "devi", ha: "deve", abbiamo: "dobbiamo", avete: "dovete", hanno: "devono", tengo: "devo", tieni: "devi", tiene: "deve", teniamo: "dobbiamo", tenete: "dovete", tengono: "devono", avevo: "dovevo", avevi: "dovevi", aveva: "doveva", avevamo: "dovevamo", avevano: "dovevano", tenevo: "dovevo", tenevi: "dovevi", teneva: "doveva", tenevano: "dovevano" };
  const INF = "(\\p{L}{2,}(?:re|rsi|rlo|rla|rli|rle|rmi|rti))";
  const inf = (w: string) => isInfinitive(lower(w)) && !/^(?:altare|mare|cuore|amore|fiore|sapore|colore)$/i.test(w);
  on(`${B}(ho|hai|ha|abbiamo|avete|hanno)\\s+(?:avuto|tenuto)\\s+che(?=\\s+${INF}${E})`, (m) => (inf(m[2]) ? `${m[1]} dovuto` : undefined), "«Tuve que» es «ho dovuto»: «avere che» no existe.");
  on(`(?<!(?<!\\p{L})(?:cosa|cos['’]|niente|nulla|altro|quello)\\s)${B}(${Object.keys(MUST).join("|")})\\s+che(?=\\s+${INF}${E})`, (m) => (inf(m[2]) ? (/^ha$/i.test(m[1]) && /(?:^|[.!?]\s*)$/.test(before(m)) ? "bisogna" : MUST[lower(m[1])]) : undefined), (m) => (/^ha$/i.test(m[1]) ? "«Hay que» es «bisogna», y «tiene que», «deve»." : "«Tener que» es «dovere»: «avere che» no existe."));
  // «Ci era un gatto», «ci è latte?»: delante de una cosa se juntan. «Ci è piaciuto» y «ci era vicino» no (docs/loop/ronda-21-profesor.md, G2).
  on(`(?<![\\p{L}'’]|(?<!\\p{L})(?:me|te|se|ve|glie)\\s)ci\\s+(è|era|erano)(?=\\s+(\\p{L}+))`, (m) => { const w = lower(m[2]); return /^(?:un|una|uno|il|lo|la|i|gli|le|del|dello|della|dei|degli|delle|due|tre|molt[oaie]|tant[oaie]|qualcosa|qualcuno)$/.test(w) ? (lower(m[1]) === "è" && /^(?:un|una|uno|molt[oa]|tant[oa]|il|la)$/.test(w) ? undefined : `c'${lower(m[1])}`) : noun(w) && !adjOf(w) && !hits(w).length ? `c'${lower(m[1])}` : undefined; }, "«Hay» y «había» se escriben juntos: «c'è», «c'era», «c'erano».");
  on(`${B}(?:hay\\s+que|c['’]è\\s+(?:che|da)|ci\\s+è\\s+che)(?=\\s+${INF}${E})`, (m) => (inf(m[1]) && !/da$/i.test(m[0]) ? "bisogna" : undefined), "«Hay que» no se dice con «c'è»: es «bisogna» + infinitivo.");
  on(`${B}bisogna\\s+(?:di|che|a)(?=\\s+${INF}${E})`, (m) => (inf(m[1]) ? "bisogna" : undefined), "«Bisogna» va pegado al infinitivo, sin nada en medio: «bisogna prenotare».");
  on(`(?<=^|[.!?,]\\s*|(?<!\\p{L})(?:e|ma|non|poi)\\s)bisogno(?=\\s+${INF}${E})`, (m) => (inf(m[1]) ? "bisogna" : undefined), "«Hay que» es «bisogna»; «bisogno» va en «ho bisogno di».");
  on(`(?<!(?:^|[.!?]\\s*)di\\s[^.!?]*)(?<=${B}(?:ho|hai|ha|abbiamo|avete|hanno|avevo|aveva)\\s+)bisogno\\s+(un['’]|un|una|uno|due|tre|il|lo|la|i|gli|le|l['’])(?!\\p{L})`, (m) => `bisogno ${({ il: "del", lo: "dello", la: "della", i: "dei", gli: "degli", le: "delle", "l'": "dell'" } as Record<string, string>)[lower(m[1]).replace("’", "'")] ?? `${/^un/i.test(m[1]) ? "di" : "di"} ${m[1]}`}`, "«Necesitar» es «avere bisogno di»: falta «di».");
  on(`(?<=${B}(?:ho|hai|ha|abbiamo|avete|hanno)\\s+)bisogno(?=\\s+(\\p{L}+))`, (m) => (noun(m[1]) && !/^(?:di|d|che|e|o|ma|adesso|ora|oggi|domani|urgente|anche|proprio)$/i.test(m[1]) && !isInfinitive(lower(m[1])) ? "bisogno di" : undefined), "«Necesitar» es «avere bisogno di»: falta «di».");
  on(`${B}(voy)\\s+a\\s+(\\p{L}+)`, (m) => { const w = lower(m[2]), it = isInfinitive(w) ? w : spanishInfinitive(w); return it && conj(it, 0, "futuro"); }, "«Voy a…» no se dice con «andare a»: va el futuro, o el presente.");
  on(`${B}(vado|vai|va|andiamo|andate|vanno)\\s+(?:ad?\\s+)?(andare|tornare|venire|essere|avere|viaggiare)${E}`, (m) => conj(lower(m[2]), ["vado", "vai", "va", "andiamo", "andate", "vanno"].indexOf(lower(m[1])), "futuro"), "«Voy a ir», «voy a volver»: el futuro no se hace con «andare a». Va el futuro o el presente.");
  on(`${B}(sto|stai|sta|stiamo|state|stanno|stavo|stava|stavamo|stavano|sono|sei|è|siamo|siete)\\s+a(?:l|\\s*)\\s*p+unto\\s+(?:d[ie]|per)(?=\\s+\\p{L})`, (m) => `${({ sono: "sto", sei: "stai", è: "sta", siamo: "stiamo", siete: "state" } as Record<string, string>)[lower(m[1])] ?? m[1]} per`, "«Estar a punto de» es «stare per» + infinitivo: «sto per uscire».");
  on(`(?<=${B}(?:sto|stai|sta|stiamo|state|stanno|stavo|stava)\\s+per\\s+)(\\p{L}+)${E}`, (m) => (isInfinitive(lower(m[1])) || noun(m[1]) ? undefined : hits(m[1]).find((h) => h.tense === "presente")?.inf), "Detrás de «stare per» va el infinitivo.");
  on(`${B}(lasci\\p{L}*)\\s+(?=di\\s+${INF}${E})`, (m) => { const g = swap(m[1], "lasciare", "smettere") ?? (/^lasciato$/i.test(m[1]) ? "smesso" : undefined); return g && `${g} `; }, "«Dejar de hacer algo» es «smettere di»; «lasciare» es dejar una cosa o a alguien.");
  on(`(?<!(?<!\\p{L})(?:si|mi|ti|ci)\\s+)${B}(tratto|tratti|tratta|trattiamo|trattate|trattano)(?=\\s+di\\s+${INF}${E})`, (m) => conj("cercare", ["tratto", "tratti", "tratta", "trattiamo", "trattate", "trattano"].indexOf(lower(m[1]))), "«Tratar de» es «cercare di».");
  on(`${B}(\\p{L}+)\\s+(a|di)(?=\\s+${INF}${E})`, (m) => {
    const v = hits(m[1]).map((h) => h.inf).concat(lower(m[1])), wantsDi = v.some((x) => /^(?:cercare|smettere|sperare|decidere|dimenticare|evitare)$/.test(x)), wantsA = v.some((x) => /^(?:riuscire|provare|cominciare|iniziare|continuare|imparare)$/.test(x));
    return !inf(m[3]) || noun(m[1]) ? undefined : wantsDi && /a/i.test(m[2]) ? `${m[1]} di` : wantsA && /di/i.test(m[2]) ? `${m[1]} a` : undefined;
  }, "Cada verbo pide su preposición delante de otro: «cercare di», «smettere di», pero «provare a», «cominciare a».");
  on(`(?<=${B}(?:pens(?:o|i|a|iamo|ate|ano|ando|are))\\s+(?:(?:spesso|sempre|molto|tanto|ancora)\\s+)?)(nel|nello|nella|nei|negli|nelle|nell['’])(?=\\s*\\p{L})`, (m) => ({ nel: "al", nello: "allo", nella: "alla", nei: "ai", negli: "agli", nelle: "alle", "nell'": "all'" } as Record<string, string>)[lower(m[1]).replace("’", "'")], "«Pensar en» es «pensare a».");
  on(`(?<!(?:[Cc]osa|[Cc]he|[Nn]e)\\s)(?<=${B}(?:penso|pensiamo)\\s+(?:(?:spesso|sempre|molto|tanto)\\s+)?)(?:di|in)(?=\\s+(?:${POSS}\\s+${KINS}|quest[oa]|quell[oa])${E})`, "a", "«Pensar en» alguien o en algo es «pensare a».");
  on(`(?<!(?<!\\p{L})ci\\s+)${B}(voglio|vuoi|vuole|vogliamo|volete|vogliono|posso|puoi|può|possiamo|potete|possono|devo|devi|deve|dobbiamo|dovete|devono|(?:dov|pot|vol)ev(?:o|i|a|amo|ate|ano)|(?:dov|pot|vor)r(?:ò|ai|à|emo|ete|anno|ei|esti|ebbe|emmo|este|ebbero))\\s+(?:di|a)(?=\\s+${INF}${E})`, (m) => (inf(m[2]) ? m[1] : undefined), "«Volere», «potere» y «dovere» van pegados al infinitivo, sin preposición.");
  on(`(?<=${B}(?:ho|hai|ha|abbiamo|avete|hanno)\\s+)(dovuto|potuto|voluto)\\s+di(?=\\s+${INF}${E})`, (m) => m[1], "«Dovere», «potere» y «volere» van pegados al infinitivo, sin preposición.");
  for (const m of text.matchAll(new RegExp(`(?<=${B}(voglio|vuoi|vuole|vogliamo|volete|posso|puoi|può|possiamo|potete|devo|devi|deve|dobbiamo|dovete|vorrei|vorresti|vorremmo)\\s+)(\\p{L}{3,})(?![\\p{L}'’])`, "giu"))) {
    const who = hits(m[1])[0]?.person, h = hits(m[2]).find((x) => x.tense === "presente" && x.person === who);
    if (h && !/^(?:potere|dovere|volere|essere)$/.test(h.inf) && !/(?<!\p{L})che\s+\p{L}+\s+$/iu.test(before(m)) && !isInfinitive(lower(m[2])) && !/^(?:solo|sempre|sono|ancora|una?|due|sei|dei|stare)$/i.test(m[2]) && (!noun(m[2]) || /^(?:studio|lavoro|sposa|ballo|gioco|viaggio|cucina)$/i.test(m[2])) && !adjOf(lower(m[2]))) put(m.index, m[2], h.inf, `Detrás de «${lower(m[1])}» va el infinitivo.`);
  }

  // --- «Si», «cuando», «ya no», «nunca», «también».
  on(`(?<=^|[.!?,;]\\s*|\\s)s[iìí](?=\\s+(?:non\\s+(?:piov|nevic|ho|hai|vuoi|puoi|sei|sono|posso|voglio|vien|c['’]è)\\p{L}*|piove|nevica|${FINITE_1_2}|c['’]è|ci\\s+sono|fa\\s+(?:il\\s+)?(?:sole|bel|brutto|freddo|caldo)|(?:lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica|domani)\\s+(?:c['’]è|piove|non|ho|hai|fa|vuoi|puoi)|(?:mi|ti|ci|vi)\\s+(?:ho|hai|ha|vuo|piac|serv|chiam|aiut)\\p{L}*)(?!\\p{L}))`, (m) => (/(?<!\p{L})(?:non|mi|ti|ci|vi|gli|le|lui|lei|loro|che)\s+$/iu.test(before(m)) || (/^\s+(?:sono|siete|siamo|sei)/iu.test(after(m)) && /\p{L}\s+$/u.test(before(m))) || /^[Ss]ì,/.test(m[0]) ? undefined : "se"), "La condición es «se»: «se piove». «Si» es el pronombre y «sì», la respuesta.");
  on(`(?<=${B}quando\\s+(?:non\\s+)?(?:(?:io|tu|lui|lei|noi|voi|loro)\\s+)?)(sia|siano|abbia|abbiano|vada|vadano|faccia|facciano|venga|vengano|possa|possano)(?=\\s+[^.!?]*?(\\p{L}+(?:rò|rai|rà|remo|rete|ranno))?(?!\\p{L}))`, (m) => {
    // «Non so quando sia», «fino a quando non sia»: ahí el congiuntivo es correcto.
    if (/(?<!\p{L})(?:s(?:o|ai|a|appia\p{L}*|apere|apev\p{L}+|anno)|chied\p{L}+|chiest\p{L}|domand\p{L}+|cap\p{L}+|immagin\p{L}+|ricord\p{L}+|decid\p{L}+|important\p{L}|a|da|di|per|o|e|dove|come)\s+quando\s+(?:\p{L}+\s+)*$/iu.test(before(m))) return undefined;
    const w = lower(m[1]), many = /no$/.test(w), stem = ({ sia: "essere", abbia: "avere", vada: "andare", faccia: "fare", venga: "venire", possa: "potere", arrivi: "arrivare", torni: "tornare", finisca: "finire" } as Record<string, string>)[w.replace(/no$/, "")];
    const main = /(?<!\p{L})\p{L}+(rò|rai|rà|remo|rete|ranno)(?!\p{L})/iu.exec(after(m))?.[1], who = /\bfaccia\s+(?:caldo|freddo|bel|brutto)/i.test(m[0] + after(m).slice(0, 12)) || (!many && /^\s+(?:\p{Lu}|(?:il|lo|la|un|una|mio|mia|tuo|tua)\s|l['’])/u.test(after(m)) && !/^(?:abbia|faccia)$/.test(w)) || /(?<!\p{L})(?:lui|lei)\s+$/iu.test(before(m)) ? 2 : many ? 5 : main ? ["rò", "rai", "rà", "remo", "rete", "ranno"].indexOf(main) : 0;
    return conj(stem, who, "futuro");
  }, "Con «quando» y algo que va a pasar, el italiano usa el futuro, no el subjuntivo.");
  on(`${B}già\\s+non\\s+((?:${PRON}\\s+)?\\p{L}+)`, (m) => (hits(m[1].split(/\s+/).pop()!).length ? `non ${m[1]} più` : undefined), "«Ya no» es «non… più», con el verbo en medio.");
  on(`${B}non\\s+più\\s+((?:${PRON}\\s+)?\\p{L}+)`, (m) => (hits(m[1].split(/\s+/).pop()!).length && !noun(m[1]) ? `non ${m[1]} più` : undefined), "«Più» va detrás del verbo: «non mangio più».");
  on(`${B}non\\s+mai\\s+((?:${PRON}\\s+)?\\p{L}+)`, (m) => (hits(m[1].split(/\s+/).pop()!).length ? `non ${m[1]} mai` : undefined), "«Mai» va detrás del verbo: «non bevo mai».");
  on(`(?<=${B}(?:e|ma)\\s)mai\\s+((?:${PRON}\\s+)?\\p{L}+)(?=[^?]*(?:[.!]|$))`, (m) => (hits(m[1].split(/\s+/).pop()!).length ? `non ${m[1]} mai` : undefined), "«Nunca» va en dos partes: «non» delante del verbo y «mai» detrás.");
  on(`(?<=^|[.!?,]\\s*|(?<!\\p{L})(?:e|ma|io)\\s)((?:${PRON}\\s+)?(\\p{L}+))\\s+mai(?=\\s+(?!più|come|visto|stat|sentit)[^?]*(?:[.!]|$)|\\s*[.!]|\\s*$)`, (m) => (hits(m[2]).some((h) => h.person === 0 && h.tense === "presente") && !/(?<!\p{L})(?:se|quanto|più|né|non|senza)(?!\p{L})/iu.test(before(m).split(/[.!?]/).pop()!) ? `non ${m[1]} mai` : undefined), "Con «mai», delante del verbo va «non»: «non ceno mai tardi».");
  for (const m of text.matchAll(new RegExp(`${B}(${NAME}|(?:[Mm]i|[Tt]u|[Ss]u)[oa]\\s+${KINS}|io|tu|lui|lei|noi|voi|loro)\\s+anche(?=\\s+(?:non\\s+)?(?:${PRON}\\s+)?(\\p{L}+))`, "gu"))) {
    if (!hits(m[2]).length || (noun(m[2]) && !(verbs && verbIndex(verbs).has(lower(m[2]))))) continue;
    const start = /(?:^|[.!?]\s*)$/.test(before(m)), who = /^(?:Io|Tu|Lui|Lei|Noi|Voi|Loro|(?:Mi|Tu|Su)[oa]\s)/u.test(m[1]) && start ? m[1][0].toLowerCase() + m[1].slice(1) : m[1];
    out.push({ start: m.index, bad: m[0], good: `${start ? "Anche" : "anche"} ${who}`, why: "«Anche» va delante de la persona a la que se suma: «anche Anna balla»." });
  }

  // --- Gustar, doler, faltar, costar: concuerda con la cosa, y la persona lleva «a».
  on(`(?<=${B}(?:mi|ti|gli|le|ci|vi)\\s+)(piace|manca|fa\\s+male|serve)(?=\\s+(?:(?:molto|tanto|anche|moltissimo|tantissimo|di\\s+più)\\s+)?(?:i|gli|le|quest[ie]|quell[ei]|quei|quegli)\\s+(?:(?:mie|miei|tue|tuoi|sue|suoi)\\s+)?(\\p{L}+))`, (m) => (noun(m[2])?.n === "p" ? ({ piace: "piacciono", manca: "mancano", serve: "servono" } as Record<string, string>)[lower(m[1])] ?? "fanno male" : undefined), "Son varios, y el verbo concuerda con ellos.");
  on(`(?<=${B}(?:mi|ti|gli|le|ci|vi)\\s+)(piacciono|mancano|fanno\\s+male)(?=\\s+(?:il|la|lo|l['’]|${POSS})\\s*(\\p{L}+)(?![^.!?]*\\s(?:e|o|,)\\s))`, (m) => (noun(m[2])?.n === "s" ? ({ piacciono: "piace", mancano: "manca" } as Record<string, string>)[lower(m[1])] ?? "fa male" : undefined), "Es uno solo, y el verbo concuerda con él.");
  on(`${B}costa(?=\\s+(?:i|gli|le|quest[ei]|quei|quegli|quelle)\\s+(\\p{L}+))`, (m) => (noun(m[1])?.n === "p" ? "costano" : undefined), "Son varios, y el verbo va en plural.");
  on(`(?:io\\s+)?(non\\s+)?(?:mi\\s+)?piacci?o(?=\\s+(?:molto\\s+|tanto\\s+)?(il|lo|la|l['’]|i|gli|le|\\p{L}+re)(?!\\p{L}))`, (m) => `${m[1] ? "non " : ""}mi ${/^(?:i|gli|le)$/i.test(m[2]) ? "piacciono" : "piace"}`, "«Piaccio» es «yo gusto». Lo que te gusta es el sujeto: «mi piace la pizza».");
  on(`${B}(mi|ti|gli|le|ci|vi)\\s+(gusta|gustano|gusterebbe|gustava|gusti)${E}`, (m) => `${m[1]} ${({ gusta: "piace", gustano: "piacciono", gusterebbe: "piacerebbe", gustava: "piaceva", gusti: "piaci" } as Record<string, string>)[lower(m[2])]}`, "«Gustar» es «piacere»; «gustare» es saborear.");
  on(`(?<=${B}(?:mi|ti|gli|le|ci|vi)\\s+)piacere(?:i|sti)${E}`, "piacerebbe", "Con «mi», lo que gusta es el sujeto: «mi piacerebbe andare».");
  on(`${B}anche\\s+(lui|lei|io|tu|noi|voi|loro|${NAME}|${POSS}\\s+${KINS})(?=\\s+(?:non\\s+)?piac(?:e|ciono|eva|evano|erebbe)${E})`, (m) => `anche a ${TONIC[lower(m[1])] ?? m[1]}`, "A quien le gusta algo lleva «a»: «anche a lei piace».", "gu");
  on(`(?<=^|[.!?]\\s*|(?<!\\p{L})(?:[Ff]orse)\\s)(${NAME})(?=\\s+(?:non\\s+)?piace\\s+(?:\\p{L}+re|il|la|lo|l['’])(?!\\p{L}))`, (m) => (/^(?:Anche|Forse|Non|Come|Quanto|Perché|Mi|Ti|Gli|Le|Lo|La|Li|Ci|Vi|Se|Che|Chi|Così|Più|Meno|Già|Ora|Adesso|Oggi|Ieri|Sempre|Quando)$/.test(m[1]) ? undefined : `a ${m[1]}`), "A quien le gusta algo lleva «a»: «a Tom piace».", "gu");
  on(`(?<=^|[.!?,]\\s*|(?<!\\p{L})(?:e|ma)\\s)a\\s+(mi|ti)(?=\\s+(?:mi\\s+|ti\\s+)?(?:non\\s+)?piac)`, (m) => `a ${TONIC[lower(m[1])]}`, "Detrás de una preposición va «me» o «te»: «a me piace».");
  // --- Pronombres.
  on(`(?<=^|[.!?,]\\s*)(da|di|fa)\\s+mi(?=\\s+(?:un|una|uno|il|lo|la|i|gli|le|l['’]))`, (m) => `${lower(m[1])}mmi`, "Con los pedidos cortos el pronombre se pega, y la «m» va doble: «dammi», «dimmi».");
  on(`${B}(da|di|fa)mme${E}`, (m) => `${lower(m[1])}mmi`, "El pronombre es «mi»: «dammi», «dimmi».");
  on(`(?<!(?<!\\p{L})a\\s+tu\\s+)${B}(con|per|senza|secondo|di|tra|fra)\\s+(io|tu|mi|ti)(?=\\s*(?:[.,!?…]|$)|\\s+(?:e|a|è|in|il|la|ho|sono|non|al|alla|oggi|domani|stasera)${E})`, (m) => (/^di$/i.test(m[1]) && /^tu$/i.test(m[2]) ? undefined : /^per$/i.test(m[1]) && /^\s+tu/i.test(after(m)) ? undefined : `${m[1]} ${TONIC[lower(m[2])]}`), "Detrás de una preposición va «me» o «te»: «con me», «per te».");
  on(`${B}(puoi|puo|può|posso|potete|possiamo|vuoi|voglio|devo|devi|deve)\\s+(mi|ti|lo|la|li|le|ci|vi)\\s+(\\p{L}+re)${E}`, (m) => (inf(m[3]) ? `${m[1]} ${m[3].slice(0, -1)}${m[2]}` : undefined), "El pronombre va delante de los dos verbos («mi puoi aiutare») o pegado al infinitivo («puoi aiutarmi»), nunca en medio.");
  on(`${B}(\\p{L}+[aei]re)\\s+(mi|ti|lo|la|li|le)(?=\\s*(?:[.,!?…]|$)|\\s+(?:con|in|a|per|al|alla|domani|oggi|adesso|il|un|una|i)${E})`, (m) => (inf(m[1]) && (/^(?:mi|ti)$/i.test(m[2]) || !/^\s+(?:il|un|una|i)/iu.test(after(m))) ? lower(m[1]).slice(0, -1) + lower(m[2]) : undefined), "El pronombre se pega al infinitivo, que pierde la «-e»: «pagarlo», «aiutarti».");
  on(`(?<!,\\s*)${B}(?:il|lo)\\s+che(?=\\s+(?:mi|ti|gli|le|ci|vi|dic\\p{L}+|voglio|vuoi|penso|faccio)${E})`, "quello che", "«Lo que» es «quello che» o «ciò che».");
  on(`${B}tutt([oaie])\\s+che(?=\\s+(\\p{L}+))`, (m) => (/^o$/i.test(m[1]) && hits(m[2]).length + (/^(?:mi|ti|ci)$/i.test(m[2]) ? 1 : 0) ? "tutto quello che" : undefined), "«Todo lo que» es «tutto quello che».");
  on(`(?<=${B}(?:condivido|capisco|so|sento|ascolto|faccio|credo)\\s+)quello(?=\\s+(?:dici|dice|fai|vuoi|pensi)${E})`, "quello che", "Falta «che»: «lo que dices» es «quello che dici».");
  on(`(?<=^|[.!?]\\s*)quello(?=\\s+(?:mi|ti|ci)\\s+piace\\s)(?=[^.!?]*\\sè\\s)`, "quello che", "Falta «che»: «quello che mi piace».");
  on(`${B}gli(?=\\s+(?:(?:ved|conosc)(?:o|i|e|iamo|ete|ono)|(?:aiut|ascolt|guard|incontr|aspett|invit|salut)(?:o|a|iamo|ano))(?!\\p{L})(?!\\s+(?:il|lo|la|i|gli|le|un|una|l['’])))`, "lo", "«Vedere», «aiutare», «conoscere» llevan «lo» (a él) o «li» (a ellos). «Gli» es para «dire», «dare», «piacere».");
  on(`(?<=${B}li\\s+(?:ho|hai|ha|abbiamo|avete|hanno)\\s+)(\\p{L}+[ts])([oae])${E}`, (m) => (adjOf(lower(m[0]))?.kind === "P" || verbs?.verbs.some((v) => v.participio === `${lower(m[1])}o`) ? `${m[1]}i` : undefined), "Con «li» delante, el participio va en plural: «li ho presi».");
  if (taught("ERR_PARTICIPLE_AGREEMENT_CLITIC")) on(`(?<=${B}le\\s+(?:ho|hai|ha|abbiamo|avete|hanno)\\s+)(\\p{L}+[ts])o(?!\\p{L})(?!\\s+(?:un|una|il|la|lo|che|di))`, (m) => (/^(?:dett|chiest|telefonat|rispost|parlat)$/i.test(m[1]) ? undefined : `${m[1]}e`), "Con «le» delante (ellas, esas cosas), el participio va en femenino plural: «le ho prese».");
  on(`${B}(e\\s+)?(tu,?)\\s+come\\s+(?:ti\\s+chiam(?:o|a)|si\\s+chiama)${E}`, (m) => `${m[1] ?? ""}${m[2]} come ti chiami`, "Con «tu»: «ti chiami». Van juntos «mi… -o», «ti… -i», «si… -a».");
  on(`${B}come\\s+ti\\s+chiam[oa]${E}`, "come ti chiami", "Van juntos «ti… -i»: «ti chiami».");
  on(`${B}(tu,?)\\s+come\\s+si\\s+(sente|trova)${E}`, (m) => `${m[1]} come ti ${lower(m[2]).slice(0, -1)}i`, "Con «tu» van «ti» y la terminación «-i».");
  on(`(?<=^|[.!]\\s*|[Cc]iao,?\\s+)[Mm]i\\s+chiama(?=\\s+${NAME}\\s*(?:[.,!]|$|e\\s))`, "mi chiamo", "Para decir tu nombre: «mi chiamo». «Mi chiama Pedro» es «Pedro me llama».", "gu");
  on(`(?<=^|[.!?,]\\s*|(?<!\\p{L})(?:e|poi)\\s)(io\\s+)?(alzo|sveglio|vesto)(?=\\s+(?:alle|all['’]|presto|tardi|sempre|e\\s)|\\s*[.,])`, (m) => `${m[1] ?? ""}mi ${lower(m[2])}`, "Levantarse, despertarse y vestirse llevan pronombre: «mi alzo».");
  on(`(?<=^|[.!?,]\\s*|(?<!\\p{L})(?:io|e|poi)\\s)lavo(?=\\s+(?:la\\s+faccia|le\\s+mani|i\\s+denti|i\\s+capelli|il\\s+viso)${E})`, "mi lavo", "Lavarse una parte del cuerpo lleva pronombre: «mi lavo le mani».");

  // --- Preposiciones y artículos.
  on(`${B}all?a\\s+(destra|sinistra)(?!\\s+d)${E}|${B}a\\s+la\\s+(destra|sinistra)(?!\\s+d)${E}`, (m) => `a ${lower(m[1] ?? m[2])}`, "«A la derecha» va sin artículo: «a destra».");
  on(`${B}(mal)\\s+(?:di\\s+(?:la|il|lo|le|i)|della|del|dello)\\s+(testa|gola|schiena|stomaco|pancia|denti|orecchie?)${E}`, (m) => `mal di ${m[2]}`, "«Mal di testa», «mal di gola»: sin artículo.");
  // «A la panaderia»: primero la palabra, que es española, y un solo arreglo. Proponía «in panaderia» (docs/loop/ronda-16-profesor.md, I2).
  on(`${B}(?:(?:in|en)\\s+(?:la|il|lo|una)|a\\s+la|alla|nella|in|en|a)\\s+(${SHOPS_ES})${E}`, (m) => `in ${SHOP[plainEs(m[1])]}`, (m) => `«${m[1]}» es español. Con las tiendas va «in», sin artículo.`);
  // «La papa» es la patata; «il papa», el Papa (docs/loop/ronda-16-profesor.md, G1).
  on(`${B}((?:la|una|questa|quella|della|alla|nella|sulla|mia|tua|sua|molta|poca|tanta)\\s+)papa${E}`, (m) => `${lower(m[1])}patata`, "En italiano la papa es «la patata»; «il papa» es el Papa.");
  on(`${B}((?:la|una|questa|quella|della|alla|nella|dalla)\\s+)coma${E}`, (m) => `${lower(m[1])}virgola`, "La coma de escribir es «la virgola»; «il coma» es el de un enfermo.");
  // «Quel è il mio libro»; «se voi parlare» (docs/loop/ronda-16-profesor.md, menor 8).
  on(`${B}quel\\s+(è|era|sarà)${E}`, (m) => (/^[^.!]*\?/.test(after(m)) ? (lower(m[1]) === "è" ? "qual è" : `quale ${lower(m[1])}`) : `quello ${lower(m[1])}`), (m) => (/^[^.!]*\?/.test(after(m)) ? "Para preguntar «cuál es» se dice «qual è»." : "«Quel» solo va delante de un sustantivo («quel libro»). Si va solo, es «quello»."));
  on(`(?<![\\p{L}'’]|(?<!\\p{L})(?:per|a|con|di|da|che|e|tra|fra|su|come)\\s)voi(?=\\s+(?:\\p{L}+[aei]re)${E})`, (m) => (isInfinitive(lower(/^\s+(\p{L}+)/u.exec(after(m))![1])) && !noun(/^\s+(\p{L}+)/u.exec(after(m))![1]) ? "vuoi" : undefined), "«Quieres» es «vuoi»; «voi» es «ustedes» o «vosotros».");
  // «Più libri che riviste»: entre dos cualidades, dos acciones o ante preposición, «che» (docs/loop/ronda-16-profesor.md, I4).
  on(`(?<=${B}(?:più|meno)\\s+(\\p{L}+)\\s+)di(?=\\s+(\\p{L}+)\\s*(?:[.,!?…]|$))`, (m) => (adjOf(lower(m[1]))?.kind === "A" && adjOf(lower(m[2]))?.kind === "A" && adjOf(lower(m[1]))!.n === adjOf(lower(m[2]))!.n && !/^(?:solito|prima|nuovo|recente|sicuro|certo|preciso|poco|molt[oaie]|tant[oaie]|tutt[oaie]|altr[oaie]|quest[oaie]|quell[oaie]|\p{L}*uno|nascosto|continuo|mio|tuo|suo|mia|tua|sua|così|due|tre)$/iu.test(m[2]) ? "che" : undefined), "Entre dos cualidades de la misma persona o cosa va «che»: «più simpatica che bella».");
  on(`(?<=${B}(?:più|meno)\\s+[^.!?,;]{1,40}\\s)di(?=\\s+(?:a|in|con)\\s+\\p{L})`, "che", "Delante de «a», «in» o «con» va «che»: «fa più caldo a Roma che a Milano».");
  on(`${B}(?:in\\s+(?:la|il|lo)|a\\s+la)\\s+(${BARE_IN})(?=\\s*(?:[.,!?…]|$)|\\s+(?:e|ma|per|con|alle|a|è|perché|o|quando)${E})`, (m) => (/^(?:batteria|galleria)$/i.test(m[1]) || !isItalian(lower(m[1])) ? undefined : `in ${m[1]}`), "Con las tiendas, los transportes y muchos lugares, «in» va sin artículo.");
  on(`(?<=${B}(?:vado|vai|va|andiamo|andate|vanno|vengo|vieni|viene|venire|andare|viaggio|viaggiare|torno|tornare|arrivo|arrivare)\\s+(?:[^.!?,]*\\s)?)nel(?:la|lo|l['’])?\\s*(treno|metro|metropolitana|macchina|autobus|aereo|bici|bicicletta|tram|moto)(?=\\s*(?:[.,!?…]|$)|\\s+(?:e|ma|perché)${E})`, (m) => `in ${m[1]}`, "El medio de transporte va con «in», sin artículo.");
  on(`${B}(?:a|per|con)\\s+(bicicletta|bici|treno|metro)(?=\\s*(?:[.,!?…]|$)|\\s+(?:e|ma)${E})`, (m) => `in ${m[1]}`, "El medio de transporte va con «in».");
  on(`${B}in(?=\\s+(?:${CITY_NAMES})(?!\\s+(?:di|del)\\s|\\p{L}))`, "a", "Con las ciudades va «a»; «in» es para los países.", "gu");
  on(`(?<=${B}(?:viv|abit|vad|vai|and|torn|stud|lavor|sono|siamo|sei|è|vien|veng)\\p{L}*\\s+(?:sempre\\s+)?)(?:in\\s+(?:la|il)|nella|nel|nell['’]\\s?)\\s*(?=(?:Italia|Spagna|Francia|Germania|Colombia|Argentina|Cile|Messico|Perù|Inghilterra|Bolivia|Grecia|Svizzera|Cina|Venezuela|Portogallo|Brasile)(?!\\s+(?:del|di|medievale|antica)))`, "in ", "Con los países, «in» va sin artículo: «in Colombia».");
  on(`${B}(di)(?=\\s+(Cile|Perù|Messico|Giappone|Brasile|Portogallo|Canada|Paraguay|Venezuela|Uruguay))`, (m) => (/(?<!\p{L})(?:sono|sei|è|siamo|vengo|viene)\s+$/iu.test(before(m)) ? undefined : /^(?:Ven)/.test(m[2]) ? "del" : /^U/.test(m[2]) ? undefined : "del"), "Los países llevan artículo: «il Cile», «la bandiera del Cile».", "gu");
  on(`(?<=${B}(?:è|sono|sta|abito|vivo|siamo|sei|era|si\\s+trova|c['’]è\\s+[^.!?]{2,30})\\s+)(vicino|dietro(?!\\s+di\\s)|cerca|al\\s+lato|in\\s+fronte|in\\s+fondo)\\s+(di|del|della|dello|dell['’]|dei|degli|delle|a)(?![\\p{L}])`, (m) => {
    const p = lower(m[1]).replace(/\s+/g, " "), x = lower(m[2]).replace("’", "'"), a = x === "di" || x === "a" ? "a" : x.replace(/^de/, "a").replace(/^al'$/, "all'"), word = { vicino: "vicino", cerca: "vicino", dietro: "dietro", "al lato": "accanto", "in fronte": "di fronte", "in fondo": "in fondo" }[p]!;
    if (x === "a" && /^(?:vicino|dietro|in fondo)$/.test(p)) return undefined;
    if (p === "vicino" && /^\s*casa/i.test(after(m)) && /(?:un|mio|tuo|il)\s+$/i.test(before(m))) return undefined;
    return `${word} ${a}`;
  }, "Estas expresiones de lugar piden «a»: «vicino a», «accanto a», «di fronte a», «in fondo a».");
  // «Al lato c'è un supermercato», «vive al mio lato» (docs/loop/ronda-21-principiante.md, I1).
  on(`${B}al\\s+lato(?=\\s*(?:[.,;!?]|$)|\\s+(?:c['’]è|ci\\s+sono|e)${E})`, "accanto", "«Al lado», sin decir de qué, es «accanto»: «accanto c'è un bar».");
  on(`${B}al\\s+(?:lato\\s+)?(mio|tuo|suo|nostro|vostro)\\s+lato${E}|${B}al\\s+lato\\s+(mio|tuo|suo|nostro|vostro)${E}`, (m) => `accanto a ${({ mio: "me", tuo: "te", suo: "lui", nostro: "noi", vostro: "voi" } as Record<string, string>)[lower(m[1] ?? m[2])]}`, "«A mi lado» es «accanto a me» o «di fianco a me».");
  on(`(?<!(?<!\\p{L})(?:di|al|per)\\s+)${B}(sotto|sopra)\\s+(della|del|dello|dei|delle|degli|dell['’])(?!\\p{L})(?!\\s+(?:calzini|vestiti|fogli|libri|giornali|cuscini|coperte|sassi|foglie|carte)${E})`, (m) => `${m[1]} ${({ della: "la", del: "il", dello: "lo", dei: "i", delle: "le", degli: "gli", "dell'": "l'" } as Record<string, string>)[lower(m[2]).replace("’", "'")]}`, "«Sotto» y «sopra» van sin «di»: «sotto la sedia».");
  on(`(?<=${B}nat[oaie]\\s+)in(?=\\s+\\d{4})`, "nel", "Con el año va «nel»: «nel 1998».");
  on(`(?<=${B}(?:abit\\p{L}+|viv\\p{L}+|è|sono)\\s+)(?:in|nel)\\s+((?:primo|secondo|terzo|quarto|quinto|ultimo)\\s+piano)${E}`, (m) => `al ${m[1]}`, "El piso va con «al»: «al secondo piano».");
  on(`(?<=${B}(?:più|meno)(?:\\s+\\p{L}+)?\\s+)(che)\\s+(io|tu|${POSS}\\s+${KINS})(?=\\s*(?:[.,!?…]|$)|\\s+(?:e|ma|perché)${E})`, (m) => `di ${TONIC[lower(m[2])] ?? m[2]}`, "Al comparar a uno con otro va «di»: «più alto di me».");
  on(`(?<=${B}(?:più|meno)\\s+\\p{L}+\\s+di\\s+)(io|tu)${E}`, (m) => TONIC[lower(m[1])], "Detrás de una preposición va «me» o «te».");
  on(`${B}(gioc(?:o|hi|a|hiamo|ate|ano|are|hiamo|ato|av\\p{L}+|her\\p{L}+))\\s+(?:il\\s+|lo\\s+|la\\s+|i\\s+|gli\\s+|le\\s+|al\\s+|alla\\s+|allo\\s+)?(?=${GAMES}${E})`, (m) => `${m[1]} a `, "Los juegos y deportes van con «giocare a», sin artículo.");
  on(`${B}(gioc|tocc)(o|hi|i|a|hiamo|iamo|ate|ano|are|ando|ato)(?=\\s+(?:il|la|lo|una?|l['’])\\s*${INSTRUMENTS}${E})`, (m) => { const e = lower(m[2]); return e === "are" ? "suonare" : e === "ando" ? "suonando" : e === "ato" ? "suonato" : conj("suonare", { o: 0, hi: 1, i: 1, a: 2, hiamo: 3, iamo: 3, ate: 4, ano: 5 }[e]!); }, "Tocar un instrumento es «suonare»; «giocare» es jugar y «toccare», tocar con la mano.");
  on(`${B}(d(?:o|ai|à|iamo|ate|anno|are|ando|ato))\\s+(?=una\\s+passeggiata|un\\s+(?:giro|passeggio))`, (m) => { const g = swap(m[1], "dare", "fare") ?? { dando: "facendo", dato: "fatto" }[lower(m[1])]; return g && `${g} `; }, "Dar un paseo es «fare una passeggiata» o «fare un giro».");
  on(`${B}(mett(?:o|i|e|iamo|ete|ono|ere))(?=\\s+attenzione${E})`, (m) => swap(m[1], "mettere", "fare"), "«Poner atención» y «tener cuidado» son «fare attenzione».");
  on(`${B}(mi\\s+do|ti\\s+dai|si\\s+dà|ci\\s+diamo)\\s+conto${E}`, (m) => ({ mi: "mi rendo conto", ti: "ti rendi conto", si: "si rende conto", ci: "ci rendiamo conto" } as Record<string, string>)[lower(m[1]).slice(0, 2)], "«Darse cuenta» es «rendersi conto» o «accorgersi».");
  on(`${B}((?:mi|ti|si)\\s+(?:sono|sei|è|ero|era))\\s+dat([oa])\\s+conto${E}`, (m) => `${m[1]} res${m[2]} conto`, "«Darse cuenta» es «rendersi conto»: «mi sono reso conto».");
  on(`${B}(ci\\s+siamo|vi\\s+siete|si\\s+sono)\\s+dat([ie])\\s+conto${E}`, (m) => `${m[1]} res${m[2]} conto`, "«Darse cuenta» es «rendersi conto»: «ci siamo resi conto».");
  on(`(?<=(?:^|[.!?,…]\\s*|(?<!\\p{L})(?:io|tu|lui|lei|non|e|ma|noi|sempre|spesso|sabato|domenica|oggi|voglio|vuoi|vuole|devo|devi|posso|puoi)\\s+)(?:aiut|chiam|salut|invit|incontr|ved|conosc|visit|ascolt|aspett|cerc)(?:o|i|a|e|iamo|ate|ano|are|ere)\\s+(?:(?:molto|sempre|spesso|anche)\\s+)?)(a|al|alla|allo|all['’]|ai|agli|alle)\\s+((?:(?:${POSS}|miei|mie|tuoi|suoi)\\s+)?)(\\p{L}+)`, (m) => {
    const person = isKin(m[3]) || (/^a$/i.test(m[1]) && !m[2] && /^\p{Lu}/u.test(m[3]) && !new RegExp(`^(?:${CITY_NAMES})$`, "u").test(m[3]) && /(?:aiut|chiam|salut|invit)\p{L}*\s+(?:\p{L}+\s+)?$/iu.test(before(m)));
    return person ? `${({ a: "", al: "il ", alla: "la ", allo: "lo ", "all'": "l'", ai: "i ", agli: "gli ", alle: "le " } as Record<string, string>)[lower(m[1]).replace("’", "'")]}${m[2]}${m[3]}` : undefined;
  }, "En italiano no se pone «a» delante de la persona: «aiuto mia madre».");
  on(`${B}(ci\\s+vuole)(?=\\s+${NUM}\\s+${TIME}${E})`, "ci vogliono", "Son varios minutos u horas: «ci vogliono».");
  on(`${B}(ci\\s+vogliono)(?=\\s+(?:un['’]?a?|mezz['’]|mezza)\\s*(?:ora|minuto|giorno|mese|anno|settimana)${E})`, "ci vuole", "Es una sola: «ci vuole».");
  on(`(?<!(?:ci|ce)\\s)${B}(mett(?:o|i|e|iamo|ete|ono)|tard(?:o|i|a|iamo|ate|ano))(?=\\s+(?:${NUM}|un['’]?a?|mezz['’])\\s*${TIME}${E})`, (m) => { const h = /^m/i.test(m[1]) ? lower(m[1]) : conj("mettere", ["o", "i", "a", "iamo", "ate", "ano"].indexOf(lower(m[1]).slice(4))); return h && (/(?<!\p{L})si\s+$/iu.test(before(m)) ? undefined : `ci ${h}`); }, "Lo que tardas se dice con «metterci»: «ci metto venti minuti».");
  on(`${B}si\\s+(vuole|vogliono)(?=\\s+(?:${NUM}|un['’]?a?|mezz['’])\\s*${TIME}${E})`, (m) => `ci ${lower(m[1])}`, "Lo que se tarda se dice con «ci»: «ci vuole un'ora», «ci vogliono due ore».");
  on(`${B}si\\s+tarda(?=\\s)`, "ci vuole", "Lo que se tarda es «ci vuole» (uno) o «ci vogliono» (varios).");
  // Hace: «fa» va detrás del tiempo, y lo que sigue pasando lleva «da».
  on(`${B}dentro\\s+(?:di\\s+)?((?:${NUM}|un)\\s*${TIME}|un['’]ora|mezz['’]ora)${E}`, (m) => `tra ${m[1]}`, "«Dentro de» un tiempo es «tra»: «tra dieci minuti». «Dentro» es «dentro» de un lugar.");
  on(`${B}(?:c['’]è|ci\\s+ha|ci\\s+è)\\s+avuto(?=\\s+(?:un|una|uno|molt|tant))`, "c'è stato", "«Ha habido» y «hubo» son «c'è stato» o «c'è stata»: con «essere».");
  on(`${B}grazie\\s+molto${E}`, "molte grazie", "«Muchas gracias» es «molte grazie» o «grazie mille».");
  on(`${B}scusimi${E}`, "mi scusi", "A alguien de usted: «mi scusi», con «mi» delante. A un amigo: «scusami».");
  on(`${B}da\\s+(?:fa\\s+((?:${NUM}|un['’]?a?)\\s*${TIME})|((?:${NUM}|un['’]?a?)\\s*${TIME})\\s+fa)${E}`, (m) => `da ${m[1] ?? m[2]}`, "«Desde hace» es solo «da»: «da cinque anni».");
  on(`(?<=${B}(?:stat[oaie]|andat[oaie]|successo|arrivat[oaie]|partit[oaie]|nat[oaie])\\s+)fa\\s+((?:solo|quasi|circa|appena)\\s+(?:${NUM}|un['’]?a?)\\s*${TIME})${E}`, (m) => `${m[1]} fa`, "«Hace» va detrás del tiempo: «un anno fa».");
  on(`${B}fa\\s+((?:${NUM}|un['’]?a?)\\s*${TIME})(?=\\s*(?:[.,!?…]|$)|\\s+(?:ho|sono|abbiamo|siamo|ha|è|che)${E})`, (m) => (/(?<!\p{L})(?:vivo|abito|lavoro|studio|conosco|viviamo|abitiamo|studiamo|lavoriamo)(?!\p{L})[^.!?]*$/iu.test(before(m)) && !/(?:^|[.!?]\s*)$/.test(before(m)) && !/(?<!\p{L})(?:ho|sono|abbiamo)\s[^.!?]*$/iu.test(before(m)) ? `da ${m[1]}` : /(?<!\p{L})(?:lui|lei|che|chi)\s+$/iu.test(before(m)) ? undefined : `${m[1]} fa`), "«Hace un año» es «un anno fa», con «fa» detrás; si todavía sigue, va «da».");

  // --- Los pasados.
  on(`${B}(sono|sei|siamo|siete)(?=\\s+(?:stat[oaie]\\s+)?(?:${WITH_AVERE}[oaie]${E}|${TAKES_THING}[oa]\\s+(?:un|una|uno|il|lo|la|i|gli|le|l['’]|due|tre|molt[oaie])${E}))`, (m) => (/(?<!\p{L})(?:mi|ti|si|ci|vi|me|te|se|ce|loro|dove|lo|la|li|le|ne)\s+$/iu.test(before(m)) || (/^sono$/i.test(m[1]) && /\p{L}+[ie]\s+(?:non\s+)?$/iu.test(before(m)) && !/(?<!\p{L})(?:ieri|sabato|domeniche|io|e)\s+$/iu.test(before(m))) ? undefined : TO_AVERE[lower(m[1])]), "Este verbo hace el pasado con «avere»: «ho camminato».");
  on(`${B}(ho|hai|ha|abbiamo|avete|hanno)\\s+(${WITH_ESSERE})([oaie])${E}`, (m) => { const many = /^(?:abbiamo|avete|hanno)$/i.test(m[1]); return /(?<!\p{L})(?:l['’]|lo|la|li|le)\s*$/iu.test(before(m)) || /^(?:uscit|entrat|partit)e$/i.test(m[2] + m[3]) ? undefined : `${TO_ESSERE[lower(m[1])]} ${m[2]}${many && /^[oa]$/i.test(m[3]) ? (/a/i.test(m[3]) ? "e" : "i") : m[3]}`; }, "Los verbos de ir, venir, quedarse o cambiar hacen el pasado con «essere», y el participio concuerda.");
  on(`(?<=${B}(?:siamo|siete)\\s+(?:già\\s+|appena\\s+)?)(${WITH_ESSERE}|stat)[oa]${E}`, (m) => `${m[1]}i`, "Con varios, el participio va en plural: «siamo andati» o, si son todas mujeres, «siamo andate».");
  for (const m of text.matchAll(new RegExp(`(?:^|[.!?,]\\s*|(?<!\\p{L})(?:e|ma|perché|che|[Ss]abato|[Ii]eri|[Oo]ggi|[Dd]omenica)\\s)(?:(i|gli|le|I|Gli|Le)\\s+(?:(?:miei|tuoi|suoi|nostri|mie|tue|sue|nostre)\\s+)?(\\p{Ll}+)|((?:[Mm]i|[Tt]u|[Ss]u|[Nn]ostr)[oa])\\s+(\\p{Ll}+)|(${NAME}))\\s+(?:non\\s+)?(?:si\\s+)?(è|sono)\\s+(?:già\\s+|appena\\s+)?(\\p{Ll}+t)([oaie])(?!\\p{L})`, "gu"))) {
    const w = m[2] ?? m[4], n = w ? noun(w) : undefined, name = m[5], g = n?.g ?? (name && WOMEN.test(name) ? "f" : undefined), many = lower(m[6]) === "sono";
    if (!g || (name && many) || (n?.n && (n.n === "p") !== many) || !(new RegExp(`^${WITH_ESSERE}$`, "u").test(m[7]) || adjOf(m[7] + m[8])?.kind === "P" || /^(?:svegliat|alzat|lavat|vestit|stat)$/.test(m[7]))) continue;
    if (!/^(?:svegliat|alzat|lavat|vestit|stat|addormentat|divertit)$/.test(m[7]) && !new RegExp(`^${WITH_ESSERE}$`, "u").test(m[7])) continue;
    const want = g === "f" ? (many ? "e" : "a") : many ? "i" : "o", bad = m[7] + m[8];
    if (want !== m[8]) put(m.index + m[0].length - bad.length, bad, m[7] + want, `Con «essere», el participio concuerda con quien lo hace: «${w ?? name}» es ${g === "f" ? "femenino" : "masculino"}${many ? " plural" : ""}.`);
  }
  on(`(?<=${B}quando\\s+)(sono|sei|è|siamo)\\s+stat[oaie](?=\\s+(?:bambin|piccol|giovan|ragazz))`, (m) => ({ sono: "ero", sei: "eri", è: "era", siamo: "eravamo" } as Record<string, string>)[lower(m[1])], "Cómo eras antes se cuenta en imperfetto: «quando ero bambino».");
  // «Io ero timido e giocava»: sigues hablando de ti.
  on(`(?<=(?:^|[.!?]\\s*)(?:(?:da\\s+(?:bambin|piccol|giovan)[oae]|quando\\s+(?:ero|avevo)\\s+[^.!?,]{2,20}),?\\s+)?(?:io\\s+)?(?:quando\\s+)?(?:ero|avevo|\\p{L}+[aei]vo)\\s[^.!?,]*\\se\\s+(?:non\\s+)?)(\\p{L}+[aei]v)a${E}`, (m) => `${m[1]}o`, "Sigues hablando de ti: con «io» el imperfetto termina en «-o».");
  on(`(?<=(?:^|[.!?]\\s*)da\\s+(?:bambin|piccol)[oa],?\\s+(?:io\\s+)?)era(?=\\s[^.!?]*\\se\\s+(?:non\\s+)?\\p{L}+vo${E})|(?<=^\\s*da\\s+bambin[oa],?\\s+io\\s+)era${E}`, "ero", "Hablas de ti: con «io» es «ero».");
  on(`(?<=(?:^|[.!?]\\s*)quando\\s+(?:avevo\\s+\\p{L}+\\s+anni|ero\\s+\\p{L}+),?\\s+)(gioc|and|studi|abit|parl|mangi|guard)ava${E}`, (m) => `${m[1]}avo`, "Sigues hablando de ti: con «io» el imperfetto termina en «-o».");

  // --- Hablarle a alguien: el pedido.
  if (/per favore|!/i.test(text) || /(?:^|[.!?]\s*)\p{Lu}\p{Ll}+,\s+(?:apre|chiude|prende|legge|scrive|beve|mette|scende|finisce)\s/u.test(text)) {
    const formal = /(?<!\p{L})(?:[Ss]ignor[ae]?|[Pp]rofessor\p{L}*|[Dd]ottor\p{L}*|[Ss]cusi|Lei)(?!\p{L})/u.test(text);
    if (!formal) for (const m of text.matchAll(new RegExp(`(?<=(?:^|[.!?]\\s*)(?:[Pp]er favore,\\s*|${NAME},\\s*)?)(\\p{L}+e)(?=\\s+(?:il|la|lo|le|i|gli|l['’]|un|una)(?!\\p{L}))`, "gu"))) {
      const h = hits(m[1]).find((x) => x.person === 2 && x.tense === "presente" && !/are$|^(?:essere|avere|venire|valere|piacere|sapere|volere|potere|dovere)$/.test(x.inf));
      if (h) { const g = lower(m[1]).slice(0, -1) + "i"; put(m.index, m[1], g, `«${cap(m[1], lower(m[1]))}» es de él o ella. Para pedirle algo a un amigo, los verbos en -ere e -ire terminan en «-i»: «${g}».`); for (const k of text.slice(m.index).matchAll(/(?<=\se\s)(\p{L}+e)(?=\s+(?:il|la|lo|le|i|gli|l['’]|un|una)(?!\p{L}))/gu)) { const x = hits(k[1]).find((y) => y.person === 2 && y.tense === "presente" && !/are$/.test(y.inf)); if (x) put(m.index + k.index, k[1], k[1].slice(0, -1) + "i", "También es un pedido a un amigo: termina en «-i»."); } }
    }
  }
  if (taught("ERR_IMPERATIVO_NEG")) on(`(?<=^|[.!?,]\\s*|(?<!\\p{L})(?:e|ma)\\s|(?<!\\p{L})(?:favore|tu)\\s)(non|no)\\s+(\\p{L}+)(?=\\s|[!.,…]|$)`, (m) => {
    const w = lower(m[2]), asks = /!|per favore/i.test(text), h = hits(w).find((x) => x.tense === "presente" && (x.person === 1 || (x.person === 2 && asks && /are$/.test(x.inf)) || (x.person === 2 && asks && !/are$/.test(x.inf)))) ?? verbForms(w).find((x) => x.tense === "s" && x.person === 2);
    return isInfinitive(w) ? (/^no$/i.test(m[1]) ? `non ${m[2]}` : undefined) : h && !/^(?:essere|avere|sapere|potere|dovere|volere|capire|piacere|funzionare)$/.test(h.inf) ? `non ${h.inf}` : undefined;
  }, "Para decirle a un amigo que no haga algo va «non» + infinitivo: «non parlare».");
  if (taught("ERR_IMPERATIVO_VOI")) for (const m of text.matchAll(/(?<=^|[.!?,]\s*|(?<!\p{L})e\s)(\p{L}+)(?=\s|[!.,]|$)/gu)) {
    const w = lower(m[1]), h = verbForms(w).find((x) => x.person === 5 && (x.tense === "s" || (x.tense === "p" && /!|per favore|ragazz/i.test(text)))) ?? (/^(?:entr|apr|chiud|prend|mang)[aeo]no$/.test(w) ? { inf: "" } : undefined), v = h?.inf ? conj(h.inf, 4) : undefined;
    const one = /^\s*ragazz[ie]/i.test(text) ? hits(w).find((x) => (x.person === 2 && /are$/.test(x.inf)) || (x.person === 1 && /[ei]re$/.test(x.inf))) : undefined, g = v ?? (one && /!/.test(text) && !noun(w) ? conj(one.inf, 4) : one && /^(?:entra|prendi)$/u.test(w) ? conj(one.inf, 4) : undefined);
    if (g) put(m.index, m[1], g, "A varios amigos se les habla con «voi»: la forma termina en «-te».");
  }
  if (/(?:^|[.!?]\s*)(?:scus[ai],?\s+)?signor[ae]?,|,\s*signor[ae]?(?!\p{L})/iu.test(text) && !/(?<!\p{L})(?:ciao)(?!\p{L})/iu.test(text)) {
    for (const m of text.matchAll(/(?<=^|[.!?,]\s*|(?<!\p{L})(?:e|poi|sempre)\s)(vai|va(?!\s+bene)|gira|prendi|scusa|vieni|guarda|senti|aspetta|apri|chiudi|entra|continua|attraversa|segui|scendi|sali|dimmi|dammi)(?=\s|[,!.]|$)/giu)) put(m.index, m[1], LEI[lower(m[1])], `A una señora o un señor se le habla de usted: «${LEI[lower(m[1])]}».`);
    on(`${B}tu\\s+devi${E}`, "Lei deve", "A una señora o un señor se le habla de usted.");
  }

  // --- El posesivo español y el demostrativo delante de la cosa.
  on(`${B}(?:(il|lo|la|i|gli|le|un|una|del|della|al|alla|nel|nella)\\s+)?(mi|tu|su|mii|tui|sui)\\s+(?=(\\p{L}+))`, (m) => {
    const w = lower(m[3]), n = noun(w), kin = KIN.has(w), p = lower(m[2]).slice(0, 2);
    if (!n || (p === "su" && (!m[1] && !kin || w === "famiglia" && /(?<!\p{L})(?:mett|mess|mise)\p{L}*\s+$/iu.test(before(m)))) || (!kin && !COMMON.test(w) && (!m[1] || verbForms(w).length > 0 || hits(w).length > 0 || isInfinitive(w) || adjOf(w)?.kind === "P"))) return undefined;
    if (!m[1] && /(?<!\p{L})(?:anche|come|sei|a|per|con|e)\s+$/iu.test(before(m)) && p !== "mi") return undefined;
    const many = n.n === "p", k = (n.g === "f" ? "f" : "m") + (many ? "p" : "s"), mine = k === "mp" ? { mi: "miei", tu: "tuoi", su: "suoi" }[p]! : p + { ms: "o", fs: "a", fp: "e" }[k as "ms" | "fs" | "fp"];
    if (kin && !many && (!m[1] || /^(?:il|la|lo)$/i.test(m[1]))) return `${mine} `;
    const art = m[1] && !/^(?:il|lo|la|i|gli|le)$/i.test(m[1]) ? m[1] : { ms: "il", fs: "la", mp: "i", fp: "le" }[k];
    return `${art} ${mine} `;
  }, "«Mi», «tu» y «su» delante de una cosa son español: en italiano, «il mio, la mia», «il tuo, la tua», «il suo, la sua»; con un familiar en singular, sin artículo.");
  on(`${B}(i|le|gli)\\s+(mie|mii|mio|mia)\\s+(?=(\\p{L}+))`, (m) => { const n = noun(m[3]); return n?.n !== "p" ? undefined : `${n.g === "m" ? "i miei" : "le mie"} `; }, "Con varios: «i miei» o «le mie».");
  on(`(?<=${B}(?:il|la|un|una|del|della|al|alla|nel|nella)\\s+)(mi|tu|su)(?=\\s+\\p{Lu})`, (m) => `${m[1]}${/(?:la|una)\s+$/iu.test(before(m)) ? "a" : "o"}`, "«Mi», «tu» y «su» delante de una cosa son español: en italiano, «il mio, la mia», «il tuo, la tua», «il suo, la sua».", "gu");
  on(`(?<=^|[.!?]\\s*|(?<!\\p{L})(?:[Aa]nche|[Mm]a|e|[Ff]orse|[Qq]uizás)\\s)([Aa]\\s+\\p{Lu}\\p{Ll}+|[Aa](?:l|lla|i|gli|lle)?\\s+(?:${POSS}\\s+)?\\p{Ll}{3,})\\s+(?:gli|le)(?=\\s+(?:piac|manc|serv)\\p{L}+(?!\\p{L}))`, (m) => (/^a\s+(?:lui|lei|noi|voi|loro)$/iu.test(m[1]) ? undefined : m[1]), "La persona se dice una sola vez: «a Marta piacciono» o «le piacciono», no las dos cosas.", "gu");
  on(`(?<=^|[.!?]\\s*)(io|tu|lui|lei|noi|voi|loro)\\s+(\\p{L}+(?:are|ere|ire))(?=\\s+[^?]*[.!]?$)`, (m) => { const p = ["io", "tu", "lui", "noi", "voi", "loro"].indexOf(lower(m[1]) === "lei" ? "lui" : lower(m[1])), g = inf(m[2]) ? conj(lower(m[2]), p) : undefined; return g && `${m[1]} ${g}`; }, "Con «io», «tu», «lui»… el verbo se conjuga. El infinitivo es la forma del diccionario.");
  on(`${B}(vado|vai|va|andiamo|andate|vanno|penso|pensi|pensa|credo|credi)\\s+ci(?=\\s*(?:[.,!?…]|$)|\\s+(?:ogni|sempre|spesso|domani|oggi|con|a|in|il|la|mai)${E})`, (m) => `ci ${lower(m[1])}`, "«Ci» va delante del verbo conjugado: «ci vado», «ci penso».");
  on(`(?<!(?<!\\p{L})(?:non|senza|né)\\s[^.!?]*)${B}alcun(?=\\s+(\\p{L}+))`, (m) => (noun(m[1])?.n === "s" ? "qualche" : undefined), "«Algún» o «alguna» es «qualche», que no cambia: «qualche problema». «Alcun» va con «non» y «senza».");
  on(`(?<=${B}(?:[Hh]ai|[Hh]o|[Hh]a|[Aa]bbiamo|[Aa]vete|[Cc]ompro|[Vv]oglio|[Vv]orrei)\\s+)un[ie](?=\\s+[A-Z]{2,}(?!\\p{L}))`, "dei", "«Unos» y «unas» no se dicen con «un»: son «dei», «degli», «delle».", "gu");
  on(`${B}(la|una|il|un)\\s+(mi|tu|su)([oa])\\s+(?=(\\p{L}+))`, (m) => { const n = noun(m[4]); return !n || n.n !== "s" || adjOf(lower(m[4])) || (n.g === "f") === /a/i.test(m[3]) ? undefined : `${n.g === "f" ? (/^u/i.test(m[1]) ? "una" : "la") : /^u/i.test(m[1]) ? "un" : "il"} ${m[2]}${n.g === "f" ? "a" : "o"} `; }, "El artículo y el posesivo llevan el género de la cosa.");
  on(`(?<=${B}(?:dai|dammi|lascia|lasciami|scrivi|scrivimi|manda)\\s+)(tuo|tua)\\s+(?=(\\p{L}+))`, (m) => (isKin(m[2]) || !noun(m[2]) ? undefined : `${/a$/i.test(m[1]) ? "la" : "il"} ${m[1]} `), "Delante de «mio», «tuo», «suo» va el artículo.");
  on(`${B}quelli\\s+(?=(\\p{L}+))`, (m) => { const n = noun(m[1]); return n?.n === "p" && n.g === "m" && !(adjOf(lower(m[1])) && !/^(?:amici)$/i.test(m[1])) && (!hits(m[1]).length || /^(?:libri|gatti|giorni|tavoli|quaderni)$/i.test(m[1])) ? (/^(?:s[^aeiou]|z|gn|ps|[aeiou])/i.test(m[1]) ? "quegli " : "quei ") : undefined; }, "«Quelli» va solo, sin nombre detrás. Delante de la cosa es «quei», y «quegli» ante vocal, s + consonante o z.");
  on(`${B}que(i|gli)\\s+(?=(sono|erano|saranno|hanno)${E})`, "quelli ", "«Quei» y «quegli» van delante de un nombre («quei libri»). Solos son «quelli».");
  // --- Artículo «un» y sus formas, y la hora.
  on(`${B}un['’]\\s?(?=(\\p{L}+))`, (m) => { const n = noun(m[1]); return !EITHER_PERSON.test(lower(m[1])) && ((n?.g === "m" && n.n !== "p" && !adjOf(lower(m[1]))) || (adjOf(lower(m[1]))?.g === "m" && adjOf(lower(m[1]))?.n === "s" && n?.g !== "f")) ? (/^(?:s[^aeiou]|z|gn|ps)/i.test(m[1]) ? "uno " : "un ") : undefined; }, "«Un'», con apóstrofo, es solo para el femenino: «un amico», «un'amica».");
  on(`${B}una\\s+(?=(?:amica|altra|ora|idea|isola|arancia|aranciata|insalata|email|agenda|uscita|entrata)${E})`, "un'", "Delante de vocal, «una» se apostrofa: «un'amica».");
  on(`(?<=${B}(?:Le|le|delle|mie|due|tre|queste)\\s+chiavi[?,.!]?\\s*)li(?=\\s+(?:ho|hai|ha|abbiamo|avete|hanno)\\s)`, "le", "«Le chiavi» es femenino: «le ho messe».");
  on(`${B}un\\s+(?=(altra|amica|ora|idea|insalata|arancia|aranciata|acqua|isola|estate|uscita|entrata|agenda|azienda|email|app)${E})`, "un'", "En femenino, delante de vocal, «un'» lleva apóstrofo.");
  on(`${B}uno\\s+(?=(\\p{L}+))`, (m) => (/^(?:s[^aeiou]|z)/i.test(m[1]) && (noun(m[1])?.g === "f" || (/(?:uta|ata|ita|zione)$/i.test(m[1]) && !noun(m[1]))) ? "una " : undefined), "Es femenino: va «una».");
  on(`${B}all[ae]\\s+una(?=\\s*(?:[.,!?…]|$)|\\s+(?:e|in|di|meno)${E})`, "all'una", "La una se dice «all'una»; las demás horas, «alle due», «alle tre».");
  on(`(?<=${B}(?:è|era)\\s+)(?:(il|l['’])\\s*)?(\\d{1,2}|uno|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|primo)\\s+(di\\s+)?(gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)${E}`, (m) => (/^(?:1|uno)$/i.test(m[2]) ? (/^l/i.test(m[1] ?? "") ? undefined : `il primo ${m[4]}`) : m[1] ? undefined : `${/^(?:8|11|otto)$/i.test(m[2]) ? "l'" : "il "}${m[2]} ${m[4]}`), (m) => (/^(?:1|uno)$/i.test(m[2]) ? "El día 1 es «il primo»." : "La fecha lleva artículo: «il 6 marzo»."));
  on(`${B}la\\s+(lunedì|martedì|mercoledì|giovedì|venerdì|sabato)${E}`, (m) => `il ${m[1]}`, "Los días de la semana son masculinos, salvo «la domenica».");
  on(`${B}(vent|trent|quarant|cinquant|sessant|settant|ottant|novant)[iao]\\s+e\\s+(un|uno|una|due|tre|quattro|cinque|sei|sette|otto|nove)${E}`, (m) => { const t = lower(m[1]) + (/^vent/i.test(m[1]) ? "i" : "a"), u = lower(m[2]); return /^un/.test(u) ? `${t.slice(0, -1)}un${u === "un" ? "" : "o"}` : u === "otto" ? `${t.slice(0, -1)}otto` : t + (u === "tre" ? "tré" : u); }, "Los números se escriben en una sola palabra y sin «e»: «venticinque», «trentuno».");
  on(`${B}l['’]ho\\s+(\\p{L}+(?:at|it|ut|es|ss|tt|rt|st))([ei])${E}`, (m) => `${/e/i.test(m[2]) ? "le" : "li"} ho ${m[1]}${m[2]}`, "«Lo» y «la» llevan apóstrofo delante de «ho»; «li» y «le», que son varios, no: «le ho messe».");
  on(`${B}(piac(?:e|eva|erebbe|erà))\\s+di(?=\\s+${INF}${E})`, (m) => (inf(m[2]) ? m[1] : undefined), "Detrás de «piacere» va el infinitivo, sin «di»: «mi piace leggere».");
  on(`(?<=^|[.!?]\\s*|(?<!\\p{L})(?:ma|e)\\s)(anche\\s+)?(lui|lei|noi|voi|loro)(?=\\s+(?:non\\s+)?(?:piac(?:e|ciono|eva|evano)|manca|mancano)\\s+(?:il|lo|la|i|gli|le|l['’]|${INF})${E})`, (m) => (/^\s+(?:non\s+)?\p{L}+\s+(?:lo|la|le|gli)\s+\p{L}+[oaie]\s+a\s/iu.test(after(m)) ? undefined : `${m[1] ?? ""}a ${m[2]}`), "A quien le gusta algo lleva «a»: «a lei piace», «anche a lei piace».");
  on(`${B}nos(?=\\s+(?:non\\s+)?\\p{L}+)`, "ci", "«Nos» es «ci»: «ci piace», «ci vediamo».");
  on(`${B}è(?=\\s+(?:quasi\\s+|già\\s+)?le\\s+(?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici|\\d+)${E})`, "sono", "Con las horas va «sono»: «sono le due». Solo se dice «è l'una», «è mezzogiorno», «è mezzanotte».");
  // --- Palabras.
  on(`${B}(computer|film|bar|sport|hotel|camion|menu|tram|weekend)s${E}`, (m) => m[1], (m) => `Las palabras que vienen de fuera no cambian en plural: «un ${lower(m[1])}, due ${lower(m[1])}».`);
  on(`${B}(?:il\\s+|l['’]\\s?|un\\s+)?((?:mio|tuo)\\s+)?idiom([ai])(?!\\p{L})`, (m) => (/i$/i.test(m[2]) ? "lingue" : /^un/i.test(m[0]) ? "una lingua" : m[1] ? `la ${/^m/i.test(m[1]) ? "mia" : "tua"} lingua` : /^(?:il|l)/i.test(m[0]) ? "la lingua" : "lingua"), "«Idioma» existe en italiano, pero casi no se usa: lo normal es «la lingua».");
  if (taught("ERR_VOC_FAMILIA", "ERR_VOC_PARENTI")) on(`(?<=${B}(?:due|tre|quattro|cinque|sei|molti|miei|tuoi|suoi|tanti|una|mia)\\s+)prim([ia])(?=\\s*(?:[.,!?…]|$)|\\s+(?:e|si|sono|è)${E})`, (m) => (/a/i.test(m[1]) ? "cugina" : "cugini"), "Los primos son «i cugini»; «primo» es el primero.");
  on(`${B}(?:la\\s+)?pasta\\s+d(?:i|ei)\\s+denti${E}`, (m) => (/^la/i.test(m[0]) ? "il dentifricio" : "dentifricio"), "La pasta de dientes es «il dentifricio».");
  on(`(?<=^|[.!?,]\\s*|(?<!\\p{L})(?:vengo|sì|certo|accetto)\\s+)con\\s+gusto(?=\\s*(?:[.,!?…]|$))`, "volentieri", "«Con gusto» se dice «volentieri» o «con piacere».");
  if (taught("ERR_VOC_NATURA")) on(`${B}(molto\\s+|il\\s+)?pasto${E}`, (m) => (/^m/i.test(m[1] ?? "") ? "molta erba" : m[1] ? "l'erba" : "erba"), "El pasto del campo es «l'erba»; «il pasto» es una comida.");
  on(`(?<=${B}(?:lavat[oa]|lavo|lavi|lava)\\s+)la\\s+cara${E}`, "la faccia", "La cara es «la faccia» o «il viso»; «cara» es querida.");
  on(`(?<=^|[.!?]\\s*)che(?=\\s+è\\s+(?:il|la)\\s+(?:tu[oa]|su[oa]|vostr[oa])\\s)`, "qual", "Para preguntar cuál es una cosa va «qual è»: «qual è il tuo lavoro?».");
  on(`${B}cos['’]\\s?è(?=\\s+(?:il|la)\\s+(?:tu[oa]|su[oa])\\s+(?:nome|cognome|lavoro|numero|indirizzo|nazionalità)${E})`, "qual è", "Para preguntar cuál es una cosa va «qual è».");
  on(`${B}a\\s+(me|te)\\s+(mi|ti)(?=\\s+(?:piac|serv|manc|sembr))`, (m) => `a ${m[1]}`, (m) => `Sobra uno de los dos: «a ${m[1]} piace» o «${m[1][0]}i piace».`);
  on(`(?<=^|[.!?]\\s*)(cerca|vicino)\\s+(di|della|del|dello)\\s+(?=(?:casa|mi[oa]|tu[oa]|scuola|stazione|centro|piazza|parco|bar|chiesa)(?!\\p{L}))`, (m) => `vicino ${({ di: "a", della: "alla", del: "al", dello: "allo" } as Record<string, string>)[lower(m[2])]} `, "«Cerca de» es «vicino a»; «cerca» en italiano es «busca».");
  on(`${B}(devo|devi|deve|dobbiamo|dovete|devono)\\s+(?:che|di)(?=\\s+${INF}${E})`, (m) => (inf(m[2]) ? m[1] : undefined), "«Dovere» va pegado al infinitivo, sin «che» ni «di».");
  on(`(?<=${B}(?:molte|le|delle|due|tre)\\s+)ole${E}`, "onde", "Las olas del mar son «le onde».");
  on(`(?<!(?<!\\p{L})(?:fa|fanno|fare|faceva|mette|mettono|fatto)\\s+(?:molta\\s+|tanta\\s+)?)${B}paura\\s+(a|al|alla|allo|ai|agli|alle)(?=\\s+(\\p{L}+))`, (m) => (isInfinitive(lower(m[2])) ? undefined : `paura ${({ a: "di", al: "del", alla: "della", allo: "dello", ai: "dei", agli: "degli", alle: "delle" } as Record<string, string>)[lower(m[1])]}`), "«Tener miedo a» es «avere paura di».");
  on(`${B}(lo|la)(?=\\s+vogli(?:o|amo)\\s+(?:molto\\s+|tanto\\s+)?bene)`, (m) => (/lo/i.test(m[1]) ? "gli" : "le"), "«Querer a alguien» es «volere bene a»: «gli voglio bene» (a él), «le voglio bene» (a ella).");
  on(`(?<=${B}(?:il|la|lo|l['’]|mi[oa]|tu[oa])\\s*\\p{L}+\\s+)se(?=\\s+(?:scarica|rompe|chiude|apre|ferma|trova|vende|sente|accende|spegne|perde|muove|vede)${E})`, "si", "«Se» en italiano es la condición («se piove»). El pronombre es «si».");
  on(`${B}(sto|stai|sta|stiamo|stanno)(?=\\s+in\\s+(?:ritardo|anticipo|orario|vacanza)${E})`, (m) => ({ sto: "sono", stai: "sei", sta: "è", stiamo: "siamo", stanno: "sono" } as Record<string, string>)[lower(m[1])], "Se dice «essere in ritardo», «essere in vacanza».");
  on(`${B}(penso|credo|spero|pensiamo|crediamo|speriamo)\\s+che\\s+(ho|sono|posso|devo|faccio|vado|so|abbiamo|siamo|possiamo|dobbiamo)${E}`, (m) => { const h = hits(m[2]).find((x) => x.person === (/amo$/i.test(m[1]) ? 3 : 0)); return h && `${m[1]} di ${h.inf}`; }, "Si quien piensa y quien hace es la misma persona, va «di» + infinitivo: «penso di avere ragione».");
  on(`(?<=(?<!(?<!\\p{L})(?:che|se|lui|lei|perché)\\s+)${B}io\\s+(?:non\\s+)?)(vorrebbe|dovrebbe|potrebbe|farebbe|andrebbe)${E}`, (m) => conj(hits(m[1])[0]?.inf ?? "", 0, "condizionale"), "Con «io» el condicional termina en «-ei»: «io vorrei».");
  on(`${B}volere(i|sti|bbe|mmo)(?=\\s+(?:${INF}|un|una|il|la)${E})`, (m) => ({ i: "vorrei", sti: "vorresti", bbe: "vorrebbe", mmo: "vorremmo" } as Record<string, string>)[lower(m[1])], "«Volere» tiene raíz propia, «vorr-»: «vorrei». «Volerei» es de «volare».");
  on(`(?<!(?<!\\p{L})(?:mi|ti|ci|vi|si)\\s+)${B}(sono|sei|siamo|siete)\\s+dovut[oaie]\\s+(?=${INF}${E})`, (m) => { const v = verbs?.verbs.find((x) => x.inf === lower(m[2])); return v?.aux === "avere" ? `${TO_AVERE[lower(m[1])]} dovuto ` : undefined; }, "El auxiliar de «dovere» es el del verbo que sigue: «ho dovuto studiare», pero «sono dovuto andare».");
  if (taught("ERR_STARE_PER")) on(`${B}(sono|sei|siamo)(?=\\s+per\\s+${INF}${E})`, (m) => ({ sono: "sto", sei: "stai", siamo: "stiamo" } as Record<string, string>)[lower(m[1])], "«Estar por» es «stare per»: «sto per uscire».");
  if (taught("ERR_AVVERBI_PASSATO")) {
    on(`${B}tuttavia\\s+non(?=\\s+(?:ho|hai|ha|sono|abbiamo)\\s)`, "non", "«Todavía no» es «non… ancora»: «non ho ancora mangiato». «Tuttavia» es «sin embargo».");
    on(`${B}non\\s+(\\p{L}+)\\s+già(?=\\s+(?:il|la|in|a|al|di|qui|per)${E})`, (m) => (hits(m[1]).some((h) => h.tense === "presente") ? `non ${m[1]} più` : undefined), "«Ya no» es «non… più»; «già» es «ya» en frases afirmativas.");
  }
  if (taught("ERR_VOC_VORREI")) on(`(?<=^|[.!?]\\s*|(?<!\\p{L})io\\s+)voglio(?=\\s+(?:un|una|il|la|due|l['’]))`, "vorrei", "«Voglio» se entiende, pero suena a exigencia: para pedir va «vorrei».");
  // --- «Il libertà», «io legge», «tu parle».
  on(`${B}(il|lo|un|la|una)\\s+(\\p{L}+(?:tà|tù))${E}`, (m) => (noun(m[2])?.g === "f" && /^(?:il|lo|un)$/i.test(m[1]) ? (/^[aeiou]/i.test(m[2]) ? undefined : `${/^un/i.test(m[1]) ? "una" : "la"} ${m[2]}`) : undefined), "Las palabras en «-tà» son femeninas: «la libertà», «la città».");
  for (const m of text.matchAll(new RegExp(`(?<=^|[.!?,]\\s*|(?<!\\p{L})(?:e|ma)\\s)(io|tu|noi|voi|loro)\\s+(?:non\\s+)?(\\p{L}{3,})(?=\\s+(?:un|una|uno|il|la|lo|i|gli|le|l['’]|\\p{L}+(?:ese|ano))(?!\\p{L}))`, "giu"))) {
    const w = lower(m[2]), who = ["io", "tu", "", "noi", "voi", "loro"].indexOf(lower(m[1])), stem = w.replace(/i?[oaie]$|iamo$|[aei]te$|[aoe]no$/, ""), known = verbs ? verbIndex(verbs).get(w) : undefined;
    const v = known?.[0]?.inf ?? (hits(w).length ? undefined : ["are", "ere", "ire"].map((e) => stem + e).find((x) => verbs?.verbs.some((y) => y.inf === x))), g = v && !hits(w).some((h) => h.person === who) ? conj(v, who, (known?.[0]?.tense as AnyTense | undefined) ?? "presente") : undefined;
    if (g && g !== w) put(m.index + m[0].length - m[2].length, m[2], g, `Con «${lower(m[1])}» va esa forma de «${v}».`);
  }
  // --- «I miei fratelli sono alto e simpatico»: cada adjetivo concuerda con el sujeto.
  for (const m of text.matchAll(/(?<=^|[.!?…]\s*|(?<!\p{L})(?:e|ma)\s)((?:il|lo|la|i|gli|le|l['’]|un|una|quest[oaei])\s*)?((?:mi[oae]|miei|tu[oae]|tuoi|su[oae]|suoi|nostr[oaie])\s+)?(\p{L}+)\s+(?:non\s+)?(è|sono|era|erano)\s+((?:(?:molto|così|troppo|tanto|davvero|sempre|più|anche)\s+)?\p{L}+(?:(?:\s*,\s*|\s+e\s+)(?:(?:molto|così|anche)\s+)?\p{L}+)*)(?=\s*(?:[.!?…]|$)|\s*,|\s+ma\s)/giu)) {
    const n = noun(m[3]);
    if ((!m[1] && !m[2]) || !n?.n || (n.n === "p") !== /^(?:sono|erano)$/i.test(m[4])) continue;
    let at = m.index + m[0].length - m[5].length;
    for (const part of m[5].split(/(\s*,\s*|\s+e\s+)/iu)) {
      const w = /\p{L}+$/u.exec(part)?.[0] ?? "", a = adjOf(w), here = at + part.length - w.length;
      at += part.length;
      if (!w || a?.kind !== "A" || !/^(?:alt|bass|simpatic|antipatic|bell|brutt|bianc|ner|ross|giall|grand|piccol|grass|magr|bion|brun|timid|allegr|seri|brav|buon|cattiv|nuov|vecchi|giovan|intelligent|gentil|lung|cort|stanc|content|trist|felic|malat|italian|spagnol|car|curios|gelos|generos|pigr|divertent|noios|elegant|fort|tranquill|dolc|veloc|sporc|pulit|biond|mor|celest|grig|azzurr|verd|marron)/.test(w)) continue;
      if ((!a.g || a.g === n.g) && (!a.n || a.n === n.n)) continue;
      const g = inflect(w, `A${n.g}${n.n}`);
      if (g && g !== w) put(here, w, g, `Va con «${m[3]}», que es ${n.g === "f" ? "femenino" : "masculino"}${n.n === "p" ? " plural" : ""}.`);
    }
  }
  on(`(?<=${B}(?:una|la|mia|tua|sua)\\s+(macchina|casa|borsa|porta|finestra|camicia|gonna|maglietta|giacca|penna|sedia|bici|bicicletta|cucina|camera)\\s+)(bianc|ner|ross|giall|nuov|vecchi|piccol|brutt|grigi|azzurr|ital?ian)o${E}`, (m) => `${m[2]}a`.replace("vecchia", "vecchia"), (m) => `Va con «${m[1]}», que es femenino.`);
  // --- «La gente chi abita qui», «il ragazzo con chi parli»: tras el nombre va «che» o «cui» (docs/loop/ronda-15-profesor.md, I4).
  on(`${B}chi(?=\\s+(?:non\\s+)?(?:(?:io|tu|lui|lei|noi|voi|loro)\\s+)?(?:${PRON}\\s+)?(\\p{L}+)[^.!?]*(.?))`, (m) => {
    const was = before(m), np = new RegExp(`(?:^|(\\p{L}+)\\s+|[^\\p{L}])((?:il|lo|la|i|gli|le|un|uno|una|quest[oaei]|quel|quell[oaei]|quei|quegli|(?:mi|tu|su|nostr|vostr)[oaie]|miei|tuoi|suoi|del|dello|della|dei|degli|delle)\\s+|(?:l|un|quell|dell)['’]\\s?)(?:(?:mi|tu|su|nostr|vostr)[oaie]\\s+)?(\\p{L}+)\\s+$`, "iu").exec(was);
    if (!np || m[2] === "?" || !noun(np[3]) || !hits(m[1]).length) return undefined;
    // «Racconta a mia madre chi hai visto», «non chiedo il nome chi…»: ahí «chi» pregunta. «Vince il premio chi arriva primo»: es quien lo gana.
    if (/^(?:a|ad)$/i.test(np[1] ?? "") || /(?<!\p{L})(?:chied\p{L}+|chiest\p{L}|domand\p{L}+|dimmi|di[cr]\p{L}+|detto|so|sai|sa|sappiamo|sapete|sanno|sapere)(?!\p{L})/iu.test(was)) return undefined;
    const verb = np[1] && hits(np[1]).some((h) => h.person === 2) && !/^(?:è|era|sarà|c['’]è)$/i.test(np[1]), lead = was.slice(0, np.index).trimEnd();
    return verb && /(?:^|[.!?,;:]|(?<!\p{L})(?:non|e|ma|che))$/iu.test(lead) ? undefined : "che";
  }, "Para unir un nombre con lo que sigue («la gente que vive aquí») va «che». «Chi» es «quien» o «quién».");
  on(`(?<=${B}(?:il|lo|la|un|una|quel|quella|[lL]['’]|un['’])\\s?(?:mi[oa]\\s+)?(?:ragazz[oa]|amic[oa]|uomo|donna|person[ae]|signor[ea]|collega|bambin[oa]|professor[ea]|professoressa|compagn[oa]|cugin[oa])\\s+)(con|di|a)\\s+chi(?=\\s+(?:${PRON}\\s+)?(\\p{L}+))`, (m) => (hits(m[2]).some((h) => h.person !== 2) || /^(?:è|ha|vive|parla|lavora|esce|sta)$/i.test(m[2]) ? `${m[1]} cui` : undefined), "Tras una preposición, «quien» o «el que» es «cui»: «il ragazzo con cui parli».");
  on(`(?<=${B}quest[oa]\\s+(?:non\\s+)?è\\s+)che(?=\\s+(?:${PRON}\\s+)?(\\p{L}+))`, (m) => (hits(m[1]).length ? "quello che" : undefined), "«Lo que» son dos palabras: «quello che» o «ciò che».");
  // «Sono in ritraso», «Parighi», «vado in il cinema» (docs/loop/ronda-15-profesor.md, I2 y menores 6 y 14).
  // «Sara da lezioni», «mi da fastidio»: el verbo lleva acento (docs/loop/ronda-16-principiante.md, menor 6).
  on(`(?<=${B}(?:mi|ti|ci|vi|gli)\\s+)da${E}`, "dà", DA);
  on(`(?<=(?:^|[.!?]\\s+)(?:non\\s+)?(?:Lui|Lei|(?:mi[oa]|tu[oa]|su[oa]|Il|La)\\s+(?:mi[oa]\\s+|tu[oa]\\s+|su[oa]\\s+)?\\p{Ll}+|${PEOPLE})\\s+(?:non\\s+)?)da(?=\\s+(?:(?:il|lo|la|i|gli|le)\\s|(?:un|uno|una)\\s+(?!${TIME}|po|parte|lato|punto|momento|pezzo|paese|citt)|(?:lezioni|consigli|fastidio|retta|ragione|importanza)${E}))`, "dà", DA, "gu");
  on(`${B}in(?=\\s+(?:me|te|lui|lei|noi|voi|loro)\\s+(?:non\\s+)?(?:piac|manc)\\p{L}+)`, "a", "A quién le gusta o le falta algo va con «a»: «a me piace», «a te manca».");
  on(`${B}(?:ritras|retras)o${E}`, "ritardo", "«Retraso» es «ritardo».");
  for (const [bad, good] of [["Parighi", "Parigi"], ["Luighi", "Luigi"], ["Perughia", "Perugia"], ["Norveghia", "Norvegia"], ["Ghermania", "Germania"], ["Belghio", "Belgio"], ["Ghenova", "Genova"], ["Franchia", "Francia"], ["Grechia", "Grecia"], ["Sichilia", "Sicilia"]]) on(`${B}${bad}${E}`, good, "Se escribe sin «h»: con ella sonaría «gui», «gue», «qui» o «que».");
  on(`(?<=${B}(?:vad[oa]|vai|va|andiamo|andate|vanno|andare|andat[oaie]|andav\\p{L}+|andr\\p{L}+)\\s+(?:(?:sempre|spesso|anche|poi|domani|oggi)\\s+)?)in\\s+il(?=\\s+(?:cinema|mare|bar|ristorante|supermercato|mercato|parco|lavoro|museo|concerto|mercato|lago)${E})`, "al", "Con «andare», a estos lugares se va con «a»: «al cinema», «al bar».");
  // --- Concordancia y orden dentro del grupo.
  on(`${B}(un|una)\\s+(nera?|rossa|bianca|verde|blu|gialla|grigia|marrone|nero|rosso|bianco|giallo|grigio)\\s+(\\p{L}+)`, (m) => (noun(m[3])?.n === "s" && !adjOf(lower(m[3])) ? `${m[1]} ${m[3]} ${m[2]}` : undefined), "El color va detrás de la cosa: «una borsa nera».");
  on(`${B}un\\s+(\\p{L}+)(?=\\s*(?:[.,!?…]|$)|\\s+(?:e|per|con|al)${E})`, (m) => { const n = noun(m[1]); if (n?.n !== "p" || hits(m[1]).length > 0) return undefined; const one = inflect(lower(m[1]), n.g === "m" ? "Ms" : "Fs"); return one && n.g === "m" ? `un ${one}` : undefined; }, "Es uno solo: va en singular.");
  on(`${B}un[ie]\\s+(\\p{L}+)`, (m) => { const n = noun(m[1]); return n?.n === "p" ? `${n.g === "f" ? "delle" : /^(?:s[^aeiou]|z|gn|ps|[aeiou])/i.test(m[1]) ? "degli" : "dei"} ${m[1]}` : undefined; }, "«Unos» y «unas» no se dicen con «un»: son «dei», «degli», «delle».");
  on(`(?<=${B}(?:\\d+|\\p{L}+)\\s+)eur[is]${E}`, "euro", "«Euro» no cambia en plural: venti euro.");
  on(`${B}i\\s+(diti|bracci|labbri|uovi|ossi)(?=\\s*(?:[.,!?…]|$)|\\s+(?:e|sono|mi)${E})`, (m) => `le ${({ diti: "dita", bracci: "braccia", labbri: "labbra", uovi: "uova", ossi: "ossa" } as Record<string, string>)[lower(m[1])]}`, "Algunas partes del cuerpo son masculinas en singular y femeninas en plural: il dito, le dita.");
  on(`${B}(?:la|una|le)\\s+(sistema|problema|programma|tema|clima|panorama|diploma)(?!\\p{L}|\\s+(?:il|lo|la|i|gli|le|tutto)\\s)`, (m) => `${/^una/i.test(m[0]) ? "un" : "il"} ${m[1]}`, "Las palabras en «-ma» que vienen del griego son masculinas, igual que en español: «il problema».");
  on(`${B}la\\s+amore${E}`, "l'amore", "«Amore» es masculino, y delante de vocal el artículo es «l'».");
  on(`${B}la\\s+sale(?=\\s*(?:[.,!?…]|$)|\\s+(?:e|nella|nell['’]|sulla|nel|è)(?!\\p{L}))`, "il sale", "«Sale» es masculino en italiano.");
  on(`${B}fa\\s+(sole|nuvole|calore)${E}`, (m) => ({ sole: "c'è il sole", nuvole: "è nuvoloso", calore: "fa caldo" } as Record<string, string>)[lower(m[1])], (m) => (/calore/i.test(m[1]) ? "El calor del tiempo es «caldo»." : "Con el sol y las nubes no va «fare»: «c'è il sole», «è nuvoloso»."));
  on(`${B}(quest[oa]\\s+è)\\s+(mi[oa]|tu[oa]|su[oa])\\s+(?=(\\p{Ll}+))`, (m) => (isKin(m[3]) || noun(m[3])?.n !== "s" || /^(?:dovere|diritto|responsabilità|colpa|intenzione|abitudine)$/i.test(m[3]) ? undefined : `${m[1]} ${/a$/i.test(m[2]) ? "la" : "il"} ${m[2]} `), "Delante de «mio», «tuo», «suo» va el artículo; solo se quita con un familiar.");
  on(`${B}qualche\\s+(\\p{L}+)`, (m) => { const n = noun(m[1]); const one = n?.n === "p" ? inflect(lower(m[1]), n.g === "m" ? "Ms" : "Fs") : undefined; return one && `qualche ${one}`; }, "«Qualche» va siempre con el singular, aunque sean varios: «qualche libro».");
  on(`${B}(qualcun[aei]|qualcuno)\\s+(\\p{L}+)`, (m) => { const n = noun(m[2]); return !n || (hits(m[2]).length && !/^(?:amic|libri$|amiche$)/i.test(m[2])) || (adjOf(lower(m[2])) && !/^amic/i.test(m[2])) ? undefined : n.n === "p" ? `alcun${n.g === "f" ? "e" : "i"} ${m[2]}` : `qualche ${m[2]}`; }, "Con un nombre va «qualche» + singular o «alcuni / alcune» + plural; «qualcuno» es «alguien».");
  on(`${B}qualcosa\\s+(\\p{L}+a)${E}`, (m) => { const a = adjOf(lower(m[1])); return a?.kind === "A" && a.g === "f" && !hits(m[1]).length && !/^(?:prima|sola|stessa|propria|vera)$/i.test(m[1]) ? `qualcosa di ${lower(m[1]).slice(0, -1)}o` : undefined; }, "«Algo bueno» es «qualcosa di buono»: con «di» y en masculino.");
  on(`(?<!(?<!\\p{L})(?:sono|siamo|siete|erano|in|diventati)\\s+)${B}(molto|poco|tanto|troppo|quanto)\\s+(\\p{L}+)`, (m) => { const n = noun(m[2]), w = lower(m[2]); return n?.n === "p" && (!hits(w).length || /^(?:libri|gatti|giochi|film)$/.test(w)) && (!adjOf(w) || /^(?:amici|amiche)$/.test(w)) && !/^(?:volentieri|bene|male|ore)$/.test(w) ? `${({ molto: ["molti", "molte"], poco: ["pochi", "poche"], tanto: ["tanti", "tante"], troppo: ["troppi", "troppe"], quanto: ["quanti", "quante"] } as Record<string, string[]>)[lower(m[1])][n.g === "f" ? 1 : 0]} ${m[2]}` : undefined; }, "Delante de una cosa, concuerda con ella: «molti libri», «quanti anni».");
  // Los calcos de la ronda 17 (docs/loop/ronda-17-profesor.md): «durante due mesi», «ho studiato da due anni», «come avevo fretta», «incontrato con lei».
  const MANY = "(?:un|una|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|dodici|quindici|venti|trenta|molt[ie]|tant[ie]|poch[ie]|\\d+)\\s+|un['’]\\s?", SPAN = "(?:second[oi]|minut[oi]|or[ae]|giorn[oi]|settiman[ae]|mes[ei]|ann[oi])";
  on(`${B}durante(?=\\s+(?:${MANY})${SPAN}${E}(?!\\s+(?:di|del|della)${E}))`, "per", "«Durante» va con un hecho («durante la cena»). Con una cantidad de tiempo va «per»: «per due mesi».");
  on(`(?<!(?<!\\p{L})(?:non|mai|l['’])\\s*)${B}(ho|hai|ha|abbiamo|avete|hanno)\\s+(studiato|lavorato|abitato|vissuto|imparato)(?=(?:\\s+(?!(?:e|ma|poi|che)${E})\\p{L}+){0,3}\\s+da\\s+(?:${MANY})(?:settiman[ae]|mes[ei]|ann[oi])${E}(?!\\s+(?:fa|prima)))`, (m) => { const v = conjugate(lower(m[2]).replace(/ato$/, "are").replace(/vissuto/, "vivere"), `p${["ho", "hai", "ha", "abbiamo", "avete", "hanno"].indexOf(lower(m[1]))}`); return v && lower(v); }, "Lo que empezó antes y todavía sigue va en presente: «studio italiano da due anni».");
  on(`(?<=^|[.!?]\\s*)come(?=\\s+(?:non\\s+)?(?:avev(?:o|i|a|amo|ano)\\s+(?:molt[oa]\\s+|tant[oa]\\s+)?(?:fame|sete|sonno|fretta|paura|freddo|caldo)|(?:ero|era|eravamo|erano)\\s+(?:molto\\s+|così\\s+)?(?:stanc|malat|tardi|in ritardo|pront|sol)[\\p{L}]*)[^.!?]*,)`, "siccome", "«Como», cuando da la razón al principio, es «siccome». «Come» es «cómo», o «como» al comparar.");
  on(`(?<=${B}(?:ho|hai|ha|abbiamo|avete|hanno)\\s+(?:gi[àa]\\s+|anche\\s+)?)(incontrat[oaie])\\s+con(?=\\s+(?:\\p{Lu}|(?:me|te|lui|lei|noi|voi|loro|un|una|il|la|i|le|gli)${E}))`, (m) => lower(m[1]), "«Encontrarse con» alguien es «incontrare» a alguien, sin preposición: «ho incontrato Maria», «l'ho incontrata».", "giu");
  on(`(?<=${B}(?:assum\\p{L}+|assunt[oaie]|licenzi\\p{L}+)\\s+)a\\s+(un|uno|una|due|tre)${E}`, (m) => lower(m[1]), "En italiano no hay «a» personal: «assumere un avvocato».");
  on(`${B}(sono|sei|è|siamo|siete)\\s+stat[oaie]\\s+((?:andat|venut|arrivat|partit|uscit|entrat|tornat|nat|rimast|cadut)[oaie])${E}`, (m) => `${lower(m[1])} ${lower(m[2])}`, "Sobra «stato»: el pasado de este verbo es solo «essere» más el participio: «è andato».");
  // «Mi io chiamo Ana», «Non io capisco»: el sujeto va delante de todo (docs/loop/ronda-18-disenador.md, G1). «Non io, ma lui» sí se dice.
  on(`${B}(non|mi|ti|si|ci|vi)\\s+(io|tu|lui|lei|noi|voi)\\s+(?!(?:ma|e|o|a|che|sol[oa])${E})(\\p{L}+)`, (m) => (hits(m[3]).length ? `${lower(m[2])} ${lower(m[1])} ${lower(m[3])}` : undefined), "El sujeto va delante, antes de «non» y del pronombre: «io mi chiamo», «io non capisco».");
  on(`${B}in\\s+(dove|dov['’]è)${E}`, (m) => m[1], "«Dónde» y «en dónde» se dicen solo «dove»: sin «in».");
  on(`${B}(voliamo|volliamo)\\s+(?=(?:non\\s+)?\\p{L}+(?:re|rsi|rlo|rla)${E})`, () => "vogliamo ", (m) => (m[1].toLowerCase() === "voliamo" ? "«Voliamo» es de «volare» (volar). «Queremos» es «vogliamo»." : "«Queremos» es «vogliamo»."));
  // «Vorrei di pane»: «algo de» es «di» con el artículo (docs/loop/ronda-17-profesor.md, menor 12).
  on(`(?<=${B}(?:vorrei|vorremmo|voglio|vogliamo|vuoi|prendo|prendiamo|compro|compriamo|bevo|beviamo)\\s+)di\\s+(?=(\\p{Ll}+))`, (m) => { const w = lower(m[1]), n = noun(w); return !n || hits(w).length || inf(w) || adjOf(w) || /^(?:tutto|più|meno|meglio|solito|nuovo|nascosto|corsa|fretta|colpo|cuore|persona|sera|mattina|notte|giorno|domenica|lunedì|martedì|mercoledì|giovedì|venerdì|sabato)$/.test(w) ? undefined : `${n.n === "p" ? (n.g === "f" ? "delle" : /^(?:s[^aeiou]|z|gn|ps|[aeiou])/.test(w) ? "degli" : "dei") : /^h?[aeiouàè]/.test(w) ? "dell'" : n.g === "f" ? "della" : /^(?:s[^aeiou]|z|gn|ps)/.test(w) ? "dello" : "del"}${n.n !== "p" && /^h?[aeiouàè]/.test(w) ? "" : " "}`; }, "«Algo de» es «di» con el artículo pegado: «del pane», «della frutta», «dell'acqua».");
  on(`${B}molta\\s+(amici|soldi)${E}`, (m) => `molti ${m[1]}`, (m) => `«${m[1]}» es masculino plural.`);
  on(`(?<=(?<!(?<!\\p{L})c[ie]['’]?\\s?)${B}(?:sono|sei|è|siamo|siete|ero|era|sembra)\\s+)(molt|tant)([aie])(?=\\s+(\\p{L}+))`, (m) => { const a = adjOf(lower(m[3])); return a?.kind === "A" && (!noun(m[3]) || /^(?:simpatic|antipatic|stanc|timid|malat|pover|ricc|vecchi|giovan|content|stupid|dolc|sol)[oaihe]{1,2}$/i.test(m[3])) ? `${m[1]}o` : undefined; }, "Delante de un adjetivo, «molto» no cambia: «molto stanca».");
  on(`(?<=${B}\\p{Ll}+\\s+)(${NAME})${E}`, (m) => ((NATIONS.test(m[1]) || DATES.test(m[1])) && !/^(?:Argentina|Svizzera|Arabi\p{L}*)$/u.test(m[1]) && !/(?:[«"“(]|\p{Lu}\p{Ll}+)\s*$/u.test(before(m)) ? lower(m[1]) : undefined), "Los días, los meses, los idiomas y las nacionalidades van con minúscula, igual que en español.", "gu");
  return out;
}
