/** Lo que la ayuda no puede decir: la palabra que se evalúa («___») o, en las lecciones de sonidos, las letras que se enseñan («rubine…o»). */
import { LETTERS } from "./letters";

type Help = [string, string | null];
const bare = (w: string) => w.normalize("NFC").toLowerCase().replace(/’/g, "'").replace(/^[^\p{L}]+|[^\p{L}']+$/gu, "");

/**
 * La ayuda tapa solo lo evaluado y deja el resto. Antes se quitaba entera: «ho bisogno di = necesito» desaparecía en la lección de «ho» y la frase
 * quedaba imposible (lectura completa, 2026-12-26). Lo que queda en nada («ho = tengo») sí se quita: sería la respuesta.
 */
export function maskHelp(words: readonly Help[] | undefined, targets: readonly string[] = [], code?: string): Help[] {
  const letters = LETTERS.find(([c]) => c === code)?.[1];
  const asked = targets.map((t) => t.split(/\s+/).map(bare).filter(Boolean)).filter((t) => t.length);
  return (words ?? []).flatMap(([it, es]): Help[] => {
    if (letters) return [[it.replace(letters, "…"), es]];
    const own = it.split(/\s+/);
    if (asked.some((t) => ` ${t.join(" ")} `.includes(` ${own.map(bare).join(" ")} `))) return [];   // es parte de lo evaluado («faremo» en «faremo colazione»)
    const shown = asked.reduce<string[]>((ws, t) => {
      const at = ws.findIndex((_, i) => t.every((w, k) => bare(ws[i + k] ?? "") === w));
      return at < 0 ? ws : [...ws.slice(0, at), "___", ...ws.slice(at + t.length)];
    }, own);
    return shown.every((w) => w === "___") ? [] : [[shown.join(" "), es]];
  });
}
