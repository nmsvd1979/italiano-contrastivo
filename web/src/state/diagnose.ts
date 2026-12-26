/**
 * «Tu error»: explica el error concreto comparando lo que escribiste (o elegiste) con la respuesta correcta, palabra por palabra.
 * Es local (sin internet): reconoce conjugación (con las tablas de Verbos), auxiliar, artículo, preposición, pronombre, acento,
 * consonante doble, terminación, ortografía, palabras que faltan o sobran y el orden. Auditoría 2026-12-20, B1.
 *
 * Regla de oro (2026-12-23): solo se nombra una causa que se puede SABER con las dos frases a la vista. «Scusi» por «Scusa» decía
 * «concuerda en género y número», y era el trato. Una causa falsa enseña mal: ante la duda se dice qué va y qué no, sin porqué.
 */
import { menteFix } from "./adverbs";
import { closeness, closest, distance, EITHER_PERSON, formal, likeness, modalAux, NEAR_ENOUGH, wordsOf } from "./equivalents";
import type { AnyTense, VerbsDoc } from "./verbs";
import { REMOTE } from "./frequentErrors";
import { BOTH_AUX, formErrors } from "./formErrors";
import { slipsIn } from "./ownNotes";
import { clearPerson, otherClitic } from "./otherPerson";
import { adjOf, GERUND_WHY, gerundFix, isInfinitive, isVerbForm, nounOf, verbForms, isItalian } from "./lexicon";
import { verbSlip } from "./spanishPerson";
import { ROOT_CAUSES, typicalErrors } from "./typicalErrors";
import { congiuntivo, endingNote, futureNote, verbIndex, type VerbHit } from "./verbForms";

export type DiagnoseCtx = { verbs?: VerbsDoc; gloss?: (word: string) => string | undefined; /** ¿La palabra sale en los textos italianos de la app, solo en los españoles, o en ninguno? */ tongue?: (word: string) => "it" | "es" | undefined; /** Todas las respuestas aceptadas: se explica contra la más parecida, para no culpar a una palabra que otra trae. */ accepted?: readonly string[]; /** La consigna en español: dice el género, el número o la palabra que se pide. */ es?: string; /** Solo vale lo que se oyó (dictado) o la opción buena: no se duda de si lo tuyo también vale. */ exact?: boolean; /** Ejercicio de escucha: la respuesta es lo que suena. */ heard?: boolean; /** Un hueco: todo lo escrito está en el sitio de la respuesta. */ gap?: boolean };

const PERSON_ES = ["yo (io)", "tú (tu)", "él o ella, y también usted (lui / lei / Lei)", "nosotros (noi)", "ustedes / vosotros (voi)", "ellos (loro)"];
const TENSE_ES: Record<AnyTense, string> = { presente: "presente", imperfetto: "imperfetto", futuro: "futuro", condizionale: "condicional", passato: "passato prossimo" };
const ARTICLES = new Set(["il", "lo", "la", "l'", "i", "gli", "le", "un", "uno", "una", "un'"]);
const PREPS = new Set(["a", "di", "da", "in", "con", "su", "per", "tra", "fra",
  "al", "allo", "alla", "all'", "ai", "agli", "alle", "del", "dello", "della", "dell'", "dei", "degli", "delle",
  "dal", "dallo", "dalla", "dall'", "dai", "dagli", "dalle", "nel", "nello", "nella", "nell'", "nei", "negli", "nelle",
  "sul", "sullo", "sulla", "sull'", "sui", "sugli", "sulle"]);
const PRONOUNS = new Set(["mi", "ti", "si", "ci", "vi", "lo", "la", "li", "le", "gli", "ne", "me", "te", "se", "ce", "ve", "glielo", "gliela", "lui", "lei", "loro", "noi", "voi", "io", "tu"]);

