import { numberWord } from "./equivalents";

/**
 * «Fa», «da», «per», «tra» e «in» con una cantidad de tiempo. Elegir una por otra salía como «sobra «da»» o «falta «tra»», y siguiendo el consejo se
 * escribía otra frase mala («lo conosco da un anno fa»). Aquí se dice qué significa la escrita y cuál va (docs/loop/ronda-17-profesor.md, I2).
 */
type Kind = "fa" | "da" | "per" | "tra" | "in" | "durante" | "dentro" | "";
export type TimeUse = { kind: Kind; word: number; from: number; to: number; phrase: string };
const UNIT = /^(?:second[oi]|minut[oi]|or[ae]|giorn[oi]|settiman[ae]|mes[ei]|ann[oi]|mezz'?ora|secol[oi]|tempo)$/;
const NUMBERS = new Set(Array.from({ length: 100 }, (_, k) => numberWord(k + 1)));
const AMOUNT = (w: string) => NUMBERS.has(w) || /^(?:\d+|una?|un'|molt[oaie]|tant[oaie]|poc[oa]|poch[ie]|qualche|alcun[ie])$/.test(w);
const PREP: Record<string, Kind> = { da: "da", per: "per", tra: "tra", fra: "tra", in: "in", durante: "durante", dentro: "dentro" };
const glue = (ws: readonly string[]) => ws.join(" ").replace(/' /g, "'");

/** Las cantidades de tiempo de la frase, con la palabra que las acompaña. */
export function timeUses(ws: readonly string[]): TimeUse[] {
  return ws.flatMap((w, u): TimeUse[] => {
    const alone = /^mezz/.test(w), start = alone ? u : u - 1;
    if (!UNIT.test(w) || (!alone && !AMOUNT(ws[start] ?? ""))) return [];
    const end = ws[u + 1] === "e" && ws[u + 2] === "mezzo" ? u + 2 : u, phrase = glue(ws.slice(start, end + 1));
    if (ws[end + 1] === "fa") return [{ kind: "fa", word: end + 1, from: start, to: end, phrase }];
    if (ws[start - 1] === "fa") return [{ kind: "fa", word: start - 1, from: start, to: end, phrase }];
    let p = start - 1; while (/^(?:già|quasi|circa|solo|almeno|soli|sole)$/.test(ws[p] ?? "")) p--;   // «da già due anni»
    return [{ kind: PREP[ws[p] ?? ""] ?? "", word: PREP[ws[p] ?? ""] ? p : start, from: start, to: end, phrase }];
  });
}
const say = (u: TimeUse, prep = u.kind as string) => (u.kind === "fa" ? `${u.phrase} fa` : `${prep} ${u.phrase}`);
/** Qué va, y con qué sentido. */
const WANT: Record<string, string> = {
  fa: "lo que pasó hace un tiempo, y ya terminó, lleva «fa» detrás", da: "lo que empezó antes y todavía sigue va con «da»", per: "cuánto duró algo que ya terminó va con «per»",
  tra: "«dentro de» un tiempo es «tra» o «fra»", in: "lo que se tarda en hacer algo va con «in»",
};
const SAID: Record<string, string> = {
  fa: "«Fa» es «hace»: ya pasó", da: "«Da» es «desde hace»: todavía sigue", per: "«Per» es «durante»: lo que duró", tra: "«Tra» es «dentro de»: lo que viene", in: "«In» es lo que se tarda en hacer algo",
  durante: "«Durante» va con un hecho (durante la cena), no con una cantidad de tiempo", dentro: "«Dentro» es «dentro» de un lugar",
};
/** La explicación de cada cantidad de tiempo que lleva otra palabra que en la respuesta. */
export function timeSlips(a: readonly string[], b: readonly string[], all: readonly (readonly string[])[]): { text: string; at: number; want: string[] }[] {
  const good = timeUses(b);
  return timeUses(a).flatMap((mine) => {
    // La misma cantidad en la respuesta; si solo hay una en cada frase, vale aunque el número esté mal escrito.
    const want = good.find((g) => g.phrase === mine.phrase) ?? (good.length === 1 && timeUses(a).length === 1 ? good[0] : undefined);
    if (!want || want.kind === mine.kind || !WANT[want.kind] || (!mine.kind && want.kind === "per")) return [];
    // «È un anno che lo conosco» lleva la cantidad sola y está bien, pero no vale por «lo conosco un anno»; «un minuto ha sessanta secondi» es el sujeto.
    const isAmount = (x: readonly string[], t: TimeUse) => t.kind === "" && (t.from === 0 || /^(?:è|sono|era|erano|saranno|sarà)$/.test(x[t.from - 1] ?? ""));
    if (isAmount(a, mine) || all.some((x) => timeUses(x).some((t) => t.kind === mine.kind && t.phrase === want.phrase && !isAmount(x, t)))) return [];
    const word = want.kind === "tra" && b.includes("fra") ? "fra" : want.kind;
    return [{ text: mine.kind ? `Expresión: ${WANT[want.kind]}: «${say(want, word)}». ${SAID[mine.kind]}.` : `Falta «${word}»: ${WANT[want.kind]}: «${say(want, word)}».`, at: mine.word, want: [word] }];
  });
}
