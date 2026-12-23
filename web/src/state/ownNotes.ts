import { detectErrors } from "../writing/detect";
import type { VerbsDoc } from "./verbs";
import { mixedRegister } from "./diagnose";

/**
 * Lo que la app sabe ver sola en un texto propio («Ahora tú»), sin IA: su detector y los errores que son el tema de una lección. Antes solo se
 * mostraba el modelo, y con «ho mangiado» la IA llegó a decir que no había errores (docs/loop/ronda-02-profesor.md, I2). Solo patrones seguros:
 * ninguna oración del paquete debe salir marcada (ownNotes.test.ts).
 */
const NOT_PARTICIPLE = /^(?:strada|spada|rugiada|grado|guado|contrada|guida|sfida|grida|corrida)$/i;
const MADE_UP: Record<string, string> = {
  chieduto: "chiesto", chiedito: "chiesto", rispondito: "risposto", risponduto: "risposto", leggiuto: "letto", leggito: "letto", leguto: "letto", prenduto: "preso", prendito: "preso",
  scrivuto: "scritto", scrivito: "scritto", spenduto: "speso", spendito: "speso", mettuto: "messo", mettito: "messo", aprito: "aperto", romputo: "rotto", rompito: "rotto", diciuto: "detto", dicito: "detto", faciuto: "fatto", facito: "fatto",
  deciduto: "deciso", decidito: "deciso", chiuduto: "chiuso", chiudito: "chiuso", vincuto: "vinto", perditto: "perso", venito: "venuto", rimanuto: "rimasto", vivuto: "vissuto",
};
const B = "(?<![\\p{L}'’])", E = "(?![\\p{L}])";
const re = (s: string) => new RegExp(`${B}${s}${E}`, "giu");
const TO_A: Record<string, string> = { di: "a", del: "al", dello: "allo", della: "alla", dei: "ai", degli: "agli", delle: "alle" };

/** El participio italiano de un «-ado / -ido» español, solo si se sabe: «mangiado» → mangiato, «vendido» → venduto. Nunca se inventa («vendito»). */
function participleOf(stem: string, end: string, last: string, verbs?: VerbsDoc): string | undefined {
  const s = stem.toLowerCase(), inf = verbs?.verbs.find((v) => (end === "ad" ? [`${s}are`] : [`${s}ire`, `${s}ere`]).includes(v.inf));
  if (inf?.participio) return /o$/.test(inf.participio) ? inf.participio.slice(0, -1) + last : inf.participio;
  return end === "ad" ? `${s}at${last}` : undefined;   // los verbos en -are son regulares; los demás, solo con la tabla
}