const words = wordsOf;
/** «un' amica» → «un'amica», para mostrarlo. */
const show = (ws: readonly string[]) => ws.join(" ").replace(/' (?=\p{L})/gu, "'");
const noAccent = (w: string) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const single = (w: string) => w.replace(/([b-df-hj-np-tv-z])\1/g, "$1");

export const isDeterminer = (w: string) => ARTICLES.has(w) || PREPS.has(w);

/** Parejas en las que solo cambia el trato. */
const TU_FORM = new Set(["scusa", "scusami"]);
const LEI_FORM = new Set(["scusi", "mi scusi"]);
const FOR_ALL = new Set(["salve", "buongiorno", "buonasera", "arrivederci"]);
/** ¿Lo que falló es el trato (tú / usted)? Entonces se dice; si no, nada. Lo usan «Tu error» y la pista del hueco. */
/** `sentence`: la frase entera. «Buonasera, Marco. Come stai?» es de tú: ahí «ciao» no falla por el trato (docs/loop/ronda-03-principiante.md, G1). */
export function registerNote(said: string, right: string, sentence = right, es = ""): string | undefined {
  const w = words(said).join(" "), r = words(right).join(" ");
  if (w === "ciao" && FOR_ALL.has(r) && formal(es, sentence)) return "Trato: «ciao» es de confianza (tú). Con usted se usa otro saludo.";
  if (TU_FORM.has(w) && LEI_FORM.has(r)) return `Trato: «${w}» es de tú; aquí se habla de usted (Lei).`;
  if (LEI_FORM.has(w) && TU_FORM.has(r)) return `Trato: «${w}» es de usted (Lei); aquí se habla de tú.`;
  return undefined;
}

/** «Smetti di leggere» por «smetta di leggere», «cerca» por «cerchi»: el pedido de tú donde va el de usted (docs/loop/ronda-12-profesor.md, menor 4). */
const toUsted = (w: string, r: string): boolean => verbForms(r).some((v) => v.tense === "s" && v.person === 2 && !verbForms(r).some((x) => x.tense === "p" && x.person === 2) && verbForms(w).some((x) => x.inf === v.inf && x.tense === "p" && x.person === (/are$/.test(v.inf) ? 2 : 1)));

const FORMAL_PERSON = /\b(signora|signore|signor|signorina|professore|professoressa|professor|dottore|dottoressa|dottor)\b/i;
const TU_VERB = /\b(stai|scusa|sei|ti chiami|come ti|hai|vuoi|puoi|parli)\b/i;
const TU_TO_LEI: Record<string, string> = { stai: "sta", scusa: "scusi", sei: "è", "ti chiami": "si chiama", "come ti": "come si", hai: "ha", vuoi: "vuole", puoi: "può", parli: "parla" };
/** Texto propio: habla a alguien de usted («professoressa») con una forma de tú («stai»). Se mira frase por frase y solo si se dirige a esa persona. */
export function mixedRegister(text: string): string | undefined {
  // El saludo y la pregunta van seguidos («Buonasera professoressa. Come stai?»): se mira el texto hasta que se nombre a otra persona.
  const parts = text.split(/\n+/).flatMap((l) => l.split(/(?<=\bciao\b[^.!?]*[.!?])/i));
  for (const p of parts) {
    const who = p.match(FORMAL_PERSON), verb = p.match(TU_VERB);
    if (!who || !verb || /\b(?:la|il|lo|una|un|mia|mio|alla|al|della|del|con|per) (?:mi[ao] )?$/i.test(p.slice(0, who.index))) continue;
    const lei = TU_TO_LEI[verb[0].toLowerCase()];
    return `Con «${who[0]}» se habla de usted: «${verb[0]}» es de tú. Di «${lei}».`;
  }
  return undefined;
}

/** Formas de verbo que también son otra palabra (sale = sal, porta = puerta): de ellas no se afirma que sean un verbo. */
const ALSO_NOUN = new Set(["dai", "sei", "sale", "porta", "porti", "letto", "conto", "conti", "parte", "parti", "volta", "ora", "cena", "lavoro", "lavori", "studio", "studi", "gioco", "giochi", "ballo", "aiuto", "arrivo", "arrivi", "suono", "ricordo", "ricordi", "viaggio", "viaggi", "presto", "domanda", "cucina", "danno", "costa", "prova", "pranzo", "uso", "visita", "regalo", "sogno"]);
const ESSERE = new Set(["sono", "sei", "è", "siamo", "siete", "ero", "eri", "era", "eravamo", "eravate", "erano", "sarò", "sarai", "sarà", "saremo", "sarete", "saranno", "sarei", "saresti", "sarebbe", "saremmo", "sareste", "sarebbero"]);
/** «Mi sono», «ti sei»… con el pronombre de la misma persona: es un reflexivo. «Mi è successo» no lo es. */
const REFLEXIVE_ESSERE: Record<string, RegExp> = { mi: /^sono$/, ti: /^sei$/, si: /^(è|sono)$/, ci: /^siamo$/, vi: /^siete$/ };
const ADVERB = new Set(["molto", "così", "più", "meno", "troppo", "sempre", "non", "già", "tanto", "poco", "proprio", "davvero", "ancora", "appena"]);
/** Tras «essere», estas no cambian: no hay concordancia. */
const INVARIABLE = new Set(["bene", "male", "tardi", "presto", "oggi", "ieri", "domani", "fuori", "sopra", "sotto", "dentro", "insieme", "sempre", "meglio", "peggio", "come", "dove", "vicino", "lontano"]);
const POSSESSIVE = /^(mi[oae]|miei|tu[oae]|tuoi|su[oae]|suoi|nostr[oaie]|vostr[oaie]|loro)$/;
/** Tras un nombre de persona o un intensificador, «molto» acompaña a un adjetivo. */
const PERSON_WORD = /^(?:sembr|divent|rest|riman)/;
const DEFINITE = new Set(["il", "lo", "la", "l'", "i", "gli", "le"]);
const prepBase = (p: string): string =>
  /^(a|al|allo|alla|all'|ai|agli|alle)$/.test(p) ? "a" : /^(di|del|dello|della|dell'|dei|degli|delle)$/.test(p) ? "di" : /^(da|dal|dallo|dalla|dall'|dai|dagli|dalle)$/.test(p) ? "da"
    : /^(in|nel|nello|nella|nell'|nei|negli|nelle)$/.test(p) ? "in" : /^(su|sul|sullo|sulla|sull'|sui|sugli|sulle)$/.test(p) ? "su" : p;

type Place = { /** La palabra que sigue a la tuya, en tu frase. */ mineNext?: string; /** La palabra que va después de la siguiente. */ after?: string; prev?: string; prev2?: string; prev3?: string; next?: string; /** ¿Tu frase sigue con la misma palabra que la respuesta? */ sameNext?: boolean; /** ¿Y venía de la misma? */ samePrev?: boolean; /** Dos palabras antes, en tu frase. */ minePrev2?: string; /** ¿O con otra forma de la misma? */ kinNext?: boolean; /** La frase correcta es una pregunta. */ question: boolean; /** La frase correcta entera. */ sentence?: string };
const persons = (hits: VerbHit[]): string => [...new Set(hits.map((h) => h.person))].map((p) => PERSON_ES[p]).join(", o ");
/**
 * «Guarda» y «guardi» son presente (él / tú) y también imperativo (tú / usted), justo al revés: al comienzo de una frase que no pregunta no se
 * puede saber cuál es, y no se nombra la persona.
 */
const maybeImperative = (h: VerbHit, at: Place): boolean =>
  h.tense === "presente" && h.inf.endsWith("are") && (h.person === 1 || h.person === 2) && !at.question && (!at.prev || at.prev === "e" || (/^(mi|ti|si|non)$/.test(at.prev) && !at.prev2));   // «apri la porta e lascia…»: tras «e» sigue la orden

/** El participio de la tabla («andato») y sus cuatro terminaciones → el auxiliar de ese verbo. */
const auxOf = (participle: string, doc: VerbsDoc): string | undefined => {
  const hits = new Set(doc.verbs.filter((v) => v.participio && v.participio.length === participle.length && v.participio.slice(0, -1) === participle.slice(0, -1) && /[oaie]$/.test(participle)).map((v) => v.aux));
  return hits.size === 1 ? [...hits][0] : undefined;
};

const undouble = (w: string): string => w.replace(/([b-df-hj-np-tv-z])\1/g, "$1");
/** Participios irregulares de verbos que no están en la tabla. La terminación sola no basta: «cravatta», «gatto» y «piatto» no son verbos (docs/loop/ronda-20.md, G1). */
const IRREGULAR = /^(?:a(?:mm|cc)ess|(?:per|pro|com|s|ri|tras|di)mess|(?:s|ri)?copert|apert|offert|soffert|mort|(?:con)?vint|dipint|(?:di|co)strutt|(?:cor|di)?rett|elett|lett|(?:de|i)?scritt|fatt|soddisfatt|dett|cott|rott|interrott|(?:pro|tra)dott|nat|(?:di|de|esclu|inclu|conclu|deci|ucci|divi|delu|offe|dife|spe|acce|sorpre|appre|compre|pre|sce|re|chiu|confu|diffu)s|(?:ri|s)?mos|pers|cors|pars|(?:na|ri)scost|rimast|(?:pro|com|dis|op|sup|ris|es)post|(?:rag)?giunt|piant|spent|scelt|tolt|(?:rac)?colt|risolt|rivolt|corrett|strett|pres|vist|chiest|successo?|discuss|mess|scoss|moss|viss|asciutt|cint|tint|spint|fint)[oaie]$/;

/** Terminación española en el participio («dormido» por «dormito») o participio regular inventado («chieduto»). No dice la respuesta: sirve de pista. */
export function participleNote(w: string, r: string, verbs?: VerbsDoc): string | undefined {
  const m = r.match(/^(.+)(at|it|ut)([oaie])$/), d = m && w.match(/^(.+)(ad|id|ud)([oaie])$/);
  if (m && d && d[1] === m[1]) return `Participio: terminaste en «-${d[2]}${d[3]}», como en español. En italiano es «-${m[2]}${m[3]}», con «t».`;
  if (/at[oaie]$/.test(r) && /(?:it|ut)[oaie]$/.test(w) && w.slice(0, -3) === r.slice(0, -3)) return "Participio: los verbos en «-are» lo forman con «-ato».";
  const v = /[oaie]$/.test(r) ? verbs?.verbs.find((x) => x.participio && x.participio.slice(0, -1) === r.slice(0, -1) && x.participio.length === r.length) : undefined;
  if (/ut[oaie]$/.test(r) && /(?:id|it)[oaie]$/.test(w) && w.slice(0, -3) === r.slice(0, -3).replace(/i$/, ""))
    return v?.inf.endsWith("ire") || /venut/.test(r) ? `Participio: «${v?.inf ?? "venire"}» no sigue la regla de los verbos en «-ire», tiene una forma propia que hay que aprender.` : "Participio: muchos verbos en «-ere», como este, lo forman con «-uto», no con «-ido» ni «-ito».";
  if (undouble(w) === undouble(r)) return undefined;   // «sodisfato»: solo falta una consonante
  if (/(?:at|it|ut|ad|id|ud)[oaie]$/.test(w) && !/(?:at|it|ut)[oaie]$/.test(r) && w.slice(0, 3) === (v?.inf ?? r).slice(0, 3)) {
    if (v || IRREGULAR.test(r)) return v ? `Participio: «${v.inf}» no sigue la regla, tiene una forma propia que hay que aprender.` : "Participio: este verbo no sigue la regla, tiene una forma propia que hay que aprender.";
  }
  return undefined;
}
/** «a la» por «alla»: la preposición y el artículo se escriben juntos. */
const FUSED: Record<string, string> = Object.fromEntries((["a", "da", "di", "in", "su"] as const).flatMap((p) => ["il", "lo", "la", "i", "gli", "le"].map((a) => {
  const stem = p === "di" ? "de" : p === "in" ? "ne" : p;
  return [`${p} ${a}`, a === "il" ? `${stem}l` : a === "i" ? `${stem}i` : a === "gli" ? `${stem}gli` : `${stem}l${a}`];
})));
const fusedNote = (mine: string[], r: string): string | undefined => {
  const hit = Object.entries(FUSED).find(([two, one]) => one === r && ` ${mine.join(" ")} `.includes(` ${two} `));
  return hit && `En italiano «${hit[0].replace(" ", "» y «")}» se juntan en una sola palabra.`;
};

/** Fórmulas traducidas palabra por palabra: [lo escrito, lo que lleva la respuesta, por qué]. Solo cuentan si la respuesta era justo esa fórmula. */
const PHRASES: [RegExp, RegExp, string][] = [
  [/ già non /, / non .* più /, "Orden y palabra: «ya no» se dice «non… più» (non vivo più), no «già non»."],
  [/ (?:ho|hai|ha|abbiamo|avete|hanno|avevo|avevi|aveva|avevamo|avevate|avevano)(?: avuto)? che /, / (?:dov|bisogn)/, "«Tener que» se dice con «dovere»: «devo andare», «ho dovuto andare». «Avere che» no existe con ese sentido."],
  [/ a punto di /, / (?:per|sul punto di) /, "«A punto de» se dice «stare per» + infinitivo: «sto per uscire»."],
  [/ buon[oi]? giorni /, / buongiorno /, "Saludo: del español sale «buenos días», pero en italiano va en singular y en una palabra: «buongiorno»."],
  [/ (?:buone (?:sere|tardi)|buon[ae] tard[ei]|buone pomeriggi[o]?) /, / buonasera /, "Saludo: en italiano va en singular y en una palabra: «buonasera»."],
  [/ buone (?:notti|notte) /, / buonanotte /, "Saludo: en italiano va en singular y en una palabra: «buonanotte»."],
  [/ fino a? ?(?:domani|dopo|presto|più tardi|luned|marted|mercoled|gioved|venerd|sabato|domenica)/, /(?<! fino) a(?:l)? (?:domani|dopo|presto|più tardi|luned|marted|mercoled|gioved|venerd|sabato|domenica)/, "Despedida: «hasta mañana» es «a domani». «Fino a» se usa para un plazo («lavoro fino a domani»), no para despedirse."],
  [/ (?:molte|tante) grazia | grazia /, / grazie /, "Saludo: «gracias» es siempre «grazie»."],
];
const phraseNote = (a: readonly string[], b: readonly string[]): string | undefined => {
  const said = ` ${a.join(" ")} `, right = ` ${b.join(" ")} `;
  return PHRASES.find(([bad, good]) => bad.test(said) && good.test(right) && !bad.test(right))?.[2];
};
/** Falsos amigos que se confunden al escribir: lo que sale del español → lo que va. Solo cuenta si la respuesta era justo la otra palabra. */
export const FALSE_PAIR: Record<string, string> = { presto: "pronto", largo: "lungo", larga: "lunga", larghi: "lunghi", larghe: "lunghe", salire: "uscire", salgo: "esco", sali: "esci", sale: "esce", saliamo: "usciamo", salite: "uscite", salgono: "escono", vaso: "bicchiere", vasi: "bicchieri", officina: "ufficio", pronto: "presto", burro: "asino", carta: "lettera", falda: "gonna", banco: "banca", banchi: "banche", sonno: "sogno", sonni: "sogni", stazione: "stagione", stazioni: "stagioni", copertura: "copertina" };
/** Palabras cortas del español que se cuelan → lo que suelen ser. */
const SPANISH_SHORT = new Set(["el", "él", "los", "las", "de", "y", "que", "nos", "os", "por", "une", "unos", "unas"]);
/** Plurales irregulares y femeninos: «uovo» → «uova». */
const ODD_PLURAL: Record<string, [string, string]> = { uovi: ["uovo", "uova"], bracci: ["braccio", "braccia"], diti: ["dito", "dita"], labbri: ["labbro", "labbra"], ginocchi: ["ginocchio", "ginocchia"], lenzuoli: ["lenzuolo", "lenzuola"], ossi: ["osso", "ossa"] };
const UNOS = /^(?:une|unas|unos|uni)$/, UNOS_NOTE = "Palabra del español: «un» y «una» no tienen plural en italiano. Para «unos» o «unas» se dice «dei», «degli» o «delle», o no se pone nada.";
const AVERE = /^(?:ho|hai|ha|abbiamo|avete|hanno|avevo|avevi|aveva|avevano)$/;
const CLITIC = "mi|ti|si|ci|vi|lo|la|li|le|gli|ne";
const GO = /^(?:vado|vai|va|andiamo|andate|vanno)$/;
/** La causa de un par «escribiste X / va Y» de una palabra, o nada si no se puede saber. */
function causeOf(w: string, r: string, at: Place, ctx: DiagnoseCtx): string | undefined {
  const { next, prev } = at;
  // «Cerco» por «sto cercando» es otra manera de decirlo: hay causas que solo se saben si lo de al lado coincide.
  const after = at.samePrev !== false, local = after && at.sameNext !== false;
  if (noAccent(w) === noAccent(r)) {
    const rAcc = r !== noAccent(r), wAcc = w !== noAccent(w);
    return rAcc && !wAcc ? `Falta el acento: se escribe «${r}», no «${w}».${r === "è" ? " «È» es «es»; «e», sin acento, es «y»." : ""}`
      : !rAcc && wAcc ? `Sobra el acento: se escribe «${r}», sin tilde.${r === "e" ? " «E» es «y»; «è», con acento, es «es»." : ""}`
      : `El acento va hacia el otro lado: «${r}», no «${w}».`;
  }
  const ger = gerundFix(w);
  if (ger?.good === r) return `Forma del verbo: el gerundio es «${r}», no «${w}». ${GERUND_WHY(ger.inf, r)}`;
  const trato = registerNote(w, r, at.sentence);
  if (trato) return trato;
  // «Impara a camminare» por «Aprendes a caminar»: no es un pedido, y «impari» es la forma de tú (docs/loop/ronda-23.md).
  if (toUsted(w, r) && (!prev || prev === "non") && !/^[¿¡"«\s]*(?:(?:tú|no)\s+)*\p{L}+[aeáé]s(?!\p{L})/iu.test(ctx.es ?? "")) return `Trato: «${w}» es de tú; aquí se habla de usted (Lei): «${r}».`;
  const idx = ctx.verbs ? verbIndex(ctx.verbs) : undefined;
  const noun = (x: string) => ALSO_NOUN.has(x) || (!!ctx.gloss?.(x) && !(isVerbForm(x) && !nounOf(x)));
  const isVerb = (x?: string) => !!x && !!idx?.has(x) && !noun(x);
  const base = (x: string) => x.slice(0, -1);
  // «Os vi», «el libro», «une foto»: palabras cortas del español.
  if (UNOS.test(w)) return `${UNOS_NOTE} Aquí va «${r}».`;
  if (/^(?:os|nos)$/.test(w) && PRONOUNS.has(r)) return `Pronombre: del español sale «${w}», pero aquí en italiano es «${r}».`;
  if (w === "ella" && r === "lei") return "Pronombre: se dice «lei». «Ella» existe en italiano, pero solo como sujeto y casi solo en libros.";
  if (SPANISH_SHORT.has(w)) return `Palabra del español: «${w}» no es italiano. Aquí va «${r}».`;
  // «Si vuoi» por «se vuoi»: el «si» de condición no es un pronombre.
  if (r === "se" && PRONOUNS.has(w) && (at.sameNext !== false || at.kinNext) && !/^(?:ne|lo|la|li|le)$/.test(next ?? "") && !(prev && PREPS.has(prev))) return `Condición: el «si» del español («si quieres») en italiano es «se».${w === "si" ? " «Si» es otra cosa: el pronombre de «si lava» (se lava)." : ""}`;
  if (w === "lo" && next === "che") return "Escribiste «lo che»: «lo que» se dice «quello che» o «ciò che».";
  if (/^nessun(?:o|a|')?$/.test(w) && /^nessun(?:o|a|')?$/.test(r) && next) return `Concordancia: «nessuno» cambia como «uno»: delante de «${next}» va «${r}», no «${w}».`;
  // Artículo o pronombre: «la», «lo», «gli» y «le» son las dos cosas. Lo dice la palabra que sigue: ante un verbo, pronombre.
  const both = (x: string) => ARTICLES.has(x) && PRONOUNS.has(x);
  // «Me lo scordi», «non la vedo»: tras un pronombre o «non» tampoco es artículo, aunque el verbo no esté en las tablas. «Gli telefono»: «gli» es plural.
  const pronounHere = (!!prev && /^(me|te|se|ce|ve|mi|ti|si|ci|vi|non|io|tu|lui|lei|noi|voi)$/.test(prev)) || (r === "gli" && /o$/.test(next ?? "") && !noun(next ?? "")) || isVerb(next);
  if (/^un'?$/.test(r) && /^un'?$/.test(w) && EITHER_PERSON.test(next ?? "")) return `Artículo: «un ${next}» es un hombre y «un'${next}», una mujer. Las dos formas existen; en esta frase va «${r}».`;
  if (/^e-?mail$/.test(next ?? "") && ARTICLES.has(r) && ARTICLES.has(w)) return "Artículo: delante de «e-mail», que es femenino, va «una e-mail» o «un'e-mail».";
  if (ARTICLES.has(r) && ARTICLES.has(w) && next && !(both(r) && pronounHere)) {
    if (DEFINITE.has(r) !== DEFINITE.has(w)) return `Artículo: aquí va «${r}», no «${w}».`;
    // «gli impiegati» por «i dipendenti»: el artículo de la respuesta es el de otra palabra, y con la tuya sonaría mal.
    const long = /^(?:[aeiouàèéìòù]|s[^aeiou]|z|gn|ps|x|y)/.test(next);
    if ((/^(?:il|i)$/.test(r) && long) || (/^(?:lo|gli|uno)$/.test(r) && !long)) return `Artículo: la respuesta de la app lleva «${r}» porque usa otra palabra, no «${next}».`;
    if (at.sameNext === false) return `Artículo: con «${next}» va «${r}», no «${w}».`;   // cambió también el sustantivo
    if (r === "un'") return `Artículo: «${next}» es femenino y empieza por vocal: va «un'», con apóstrofo («un'${next}»)${w === "una" ? "" : "; «un» y «uno» son masculinos"}.`;
    if (r === "l'" && /^(?:lo|la)$/.test(w) && /^(?:ho|hai|ha|abbiamo|avete|hanno|avev\p{L}+)$/u.test(next)) return `Pronombre: delante de «${next}», «lo» y «la» se escriben casi siempre «l'»: «l'${next}».`;
    if (r === "l'" && /^(?:il|lo|la)$/.test(w)) return `Artículo: delante de vocal, «il», «lo» y «la» se vuelven «l'»: «l'${next}».`;
    if (r === "gli") return `Artículo: en masculino plural, delante de ${/^[aeiouàèéìòù]/.test(next) ? "vocal" : "s + consonante, z, gn o ps"} va «gli»: «gli ${next}», no «${w}».`;
    return `Artículo: delante de «${next}» va «${r}», no «${w}». ${articleWhy(w, r, next)}`;
  }
  // Tras «accanto», «di fronte», «davanti»… va siempre «a»: esto se sabe sin preguntar a la IA (docs/loop/ronda-04-profesor.md, G1).
  if (after && PREPS.has(r) && PREPS.has(w) && prepBase(r) === "a" && prepBase(w) === "di" && /^(accanto|fronte|davanti|fianco|intorno|attorno|vicino)$/.test(prev ?? "") && !(prev === "fianco" && at.prev2 === "a"))
    return `Lugar: tras «${at.prev2 === "di" ? "di " : ""}${prev}» va «a», no «di»: «${prev} ${r}».`;
  if (w === "in" && r === "di" && next === "fronte") return "Lugar: «enfrente de» se dice «di fronte a», no «in fronte».";
  if (r === "di" && /^(?:qualcosa|niente|nulla)$/.test(prev ?? "")) return `Preposición: tras «${prev}» va «di» delante del adjetivo: «${prev} di ${next ?? "…"}».`;
  if (r === "in" && w === "a" && /^\p{L}+(?:eria|ificio)$/u.test(next ?? "") && at.sameNext !== false) return `Preposición: con las tiendas va «in», sin artículo: «in ${next}», no «a ${next}».`;
  if (r === "a" && w === "in" && /^(?:me|te|lui|lei|noi|voi|loro)$/.test(next ?? "") && at.sameNext !== false) return `Preposición: la persona va aquí con «a»: «a ${next}», no «in ${next}».`;
  if (r === "a" && w !== "a" && prepBase(w) === "a" && /^(?:scuola|casa|teatro|letto|lezione|tavola)$/.test(next ?? "") && at.sameNext !== false && next === "casa" && /^(?:mia|tua|sua|nostra|vostra|loro)$/.test(at.after ?? "")) return `Artículo: «${next} ${at.after}», con el posesivo detrás, va sin artículo: «a ${next} ${at.after}». Con el posesivo delante sí lleva: «alla ${at.after} ${next}».`;
  if (r === "a" && w !== "a" && prepBase(w) === "a" && /^(?:scuola|casa|teatro|letto|lezione|tavola)$/.test(next ?? "") && at.sameNext !== false) return `Artículo: «a scuola», «a casa», «a teatro» y «a letto» van sin artículo: «a ${next}», no «${w} ${next}».`;
  if (PREPS.has(r) && PREPS.has(w) && !(!prev && prepBase(r) === "da")) return prepBase(r) === prepBase(w)   // «Dagli» al comienzo es «dale»
    ? at.sameNext === false && next ? `La respuesta de la app lleva «${r}» porque usa otra palabra detrás: «${r} ${next}».`
    : `La preposición («${prepBase(r)}») es la misma, pero aquí va ${r === prepBase(r) ? "sin artículo" : w === prepBase(w) ? "unida a su artículo" : "unida a otro artículo"}: «${r}», no «${w}».`
    : `Preposición: la respuesta de la app lleva «${r}», no «${w}». Las preposiciones no se traducen palabra por palabra desde el español.`;
  // «Rispondere la» por «rispondere alla»: falta la preposición, no el artículo. («Il lunedì» y «al lunedì» valen las dos; «delle scarpe» puede ser «unos zapatos».)
  if (after && DEFINITE.has(w) && w !== "il" && PREPS.has(r) && !/^(?:di|in)$/.test(prepBase(r)) && prepBase(r) !== r && FUSED[`${prepBase(r)} ${w}`] === r) return `Falta la preposición: «${r}» es «${prepBase(r)}» + «${w}».`;
  if (POSSESSIVE.test(w) && POSSESSIVE.test(r) && w.slice(0, 2) === r.slice(0, 2) && next && at.sameNext !== false && !POSSESSIVE.test(next)) return `Concordancia: «${r}» concuerda con «${next}»: «${r} ${next}», no «${w}».`;
  if (/^tutt[oaie]$/.test(w) && /^tutt[oaie]$/.test(r) && next && DEFINITE.has(next)) return `Concordancia: «${r} ${next}…», no «${w}». «Tutto» cambia con la palabra a la que acompaña.`;
  const MUCH = /^(?:molt|tropp|tant|poc|poch)[oaie]$/;
  if (MUCH.test(w) && !/^poc[ei]$/.test(w) && MUCH.test(r) && w.slice(0, 3) === r.slice(0, 3) && next && at.sameNext !== false) return r.endsWith("o") && ((prev && (ESSERE.has(prev) || ADVERB.has(prev) || PERSON_WORD.test(prev))) || ADVERB.has(next) || INVARIABLE.has(next) || (!!adjOf(next)?.kind && !nounOf(next)) || (!!prev && !!nounOf(prev) && !!adjOf(next)))
    ? `Concordancia: «${r}» no cambia delante de un adjetivo o de un adverbio («${r} ${next}»). Solo cambia delante de un sustantivo.` : `Concordancia: delante de un sustantivo «${r}» cambia con él: «${r} ${next}», no «${w}».`;
  if (w === "si" && r === "vi") return "Pronombre: «si» es de ellos (loro) o de usted; con «voi» va «vi».";
  if (w === "no" && r === "non") return isVerb(next) || idx?.has(next ?? "") || /^(?:mi|ti|si|ci|vi|lo|la|li|le|gli|ne)$/.test(next ?? "") || /[aei]re$/.test(next ?? "") ? "Negación: delante del verbo va «non», no «no». «No» solo se usa suelto, para responder." : "Negación: para negar algo dentro de la frase va «non». «No» solo se usa suelto, para responder.";
  if (FALSE_PAIR[w] === r) return `Falso amigo: «${w}» existe, pero no significa eso. Aquí va «${r}».`;
  if (ODD_PLURAL[w]?.[1] === r) return `Plural irregular: «${ODD_PLURAL[w][0]}» hace «${r}», que es femenino: «le ${r}».`;
  if (r === "d'accordo" && w.includes("accord") && w !== "concordo") return w === "accordo" ? "Expresión: estar de acuerdo es «essere d'accordo», con «d'»." : w === "daccordo" ? "Ortografía: se escribe con apóstrofo, «d'accordo»." : "Concordancia: «d'accordo» es una expresión fija, no cambia nunca.";
  if (/(?:dad|dade|tade|tad)$/.test(w) && r.endsWith("tà")) return `Palabra del español: los sustantivos en «-dad» terminan en «-tà»: «${r}», no «${w}».`;
  if (w === "como" && r === "come") return "Ortografía: «como» es español; en italiano es «come».";
  if (/^[mts]e$/.test(w) && r === `${w[0]}i` && after) return `Pronombre: del español sale «${w}», pero aquí en italiano es «${r}».`;
  // «Io se chiamo»: «se» no es un pronombre en italiano, sea quien sea la persona (docs/loop/ronda-16-disenador.md, menor 4).
  if (w === "se" && /^(?:mi|ti|ci|vi)$/.test(r) && after && isVerb(next)) return `Pronombre: del español sale «se», pero «se» en italiano es la condición («si»). Aquí va «${r}».`;
  if (after && prev && /^(?:per|con|di|a|da|su|tra|fra|secondo|in)$/.test(prev) && /^(?:me|te|lui|lei|noi|voi|loro)$/.test(r) && /^(?:io|tu|mi|ti|mio|mia|tuo|tua|si|ci|vi)$/.test(w)) return `Pronombre: detrás de «${prev}» va «${r}», no «${w}».`;
  if (PRONOUNS.has(r) && PRONOUNS.has(w) && !(both(r) && !pronounHere)) return `Pronombre: aquí va «${r}», no «${w}».`;
  // Pronombre pegado al infinitivo: «mostrarti» / «mostrarvi», «farela» / «farla».
  const stuck = new RegExp(`^(\\p{L}*[aeiu]r)(e?)(${CLITIC})$`, "u"), cw = idx?.has(w) ? null : stuck.exec(w), cr = idx?.has(r) ? null : stuck.exec(r);   // «parla» no es «par» + «la»
  if (cw && cr && cw[1] === cr[1] && (local || cw[3] === cr[3])) return cw[3] === cr[3] ? `Pronombre: el infinitivo pierde la «-e» cuando se le pega el pronombre: «${r}», no «${w}».` : `Pronombre: al final del verbo va «-${cr[3]}», no «-${cw[3]}»: «${r}».`;
  if (cw && r === `${cw[1]}e`) return `La respuesta de la app no lleva «-${cw[3]}»: dice «${r}».`;
  if (cr && w === `${cr[1]}e`) return `La respuesta de la app lleva «-${cr[3]}» al final del verbo: «${r}».`;
  const spanishPast = (w.endsWith("o") || [at.prev, at.prev2].some((x) => !!x && (AVERE.test(x) || ESSERE.has(x))) || r.endsWith("ti")) && /[ts][oaie]$/.test(r) && /[aiu]t[oaie]$/.test(w) && ctx.tongue && !ctx.tongue(w) && ctx.tongue(spanishOf(w)) === "es" && likeness(w, r) < 0.7;
  if (spanishPast) return `Palabra del español: «${w}» sale de «${spanishOf(w)}». Aquí va «${r}».`;
  const participle = (prev && ARTICLES.has(prev)) || ctx.tongue?.(w) === "it" ? undefined : participleNote(w, r, ctx.verbs);
  if (participle && (!participle.includes("este verbo no") || [at.prev, at.prev2].some((x) => !!x && (ESSERE.has(x) || (AVERE.test(x) && r.endsWith("o")))))) return `${participle} Se dice «${r}».`;
  if (ctx.tongue?.(w) === "es") return `Palabra del español: «${w}» no es italiano. Aquí va «${r}».`;
  const slip = /^(?:se|so|voi|poi)$/.test(w) && at.samePrev === false ? undefined : verbSlip(w, r, ctx.verbs);
  if (slip) return slip;
  // «Ho letti i libri»: con «avere» el participio no concuerda, salvo tras lo, la, li, le, ne.
  const before = [at.prev, at.prev2, at.prev3].filter((x) => x && !ADVERB.has(x));
  if (after && AVERE.test(before[0] ?? "") && r.endsWith("o") && /(?:[aiu]t|[aeiou]s|ss|tt|[lnr]t|st)o$/.test(r) && w !== r && base(w) === base(r) && !/^(?:lo|la|li|le|l'|ne|mi|ti|ci|vi)$/.test(before[1] ?? "") && !/^(?:lo|la|li|le|l'|ne)$/.test(at.minePrev2 ?? "")) return `Participio: con «avere» no cambia, aunque sean varios o sea femenino: «${before[0]} ${r}», no «${w}».`;
  if (after && ESSERE.has(prev ?? "") && /[aiu]t[oaie]$/.test(r) && /[oaie]$/.test(w) && base(w) === base(r)) return `Terminación: «${r}», no «${w}». Concuerda en género y número con el sujeto de «essere».`;
  const hw = idx?.get(w), hr = idx?.get(r);
  const nounHere = noun(r) && !!prev && (isDeterminer(prev) || MUCH.test(prev) || POSSESSIVE.test(prev));
  if (hr && !nounHere && !(noun(w) && noun(r))) {
    const pairs = (hw ?? []).flatMap((x) => hr.filter((y) => y.inf === x.inf).map((y) => ({ x, y })));
    const pair = pairs.find((p) => p.x.tense === p.y.tense) ?? pairs[0];
    // «Quando sappia»: el subjuntivo del español. «Arrivi» también es presente (tú): tras «quando» lo más probable es el calco.
    const subj = ctx.verbs && congiuntivo(ctx.verbs).get(w)?.filter((c) => hr.some((y) => y.inf === c.inf && (y.person === c.person || !pair)));
    if (subj?.length) {
      const voi = hr.some((y) => y.person === 4 && y.tense === "presente");
      if ([at.prev, at.prev2, at.prev3].includes("quando") && (!hw || pair)) return `Modo verbal: detrás de «quando» no va «${w}», que copia el «cuando ${hr[0].inf === "essere" ? "sea" : "venga"}» del español, sino el presente o el futuro: «${r}».`;
      if (!hw && voi && subj.some((c) => c.person === 5)) return `Modo verbal: «${w}» existe, pero es para «ustedes» muy formal (Loro) y hoy es raro. A varias personas se les habla de «voi»: «${r}».`;
      if (!hw && !at.prev && !at.question && subj.some((c) => c.person === 2 && hr.some((y) => y.inf === c.inf && y.person === 1 && y.tense === "presente"))) return `Trato: «${w}» es la orden para usted (Lei). A un amigo (tú) se le dice «${r}».`;   // «Spenga la radio» (docs/loop/ronda-15-principiante.md, menor 2)
      if (!hw) return `Modo verbal: «${w}» existe, pero es otra forma (congiuntivo) de «${hr[0].inf}». Aquí va «${r}».`;
    }
    if (pair) {
      const { x, y } = pair;
      // «Era un incubo» por «è stato un incubo»: las dos existen y cuentan cosas distintas; no es que falte un presente (docs/loop/ronda-19.md).
      if (y.inf === "essere" && x.tense.startsWith("i") && /^stat[oaie]$/.test(next ?? "")) return `La respuesta de la app dice «${r} ${next}»: algo que pasó y terminó, como «fue». «${w}» describe cómo eran las cosas, como «era» o «estaba».`;
      // «Quando sono stati giovani», «è stato tardi»: «sono» ahí no es presente, es la mitad del pasado (docs/loop/ronda-23-profesor.md, I1).
      const past = x.inf === "essere" ? /^stat[oaie]$/ : x.inf === "avere" ? /^avut[oaie]$/ : undefined;
      if (x.tense === "presente" && y.tense === "imperfetto" && past?.test(at.mineNext ?? "")) return /(?<!\p{L})(?:era[ns]?|éramos|estaba\p{L}*|estábamos|había\p{L}*|tenía\p{L}*)(?!\p{L})/iu.test(ctx.es ?? "") ? `Tiempo verbal: «${w} ${at.mineNext}» es passato prossimo: algo que pasó y terminó. Aquí se dice cómo era todo en ese momento, y eso va en imperfetto: «${r}».` : `La respuesta de la app dice «${r}»: cómo eran las cosas. «${w} ${at.mineNext}» es algo que pasó y terminó.`;
      // «Vorresti un caffè?» por «vuoi»: es lo mismo dicho con más cortesía, y se llamaba error (docs/loop/ronda-24.md).
      if (x.tense === "condizionale" && y.tense === "presente" && /^(?:volere|potere)$/.test(y.inf)) return `La respuesta de la app dice «${r}». «${w}» es el condicional de «${y.inf}», más cortés.${UNSURE}`;
      if (x.tense !== y.tense) return `Tiempo verbal: «${w}» es ${TENSE_ES[x.tense]} de «${y.inf}»; aquí va ${TENSE_ES[y.tense]}: «${r}».`;
      // «Lasci un messaggio» por «lascia»: se dice qué es cada una, sin suponer si la frase cuenta algo o lo pide.
      if (!at.prev && maybeImperative(x, at) && maybeImperative(y, at) && x.person !== y.person) { const [tu, lui] = x.person === 1 ? [w, r] : [r, w]; if (/^(?:vai|fai|dai|stai)$/.test(tu)) return `Las dos son de «${y.inf}» (${y.es}): «${tu}» es de tú y también la orden a un amigo; «${lui}» es de él o ella. Aquí va «${r}».`; return `Las dos son de «${y.inf}» (${y.es}): «${lui}» es de él o ella y también la orden a un amigo (tú); «${tu}» es de tú y también la orden a usted (Lei). Aquí va «${r}».`; }
      if (maybeImperative(y, at) || maybeImperative(x, at)) return `Las dos son formas de «${y.inf}» (${y.es}), para personas distintas: aquí va «${r}», no «${w}».`;
      const of = (hits: VerbHit[]) => persons(hits.filter((h) => h.inf === y.inf && h.tense === y.tense));
      if (y.inf === "piacere" && [x.person, y.person].every((k) => k === 2 || k === 5)) return `Conjugación de «piacere» (gustar): depende de lo que gusta, no de a quién: con una cosa o un verbo va «${y.person === 2 ? r : w}»; con varias, «${y.person === 2 ? w : r}». Aquí va «${r}».`;
      return `Conjugación de «${y.inf}» (${y.es}): «${w}» es la forma de ${of(hw!)}; aquí va la de ${of(hr)}: «${r}».`;
    }
    // «Vengo a Kyoto» por «vado»: con la persona a la que se va («vengo con te») sí es «venire».
    if (hw?.some((x) => x.inf === "venire" && hr.some((y) => y.inf === "andare" && y.person === x.person)) && /(?<!\p{L})(?:voy|vas|va|vamos|van)(?!\p{L})/iu.test(ctx.es ?? "") && !/(?<!\p{L})(?:contigo|conmigo|consigo|ti|tu|tus|usted|ustedes)(?!\p{L})/iu.test(ctx.es ?? "")) return `Significado: «${w}» es de «venire» (venir). «Ir» es «andare»: «${r}».`;
    const aux = (h?: VerbHit[]) => h?.find((x) => x.inf === "essere" || x.inf === "avere")?.inf;
    if (ctx.verbs && next && aux(hw) && aux(hr) && auxOf(next, ctx.verbs) === aux(hr) && after && at.kinNext && /^(?:dov|pot|vol)ut[oaie]$/.test(next) && isInfinitive(at.after ?? "")) return modalAux(`${r} ${next} ${at.after}`).length ? `La respuesta de la app dice «${r} ${next} ${at.after}». Con «${at.after}» valen «essere» y «avere».${ctx.tongue ? UNSURE : ""}` : `Auxiliar: con «${next.replace(/ut[oaie]$/, "ere")}» manda el verbo que sigue: «${at.after}» va con «${aux(hr)}», así que es «${r} ${next} ${at.after}».`;
    // «È cominciato a piovere» también se dice: estos verbos van con los dos (docs/loop/ronda-23-profesor.md, G1).
    if (next && aux(hw) && aux(hr) && aux(hw) !== aux(hr) && after && at.kinNext && BOTH_AUX.test(next)) return /^(?:cominciat|iniziat|finit|terminat|cambiat|passat|migliorat|aumentat|continuat)/.test(next) ? `Auxiliar: este verbo va con «essere» si algo empieza, acaba o cambia solo, y con «avere» si alguien lo hace. Aquí la respuesta de la app dice «${r} ${next}».` : `La respuesta de la app dice «${r} ${next}». Este verbo forma el pasado con los dos, «essere» y «avere», según el sentido.${ctx.tongue ? UNSURE : ""}`;
    if (ctx.verbs && next && aux(hw) && aux(hr) && auxOf(next, ctx.verbs) === aux(hr) && after && at.kinNext) return `Auxiliar: este verbo forma el pasado con «${aux(hr)}», no con «${aux(hw)}». Va «${r} ${next}».`;
    if (aux(hw) === "avere" && after && at.kinNext && prev && next && REFLEXIVE_ESSERE[prev]?.test(r) && /[aiu]t[oaie]$|(?:s|rt|tt)[oaie]$/.test(next)) return `Auxiliar: con «${prev}» (verbo reflexivo) el pasado se forma con «essere», no con «avere». Va «${prev} ${r} ${next}».`;
    // «Un viaggo», «i viaggii»: detrás de un artículo es la cosa, no «yo viajo» (docs/loop/ronda-19.md).
    if (!hw && prev && isDeterminer(prev) && nounOf(r) && !isItalian(w) && distance(w, r) <= 2 && /[cg]h/.test(w) === /[cg]h/.test(r)) return `Ortografía: se escribe «${r}», no «${w}».`;
    const ending = futureNote(w, r, ctx.verbs) ?? (hw || !local ? undefined : endingNote(w, r, at, true));
    if (ending) return ending;
    if (hw && !noun(w) && !noun(r)) return `Verbo: la respuesta de la app usa «${hr[0].inf}» (${hr[0].es}): «${r}». «${cap(w)}» es de «${hw[0].inf}» (${hw[0].es}).`;
    // «Volono», «berete», «podiamo»: no es ninguna forma conocida de ese verbo.
    if (!hw && (ctx.tongue?.(w) !== "it" || (/^(?:io|tu|lui|lei|noi|voi|loro)$/.test(prev ?? "") && distance(w, r) === 1 && !/re$/.test(w))) && w[0] === r[0] && (local || w.slice(-1) === r.slice(-1)) && !/(?:re|ndo)$/.test(w) && single(w) !== single(r) && !ALSO_NOUN.has(r) && likeness(w, r) >= 0.5 && !(isItalian(w) && w.length > 6 && distance(w, r) > 1) && !verbForms(w).some((v) => v.tense === "s"))
      return `Forma del verbo: la de ${persons(hr.filter((h) => h.tense === hr[0].tense))} de «${hr[0].inf}» (${hr[0].es}) es «${r}», no «${w}».`;
  }
  if (!hw && !hr && prev && isDeterminer(prev) && nounOf(r) && !isItalian(w) && distance(w, r) === 1 && /[cg]h/.test(w) === /[cg]h/.test(r) && w.slice(0, 3) === r.slice(0, 3) && single(w) !== single(r) && /ii$|[^i][oaei]$/.test(w) && /i[oaei]?$/.test(r)) return `Ortografía: se escribe «${r}», no «${w}».`;   // «un viaggo»
  const ending = hr || nounHere || ((noun(w) || noun(r)) && !(/(?:[ao]no|iamo)$/.test(r) && !ALSO_NOUN.has(r))) ? undefined : futureNote(w, r, ctx.verbs) ?? (local ? endingNote(w, r, at) : undefined);
  if (ending) return ending;
  if (single(w) === single(r)) return r.length > w.length ? `Consonante doble: se escribe «${r}». En italiano la doble se pronuncia más larga y puede cambiar el significado.`
    : r.length < w.length ? `Aquí la consonante es simple: «${r}», no «${w}».` : `Las consonantes dobles van en otro lugar: «${r}», no «${w}».`;
  // «Questo medicamento» por «questa medicina»: cambió la palabra, y con la tuya la terminación está bien (docs/loop/ronda-12-profesor.md, I6).
  if (/^(?:quest|quell|nostr|vostr|mi|tu|su)[oaie]$/.test(w) && base(w) === base(r) && at.sameNext === false && !at.kinNext) return `La respuesta de la app lleva «${r}» porque usa otra palabra.`;
  // «Parighi», «fachile», «ghiardino»: la «h» cambia el sonido. Decía «Terminación» y dejaba darla por buena (docs/loop/ronda-15-profesor.md, I2).
  // «Il mio borso»: lo que falla es el género, que la tarjeta advierte; no es una errata (docs/loop/ronda-20-principiante.md, menor 3).
  const kind = nounOf(r);
  if (kind?.n === "s" && r.length > 3 && w.slice(0, -1) === r.slice(0, -1) && ((w.endsWith("o") && r.endsWith("a") && kind.g === "f") || (w.endsWith("a") && r.endsWith("o") && kind.g === "m")) && !isItalian(w)) return `Género: en italiano es ${kind.g === "f" ? "femenino" : "masculino"} y termina en «-${r.at(-1)}»: «${r}», no «${w}».`;
  const h = hNote(w, r);
  if (h) return `Ortografía: ${h}`;
  const stem = r.length - 1;
  if (stem >= 3 && w.length === r.length && base(w) === base(r) && /[aeioàò]$/.test(r) && /[aeioàò]$/.test(w)) {
    // Solo tras «essere» se sabe que lo que cambia es la concordancia con el sujeto («la casa è bella»). Fuera de ahí puede ser el trato, la persona…
    const agrees = !hr && !INVARIABLE.has(r) && !(r.endsWith("e") && ctx.gloss?.(r)) && !!prev && (ESSERE.has(prev) || (ADVERB.has(prev) && !!at.prev2 && ESSERE.has(at.prev2)));
    return `Terminación: «${r}», no «${w}».${agrees ? " Concuerda en género y número con el sujeto de «essere»." : ""}`;
  }
  if (stem >= 4 && w.replace(/h?[aeio]$/, "") === r.replace(/h?[aeio]$/, "")) return `Terminación: «${r}», no «${w}».`;   // matematiche / matematica, amichi / amici
  if (w === `e${r}` && /^s[^aeiouàèéìòù]/.test(r)) return `Ortografía: aquí no se pone «e» antes de «s» + consonante, como en español: «${r}», no «${w}».`;
  const pastForm = REMOTE.test(w) && adjOf(r)?.kind === "P";   // «comprammo» por «abbiamo comprato» es otro pasado, no una falta
  if (r.length >= 5 && w[0] === r[0] && !hw && !pastForm && !ctx.gloss?.(w) && ctx.tongue?.(w) !== "it" && (w.slice(-1) === r.slice(-1) || /[áíóú]$/.test(w)) && distance(w.replace("ñ", "gn"), r) <= (r.length >= 8 ? 2 : 1)) { const why = menteFix(w); return `Ortografía: se escribe «${r}» (escribiste «${w}»).${why?.good === r ? ` ${why.why}` : ""}`; }
  return undefined;
}
/** Solo cambia una «h» detrás de «c» o «g». Si lo escrito es otra palabra italiana («cuochi» y «cuoci»), no se afirma nada. */
const bare = (w: string) => w.replace(/([cg])h(?=[eièéì])/g, "$1");
export function hNote(w: string, r: string): string | undefined {
  if (w === r || w.length < 4 || r.length < 4 || bare(w) !== bare(r) || isItalian(w)) return undefined;
  const at = [...w].findIndex((c, i) => c !== r[i]), over = w.length > r.length, [c, v] = over ? [w[at - 1], w[at + 1]] : [r[at - 1], r[at + 1]];
  const name = /^[A-Z]/.test(r) || /^(?:parigi|luigi|perugia|belgio|norvegia|germania|francia|grecia)$/.test(r) ? r[0].toUpperCase() + r.slice(1) : r, soft = c === "c" ? `«${c}${v}» suena como «ch${v}» en español` : `«${c}${v}» suena suave, como en «${v === "e" ? "gelato" : "giorno"}»`, hard = `«${c}h${v}» suena «${c === "c" ? "qu" : "gu"}${v}»`;
  // «Schenda» por «scenda»: detrás de «s» el sonido es otro, y es lo que enseña la lección 19 (docs/loop/ronda-19.md).
  const sh = c === "c" && (over ? w[at - 2] : r[at - 2]) === "s";
  if (sh) return over ? `se escribe «${name}», sin «h»: «sc${v}» suena «sh${v}», como en «show»; con «h», «sch${v}» suena «sk${v}».` : `se escribe «${name}», con «h»: «sch${v}» suena «sk${v}»; sin ella, «sc${v}» suena «sh${v}», como en «show».`;
  return over ? `se escribe «${name}», sin «h»: ${soft}; con «h», ${hard}.` : `se escribe «${name}», con «h»: ${hard}; sin ella, ${soft}.`;
}
/** «cerrato» → «cerrado», «sentati» → «sentados». */
const spanishOf = (w: string): string => w.replace(/t([oaie])$/, (_m, v: string) => `d${({ i: "os", e: "as" } as Record<string, string>)[v] ?? v}`);
const cap = (w: string) => w[0].toUpperCase() + w.slice(1);

/** La glosa de una palabra, sin sus aclaraciones entre paréntesis. «Quello che» es «lo que», no «aquel que». */
const glossOf = (r: string, next: string | undefined, ctx: DiagnoseCtx): string => {
  const g = r === "quello" && next === "che" ? "lo que, con «che»" : r === "dipendente" && /^d[ae]/.test(next ?? "") ? "adicto, con «da»" : ctx.gloss?.(r)?.replace(/\s*\([^()]*\)/g, "").trim();
  // «Legge» (la ley) en «lui legge l'arabo», «cosa» (qué) en «qualche cosa»: la glosa es de otro sentido si la palabra también es un verbo o cambia por lo
  // que lleva delante, y el español de la consigna no la trae (docs/loop/ronda-19.md).
  const es = plainEs(ctx.es ?? ""), other = !!g && !!es && (/^(?:el|la|los|las|un|una) /.test(g) ? verbForms(r).length > 0 : r === "cosa") && !g.split(/[,;]\s*/).some((x) => es.includes(plainEs(x.replace(/^(?:el|la|los|las|un|una) /, "")).slice(0, 4)));
  return g && !other ? ` (${g})` : "";
};
const plainEs = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Sujeto o artículo ante un idioma: ponerlos o no, las dos formas son italiano correcto. No se dice que falten ni que sobren. */
const OPTIONAL_SUBJECT = new Set(["io", "tu", "noi", "voi", "lui", "lei", "loro"]);
const LANGUAGE = /^(italiano|inglese|spagnolo|francese|tedesco|portoghese|russo|cinese|giapponese|arabo|esperanto|latino|greco|coreano)$/;
const optional = (one: string, prev?: string, next?: string): boolean =>
  (OPTIONAL_SUBJECT.has(one) && !/^(con|per|di|da|a|su|tra|fra|come)$/.test(prev ?? "")) || (ARTICLES.has(one) && !!next && LANGUAGE.test(next) && /^(parl|studi|impar)/.test(prev ?? "")) || (one === "in" && !!next && LANGUAGE.test(next));

/** ¿La causa es de las que se saben con solo ver las dos palabras (acento, consonante, persona del verbo, artículo mal elegido…)? */
export const isCertain = (cause: string): boolean => isSure(cause) || /^Terminación: «[^»]+», no «[^»]+»\. Concuerda/.test(cause);
/** Lo mismo, sin la terminación suelta: dentro de `diagnose`, si otra regla sabe con qué palabra concuerda, lo dice ella. */
const isSure = (cause: string): boolean =>
  /^(Escribiste «[^»]+»: |Lugar|Falta el acento|Sobra el acento|El acento va|Consonante doble|Aquí la consonante|Las consonantes dobles|Ortografía|Artículo: (?!aquí)|Preposición y artículo|Preposición: (?!la respuesta)|Auxiliar|Participio|Conjugación|Trato|Tiempo verbal|Modo verbal|Forma del verbo|Forma del adverbio|Futuro y condicional|Plural irregular|Condición|Repetida|Sobra la «ad?»: |Falta el artículo|Falta la preposición|Concordancia|Pronombre: (?!aquí)|Palabra del español|Negación|Falso amigo|Saludo|Despedida|Orden y palabra|«Tener que»|«A punto de»|Mandato negativo|Verbo equivocado|Expresión|Relativo: |Número: |Significado: |Tipo de palabra: |Comparación: |Orden de las palabras|Tiempo: |Bien o bueno|Forma corta|Falta la preposición «|(?:Falta|Sobra) (?:«[^»]+»|la «a»|el artículo|el segundo «[^»]+»): )/.test(cause);

/**
 * Errores de FORMA: lo escrito no es italiano, sea cual sea la traducción. La IA no puede aprobarlos: dio por buena «ho imparito» (ronda 5 del loop).
 * No entran la persona, el tiempo ni el trato, que sí pueden ser otra traducción válida.
 */
export const isFormError = (cause: string): boolean =>
  /^(Escribiste «[^»]+»: |Lugar|Falta el acento|Sobra el acento|El acento va|Consonante doble|Aquí la consonante|Las consonantes dobles|Ortografía|Participio|Forma del verbo: «[^»]+» no existe|Concordancia|Artículo: (?!aquí)|Preposición y artículo|Futuro y condicional|Plural irregular|Condición|Repetida|Pronombre: del español|Palabra del español|Trato: «ciao»|Negación|Saludo|Despedida|Mandato negativo|Relativo: |Comparación: |Orden de las palabras|Forma corta|Falta la preposición «|Terminación: «[^»]+», no «[^»]+»\. Concuerda|(?:Falta|Sobra) (?:«[^»]+»|la «a»|el artículo|el segundo «[^»]+»): )/.test(cause);

/** Errores que son el tema de una lección, palabra por palabra: lo que sale del español → lo que va. */
const LESSON_SLIPS: Record<string, Record<string, string>> = {
  ERR_RIFLESSIVO_PRONOME: { me: "mi", te: "ti", se: "si", nos: "ci", os: "vi" },
  ERR_CLITICO_MI_TI: { me: "mi", te: "ti" },
  ERR_SPAZIO_PREP: { di: "a", de: "a", del: "al", dello: "allo", della: "alla", "dell'": "all'", dei: "ai", degli: "agli", delle: "alle" },
};
type Slip = { verbs?: VerbsDoc; target?: string; codes?: readonly string[]; trap?: { wrong: string; right: string } | null };
/** El error que la lección enseña a evitar («se» por «si», «accanto di» por «accanto a»), dicho por su nombre. `target`: la forma que va en la frase. */
export function lessonError(said: string, { target, codes, trap, verbs }: Slip): string | undefined {
  if (!target) return undefined;
  const mine = words(said), t = words(target);
  if (` ${mine.join(" ")} `.includes(` ${t.join(" ")} `)) return undefined;
  if (t.length === 1) {
    const note = fusedNote(mine, t[0]) ?? mine.map((w) => participleNote(w, t[0], verbs)).find(Boolean);
    if (note) return note;
  }
  const slips = (codes ?? []).flatMap((c) => Object.entries(LESSON_SLIPS[c] ?? {}));
  const w = words(trap?.wrong ?? ""), r = words(trap?.right ?? "");
  if (w.length === r.length) w.forEach((x, i) => { if (x !== r[i]) slips.push([x, r[i]]); });
  const hit = slips.find(([from, to]) => t.length === 1 && to === t[0] && mine.includes(from));
  return hit && `Es justo lo de esta lección: aquí no va «${hit[0]}», sino «${hit[1]}».`;
}

/** Con el pronombre delante o pegado al infinitivo es la misma frase: «ti stavo per scrivere» = «stavo per scriverti». */
const attached = (s: string): string => s.replace(new RegExp(`(?<!\\p{L})(${CLITIC})\\s+((?:\\p{L}+\\s+){1,3}?\\p{L}*[aeiu]r)e(?!\\p{L})`, "iu"), (_m, c: string, rest: string) => rest + c.toLowerCase());

/** Cuál de las tres cosas falló: el número, el género o cómo empieza la palabra. Antes se nombraban siempre las tres (docs/loop/ronda-21-profesor.md, menor 3). */
function articleWhy(w: string, r: string, next: string): string {
  const many = (x: string) => /^(?:i|gli|le)$/.test(x), fem = (x: string) => /^(?:la|le|una|un')$/.test(x), masc = (x: string) => /^(?:il|lo|i|gli|un|uno)$/.test(x);
  if (many(w) !== many(r)) return `Aquí hace falta el ${many(r) ? "plural" : "singular"}.`;
  if (w === "un'") return "«Un'», con apóstrofo, va solo con femeninos que empiezan por vocal.";
  if ((fem(w) && masc(r)) || (masc(w) && fem(r))) return `Aquí hace falta el ${fem(r) ? "femenino" : "masculino"}.`;
  return /^(?:s[^aeiouàèéìòù]|z|gn|ps|x|y)/.test(next) ? "La palabra empieza por s + consonante, z, gn o ps." : /^[aeiouàèéìòù]/.test(next) ? "La palabra empieza por vocal." : "La palabra empieza por consonante simple.";
}
/** Una causa segura, un hecho (falta, sobra) o una diferencia que puede ser válida. De esta última se guardan las palabras, por si hay que resumirla. */
type Note = { text: string; maybe?: string; /** Las palabras tuyas de las que habla. */ of?: string[] };

const UNSURE = " La app no sabe si lo tuyo también vale.";
/**
 * Las causas del error, de una a tres frases. Vacío si las respuestas son iguales. Para una respuesta muy distinta no se inventa una causa: se
 * dice que no se parece. Se compara con la respuesta aceptada más parecida (`ctx.accepted`), y `right` gana los empates.
 */
export function diagnose(said: string, right: string, ctx: DiagnoseCtx = {}): string[] {
  let seen = explain(said, right, ctx);
  // Lo que se nombra tiene que estar en la frase que se muestra: con «Merito una promozione» delante se decía «aquí va «carriera»», que es de otra
  // versión guardada (docs/loop/ronda-17-profesor.md, I4).
  const shown = new Set([...words(right), ...words(said)]), others = new Set((ctx.accepted ?? []).flatMap(words).filter((w) => !shown.has(w)));
  if (seen.some((n) => /(?:aquí va|va|es|dice|falta) «([^»]+)»/i.test(n) && [...n.matchAll(/«([^»]+)»/g)].some((m) => words(m[1]).some((w) => others.has(w))))) { const again = explain(said, right, ctx, false, true); if (again.some(isSure) || !seen.some(isSure)) seen = again; }
  if (seen.some(isSure)) return seen;
  // Nada seguro al comparar: las reglas del texto propio («non capo», «la cena è lista») pueden ver el error en la frase sola.
  const again = explain(said, right, ctx, true);
  if (again.some(isSure)) return again;
  // Una sola palabra distinta, y es otra forma de la misma: se sabe qué forma es.
  const all = [right, ...(ctx.accepted ?? [])], forms = formErrors(said, closest(said, all), all);
  return forms.length ? [...forms.map((f) => f.text), ...seen.filter((s) => !forms.some((f) => f.of.some((w) => s.toLowerCase().includes(`«${w}»`))))].slice(0, 3) : seen;
}
/** Lo que una explicación propone escribir: «…: «mia casa», no «mio casa»», «se dice «dell'in»». */
const offered = (text: string): string[] => [...text.matchAll(/(?:se dice|: |aquí va|aquí es) ?«([^»]+)»(?=, no «|\.$|\. D| concuerda)/g)].map((m) => m[1]);
function explain(said: string, right: string, ctx: DiagnoseCtx, general = false, /** Solo contra la frase que se muestra. */ only = false): string[] {
  const all = [right, ...(ctx.accepted ?? [])], stuck = new RegExp(`[aeiu]r(?:${CLITIC})(?!\\p{L})`, "iu").test(said);
  // Se explica respecto de la frase que se muestra; otra versión guardada solo cuenta si se parece de verdad. Con «Loro sono bene» se comparaba con
  // «Loro si sentono bene», que nadie veía, y salía «Falta «si»» (docs/loop/ronda-13-profesor.md, I1).
  const near = (t: string) => { if (only) return right; const c = closest(t, stuck ? [...all, ...all.map(attached)] : all); return c === right || closeness(t, c) >= NEAR_ENOUGH ? c : right; }, ref = near(said);
  // Los errores que se ven en la frase sola, sin saber la respuesta: «lo che», «in la», «ho inviado», «davanti di casa» (docs/loop/ronda-07-profesor.md).
  // Se nombran si la comparación no los vio, y se sigue comparando con la frase ya arreglada en ese punto, para no contradecirse.
  // «Para» suele ser «per», pero la respuesta dice «fa bene alla salute»: el consejo no puede contradecir lo que se muestra (docs/loop/ronda-13-disenador.md, I5).
  const inRefs = (good: string) => all.some((x) => words(good).every((w) => words(x).includes(w)));
  // En un hueco (o al elegir) lo que va es la respuesta: «se dice «dell'in»» por «della» donde va «che», o «mia casa» donde va «sua», arregla una palabra
  // que no es la que se pide (docs/loop/ronda-19.md).
  const fixed = ctx.gap || ctx.exact;
  const slips = (general || compare(said, ref, ctx).length ? slipsIn(said, all, ctx.verbs, general) : [])
    .filter((s) => !fixed || inRefs(s.good))
    .map((s) => (/ es español[.:]/.test(s.note) && !inRefs(s.good) ? { ...s, note: `Palabra del español: «${said.slice(s.start, s.end)}» no es italiano. Suele decirse «${s.good}», pero aquí la frase va de otra manera: mira la respuesta.` } : s));
  // «Io te chiamo Luis» por «mi chiamo»: decir «es «ti»» manda a escribir algo que después se marca mal (docs/loop/ronda-16-disenador.md, I1).
  for (const s of slips) { const own = /El pronombre es «([mt]i)»/.exec(s.note)?.[1], to = own && otherClitic(own, all); if (own && to) { s.note = clearPerson(`${own[0]}e`, to, words(s.good)[1]); s.good = s.good.replace(new RegExp(`^${own}`, "i"), (x) => (/^\p{Lu}/u.test(x) ? to[0].toUpperCase() + to.slice(1) : to)); } }
  const fix = (list: typeof slips): Note[] => {
    let text = said, end = Infinity;
    const used = [...list].sort((x, y) => y.start - x.start).filter((s) => { if (s.end > end) return false; end = s.start; text = text.slice(0, s.start) + s.good + text.slice(s.end); return true; });
    return [...used.reverse().map((s) => ({ text: s.note })), ...compare(text, near(text), ctx)];
  };
  const first = slips.filter((s) => s.first), seen = fix(first).filter((n) => isSure(n.text)).flatMap((n) => n.of ?? []);
  const compared = fix(slips.filter((s) => s.first || !s.bad.some((w) => seen.includes(w))));
  // Los errores típicos, por su causa (typicalErrors.ts). Si la comparación ya nombró con certeza algo de esas palabras, queda lo suyo; si solo dijo
  // «la respuesta dice otra cosa» o «Terminación», queda la causa.
  const quoted = (n: Note) => n.of ?? [...n.text.matchAll(/«([^»]*)»/g)].flatMap((m) => words(m[1]));
  const sure = compared.filter((n) => isSure(n.text)).flatMap(quoted);
  const typical = compared.length ? typicalErrors(said, ref, all, ctx).filter((t) => !fixed || offered(t.text).every(inRefs)).filter((t) => ROOT_CAUSES.has(t.kind) || !t.of.some((w) => sure.includes(w))) : [];
  // Con «mancare» al revés (o «noi piacciono», o «ha avuto» por «hubo»), la persona y el pronombre también salen mal, pero son la consecuencia: se dice solo la causa.
  const upside = new Set(typical.filter((t) => ROOT_CAUSES.has(t.kind)).flatMap((t) => [...t.of, ...t.want]));
  const covered = new Set(typical.flatMap((t) => [...t.of, ...t.want]));
  const notes = [...typical.map(({ text, of }): Note => ({ text, of })), ...compared.filter((n) => !upside.size || (!/^Tu respuesta no se parece/.test(n.text) && !quoted(n).some((w) => upside.has(w)))).filter((n) => !typical.length || isSure(n.text) || !quoted(n).some((w) => covered.has(w)))];
  // «I voti» por «le note»: si la palabra es otra, su artículo no es un error aparte (docs/loop/ronda-10-profesor.md, I5).
  const swapped = notes.flatMap((n) => n.text.match(/^Falso amigo: .*Aquí va «([^»]+)»/)?.[1] ?? []), told = notes.filter((n) => !swapped.some((w) => n.text.startsWith(`Artículo: con «${w}»`)));
  // Primero lo que se sabe seguro: es lo único que se ve sin desplegar. El artículo que cambia porque cambió la palabra va después de la palabra.
  const rank = (n: Note) => (!isSure(n.text) ? 2 : /^Artículo: con/.test(n.text) ? 1 : 0);
  const firm = told.filter((n) => !n.maybe).sort((x, y) => rank(x) - rank(y)), mine = words(said), maybe = told.filter((n) => n.maybe);
  const doubts = [...new Set(maybe.filter((n) => words(n.maybe!).every((w) => mine.includes(w)) && !firm.some((f) => /^Tiempo verbal/.test(f.text) && words(n.maybe!).every((w) => words(/«([^»]+)»/.exec(f.text)?.[1] ?? "").includes(w))) /* «sono stati»: ya se explicó entero */).map((n) => `«${n.maybe}»`))];
  // Si solo se sabe el artículo, porque cambió la palabra, primero va la palabra.
  if (maybe.length && firm.length && firm.every((n) => rank(n) === 1)) return [...maybe, ...firm].slice(0, 3).map((n) => n.text);
  // Con el error ya nombrado, lo demás se resume: puede ser otra forma de decirlo y no se culpa a cada palabra.
  const texts = firm.length && maybe.length ? [...firm.map((n) => n.text).slice(0, doubts.length ? 2 : 3), ...(doubts.length ? [`También cambia ${doubts.join(", ")}: la app no sabe si eso vale.`] : [])] : [...firm, ...maybe].map((n) => n.text);
  const names = properNames(ref);
  const plainly = (t: string) => (ctx.exact ? t.replace(UNSURE, "").replace(": la app no sabe si eso vale.", ".") : t);
  return [...new Set(texts)].slice(0, 3).map(plainly).map((t) => (names.size ? t.replace(/«([^»]*)»/g, (_m, q: string) => `«${q.replace(/\p{L}+/gu, (w) => names.get(w) ?? w)}»`) : t));
}
/** «terra» → «Terra»: los nombres propios de la respuesta se nombran con su mayúscula. */
function properNames(right: string): Map<string, string> {
  const ws = right.match(/\p{L}+|[.!?:«"]/gu) ?? [], plain = new Set(ws.filter((w) => /^\p{Ll}/u.test(w)));
  return new Map(ws.flatMap((w, i) => (i > 0 && /^\p{Lu}/u.test(w) && !/^[.!?:«"]$/.test(ws[i - 1]) && !plain.has(w.toLowerCase()) ? [[w.toLowerCase(), w] as [string, string]] : [])));
}

/** ¿Comparten alguna palabra con contenido (o su raíz: «mangio» y «mangiato»)? */
export const sharesContent = (said: string, all: readonly string[]): boolean => {
  const stems = (t: string) => words(t).filter((w) => w.length > 3 && CONTENT(w) && !/^(?:mentre|quando|perché|come|dove|anche|ancora|sempre|molto|questo|questa|della|dello|delle|degli|alla|allo|alle|agli|nella|nello|nelle|sulla|sullo|sulle|dalla|dallo|dalle|sono)$/.test(w)).map((w) => w.slice(0, 4));
  const mine = stems(said);
  return all.some((x) => stems(x).some((s) => mine.includes(s)));
};
const CONTENT = (w: string): boolean => !isDeterminer(w) && !PRONOUNS.has(w) && !ESSERE.has(w) && !AVERE.test(w) && !/^(?:e|o|ma|che|se|non|no|è)$/.test(w);
/** Cuánto se corresponden dos palabras de un mismo tramo: por su clase, por su verbo o por sus letras. 0 = no se emparejan. */
function affinity(w: string, r: string, ctx: DiagnoseCtx): number {
  if (FALSE_PAIR[w] === r || (/^(?:el|los|las|une|unos|unas)$/.test(w) && isDeterminer(r)) || (/^(?:nos|os|me|te)$/.test(w) && PRONOUNS.has(r)) || (w === "de" && prepBase(r) === "di") || (w === "él" && r === "lui")) return 0.9;
  if (ARTICLES.has(w) && ARTICLES.has(r)) return 0.9;
  if (verbSlip(w, r, ctx.verbs)) return 0.9;
  if (PREPS.has(w) && PREPS.has(r)) return prepBase(w) === prepBase(r) ? 0.9 : 0.7;
  if (PRONOUNS.has(w) && PRONOUNS.has(r)) return 0.7;
  if (DEFINITE.has(w) && PREPS.has(r) && r.length > 2) return 0.4;
  const idx = ctx.verbs && verbIndex(ctx.verbs), hw = idx?.get(w), hr = idx?.get(r);
  if (hw && hr && hw.some((x) => hr.some((y) => x.inf === y.inf))) return 0.9;
  if (CONTENT(w) !== CONTENT(r) && !(hw && hr)) return w[0] === r[0] && likeness(w, r) >= 0.6 ? 0.6 : 0;
  const s = likeness(w, r);
  return s >= (ctx.tongue?.(w) === "es" ? 0.6 : 0.5) ? s : hw && hr ? 0.4 : 0;
}
type Gap = { del: string[]; ins: string[]; i: number; j: number };
/** Parte un tramo en parejas y en lo que queda suelto entre ellas. */
function pairUp({ del, ins, i: i0, j: j0 }: Gap, ctx: DiagnoseCtx): (Gap & { pair?: true })[] {
  const n = del.length, m = ins.length, dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  const s = del.map((w) => ins.map((r) => affinity(w, r, ctx)));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1], s[i][j] ? dp[i + 1][j + 1] + s[i][j] : 0);
  const out: (Gap & { pair?: true })[] = [];
  let i = 0, j = 0, a = 0, b = 0;
  const loose = () => { if (i > a || j > b) out.push({ del: del.slice(a, i), ins: ins.slice(b, j), i: i0 + a, j: j0 + b }); };
  while (i < n && j < m) {
    if (s[i][j] && Math.abs(dp[i][j] - dp[i + 1][j + 1] - s[i][j]) < 1e-9) { loose(); out.push({ del: [del[i]], ins: [ins[j]], i: i0 + i, j: j0 + j, pair: true }); a = ++i; b = ++j; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  i = n; j = m; loose();
  return out;
}

function compare(said: string, right: string, ctx: DiagnoseCtx): Note[] {
  const out: Note[] = [], a = words(said), b = words(right);
  const twice = a.findIndex((w, i) => i > 0 && w === a[i - 1] && !b.some((x, j) => j > 0 && x === w && b[j - 1] === w));
  if (twice > 0) { out.push({ text: `Repetida: escribiste «${a[twice]}» dos veces seguidas; en la frase ya estaba.` }); a.splice(twice, 1); }
  if (!a.length || a.join(" ") === b.join(" ")) return out;
  if ([...a].sort().join(" ") === [...b].sort().join(" ")) return [...out, { text: "Son las mismas palabras en otro orden: lo marcado va en otro lugar." }];
  // «Por che» y «di accordo»: dos palabras que en italiano son una.
  const por = a.findIndex((w, i) => w === "por" && /^(?:que|qué|che)$/.test(a[i + 1] ?? "")), di = a.findIndex((w, i) => w === "di" && a[i + 1] === "accordo");
  if (por >= 0) { out.push({ text: "Palabra del español: «por» no es italiano. «Por qué» se dice «perché», en una sola palabra." }); a.splice(por, 2, b.includes("perché") ? "perché" : b[por] ?? "perché"); }
  if (di >= 0 && b.includes("d'accordo")) { out.push({ text: "Ortografía: se escribe «d'accordo», con apóstrofo, no «di accordo»." }); a.splice(di, 2, "d'accordo"); }
  if (a.join(" ") === b.join(" ")) return out;
  const phrase = phraseNote(a, b);
  if (phrase) out.push({ text: phrase });
  // alineación en orden (subsecuencia común más larga) → tramos de diferencia
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  if (b.length > 2 && dp[0][0] < b.length / 3 && closeness(said, right) < 0.5) {
    // Muy distinta: solo se dice lo que se sabe seguro (el trato del comienzo o una palabra española).
    const sure = [registerNote(a[0], b[0], right), ...a.filter((w) => ctx.tongue?.(w) === "es").slice(0, 1).map((w) => `Palabra del español: «${w}» no es italiano.`)].filter((x): x is string => !!x);
    out.push(...sure.map((text) => ({ text })));
    if (ctx.heard) return out.length ? out : [{ text: "No se parece a lo que se oye. Compara las dos frases y vuelve a escuchar." }];
    return out.length ? out : [{ text: "Tu respuesta no se parece a la que tiene la app, así que no puede decirte si también vale. Compárala con la suya." }];
  }
  const question = /\?/.test(right), idx = ctx.verbs && verbIndex(ctx.verbs);
  const names = properNames(right);
  const verbish = (w?: string) => !!w && (!!idx?.has(w) || ESSERE.has(w) || AVERE.test(w) || /[aei]re$/.test(w) || w === "c'è" || w === "c'era");
  let hunks: Gap[] = [], cur: Gap | null = null;
  for (let i = 0, j = 0; i < a.length || j < b.length;) {
    if (i < a.length && j < b.length && a[i] === b[j]) { cur = null; i++; j++; continue; }
    if (!cur) hunks.push((cur = { del: [], ins: [], i, j }));
    if (j < b.length && (i >= a.length || dp[i][j + 1] >= dp[i + 1][j])) cur.ins.push(b[j++]); else cur.del.push(a[i++]);
  }
  // Una palabra que está en tu frase, pero en otro sitio, no «falta» ni «sobra»: se movió. De las palabras cortas no se dice nada.
  const moved = new Set(hunks.flatMap((h) => h.del).filter((w) => hunks.some((h) => h.ins.includes(w))));
  const order = [...moved].filter(CONTENT);
  hunks = hunks.flatMap((h) => {   // las palabras movidas parten el tramo, sin perder la posición de las demás
    const di = h.del.findIndex((w) => order.includes(w)), ij = h.ins.findIndex((w) => order.includes(w));
    const cut = (xs: string[], at: number, k: number): [string[], number][] => (at < 0 ? [[xs, k]] : [[xs.slice(0, at), k], [xs.slice(at + 1), k + at + 1]]);
    const ds = cut(h.del, di, h.i), is = cut(h.ins, ij, h.j);
    return ds.length === is.length ? ds.map(([del, i], k) => ({ del, i, ins: is[k][0], j: is[k][1] })) : [{ del: ds.flatMap((d) => d[0]), i: h.i + (di === 0 ? 1 : 0), ins: is.flatMap((d) => d[0]), j: h.j + (ij === 0 ? 1 : 0) }];
  }).filter((h) => h.del.length + h.ins.length > 0);

  const place = (g: Gap): Place => ({ prev: b[g.j - 1], prev2: b[g.j - 2], prev3: b[g.j - 3], next: b[g.j + 1], mineNext: a[g.i + 1], sameNext: a[g.i + 1] === b[g.j + 1], minePrev2: a[g.i - 2], samePrev: a[g.i - 1] === b[g.j - 1] || (OPTIONAL_SUBJECT.has(b[g.j - 1]) && a[g.i - 1] === b[g.j - 2]),   /* «Beves birra?» por «tu bevi birra?»: omitir el sujeto no cambia nada */
    after: b[g.j + 2], kinNext: a[g.i + 1]?.slice(0, 3) === b[g.j + 1]?.slice(0, 3), question, sentence: right });
  const differs = (g: Gap): Note => {
    const w = show(g.del), r = show(g.ins), one = g.ins.length === 1 ? glossOf(g.ins[0], b[g.j + 1], ctx) : "";
    const known = !ctx.tongue || g.del.every((x) => ctx.tongue!(x) === "it" || isDeterminer(x) || PRONOUNS.has(x));
    return { text: `${ctx.heard ? "En el audio se oye" : "La respuesta de la app dice"} «${r}»${one}, no «${w}».${!ctx.tongue ? "" : known ? UNSURE : ` La app no conoce «${show(g.del.filter((x) => ctx.tongue!(x) !== "it" && CONTENT(x))) || w}».`}`, maybe: w };
  };
  const explain = (g: Gap): Note => { const text = causeOf(g.del[0], g.ins[0], place(g), ctx);
    // «Qualche bravo psicologo» por «bravi psicologi»: con «qualche» el singular está bien (docs/loop/ronda-19.md).
    if (text && /^Terminación/.test(text) && a.slice(Math.max(0, g.i - 2), g.i).includes("qualche") && !b.includes("qualche")) return { text: `La respuesta de la app usa el plural, «${g.ins[0]}». Con «qualche» va el singular, como lo escribiste.`, maybe: g.del[0], of: g.del };
    if (text && /^Terminación/.test(text) && a[g.i - 1] === "colore") return differs(g);   // «sono di colore marrone»: el color no cambia
    return !text ? differs(g) : /^(?:Verbo:|Preposición: la respuesta|La respuesta)/.test(text) ? { text, maybe: g.del[0], of: g.del } : { text, of: g.del }; };

  for (const h of hunks) {
    const trato = registerNote(h.del.join(" "), h.ins.join(" "), right);
    if (trato) { out.push({ text: trato }); continue; }
    // «In la scuola», «a las tre»: la preposición y su artículo se miran juntos contra la preposición de la respuesta.
    const p = h.del.findIndex((w, k) => /^(?:a|da|di|de|in|su)$/.test(w) && /^(?:il|lo|la|l'|i|gli|le|el|los|las)$/.test(h.del[k + 1] ?? "")), q = h.ins.findIndex((r) => PREPS.has(r) && !/^(?:con|per|tra|fra)$/.test(r));
    if (p >= 0 && q >= 0) {
      const [x, art] = h.del.slice(p, p + 2), r = h.ins[q], after = b[h.j + q + 1] ?? "", full = show([r, after]);
      out.push({ of: [x, art], text: /^(?:el|los|las)$/.test(art) ? `Palabra del español: «${art}» no es italiano. En lugar de «${x} ${art}» va «${r}».`
        : prepBase(r) === r ? `Preposición y artículo: aquí va «${r}», sin artículo: «${full}», no «${show([x, art])}».`
        : prepBase(r) === prepBase(x) ? `Preposición y artículo: «${x}» y el artículo se juntan en una sola palabra: «${full}».`
        : `Preposición y artículo: aquí va «${r}» («${prepBase(r)}» y el artículo, juntos): «${full}», no «${show([x, art])}».` });
      h.del.splice(p, 2, r);   // resuelto: el resto del tramo se empareja alrededor
    }
    for (const g of pairUp(h, ctx)) {
      if (g.pair) {
        if (g.del[0] === g.ins[0]) continue;
        const mate = a[g.i + 1], next = b[g.j + 1];
        if (g.del[0].endsWith("'") && g.del[0].slice(0, -1) === g.ins[0].slice(0, -1) && !ARTICLES.has(g.ins[0]) && !(/^(?:quell|quest|bell|nessun)'$/.test(g.del[0]) && /^[^haeiouàèéìòù]/.test(mate ?? "a"))) continue;   // «quest'orologio» = «questo orologio»
        // Con otra palabra detrás («la stanza» por «una camera») el artículo no es el error, salvo que esa palabra tampoco sea italiana o sea la misma con
        // otra terminación («un buon idea»).
        if (isDeterminer(g.del[0]) && isDeterminer(g.ins[0]) && next && mate && next !== mate && ctx.tongue?.(mate) === "it" && FALSE_PAIR[mate] !== next && !(likeness(mate, next) >= 0.5 && a[g.i + 2] === b[g.j + 2] && CONTENT(b[g.j + 2] ?? "e"))) continue;
        out.push(explain(g));
      } else loose(g);
    }
  }
  if (order.length) out.push({ text: `Orden: la respuesta de la app pone «${order.join("» y «")}» en otro lugar.` });
  return out;

  /** Lo que quedó sin pareja: falta, sobra o es otra manera de decirlo. */
  function loose({ del, ins, i, j }: Gap): void {
    while (ins.length && optional(ins[0], b[j - 1], b[j + 1])) { ins = ins.slice(1); j++; }   // el sujeto se omite: nunca falta
    if (del.length && optional(del[0], a[i - 1], a[i + 1])) { del = del.slice(1); i++; }
    const next = b[j + ins.length], one = del.length + ins.length === 1;
    if (!del.length && !ins.length) return;
    if (del.length && ins.length) {
      const bare = ins.filter((r) => !isDeterminer(r));   // «jugo» = «succo», aunque la respuesta diga «del succo»
      if (del.length === 1 && bare.length === 1 && ins.at(-1) === bare[0]) { out.push(explain({ del, ins: bare, i, j: j + ins.length - 1 })); return; }
      if (del.length === ins.length && del.every((w, k) => CONTENT(w) === CONTENT(ins[k]))) { del.forEach((w, k) => out.push(explain({ del: [w], ins: [ins[k]], i: i + k, j: j + k }))); return; }
      const spanish = del.find((w) => ctx.tongue?.(w) === "es" || SPANISH_SHORT.has(w));
      if (spanish && UNOS.test(spanish)) { out.push({ of: del, text: UNOS_NOTE }); return; }
      if (spanish) { out.push({ of: del, text: `Palabra del español: «${spanish}» no es italiano.${del.length + ins.length > 4 ? "" : del.length === 1 ? ` Aquí va «${show(ins)}».` : ` En lugar de «${show(del)}» va «${show(ins)}».`}` }); return; }
      out.push(differs({ del, ins, i, j })); return;
    }
    if (!del.length) {
      const [r] = ins, prev = b[j - 1];
      // «Ho deciso continuare»: estos verbos piden «di» antes de otro verbo.
      if (one && r === "di" && /^(decis|cercat|finit|smess|sperat|dimenticat|decid|cerc|smett|sper|dimentic)/.test(prev ?? "") && /(are|ere|ire|rsi)$/.test(next ?? "")) { out.push({ of: del, text: `Falta la preposición: tras este verbo va «di» antes de otro verbo («di ${next}»).` }); return; }
      if (moved.has(r) && one) return;
      if (one && PRONOUNS.has(r) && !ARTICLES.has(r) && a.some((x) => x.length > r.length + 2 && x.endsWith(r) && !nounOf(x))) return;   // «portami» ya lleva el «mi»; «cugine» no lleva «ne» (docs/loop/ronda-22-profesor.md, I1)
      if (one && /^(?:del|dello|della|dell'|dei|degli|delle)$/.test(r) && (!prev || verbish(prev) || prev === "ci")) return;   // «(dei) gatti», «(della) pizza»: con o sin, vale
      // «L'ho incontrata»: ahí «l'» es el pronombre, no un artículo (docs/loop/ronda-17-profesor.md, I7).
      if (one && r === "l'" && AVERE.test(next ?? "")) { const long = a.some((x) => /^(?:lui|lei|loro|quest[oa]|quell[oa])$/.test(x)); out.push(long ? { of: del, text: `La respuesta de la app lleva también el pronombre «l'».${UNSURE}`, maybe: r } : { of: del, text: `Pronombre: falta «l'» («lo» o «la») delante del verbo: «${show(b.slice(j, j + 3))}».` }); return; }
      const isArticle = one && ARTICLES.has(r) && !!next && !(PRONOUNS.has(r) && idx?.has(next) && !ctx.gloss?.(next));
      if (isArticle && !(prev === "e" && next === "quarto") && (a[i] !== next || (POSSESSIVE.test(next!) ? !b[j + 2] : prev))) { out.push({ of: del, text: `La respuesta de la app lleva también el artículo «${r}».${UNSURE}`, maybe: r }); return; }
      if (isArticle) { out.push({ of: del, text: `Falta el artículo: «${r}».${POSSESSIVE.test(next!) ? ` Delante de «${next}» va el artículo (il mio libro, il mio amico); solo se quita con un familiar en singular (mio padre).` : ""}` }); return; }
      if (ins.some((x) => names.has(x))) { out.push({ of: del, text: `Falta «${show(ins)}»: sin eso la frase está incompleta.` }); return; }   // «mi chiamo» por «Io mi chiamo Luis» (docs/loop/ronda-17-disenador.md, menor 12)
      const needed = ins.every((x) => !CONTENT(x)) && !(one && (/^(?:lo|la|li|le|gli|ne|vi)$/.test(r) || (r === "ci" && !(/^(?:vuol|vogl|vorr|è|sono|era|sarà)/.test(next ?? "") && next === a[i]))));
      out.push(needed ? { text: `Falta «${show(ins)}».` } : { text: `La respuesta de la app lleva también «${show(ins)}».${UNSURE}`, maybe: show(ins) });
      return;
    }
    const [w] = del, after = a[i + 1];
    // «Me vado a dormire»: el pronombre del español que en italiano no va. «Me lo dai» y «per me» son otra cosa.
    if (one && /^(?:me|te)$/.test(w) && next && after === next && idx?.has(next)) { out.push({ of: del, text: `Pronombre: del español sale «${w}», pero en italiano aquí no va: «${next}».` }); return; }
    if (one && /^(?:mi|ti|si)$/.test(w) && a[i + 1] === next && GO.test(next ?? "")) { out.push({ of: del, text: `Pronombre: del español sale «${w} ${next}», pero «andare» no lleva pronombre: «${next}».` }); return; }
    const spanish = del.find((x) => ctx.tongue?.(x) === "es" || SPANISH_SHORT.has(x));
    if (spanish) { out.push({ of: del, text: UNOS.test(spanish) ? UNOS_NOTE : `Palabra del español: «${spanish}» no es italiano.` }); return; }
    if ((moved.has(w) || (phrase && words(phrase).includes(w))) && one) return;
    if (one && /^ad?$/.test(w) && a[i - 1] === b[j - 1]) { out.push({ of: del, text: next && names.has(next) ? `Sobra la «${w}»: en italiano no hay «a» personal (vedo Maria, no «vedo a Maria»).` : `Sobra la «${w}».` }); return; }
    if (one && ARTICLES.has(w) && /^(?:a|da|di|in|su)$/.test(a[i - 1] ?? "") && a[i - 1] === b[j - 1]) { out.push({ of: del, text: `Preposición y artículo: aquí «${a[i - 1]}» va sin artículo: «${show([a[i - 1], next ?? ""])}».` }); return; }
    if (one && ARTICLES.has(w) && after && POSSESSIVE.test(after)) { out.push({ of: del, text: `Sobra el artículo «${w}».` }); return; }
    if (one && /^(?:il|lo|la)$/.test(w) && /^(?!i[aeou])[aeiouàèéìòù]/.test(after ?? "") && !idx?.has(after!)) { out.push({ of: del, text: `Artículo: delante de vocal, «${w}» se vuelve «l'»: «l'${after}».` }); return; }
    out.push(/^(?:di|a|da|per|con|che|non|mi|ti|si|me|te)$/.test(w) && one ? { of: del, text: `Sobra «${w}».` } : { of: del, text: `La respuesta de la app no lleva «${show(del)}».${UNSURE}`, maybe: show(del) });
  }
}
