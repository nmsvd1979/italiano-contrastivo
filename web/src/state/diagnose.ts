/**
 * «Tu error»: explica el error concreto comparando lo que escribiste (o elegiste) con la respuesta correcta, palabra por palabra.
 * Es local (sin internet): reconoce conjugación (con las tablas de Verbos), auxiliar, artículo, preposición, pronombre, acento,
 * consonante doble, terminación, ortografía, palabras que faltan o sobran y el orden. Auditoría 2026-12-20, B1.
 *
 * Regla de oro (2026-12-23): solo se nombra una causa que se puede SABER con las dos frases a la vista. «Scusi» por «Scusa» decía
 * «concuerda en género y número», y era el trato. Una causa falsa enseña mal: ante la duda se dice qué va y qué no, sin porqué.
 */
import { formal } from "./equivalents";
import type { VerbsDoc } from "./verbs";
import { formsOf, type AnyTense } from "./verbs";
import { joinSpelling } from "./equivalents";
import { slipNotes } from "./ownNotes";

export type DiagnoseCtx = { verbs?: VerbsDoc; gloss?: (word: string) => string | undefined; /** ¿La palabra sale en los textos italianos de la app, solo en los españoles, o en ninguno? */ tongue?: (word: string) => "it" | "es" | undefined };

const PERSON_ES = ["yo (io)", "tú (tu)", "él o ella, y también usted (lui / lei / Lei)", "nosotros (noi)", "ustedes / vosotros (voi)", "ellos (loro)"];
const TENSE_ES: Record<AnyTense, string> = { presente: "presente", imperfetto: "imperfetto", futuro: "futuro", condizionale: "condicional", passato: "passato prossimo" };
const ARTICLES = new Set(["il", "lo", "la", "l'", "i", "gli", "le", "un", "uno", "una", "un'"]);
const PREPS = new Set(["a", "di", "da", "in", "con", "su", "per", "tra", "fra",
  "al", "allo", "alla", "all'", "ai", "agli", "alle", "del", "dello", "della", "dell'", "dei", "degli", "delle",
  "dal", "dallo", "dalla", "dall'", "dai", "dagli", "dalle", "nel", "nello", "nella", "nell'", "nei", "negli", "nelle",
  "sul", "sullo", "sulla", "sull'", "sui", "sugli", "sulle"]);
const PRONOUNS = new Set(["mi", "ti", "si", "ci", "vi", "lo", "la", "li", "le", "gli", "ne", "me", "te", "se", "ce", "ve", "glielo", "gliela", "lui", "lei", "loro", "noi", "voi", "io", "tu"]);

