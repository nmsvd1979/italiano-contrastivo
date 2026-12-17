/**
 * «¿Qué día nos vemos?» (plan de mejoras 3.5; PLIDA A2 parte 2, «decidid juntos»): la otra persona dice qué días puede y cuáles no; tú
 * tienes tu propia agenda. Hay un solo día libre para los dos y tienes que proponerlo en voz alta. Cambia en cada ronda (semilla), así que
 * no se aprende de memoria. Determinista para poder probarlo.
 */
export type AgendaRound = { partnerFree: number[]; mineFree: number[]; meet: number };

function rng(seed: number) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; }; }

export function agendaRound(seed: number, days = 7): AgendaRound {
  const r = rng(seed);
  const order = [...Array(days).keys()].sort(() => r() - 0.5);
  const meet = order[0];
  const partnerOnly = order.slice(1, 3), mineOnly = order.slice(3, 5);
  return { partnerFree: [meet, ...partnerOnly].sort((a, b) => a - b), mineFree: [meet, ...mineOnly].sort((a, b) => a - b), meet };
}

export const fill = (tpl: string, day: string) => tpl.replace("{D}", day.charAt(0).toUpperCase() + day.slice(1)).replace("{d}", day);
