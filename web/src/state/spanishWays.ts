import { adjOf, conjugate, isInfinitive, verbForms } from "./lexicon";

/**
 * Frases armadas como en español que la app no sabía explicar aunque la palabra existiera en italiano: «Voglio un libro» por «Quisiera un libro»,
 * «Non faccia questo» a un amigo, «Non sei già mio amico», «Io vado ogni anno» sin «ci». Se mira lo escrito, la respuesta y el español de la consigna
 * (docs/loop/ronda-14.md). La respuesta tiene que traer la forma buena: sin esa prueba no se dice nada.
 */
export type WaysCtx = {
  a: readonly string[]; b: readonly string[]; es: string;
  say: (kind: string, text: string, from: number, to?: number, want?: string[]) => void;
  /** La palabra de la respuesta en el lugar de a[i]. */
  at: (i: number) => string;
  /** ¿Alguna respuesta aceptada trae esta palabra? */
  anywhere: (w: string) => boolean;
  /** ¿Alguna trae estas palabras seguidas? */
  has: (...seq: string[]) => boolean;
};
const UNIT = /^(?:second|minut|or[ae]$|giorn|settiman|mes[ei]$|ann[oi]$|mezz'?ora$|un'ora$)/;
const BE = ["sono", "sei", "è", "siamo", "siete", "sono"], STAY = ["sto", "stai", "sta", "stiamo", "state", "stanno"];
const plainEs = (re: string) => new RegExp(`(?<!\\p{L})(?:${re})(?!\\p{L})`, "u");