const key = (w: string) => w.normalize("NFC").toLowerCase().replace(/[’`´]/g, "'").replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "");
const words = (s: string) => joinSpelling(s).split(/\s+/).map(key).filter(Boolean);
const noAccent = (w: string) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const single = (w: string) => w.replace(/([b-df-hj-np-tv-z])\1/g, "$1");

function distance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

type VerbHit = { inf: string; es: string; tense: AnyTense; person: number };
const indexCache = new WeakMap<VerbsDoc, Map<string, VerbHit[]>>();
/** Cada forma conjugada de las tablas (una palabra; el passato cuenta por su auxiliar) → qué verbo, tiempo y persona es. */
function verbIndex(doc: VerbsDoc): Map<string, VerbHit[]> {
  const hit = indexCache.get(doc);
  if (hit) return hit;
  const m = new Map<string, VerbHit[]>();
  for (const v of doc.verbs) for (const tense of ["presente", "imperfetto", "futuro", "condizionale"] as const) {
    formsOf(v, tense, doc.verbs).forEach((f, person) => {
      const k = key(f);
      m.set(k, [...(m.get(k) ?? []), { inf: v.inf, es: v.es, tense, person }]);
    });
  }
  indexCache.set(doc, m);
  return m;
}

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
const DEFINITE = new Set(["il", "lo", "la", "l'", "i", "gli", "le"]);
const prepBase = (p: string): string =>
  /^(a|al|allo|alla|all'|ai|agli|alle)$/.test(p) ? "a" : /^(di|del|dello|della|dell'|dei|degli|delle)$/.test(p) ? "di" : /^(da|dal|dallo|dalla|dall'|dai|dagli|dalle)$/.test(p) ? "da"
    : /^(in|nel|nello|nella|nell'|nei|negli|nelle)$/.test(p) ? "in" : /^(su|sul|sullo|sulla|sull'|sui|sugli|sulle)$/.test(p) ? "su" : p;

type Place = { prev?: string; prev2?: string; next?: string; /** La frase correcta es una pregunta. */ question: boolean; /** La frase correcta entera. */ sentence?: string };
const persons = (hits: VerbHit[]): string => [...new Set(hits.map((h) => h.person))].map((p) => PERSON_ES[p]).join(", o ");
/**
 * «Guarda» y «guardi» son presente (él / tú) y también imperativo (tú / usted), justo al revés: al comienzo de una frase que no pregunta no se
 * puede saber cuál es, y no se nombra la persona.
 */
const maybeImperative = (h: VerbHit, at: Place): boolean =>
  h.tense === "presente" && h.inf.endsWith("are") && (h.person === 1 || h.person === 2) && !at.question && (!at.prev || (/^(mi|ti|si|non|e)$/.test(at.prev) && !at.prev2));

/** El participio de la tabla («andato») y sus cuatro terminaciones → el auxiliar de ese verbo. */
const auxOf = (participle: string, doc: VerbsDoc): string | undefined => {
  const hits = new Set(doc.verbs.filter((v) => v.participio && v.participio.length === participle.length && v.participio.slice(0, -1) === participle.slice(0, -1) && /[oaie]$/.test(participle)).map((v) => v.aux));
  return hits.size === 1 ? [...hits][0] : undefined;
};

/** Terminación española en el participio («dormido» por «dormito») o participio regular inventado («chieduto»). No dice la respuesta: sirve de pista. */
export function participleNote(w: string, r: string, verbs?: VerbsDoc): string | undefined {
  const m = r.match(/^(.+)(at|it|ut)([oaie])$/), d = m && w.match(/^(.+)(ad|id|ud)([oaie])$/);
  if (m && d && d[1] === m[1]) return `Participio: terminaste en «-${d[2]}${d[3]}», como en español. En italiano es «-${m[2]}${m[3]}», con «t».`;
  if (/at[oaie]$/.test(r) && /(?:it|ut)[oaie]$/.test(w) && w.slice(0, -3) === r.slice(0, -3)) return "Participio: los verbos en «-are» lo forman con «-ato».";
  if (/ut[oaie]$/.test(r) && /(?:id|it)[oaie]$/.test(w) && w.slice(0, -3) === r.slice(0, -3)) return "Participio: los verbos en «-ere» no lo forman con «-ido» ni «-ito», sino con «-uto».";
  if (/(?:at|it|ut|ad|id|ud)[oaie]$/.test(w) && !/(?:at|it|ut)[oaie]$/.test(r) && w[0] === r[0]) {
    const v = verbs?.verbs.find((x) => x.participio && x.participio.slice(0, -1) === r.slice(0, -1) && /[oaie]$/.test(r) && x.participio.length === r.length);
    if (v) return `Participio: «${v.inf}» no sigue la regla, tiene una forma propia que hay que aprender.`;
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
const FALSE_PAIR: Record<string, string> = { largo: "lungo", larga: "lunga", larghi: "lunghi", larghe: "lunghe", salire: "uscire", salgo: "esco", sali: "esci", sale: "esce", saliamo: "usciamo", salite: "uscite", salgono: "escono", vaso: "bicchiere", vasi: "bicchieri", officina: "ufficio", pronto: "presto", burro: "asino", carta: "lettera" };
const GO = /^(?:vado|vai|va|andiamo|andate|vanno)$/;
/** La causa de un par «escribiste X / va Y» de una palabra, o nada si no se puede saber. */
function causeOf(w: string, r: string, at: Place, ctx: DiagnoseCtx): string | undefined {
  const { next } = at;
  if (noAccent(w) === noAccent(r)) {
    const rAcc = r !== noAccent(r), wAcc = w !== noAccent(w);
    return rAcc && !wAcc ? `Falta el acento: se escribe «${r}», no «${w}».${r === "è" ? " «È» es «es»; «e», sin acento, es «y»." : ""}`
      : !rAcc && wAcc ? `Sobra el acento: se escribe «${r}», sin tilde.${r === "e" ? " «E» es «y»; «è», con acento, es «es»." : ""}`
      : `El acento va distinto: «${r}» (no «${w}»).`;
  }
  const trato = registerNote(w, r, at.sentence);
  if (trato) return trato;
  const idx = ctx.verbs ? verbIndex(ctx.verbs) : undefined;
  const noun = (x: string) => ALSO_NOUN.has(x) || !!ctx.gloss?.(x);
  const isVerb = (x?: string) => !!x && !!idx?.has(x) && !noun(x);
  // Artículo o pronombre: «la», «lo», «gli» y «le» son las dos cosas. Lo dice la palabra que sigue: ante un verbo, pronombre.
  const both = (x: string) => ARTICLES.has(x) && PRONOUNS.has(x);
  // «Me lo scordi», «non la vedo»: tras un pronombre o «non» tampoco es artículo, aunque el verbo no esté en las tablas.
  const afterPronoun = !!at.prev && /^(me|te|se|ce|ve|mi|ti|si|ci|vi|non|io|tu|lui|lei|noi|voi)$/.test(at.prev);
  if (/^e-?mail$/.test(next ?? "") && ARTICLES.has(r) && ARTICLES.has(w)) return "Artículo: delante de «e-mail», que es femenino, va «una e-mail» o «un'e-mail».";
  if (ARTICLES.has(r) && ARTICLES.has(w) && next && !(both(r) && (afterPronoun || isVerb(next))))
    return DEFINITE.has(r) === DEFINITE.has(w)
      ? `Artículo: delante de «${next}» va «${r}», no «${w}». Depende del género, del número y de cómo empieza la palabra (lo/gli ante s + consonante, z, gn; l' ante vocal).`
      : `Artículo: aquí va «${r}», no «${w}».`;
  // Tras «accanto», «di fronte», «davanti»… va siempre «a»: esto se sabe sin preguntar a la IA (docs/loop/ronda-04-profesor.md, G1).
  if (PREPS.has(r) && PREPS.has(w) && prepBase(r) === "a" && prepBase(w) === "di" && /^(accanto|fronte|davanti|fianco|intorno|attorno|vicino)$/.test(at.prev ?? "") && !(at.prev === "fianco" && at.prev2 === "a"))
    return `Lugar: tras «${at.prev2 === "di" ? "di " : ""}${at.prev}» va «a», no «di»: «${at.prev} ${r}».`;
  if (w === "in" && r === "di" && next === "fronte") return "Lugar: «enfrente de» se dice «di fronte a», no «in fronte».";
  if (PREPS.has(r) && PREPS.has(w)) return prepBase(r) === prepBase(w)
    ? `La preposición («${prepBase(r)}») es la misma, pero aquí va ${r === prepBase(r) ? "sin artículo" : w === prepBase(w) ? "unida a su artículo" : "unida a otro artículo"}: «${r}», no «${w}».`
    : `Preposición: aquí va «${r}», no «${w}». Las preposiciones no se traducen palabra por palabra desde el español.`;
  // «Rispondere la» por «rispondere alla»: falta la preposición, no el artículo. («Il lunedì» y «al lunedì» valen las dos: con «al» no se afirma.)
  if (DEFINITE.has(w) && w !== "il" && PREPS.has(r) && prepBase(r) !== r && FUSED[`${prepBase(r)} ${w}`] === r) return `Falta la preposición: «${r}» es «${prepBase(r)}» + «${w}».`;
  if (/^tutt[oaie]$/.test(w) && /^tutt[oaie]$/.test(r) && next && DEFINITE.has(next)) return `Concordancia: «${r} ${next}…», no «${w}». «Tutto» cambia con la palabra a la que acompaña.`;
  if (w === "si" && r === "vi") return "Pronombre: «si» es de ellos (loro) o de usted; con «voi» va «vi».";
  if (w === "no" && r === "non") return "Negación: delante del verbo va «non», no «no». «No» solo se usa suelto, para responder.";
  if (FALSE_PAIR[w] === r) return `Falso amigo: «${w}» existe, pero no significa eso. Aquí va «${r}».`;
  if (ctx.tongue?.(w) === "es") return `Palabra del español: «${w}» no es italiano. Aquí va «${r}».`;
  if (w === "como" && r === "come") return "Ortografía: «como» es español; en italiano es «come».";
  if (/^[mts]e$/.test(w) && r === `${w[0]}i`) return `Pronombre: del español sale «${w}», pero aquí en italiano es «${r}».`;
  if (PRONOUNS.has(r) && PRONOUNS.has(w) && !(both(r) && !afterPronoun && !isVerb(next))) return `Pronombre: aquí va «${r}», no «${w}».`;
  const hw = idx?.get(w), hr = idx?.get(r);
  if (hr && !(noun(w) && noun(r))) {
    const pairs = (hw ?? []).flatMap((x) => hr.filter((y) => y.inf === x.inf).map((y) => ({ x, y })));
    const pair = pairs.find((p) => p.x.tense === p.y.tense) ?? pairs[0];
    if (pair) {
      const { x, y } = pair;
      if (x.tense !== y.tense) return `Tiempo verbal: «${w}» es ${TENSE_ES[x.tense]} de «${y.inf}»; aquí va ${TENSE_ES[y.tense]}: «${r}».`;
      if (maybeImperative(y, at) || maybeImperative(x, at)) return `Las dos son formas de «${y.inf}» (${y.es}), para personas distintas: aquí va «${r}», no «${w}».`;
      const of = (hits: VerbHit[]) => persons(hits.filter((h) => h.inf === y.inf && h.tense === y.tense));
      return `Conjugación de «${y.inf}» (${y.es}): «${w}» es la forma de ${of(hw!)}; aquí va la de ${of(hr)}: «${r}».`;
    }
    // «Stano» por «state»: ni es una forma de ese verbo en las tablas ni sale en ningún texto de la app.
    if (!hw && /^\p{L}{4,}$/u.test(w) && w.slice(0, 3) === r.slice(0, 3) && /[oaie]$|no$/.test(w) && ctx.tongue && !ctx.tongue(w) && single(w) !== single(r)) return `Forma que no existe en las tablas de «${hr[0].inf}» (${hr[0].es}): «${w}». Aquí va «${r}».`;
    const aux = (h?: VerbHit[]) => h?.find((x) => x.inf === "essere" || x.inf === "avere")?.inf;
    if (ctx.verbs && next && aux(hw) && aux(hr) && auxOf(next, ctx.verbs) === aux(hr)) return `Auxiliar: este verbo forma el pasado con «${aux(hr)}», no con «${aux(hw)}». Va «${r} ${next}».`;
    if (aux(hw) === "avere" && at.prev && next && REFLEXIVE_ESSERE[at.prev]?.test(r) && /[aiu]t[oaie]$|(?:s|rt|tt)[oaie]$/.test(next)) return `Auxiliar: con «${at.prev}» (verbo reflexivo) el pasado se forma con «essere», no con «avere». Va «${at.prev} ${r} ${next}».`;
    if (hw && !noun(w) && !noun(r)) return `Verbo: «${w}» es de «${hw[0].inf}» (${hw[0].es}); aquí va «${hr[0].inf}» (${hr[0].es}): «${r}».`;
  }
  if (single(w) === single(r)) return r.length > w.length ? `Consonante doble: se escribe «${r}». En italiano la doble se pronuncia más larga y puede cambiar el significado.`
    : r.length < w.length ? `Aquí la consonante es simple: «${r}», no «${w}».` : `Las consonantes dobles van en otro lugar: «${r}», no «${w}».`;
  const stem = r.length - 1;
  if (stem >= 3 && w.length === r.length && w.slice(0, stem) === r.slice(0, stem) && /[aeio]$/.test(r) && /[aeio]$/.test(w)) {
    // Solo tras «essere» se sabe que lo que cambia es la concordancia con el sujeto («la casa è bella»). Fuera de ahí puede ser el trato, la persona…
    const agrees = !hr && !INVARIABLE.has(r) && !(r.endsWith("e") && ctx.gloss?.(r)) && !!at.prev && (ESSERE.has(at.prev) || (ADVERB.has(at.prev) && !!at.prev2 && ESSERE.has(at.prev2)));
    return `Terminación: «${r}», no «${w}».${agrees ? " Concuerda en género y número con el sujeto de «essere»." : ""}`;
  }
  if (w === `e${r}` && /^s[^aeiouàèéìòù]/.test(r)) return `Ortografía: en italiano no se pone «e» antes de «s» + consonante: «${r}», no «${w}».`;
  const participle = participleNote(w, r, ctx.verbs);
  if (participle) return `${participle} Se dice «${r}».`;
  if (r.length >= 5 && w[0] === r[0] && !hw && !ctx.gloss?.(w) && distance(w, r) <= (r.length >= 8 ? 2 : 1)) return `Ortografía: se escribe «${r}» (escribiste «${w}»).`;
  return undefined;
}

/** Un par de palabras: su causa o, si no se sabe, qué va y qué significa. */
function explainPair(w: string, r: string, at: Place, ctx: DiagnoseCtx): string {
  const cause = causeOf(w, r, at, ctx);
  if (cause) return cause;
  const g = ctx.gloss?.(r);
  return `La respuesta de la app dice «${r}»${g ? ` (${g})` : ""}, no «${w}».`;   // sin causa segura no se afirma que tu palabra esté mal: puede ser un sinónimo
}

/** Sujeto o artículo ante un idioma: ponerlos o no, las dos formas son italiano correcto. No se dice que falten ni que sobren. */
const OPTIONAL_SUBJECT = new Set(["io", "tu", "noi", "voi", "lui", "lei", "loro"]);
const LANGUAGE = /^(italiano|inglese|spagnolo|francese|tedesco|portoghese|russo|cinese|giapponese|arabo|esperanto|latino|greco|coreano)$/;
const optional = (one: string, prev?: string, next?: string): boolean =>
  (OPTIONAL_SUBJECT.has(one) && !/^(con|per|di|da|a|su|tra|fra|come)$/.test(prev ?? "")) || (ARTICLES.has(one) && !!next && LANGUAGE.test(next) && /^(parl|studi|impar)/.test(prev ?? ""));

/** ¿La causa es de las que se saben con solo ver las dos palabras (acento, consonante, persona del verbo, artículo mal elegido…)? */
export const isCertain = (cause: string): boolean =>
  /^(Escribiste «[^»]+»: |Lugar|Falta el acento|Sobra el acento|El acento va|Consonante doble|Aquí la consonante|Las consonantes dobles|Ortografía|Artículo: delante|Auxiliar|Participio|Conjugación|Trato|Tiempo verbal|Sobra la «a»: |Falta el artículo|Falta la preposición|Concordancia|Pronombre: del español|Palabra del español|Forma que no existe|Negación|Falso amigo|Saludo|Despedida)/.test(cause);

/**
 * Errores de FORMA: lo escrito no es italiano, sea cual sea la traducción. La IA no puede aprobarlos: dio por buena «ho imparito» (ronda 5 del loop).
 * No entran la persona, el tiempo ni el trato, que sí pueden ser otra traducción válida.
 */
export const isFormError = (cause: string): boolean =>
  /^(Escribiste «[^»]+»: |Lugar|Falta el acento|Sobra el acento|El acento va|Consonante doble|Aquí la consonante|Las consonantes dobles|Ortografía|Participio|Concordancia|Artículo: delante|Pronombre: del español|Palabra del español|Trato: «ciao»|Negación|Saludo|Despedida)/.test(cause);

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
  return hit && `Es justo lo de esta lección: del español sale «${hit[0]}», pero en italiano es «${hit[1]}».`;
}

/**
 * Las causas del error, de una a tres frases. Vacío si las respuestas son iguales. Para una respuesta muy distinta (menos de un tercio
 * de las palabras en común) no se inventa una causa: se dice que no se parece.
 */
export function diagnose(said: string, right: string, ctx: DiagnoseCtx = {}): string[] {
  const causes = compare(said, right, ctx);
  if (!causes.length || causes.some(isCertain)) return causes;
  // La comparación no da con una causa segura. Antes de culpar a un sinónimo («bus» por «autobus»), se miran los errores que se ven en la frase
  // sola, sin saber la respuesta: «davanti di casa», «ho inviado» (docs/loop/ronda-07-profesor.md, I1 e I2).
  return [...slipNotes(said, right, ctx.verbs), ...causes].slice(0, 3);
}
function compare(said: string, right: string, ctx: DiagnoseCtx): string[] {
  const a = words(said), b = words(right);
  if (!a.length || a.join(" ") === b.join(" ")) return [];
  if ([...a].sort().join(" ") === [...b].sort().join(" ")) return ["Son las mismas palabras en otro orden: lo marcado va en otro lugar."];
  const phrase = phraseNote(a, b);
  // alineación en orden (subsecuencia común más larga) → tramos de diferencia
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  if (dp[0][0] < Math.max(1, b.length) / 3 && b.length > 2) {
    // Muy distinta: solo se dice lo que se sabe seguro (el trato del comienzo o una palabra española).
    const sure = [phrase, registerNote(a[0], b[0], right), ...a.filter((w) => ctx.tongue?.(w) === "es").slice(0, 1).map((w) => `Palabra del español: «${w}» no es italiano.`)].filter((x): x is string => !!x);
    return sure.length ? sure : ["Tu respuesta no se parece a la frase esperada: compárala palabra por palabra con la correcta y vuelve a oírla."];
  }
  const question = /\?/.test(right);
  const names = new Set(right.split(/\s+/).slice(1).filter((w) => /^\p{Lu}/u.test(w)).map(key));   // Maria, Roma…: con mayúscula y no al comienzo
  const hunks: { del: string[]; ins: string[]; at: number }[] = [];
  let cur: { del: string[]; ins: string[] } | null = null;
  let i = 0, j = 0;
  const close = () => { if (cur) { hunks.push({ ...cur, at: j - cur.ins.length }); cur = null; } };
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { close(); i++; j++; continue; }
    cur ??= { del: [], ins: [] };
    if (j < b.length && (i >= a.length || dp[i][j + 1] >= dp[i + 1][j])) { cur.ins.push(b[j]); j++; }
    else { cur.del.push(a[i]); i++; }
  }
  close();
  const out: string[] = phrase ? [phrase] : [];
  // Una palabra que está en tu frase, pero en otro sitio, no «falta» ni «sobra»: se movió.
  const moved = hunks.flatMap((h) => h.del).filter((w) => hunks.some((h) => h.ins.includes(w)));
  if (moved.length) {
    for (const h of hunks) {
      h.del = h.del.filter((w) => !moved.includes(w));
      while (h.ins.length && moved.includes(h.ins[0])) { h.ins.shift(); h.at++; }
      h.ins = h.ins.filter((w) => !moved.includes(w));
    }
    hunks.splice(0, hunks.length, ...hunks.filter((h) => h.del.length + h.ins.length > 0));
  }
  for (const h of hunks) {
    if (out.length >= 3) break;
    const place = (k: number): Place => ({ prev: b[h.at + k - 1], prev2: b[h.at + k - 2], next: b[h.at + k + 1], question, sentence: right });
    const next = b[h.at + h.ins.length], one = h.del.length + h.ins.length === 1;
    const isArticle = (x: string) => one && ARTICLES.has(x) && !!next && !(PRONOUNS.has(x) && ctx.verbs && verbIndex(ctx.verbs).has(next) && !ctx.gloss?.(next));
    const trato = registerNote(h.del.join(" "), h.ins.join(" "), right);
    if (trato) { out.push(trato); continue; }
    if (h.del.length === 1 && h.ins.length === 1) { out.push(explainPair(h.del[0], h.ins[0], place(0), ctx)); continue; }
    if (h.del.length === h.ins.length && h.del.length <= 3) {
      // Varias palabras seguidas: se explican una por una solo si se sabe la causa de todas; si no, emparejarlas sería adivinar.
      const causes = h.del.map((w, k) => causeOf(w, h.ins[k], place(k), ctx));
      if (causes.every(Boolean)) { for (const c of causes) if (out.length < 3) out.push(c!); continue; }
    }
    // «Capido» por «capito il»: primero la causa del error y luego lo que falta.
    if (h.del.length === 1 && h.ins.length === 2) {
      const k = h.ins.findIndex((r, n) => { const c = causeOf(h.del[0], r, place(n), ctx); return !!c && isCertain(c); });
      if (k >= 0) { out.push(causeOf(h.del[0], h.ins[k], place(k), ctx)!, `Falta «${h.ins[1 - k]}».`); continue; }
    }
    if (one && optional(h.del[0] ?? h.ins[0], h.del.length ? a[a.indexOf(h.del[0]) - 1] : b[h.at - 1], next)) continue;   // las dos formas valen
    // «Ho deciso continuare»: estos verbos piden «di» antes de otro verbo.
    if (one && h.ins[0] === "di" && /^(decis|cercat|finit|smess|sperat|dimenticat|decid|cerc|smett|sper|dimentic)/.test(b[h.at - 1] ?? "") && /(are|ere|ire|rsi)$/.test(next ?? "")) { out.push(`Falta la preposición: tras este verbo va «di» antes de otro verbo («di ${next}»).`); continue; }
    // «Me vado a dormire»: el pronombre del español que en italiano no va. «Me lo dai» y «per me» son otra cosa.
    if (one && /^(?:me|te)$/.test(h.del[0] ?? "") && next && ctx.verbs && verbIndex(ctx.verbs).has(next)) { out.push(`Pronombre: del español sale «${h.del[0]}», pero en italiano aquí no va: «${next}».`); continue; }
    if (one && /^(?:mi|ti|si|ci|vi)$/.test(h.del[0] ?? "") && GO.test(next ?? "")) { out.push(`Pronombre: del español sale «${h.del[0]} ${next}», pero «andare» no lleva pronombre: «${next}».`); continue; }
    // «A la» por «alla», aunque alrededor falle algo más.
    const joined = h.ins.map((r) => fusedNote(h.del, r)).find(Boolean);
    if (joined) { out.push(joined); continue; }
    const spanish = h.del.find((w) => ctx.tongue?.(w) === "es");
    if (spanish) { out.push(`Palabra del español: «${spanish}» no es italiano.${h.ins.length ? ` Aquí va «${h.ins.join(" ")}».` : ""}`); continue; }
    if (!h.del.length) out.push(isArticle(h.ins[0]) ? `Falta el artículo: «${h.ins[0]}».${POSSESSIVE.test(next!) ? ` Delante de «${next}» el italiano lo pone (il mio libro).` : ""}` : `Falta «${h.ins.join(" ")}».`);
    else if (!h.ins.length) out.push(one && h.del[0] === "a" ? (next && names.has(next) ? "Sobra la «a»: en italiano no hay «a» personal (vedo Maria, no «vedo a Maria»)." : "Sobra la «a».") : isArticle(h.del[0]) ? `Sobra el artículo «${h.del[0]}».` : `Sobra «${h.del.join(" ")}».`);
    else out.push(`Escribiste «${h.del.join(" ")}»; la respuesta de la app dice «${h.ins.join(" ")}».`);
  }
  if (moved.length && out.length < 3) out.push(`Orden: «${[...new Set(moved)].join("» y «")}» va en otro lugar de la frase.`);
  return out.sort((x, y) => Number(isCertain(y)) - Number(isCertain(x)));   // primero lo que se sabe seguro: es lo único que se ve sin desplegar
}
