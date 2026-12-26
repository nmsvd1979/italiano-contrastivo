/**
 * Errores que una lección enseña a evitar y que la app no reconocía al probar todas las lecciones (docs/loop/ronda-19.md): decía «no reconoce ningún
 * error» y ofrecía darlos por buenos, o contaban como acierto porque la palabra pedida estaba en la frase. Igual que en typicalErrors.ts, solo se
 * nombra lo que la respuesta aceptada confirma.
 */
import { KIN } from "../writing/detect";
import { adjOf, isInfinitive, isVerbForm, nounOf, tagsOf, verbForms } from "./lexicon";
import { CITIES, COUNTRIES } from "./places";

export type Trap = { kind: string; text: string; from: number; to: number; want: string[] };

const STARE = /^(?:sto|stai|sta|stiamo|state|stanno|stavo|stavi|stava|stavamo|stavate|stavano|stare)$/;
const GERUND = /^\p{L}{2,}[ae]ndo(?:mi|ti|si|ci|vi|lo|la|li|le|gli|ne)?$/u;
const CLITIC = /^(?:mi|ti|si|ci|vi|lo|la|li|le|gli|ne)$/;
const BEST: Record<string, string> = { meglio: "mejor", migliore: "mejor", migliori: "mejores", peggio: "peor", peggiore: "peor", peggiori: "peores" };
const FROM_DI: Record<string, string> = { di: "a", del: "al", dello: "allo", della: "alla", "dell'": "all'", dei: "ai", degli: "agli", delle: "alle" };
const HOUR = /^(?:una|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici|\d{1,2})$/;
const BE_HAVE = "ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete", AUX = new RegExp(`^(?:${BE_HAVE})$`), HAVE = /^(?:ho|hai|ha|abbiamo|avete|hanno)$/;
const MODAL = /^(?:voglio|vuoi|vuole|vogliamo|volete|vogliono|posso|puoi|può|possiamo|potete|possono|devo|devi|deve|dobbiamo|dovete|devono)$/;
/** El ordinal de cada número: «la tre settimana» por «la terza». */
const ORDINAL: Record<string, string> = { due: "second", tre: "terz", quattro: "quart", cinque: "quint", sei: "sest", sette: "settim", otto: "ottav", nove: "non", dieci: "decim" };
const QUANT = /^(?:molt|tant|tropp)[oaie]$/, SURE_NOUN = /^(?:fame|sete|sonno|fretta|paura|gente|acqua|tempo|lavoro)$/;
const join = (...ws: string[]) => ws.join(" ").replace(/' /g, "'");

/** Una cosa, un animal o un nombre propio detrás de «al»: a quién va dirigido. */
/** Alguien a quien se le da o se le dice algo: «a Marco», «a mia madre», «al gatto». «A volte», «a scuola» y «alle otto» no son nadie (docs/loop/ronda-21-profesor.md, G1). */
const SOMEONE = /^(?:ragazz|amic|bambin|bimb|signor|professor|dottor|medic|maestr|colleg|vicin|client|camerier|uom[oi]|uomini|donn|gente|person|figli|cugin|nonn|student|insegnant|cap[oi]$|direttor|commess|poliziott|ospit|genitor|parent|fidanzat|mogli|marit|tutt[ie]$|lui$|lei$|loro$|gatt|can[ei]$)/;
const someone = (a: readonly string[], k: number, es: string): boolean => {
  const w = /^(?:mi|tu|su|nostr|vostr)[oaie]$|^(?:miei|tuoi|suoi)$/.test(a[k] ?? "") ? a[k + 1] ?? "" : a[k] ?? "", name = `${(w[0] ?? "").toUpperCase()}${w.slice(1)}`;
  return w.length > 1 && (KIN.has(w) || SOMEONE.test(w) || (new RegExp(`(?<!\\p{L})a ${w}(?!\\p{L})`, "u").test(es) && (!nounOf(w)?.n || /^(?:marco|luca|rosa|andrea|franco|chiara|serena|marina|angela)$/.test(w)) && !CITIES.test(name) && !COUNTRIES.test(name)));   // un nombre propio está igual en la consigna: «a Marco»
};
/** A estos verbos se les dice a quién. A «vedere» o «chiamare», no. */
const GIVES = /^(?:d(?:o|ai|à|iamo|ate|anno|avo|avi|ava|aremo|arò|arà|ic\p{L}+)|(?:scriv|telefon|parl|chied|rispond|regal|port|mand|compr|insegn|spieg|mostr|prest|raccont|serv|sembr|offr|cucin|prepar|present|augur|consigl|invi)\p{L}*)$/u;
const nounOrName = (w = ""): boolean => !!nounOf(w) || (!isVerbForm(w) && !isInfinitive(w) && !adjOf(w) && w.length > 2);
/** `a`: lo escrito; `b`: la respuesta más parecida; `all`: todas las aceptadas, en palabras; `es`: la consigna en minúsculas. */
const BODY = /^(?:man[oi]|dent[ei]|capelli|facci[ae]|viso|testa|piedi?|occhi[o]?|bocca|gamb[ae]|bracci[ao]|collo|nas[oi]|orecchi[oe]?)$/;
const PART = /(?:[aiu]t|s|rt|tt|st)[oaie]$/;
const VOLERCI = /^(?:vuole|vogliono|voleva|volevano|vorrà|vorranno|voluto|volute|voluti|voluta)$/, METTERCI = /^mett(?:o|i|e|iamo|ete|ono|er(?:ò|ai|à|emo|ete|anno)|ev\p{L}+)$/u;
const ORDER_TO = /^(di|da|fa|sta)(mmi|gli|lle|cci)$/, TO_WHOM: Record<string, string> = { mmi: "a mí", gli: "a él", lle: "a ella", cci: "a nosotros" };
export function lessonTraps(a: readonly string[], b: readonly string[], all: readonly (readonly string[])[], es: string, isVerb: (w: string) => boolean = isVerbForm): Trap[] {
  const out: Trap[] = [], texts = all.map((x) => ` ${x.join(" ")} `), has = (...seq: string[]) => { const s = ` ${seq.join(" ")} `; return texts.some((t) => t.includes(s)); };
  const say = (kind: string, text: string, from: number, to = from, want: string[] = []) => out.push({ kind, text, from, to, want });
  const anyHas = (x: string) => all.some((ws) => ws.includes(x));
  for (let i = 0; i < a.length; i++) {
    const w = a[i], next = a[i + 1] ?? "", after = a[i + 2] ?? "";
    // «Sto per lavandomi i denti»
    if (STARE.test(w) && next === "per" && GERUND.test(after) && !has("per", after)) {
      const good = b[b.indexOf("per") + 1] ?? "";
      say("stare-per", `Forma del verbo: detrás de «${w} per» va el infinitivo${good && isInfinitive(good) ? `: «${w} per ${good}», no «${after}»` : `, no «${after}»`}. Con el gerundio sería «estar haciendo algo ahora»: «${w} …ndo», sin «per».`, i + 2, i + 2, [good]);
    }
    // «Stavi per dici», «stavi per di dire», «sta per andarsi»
    if (STARE.test(w) && next === "per" && !GERUND.test(after) && !has("per", after)) {
      const good = b[b.indexOf("per") + 1] ?? "", third = a[i + 3] ?? "";
      if (after === "di" && isInfinitive(third)) say("stare-per", `Preposición: detrás de «${w} per» va el infinitivo directamente, sin «di»: «${w} per ${third}».`, i + 2, i + 2, []);
      else if (after === "andarsi") say("stare-per", "Verbo: «irse» es «andarsene», no «andarsi». También vale «andare via» o «partire».", i + 2, i + 2, [good]);
      else if (isVerb(after) && !isInfinitive(after.replace(/r(?:mi|ti|si|ci|vi|ne|lo|la|li|le|sene|mene|tene|cene)$/, "re")) && !nounOf(after)) say("stare-per", `Forma del verbo: detrás de «${w} per» va el infinitivo${good && isInfinitive(good) ? `: «${w} per ${good}», no «${after}»` : `, no «${after}»`}.`, i + 2, i + 2, [good]);
    }
    // «Più meglio», «più migliore»
    if (w === "più" && BEST[next] && !has("più", next)) say("più-meglio", `Expresión: «${next}» ya es «${BEST[next]}»: no lleva «più».${b.includes(next) ? ` Se dice solo «${next}».` : ""}`, i, i + 1, b.filter((x) => /^(?:meglio|miglior\p{L}*|peggio|peggior\p{L}*|bravo|brava)$/u.test(x)));
    // «Il suo più buono amico»
    if (w === "più" && /^buon[oaie]?$/.test(next) && !has("più", next)) { const good = b.find((x) => /^miglior[ei]?$/.test(x)); if (good) say("più-meglio", `Expresión: «mejor» delante de una persona o una cosa es «${good}», no «più ${next}».`, i, i + 1, [good]); }
    // «La cosa peggio»: con un sustantivo va el adjetivo.
    if (/^(?:meglio|peggio)$/.test(w) && !all.some((x) => x.includes(w)) && ((nounOf(a[i - 1] ?? "") && !/^(?:io|tu|lui|lei|noi|voi|loro)$/.test(a[i - 2] ?? "")) || nounOf(next))) {   // «lui insegna meglio»: ahí «insegna» es el verbo, no el letrero
      const good = b.find((x) => x.startsWith(w === "meglio" ? "miglior" : "peggior")); if (good) say("più-meglio", `Expresión: «${w}» va con un verbo («sto ${w}»). Con una persona o una cosa va «${good}».`, i, i, [good]); }
    // «Un amico quello che mi ama»
    if (/^quell[oaie]$/.test(w) && next === "che" && nounOf(a[i - 1] ?? "") && has(a[i - 1], "che")) say("quello-che", `Relativo: con «${a[i - 1]}» delante va solo «che»: «${a[i - 1]} che…». «Quello che» es «lo que», sin nada delante.`, i, i, []);
    // «Cerca di ti calmare»
    if (/^(?:di|a|da|per|senza)$/.test(w) && CLITIC.test(next) && isInfinitive(after)) { const good = [`${after.replace(/e$/, "")}${next}`, `${after.replace(/re$/, "")}${next}`].find((x) => b.includes(x)); if (good) say("stuck", `Orden de las palabras: el pronombre va pegado detrás del infinitivo: «${w} ${good}», no «${join(w, next, after)}».`, i + 1, i + 2, [good]); }
    // «Al fondo del corridoio»
    if (w === "al" && next === "fondo" && has("in", "fondo") && !has("al", "fondo")) say("in-fondo", `Expresión: «al fondo de» es «in fondo a»${FROM_DI[after] && a[i + 3] ? `: «in fondo ${join(FROM_DI[after], a[i + 3])}»` : ""}.`, i, FROM_DI[after] ? i + 2 : i + 1, ["in", b[b.indexOf("fondo") + 1] ?? ""]);
    // «Dalle nove a sei», «di nove a sei»
    if (HOUR.test(next) && /^(?:a|di|da)$/.test(w) && !has(w, next)) { const k = b.findIndex((x, j) => b[j + 1] === next && /^(?:alle|all'|dalle|dall')$/.test(x)); if (k >= 0) say("hour", `Preposición y artículo: la hora lleva artículo: «${join(b[k], next)}», no «${w} ${next}».`, i, i, [b[k]]); }
    // «Non bisogna rispondere» por «no hace falta»
    if (w === "non" && next === "bisogna" && /no (?:hace|hacía) falta|no es necesario|no hay (?:necesidad|que)/.test(es) && /(?:hace|hacía) falta|necesari|necesidad/.test(es) && !has("non", "bisogna")) say("non-bisogna", "Significado: «non bisogna» quiere decir «no se debe». «No hace falta» es «non c'è bisogno di».", i, i + 1, ["c'è", "bisogno", "di"]);
    // «Ho aiutato loro»: el participio está bien; lo que cambia es dónde va el pronombre.
    if (/^(?:ho|hai|ha|abbiamo|avete|hanno)$/.test(w) && tagsOf(next).some((t) => t[0] === "P") && /^(?:loro|lei|lui|noi|voi|me|te)$/.test(after) && !has(next, after)) {
      const k = b.findIndex((x, j) => /^(?:l'|li|le|ci|vi|mi|ti)$/.test(x) && b[j + 1] === w);
      if (k >= 0) say("tonic", `Pronombre: «${after}» detrás del verbo solo se usa para insistir. Lo normal es el pronombre corto delante: «${join(...b.slice(k, k + 3))}».`, i + 1, i + 2, b.slice(k, k + 3));
    }
    // «Sono nove e un quarto», «alle» ya se mira arriba: la hora lleva artículo.
    if (w === "sono" && HOUR.test(next) && next !== "una" && has("sono", "le", next)) say("hour", `Falta «le»: la hora lleva artículo: «sono le ${next}», no «sono ${next}».`, i, i, ["le"]);
    // «Sempre dice», «già sono pronto», «ancora è»: detrás del verbo.
    // «Già sento l'odore» y «Spesso mangiamo pesce» son italiano corriente: solo «sempre», o «già» y «ancora» con un auxiliar.
    if ((w === "sempre" || (/^(?:già|ancora)$/.test(w) && AUX.test(next))) && next && a[i - 1] !== "non" && !has(w, next) && has(next, w) && (AUX.test(next) || isVerb(next))) {
      const part = AUX.test(next) && tagsOf(after).some((t) => t[0] === "P") && !adjOf(after)?.kind ? ` ${after}` : "";
      say("sempre", part ? `Orden de las palabras: «${w}» va entre los dos verbos: «${next} ${w}${part}».` : `Orden de las palabras: «${w}» va detrás del verbo: «${next} ${w}».`, i, i, [w]);
    }
    // «Non sei un bambino più», «ho finito il lavoro già», «non ancora ho mangiato», «mai sei stato»: están las palabras, en otro lugar. Es lo que
    // enseña la lección, y la app decía que no reconocía ningún error (docs/loop/ronda-20-profesor.md, I2).
    if (/^(?:più|già|ancora|appena|mai)$/.test(w) && !(w === "appena" && /acab/.test(es)) && !out.some((x) => x.from === i) && a.indexOf(w) === a.lastIndexOf(w) && b.indexOf(w) === b.lastIndexOf(w) && a.includes("non") === b.includes("non")) {
      const k = b.indexOf(w), verb = b[k - 1] ?? "", part = b[k + 1] ?? "", from = b[k - 2] === "non" ? k - 2 : /^(?:mi|ti|si|ci|vi|l'|lo|la)$/.test(b[k - 2] ?? "") ? (b[k - 3] === "non" ? k - 3 : k - 2) : k - 1;
      const inside = AUX.test(verb) && !!part && (/^stat[oaie]$/.test(part) || tagsOf(part).some((t) => t[0] === "P")) && a.includes(part);
      // «Ancora non ho mangiato», «hai cenato già?» y «non voglio giocare più» también se dicen.
      const alsoFine = (w === "ancora" && a[i + 1] === "non") || (inside && a[i - 1] === part) || isInfinitive(a[i - 1] ?? "");
      if (k > 0 && !alsoFine && a.includes(verb) && a[i - 1] !== verb && a[i - 1] !== "già") {
        if (w === "più" && b.includes("non") && isVerb(verb) && !inside && !adjOf(a[i + 1] ?? "") && /(?<!\p{L})(?:ya no|no(?!\p{L}).* más)(?!\p{L})/u.test(es)) say("adverb-order", `Orden de las palabras: «più» va justo detrás del verbo: «${join(...b.slice(from, k + 1))}».`, i, i, [w]);
        else if (inside) say("adverb-order", `Orden de las palabras: lo normal es poner «${w}» entre los dos verbos: «${join(...b.slice(from, k + 2))}».`, i, i, [w]);
      }
    }
    // «Todavía no» con «già», y «ed» o «ad» delante de consonante.
    if (w === "già" && a.includes("non") && b.includes("ancora") && b.includes("non") && !anyHas("già") && /(?:todavía|aún) no(?!\p{L})|(?<!\p{L})no .*(?:todavía|aún)/u.test(es)) say("adverb-order", "Significado: «todavía no» es «non… ancora». «Già» es «ya».", i, i, ["ancora"]);
    if (/^[ea]d$/.test(w) && next && !/^[aeiouhàèéìòù]/.test(next) && has(w[0], next)) say("ed", `Ortografía: «${w}» solo se usa delante de vocal («${w === "ed" ? "ed ecco" : "ad Anna"}»). Aquí va «${w[0]}»: «${w[0]} ${next}».`, i, i, [w[0]]);
    // «Appena ho fatto», «mi appena sono alzato»: «acabo de» va entre los dos verbos. Al comienzo quiere decir «en cuanto».
    if (w === "appena" && /acab/.test(es)) { const k = b.indexOf("appena"), aux = b[k - 1] ?? "", part = b[k + 1] ?? ""; if (k > 0 && AUX.test(aux) && a[i - 1] !== aux && a.includes(aux)) say("sempre", `Orden de las palabras: «appena» va entre los dos verbos: «${b.slice(Math.max(0, k - (/^(?:mi|ti|si|ci|vi)$/.test(b[k - 2] ?? "") ? 2 : 1)), k + 1).join(" ")} ${part}». Al comienzo quiere decir «en cuanto».`, i, i, ["appena"]); }
    // «Ancora ho pranzato» por «todavía no»
    if (w === "ancora" && !a.includes("non") && b.includes("non") && !all.some((x) => !x.includes("non")) && /(?:todavía|aún) no|no .*(?:todavía|aún)/.test(es)) { const k = b.indexOf("non"); say("non-ancora", `Falta «non»: «todavía no» es «non… ancora»: «${b.slice(k, k + 4).join(" ")}».`, i, i, ["non"]); }
    // «Anna balla anche», «anche c'è Paolo»
    // «Lei viene anche?», «io anche voglio»: al final o entre el sujeto y el verbo. Delante de cualquier otra palabra puede sumar esa.
    if (w === "anche" && (!next || (/^(?:io|tu|lui|lei|noi|voi|loro)$/.test(a[i - 1] ?? "") && (AUX.test(next) || isVerb(next)))) && !all.some((x) => x.some((y, k) => y === "anche" && (x[k + 1] ?? "") === next))) { const k = b.indexOf("anche"), who = b[k + 1]; if (k >= 0 && who && a.includes(who)) say("anche", `Orden de las palabras: «anche» va justo delante de lo que se suma: «anche ${who}», no «${next ? `anche ${next}` : `${a[i - 1]} anche`}».`, i, i, ["anche"]); }
    // «Tu vuoi sei onesto», «potete riposando»: tras estos tres verbos, siempre el infinitivo.
    if (MODAL.test(w) && next && !isInfinitive(next) && !has(w, next)) {
      const good = b[b.indexOf(w) + 1] ?? "", forms = verbForms(next).map((v) => v.inf);
      if (b.includes(w) && isInfinitive(good) && (forms.includes(good) || GERUND.test(next) || `${next}e` === good || (good === "essere" && /^(?:sono|sei|è|siamo|siete)$/.test(next)) || (good === "avere" && HAVE.test(next)))) say("modal-inf", `Forma del verbo: detrás de «${w}» va el infinitivo: «${w} ${good}», no «${w} ${next}».`, i + 1, i + 1, [good]);
    }
    // «Non ci sono nessun problema», «non c'erano nessuno»
    if (/^(?:sono|erano)$/.test(w) && a[i - 1] === "ci" || w === "c'erano" || w === "c'" && next === "erano") {
      const from = w === "sono" || (w === "erano" && a[i - 1] === "ci") ? i - 1 : i, k = w === "c'" ? i + 2 : i + 1, thing = a[k] ?? "", past = w !== "sono", good = past ? "c'era" : "c'è", noun = nounOf(thing);
      const single = /^(?:nessuno|nessuna|nessun|nessun'|niente|nulla)$/.test(thing) || (noun?.n === "s" && a[i - 2] !== "e");
      if (single && b.some((x, j) => x === good || (x === "c'" && b[j + 1] === good.slice(2)))) say("hay-num", `Concordancia: ${/^ness/.test(thing) ? "con «nessuno» o «nessun…» va el singular" : `«${thing}» es uno solo`}: «${good}», no «${past ? "c'erano" : "ci sono"}».`, from, k - 1, [good, "c'", good.slice(2)]);
    }
    // «Il mi migliore amico», «la tu domanda»: el posesivo del español.
    if (/^(?:il|lo|la|i|gli|le)$/.test(w) && /^(?:mi|tu|su)$/.test(next)) { const good = b.find((x) => new RegExp(`^${next}(?:o|a|e)$|^${next === "mi" ? "miei" : `${next}oi`}$`).test(x)); if (good && !has(w, next)) say("poss-es", `Palabra del español: el posesivo «${next}» es «${good}» en italiano: «${join(w, good)}…».`, i + 1, i + 1, [good]); }
    // «Il caffè è male», «i topos», «vene spesso qui»
    if (w === "male" && /^(?:è|sono|era|erano|sembra)$/.test(a[i - 1] ?? "")) { const good = b.find((x) => /^cattiv[oaie]$/.test(x)); if (good && !all.some((x) => x.includes("male"))) say("male", `Significado: «male» es «mal», cómo se hace o se siente algo. Para decir cómo es una cosa va «${good}».`, i, i, [good]); }
    if (/^\p{L}{2,}[aeo]s$/u.test(w) && !all.some((x) => x.includes(w))) { const stem = w.slice(0, -2), good = b.find((x) => x.length > 2 && x.slice(0, -1).replace(/h$/, "") === stem && /[aei]$/.test(x)); if (good && (nounOf(good) || adjOf(good))) say("plural-s", `Plural: en italiano no se hace con «-s», cambia la última letra: «${good}», no «${w}».`, i, i, [good]); }
    if (w === "vene" && !all.some((x) => x.includes("vene"))) { const good = b.find((x) => /^vien[ie]$/.test(x)); if (good) say("irreg", `Forma del verbo: se dice «${good}», con «i». «Vene» son las venas.`, i, i, [good]); }
    // «Due mila libri», «la tre settimana»
    if (/^(?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|cento)$/.test(w) && /^mill?[ae]$/.test(next) && b.includes(`${w}mila`)) say("number", `Número: se escribe en una sola palabra y con «-mila»: «${w}mila», no «${w} ${next}».`, i, i + 1, [`${w}mila`]);
    if (ORDINAL[w]) { const good = b.find((x) => new RegExp(`^${ORDINAL[w]}[oaie]$`).test(x)); if (good && !b.includes(w) && !all.some((x) => x.includes(w))) say("ordinal", `Número: «${w}» sirve para contar. Para decir el orden va «${good}».`, i, i, [good]); }
    // «Ho molto fame»: delante de una cosa cambia con ella. Decía que «molto» y «tanta» significaban cosas distintas.
    if (QUANT.test(w)) { const noun = nounOf(next); if (noun && !/[^aeio]$|^(?:foto|moto|auto|radio|cinema|analisi|crisi|tesi)$/.test(next) && (SURE_NOUN.test(next) || !adjOf(next)) && b.includes(next) && !has(w, next)) { const good = `${w.slice(0, -1)}${{ ms: "o", fs: "a", mp: "i", fp: "e" }[`${noun.g}${noun.n ?? "s"}`]}`; if (good !== w) say("agr", `Concordancia: delante de una cosa cambia con ella: «${good} ${next}», no «${w} ${next}».`, i, i, [good, b[b.indexOf(next) - 1] ?? ""]); } }
    // «Molte amici»
    if (/^(?:molt|tant|poc|poch|quant)[ie]$/.test(w) && next && b.includes(w) && !has(w, next)) { const good = b[b.indexOf(w) + 1] ?? ""; if (good !== next && good.replace(/h?[aeio]$/, "") === next.replace(/h?[aeio]$/, "") && /[ie]$/.test(next)) say("quant-gen", next.replace(/([cg])h/, "$1") === good ? `Ortografía: el plural es «${good}», sin «h»: con «h», «${next.match(/[cg]h[ei]/)![0]}» suena «${next.includes("ch") ? "qu" : "gu"}${next.slice(-1)}».` : `Concordancia: «${w}» es ${/i$/.test(w) && /i$/.test(good) && /e$/.test(next) && nounOf(next)?.g !== "f" ? "plural" : /e$/.test(w) ? "femenino" : "masculino"}: «${w} ${good}», no «${w} ${next}».`, i + 1, i + 1, [good]); }
    // «Ho dolore di testa», «mi duole la testa»
    if (w === "dolore" && /^d(?:i|el|ella|ello|ei|ell'|enti)$/.test(next) && HAVE.test(a[i - 1] ?? "")) { const good = b.includes("mal") ? b.slice(b.indexOf("mal"), b.indexOf("mal") + 3).join(" ") : ""; if (!all.some((x) => x.includes("dolore")) && (good || b.includes("male"))) say("dolore", `Expresión: «tener dolor de» es «avere mal di»${good ? `: «${a[i - 1]} ${good}»` : ""}. «Dolore di» copia el español.`, i, i + 1, ["mal", "male"]); }
    if (/^(?:duole|dolgono)$/.test(w) && !all.some((x) => x.includes(w))) say("dolore", `Expresión: «${w}» existe, pero solo se usa en textos formales. Al hablar se dice «${/^dolg/.test(w) ? "mi fanno male" : "mi fa male"}» o «ho mal di…».`, i, i, ["mal", "male", "fa", "fanno"]);
    if (w === "influenza" && HAVE.test(a[i - 1] ?? "") && has("l'", "influenza")) say("l-influenza", `Falta el artículo: esta enfermedad lleva «l'»: «${a[i - 1]} l'influenza».`, i, i, ["l'"]);
    // «Fa buon tempo», «fa mal tempo»
    if (/^(?:buon|buono|mal|male|cattivo)$/.test(w) && next === "tempo" && /^f[ao]/.test(a.find((x) => /^(?:fa|faceva|farà|fare)$/.test(x)) ?? "") && !has(w, "tempo")) { const good = /^b/.test(w) ? "bel" : "brutto"; if (b.includes(good) || b.includes(good === "bel" ? "bello" : "brutto")) say("weather", `Expresión: del clima se dice «fa ${good} tempo», no «${w} tempo».`, i, i, [good]); }
    // «Siete onesti» por «sean honestos», «dici quello che vuoi»
    if (/^(?:siete|siano|avete|abbiano|sono|hanno)$/.test(w) && !all.some((x) => x.includes(w))) { const good = b.find((x) => (/^(?:avete|abbiano|hanno)$/.test(w) ? x === "abbiate" : x === "siate")); if (good) say("siate", `Mandato: «${good === "siate" ? "essere" : "avere"}» tiene una forma propia para pedirles algo a varias personas: «${good}», no «${w}».`, i, i, [good]); }
    if (/^(?:dici|dice)$/.test(w) && b.includes("di'") && !all.some((x) => x.includes(w))) say("di", `Mandato: la orden de «dire» a un amigo es «di'», con apóstrofo. «${w === "dici" ? "Dici» es «tú dices" : "Dice» es «él dice"}».`, i, i, ["di'"]);
    if (/^(?:va|fa|da|dà|sta)$/.test(w) && i === 0) { const good = ({ va: "vai", fa: "fai", da: "dai", dà: "dai", sta: "stai" } as Record<string, string>)[w]; if (b[0] === good && !/\?/.test(es) && !all.some((x) => x[0] === w)) say("di", `Mandato: la orden a un amigo es «${good}» o «${w === "dà" ? "da" : w}'», con apóstrofo. «${w === "da" ? "Da» es la preposición" : `${w[0].toUpperCase()}${w.slice(1)}» es de él o ella`}.`, i, i, [good]); }
    // «Anche me piace», «Susan piacciono i gatti»: falta la «a» de la persona.
    if (/^piac(?:e|ciono|eva|evano|erebbe)$/.test(w) && i > 0) { const k = a[i - 1] === "non" ? i - 2 : i - 1, who = a[k] ?? ""; if (who && !(k === 0 && /^(?:me|te)$/.test(who)) && a[k - 1] !== "a" && has("a", who, ...a.slice(k + 1, i + 1)) && !all.some((x) => x.some((y, j) => y === who && x[j - 1] !== "a" && x.slice(j + 1, j + 1 + i - k).join() === a.slice(k + 1, i + 1).join()))) say("piace", `Falta la «a»: lo que gusta, le gusta «a» alguien: «${/^(?:anche|neanche|nemmeno|solo)$/.test(a[k - 1] ?? "") ? `${a[k - 1]} ` : ""}a ${/^(?:me|te|lui|lei|noi|voi|loro)$/.test(who) ? who : who[0].toUpperCase() + who.slice(1)} ${w}».`, k, k, ["a"]); }
    // «Dagli un po' di carne al gatto»: la persona se dice una sola vez.
    { const glued = /^(da|di|dà)(?:gli|lle)$/.exec(w)?.[1], alone = /^(?:gli|le)$/.test(w) && isVerb(next) && (!nounOf(next) || GIVES.test(next)) && !/^piac/.test(next), who = a.findIndex((x, k) => /^(?:a|ad|al|allo|alla|all'|ai|agli|alle)$/.test(x) && k !== i && has(x, a[k + 1] ?? "")); 
      if ((glued || alone) && who >= 0 && !all.some((x) => x.some((y) => y === w)) && (glued || GIVES.test(next)) && someone(a, who + 1, es)) say("extra-clitic", `Sobra «${glued ? w.slice(-3).replace("lle", "le") : w}»: en italiano la persona se dice una sola vez: «${join(a[who], /^(?:mi|tu|su|nostr|vostr)[oaie]$|^(?:miei|tuoi|suoi)$/.test(a[who + 1]) ? `${a[who + 1]} ${a[who + 2]}` : a[who + 1])}» ya dice a quién.${glued ? ` Aquí basta «${glued === "di" ? "di'" : "dai"}».` : ""}`, i, i, glued ? [glued === "di" ? "di'" : "dai", "da'", "dì"] : []); }
    // «Io stava in montagna»
    if (w === "io") { const k = /^(?:non|mi|ti|si|ci|vi|lo|la|li|le|gli|ne)$/.test(next) ? i + 2 : i + 1, v = a[k] ?? "", good = v === "era" ? "ero" : /^\p{L}+[aei]va$/u.test(v) && verbForms(v).some((x) => x.tense === "i") ? `${v.slice(0, -1)}o` : ""; if (good && !all.some((x) => x.includes(v))) say("imperf-io", `Conjugación: con «io», este pasado termina en «-o»: «io ${good}», no «io ${v}».${b.includes(good) || v !== "stava" || !b.includes("ero") ? "" : " Y para decir dónde estabas va «ero»."}`, k, k, [good, ...(b.includes("ero") && v === "stava" ? ["ero"] : [])]); }
    // «Sì, già vado!»: a quien te llama se le dice «arrivo».
    if (w === "vado" && /(?<!\p{L})ya voy(?!\p{L})/u.test(es) && !all.some((x) => x.includes("vado"))) { const good = b.find((x) => /^(?:arrivo|vengo)$/.test(x)); if (good) say("arrivo", `Expresión: al que te está esperando se le dice «arrivo» o «vengo», no «vado», que es irse a otro lado.`, a[i - 1] === "già" ? i - 1 : i, i, [good]); }
    // «Mi metto un'ora»: el «ci» de «metterci» no cambia con la persona.
    if (/^(?:mi|ti|si|vi)$/.test(w) && /^mett/.test(next) && has("ci", next)) say("ci", `Pronombre: «tardar» es «metterci», y ese «ci» no cambia con la persona: «ci ${next}», no «${w} ${next}».`, i, i + 1, ["ci", next]);
    if (w === "per" && next === "supposto") say("supposto", "Expresión: «por supuesto» es «certo» o «certamente», no «per supposto».", i, i + 1, ["certo", "certamente", "naturalmente"]);
    if (/^(?:d[ao]|dai|dà|dare|darmi|darti|darsi|darci|diamo|date|danno|dando)$/.test(w) && /^(?:una|la)$/.test(next) && after === "doccia") say("doccia", `Expresión: «darse una ducha» es «fare la doccia», con «fare», no con «dare».`, i, i, b.filter((x) => /^f[ao]/.test(x)));
    // «Dicami», «portimi», «accomodisi»: con «usted» el pronombre va delante (docs/loop/ronda-19-profesor.md, I5).
    { const m = /^(\p{L}{2,}[ia])(mi|ci|si|lo|la|li|le|gli)$/u.exec(w); if (m && !anyHas(w) && has(m[2], m[1])) say("lei-clitic", `Orden de las palabras: a alguien de usted, el pronombre va delante y separado: «${m[2]} ${m[1]}», no «${w}». Pegado va solo con «tú»${m[2] === "mi" ? ", como en «scusami»" : ""}.`, i, i, [m[2], m[1]]); }
    // «Accomodati, professore»: es la orden a un amigo.
    { const m = /^(\p{L}{2,}[ai])ti$/u.exec(w), k = b.indexOf("si"), good = b[k + 1] ?? ""; if (m && !anyHas(w) && k >= 0 && good.slice(0, 3) === w.slice(0, 3) && /[ia]$/.test(good) && !/at[aie]$/.test(good)) say("lei-clitic", `Trato: «${w}» es la orden a un amigo (tú). A alguien de usted: «si ${good}», con «si» delante.`, i, i, ["si", good]); }
    // «Oggi non ha molto vento»
    if (/^(?:ha|aveva)$/.test(w) && (next === "vento" || (/^(?:molto|tanto|poco|troppo)$/.test(next) && after === "vento")) && !anyHas(w)) say("weather", `Expresión: el viento no «tiene» ni «hace»: se dice «c'${w === "ha" ? "è" : "era"} vento» o «${w === "ha" ? "tira" : "tirava"} vento».`, i, i, b.filter((x) => /^(?:c'|è|era|tira|tirava)$/.test(x)));
    // «Loro si sono andati»: «andare» no lleva pronombre.
    if (/^(?:mi sono|ti sei|si è|si sono|ci siamo|vi siete)$/.test(`${w} ${next}`) && /^(?:andat|rimast|uscit|venut|partit|arrivat)[oaie]$/.test(after) && !has(w, next)) say("extra-refl", `Pronombre: «${join(w, next, after)}» sigue al español («se fue», «se quedó»). «${({ andat: "Andare", rimast: "Rimanere", uscit: "Uscire", venut: "Venire", partit: "Partire", arrivat: "Arrivare" } as Record<string, string>)[after.slice(0, -1)]}» no lleva ese pronombre: «${join(next, after)}».`, i, i, []);
    // Ronda 19, barrido de las explicaciones de huecos y de elegir (docs/loop/ronda-19.md).
    // «Mi sono tagliato mentre mi ho sentito»
    if (w === "mentre" && !/(?:[aei]v(?:o|i|a|amo|ate|ano)|^er(?:o|i|a|avamo|avate|ano))$/.test(a[i + 1] ?? "") /* «mentre cucinavo, ha arrivato Anna»: lo de «mentre» está bien (docs/loop/ronda-23-profesor.md, I2) */) { const j = [i + 1, i + 2].find((k) => /^(?:ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete)$/.test(a[k] ?? "") && PART.test(a[k + 1] ?? "")), k = b.indexOf("mentre"), good = b.slice(k + 1, k + 4).find((x) => /(?:[aei]v(?:o|i|a|amo|ate|ano)|^er(?:o|i|a|ano|avamo|avate))$/.test(x)); if (j !== undefined && k >= 0 && good && !has(a[j], a[j + 1])) say("mentre-impf", `Tiempo: detrás de «mentre», lo que estaba en curso va en imperfecto: «${good}», no «${a[j]} ${a[j + 1]}».`, j, j + 1, [good]); }
    // «Non si vende francobolli»: el verbo concuerda con la cosa, no con una persona.
    // «I bambini si lava i denti» es otra cosa: ahí «si» es «se» y manda «i bambini».
    if (w === "si" && next && !has("si", next) && /^(?:|non|qui|qua|lì|là|dove|quando|come|ora|oggi|poi)$/.test(a[i - 1] ?? "")) { const k = b.indexOf("si"), good = b[k + 1] ?? "", thing = b.slice(k + 2, k + 5).find((x) => nounOf(x)); if (k >= 0 && /no$/.test(good) && !/no$/.test(next) && good.slice(0, 3) === next.slice(0, 3) && thing && !BODY.test(thing) && nounOf(thing)!.n !== "s" && a.includes(thing) && !/(?<!\p{L})(?:ellos|ellas)(?!\p{L})/iu.test(es)) say("si-cosa", `Concordancia: con «si», el verbo concuerda con la cosa: «${thing}» es plural, así que «si ${good}», no «si ${next}».`, i + 1, i + 1, [good]); }
    // «Dopo de la colazione», «dopo di pranzare»
    if (w === "dopo" && /^(?:d[ie]|del|della|dello|dell'|dei|delle|degli)$/.test(next) && !has("dopo", next) && !/^(?:me|te|lui|lei|noi|voi|loro|che|ciò)$/.test(after)) { const k = b.indexOf("dopo"); if (k >= 0) say("dopo-de", isInfinitive(after) ? `Expresión: «después de» + un verbo es «dopo» + el infinitivo pasado, sin «di»: «${b.slice(k, k + 3).join(" ")}».` : `Preposición: «después de» es solo «dopo», sin «di» ni «de» detrás: «${join("dopo", ...b.slice(k + 1, k + 3))}».`, i + 1, i + 1, []); }
    // «Quell' borsa»
    if (/^(?:quell|dell|all|nell|sull|dall|l|un|bell)'$/.test(w) && /^[^aeiouàèéìòùh]/.test(next) && b.includes(next)) { const good = b[b.indexOf(next) - 1] ?? ""; if (good && good !== w) say("elision", `Forma corta: «${w}» va solo delante de vocal. «${next}» empieza con consonante: «${good} ${next}».`, i, i, [good]); }
    // «Meno veloce che la luce», «più spesso della in inverno»
    if (a.slice(0, i).some((x) => /^(?:più|meno)$/.test(x))) {
      const k = b.findIndex((x, j) => j > 0 && (x === next || x === after) && b.slice(0, j).some((y) => /^(?:più|meno)$/.test(y))), good = b[k - 1] ?? "";
      if (w === "che" && k > 0 && /^d(?:el|ello|ella|ell'|ei|egli|elle)$/.test(good) && !has("che", next)) say("che-di", `Comparación: al comparar a uno con otro va «di», no «che». Con el artículo se juntan: «${join(good, b[k])}».`, i, i, [good]);
      if (/^d(?:i|el|ello|ella|ell'|ei|egli|elle)$/.test(w) && good === "che" && b[k] === next && !has(w, next)) say("che-di", `Comparación: entre dos cualidades, dos acciones, dos cantidades o con una preposición detrás va «che», no «${w}»: «che ${next}».`, i, i, ["che"]);
    }
    // «Ci sono una biro»
    if (w === "ci" && /^(?:sono|erano)$/.test(next) && /^(?:un|uno|una|un'|il|lo|la|l')$/.test(after) && !has("ci", next, after)) { const one = next === "sono" ? "c'è" : "c'era"; if (has(one, after)) say("ci-uno", `Concordancia: es una sola cosa: «${one} ${join(after, a[i + 3] ?? "")}». «Ci ${next}» va con varias.`, i, i + 1, [one]); }
    // «Dimmi» por «digli»
    { const mine = ORDER_TO.exec(w), good = mine && !anyHas(w) ? b.find((x) => { const o = ORDER_TO.exec(x); return !!o && o[1] === mine[1] && o[2] !== mine[2] && !/^(?:gli|lle){2}$/.test(o[2] + mine[2]); }) : undefined; if (mine && good) say("order-to", `Pronombre: «${w}» es ${TO_WHOM[mine[2]]}; aquí es ${TO_WHOM[ORDER_TO.exec(good)![2]]}: «${good}».`, i, i, [good]); }
    // «Ha stato un incidente»: «hubo» es «c'è stato».
    if (/^(?:ha|hanno|è|sono)$/.test(w) && /^stat[oaie]$/.test(next) && !has(w, next)) { const k = b.findIndex((x) => /^stat[oaie]$/.test(x)), there = b[k - 1] === "c'è" || (b[k - 2] === "ci" && b[k - 1] === "sono"); if (there && !(/^(?:ci|vi|v')$/.test(a[i - 1] ?? "") && /^(?:è|sono)$/.test(w))) say("hubo", `Expresión: «hubo» es «c'è stato» (uno) o «ci sono stati» (varios), con «ci» y «essere».${/^(?:è|sono)$/.test(w) ? ` Sin «ci», «${w} ${next}» es «fue».` : ""}`, i, i + 1, [b[k - 1], b[k]]); }
    // «Bisogna», «c'è bisogno di», «si deve», «serve»
    if (w === "bisogno" && /^c'?è$/.test(a[i - 1] ?? "") && !anyHas("bisogno") && b.some((x) => x === "bisogna" || x === "deve")) { const good = b.includes("bisogna") ? "bisogna" : "si deve"; say("bisogna", `Expresión: «c'è bisogno di» es «hace falta». ${good === "bisogna" ? "«Hay que»" : "«Se debe»"} es «${good}», sin «di»: «${good} ${b[b.indexOf(good.split(" ").at(-1)!) + 1] ?? ""}».`, i - 1, next === "di" ? i + 1 : i, good.split(" ")); }
    if (/^(?:serve|occorre)$/.test(w) && has("si", "deve") && !anyHas(w)) say("bisogna", `Expresión: «${w}» es «hace falta». «Se debe» es «si deve» o «bisogna».`, i, i, ["si", "deve"]);
    if (w === "si" && /^dev(?:e|ono)$/.test(next) && !has("si", next)) { const no = a[i - 1] === "non" && b.some((x) => /^(?:bisogno|serve|occorre)$/.test(x)), rest = b[b.indexOf("bisogna") + 1] ?? ""; if (no) say("bisogna", "Expresión: «non si deve» es «no se debe». «No hace falta» es «non c'è bisogno di», «non serve» o «non occorre».", i, i + 1, b.filter((x) => /^(?:c'è|bisogno|serve|occorre|di)$/.test(x))); else if (b.includes("bisogna") && isInfinitive(rest) && (/si$/.test(rest) ? a.includes(rest) : next === "deve" && a.slice(i + 2).some((x) => nounOf(x)?.n === "p" && !isVerbForm(x)))) say("bisogna", /si$/.test(rest) ? `Expresión: con un verbo en «-si» no cabe «si deve» («si» quedaría dos veces). Va «bisogna»: «bisogna ${rest}».` : "Expresión: «hay que» es «bisogna», que no cambia nunca. «Si deve» concuerda con la cosa: con varias sería «si devono».", i, i + 1, ["bisogna"]); }
    // «Ci mettiamo» y «ci vogliono»
    if (w === "ci" && !has("ci", next)) {
      const k = b.findIndex((x, j) => b[j - 1] === "ci" && (VOLERCI.test(x) || METTERCI.test(x))), good = b[k] ?? "";
      if (METTERCI.test(next) && VOLERCI.test(good) && /necesit|falta/.test(es)) say("ci-tempo", `Expresión: «ci ${next}» dice quién tarda (de «metterci»: tardar). «Se necesita» es «volerci»: «ci ${good}».`, i + 1, i + 1, [good]);
      if (VOLERCI.test(next) && METTERCI.test(good) && /(?<!\p{L})tard(?:o|as|amos|é|aste|aré|arás|aremos)(?!\p{L})/u.test(es)) say("ci-tempo", `Expresión: «ci ${next}» es «se necesita», sin decir quién. Cuando una persona tarda va «metterci»: «ci ${good}».`, i + 1, i + 1, [good]);
    }
    // «Per questo» y «perché»
    if (w === "perché" && a[i - 1] !== "ecco" && !anyHas("perché") && has("per", "questo")) say("per-questo", "Expresión: «perché» es «porque» o «por qué»: dice la causa. «Por eso» es «per questo».", i, next === "questo" ? i + 1 : i, ["per", "questo"]);
    if (w === "per" && next === "questo" && !has("per", "questo") && anyHas("perché")) say("per-questo", `Expresión: «per questo» es «por eso». «${/por qué/i.test(es) ? "Por qué" : "Porque"}» es «perché», en una sola palabra.`, i, i + 1, ["perché"]);
    // Lo que el barrido de 2.945 respuestas aún daba por bueno sin decir nada (docs/loop/ronda-19.md).
    // «Ti lavi le tue mani»: con una parte del cuerpo propia no va el posesivo.
    if (/^(?:mi[oae]|miei|tu[oae]|tuoi|su[oae]|suoi)$/.test(w) && BODY.test(next) && /^(?:il|lo|la|l'|i|gli|le)$/.test(a[i - 1] ?? "") && has(a[i - 1], next) && !has(w, next) && a.slice(0, i).some((x) => /^(?:mi|ti|si)$/.test(x))) say("body-poss", `Sobra «${w}»: con «${a.slice(0, i).find((x) => /^(?:mi|ti|si)$/.test(x))}» ya se sabe de quién es, como en español: «${join(a[i - 1], next)}».`, i, i, []);
    // «Anche è Paolo», «anche c'è Paolo»
    if (w === "anche" && /^(?:è|c'è|sta|sono|ci)$/.test(next) && has("c'è", "anche") && !has("anche", next)) { const who = b[b.indexOf("anche") + 1] ?? ""; say("anche", `Orden de las palabras: «anche» va delante de quien se suma: «c'è anche ${who}».`, i, i + 1, ["c'è", "anche"]); }
    // «Loro sono miei» por «ellas son mías»
    if (/(?<!\p{L})(?:ellas|ella|nosotras)(?!\p{L})/iu.test(es) && /^(?:mio|miei|tuo|tuoi|suo|suoi|nostr[oi]|vostr[oi])$/.test(w) && /^(?:sono|è|erano|era)$/.test(a[i - 1] ?? "") && !nounOf(next) && !anyHas(w)) { const good = b.find((x) => x.slice(0, 2) === w.slice(0, 2) && /^(?:mi[ae]|tu[ae]|su[ae]|nostr[ae]|vostr[ae])$/.test(x)); if (good && !a.includes(good)) say("ellas", `Concordancia: se habla de ${/ellas|nosotras/i.test(es) ? "mujeres o cosas femeninas" : "una mujer o una cosa femenina"}: «${good}», no «${w}».`, i, i, [good]); }
    // «Tutti in classe a tempo»
    if (w === "a" && next === "tempo" && !has("a", "tempo") && (has("in", "tempo") || has("in", "orario"))) say("a-tempo", "Expresión: «a tiempo» es «in tempo» o «in orario». «A tempo» es al ritmo de la música, o un contrato temporal.", i, i, ["in"]);
    // «Continuare studiando»
    if (/^continu\p{L}+$/u.test(w) && GERUND.test(next) && b.some((x, k) => x === "a" && isInfinitive(b[k + 1] ?? ""))) { const good = b[b.findIndex((x, k) => x === "a" && isInfinitive(b[k + 1] ?? "")) + 1]; say("continuare", `Forma del verbo: «continuar» + gerundio es «continuare a» + infinitivo: «${w} a ${good}», no «${w} ${next}».`, i + 1, i + 1, ["a", good]); }
    // «Tu ti stai lì»: «quedarse» no lleva pronombre.
    if (/^(?:mi (?:sto|resto|rimango)|ti (?:stai|resti|rimani)|si (?:sta|resta|rimane|stanno|restano|rimangono)|ci (?:stiamo|restiamo|rimaniamo)|vi (?:state|restate|rimanete))$/.test(`${w} ${next}`) && !GERUND.test(after) && /(?<!\p{L})(?:qued)/iu.test(es) && !has(w, next) && anyHas(next)) say("extra-refl", `Pronombre: «quedarse» es «stare», «restare» o «rimanere», sin «${w}»: «${next}», no «${w} ${next}».`, i, i, []);
    // «Non ho cane»
    if (/^(?:ho|hai|ha|abbiamo|avete|hanno)$/.test(w) && /^(?:cane|gatto|gatta|fratello|sorella|figlio|figlia|amico|amica)$/.test(next) && !has(w, next)) { const good = ["un", "uno", "una", "un'"].find((x) => has(w, x, next)); if (good) say("falta-un", `Falta «${good}»: en italiano una cosa que se cuenta lleva «un» o «una», también con «non»: «${w} ${join(good, next)}».`, i + 1, i + 1, [good]); }
    // «Me voy» en la lección de «andarsene»: «mi vado» no existe.
    if (/^(?:mi|ti|si|ci|vi)$/.test(w) && /^(?:vado|vai|va|andiamo|andate|vanno)$/.test(next) && has("ne", next)) { const k = b.indexOf(next); if (b[k - 1] === "ne") say("andarsene", `Pronombre: «${join(w, next)}» no existe. «Irse» es «andarsene»: «${b.slice(k - 2, k + 1).join(" ")}». También se dice «${next} via».`, i, i + 1, b.slice(k - 2, k)); }
  }
  return out;
}
