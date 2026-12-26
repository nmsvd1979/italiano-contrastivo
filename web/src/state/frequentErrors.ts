/**
 * Errores muy repetidos que la app no nombraba al probar todas las lecciones de una pasada (docs/loop/ronda-24.md): contaban como acierto con «puede ser
 * otra forma correcta o un error que la app no reconoce». Igual que en lessonTraps.ts, solo se nombra lo que la respuesta aceptada confirma: la forma
 * buena está en ella y ninguna aceptada usa la escrita. Explicaciones escritas por una IA (2026-12-26), sin revisión de un hablante nativo.
 */
import { adjOf, inflect, isInfinitive, isVerbForm, nounOf } from "./lexicon";
import type { Trap } from "./lessonTraps";
import { SPANISH_PLACES } from "./places";

const ART = /^(?:il|lo|la|l'|i|gli|le)$/;
const MANY = /^(?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici|\p{L}+dici|vent\p{L}*|trent\p{L}*|quarant\p{L}*|cinquant\p{L}*|cento|mille)$/u;
const LONG_FORM: Record<string, string[]> = { le: ["lei", "loro"], gli: ["lui", "loro"], il: ["lui"], li: ["loro"], la: ["lei"], lo: ["lui"] };
const PREP = /^(?:con|per|di|a|da|su|tra|fra|secondo|senza|verso)$/;
const PLURAL_BE = /^(?:siamo|siete|siate|state|restate|rimanete|eravamo|eravate|stiamo|restiamo)$/;
const SURE_AVERE = /^(?:ho|hai|ha|abbiamo|avete|hanno|avevo|avevi|aveva|avevano)$/;
/** El pasado de los relatos escritos: existe, pero en A1–A2 se enseña el otro. */
export const REMOTE = /^(?:fui|fu|furono|venn[ei]|vennero|ebb[ei]|ebbero|diss[ei]|dissero|fec[ei]|fecero|vid[ei]|videro|nacqu[ei]|pres[ei]|presero|mis[ei]|misero|scriss[ei]|less[ei]|chius[ei]|decis[ei]|sepp[ei]|voll[ei]|rimas[ei]|stett[ei]|died[ei]|diedero|\p{L}{2,}(?:ò|ì|arono|irono|erono|ettero|ii|ammo|immo)|(?:dov|cred|vend|tem|ced|perd)ett[ei])$/u;
/** «Così», «può», «lunedì»: acaban igual que «uscì» y «parlò» y no son un pasado. */
const NOT_REMOTE = /^(?:così|può|però|ciò|perciò|(?:lune|marte|mercole|giove|vener)dì|metrò|casinò|zii)$/;
const PART = /(?:[aiu]t|s|rt|tt|nt|lt|st)[oaie]$/, AUX = /^(?:ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete)$/;
/** Países y continentes: lo que en español va sin artículo y en italiano con él. «Nell'hotel» no es uno. */
const LANDS = new Set(`italia spagna francia cile argentina colombia ecuador bolivia uruguay paraguay venezuela perù canada india australia austria irlanda cina corea russia grecia europa asia africa america oceania antartide sardegna toscana lombardia ucraina ${Object.values(SPANISH_PLACES).join(" ").toLowerCase()}`.split(" "));
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const join = (...ws: string[]) => ws.filter(Boolean).join(" ").replace(/' /g, "'");

export function frequentErrors(a: readonly string[], b: readonly string[], all: readonly (readonly string[])[], es: string): Trap[] {
  const out: Trap[] = [], texts = all.map((x) => ` ${x.join(" ")} `), has = (...seq: string[]) => { const s = ` ${seq.join(" ")} `; return texts.some((t) => t.includes(s)); };
  const say = (kind: string, text: string, from: number, to = from, want: string[] = []) => out.push({ kind, text, from, to, want });
  const anywhere = (w: string) => all.some((x) => x.includes(w));
  /** El artículo que alguna respuesta aceptada pone entre esas dos palabras. */
  const articleIn = (w: string, noun: string) => { for (const x of all) for (let k = 0; k + 2 < x.length; k++) if (x[k] === w && ART.test(x[k + 1]) && x[k + 2] === noun) return x[k + 1]; return undefined; };
  for (let i = 0; i < a.length; i++) {
    const w = a[i], prev = a[i - 1] ?? "", next = a[i + 1] ?? "", after = a[i + 2] ?? "";
    // «Due libro», «tre volta»: detrás de un número va el plural.
    if (MANY.test(w) && next && !anywhere(next) && nounOf(next)?.n === "s" && !(w === "sei" && !/(?<!\p{L})(?:seis|6)(?!\p{L})/u.test(es))) {
      const many = inflect(next, `${nounOf(next)!.g === "m" ? "M" : "F"}p`);
      if (many && has(w, many)) say("plural", `Número: son varios, así que va el plural: «${w} ${many}», no «${w} ${next}».`, i + 1, i + 1, [many]);
    }
    // «È difficile di capire», «amano di cantare», «so di leggere»: el verbo va detrás sin nada.
    if (w === "di" && prev && isInfinitive(next) && has(prev, next) && !has(prev, "di")) say("di-sobra", `Sobra «di»: ${adjOf(prev) ? `con «è ${prev}»` : `después de «${prev}»`} el verbo va sin preposición: «${prev} ${next}».`, i);
    // «Insegnarti guidare», «capace fare»: falta la preposición que pide la palabra anterior.
    if (isInfinitive(next) && w !== "di" && !has(w, next)) for (const p of ["di", "a", "ad"]) if (has(w, p, next) && !PREP.test(w) && !(/^(?:più|solo|spesso|sempre|mai|ancora|già|anche|subito)$/.test(w) && !has(prev, w))) { say("prep", `Falta la preposición «${p}»: «${w} ${p} ${next}».`, i, i, [p]); break; }
    // «Mi piace calcio», «tutto giorno», «tutti mammiferi»: falta el artículo.
    if (/^(?:piac(?:e|ciono|eva|evano)|tutt[oaie])$/.test(w)) {
      const k = /^(?:molto|tanto|anche|veramente|davvero|solo)$/.test(next) ? i + 2 : i + 1, thing = a[k] ?? "", art = thing && !has(a[k - 1], thing) ? articleIn(a[k - 1], thing) : undefined;
      if (art && !(/^tutt[ie]$/.test(w) && !/^(?:i|gli|le)$/.test(art)))   // «producono tutti latte»: todos ellos
        say("article", `Falta el artículo: ${w.startsWith("piac") ? "lo que gusta lo lleva" : `después de «${w}» va el artículo`}: «${join(w, k === i + 2 ? next : "", art, thing)}».`, i, i, [art]);
    }
    // «Viene da Norvegia», «per Europa»: los países y continentes llevan artículo, menos con «in».
    if (/^(?:da|per|verso)$/.test(w) && LANDS.has(next) && !has(w, next)) {
      const fused = w === "da" ? ["dalla", "dal", "dall'", "dagli"].find((x) => has(x, next)) : (() => { const x = articleIn(w, next); return x && `${w} ${x}`; })();
      if (fused && !b.includes(w === "da" ? "da" : "\u0000")) say("article", `Preposición y artículo: los países y continentes llevan artículo, menos con «in»: «${join(fused, cap(next))}».`, i, i, [fused]);
    }
    // «Nella India», «all'Italia», «nel Giappone»
    if (/^(?:nel|nella|nell'|al|alla|all')$/.test(w) && next && !has(w, next) && has("in", next) && LANDS.has(next)) say("article", `Preposición y artículo: a un país o dentro de él va «in», sin artículo: «in ${cap(next)}», no «${join(w, cap(next))}».`, i, i, ["in"]);
    // «Questo è la farmacia», «quello è una bambola»: concuerda con la cosa.
    if (/^(?:questo|questa|quello|quella)$/.test(w) && next === "è") {
      const good = w.slice(0, -1) + (w.endsWith("o") ? "a" : "o"), thing = a.slice(i + 2, i + 6).find((x) => nounOf(x)?.g === (good.endsWith("a") ? "f" : "m"));
      if (thing && has(good, "è") && !has(w, "è")) say("agr", `Concordancia: «${w}» señala «${thing}», que es ${good.endsWith("a") ? "femenino" : "masculino"}: «${good} è…».`, i, i, [good]);
    }
    // «Con le», «per gli»: detrás de una preposición va la forma larga.
    if (PREP.test(w) && Object.hasOwn(LONG_FORM, next) && !has(w, next) && !nounOf(after) && !adjOf(after)) {
      const good = LONG_FORM[next].find((x) => has(w, x));
      if (good) say("pronoun", `Pronombre: detrás de «${w}» va la forma larga: «${w} ${good}», no «${w} ${next}».`, i + 1, i + 1, [good]);
    }
    // «Hai la ragione»
    if (/^(?:ragione|torto|fame|sete|sonno|fretta|paura)$/.test(w) && prev === "la" && SURE_AVERE.test(a[i - 2] ?? "") && has(a[i - 2], w)) say("article", `Sobra el artículo: «${a[i - 2]} ${w}» se dice sin él.`, i - 1, i - 1, []);
    // «Restate seduto», «siate onesto», «noi siamo solo»
    if (PLURAL_BE.test(w) && adjOf(next)?.n === "s" && !anywhere(next)) {
      const good = b.find((x) => adjOf(x)?.n === "p" && x.slice(0, -1).replace(/h$/, "") === next.slice(0, -1));
      if (good) say("agr", `Concordancia: se habla de varios: «${w} ${good}», no «${next}».`, i + 1, i + 1, [good]);
    }
    // «Mi sta ridendo», «chi si sta ridendo»
    if (/^(?:mi|ti|si|ci|vi)$/.test(w) && a.slice(i + 1, i + 3).some((x) => /^rid/.test(x)) && !has(w, next) && b.some((x) => /^rid/.test(x))) say("extra-refl", `Sobra «${w}»: «reírse» es «ridere», sin pronombre.`, i);
    // «Sé tocar la guitarra» con «posso»
    if (/^poss(?:o|iamo|ono)$|^pu(?:oi|ò)$/.test(w) && /(?<!\p{L})(?:sé|sabes|sabe|sabemos|saben) \p{L}+r(?!\p{L})/u.test(es) && isInfinitive(next) && !anywhere(w)) {
      const good = ["so", "sai", "sa", "sappiamo", "sapete", "sanno"].find((x) => has(x, next));
      if (good) say("saber", `«Saber hacer» algo es «sapere»: «${good} ${next}». «${cap(w)}» es de «potere» (poder).`, i, i, [good]);
    }
    // «Devono venir.»: el infinitivo recortado no cierra la frase.
    if (i === a.length - 1 && /^\p{L}{2,}[aei]r$/u.test(w) && !anywhere(w) && b.at(-1) === `${w}e` && isInfinitive(`${w}e`)) say("infinitive", `Forma del verbo: el infinitivo termina en «-e»: «${w}e», no «${w}».`, i, i, [`${w}e`]);
    // «Volerò» por «vorrò», «voleranno» por «vorranno»
    if (/^vole(?:rò|rai|rà|remo|rete|ranno|rei|resti|rebbe|remmo|reste|rebbero)$|^volerà$/.test(w) && !anywhere(w)) { const good = `vorr${w.slice(5)}`; if (anywhere(good)) say("infinitive", `Forma del verbo: el futuro y el condicional de «volere» se hacen con «vorr-»: «${good}». «${cap(w)}» es de «volare» (volar).`, i, i, [good]); }
    // «A dove», «Quale partito appartenete»
    if (w === "a" && next === "dove" && !has("a", "dove")) say("prep", "Preposición: «adónde» y «a dónde» se dicen solo «dove».", i, i, []);
    // «Alcuno sta suonando»
    if (/^alcun[oa]$/.test(w) && !anywhere(w) && anywhere("qualcuno") && /(?<!\p{L})alguien(?!\p{L})/u.test(es)) say("meaning", `Significado: «alguien» es «qualcuno». «${cap(w)}» solo se usa delante de un sustantivo y con «non».`, i, i, ["qualcuno"]);
    if (w === "alcuna" && next === "volta" && anywhere("mai")) say("meaning", "Expresión: «¿alguna vez…?» se pregunta con «mai»: «hai mai visto…?».", i, i + 1, ["mai"]);
    // «Più bene», «più male»
    if (w === "più" && /^(?:bene|male|buon[oaie]|brav[oaie])$/.test(next) && !has(w, next)) { const good = (next === "male" ? /^(?:peggio|peggior[ei])$/ : /^(?:meglio|miglior[ei]?)$/), x = b.find((y) => good.test(y)); if (x) say("più-meglio", `Comparación: «más ${next === "male" ? "mal" : "bien"}» es una sola palabra: «${x}», no «${w} ${next}».`, i, i + 1, [x]); }
    // «Me vado», «puoi andarti»: irse
    if (/^andar(?:mi|ti|si|ci|vi)$/.test(w) && !anywhere(w) && all.some((x) => x.some((y) => /^andar(?:mene|tene|sene|cene|vene)$/.test(y) || y === "via"))) { const good = b.find((y) => /^andar(?:mene|tene|sene|cene|vene)$/.test(y)) ?? `andar${{ mi: "mene", ti: "tene", si: "sene", ci: "cene", vi: "vene" }[w.slice(5)]}`; say("andarsene", `Expresión: «irse» es «andarsene»: «${good}», no «${w}». También vale «andare via».`, i, i, [good]); }
    // «Loro tornarono», «sai chi inventò…»: es italiano, y decía «falta «sono»».
    if (REMOTE.test(w) && !NOT_REMOTE.test(w) && !anywhere(w) && !a.some((x, k) => AUX.test(x) && PART.test(a[k + 1] ?? ""))) {
      const k = b.findIndex((x, j) => AUX.test(x) && PART.test(b[j + 1] ?? ""));
      if (k >= 0) say("remoto", `La respuesta de la app dice «${b[k]} ${b[k + 1]}», el pasado que se usa al hablar. «${cap(w)}» es el passato remoto: existe, pero es sobre todo de relatos escritos.`, i, i, [b[k], b[k + 1]]);
    }
  }
  return out;
}
