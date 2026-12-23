import { detectErrors } from "../writing/detect";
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

export function ownNotes(text: string): string[] {
  const out: string[] = [];
  const say = (bad: string, good: string, why: string) => out.push(`Escribiste «${bad}»: se dice «${good}». ${why}`);
  const register = mixedRegister(text);
  if (register) out.push(register);
  if (/\bbuonanotte\b[^\n]{0,40}\bcome (?:stai|sta|va|state)\b/i.test(text)) out.push("«Buonanotte» es para despedirse antes de dormir. Para saludar de noche y preguntar cómo está, se dice «buonasera».");
  for (const m of text.matchAll(re("(ho|hai|ha|abbiamo|avete|hanno)\\s+(?:(?:già|non|sempre|anche)\\s+)?(\\p{L}{2,}?)(ad|id|ud)([oaie])"))) {
    const word = m[2] + m[3] + m[4];
    if (!NOT_PARTICIPLE.test(word)) say(word, `${m[2]}${m[3][0]}t${m[4]}`, `En italiano el participio lleva «t», no «d».`);
  }
  for (const m of text.matchAll(re("(and|st|arriv|torn|entr|divent)ad([oaie])"))) say(m[0], `${m[1]}at${m[2]}`, "En italiano el participio lleva «t», no «d».");
  for (const m of text.matchAll(/\p{L}+/gu)) { const good = MADE_UP[m[0].toLowerCase()]; if (good) say(m[0], good, "Este participio tiene una forma propia."); }
  // «Me sveglio», «te piace»: el pronombre español. «Per me», «secondo te», «me lo» son italiano correcto.
  for (const m of text.matchAll(new RegExp(`(?<!${B}(?:per|a|di|con|da|su|tra|fra|secondo|come|e|o|anche|solo|che|senza|verso)\\s)${B}(me|te)\\s+(chiamo|sveglio|alzo|lavo|vesto|addormento|sento|riposo|diverto|annoio|arrabbio|preparo|pettino|rado|trucco|siedo|fermo|chiami|svegli|alzi|lavi|vesti|addormenti|senti|riposi|diverti|annoi|prepari|piace|piacciono|manca|mancano)${E}`, "giu")))
    say(`${m[1]} ${m[2]}`, `${m[1][0]}i ${m[2]}`, `El pronombre es «${m[1][0].toLowerCase()}i», no «${m[1].toLowerCase()}».`);
  for (const m of text.matchAll(re("(accanto|di fronte|davanti|intorno|di fianco)\\s+(di|del|dello|della|dei|degli|delle)"))) say(m[0], `${m[1]} ${TO_A[m[2].toLowerCase()]}`, `Tras «${m[1].toLowerCase()}» va «a», no «di».`);
  for (const e of detectErrors(text)) if (e.suggestion) say(e.found.trim(), e.suggestion, e.message); else out.push(`Sobra «${e.found.trim()}». ${e.message}`);
  return [...new Set(out)].slice(0, 3);
}
