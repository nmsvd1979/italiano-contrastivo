import { menteFix } from "./adverbs";
import { HOUR_BEFORE } from "./equivalents";
import { CITIES, COUNTRIES } from "./places";
import { determiner, DETS, FIXED } from "./typicalErrors";
import { adjOf, inflect, isInfinitive, isItalian, isVerbForm, nounOf, tagsOf, verbForms } from "./lexicon";
import { formsOf, type VerbsDoc } from "./verbs";
import { verbIndex } from "./verbForms";
import { ownCalques } from "./ownCalques";
import { ownVerbRules } from "./ownVerbRules";

/**
 * Reglas generales para un texto propio: valen con cualquier palabra porque preguntan al diccionario de la app, no a una lista de frases. Salen de
 * estropear a propósito el modelo de cada lección (docs/loop/ronda-11.md): «Ahora tú» no veía «sono trent'anni», «io parla», «pero» ni «vorei».
 * Ninguna frase ni lectura de la app debe salir marcada (ronda11profesor.test.ts).
 */
export type Rule = { start: number; bad: string; good: string; why: string };

/** Plurales inventados siguiendo la regla de siempre: «due uove», «gli amichi», «le mane». */
const PLURALS: Record<string, string> = { uove: "uova", uovi: "uova", uovos: "uova", mane: "mani", manos: "mani", amichi: "amici", amice: "amiche", medichi: "medici", tedesci: "tedeschi", tedesce: "tedesche", bianci: "bianchi", biance: "bianche", stanci: "stanchi", stance: "stanche", lungi: "lunghi", lunge: "lunghe", simpatichi: "simpatici", simpatice: "simpatiche", parci: "parchi", uomi: "uomini", moglii: "mogli", studentesi: "studenti", cittadi: "città", lavore: "lavori" };
/** Palabras españolas que no existen en italiano (o casi: «pero» es el peral) y se escapan sin darse cuenta. */
const SPANISH: Record<string, string> = {
  almorzo: "pranzo", almuerzo: "pranzo", desayuno: "colazione", el: "il", los: "i, gli", las: "le", y: "e", pero: "ma", mas: "più", "más": "più", hoy: "oggi", ayer: "ieri", "mañana": "domani, mattina", ahora: "adesso", "aquí": "qui", aqui: "qui", "allí": "lì", como: "come", "cómo": "come", cuando: "quando", "cuándo": "quando", porque: "perché", donde: "dove", "dónde": "dove",
  "también": "anche", tambien: "anche", siempre: "sempre", muy: "molto", mucho: "molto", mucha: "molta", muchos: "molti", muchas: "molte", "qué": "che cosa", que: "che", quien: "chi", "quién": "chi", con_el: "con il", por: "per", para: "per", sin: "senza", bien: "bene", hay: "c'è, ci sono", soy: "sono", estoy: "sto, sono", "estás": "stai, sei", estas: "stai, sei", estamos: "stiamo, siamo", eres: "sei", "está": "sta, è", "están": "stanno, sono", somos: "siamo", yo: "io", "él": "lui", ella: "lei", nosotros: "noi", ellos: "loro", ellas: "loro",
  voy: "vado", quiero: "voglio", puedo: "posso", hago: "faccio", tiene: "ha", gracias: "grazie", hola: "ciao", nada: "niente", algo: "qualcosa", pan: "pane", casi: "quasi", todos: "tutti", todo: "tutto", todas: "tutte", hermano: "fratello", hermana: "sorella", amigo: "amico", amiga: "amica", trabajo: "lavoro", noche: "sera, notte", tarde: "pomeriggio, tardi", entonces: "allora", "después": "dopo", despues: "dopo", mientras: "mentre", gusta: "piace", gustan: "piacciono",
};
delete SPANISH.con_el; delete SPANISH.tiene; delete SPANISH.pan;   // «tiene la mano», «pan di Spagna»: también son italiano
const CLIT = "(?:mi|ti|si|ci|vi|lo|la|li|le|gli|ne)", PERSON: Record<string, number> = { io: 0, tu: 1, lui: 2, lei: 2, noi: 3, voi: 4, loro: 5 };
const lower = (s: string) => s.toLowerCase();
const NUMBERS = /^(?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici|\p{L}+dici|venti\p{L}*)$/u;
/** «No dai!», «no guarda»: ahí «no» es la respuesta y el verbo, una llamada. */
const CALLS = /^(?:dai|scus[ai]|sent[ai]|guard[ai]|aspett[ai]|grazie|sai|vedi|dico|basta|pare|sembra)$/;
/** Adjetivos de todos los días que el diccionario trae también como nombre («il piccolo», «il rosso»): pegados a la cosa, son adjetivos. */
const EVERYDAY = /^(?:piccol|simpatic|antipatic|bell|brutt|ross|bianc|ner|giall|italian|spagnol|stanc|vecchi|nuov|buon|cattiv|alt|bass|lung|cort|sicur)h?[oaie]$/;
/** Están en el diccionario como nombre, pero casi siempre son otra cosa («lo faccia», «fosse», «dopo»), o su género no es seguro («madrelingua»). */
export const NOT_SURE = /^(?:insieme|dopo|cosa|sai|dire|era|ere|faccia|voglia|fec[ei]|stia|dia|sia|foss[ei]|pers[ei]|chies[ei]|mise|misi|prese|presi|pene|dei|sette|bene|anime|camice|madrelingua|asciugamani|\p{L}+ista|chiave)$/u;
const keepCase = (bad: string, good: string) => (/^\p{Lu}/u.test(bad) ? good[0].toUpperCase() + good.slice(1) : good);
const TO_AVERE: Record<string, string> = { sono: "ho", sei: "hai", siamo: "abbiamo", siete: "avete" }, TO_ESSERE: Record<string, string> = { ho: "sono", hai: "sei", ha: "è", abbiamo: "siamo", avete: "siete", hanno: "sono" };
const KIND = (g?: "m" | "f", n?: "s" | "p") => [g === "f" ? "femenino" : g === "m" ? "masculino" : "", n === "p" ? "plural" : n === "s" ? "singular" : ""].filter(Boolean).join(" ");

