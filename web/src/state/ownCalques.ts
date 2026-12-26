import { adjOf, conjugate, isInfinitive, nounOf, tagsOf } from "./lexicon";
import type { Rule } from "./ownRules";

/**
 * Los errores que cada lección enseña a evitar y que «Ahora tú» dejaba pasar en silencio. Salen de escribir ahí las opciones falsas de los ejercicios
 * de todas las lecciones: 934 pasaban sin aviso (docs/loop/ronda-23.md, barrido). `ownCalques` son los que nunca son italiano; `lessonCalques`,
 * los que fuera de su lección podrían ser otra cosa («se parla greco» es «si habla griego»). Barrido contra 150.000 frases reales de Tatoeba.
 */
const lower = (s: string) => s.toLowerCase();
const cap = (bad: string, good: string) => (/^\p{Lu}/u.test(bad) ? good[0].toUpperCase() + good.slice(1) : good);
const S = "(?<![\\p{L}'’])", E = "(?![\\p{L}'’])", START = "(?<=^|[.!?;:]\\s*|[«\"“]\\s*)", END = "(?=\\s*(?:[.,;!?»\"”]|$))";
const NUM = "(?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici)", TIME = "(?:un['’]ora|mezz['’]ora|(?:un[ao]?|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|quindici|venti|trenta)\\s+(?:minut[oi]|or[ae]|giorn[oi]|settiman[ae]|mes[ei]|ann[oi]))";
const PEOPLE = "(?:ragazz[oaie]|uomo|uomini|donn[ae]|signor[aie]?|amic[oai]|amiche|vicin[oaie]|padre|madre|fratell[oi]|sorell[ae]|figli[oae]?|genitori|nonn[oaie]|zi[oaie]|marito|moglie|cugin[oaie]|famiglia|professor[ei]|professoress[ae]|medico|dottor[ei]|person[ae]|bambin[oaie])";
const PRON: Record<string, string> = { io: "me", tu: "te" }, REFL: Record<string, string> = { me: "mi", te: "ti", se: "si" };
const ESSERE: Record<string, string> = { ho: "sono", hai: "sei", ha: "è", abbiamo: "siamo", avete: "siete", hanno: "sono" }, AVERE: Record<string, string> = { sono: "ho", sei: "hai", "è": "ha", siamo: "abbiamo", siete: "avete" };
const FARE: Record<string, string> = { metto: "faccio", metti: "fai", mette: "fa", mettiamo: "facciamo", mettete: "fate", mettono: "fanno", mettere: "fare", do: "faccio", dai: "fai", "dà": "fa", diamo: "facciamo", date: "fate", danno: "fanno", dare: "fare", dato: "fatto" };
const RENDERE: Record<string, string> = { do: "rendo", dai: "rendi", "dà": "rende", diamo: "rendiamo", date: "rendete", danno: "rendono", dato: "reso" };
const SAPERE: Record<string, string> = { conosco: "so", conosci: "sai", conosce: "sa", conosciamo: "sappiamo", conoscete: "sapete", conoscono: "sanno", conoscevo: "sapevo", conoscevi: "sapevi", conosceva: "sapeva", conoscevamo: "sapevamo", conoscevate: "sapevate", conoscevano: "sapevano" };
const CONOSCERE: Record<string, string> = { so: "conosco", sai: "conosci", sappiamo: "conosciamo", sapete: "conoscete" };
const ARTICLES: Record<string, string> = { del: "il", dello: "lo", della: "la", dell: "l'", dei: "i", degli: "gli", delle: "le" }, WITH_A: Record<string, string> = { del: "al", dello: "allo", della: "alla", dell: "all'", dei: "ai", degli: "agli", delle: "alle", nel: "al", nello: "allo", nella: "alla", nell: "all'", nei: "ai", negli: "agli", nelle: "alle", in: "a", di: "a" };
/** Las formas que el diccionario no trae por ser irregulares. */
const SUBJ: Record<string, string> = { sia: "sarà", siate: "sarete", siano: "saranno", sappia: "saprà", sappiate: "saprete", sappiano: "sapranno", abbia: "avrà", abbiate: "avrete", abbiano: "avranno", possa: "potrà", possiate: "potrete", possano: "potranno", dobbiate: "dovrete", debba: "dovrà", debbano: "dovranno", voglia: "vorrà", vogliate: "vorrete", vogliano: "vorranno", vada: "andrà", andiate: "andrete", vadano: "andranno", venga: "verrà", veniate: "verrete", vengano: "verranno", veda: "vedrà", vediate: "vedrete", vedano: "vedranno", faccia: "farà", facciate: "farete", facciano: "faranno", stia: "starà", stiate: "starete", dica: "dirà", diciate: "direte" };
const AFTER_CHE: Record<string, string> = { "è": "sia", ha: "abbia", vuole: "voglia", deve: "debba", viene: "venga", sta: "stia", sono: "siano", hanno: "abbiano", "può": "possa", va: "vada", fa: "faccia" };
const is = (w: string, ...tags: string[]) => tagsOf(w).some((t) => tags.includes(t));
const present3 = (w: string) => is(w, "p2", "p5") || /^(?:può|possono|deve|devono|fa|fanno|dice|dicono|vuole|sta|stanno|va|vanno)$/.test(w);
const feminine = (w: string) => nounOf(w)?.g === "f" && nounOf(w)?.n === "s";
/** Presente de los irregulares (y «vivere», que el diccionario trae como adjetivo): io, tu, lui, noi, voi, loro. */
const IRREGULAR: string[][] = ["faccio fai fa facciamo fate fanno", "vado vai va andiamo andate vanno", "do dai dà diamo date danno", "sto stai sta stiamo state stanno", "ho hai ha abbiamo avete hanno", "sono sei è siamo siete sono", "dico dici dice diciamo dite dicono", "vengo vieni viene veniamo venite vengono", "voglio vuoi vuole vogliamo volete vogliono", "posso puoi può possiamo potete possono", "devo devi deve dobbiamo dovete devono", "vivo vivi vive viviamo vivete vivono", "ero eri era eravamo eravate erano"].map((r) => r.split(" "));
/** Escritas como suenan o con la terminación española, también al empezar la frase. */
const SPELT: Record<string, string> = { voliono: "vogliono", volliono: "vogliono", bisonia: "bisogna", "bisoña": "bisogna", "facerò": "farò", facerai: "farai", "facerà": "farà", avebamo: "avevamo", rieshe: "riesce", conoshete: "conoscete", capishe: "capisce", datime: "datemi", ametto: "ammetto", stannote: "stanotte", stanote: "stanotte", cappelo: "cappello", giocatolo: "giocattolo", ombrelo: "ombrello", gioieli: "gioielli", giapone: "Giappone", giaponne: "Giappone", svecia: "Svezia", svesia: "Svezia" };
const NOT_WITH: Record<string, string> = { fallo: "farlo", dillo: "dirlo", dammi: "darmi", dimmi: "dirmi", fammi: "farmi", dammelo: "darmelo", dimmelo: "dirmelo", dagli: "dargli", digli: "dirgli" };
/** Los que se conjugan con «mi, ti, si»: «lui se rade» no puede ser «si se afeita» sin coma. */
const REFLEXIVE = "(?:svegli|alz|lav|vest|chiam|sent|sied|ricord|arrabbi|spos|ferm|pettin|rad|annoi|divert|addorment|prepar|ripos|preoccup|accorg|trasfer|innamor)\\p{L}+";