export function spanishWays({ a, b, es, say, at, anywhere, has }: WaysCtx): void {
  const esHas = (re: string) => plainEs(re).test(es), find = (re: RegExp) => b.find((w) => re.test(w)), mine = ` ${a.join(" ")} `, right = ` ${b.join(" ")} `;
  const without = (list: readonly string[], w: string) => list.filter((x) => x !== w).join(" ");
  for (let i = 0; i < a.length; i++) {
    const w = a[i], next = a[i + 1] ?? "", r = at(i);
    // «¿Quién?» es «chi», que suena «ki».
    if (/^(?:ci|qui|che|ce|cui)$/.test(w) && b.includes("chi") && !a.includes("chi") && (r === "chi" || b[i] === "chi") && esHas("qui[eé]n(?:es)?")) say("chi", `Expresión: «quién» se escribe «chi» y suena «ki». ${w === "che" ? "«Che» es «que»" : w === "ci" ? "«Ci» suena «chi» y es otra palabra" : w === "qui" ? "«Qui» es «aquí»" : `«${w}» es otra palabra`}.`, i, i, ["chi"]);
    if (w === "ce" && b.includes("che") && !a.includes("che") && !anywhere("ce")) say("spelling", "Ortografía: «que» se escribe «che», con «h», y suena «ke». «Ce» suena «che».", i, i, ["che"]);
    if (/^vogli(?:o|amo)$/.test(w) && find(/^vorre(?:i|mmo)$/) && esHas("quisi\\p{L}+|querr[ií]a\\p{L}*|gustaría")) say("vorrei", `Verbo equivocado: «quisiera» es «${find(/^vorre/)}». «${w}» es «${w === "voglio" ? "quiero" : "queremos"}», y al pedir algo suena brusco.`, i, i, [find(/^vorre/)!]);
    // «Vorrei dell'acqua» por «quiero agua»: está bien dicho, pero es «quisiera» (docs/loop/ronda-17-profesor.md, menor 3).
    if (/^vorre(?:i|mmo)$/.test(w) && find(/^vogli(?:o|amo)$/) && esHas("quiero|queremos")) say("vorrei", `Significado: «${w}» es «${w === "vorrei" ? "quisiera" : "quisiéramos"}», más amable. La consigna dice «${w === "vorrei" ? "quiero" : "queremos"}»: «${find(/^vogli/)}».`, i, i, [find(/^vogli/)!]);
    // «No hagas eso» a un amigo: «Non faccia» es de usted.
    if (w === "non" && !anywhere(next) && !esHas("usted")) {
      const s = verbForms(next).find((h) => h.tense === "s" && h.person === 2) ?? /^(?:sia|abbia|faccia|dica|vada|venga|dia|stia|tenga|esca|beva|rimanga|scelga|salga|metta|legga|scriva|prenda|perda|corra)$/.exec(next), good = b[b.indexOf("non") + 1] ?? "";
      if (s && ("inf" in s ? s.inf === good : true) && isInfinitive(good) && !/ (?:che|se) non /.test(mine)) say("neg-imp", `Mandato negativo: para decirle a un amigo que no haga algo va «non» y el verbo como en el diccionario: «non ${good}». «Non ${next}» se le dice a alguien de usted.`, i + 1, i + 1, [good]);
    }
    // «Ya no» es «non… più».
    if (/^(?:già|ancora)$/.test(w) && a.includes("non") && b.includes("più") && !a.includes("più") && esHas("ya no") && !anywhere(w)) say("ya-no", `Expresión: «ya no» es «non… più»: «${b.slice(b.indexOf("non"), b.indexOf("più") + 1).join(" ")}». «Già» es «ya», y «ancora», «todavía».`, i, i, ["più"]);
    // «Ya tengo»: en italiano «già» va detrás del verbo.
    if (w === "già" && b.includes("già") && b.indexOf("già") > i && b[b.indexOf("già") - 1] === next && (BE.includes(next) || /^(?:ho|hai|ha|abbiamo|avete|hanno)$/.test(next))) say("orden", `Orden de las palabras: «già» va detrás del verbo: «${next} già».`, i, i, ["già"]);
    if (/^siamo$/.test(w) && next === "per" && isInfinitive(a[i + 2] ?? "") && / stiamo per /.test(right)) say("stare-per", "Verbo equivocado: «estar a punto de» es «stare per»: «stiamo per», no «siamo per».", i, i, ["stiamo"]);
    // «Sto abbastanza stanco». Dónde está algo no se corrige: «sta sotto il tavolo» y «stiamo in Italia» valen.
    const s = STAY.indexOf(w), be = s >= 0 && !BE.includes(a[i - 1] ?? "") ? BE[s] : "", how = a.slice(i + 1).find((x) => !/^(?:non|molto|così|già|ancora|sempre|troppo|tanto|un|po'|abbastanza)$/.test(x)) ?? "";
    if (be && !anywhere(w) && anywhere(be) && /^(?:stanc|pront|content|felic|trist|malat|arrabbiat|occupat|nervos|preoccupat|innamorat|annoiat|sorpres|delus|pigr|gelos)/.test(how)) say("essere-stare", `Verbo equivocado: cómo está alguien se dice con «essere»: «${be}», no «${w}». «Stare» va con «bene», «male» y lo que está pasando («sto mangiando»).`, i, i, [be]);
    // El tiempo: «esco in dieci minuti», «dentro dieci minuti», «vado per / da due mesi».
    const time = a.slice(i + 1, i + 4).some((x) => UNIT.test(x));
    if (/^(?:in|dentro)$/.test(w) && time && /^(?:tra|fra)$/.test(r) && !anywhere(w) && esHas("dentro de|vuelta|vuelv\\p{L}+|regres\\p{L}+")) say("prep", `Preposición: «dentro de» un tiempo es «tra»: «${["tra", ...b.slice(b.indexOf(r) + 1, b.indexOf(r) + 3)].join(" ").replace(/' /, "'")}». ${w === "in" ? "«In dieci minuti» es lo que se tarda en hacer algo" : "«Dentro» es «dentro» de un lugar"}.`, i, i, [r]);
    if (w === "da" && time && r === "per" && !anywhere("da")) say("prep", "Preposición: «por» un tiempo que empieza y termina es «per». «Da due mesi» es «desde hace dos meses».", i, i, ["per"]);
    // «Llevamos tres años estudiando».
    if (/^(?:port|abbiamo$|ho$|siamo$|sono$)/.test(w) && time && a.some((x) => /(?:ando|endo)$/.test(x)) && esHas("llev\\p{L}+") && b.includes("da")) { const g = a.findIndex((x) => /(?:ando|endo)$/.test(x)), k = b.indexOf("da"); say("fa", `Expresión: «llevar» un tiempo haciendo algo es «da» + el tiempo, y el verbo en presente: «${b.slice(k, k + 3).join(" ")}…».`, i, i, ["da"]); if (g >= 0) say("fa", `Expresión: «llevar» un tiempo haciendo algo es «da» + el tiempo, y el verbo en presente: «${b.slice(k, k + 3).join(" ")}…».`, g, g, [at(g)]); }
    // «Chiama alla polizia!»: la «a» del español.
    const bare = ({ al: "il", allo: "lo", alla: "la", ai: "i", agli: "gli", alle: "le" } as Record<string, string>)[w];
    if (bare && /^(?:chiam|ved|vist|visit|aspett|aiut|conosc|incontr|salut|invit|ascolt|cerc|trov)/.test(a[i - 1] ?? "") && r === bare && b[b.indexOf(r) + 1] === next && b[b.indexOf(r) - 1] === a[i - 1] && !has(a[i - 1] ?? "", w)) say("a-personal", `Sobra la «a»: en italiano se llama, se ve o se espera a alguien sin «a»: «${a[i - 1]} ${bare} ${next}», no «${a[i - 1]} ${w} ${next}».`, i, i, [bare]);
    if (/^ed?$/.test(w) && next === "a" && a[i + 2] && has("e", a[i + 2]) && !has(w, "a") && !has("a", a[i + 2])) say("a-personal", `Sobra la «a»: en italiano no hay «a» personal: «e ${a[i + 2][0].toUpperCase()}${a[i + 2].slice(1)}».`, i, i + 1, ["e"]);
    // «Mi dici il tuo nome», «Mi chiama»: pedírselo a un amigo.
    const stuck = /^(?:mi|ti|ci|lo|la|gli)$/.test(w) && i === 0 ? b[0] : "";
    if (stuck && stuck.length > 4 && !anywhere(w) && (stuck.endsWith(w)) && nextIsSame(next, stuck, w)) say("imp-pron", `Pronombre: para pedirle algo a un amigo, el pronombre va detrás del verbo y pegado: «${stuck}», no «${w} ${next}».`, 0, 1, [stuck]);
    if (w === "buonanotte" && b.includes("buonasera")) say("conto", "Expresión: «buonanotte» se dice solo al despedirse, antes de ir a dormir. Al llegar, de noche también, es «buonasera».", i, i, ["buonasera"]);
    // Y al revés, que es la confusión de la primera lección (docs/loop/ronda-21-disenador.md, menor 1).
    if (w === "buonasera" && b.includes("buonanotte") && !anywhere(w)) say("conto", "Expresión: «buonasera» es para saludar, desde la tarde. Al despedirse de noche, para ir a dormir, es «buonanotte».", i, i, ["buonanotte"]);
    if (w === "buongiorno" && b.includes("buonanotte") && !anywhere(w)) say("conto", "Expresión: «buongiorno» es para saludar de día. Al despedirse de noche, para ir a dormir, es «buonanotte».", i, i, ["buonanotte"]);
    if (w === "buongiorno" && b.includes("buonasera") && !anywhere(w) && /noche|tarde/.test(es)) say("conto", "Expresión: «buongiorno» se dice de día. Desde media tarde y de noche, al saludar, es «buonasera».", i, i, ["buonasera"]);
    if (w === "notte" && a[i - 1] === "buona" && b.includes("buonasera")) say("conto", "Expresión: «buonanotte» se dice solo al despedirse, antes de ir a dormir. Al llegar, de noche también, es «buonasera».", i - 1, i, ["buonasera"]);
    // «Veniti qui!»: la forma de «voi» termina en «-te».
    if (/[aei]ti$/.test(w) && r === `${w.slice(0, -1)}e` && /\(ustedes\)|(?<!\p{L})(?:ustedes|vosotros)(?!\p{L})|(?:en|an|nse)(?!\p{L})/u.test(es) && !anywhere(w) && !a.some((x) => BE.includes(x)) && !b.some((x) => /^(?:siete|siamo|avete)$/.test(x))) say("voi-te", `Forma del verbo: con «voi» termina en «-te»: «${r}», no «${w}».`, i, i, [r]);
    if (w === "nos" && /(?: a noi | ci )/.test(right)) say("nos", `Palabra del español: «nos» no es italiano: se dice «ci»${next && b[b.indexOf("ci") + 1] === next ? `: «ci ${next}»` : ""}.${/^piac/.test(next) ? ` También se dice «a noi ${next}».` : ""}`, i, i, ["ci", "noi", "a"]);
    // «Dormii bene»: el pasado de los libros.
    const told = /^(\p{L}{2,}[aei])i$/u.exec(w)?.[1], part = told && b.find((x) => x === `${told.replace(/e$/, "u")}to`);
    if (part && !anywhere(w)) say("tense", `Tiempo: «${w}» es el pasado de las novelas. Al hablar o escribir de ayer se usa el de dos palabras: «${b.slice(Math.max(0, b.indexOf(part) - 1), b.indexOf(part) + 1).join(" ")}».`, i, i, [part, b[b.indexOf(part) - 1] ?? ""]);
    if (/^(?:ero|eri|era|eravamo|eravate|erano)$/.test(w) && /^stat[oaie]$/.test(b[b.indexOf(r) + 1] ?? "") && !anywhere(w) && esHas("estuv\\p{L}+")) say("tense", `Tiempo: «${w}» es «${{ ero: "era» o «estaba", eri: "eras» o «estabas", era: "era» o «estaba", eravamo: "éramos» o «estábamos", eravate: "eran» o «estaban", erano: "eran» o «estaban" }[w]}», cómo eran las cosas. Lo que pasó y terminó, como «estuvo», es «${r} ${b[b.indexOf(r) + 1]}».`, i, i, [r, b[b.indexOf(r) + 1]]);
    if (w === "avuto" && /^(?:da|di|a|che)$/.test(next) && isInfinitive(a[i + 2] ?? "") && b.includes("dovuto")) say("tener-que", "Verbo equivocado: «tener que» es «dovere»: «ho dovuto», sin nada en medio.", i, i + 1, ["dovuto"]);
    if (w === "stato" && a[i - 1] === "c'è" && / ci sono stat[ie] /.test(right)) say("hay-num", `Concordancia: son varios: «ci sono ${find(/^stat[ie]$/)}», no «c'è stato».`, i - 1, i, ["ci", "sono", find(/^stat[ie]$/)!]);
    if (w === "non" && /^(?:di|da|fa|sta|va)(?:mmi|lli|llo|lla|cci|mmelo|glielo|gli)$/.test(next) && isInfinitive((b[b.indexOf("non") + 1] ?? "").replace(/r(?:mi|ti|ci|lo|la|li|le|gli)$/, "re"))) say("non-lo", `Mandato negativo: a un amigo, con «non» va el infinitivo, y el pronombre pegado: «non ${b[b.indexOf("non") + 1]}», no «non ${next}».`, i + 1, i + 1, [b[b.indexOf("non") + 1]]);
    if (/^necessit(?!à)/.test(w) && w !== "necessità" && /(?:bisogno|vogliono|vuole|serv)/.test(right) && !anywhere(w)) say("bisogno", / ci vo?u?[gl]?/.test(right) && /(?:vogliono|vuole)/.test(right) ? `Verbo equivocado: «se necesitan» tres días es «ci vogliono tre giorni» (y «ci vuole», si es una sola cosa).` : "Verbo equivocado: «necesitar» se dice «avere bisogno di». «Necessitare» casi no se usa.", a[i - 1] === "si" ? i - 1 : i, i, b.filter((x) => /^(?:bisogno|di|ci|vogliono|vuole|serv\p{L}+)$/u.test(x)));
  }
  // Faltan «ne» o «ci», que el español no dice: el resto de la frase es igual.
  const missing = (w: string, why: string) => { if (b.includes(w) && !a.includes(w) && without(b, w) === a.join(" ")) { const k = b.indexOf(w), at_ = Math.min(k, a.length - 1); say(w, `Falta «${w}»: ${why}: «${w} ${b[k + 1]}».`, at_, at_, [w]); } };
  // La cantidad puede llevar detrás cada cuánto: «Bevo due al giorno» (docs/loop/ronda-22-profesor.md, I1).
  const HOW_MANY = / (?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|un[oa]|nessun[oa]|(?:molt|tropp|tant|poc)[oa]|(?:molt|tropp|tant|pochissim|moltissim|tantissim)[ieoa]|poch[ie]) (?:(?:al|alla|all'|a|ogni) (?:giorno|settimana|mese|anno|ora) )?$/;
  if (HOW_MANY.test(mine)) {
    missing("ne", "cuando dices cuántos sin repetir la cosa, «ne» va delante del verbo");
    // «Ho comprato tre»: falta «ne», y con «ne» también cambia el participio. Decir solo «comprate» dejaba otra frase mal (ibíd., I2).
    const plain = without(b, "ne").split(" "), k = b.indexOf("ne"), p = b[k + 2] ?? "";
    if (k >= 0 && !a.includes("ne") && plain.length === a.length && /^(?:ho|hai|ha|abbiamo|avete|hanno)$/.test(b[k + 1] ?? "") && /[aei]$/.test(p) && plain.every((x, i) => x === a[i] || (x === p && a[i] === `${p.slice(0, -1)}o`)) && a.includes(`${p.slice(0, -1)}o`)) {
      const at_ = a.indexOf(`${p.slice(0, -1)}o`);
      say("ne", `Falta «ne»: cuando dices cuántos sin repetir la cosa, «ne» va delante del verbo, y el participio termina como la cosa: «ne ${b[k + 1]} ${p}».`, at_ - 1, at_, ["ne", p]);
    }
  }
  if (esHas("allí|ahí|en es[eo]") && !/ (?:lì|là|a|al|alla|in|nel|nella|da) /.test(mine)) missing("ci", "«allí» o «en eso» se dice con «ci» delante del verbo");
  if (/ pens(?:o|i|a|iamo|ate|ano) in /.test(mine) && /(?: ci pens| pens\p{L}* a)/u.test(right)) say("ci", "Preposición: «pensar en» algo es «pensare a», y «pensar en eso», «pensarci»: «ci penso».", a.indexOf("in"), a.indexOf("in"), ["ci", "a"]);
  if (/ anche (?:io )?mi /.test(mine) && / anche a me /.test(right)) say("anche", "Pronombre: «a mí también» es «anche a me». Con «anche» va la forma larga, y no se repite «mi».", a.indexOf("anche"), a.indexOf("mi"), ["a", "me"]);
  if (/ (?:sono|sei|siamo|siete|ero|eri|era|eravamo|erano) tardi /.test(mine) && / in ritardo /.test(right)) say("conto", "Expresión: de quien llega tarde se dice «essere in ritardo». «Tardi» es la hora: «è tardi».", a.indexOf("tardi"), a.indexOf("tardi"), ["in", "ritardo"]);
  if (/ con gusto /.test(mine) && /(?: volentieri | con piacere )/.test(right)) say("conto", "Expresión: «con gusto», al ofrecer algo, es «volentieri» o «con piacere».", a.indexOf("gusto") - 1, a.indexOf("gusto"), ["volentieri", "piacere"]);
  // «Ho appena alzato» por «mi sono appena alzato».
  const me = b.findIndex((w, i) => /^(?:mi|ti|si|ci|vi)$/.test(w) && BE.includes(b[i + 1])), have = a.findIndex((w) => /^(?:ho|hai|ha|abbiamo|avete|hanno)$/.test(w));
  if (me >= 0 && have >= 0 && !a.some((w) => /^(?:mi|ti|si|ci|vi)$/.test(w)) && !anywhere(a[have])) { const p = b.slice(me + 2).find((w) => /^(?:alzat|svegliat|vestit|pettinat|addormentat|divertit|arrabbiat|sedut|iscritt|pentit|innamorat|accort)[oaie]$/.test(w) && a.some((x) => x.slice(0, -1) === w.slice(0, -1))); if (p) say("aux", `Auxiliar: es algo que uno se hace a sí mismo y en italiano también lleva pronombre, con «essere»: «${b[me]} ${b[me + 1]} … ${p}».`, have, have, [b[me], b[me + 1]]); }
  // El pedido a usted: «Prenda», «Scriva», «Aspetti».
  const mineFirst = a[0] ?? "", good = b[0] ?? "";
  if (/\(usted\)/.test(es) && good.length > 4 && /[ia]$/.test(good) && mineFirst !== good && !anywhere(mineFirst) && mineFirst.slice(0, -1) === good.slice(0, -1) && !/^(?:quest|quell|quant|tutt|molt)/.test(good)) {
    const inf = verbForms(good).concat(verbForms(mineFirst))[0]?.inf;
    say("usted", `Trato: el pedido a usted cambia la última letra: los verbos en -are terminan en «-i» y los demás en «-a».${inf ? ` De «${inf}»,` : " Aquí,"} «${good}», no «${mineFirst}».`, 0, 0, [good]);
  }
}
/** «dici» y «dimmi», «chiama» y «chiamami»: ¿es el mismo verbo? */
const nextIsSame = (v: string, stuck: string, pron: string): boolean => {
  const base = stuck.slice(0, -pron.length), inf = verbForms(v).map((h) => h.inf);
  return base === v || base.replace(/m$/, "") === v.slice(0, 2) || inf.some((x) => conjugate(x, "p1") === base || base === x.slice(0, -3) + "a");
};