/** «Casi» también es «casos»: solo es «casi» en español delante de estas. */
const CASI = /^\s+(?:sempre|mai|tutt[oaie]|niente|nulla|nessuno|ogni|un[ao]?|le|pront[oaie])(?!\p{L})/u;
const WHERE = /^(?:a|ai|agli|al|all|alla|alle|allo|in|ne(?:i|gli|l|ll|lla|lle|llo)|su|su(?:i|gli|l|ll|lla|lle|llo)|da|da(?:i|gli|l|ll|lla|lle|llo)|con|tra|fra|per|di|sopra|sotto|dietro|davanti|dentro|fuori|accanto|vicin[oaie]|lontan[oaie]|oltre|qui|qua|lì|là|giù|casa|en|aquí|allí|ahí|sobre|encima|debajo|cerca|detrás|delante)$/;
/** «Estar» es «stare» con bien, mal y gerundio, y «essere» con lo demás. La palabra que sigue lo dice (docs/loop/ronda-13-profesor.md, G1). */
function whichOf(w: string, options: string[], before: string, after: string): { good: string; why: string } | undefined {
  const next = lower(/^\s+(?:(?:molto|così|un po['’]|già|sempre|anche|tanto|troppo|muy|tan|ya|abbastanza)\s+)*(\p{L}+)/u.exec(after)?.[1] ?? "");
  if (/^est/.test(w)) {
    if (/^(?:bene|male|meglio|peggio|bien|mal)$/.test(next) || /[ae]ndo$/.test(next)) return { good: options[0], why: /ndo$/.test(next) ? "«Estar» + gerundio es «stare»." : `Con «${next}», «estar» es «stare».` };
    // «Lo zaino está sulla sedia», «dove está»: con «su» y con «dónde» proponía «sta» debajo de un modelo con «è» (docs/loop/ronda-23-principiante.md, I1).
    if (WHERE.test(next) || /^(?:dove|dov|donde|dónde|cos|cosa|chi|qui|lì|là|qua)$/.test(before)) return { good: options[1], why: "Dónde está algo o alguien se dice con «essere»." };
    if (next && !persons0(next) && (adjOf(next) || /(?:ado|ido|ada|ida)$/.test(next))) return { good: options[1], why: `Cómo está alguien («${next}») se dice con «essere»; «stare» va con «bene» y «male».` };
    if (next) return { good: options[1], why: "«Estar» es casi siempre «essere». «Stare» va con «bene», con «male» y con el gerundio." };
  }
  if (w === "hay" && next) { const n = nounOf(next)?.n; if (n === "p" || NUMBERS.test(next)) return { good: "ci sono", why: "Son varios: va en plural." }; if (n === "s" || /^un/.test(next)) return { good: "c'è", why: "Es uno solo." }; }
  if (w === "mañana" && /^(?:la|una|questa|ogni|di|della)$/.test(before)) return { good: "mattina", why: "Aquí es la parte del día." };
  return undefined;
}
const persons0 = (w: string): boolean => verbForms(w).length > 0 && !adjOf(w);
const STAND: Record<string, string> = { sono: "sto", sei: "stai", è: "sta", siamo: "stiamo", siete: "state" };
const KNOW: Record<string, string> = { so: "conosco", sai: "conosci", sa: "conosce", sappiamo: "conosciamo", sapete: "conoscete", sanno: "conoscono" };
/** Plurales y singulares de todos los días que el diccionario trae también como verbo («librare»): tras «gli» o «lo» son la cosa. */
const SURE_NOUN = /^(?:(?:libr|vin|giorn|giardin|quadern|gatt|ragazz|bambin|tavol)[io]|can[ei])$/;
/** Existen, pero son tan raras que en un texto de estudiante son la otra, con su doble o su acento: «roto» es de «rotare» (docs/loop/ronda-15-principiante.md, 2). */
const TWINS: Record<string, string> = { spageti: "spaghetti", roto: "rotto", roti: "rotti", piato: "piatto", piati: "piatti", capotto: "cappotto", capotti: "cappotti", benne: "bene", errano: "erano", polittica: "politica", polittico: "politico", polittici: "politici", beli: "belli", fiso: "fisso", spossare: "sposare", spossiamo: "sposiamo", alenare: "allenare", aleno: "alleno", alenato: "allenato", patinare: "pattinare", patino: "pattino", diro: "dirò", dira: "dirà" };
/** También son verbos («schermare», «numerare»), pero de los que nadie usa: con «la» delante son la cosa. */
const NEVER_VERB = /^(?:scherm|numer|libr|modul|indirizz)[oi]$/;
/**
 * Cosas de todos los días que el diccionario trae también como verbo («cucina», «porta»), como adjetivo («gelato») o no trae: tras un artículo del otro
 * género no hay duda. «Il cucina» y «la cellulare» pasaban en silencio en los textos propios (docs/loop/ronda-16-profesor.md, menor 9).
 */
const HE_THING = /^(?:cellulare|gelato|corso|maestro|segreto|successo|minuto|spazzolino|shampoo|deodorante|tennis|piatto|bicchiere|quartiere|binario|camion|riso|menù|menu|panino|frigorifero|frigo|spuntino|vestito|centesimo|sole|temporale|deserto|sito|sorriso|dubbio|bancomat|permesso|certificato|torto|peccato|software|file|motore|robot|mestiere|latte|aceto|aglio|cinema|futuro|caldo|poliziotto|contadino|fidanzato|nemico)$/;
const SHE_THING = /^(?:lattuga|chiave|radio|spremuta|voce|legge|salute|lavastoviglie|metropolitana|capra|patente|morte|parte|sete|informazione)$/;
/** Con «il» no puede seguir un verbo: todo sustantivo femenino en «-a» está mal, salvo los que también nombran a un hombre o van en locuciones. */
const NOT_AFTER_IL = /^(?:prima|sopra|contra|extra|guida|guardia|spia|recluta|camera|sveglia|via|terza|seconda|quarta|quinta|maschera|ordinanza|para|delta|capra|mostra|fuoriserie|sosia|corrente|gorilla|vaglia|boia)$/;
const thingAfter = (art: string, det: { g?: "m" | "f"; n?: "s" | "p" } | undefined, w: string): { g: "m" | "f"; n: "s" } | undefined => {
  if (det?.n !== "s" || !det.g) return undefined;
  if (det.g === "f") return HE_THING.test(w) ? { g: "m", n: "s" } : undefined;
  if (/^(?:il|lo|uno?|del|dello|al|allo|nel|sul|dal|quest[oa]|quel|quello|mio|tuo|suo)$/i.test(art) && /^spazzola$/.test(w)) return { g: "f", n: "s" };
  if (!/^(?:il|del|al|nel|sul|dal|un|questo|quel|mio|tuo|suo)$/i.test(art) || (/^un$/i.test(art) && /^[aeiou]/.test(w))) return undefined;
  if (SHE_THING.test(w) && !(w === "radio" && /^(?:il|del)$/i.test(art))) return { g: "f", n: "s" };
  const n = nounOf(w);
  return /^(?:il|del|al|nel|sul|dal)$/i.test(art) && /a$/.test(w) && n?.g === "f" && n.n === "s" && !NOT_AFTER_IL.test(w) ? { g: "f", n: "s" } : undefined;
};
/** La palabra existe si se dobla una consonante, si se quita una doble o si se acentúa la vocal final. */
export function respell(w: string, /** Si la app trae esa palabra: con una corta o rara («figo», «libbra») no se adivina. */ known: (w: string) => boolean = () => true): { good: string; why: string } | undefined {
  if (w.length < 4 || isItalian(w) || /(?:ett[eio]|ettero|te(?:l[oaie]|ne|mi|ci))$/.test(w)) return undefined;   // «bevette», «tenetelo»: formas que el diccionario no trae
  const twice = [...w].flatMap((c, i) => (i > 0 && /[bcdfglmnprstvz]/.test(c) && c !== w[i - 1] && c !== w[i + 1] && /[aeiouàèéìòù]/.test(w[i - 1]) && /[aeiouàèéìòùhlr]/.test(w[i + 1] ?? "") ? [w.slice(0, i) + c + w.slice(i)] : [])).filter(isItalian);
  if (twice.length === 1 && (w.length > 6 || known(twice[0]))) return { good: twice[0], why: "Lleva consonante doble, y se oye más larga." };
  const once = [...w.matchAll(/([bcdfglmnprstvz])\1/g)].map((m) => w.slice(0, m.index) + w.slice(m.index + 1)).filter(isItalian);
  if (once.length === 1 && known(once[0])) return { good: once[0], why: "Aquí la consonante es simple." };
  const h = [...w.matchAll(/([cg])(h?)(?=[eièéì])/g)].map((m) => w.slice(0, m.index + 1) + (m[2] ? "" : "h") + w.slice(m.index + m[0].length)).filter(isItalian);   // «ghiardino», «zuccero», «ciesa»
  if (h.length === 1 && known(h[0])) return { good: h[0], why: h[0].length < w.length ? "Sin «h» la «c» y la «g» suenan suaves delante de «e» e «i»; con «h», «que, qui, gue, gui»." : "Delante de «e» e «i», para que suene «que, qui, gue, gui» hace falta la «h»." };
  const accent = ({ a: ["à"], e: ["è", "é"], i: ["ì"], o: ["ò"], u: ["ù"] } as Record<string, string[]>)[w.slice(-1)]?.map((v) => w.slice(0, -1) + v).filter((x) => tagsOf(x).length > 0 || isItalian(x));
  return !twice.length && accent?.length === 1 ? { good: accent[0], why: "Le falta el acento de la última vocal." } : undefined;
}

/** `tongue`: en qué idioma conoce la app una palabra («zafferano» no está en el diccionario, pero sí en sus frases). */
export function ownRules(text: string, verbs?: VerbsDoc, tongue?: (w: string) => "it" | "es" | undefined): Rule[] {
  const out: Rule[] = [], add = (start: number, bad: string, good: string, why: string) => out.push({ start, bad, good: keepCase(bad, good), why });
  const persons = (w: string) => [...verbForms(w).filter((v) => v.tense !== "s").map((v) => ({ inf: v.inf, p: v.person })), ...((verbs && verbIndex(verbs).get(w)) ?? []).map((v) => ({ inf: v.inf, p: v.person }))];
  /** Solo sustantivo: «porta» y «lavoro» también son verbos, y ahí no se afirma nada. */
  const pureNoun = (w: string) => { const n = nounOf(w); return n && !isVerbForm(w) && !persons(w).length && !adjOf(w) && !isInfinitive(w) && !NOT_SURE.test(w) ? n : undefined; };
  /** Tras «un» o «questo» un verbo solo cabe en tercera persona («uno parla»): «libro» y «panino» son la cosa. */
  const nounAfter = (w: string) => ((adjOf(w) && !(adjOf(w)!.kind === "P" && adjOf(w)!.g === nounOf(w)?.g && adjOf(w)!.n === nounOf(w)?.n)) || isInfinitive(w) || NOT_SURE.test(w) || [...verbForms(w).filter((v) => v.tense !== "s").map((v) => v.person), ...((verbs && verbIndex(verbs).get(w)) ?? []).map((v) => v.person)].some((p) => p === 2 || p === 5) ? undefined : nounOf(w));
  const all = (s: string, flags = "giu") => text.matchAll(new RegExp(s, flags));
  for (const m of all("(?<![\\p{L}'’])\\p{L}+(?![\\p{L}])")) {
    const w = lower(m[0]), good = Object.hasOwn(SPANISH, w) ? SPANISH[w] : undefined, before = lower(text.slice(0, m.index).match(/(\p{L}+)['’]?\s+$/u)?.[1] ?? "");
    if (!good || (/^\p{Lu}/u.test(m[0]) && !/(?:^|[.!?:]\s*)$/.test(text.slice(0, m.index))) || (w === "casi" && !CASI.test(text.slice(m.index + m[0].length))) || (w === "el" && /^\s+\p{Lu}/u.test(text.slice(m.index + m[0].length))) || (w === "pero" && /^(?:il|un|del|al|dal|sul|nel)$/.test(before)) || (w === "sin" && /^\s+d/.test(text.slice(m.index + m[0].length))) || (w === "como" && /^(?:a|di|da|lago|per)$/.test(before))) continue;
    // «El olio» → «l'olio» de una vez: antes proponía «il» y solo en la segunda pasada llegaba a «l'» (docs/loop/ronda-16-profesor.md, menor 16).
    const thing = w === "el" ? /^\s+(\p{Ll}+)/u.exec(text.slice(m.index + m[0].length)) : null, thingN = thing && nounOf(thing[1]), right = thingN?.n === "s" ? determiner(DETS.get("il")!, thingN.g, "s", thing![1]) : undefined;
    if (right && right !== "il") { const bad = m[0] + thing![0]; out.push({ start: m.index, bad, good: keepCase(bad, /'$/.test(right) ? right + thing![1] : `${right} ${thing![1]}`), why: `«${m[0]}» es español. Delante de «${thing![1]}» va «${right}».` }); continue; }
    // «Desayuno pane e burro»: aquí es el verbo. «Se dice «colazione»» llevaba a «Colazione pane e burro», que no es una frase (docs/loop/ronda-20-profesor.md, I4).
    const eats = w === "desayuno" && /(?:^|[.!?,]\s*|(?<!\p{L})(?:io|e|ma|non|sempre|poi|di solito)\s+)$/iu.test(text.slice(0, m.index)) ? /^\s+(\p{L}+)/u.exec(text.slice(m.index + m[0].length))?.[1].toLowerCase() : undefined;
    if (eats && !/^(?:è|era|sono)$/.test(eats)) { const food = !/^(?:con|a|al|alle|alla|all|in|nel|sempre|presto|tardi|e|da|ogni)$/.test(eats); out.push({ start: m.index, bad: m[0], good: keepCase(m[0], `faccio colazione${food ? " con" : ""}`), why: "«Desayunar» no tiene verbo propio en italiano: se dice «fare colazione»." }); continue; }
    const sure = good.includes(",") ? whichOf(w, good.split(", "), before, text.slice(m.index + m[0].length)) : undefined;
    if (sure) { out.push({ start: m.index, bad: m[0], good: keepCase(m[0], sure.good), why: `«${m[0]}» es español. ${sure.why}` }); continue; }
    out.push({ start: m.index, bad: m[0], good: keepCase(m[0], good.split(",")[0]), why: `«${m[0]}» es español${good.includes(",") ? `: según el caso, ${good.split(", ").map((x) => `«${x}»`).join(" o ")}` : ""}.` });
  }
  // «No fumo», «no c'è»: sin coma detrás, «no» niega al verbo. A mitad de frase («un no costa poco») solo se afirma si no puede ser un nombre.
  for (const m of all(`(?<![\\p{L}'’])(no)\\s+(?:(c['’](?:è|era|erano))|(?:${CLIT}\\s+)?(\\p{L}+))(?!\\p{L})`)) {
    const w = lower(m[3] ?? ""), starts = /(?:^|[.!?;:]\s*|(?<!\p{L})(?:e|ma|perché)\s)$/iu.test(text.slice(0, m.index));
    if (/(?<!\p{L})(?:o|di|che|un|il|del|al)\s+$/iu.test(text.slice(0, m.index)) || CALLS.test(w) || /\p{L}[^.!?]*(?<!\p{L})se\s+$/iu.test(text.slice(0, m.index))) continue;   // «se no va a finire che…» es «si no»
    if (m[2] || (persons(w).length && (starts || !nounOf(w)))) add(m.index, m[1], "non", "Delante del verbo va «non»; «no» solo se usa suelto, para responder.");
  }
  // «Sono sete», «sono trent'anni»: hambre, sed, sueño y edad van con «avere».
  for (const m of all("(?<![\\p{L}'’]|(?<!\\p{L})ci\\s)(sono|sei|siamo|siete)\\s+(?:(?:molt[oa]|tant[oa]|così|sempre|già|anche)\\s+)?(fame|sete|sonno|fretta|ragione|torto|paura|voglia)(?!\\p{L})")) add(m.index, m[1], TO_AVERE[lower(m[1])], `«Tener ${({ fame: "hambre", sete: "sed", sonno: "sueño", fretta: "prisa", ragione: "razón", torto: "la culpa", paura: "miedo", voglia: "ganas" } as Record<string, string>)[lower(m[2])]}» va con «avere».`);
  for (const m of all("(?<=^|[.!?,]\\s*|(?<!\\p{L})(?:io|e|ma|tu)\\s)(sono|sei)(?=\\s+(?:vent|trent|quarant|cinquant|sessant|settant|ottant|novant)['’]anni\\s*(?:[.!?,]|$|e(?!\\p{L})))")) add(m.index, m[1], TO_AVERE[lower(m[1])], "La edad se dice con «avere»: «ho vent'anni».");
  // «Mia sorella ha alta»: ser y estar son «essere».
  for (const m of all("(?<![\\p{L}'’])(ho|hai|ha|abbiamo|avete|hanno)\\s+(?:(?:molto|così|troppo|tanto|un po['’]|sempre)\\s+)?(\\p{L}+)(?=\\s*(?:[.,!?]|$|(?:e|ma)(?!\\p{L})))")) {
    const w = lower(m[2]);
    if (adjOf(w)?.kind === "A" && adjOf(w)!.g && !tagsOf(w).some((t) => /^[MFP]/.test(t)) && !FIXED.test(w) && !DETS.has(w) && !/^nessun/.test(w) && !/(?:[aiu]t|[rstn]t|[eo]lt|s|rt)[oaie]$/.test(w)) add(m.index, m[1], TO_ESSERE[lower(m[1])], "«Ser» y «estar» son «essere»; «avere» es «tener».");
  }
  // «Io parla», «tu parlo»: cada persona tiene su forma.
  for (const m of all(`(?<=^|[.!?,;:]\\s*|(?<!\\p{L})(?:e|ma|perché|quando|se|anche)\\s)(io|tu|lui|lei|noi|voi|loro)\\s+(?:non\\s+)?(?:${CLIT}\\s+)?(\\p{L}+)(?!\\p{L})(?!['’])`)) {
    const w = lower(m[2]), who = PERSON[lower(m[1])], hits = persons(w);
    if (!hits.length || hits.some((h) => h.p === who) || (hits.some((h) => h.p > 2) && /(?<!\p{L})e\s+$/iu.test(text.slice(0, m.index))) || (verbForms(w).some((v) => v.person === who) && (lower(m[1]) === "lei" || /(?<!\p{L})(?:che|se|benché|sebbene|perché)(?!\p{L})/iu.test(text.slice(0, m.index)))) || nounOf(w) || (adjOf(w) && !hits.some((h) => /are$/.test(h.inf))) || new RegExp(`^${CLIT}$`).test(w)) continue;
    const hit = verbs && verbIndex(verbs).get(w)?.find((h) => h.tense !== "passato"), verb = hit && verbs.verbs.find((v) => v.inf === hit.inf), good = hit && verb ? formsOf(verb, hit.tense, verbs.verbs)[who] : undefined;
    if (good) add(m.index + m[0].length - m[2].length, m[2], good, `Con «${lower(m[1])}» va esa forma de «${hits[0].inf}».`);
  }
  // Una letra de más o de menos: la palabra no existe, y con una consonante doble o un acento sí. Hace falta saber qué palabras trae la app.
  if (tongue) for (const m of all("(?<![\\p{L}\\d-])(?:\\p{Ll}{4,}|(?<=^|[.!?]\\s+)\\p{Lu}\\p{Ll}{3,})(?![\\p{L}'’-])", "gu")) { const w = lower(m[0]), twin = Object.hasOwn(TWINS, w) ? TWINS[w] : undefined, fix = tongue(w) ? undefined : twin ? { good: twin, why: /[àò]$/.test(twin) ? "Le falta el acento de la última vocal." : twin.length > w.length ? "Lleva consonante doble, y se oye más larga." : "Aquí la consonante es simple." } : respell(w, (x) => tongue(x) === "it"); if (fix && (w === m[0] || tongue(fix.good) === "it")) add(m.index, m[0], fix.good, fix.why); }
  // Una sola letra donde van dos, en palabras cortas que el diccionario tiene por otra cosa.
  for (const m of all("(?<![\\p{L}'’])(quelo|quela|quele|dami|dimi|fami|dela|dele|nela|nele|sula|sule|dala|fano|dano|stano|vano|sano|oto)(?![\\p{L}'’])")) { const w = lower(m[1]); if (w !== "sano" && w !== "vano") add(m.index, m[1], w.replace(/([lmnt])([aeio])$/, "$1$1$2"), "Lleva consonante doble, y se oye más larga."); }
  for (const m of all("(?<![\\p{L}'’])\\p{L}+(?!\\p{L})")) { const good = Object.hasOwn(PLURALS, lower(m[0])) ? PLURALS[lower(m[0])] : undefined; if (good && (lower(m[0]) !== "lungi" || !/^\s+da(?:l|llo|lla|ll|i|gli|lle)?(?!\p{L})/u.test(text.slice(m.index + m[0].length)))) add(m.index, m[0], good, "Este plural tiene una forma propia."); }
  // «Un poco de pane», «mangio pan»: la cantidad y el pan, a medio traducir.
  for (const m of all("(?<!\\p{L})(un\\s+)?poco\\s+(?:de|di)(?=\\s+\\p{L})")) if (m[1] || /de$/i.test(m[0])) { if (/de$/i.test(m[0])) add(m.index, m[0], "un po' di", "«Po'» es «poco» cortado, por eso lleva apóstrofo."); }
  for (const m of all("(?<![\\p{L}'’])(pan)(?!\\p{L})(?!\\s+(?:di|bauletto|carré|grattato|dolce|pepato|bagnato|per\\s+focaccia)(?!\\p{L}))", "gu")) add(m.index, m[1], "pane", "«Pan» es español.");
  for (const m of all("(?<![\\p{L}'’])(ala|ale)\\s+(?=(\\p{Ll}+))", "gu")) if (nounOf(m[2])?.g === "f" || (m[1] === "ale" && NUMBERS.test(m[2]))) add(m.index, m[1], m[1] === "ala" ? "alla" : "alle", "«A» + «la» se junta con dos eles.");
  for (const m of all("(?<=(?<!\\p{L})(?:\\d+|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|\\p{L}+(?:dici|nta|nti|ntuno|ntun|ntidue|ntitré|quattro|cinque|sei|sette|nove))\\s+)(ani)(?!\\p{L})")) add(m.index, m[1], "anni", "«Anni» son los años; «ani», con una ene, es otra cosa.");
  for (const m of all("(?<![\\p{L}'’])(poso)(?=\\s+(\\p{L}+))")) if (isInfinitive(lower(m[2]))) add(m.index, m[1], "posso", "Lleva dos eses; con una, es «poso», otro verbo.");
  // «E me lavo», «e me fa male»: tras «e» también va «mi».
  for (const m of all("(?<=(?<!\\p{L})e\\s)(me|te)\\s+(fa\\s+male|fanno\\s+male|chiamo|sveglio|alzo|lavo|vesto|addormento|sento|riposo|diverto|annoio|arrabbio|preparo|chiami|svegli|alzi|lavi|vesti|addormenti|senti|riposi|diverti)(?!\\p{L})")) if (!/(?<!\p{L})(?:a|per|con|tra|fra|di|da)\s+\p{L}+\s+e\s+$/iu.test(text.slice(0, m.index))) add(m.index, m[1], `${lower(m[1])[0]}i`, `El pronombre es «${lower(m[1])[0]}i», no «${lower(m[1])}».`);
  for (const m of all("(?<![\\p{L}'’])(quant[aie])(?=\\s+cost(?:a|ano)\\s+(?:il|lo|la|i|gli|le|quest|quel|l['’]))")) add(m.index, m[1], "quanto", "Delante de «costa» o «costano», «quanto» no cambia.");
  // «La film», «una computer»: palabras de fuera, que no cambian en plural y son masculinas.
  for (const m of all("(?<![\\p{L}'’])(la|una|questa|quella|della|nella|sulla|alla|dalla)(?=\\s+(film|bar|computer|hotel|autobus|weekend|sport|taxi|tram|yogurt|club|garage|smartphone|caffè|tè)(?!\\p{L}))")) { const det = DETS.get(lower(m[1]))!, right = determiner(det, "m", "s", lower(m[2])); if (right) add(m.index, `${m[1]} ${m[2]}`, /'$/.test(right) ? right + m[2] : `${right} ${m[2]}`, `«${m[2]}» es masculino.`); }
  // «Ho molto fame»: delante de una cosa, «molto» concuerda; delante de un adjetivo («molto bella») no cambia.
  for (const m of all("(?<=(?<!\\p{L})(?:ho|hai|ha|abbiamo|avete|hanno|avevo|aveva|c['’]è|c['’]era|fa|bevo|beve|mangio|mangia|con)\\s+)(molto|tanto|poco|troppo)(?=\\s+(\\p{Ll}+)(?![\\p{L}'’]))")) { const n = pureNoun(m[2]); if (n?.g === "f" && n.n === "s") add(m.index, m[1], `${lower(m[1]).slice(0, -1)}a`, `«${m[2]}» es femenino: delante de una cosa, «${lower(m[1])}» concuerda con ella.`); }
  for (const m of all("(?<![\\p{L}'’])(la|il|lo)\\s+(internet)(?![\\p{L}-])")) add(m.index, m[0], "internet", "«Internet» va sin artículo.");
  /** «La schermo è nuova», «ho rotto la schermo»: tras un verbo, o con «è» o «del» detrás, «la» es el artículo y no «la veo» (docs/loop/ronda-15-principiante.md, 2). */
  const thing = (art: string, w: string, start: number, end: number): boolean => {
    if (!/^(?:la|lo|le)$/i.test(art) || /^(?:meno|disco)$/.test(w) || (w === "numero" && /^\s+(?:\d|un[oa]?(?!\p{L})|due|tre|quattro|cinque|sei|sette|otto|nove|dieci)/u.test(text.slice(end))) || !persons(w).length || persons(w).some((h) => h.p !== 0 && h.p !== 1)) return false;
    if (NEVER_VERB.test(w) || /^\s+(?:(?:non\s+)?(?:è|era|sarà)(?!\p{L})|(?:del|dello|della|dei|degli|delle)\s|dell['’])/u.test(text.slice(end))) return true;
    const before = text.slice(0, start), [, prior = "", verb = ""] = /(?:(\p{L}+)['’]?\s+)?(\p{L}+)\s+$/u.exec(before) ?? [], v = lower(verb);
    if (/^(?:lo|la|li|le|l|ne)$/i.test(prior) || /(?<!\p{L})(?:se|quando|appena|mentre|che|dove|come|perché|e|ma|poi)\s[^.!?;]*$/iu.test(before)) return false;
    return (persons(v).length > 0 && !nounOf(v)) || (/^(?:ho|hai|ha|abbiamo|avete|hanno)$/i.test(prior) && (tagsOf(v).some((t) => /^P/.test(t)) || adjOf(v)?.kind === "P" || /^pers[oaie]$/.test(v)));
  };
  // «Questa zaino», «molte libri», «uno panino»: el determinante concuerda con lo que viene detrás.
  for (const m of all("(?<![\\p{L}'’])(\\p{L}+)(?=\\s+(\\p{Ll}+)(?![\\p{L}'’]))")) {
    const det = DETS.get(lower(m[1])), w = m[2], n = pureNoun(w) ?? (/^(?:gli|lo)$/i.test(m[1]) && SURE_NOUN.test(w) && nounOf(w)?.n === det?.n ? nounOf(w) : undefined) ?? (det?.set === "un" || /^(?:il|i|del|al|dal|nel|sul|dei|quest[oaie]|quel|quell[oae]|quei|quegli|(?:molt|tant|poc|poch|tropp|altr)[aie])$/i.test(m[1]) ? nounAfter(w) : undefined) ?? (thing(m[1], w, m.index, m.index + m[0].length + /^\s+\p{L}+/u.exec(text.slice(m.index + m[0].length))![0].length) ? nounOf(w) : undefined) ?? (det?.set === "quel" ? (SURE_NOUN.test(w) || /^amic(?:o|a|i|he)$/.test(w) ? nounOf(w) : HE_THING.test(w) ? { g: "m" as const, n: "s" as const } : SHE_THING.test(w) ? { g: "f" as const, n: "s" as const } : undefined) : undefined) ?? thingAfter(m[1], det, w);
    if (!det?.g || !det.n || !n?.n || det.stem === "tutt" || (det.g === "m" && det.n === "s" && /^(?:molt|tant|poc|tropp|quant|altr)/.test(lower(m[1])))) continue;
    if (lower(m[1]) === "uno" && n.g === "m" && n.n === "s" && !/^(?:s[^aeiou]|z|gn|ps|pn|x|y|i[aeou])/.test(w)) { add(m.index, m[1], "un", "«Uno» solo va delante de s + consonante, z, gn o ps."); continue; }
    if (det.g === n.g && det.n === n.n) {
      // «Gli gatti», «lo armadio», «dello amico»: el artículo es del género bueno, pero no el que pide el sonido que sigue.
      const right = det.set === "four" || (det.set === "quel" && (n.g === "f" || w === "aspetto")) /* «quella informazione» vale sin apóstrofo; «per quello aspetto» es de «aspettare» */ || /^(?:h|j|w|x|y|pn|ch(?:ef|alet|oc)|i[aeou]|[iu]$)/.test(w) || (det.set === "un" && n.g === "f") ? undefined : determiner(det, n.g, n.n, w);
      if (right && right !== lower(m[1])) add(m.index, `${m[1]} ${w}`, /'$/.test(right) ? right + w : `${right} ${w}`, `Delante de «${w}» ${/^[aeiouàèéìòù]/.test(w) ? "(empieza por vocal)" : /^(?:s[^aeiou]|z|gn|ps)/.test(w) ? "(empieza por s + consonante, z, gn o ps)" : "(empieza por consonante simple)"} va «${right}».`);
      continue;
    }
    const good = [...DETS].find(([x, d]) => d.set === det.set && d.stem === det.stem && d.prep === det.prep && d.g === n.g && d.n === n.n && (det.set !== "quel" || (/^(?:s[^aeiou]|z|gn|ps)/.test(w) ? /^quel(?:lo|la|gli|le)$/ : /^[aeiou]/.test(w) ? /^quel(?:gli|le)$/ : /^que(?:l|lla|i|lle)$/).test(x)) && (det.set !== "def" || n.g === "f" || (/^(?:s[^aeiou]|z|gn|ps)/.test(w) ? /(?:lo|gli)$/ : /^[aeiou]/.test(w) ? /gli$/ : /(?:il|[aeou]l|i)$(?<!gli)/).test(x)) && (det.set !== "un" || x === (n.g === "f" ? "una" : /^(?:s[^aeiou]|z|gn|ps)/.test(w) ? "uno" : "un")))?.[0];
    if (!good || /['’]/.test(good)) continue;
    // «Sul mio scrivania»: cambian los dos, «sulla mia». Arreglar solo el posesivo dejaba «sul mia» (docs/loop/ronda-14.md, barrido de pantallas).
    const art = /^(?:mi|tu|su|nostr|vostr)$/.test(det.stem ?? "") ? /(\p{L}+)(\s+)$/u.exec(text.slice(0, m.index)) : null, ad = art && DETS.get(lower(art[1]));
    const artGood = art && ad && (ad.set === "def" || ad.set === "un") && ad.g && (ad.g !== n.g || ad.n !== n.n) ? determiner(ad, n.g, n.n, good) : undefined;
    if (art && artGood) add(m.index - art[0].length, art[0] + m[1], `${artGood} ${good}`, `«${w}» es ${KIND(n.g, n.n)}, y lo siguen los dos.`);
    else add(m.index, m[1], good, `«${w}» es ${KIND(n.g, n.n)}.`);
  }
  // «Una camicia bianco»: el adjetivo pegado a su sustantivo.
  for (const m of all("(?<!\\p{L})(\\p{Ll}+)(?=(\\s+)(\\p{Ll}+)(?![\\p{L}'’]))", "gu")) {
    const w = m[3], at = m.index + m[1].length + m[2].length;
    const n = pureNoun(m[1]), adj = adjOf(w);
    if (!n?.n || adj?.kind !== "A" || FIXED.test(w) || DETS.has(w) || persons(w).length > 0 || isInfinitive(w) || /^(?:prim[ao]|dopo|fino|pure|dire|insieme|ros[ao]|blu|viola|dispari|pari|viv[oaie]|null[ao]|nessun[oa]|niente|spesso|poco|andata|divers[ei]|pers[eio])$/.test(w) || /(?<!\p{L})(?:a|ad|in|di|da|con|per|su|tra|fra)\s+$/iu.test(text.slice(0, m.index)) || (!EVERYDAY.test(w) && tagsOf(w).some((t) => !/^A/.test(t)))) continue;
    if ((!adj.g || adj.g === n.g) && (!adj.n || adj.n === n.n)) continue;
    const good = inflect(w, `A${n.g}${n.n}`);
    if (good && good !== w) add(at, w, good, `Va con «${m[1]}», que es ${KIND(n.g, n.n)}.`);
  }
  for (const m of all("(?<!\\p{L})(qual)['’]\\s*(è|era)(?!\\p{L})")) add(m.index, m[0], `qual ${m[2]}`, "«Qual è» va sin apóstrofo.");
  // «La cena è lista»: «lista» es una lista.
  for (const m of all("(?<=(?<!\\p{L})(?:sono|sei|è|siamo|siete|era|erano|sarà)\\s+(?:(?:già|quasi|non|tutto)\\s+)?)(list[oaie])(?=\\s*(?:[.,!?]|$)|\\s+(?:il|lo|la|i|gli|le|per)(?!\\p{L})|\\s+l['’])")) add(m.index, m[1], `pront${lower(m[1]).slice(-1)}`, "«Listo» es «pronto»; «lista» en italiano es una lista.");
  // «Sta pronta», «sto stanca»: el estado va con «essere».
  for (const m of all("(?<![\\p{L}'’])(sto|stai|sta|stiamo|state|stanno)(?=\\s+(?:(?:molto|così|un po['’]|già|quasi|troppo)\\s+)?(?:pront|stanc|content|trist|felic|malat|arrabbiat|occupat|sporc|pulit|rott|vuot|pien|nervos|preoccupat|innamorat)[oaie](?!\\p{L}))")) if (lower(m[1]) !== "state" || /(?:^|[.!?,]\s*|(?<!\p{L})(?:voi|non)\s+)$/iu.test(text.slice(0, m.index))) add(m.index, m[1], ({ sto: "sono", stai: "sei", sta: "è", stiamo: "siamo", state: "siete", stanno: "sono" } as Record<string, string>)[lower(m[1])], "Cómo está alguien o algo va con «essere»; con «stare», solo «bene», «male» y pocas más.");
  // «Nessun posto è sicura»: lo que se dice de una cosa concuerda con ella.
  for (const m of all("(?<=^|[.!?]\\s*)(?:\\p{L}+\\s+|l['’]|un['’])(\\p{Ll}+)\\s+(?:non\\s+)?(?:è|era|sembra|sono|erano)\\s+(?:(?:molto|così|troppo|tanto|davvero|già|sempre|più)\\s+)?(\\p{Ll}+)(?=\\s*(?:[.!?]|$))", "gu")) {
    const det = DETS.get(lower(m[0].match(/^\p{L}+/u)![0])), n = pureNoun(m[1]) ?? (det?.g === nounAfter(m[1])?.g ? nounAfter(m[1]) : undefined), adj = adjOf(m[2]), good = n?.n && adj?.kind === "A" && adj.g && adj.n && (EVERYDAY.test(m[2]) || !tagsOf(m[2]).some((t) => /^[MFP]/.test(t))) && (adj.g !== n.g || adj.n !== n.n) ? inflect(m[2], `A${n.g}${n.n}`) : undefined;
    if ((det || /^nessun/i.test(m[0])) && good && good !== m[2] && !FIXED.test(m[2])) add(m.index + m[0].length - m[2].length, m[2], good, `Va con «${m[1]}», que es ${KIND(n!.g, n!.n)}.`);
  }
  // «Lui è arrivata», «lui è stanca».
  for (const m of all("(?<![\\p{L}'’]|(?<!\\p{L})a\\s)[Ll]ui\\s+(?:non\\s+)?(?:si\\s+)?(?:è|era|sarà|sembra)\\s+(?:(?:già|molto|più|così|sempre|appena|un po['’]|stat[oa])\\s+)?(\\p{Ll}+a)(?![\\p{L}'’])", "gu")) {
    const w = m[1], adj = adjOf(w), good = w.replace(/a$/, "o");
    if (adj?.g === "f" && adj.n === "s" && adjOf(good)?.g === "m" && (EVERYDAY.test(w) || !nounOf(w))) add(m.index + m[0].length - w.length, w, good, "Con «lui» va en masculino.");
  }
  // «C'è nessun pericolo»: sin pregunta, delante va «non».
  for (const m of all("(?<![\\p{L}'’])(c['’]è|ci\\s+sono)(?=\\s+(?:nessun\\p{L}*|niente|nulla)(?!\\p{L})[^?]*(?:[.!]|$))")) if (!/(?<!\p{L})(?:non|né|se|quando|senza)\s+(?:\p{L}+\s+)?$/iu.test(text.slice(0, m.index)) && !/^[^.!]*\?/.test(text.slice(m.index))) add(m.index, m[1], `non ${lower(m[1])}`, "Si «nessuno», «niente» o «nulla» van detrás del verbo, delante va «non».");
  for (const m of all("(?<![\\p{L}'’])(una|la|mia|tua|sua)\\s+direzione\\s+(?:di\\s+)?(?=(?:mail|e-?mail|posta|casa)(?!\\p{L}))")) add(m.index, m[0].trimEnd(), ({ una: "un indirizzo", la: "l'indirizzo", mia: "mio indirizzo", tua: "tuo indirizzo", sua: "suo indirizzo" } as Record<string, string>)[lower(m[1])], "La dirección de una casa o de un correo es «l'indirizzo»; «direzione» es el rumbo.");
  for (const m of all("(?<=(?<!\\p{L})(?:ho|hai|ha|abbiamo|avete|hanno)\\s+(?:sempre\\s+|già\\s+)?)(la|il)\\s+(fame|sete|sonno|fretta|paura)(?=\\s*(?:[.,!?]|$))")) add(m.index, m[0], m[2], `«Tener ${({ fame: "hambre", sete: "sed", sonno: "sueño", fretta: "prisa", paura: "miedo" } as Record<string, string>)[lower(m[2])]}» va sin artículo, igual que en español.`);
  // «Sono bene, ma…»: cómo está alguien, con «bene» o «male», es «stare» (docs/loop/ronda-13-profesor.md, I6). «È bene saperlo» y «questo è male» son otra cosa.
  for (const m of all("(?<![\\p{L}'’]|(?<!\\p{L})ci\\s)(sono|sei|siamo|siete|è)(?=\\s+(?:(?:molto|abbastanza|così|davvero|proprio|tutt[ie])\\s+)?(bene|male)\\s*(?:[.,!?]|$|(?:e|ma|perché|oggi|adesso|ora|grazie|qui|però)(?!\\p{L})))")) {
    const v = lower(m[1]), before = text.slice(0, m.index), they = /(?<!\p{L})(?:loro|(?:i|gli|le)\s+(?:(?:miei|tuoi|suoi|mie|tue|sue|nostr[ie]|vostr[ie])\s+)?\p{L}+)\s+(?:non\s+)?$/iu.test(before);
    if (/^\s+così male/iu.test(text.slice(m.index + m[1].length)) || (v === "è" && !/(?<!\p{L})(?:[Ll]ui|[Ll]ei|(?:[Mm]i|[Tt]u|[Ss]u)[oa]\s+\p{Ll}+)\s+(?:non\s+)?$/u.test(before)) || (v === "sono" && /(?:^|[.!?]\s*)(?:[Qq]uest[ei]|[Qq]uell[ei]|[Cc]ose)\s+(?:non\s+)?$/u.test(before))) continue;
    add(m.index, m[1], v === "sono" && they ? "stanno" : STAND[v], `Con «${lower(m[2])}», cómo está alguien se dice con «stare». «Essere» va con adjetivos: «sono stanco».`);
  }
  // «Alle otto e quarto», «alle nove meno quarto», «alle nove e media».
  for (const m of all("(?<!\\p{L})(e|meno)\\s+(quarto|media)(?!\\p{L})")) if (HOUR_BEFORE.test(text.slice(0, m.index)) && !(m[1].toLowerCase() === "meno" && /media/i.test(m[2]))) add(m.index, m[0], /media/i.test(m[2]) ? "e mezza" : `${lower(m[1])} un quarto`, /media/i.test(m[2]) ? "La media hora del reloj es «e mezza»." : "En la hora, el cuarto lleva «un».");
  // «Sono da Roma»: el origen con «essere» va con «di», y con un país, «vengo da».
  for (const m of all("(?<![\\p{L}'’]|(?<!\\p{L})ci\\s)([Ss]ono|[Ss]ei|[Ss]iamo|[Ss]iete)\\s+(da)\\s+(\\p{Lu}\\p{L}+(?:\\s\\p{Lu}\\p{L}+)?)(?!\\s+(?:a|in|fino|per|da)(?!\\p{L}))", "gu")) if (CITIES.test(m[3])) add(m.index + m[1].length + m[0].slice(m[1].length).indexOf("da"), "da", "di", `De qué ciudad eres se dice con «di»: «${lower(m[1])} di ${m[3]}». «Da» va con «venire»: «vengo da ${m[3]}».`);
  for (const m of all("(?<![\\p{L}'’]|(?<!\\p{L})ci\\s)([Ss]ono|[Ss]ei|[Ss]iamo|[Ss]iete)\\s+(?:dal|dalla|dall['’]|dagli)\\s*(\\p{Lu}\\p{L}+)", "gu")) if (COUNTRIES.test(m[2])) add(m.index, m[1], ({ sono: "vengo", sei: "vieni", siamo: "veniamo", siete: "venite" } as Record<string, string>)[lower(m[1])], "Con el nombre de un país se usa «venire»; con «essere» va la nacionalidad («sono cileno»).");
  // «So Marco», «so Roma»; «conosco dov'è», «conosco che».
  for (const m of all("(?<![\\p{L}'’])([Ss]o|[Ss]appiamo|[Ss]apete)\\s+(\\p{Lu}\\p{Ll}+)(?=\\s*(?:[.,!?]|$)|\\s+(?:e|ma|da|molto|bene|abbastanza)(?!\\p{L}))", "gu")) if (!/^\s+a memoria/iu.test(text.slice(m.index + m[0].length))) add(m.index, m[1], KNOW[lower(m[1])], "Conocer a una persona o un lugar es «conoscere»; «sapere» es saber algo.");
  for (const m of all("(?<![\\p{L}'’]|(?<!\\p{L})(?:mi|ti|si|ci|vi|lo|la|li|le|ne|che|l['’])\\s?)(conosco|conosci|conosce|conosciamo|conoscete|conoscono)(?=\\s+(?:che|cosa|cos['’]è|come|com['’]è|dove|dov['’]è|quando|perché|quanto|se)(?!\\p{L}))")) add(m.index, m[1], Object.keys(KNOW).find((k) => KNOW[k] === lower(m[1]))!, "Saber algo es «sapere»; «conoscere» es para personas y lugares.");
  // «Quanti fratelli hai? Ho tre», «bevo due al giorno»: la cantidad cierra la frase sin decir de qué, y falta «ne» (docs/loop/ronda-22-profesor.md, I1).
  for (const m of all(`(?<=(?:^|[.!?,;:]|(?<!\\p{L})(?:e|ma|io|tu|noi|voi|non|di \\p{L}+))\\s*)(ho|hai|abbiamo|avete|hanno|bevo|bevi|beviamo|bevete|bevono|mangio|mangi|mangiamo|mangiate|mangiano|prendo|prendi|prendiamo|prendete|prendono|voglio|vuoi|vogliamo|volete|vogliono|vorrei|compro|compri|compriamo|comprate|comprano|leggo|leggi|leggiamo|leggete|leggono)\\s+(due|tre|quattro|cinque|sei|sette|otto|nove|dieci|molt[ie]|tant[ie]|tantissim[ie]|poch[ie]|parecchi|parecchie)(?=(?:\\s+(?:al giorno|alla settimana|a settimana|al mese|all['’]anno|ogni giorno))?\\s*(?:[.!?;]|$))`)) add(m.index, m[1], keepCase(m[1], `ne ${lower(m[1])}`), "Cuando dices cuántos sin repetir la cosa, «ne» va delante del verbo.");
  // «Facilemente», «lentomente».
  for (const m of all("(?<![\\p{L}'’])\\p{L}+mente(?!\\p{L})")) { const fix = menteFix(m[0]); if (fix) add(m.index, m[0], fix.good, fix.why); }
  for (const r of [...ownVerbRules(text, verbs), ...ownCalques(text)]) if (!out.some((o) => o.start < r.start + r.bad.length && r.start < o.start + o.bad.length)) out.push(r);
  return out;
}
