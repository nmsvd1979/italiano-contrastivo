import { type Seconds, type Strand, STRAND_HELP, STRAND_LABEL, STRANDS, totalSeconds } from "../state/strands";
import { DAILY_MIN_SECONDS } from "../state/targets";

const mins = (s: number) => (s < 60 ? (s > 0 ? "<1" : "0") : String(Math.round(s / 60)));

/** Guía de la semana: los minutos diarios de referencia × 7. */
export const WEEK_GUIDE_MIN = (DAILY_MIN_SECONDS / 60) * 6 + 30;   // de lunes a sábado y los 30 con tu pareja
/** Parte de la guía por hebra: partes parecidas (Nation), redondeada a 5 min hacia abajo (210 / 4 = 52,5 → 50). */
export const STRAND_GUIDE_MIN = Math.floor(WEEK_GUIDE_MIN / STRANDS.length / 5) * 5;

/** Dónde se completa cada hebra cuando va corta (plan de mejoras F.3). */
const WHERE: Record<Strand, { href: string; label: string }> = {
  entrada: { href: "#/real", label: "Italiano real de hoy" },
  foco: { href: "#/", label: "la ruta de Hoy" },
  salida: { href: "#/hablar", label: "Hablar o Escribir" },
  fluidez: { href: "#/leer", label: "Lecturas fáciles" },
};

/** «Tu semana»: tiempo ACTIVO real por hebra en los últimos 7 días, frente a una guía de partes parecidas. Medido, no estimado. */
export function WeekCard({ week }: { week: Seconds }) {
  const total = totalSeconds(week);
  if (total === 0) {
    return <section aria-label="Tu semana"><h2>Tu semana</h2><p><small>Cuando estudies, aquí verás cuánto tiempo real dedicas a cada tipo de práctica: entender, estudiar la lengua, escribir y hablar, y fluidez, frente a una guía de {WEEK_GUIDE_MIN} min a la semana. Para entender y ganar fluidez, la <a href="#/biblioteca">Biblioteca</a> tiene recursos externos.</small></p></section>;
  }
  return (
    <section aria-label="Tu semana">
      <h2>Tu semana</h2>
      <p><small>{mins(total)} de {WEEK_GUIDE_MIN} min de guía en los últimos 7 días.</small></p>
      <ul className="week">
        {STRANDS.map((s) => {
          const m = (week[s] ?? 0) / 60;
          const met = m >= STRAND_GUIDE_MIN;
          const missing = Math.max(5, Math.round((STRAND_GUIDE_MIN - m) / 5) * 5);
          return (
            <li key={s} data-strand={s} data-met={met}>
              <span className="t"><b title={STRAND_HELP[s]}>{STRAND_LABEL[s]}</b> <span>{met ? `${mins(week[s] ?? 0)} min ✓` : `${mins(week[s] ?? 0)} de ~${STRAND_GUIDE_MIN} min`}</span></span>
              <span className="bar" aria-hidden="true"><i style={{ width: `${Math.min(100, Math.round((m / STRAND_GUIDE_MIN) * 100))}%` }} /></span>
              {met
                ? <small>{s === "foco" ? "Cubierto: la ruta de Hoy se encarga." : "Cubierto esta semana."}</small>
                : <small><a href={WHERE[s].href}>Te faltan ~{missing} min · {WHERE[s].label}</a></small>}
            </li>
          );
        })}
      </ul>
      <details className="fine"><summary>Cómo se cuenta</summary>
        <ul>{STRANDS.map((s) => <li key={s}><small><b>{STRAND_LABEL[s]}:</b> {STRAND_HELP[s]}</small></li>)}</ul>
        <p><small>La guía son {DAILY_MIN_SECONDS / 60} min de lunes a sábado y 30 el domingo. Cada barra va hasta su parte: ~{STRAND_GUIDE_MIN} min por tipo, en partes parecidas como propone Nation (una guía, no una meta demostrada).</small></p>
        <p><small>Se mide solo lo que haces dentro de la app (y lo que registras en Italiano real); se deja de contar tras 2 min sin tocar la pantalla. La sesión con tu pareja suma si usas el reloj de la app.</small></p>
      </details>
    </section>
  );
}
