import type { PartnerScript, PartnerScripts } from "../content/load";
import type { UnitProgress } from "./store";
import { isPreview } from "./preview";

/** Una corrección anotada durante la sesión. */
export type Note = { wrong: string; right: string };
export const MAX_NOTES = 3;
/**
 * Sesión en curso. El reloj se calcula con la hora: `since` es cuándo empezó a correr y `used` los segundos ya consumidos de esta parte. Así, con la
 * pantalla bloqueada o la app cerrada, al volver muestra la hora correcta.
 */
export type Session = { phase: number; used: number; since: number | null; total: number; notes: Note[]; pairs: boolean };
export const PHASES = 6;

/** Segundos usados en la parte actual. Un reloj olvidado no cuenta más del doble de lo previsto. */
export const usedNow = (s: Session, now: number): number => s.used + (s.since === null ? 0 : Math.max(0, now - s.since) / 1000);
export const leftNow = (s: Session, minutes: number, now: number): number => Math.max(0, Math.ceil(minutes * 60 - usedNow(s, now)));
export const startSession = (now: number, pairs: boolean): Session => ({ phase: 0, used: 0, since: now, total: 0, notes: [], pairs });
export const toggle = (s: Session, now: number): Session => (s.since === null ? { ...s, since: now } : { ...s, used: usedNow(s, now), since: null });
const counted = (s: Session, minutes: number, now: number) => Math.min(usedNow(s, now), minutes * 120);
/** Pasa a la parte siguiente (o al cierre con `to`), sumando el tiempo real de la actual. */
export const advance = (s: Session, minutes: number, now: number, to = s.phase + 1): Session => ({ ...s, phase: to, used: 0, since: to < PHASES ? now : null, total: Math.round(s.total + counted(s, minutes, now)) });

/** La primera sesión de cada mes empieza con «¿qué palabra dije?» (pala o palla). */
export const pairsThisTime = (units: UnitProgress[], now: Date): boolean => {
  const month = `${now.getFullYear()}-${now.getMonth()}`;
  return !units.flatMap((u) => u.sessions ?? []).some((x) => { const d = new Date(x.at); return `${d.getFullYear()}-${d.getMonth()}` === month; });
};

const key = (moduleId: string) => `italiano-contrastivo.pareja${isPreview() ? ".prueba" : ""}.${moduleId}`;
export function loadSession(moduleId: string): Session | null {
  try { const s = JSON.parse(localStorage.getItem(key(moduleId)) ?? "null") as Session | null; return s && typeof s.phase === "number" && Array.isArray(s.notes) ? s : null; } catch { return null; }
}
export function keepSession(moduleId: string, s: Session | null): void {
  try { if (s) localStorage.setItem(key(moduleId), JSON.stringify(s)); else localStorage.removeItem(key(moduleId)); } catch { /* sin almacenamiento: la sesión vive mientras la pantalla esté abierta */ }
}

export type Turn = { you: string; partner: string[]; help?: PartnerScript["help"]; pairs?: [string, string][] };
/** Qué hace cada persona en cada parte. Las instrucciones de tu pareja van en italiano. */
export function turnOf(doc: PartnerScripts, s: PartnerScript, phase: number, pairs: boolean): Turn {
  switch (phase) {
    case 0: return pairs
      ? { you: "Tu pareja lee una de las dos palabras de cada fila: di cuál oíste.", partner: ["Leggi ad alta voce una sola parola per ogni coppia, senza dire quale. Poi, se resta tempo:", s.listen_it], pairs: doc.pairs }
      : { you: "Escucha sin interrumpir. Luego di en italiano qué entendiste.", partner: [s.listen_it] };
    case 1: return { you: s.you_es, partner: [s.partner_it, `Dopo un paio di minuti, aggiungi un imprevisto: ${s.twist_it[0].toLowerCase()}${s.twist_it.slice(1)}`], help: s.help };
    case 2: return { you: "Anota hasta tres y repítelas en voz alta.", partner: ["Scegli al massimo tre errori e di' la forma corretta."] };
    case 3: return { you: s.change_es, partner: [s.change_it], help: s.help };
    case 4: return { you: "Conversa en italiano y pregunta tú también. Ahora no hay correcciones.", partner: ["Parlate della vostra settimana. Non correggere.", ...s.free_it] };
    default: return { you: "Elige una frase que quieras volver a usar.", partner: ["Di' una cosa che è andata bene."] };
  }
}