export function ownNotes(text: string, verbs?: VerbsDoc): string[] {
  const out: string[] = [];
  const say = (bad: string, good: string, why: string) => out.push(`Escribiste «${bad}»: se dice «${good}». ${why}`);
  const register = mixedRegister(text);
  if (register) out.push(register);
  if (/\bbuonanotte\b[^\n]{0,40}\bcome (?:stai|sta|va|state)\b/i.test(text)) out.push("«Buonanotte» es para despedirse antes de dormir. Para saludar de noche y preguntar cómo está, se dice «buonasera».");
  for (const m of text.matchAll(re("(ho|hai|ha|abbiamo|avete|hanno)\\s+(?:(?:già|non|sempre|anche)\\s+)?(\\p{L}{2,}?)(ad|id|ud)([oaie])"))) {
    const word = m[2] + m[3] + m[4];
    if (NOT_PARTICIPLE.test(word)) continue;
    const good = participleOf(m[2], m[3].toLowerCase(), m[4], verbs);
    if (good) say(word, good, m[3].toLowerCase() === "ad" ? "En italiano el participio lleva «t», no «d»." : /[iu]t[oaie]$/.test(good) ? "Los verbos en -ire terminan en «-ito» y muchos en -ere, en «-uto»." : "Este participio tiene una forma propia.");
    else out.push(`Escribiste «${word}»: en italiano el participio no termina en «-${m[3]}${m[4]}». Es «-ito» (verbos en -ire), «-uto» (muchos en -ere) o una forma propia: búscala en «Verbos».`);
  }
  for (const m of text.matchAll(re("no\\s+(ho|hai|ha|abbiamo|avete|hanno|sono|è|mi|ti|si|ci|vi|lo|la|vado|voglio|posso|so|mangio|parlo|capisco)"))) say(m[0], `non ${m[1]}`, "Delante del verbo va «non»; «no» solo se usa suelto, para responder.");
  for (const m of text.matchAll(re("(mi|me|ti|te)\\s+(vado|vai)"))) say(m[0], m[2], "«Andare» no lleva pronombre: «me voy» es «vado» o «vado via».");
  for (const m of text.matchAll(re("(and|st|arriv|torn|entr|divent)ad([oaie])"))) say(m[0], `${m[1]}at${m[2]}`, "En italiano el participio lleva «t», no «d».");
  for (const m of text.matchAll(/\p{L}+/gu)) { const good = MADE_UP[m[0].toLowerCase()]; if (good) say(m[0], good, "Este participio tiene una forma propia."); }
  // «Me sveglio», «te piace»: el pronombre español. «Per me», «secondo te», «me lo» son italiano correcto.
  for (const m of text.matchAll(new RegExp(`(?<!${B}(?:per|a|di|con|da|su|tra|fra|secondo|come|e|o|anche|solo|che|senza|verso)\\s)${B}(me|te)\\s+(chiamo|sveglio|alzo|lavo|vesto|addormento|sento|riposo|diverto|annoio|arrabbio|preparo|pettino|rado|trucco|siedo|fermo|chiami|svegli|alzi|lavi|vesti|addormenti|senti|riposi|diverti|annoi|prepari|piace|piacciono|manca|mancano)${E}`, "giu")))
    say(`${m[1]} ${m[2]}`, `${m[1][0]}i ${m[2]}`, `El pronombre es «${m[1][0].toLowerCase()}i», no «${m[1].toLowerCase()}».`);
  // «di fronte di la scuola»: un solo aviso, con la forma final («alla»). Antes salían dos que se contradecían (docs/loop/ronda-03-profesor.md, I5).
  const seen: [number, number][] = [];
  for (const m of text.matchAll(re("(accanto|di fronte|davanti|intorno|di fianco)\\s+(?:di|a)\\s+(il|lo|la|i|gli|le)"))) {
    seen.push([m.index, m.index + m[0].length]);
    const art = m[2].toLowerCase();
    say(m[0], `${m[1]} ${art === "il" ? "al" : art === "i" ? "ai" : art === "gli" ? "agli" : `al${art}`}`, `Tras «${m[1].toLowerCase()}» va «a», que se junta con el artículo.`);
  }
  for (const m of text.matchAll(re("(accanto|di fronte|davanti|intorno|di fianco)\\s+(di(?!\\s+(?:il|lo|la|i|gli|le)(?![\\p{L}]))|del|dello|della|dei|degli|delle)"))) say(m[0], `${m[1]} ${TO_A[m[2].toLowerCase()]}`, `Tras «${m[1].toLowerCase()}» va «a», no «di».`);
  // «Vicino di casa» es el vecino; ante un pronombre, siempre es el lugar.
  for (const m of text.matchAll(re("vicino\\s+di\\s+(me|te|lui|lei|noi|voi|loro)"))) say(m[0], `vicino a ${m[1]}`, "Para decir «cerca de» o «al lado de», tras «vicino» va «a».");
  for (const e of detectErrors(text)) if (!seen.some(([a, b]) => e.start < b && a < e.end)) if (e.suggestion) say(e.found.trim(), e.suggestion, e.message); else out.push(`Sobra «${e.found.trim()}». ${e.message}`);
  return [...new Set(out)].slice(0, 3);
}

/** Lo mismo para una respuesta de un ejercicio: solo los errores de forma («Escribiste «davanti di»: se dice…») que no estén también en la frase guardada. */
export function slipNotes(said: string, right: string, verbs?: VerbsDoc): string[] {
  const inRight = right.toLowerCase();
  return ownNotes(said, verbs).filter((n) => { const bad = n.match(/^Escribiste «([^»]+)»: /)?.[1].toLowerCase(); return !!bad && !inRight.includes(bad); });
}