function collector(text: string) {
  const out: Rule[] = [];
  const add = (start: number, bad: string, good: string, why: string) => { if (good && !out.some((o) => o.start < start + bad.length && start < o.start + o.bad.length)) out.push({ start, bad, good: cap(bad, good), why }); };
  const all = (s: string, flags = "dgiu") => [...text.matchAll(new RegExp(s, flags))];
  /** Donde empieza el grupo n. */
  const at = (m: RegExpMatchArray, n: number) => (m as RegExpMatchArray & { indices: [number, number][] }).indices[n][0];
  return { out, add, all, at };
}

/** Nunca son italiano, en ninguna lección. */
export function ownCalques(text: string): Rule[] {
  const { out, add, all, at } = collector(text);
  for (const m of all(`${S}(os)(?=\\s+\\p{Ll})`, "dgu")) add(at(m, 1), m[1], "vi", "«Os» es español: el pronombre de «voi» es «vi».");
  for (const m of all(`${S}come\\s+(se)\\s+(\\p{L}+)`)) if (present3(lower(m[2]))) add(at(m, 1), m[1], "si", "El pronombre de «lui», «lei» y «loro» es «si». «Se» es el «si» de condición.");
  for (const m of all(`(?:${START}|${S}(?:che|e)\\s+)(?:lui|lei|loro|(?:mia|tua|sua|mio|tuo|suo|il|la|un|una|questo|questa)\\s+\\p{L}+)\\s+(?:non\\s+)?(se)\\s+${REFLEXIVE}`)) add(at(m, 1), m[1], "si", "El pronombre de «lui», «lei» y «loro» es «si». «Se» es el «si» de condición.");
  for (const m of all(`${START}\\p{Lu}\\p{Ll}+\\s+(?:non\\s+)?(se)\\s+${REFLEXIVE}`, "dgu")) if (!/^(?:Anche|Non|Solo|Ma|Chiedi|Dimmi|Vedi|Guarda|So|Poi|Mai|Che)/.test(m[0])) add(at(m, 1), m[1], "si", "El pronombre de «lui», «lei» y «loro» es «si». «Se» es el «si» de condición.");
  for (const m of all(`${S}(come|quanto|perché|quando|dove)\\s+(me|te)\\s+(\\p{L}+)`)) if (is(lower(m[3]), ...(/^come$/i.test(m[1]) ? ["p1"] : ["p0", "p1", "p2", "p5"])) && !nounOf(lower(m[3])) && !/^(?:lo|la|li|le|ne)$/i.test(m[3])) add(at(m, 2), m[2], REFL[lower(m[2])], `Delante del verbo va «${REFL[lower(m[2])]}»; «${lower(m[2])}» va detrás o con preposición.`);
  // «A io piace», «dietro di tu», «penso a io».
  for (const m of all(`${S}(a|di|da|con|per|in|senza|tra|fra|contro|verso)\\s+(io|tu)${E}`)) {
    if (lower(m[2]) === "tu" && (/^\s+per\s+tu(?!\p{L})/iu.test(text.slice(m.index + m[0].length)) || (lower(m[1]) === "per" && /(?<!\p{L})tu\s+$/iu.test(text.slice(0, m.index))))) continue;   // «a tu per tu»
    add(m.index, m[0], `${m[1]} ${PRON[lower(m[2])]}`, `Después de una preposición va «${PRON[lower(m[2])]}», no «${lower(m[2])}».`);
  }
  // «Si ha svegliata», «ci abbiamo baciati», «mi ho alzato».
  for (const m of all(`${S}(mi\\s+ho|ti\\s+hai|vi\\s+avete|si\\s+ha|si\\s+hanno|ci\\s+abbiamo)\\s+(?:(?:già|mai|sempre|appena|anche)\\s+)?(\\p{L}*[aiu]t[oaie]|mess[oaie]|pers[oaie]|sedut[oaie])${E}`)) {
    const [pron, aux] = m[1].split(/\s+/), w = lower(m[2]);
    if (/^(?:ci|vi)$/i.test(pron) && !/i$|e$/.test(w)) continue;   // «ci abbiamo pensato»: ahí «ci» es «en eso»
    if (!is(w, "Pms", "Pfs", "Pmp", "Pfp")) continue;
    add(m.index, m[1], `${pron} ${ESSERE[lower(aux)]}`, "Con «mi, ti, si, ci, vi» el pasado va con «essere».");
  }
  for (const m of all(`${S}(n['’]ha)\\s+andat[oa]${E}`)) add(m.index, m[1], "n'è", "«Andarsene» hace el pasado con «essere».");
  // «Hai mai stato», «ha sempre stato»; «sei già cenato».
  for (const m of all(`${S}(ho|hai|ha|abbiamo|avete|hanno)\\s+(?:già|mai|sempre|ancora|anche|solo|appena|spesso)\\s+stat[oaie]${E}`)) add(m.index, m[1], ESSERE[lower(m[1])], "«Stato» va con «essere».");
  for (const m of all(`${S}(sono|sei|è|siamo|siete)\\s+(?:(?:già|mai|ancora|sempre|appena)\\s+)?(?:cenat|pranzat|dormit|viaggiat|ballat|nuotat|telefonat|passeggiat|camminat)[oi]${E}`)) add(m.index, m[0], m[0].replace(/^\S+/, AVERE[lower(m[1])]).replace(/i$/, "o"), "Este verbo hace el pasado con «avere».");
  for (const m of all(`${S}(mi)\\s+sono\\s+rimast[oa]${E}`)) add(m.index, m[0], m[0].replace(/^mi\s+/i, ""), "«Quedarse» es «rimanere», sin «mi».");
  // «A no rompere», «potrei no andare», «che no lo sa».
  for (const m of all(`(?<=\\p{L}\\s+)(no)\\s+(\\p{L}+)`)) if (isInfinitive(lower(m[2])) && !nounOf(lower(m[2]))) add(at(m, 1), m[1], "non", "Delante de un verbo va «non»; «no» se usa solo, para responder.");
  for (const m of all(`${S}che\\s+(no)\\s+(\\p{L}+)`)) if (/^(?:lo|la|li|le|mi|ti|si|ci|è|sia|ho|hai|ha|hanno)$/i.test(m[2]) || (is(lower(m[2]), "p0", "p1", "p2", "p5") && !nounOf(lower(m[2])))) add(at(m, 1), m[1], "non", "Delante de un verbo va «non»; «no» se usa solo, para responder.");
  for (const m of all(`${S}(no)\\s+prima${END}`)) if (/,\s+$/.test(text.slice(0, m.index))) add(m.index, m[1], "non", "Para excluir algo va «non»: «non prima».");
  // «Per che sono verdi?», «sai per che».
  for (const m of all(`${S}(per\\s+che)(?=\\s+(?:il|lo|la|i|gli|le|un|una|quest[oaie]|quell[oaie]|nessuno|tutti|non|mi|ti|ci|si|io|tu|lui|lei|noi|voi|loro|è|sei|hai|sono|ha|fars[ei])${E}|\\s+l['’]|\\s*[.?!]|$)`)) add(m.index, m[1], "perché", "«Por qué» se escribe en una palabra: «perché».");
  for (const m of all(`${S}(perché\\s+che)${E}`)) add(m.index, m[1], "perché", "«Perché» ya lleva el «que»: no se añade otro «che».");
  for (const m of all(`${S}(nessuno)\\s+(\\p{Ll}+)`)) {
    const w = m[2], n = nounOf(w), next = /^\s+(\p{Ll}+)/u.exec(text.slice(m.index + m[0].length))?.[1];
    if (/^(?:s[^aeiou]|z|gn|ps|pn|x|y|i[aeou])/.test(w) || /^(?:bene|male|meno|più|poi|prima|dopo|mai|solo|stesso|vicino|intorno|attorno|contro|caso|oltre|certo|dentro|fuori|insieme|meglio|peggio|qui|escluso|eccetto|compreso|oggi|ieri|domani|stasera|adesso|ora)$/.test(w) || is(w, "p2", "p5", "i2", "r2", "f2", "s2", "c2")) continue;
    if (w === "altro" || (n?.g === "m" && n.n !== "p" && (!adjOf(w) || /^(?:posto|dubbio|cieco)$/.test(w))) || (w === "vero" && next && nounOf(next)?.g === "m")) add(m.index, m[1], cap(m[1], "nessun"), "Delante de una cosa se corta, como «un»; «nessuno» entero es «nadie» o va delante de s + consonante y z.");
  }
  // «Un'macchina», «un auto».
  for (const m of all(`${S}(un['’])\\s?((?![aeiouhàèéìòù])\\p{Ll}+)`)) if (feminine(lower(m[2]))) add(m.index, m[0], `una ${m[2]}`, "El apóstrofo va solo delante de vocal.");
  for (const m of all(`${S}(un)\\s+(auto|automobile|ottima|ultima|unica|altra|amica|idea|ora|opera|estate)${E}`)) add(m.index, m[0], `un'${m[2]}`, `«${m[2]}» es femenino: delante de vocal, «una» se escribe «un'».`);
  // La hora y las fechas.
  for (const m of all(`${S}(da)\\s+${NUM}\\s+alle\\s+${NUM}${E}`)) add(m.index, m[1], "dalle", "Las horas llevan artículo: «dalle nove alle cinque».");
  for (const m of all(`${S}(in)\\s+((?:1[5-9]|20)\\d\\d)${END}`)) add(m.index, m[1], "nel", "El año lleva artículo: «nel 2018».");
  for (const m of all(`${S}(?<!a\\s+)(che\\s+ore\\s+è)${E}`)) add(m.index, m[1], "che ore sono", "«Che ore» va con «sono»; «che ora», con «è».");
  for (const m of all(`(?:${START}|${S}(?:sai|sa|sapete|dimmi|dirmi|dica|mi dice)\\s+)(che\\s+ora\\s+sono)(?=\\s*(?:[?.!]|$)|\\s+a\\s+\\p{Lu})`)) add(at(m, 1), m[1], "che ora è", "«Che ora» va con «è»; «che ore», con «sono».");
  for (const m of all(`${S}(sono\\s+le\\s+una)${E}(?=\\s*(?:[.,!?]|$)|\\s+(?:e|meno|di)\\s)`)) add(m.index, m[1], "è l'una", "La una es una sola hora: «è l'una».");
  for (const m of all(`${S}(?:scors[oa])${E}`)) { const w = /(\p{L}+)\s+$/u.exec(text.slice(0, m.index))?.[1]?.toLowerCase(), next = /^\s+(\p{L}+)/u.exec(text.slice(m.index + m[0].length))?.[1]?.toLowerCase(), noun = [w, next].find((x) => x && /^(?:anno|mese|settimana|notte|estate|volta|weekend|lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica)$/.test(x)); if (!noun || /(?<!\p{L})fine\s+settimana\s+$/iu.test(text.slice(0, m.index))) continue;   // «il fine settimana scorso»
    const she = /^(?:settimana|notte|estate|volta|domenica)$/.test(noun), good = she ? "scorsa" : "scorso"; if (lower(m[0]) !== good) add(m.index, m[0], good, `«${noun[0].toUpperCase() + noun.slice(1)}» es ${she ? "femenino" : "masculino"}.`); }
  for (const m of all(`${S}(l['’]anno\\s+fa)${END}`)) add(m.index, m[1], "un anno fa", "«Hace un año» es «un anno fa»; «el año pasado», «l'anno scorso».");
  // «Stavo a punto di uscire»; «c'era che pagare».
  for (const m of all(`${S}st\\p{L}+\\s+(a\\s+punto\\s+di)\\s+\\p{L}+[aei]re${E}`)) add(at(m, 1), m[1], "per", "«Estar a punto de» es «stare per».");
  for (const m of all(`(?<!non\\s+)${S}(c['’]è|c['’]era|ci\\s+sarà)\\s+che\\s+(\\p{L}+)`)) if (isInfinitive(lower(m[2]))) add(m.index, m[0], `${/sarà/i.test(m[1]) ? "bisognerà" : /era/i.test(m[1]) ? "bisognava" : "bisogna"} ${m[2]}`, "«Hay que» no se dice con «c'è»: es «bisogna» + infinitivo.");
  for (const m of all(`${S}(st(?:o|ai|a|iamo|ate|anno|avo|avi|ava|avamo|avate|avano))\\s+(migliore|peggiore)${E}`)) add(m.index, m[0], `${m[1]} ${/^m/i.test(m[2]) ? "meglio" : "peggio"}`, "Con «stare» se dice «meglio» y «peggio», que son de «bene» y «male».");
  for (const m of all(`${S}(più\\s+(migliore|peggiore|migliori|peggiori))${E}`)) add(m.index, m[1], m[2], `«${m[2]}» ya lleva el «más».`);
  // «È il mi capo», «la su preferita».
  for (const m of all(`${S}(il|un|nel|dal|sul|la|una)\\s+(mi|tu|su)\\s+(\\p{Ll}+)`)) {
    const w = lower(m[3]), she = /a$/i.test(m[1]);
    if (/^(?:maggiore|minore|bemolle|diesis|e|per)$/.test(w) || !(nounOf(w) || adjOf(w)) || /^(?:mi|ti|si|ci|vi|lo|la)$/.test(w) || is(w, "s2", "p2")) continue;
    const stem = { mi: "mi", tu: "tu", su: "su" }[lower(m[2])]!; add(at(m, 2), m[2], stem + (she ? "a" : "o"), "En italiano el posesivo es siempre la forma entera: «mio, tuo, suo; mia, tua, sua».");
  }
  // Saber y conocer.
  for (const m of all(`${S}(so|sai|sappiamo|sapete)\\s+(?:molto\\s+bene\\s+|bene\\s+)?(?:(?:il|la|i|gli|le|l['’]|quest[oaie]|quel|quella)\\s*)?(?:(?:mi[oae]|miei|tu[oae]|tuoi|su[oae]|suoi|nostr[oaie]|vostr[oaie])\\s+)?${PEOPLE}(?=\\s*(?:[.,!?]|$)|\\s+(?:di|del|della|dell['’]|da)(?!\\p{L}))`)) if (/\s(?:il|la|i|gli|le|quest|quel|mi|tu|su|nostr|vostr)/i.test(m[0])) add(m.index, m[1], CONOSCERE[lower(m[1])], "Conocer a una persona es «conoscere»; «sapere» es saber algo.");
  for (const m of all(`${S}(?:[Hh]o|[Hh]ai|[Hh]a|[Aa]bbiamo|[Aa]vete|[Hh]anno)\\s+(saputo)\\s+(?:\\p{Lu}\\p{Ll}+(?!\\s+(?:che|di|dove|come))(?!\\p{L})|(?:il|la|i|gli|le|un|una)\\s+(?:mi[oae]\\s+|miei\\s+|tu[oae]\\s+|tuoi\\s+|su[oae]\\s+|suoi\\s+)?${PEOPLE}(?=\\s*[.,!?]|\\s+\\p{Ll}+[ae]n[ao]))`, "dgu")) add(at(m, 1), m[1], "conosciuto", "Conocer a una persona es «conoscere»; «sapere» es saber algo.");
  for (const m of all(`(?<!(?:mi|ti|si|ci|vi|lo|la|li|le|ne|che)\\s+)${S}(conosc(?:o|i|e|iamo|ete|ono|evo|evi|eva|evamo|evate|evano))\\s+(\\p{L}+)`)) if (SAPERE[lower(m[1])] && ((isInfinitive(lower(m[2])) && !nounOf(lower(m[2])) && !/^(?:dovere|potere|piacere|essere)$/i.test(m[2])) || (/^conoscev/i.test(m[1]) && /^(?:cosa|dove|come|quando|perché|se|quale)$/i.test(m[2])))) add(m.index, m[1], SAPERE[lower(m[1])], "Saber algo o saber hacer algo es «sapere»; «conoscere» es para personas y lugares.");
  // Frases hechas y preposiciones.
  for (const m of all(`${S}(dare|do|dai|dà|diamo|date|danno|dato)\\s+(?:una\\s+|un['’]altra\\s+)?passeggiat[ae]${E}`)) add(m.index, m[1], FARE[lower(m[1])], "«Dar un paseo» es «fare una passeggiata».");
  for (const m of all(`${S}(metto|metti|mette|mettiamo|mettete|mettono|mettere)\\s+(?:(?:più|molta|tanta|poca|la)\\s+)?attenzione${E}`)) add(m.index, m[1], FARE[lower(m[1])], "«Poner atención» es «fare attenzione».");
  for (const m of all(`${S}(?:mi|ti|si|ci|vi)\\s+(?:(?:sono|sei|è|siamo|siete)\\s+)?(do|dai|dà|diamo|date|danno|dato)\\s+conto${E}`)) add(at(m, 1), m[1], RENDERE[lower(m[1])], "«Darse cuenta» es «rendersi conto».");
  for (const m of all(`${S}(interessat[oaie])\\s+((?:nello|nella|nel|nei|negli|nelle)(?=\\s)|nell['’])`)) add(at(m, 2), m[2], WITH_A[lower(m[2]).replace(/['’]/, "")], "«Interesado en» es «interessato a».");
  for (const m of all(`${S}(cerc(?:o|hi|a|hiamo|ate|ano|ato|are|avo|ava)|smett(?:o|i|e|iamo|ete|ono|ere|endo)|smesso)\\s+(ad?)\\s+(\\p{L}+)`)) if (isInfinitive(lower(m[3])) && !nounOf(lower(m[3]))) add(at(m, 2), m[2], "di", `«${/^c/i.test(m[1]) ? "Cercare" : "Smettere"}» pide «di» delante de otro verbo.`);
  for (const m of all(`${S}sogn\\p{L}+\\s+(con)\\s+(\\p{L}+)`)) if (isInfinitive(lower(m[2]))) add(at(m, 1), m[1], "di", "«Soñar con» hacer algo es «sognare di».");
  for (const m of all(`(?<!\\bdi\\s+)${S}(sotto\\s+((?:dello|della|del)(?=\\s)|dell['’]))(?=\\s*\\p{L})`)) add(m.index, m[1], `sotto ${ARTICLES[lower(m[2]).replace(/['’]/, "")]}`, "«Debajo de» es «sotto», sin «di».");
  for (const m of all(`${S}(accanto\\s+(di|(?:dello|della|del|dei|degli|delle)(?=\\s)|dell['’]))(?=\\s*\\p{L})`)) add(m.index, m[1], `accanto ${WITH_A[lower(m[2]).replace(/['’]/, "")]}`, "«Al lado de» es «accanto a».");
  for (const m of all(`${S}(in\\s+mezzo\\s+(di|(?:dello|della|del|dei|degli|delle)(?=\\s)|dell['’]))(?=\\s*\\p{L})`)) add(m.index, m[1], `in mezzo ${WITH_A[lower(m[2]).replace(/['’]/, "")]}`, "«En medio de» es «in mezzo a».");
  for (const m of all(`${S}(vietato)\\s+(\\p{L}+[ae]ndo)${E}`)) { const inf = [m[2].replace(/ando$/i, "are"), m[2].replace(/endo$/i, "ere"), m[2].replace(/endo$/i, "ire")].find((x) => x !== m[2] && isInfinitive(lower(x))); if (inf) add(m.index, m[0], `${m[1]} ${inf}`, "Detrás de «vietato» va el infinitivo."); }
  // «Non ancora ho deciso»; «come va le cose», «come vano».
  for (const m of all(`${S}(non\\s+ancora\\s+(ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete))${E}`)) add(m.index, m[1], `non ${m[2]} ancora`, "«Ancora» va después de «ho» o «sono»: «non ho ancora…».");
  for (const m of all(`${START}(come\\s+(vano|va(?=\\s+(?:le|gli|i)\\s)))(?=\\s)`)) add(m.index, m[1], "come vanno", "Son varias cosas: «vanno», con dos enes.");
  // «Mi mancano la mia famiglia», «mi piacciono la Cina»: una sola cosa.
  for (const m of all(`(?:${START}|,\\s+)(?:(?:anche\\s+)?a\\s+(?:me|te|lui|lei|noi|voi|loro)\\s+)?(?:non\\s+)?(?:(?:mi|ti|gli|le|ci|vi)\\s+)?(piacciono|mancano)\\s+(?:(?:molto|davvero|tanto|anche)\\s+)?((?:il|lo|la|un|una|questo|questa|quel|quella|mio|mia|tuo|tua|suo|sua)\\s+|l['’]\\s?)(?:\\p{L}+\\s+){0,2}\\p{L}+${END}`)) {
    if (/(?<!\p{L})(?:e|ed|o|né|sacco|mondo|casino|mattina|sera|notte|domenica|sabato|weekend|pomeriggio|estate|inverno)(?!\p{L})/iu.test(m[0]) || /^\s*,/.test(text.slice(m.index + m[0].length))) continue;
    add(at(m, 1), m[1], /^p/i.test(m[1]) ? "piace" : "manca", `Es una sola cosa: «${/^p/i.test(m[1]) ? "piace" : "manca"}». Con varias, «${lower(m[1])}».`);
  }
  for (const m of all(`${S}(manca|piace)\\s+(?:(?:molto|davvero|tanto|ancora)\\s+)?(?:i|gli|le|due|tre|quattro|cinque)\\s+(\\p{L}+)`)) if (nounOf(lower(m[2]))?.n === "p" || adjOf(lower(m[2]))?.n === "p" || /^(?:miei|tuoi|suoi|mie|tue|sue|nostr[ie]|vostr[ie])$/i.test(m[2])) { const many = /^m/i.test(m[1]) ? "mancano" : "piacciono"; add(m.index, m[1], many, `Son varias cosas: «${many}».`); }
  for (const m of all(`${S}(piacciono|mancano)\\s+(?:questo|quello|ciò)${END}`)) add(m.index, m[1], /^p/i.test(m[1]) ? "piace" : "manca", "Es una sola cosa: el verbo va en singular.");
  // «Tu cantate», «voi vivi», «noi abito»: el sujeto y el verbo, pegados al empezar.
  for (const m of all(`(?:${START}|${S}(?:(?:ora|adesso|oggi),?)\\s+|${START}tutt[ie]\\s+)(io|tu|noi|voi|loro)\\s+(?:non\\s+)?(\\p{L}+)${E}`)) {
    const w = lower(m[2]), who = { io: 0, tu: 1, noi: 3, voi: 4, loro: 5 }[lower(m[1])]!, row = IRREGULAR.find((r) => r.includes(w));
    if (row && row[who] !== w && !/^(?:sai|dai|sei|sono|sta|da)$/.test(w) && !(who === 0 && w === "è")) { add(at(m, 2), m[2], row[who], `Con «${lower(m[1])}» es «${row[who]}».`); continue; }
    if (row || who === 5) continue;
    const tags = tagsOf(w), p = tags.filter((t) => /^p\d$/.test(t));
    if (!p.length || p.some((t) => t === "p2" || t === `p${who}`) || /^(?:sai|devi|vedi|guardi|scusi|dai|credo|penso|dico|spero|stesso|solo|tre|sei|vivo|stato)$/.test(w) || /ii$/.test(w) || (nounOf(w) && adjOf(w) && !/(?:ate|ete|ite)$/.test(w))) continue;
    if (nounOf(w) && new RegExp(`^[^.!?]*\\s(?:${who === 3 ? "\\p{L}+iamo" : who === 4 ? "\\p{L}+[aei]te" : who === 0 ? "\\p{L}+o" : "\\p{L}+i"})(?!\\p{L})`, "iu").test(text.slice(m.index + m[0].length))) continue;   // «noi figli abbiamo portato»
    const inf = tagsInf(w, p[0]), isc = inf && /^(cap|fin|pul|prefer|sped|costru|restitu|un|gest|ag|forn|guar|dimagr|spar|colp|chiar)ire$/.exec(inf), good = isc ? isc[1] + ["isco", "isci", "isce", "iamo", "ite", "iscono"][who] : inf && conjugate(inf, `p${who}`);
    if (good && good !== w) add(at(m, 2), m[2], good, `Con «${lower(m[1])}» es «${good}».`);
  }
  for (const m of all(`${S}loro\\s+(?:non\\s+)?(\\p{L}+[ae]n)${E}`)) if (is(lower(m[1]) + "o", "p5")) add(at(m, 1), m[1], `${lower(m[1])}o`, "Con «loro» el verbo termina en «-no».");
  for (const m of all(`${START}loro\\s+(?:non\\s+)?sono\\s+(\\p{L}+[aiu]t)o${E}`)) if (is(`${lower(m[1])}o`, "Pms")) add(at(m, 1), `${m[1]}o`, `${lower(m[1])}i`, "Con «essere», el participio concuerda: son varios.");
  // Escritura, «non fallo», «chiamame», «di ti calmare», «mai hai visto…?», «c'ha stato».
  for (const m of all(`${S}\\p{L}+${E}`)) if (Object.hasOwn(SPELT, lower(m[0]))) add(m.index, m[0], SPELT[lower(m[0])], "Así se escribe.");
  for (const m of all(`${START}non\\s+(\\p{L}+)${E}`)) if (Object.hasOwn(NOT_WITH, lower(m[1]))) add(at(m, 1), m[1], NOT_WITH[lower(m[1])], "A un amigo, con «non» va el infinitivo con el pronombre pegado.");
  for (const m of all(`${S}(chiam|aiut|parl|mand|aspett|ascolt|guard|lasci|port|prest|pass|mostr|spieg|raccont)ame${E}`)) add(m.index, m[0], `${lower(m[1])}ami`, "Pegado al verbo, el pronombre es «mi».");
  for (const m of all(`${S}(di|per|a|senza)\\s+(mi|ti|ci|vi|si|lo|li)\\s+(\\p{L}+[aei]re)${E}`)) if (isInfinitive(lower(m[3])) && !nounOf(lower(m[3])) && !(/^lo$/i.test(m[2]) && !/^di$/i.test(m[1]))) /* «per lo scrivere» es «por el escribir» */ add(m.index, m[0], `${m[1]} ${lower(m[3]).slice(0, -1)}${lower(m[2])}`, "Con el infinitivo, el pronombre va pegado al final.");
  for (const m of all(`${START}(mai\\s+(hai|sei|avete|siete|ha|è))\\s+[^.!?]*\\?`)) add(m.index, m[1], `${lower(m[2])} mai`, "En la pregunta, «mai» va después de «hai» o «sei».");
  for (const m of all(`${S}(c['’]ha)\\s+stato${E}`)) add(m.index, m[1], "c'è", "«Hubo» es «c'è stato».");
  for (const m of all(`${START}(?:lei\\s+)?(si)\\s+è\\s+rimasta${E}`)) add(at(m, 1), `${m[1]} è`, "è", "«Quedarse» es «rimanere», sin «si».");
  for (const m of all(`(?<!(?:sono|siete|siamo|sei|è|mai|già|erano|eravate)\\s+)${S}(st(?:o|ai|a|iamo|ate|anno))\\s+(?:già\\s+)?(?:ubriac(?:o|a|hi|he)|incint[ae]|sposat[oaie])${E}`)) add(m.index, m[1], ({ sto: "sono", stai: "sei", sta: "è", stiamo: "siamo", state: "siete", stanno: "sono" } as Record<string, string>)[lower(m[1])], "Cómo está alguien se dice con «essere»; «stare» va con «bene» y «male».");
  // «Quando siate grandi, capirete»: el futuro.
  for (const m of all(`${START}(?:quando)\\s+(?:(?:lo|la|li|le|mi|ti|ci|vi|si|ne|non)\\s+)*(\\p{L}+)`)) afterQuando(text, m[1], at(m, 1), add);
  return out;
}
const tagsInf = (w: string, tag: string): string | undefined => {
  for (const end of ["are", "ere", "ire"]) for (const stem of [w.replace(/(?:iamo|iate|iano|ate|ete|ite|ono|ano|o|i|e|a)$/, ""), w.replace(/(?:amo|te|no)$/, "")]) { const inf = stem + end; if (isInfinitive(inf) && conjugate(inf, tag) === w) return inf; }
  return undefined;
};
/** «Vediate» → «vedrete», solo si no es también otra forma del verbo («studiate»). */
function futureOf(w: string): string | undefined {
  if (SUBJ[w]) return SUBJ[w];
  const tags = tagsOf(w), s = tags.find((t) => /^s\d$/.test(t));
  if (!s || tags.some((t) => /^[pificr]\d$/.test(t) && t[0] !== "s") || nounOf(w) || adjOf(w)) return undefined;
  const person = tags.includes("s4") ? 4 : tags.includes("s5") ? 5 : 2;
  for (const end of ["are", "ere", "ire"]) { const inf = w.replace(/(?:iate|iano|isca|iscano|ate|ano|i|a)$/, "") + end; if (isInfinitive(inf) && conjugate(inf, `s${person}`) === w) return conjugate(inf, `f${person}`); }
  return undefined;
}

/** «Quando veda» puede ser yo, tú o él: la otra mitad de la frase suele decirlo («…, andrò a casa»), y si no, se nombran las tres. */
function afterQuando(text: string, w: string, start: number, add: (start: number, bad: string, good: string, why: string) => void) {
  const third = /^\p{Lu}/u.test(w) ? undefined : futureOf(w);
  if (!third) return;
  const stem = third.slice(0, -1), one = third.endsWith("à"), good = !one ? third : /\p{L}rò(?!\p{L})/u.test(text) ? `${stem}ò` : /\p{L}rai(?!\p{L})/u.test(text) ? `${stem}ai` : third;
  add(start, w, good, `Detrás de «quando», si hablas de lo que viene, va el futuro, no el subjuntivo${one ? `: «${stem}ò» (yo), «${stem}ai» (tú), «${stem}à» (él o ella)` : ""}.`);
}

/** Los de una lección concreta: fuera de ella la misma frase puede ser correcta. */
export function lessonCalques(text: string, codes: readonly string[] = []): Rule[] {
  const { out, add, all, at } = collector(text), on = (...c: string[]) => c.some((x) => codes.includes(x)), alone = (rest: string) => !/,/.test(rest) && ![...rest.matchAll(/\p{L}+/gu)].some((x) => { const w = lower(x[0]); return !isInfinitive(w) && !nounOf(w) && !adjOf(w) && tagsOf(w).some((t) => /^[pifcr]\d$/.test(t)); });
  const SE = "El pronombre es «si»; «se» es el «si» de condición.";
  if (on("ERR_SI_IMPERSONALE", "ERR_RIFLESSIVO_PRONOME", "ERR_CHIAMARSI", "ERR_BISOGNA")) {
    for (const m of all(`${START}(se)\\s+(\\p{L}+)([^.!?]*)`)) if (present3(lower(m[2])) && alone(m[3])) add(m.index, m[1], "si", SE);
    for (const m of all(`${S}(?:qui|lì|là|dove|in\\s+\\p{Lu}\\p{L}+|\\p{L}+[aei]re|quest[oaie]|quell[oaie]|\\p{L}{4,})\\s+(se)\\s+(chiama|chiamano|deve|devono|può|possono|parla|parlano|mangia|usa|usano|vende|vendono|dice|dicono)([^.!?]*)`)) if (alone(m[3])) add(at(m, 1), m[1], "si", SE);
    for (const m of all(`${S}non\\s+(se)\\s+(può|possono|deve|vive|compra|vende|parla|usa|mangia|sveglia|alza)(?=\\s*(?:[.!?]|$)|\\s+\\p{L}+)([^.!?]*)`)) if (alone(m[3])) add(at(m, 1), m[1], "si", SE);
    if (on("ERR_SI_IMPERSONALE")) for (const m of all(`${S}si\\s+(vende|parla|usa|mangia|compra|affitta|vede|beve)\\s+(\\p{Ll}+)`)) if (nounOf(lower(m[2]))?.n === "p") { const inf = tagsInf(lower(m[1]), "p2"), good = inf && conjugate(inf, "p5"); if (good) add(at(m, 1), m[1], good, `Con «${lower(m[2])}», que son varios, el verbo va en plural.`); }
  }
  if (on("ERR_RIFLESSIVO_PRONOME", "ERR_CLITICO_MI_TI")) for (const m of all(`(?:${START}|${S}(?:non|che|tu|io)\\s+)(me|te)\\s+(\\p{L}+)`)) if (is(lower(m[2]), "p0", "p1", "p2", "p5")) add(at(m, 1), m[1], REFL[lower(m[1])], `Delante del verbo va «${REFL[lower(m[1])]}».`);
  if (on("ERR_SE_SI")) {
    for (const m of all(`${S}(si)\\s+(?:non|no|dico|faccio|trovi|dici|esci|vuoi|puoi|hai|ho|vai|sei|sono)${E}`)) add(m.index, m[1], "se", "El «si» de condición es «se»; «si» es el pronombre («si chiama»).");
    for (const m of all(`${S}anche\\s+(si)\\s+(?:è|ha|può)${E}`)) add(at(m, 1), m[1], "se", "«Aunque» es «anche se».");
    for (const m of all(`${S}se\\s+(no)\\s+(\\p{L}+)`)) if (tagsOf(lower(m[2])).some((t) => /^p\d$/.test(t)) || /^(?:hai|ho|ha|è|sei|puoi|vuoi|ti|mi|lo|la)$/i.test(m[2])) add(at(m, 1), m[1], "non", "«Si no» delante de un verbo es «se non»; «se no» solo es «de lo contrario».");
  }
  if (on("ERR_CONGIUNTIVO_OPINION")) for (const m of all(`${S}(?:pens[oi]|cred[oi]|sembra|spero|speri|pare)\\s+che\\s+(?:(?:non|no|lui|lei|loro)\\s+)?(è|ha|vuole|deve|viene|sta|sono|hanno|può|va|fa)${E}`)) add(at(m, 1), m[1], AFTER_CHE[lower(m[1])], "Al opinar con «che», en italiano va el congiuntivo. Hablando se oye también así, pero esta lección practica el otro.");
  if (on("ERR_QUANDO_FUTURO")) for (const m of all(`${S}quando\\s+(?:(?:lo|la|li|le|mi|ti|ci|vi|si|ne|non|\\p{Lu}\\p{Ll}+)\\s+)*(\\p{L}+)`)) afterQuando(text, m[1], at(m, 1), add);
  if (on("ERR_PRIMA_DI")) {
    for (const m of all(`(?<=\\p{L}\\s+)(prima)\\s+(\\p{L}+)([^.!?]*)`)) if (isInfinitive(lower(m[2])) && !/(?<!\p{L})(?:poi|dopo)(?!\p{L})/iu.test(m[3])) add(at(m, 1), m[1], "prima di", "Delante de un infinitivo, «prima» lleva «di».");
    for (const m of all(`${S}(dopo\\s+di\\s+(\\p{L}+))`)) if (isInfinitive(lower(m[2]))) add(m.index, m[1], `dopo aver ${lower(m[2]).replace(/are$/, "ato").replace(/ere$/, "uto").replace(/ire$/, "ito")}`, "«Después de» hacer algo es «dopo aver…», o «dopo essere…» con los verbos de «essere».");
  }
  // Los mandatos: la frase sola no dice a quién se habla, así que se dice en condicional.
  const irregular: Record<string, [string, string]> = { vai: ["vada", "andare"], vieni: ["venga", "venire"], fai: ["faccia", "fare"], stai: ["stia", "stare"], bevi: ["beva", ""], scrivi: ["scriva", ""], leggi: ["legga", ""], chiedi: ["chieda", ""], rispondi: ["risponda", ""], dai: ["dia", "dare"], di: ["dica", "dire"], sii: ["sia", "essere"], abbi: ["abbia", "avere"] };
  if (on("ERR_IMPERATIVO_LEI")) for (const m of all(`(?:${START}|(?:per favore|per piacere),?\\s+)(\\p{L}+)${E}`)) { const w = lower(m[1]), inf = tagsOf(w).includes("p1") && !nounOf(w) ? tagsInf(w, "p1") : undefined, good = irregular[w]?.[0] ?? (inf && !/are$/.test(inf) ? conjugate(inf, "s2") : undefined); if (good) add(at(m, 1), m[1], good, `Si le hablas de «Lei», el mandato es «${good}»; «${w}» es para un amigo.`); }
  if (on("ERR_IMPERATIVO_FORMA")) {
    for (const m of all(`${START}(\\p{L}+e|dici|ve|estai)${E}(?=\\s+\\p{L})`)) { const w = lower(m[1]), inf = tagsInf(w, "p2"), good = { dici: "di'", ve: "va'", viene: "vieni", beve: "bevi", scrive: "scrivi", mette: "metti", estai: "stai" }[w] ?? (inf && !/are$/.test(inf) ? conjugate(inf, "p1") : undefined); if (good && (!nounOf(w) || /^(?:beve|scrive|mette)$/.test(w))) add(at(m, 1), m[1], good, `Si es un pedido a un amigo, es «${good}».`); }
    for (const m of all(`${START}(sei)\\s+(\\p{L}+)${END}`)) if (adjOf(lower(m[2]))?.kind === "A") add(m.index, m[1], "sii", "Si es un pedido a un amigo, «sé» es «sii»; «sei» es «eres».");
  }
  if (on("ERR_IMPERATIVO_NEG")) {
    for (const m of all(`${START}non\\s+(\\p{L}+iate)${E}`)) { const w = lower(m[1]), inf = tagsOf(w).includes("p4") ? undefined : tagsInf(w, "s4"), good = inf && conjugate(inf, "p4"); if (good) add(at(m, 1), m[1], good, `A varios amigos se les dice «non ${good}», sin subjuntivo.`); }
    for (const m of all(`${START}non\\s+(sei|hai)\\s+(\\p{L}+)`)) if (/^h/i.test(m[1]) ? /^(?:paura|fretta)$/i.test(m[2]) : adjOf(lower(m[2]))) add(at(m, 1), m[1], /^h/i.test(m[1]) ? "avere" : "essere", `Si es un pedido a un amigo, con «non» va el infinitivo: «non ${/^h/i.test(m[1]) ? "avere" : "essere"}…».`);
  }
  if (on("ERR_IMPERATIVO_VOI")) {
    for (const m of all(`(?:${START}|(?:per favore|per piacere),?\\s+)(non\\s+)?(siete|avete)\\s+(\\p{L}+)`)) if (/^s/i.test(m[2]) ? adjOf(lower(m[3])) : /^(?:fede|pazienza|paura|fiducia|coraggio|cura|fretta)$/i.test(m[3])) { const good = /^s/i.test(m[2]) ? "siate" : "abbiate"; add(at(m, 2), m[2], good, `Si es un pedido, con «voi» es «${good}»; «${lower(m[2])}» solo cuenta cómo es.`); }
    for (const m of all(`(?:${START}|(?:per favore|per piacere),?\\s+)(?:non\\s+)?(\\p{L}+(?:ano|iate))${E}`)) { const w = lower(m[1]), tag = /iate$/.test(w) ? "s4" : "s5", known = ({ facciano: "fate", dicano: "dite", vadano: "andate", vengano: "venite", rimangano: "rimanete", scrivano: "scrivete", chiedano: "chiedete", spengano: "spegnete", scelgano: "scegliete", bevano: "bevete", stiano: "state", diano: "date" } as Record<string, string>)[w], inf = known || is(w, "p4", "p5") ? undefined : tagsInf(w, tag), good = known ?? (inf && conjugate(inf, "p4")); if (good) add(at(m, 1), m[1], good, `Con «voi», el mandato es «${good}».`); }
  }
  if (on("ERR_CLITIC_CI")) {
    for (const m of all(`(?<!(?<!\\p{L})(?:ci|si)\\s+)${S}(vogliono|vorranno|vuole|vorrà|volevano|voleva)\\s+(${TIME})`)) add(m.index, m[1], `ci ${m[1]}`, "Para el tiempo que hace falta se dice «ci vuole» o «ci vogliono».");
    for (const m of all(`(?<!(?<!\\p{L})(?:ci|si)\\s+)${S}quanto\\s+(?:tempo\\s+)?(vuole|vorrà)(?=\\s*(?:[?.!"”]|$)|\\s+(?:per|in|da|ad?)\\s)`)) add(at(m, 1), m[1], `ci ${m[1]}`, "Para el tiempo que hace falta se dice «ci vuole».");
    for (const m of all(`(?<!(?<!\\p{L})(?:ci|si)\\s+)${S}(metto|metti|mette|mettiamo|mettete|mettono)\\s+(?=${TIME}|così\\s+tanto|sempre\\s+delle\\s+ore|in\\s+|per\\s+)`)) add(m.index, m[1], `ci ${m[1]}`, "«Tardar» es «metterci»: «ci metto un'ora».");
  }
  if (on("ERR_TEMPO_FA_DA")) {
    for (const m of all(`${START}(fa\\s+(${TIME}))`)) add(m.index, m[1], `${m[2]} fa`, "«Hace», para el pasado, va al final: «un anno fa».");
    for (const m of all(`${S}(fa)\\s+(?:lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica|ieri)${E}`)) add(m.index, m[1], "da", "«Desde» un día es «da».");
  }
  if (on("ERR_DATE_ORARI")) for (const m of all(`${S}(nel(?:l['’]\\s?|\\s+))((?:prim|second|terz|quart|quint|sest|settim|ottav|non|decim)o)\\s+piano${E}`)) add(m.index, m[0], `${/['’]/.test(m[1]) ? "all'" : "al "}${m[2]} piano`, "El piso va con «a»: «al secondo piano».");
  if (on("ERR_PARTITIVO")) {
    for (const m of all(`${S}(?:bev\\p{L}+|vogli\\p{L}*|vuoi|vorrei|c['’]è|serve|compr\\p{L}+|mangi\\p{L}*|prend\\p{L}+)\\s+(di)\\s+(\\p{Ll}+)`)) { const n = nounOf(lower(m[2])); if (n?.g && n.n !== "p") { const w = lower(m[2]), good = /^[aeiou]/.test(w) ? "dell'" : n.g === "f" ? "della" : /^(?:s[^aeiou]|z)/.test(w) ? "dello" : "del"; add(at(m, 1), m[1] + (good.endsWith("'") ? " " : ""), good, "«Un poco de» algo es «di» unido al artículo: «del pane»."); } }
    for (const m of all(`${S}(uni|unos|unas)\\s+(\\p{Ll}+)`)) { const w = lower(m[2]), g = nounOf(w)?.g; add(m.index, m[1], g === "f" ? "delle" : /^(?:[aeiou]|s[^aeiou]|z|gn|ps)/.test(w) ? "degli" : "dei", "«Unos» y «unas» son «dei», «degli» y «delle»."); }
  }
  if (on("ERR_CLITIC_NE")) {
    const why = "Cuando dices cuántos sin repetir la cosa, «ne» va delante del verbo.";
    for (const m of all(`(?:quant[oaie]|della|delle|dei|degli|${NUM}|fratelli|amici)[^?]*\\?\\s+(?:sì,?\\s+|no,?\\s+)?(?:non\\s+)?((?:ho|hai|ha|abbiamo|avete|hanno)|(?!sono|è|costa|costano|fa|siamo)\\p{L}+)\\s+(\\p{L}+[aiu]t[oaie]\\s+|letto\\s+|fatto\\s+)?(?:un[oa]|nessun[oa]|${NUM}|molt[oaie]|tant[oaie]|poc[oa]|poch[ie])(?=(?:\\s+(?:al giorno|a settimana|alla settimana|al mese))?\\s*(?:[.!?]|$))`)) if (!/^ne$/i.test(m[1]) && (/^(?:ho|hai|ha|abbiamo|avete|hanno)$/i.test(m[1]) || tagsOf(lower(m[1])).some((t) => /^p\d$/.test(t)))) add(at(m, 1), m[1], `ne ${lower(m[1])}`, why + (m[2] ? " Y el participio termina como la cosa: «ne ho letti due»." : ""));
  }
  if (on("ERR_CLITIC_DIRECT_INDIRECT")) {
    for (const m of all(`${S}(lo|la)\\s+(rispond\\p{L}+|telefon\\p{L}+)`)) add(m.index, m[1], /^lo$/i.test(m[1]) ? "gli" : "le", "«Rispondere» y «telefonare» piden «a»: «gli» (a él) o «le» (a ella).");
    for (const m of all(`\\p{L}+\\?\\s+(?:non\\s+)?(le)\\s+(?:conosc|ved|chiam|aiut|ascolt|aspett|ringrazi|incontr)\\p{L}+`)) if (/(?:^|[.!?]\s*)(?:\p{Lu}\p{L}*a|(?:mia|tua|sua)\s+(?:madre|sorella|figlia|moglie|zia|nonna|amica))\?/iu.test(m[0]) || /^(?:madre|sorella|figlia|moglie|zia|nonna|amica|\p{Lu}\p{L}*a)\?/u.test(m[0])) add(at(m, 1), m[1], "la", "A una mujer a quien ves o conoces: «la». «Le» es «a ella».");
    for (const m of all(`${S}(?:loro|tutti)\\s+(gli)\\s+chiamano\\s+\\p{Lu}`, "dgu")) add(at(m, 1), m[1], "lo", "«Chiamare» a alguien va con «lo» o «la».");
    for (const m of all(`${S}(lo|la)\\s+(dico|dici|dice|chiedo|chiederò|do|presto|scrivo|mando|regalo)\\s+(?:un[ao]?|sempre\\s+tutto|tutto|niente|molt[ei]|spesso\\s+un[ao]?)${E}`)) add(m.index, m[1], /^lo$/i.test(m[1]) ? "gli" : "le", "La cosa ya está dicha; falta a quién: «gli» (a él) o «le» (a ella).");
  }
  if (on("ERR_CLITIC_DIRECT_INDIRECT")) for (const m of all(`${S}(l['’](ho|hai|ha|abbiamo|avete|hanno))\\s+(?:mandat|dat|prestat|scritt|dett|chiest|regalat)o\\s+(?:un[ao]?|molt[ei]|niente)${E}`)) add(m.index, m[1], `gli ${lower(m[2])}`, "La cosa ya está dicha; falta a quién: «gli» (a él) o «le» (a ella).");
  if (on("ERR_SAPERE_CONOSCERE")) for (const m of all(`${S}(conosc(?:o|i|e|iamo|ete|ono))\\s+chi\\s+(?:sono|sei|è|siamo|siete)${E}`)) add(m.index, m[1], SAPERE[lower(m[1])], "Saber quién es alguien es «sapere»; «conoscere» es conocer a la persona.");
  if (on("ERR_SUPERLATIVO_IRREG", "ERR_COMPARATIVO_IRREG")) for (const m of all(`${S}(?:sent\\p{L}+|finisc\\p{L}+)\\s+(migliore|peggiore)${E}`)) add(at(m, 1), m[1], /^m/i.test(m[1]) ? "meglio" : "peggio", "Con el verbo va «meglio» o «peggio».");
  if (on("ERR_SUPERLATIVO_IRREG", "ERR_COMPARATIVO_IRREG")) for (const m of all(`${S}(?:la|una)\\s+\\p{L}+\\s+(peggio|meglio)\\s+(?:che|del|della|di)${E}`)) add(at(m, 1), m[1], /^p/i.test(m[1]) ? "peggiore" : "migliore", "Con una cosa va «migliore» o «peggiore»; «meglio» y «peggio» van con el verbo.");
  return out;
}
