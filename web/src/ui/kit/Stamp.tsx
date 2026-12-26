import { toneOf } from "./tone";
import { HouseIcon } from "./Street";

/**
 * Sello de un módulo: su casa de la calle. Completado: con todas las luces encendidas. Pendiente: cerrada. `fresh` enciende las luces (una sola vez, al ganarlo).
 */
/** `number` = posición del módulo dentro de su nivel (para la etiqueta); sin él, la global. */
export function Stamp({ index, earned, size = "md", fresh = false, label, number }: { index: number; earned: boolean; size?: "sm" | "md" | "lg"; fresh?: boolean; label?: string; number?: number }) {
  return (
    <span className="stamp" data-tone={toneOf(index)} data-earned={earned} data-size={size} data-fresh={fresh && earned} role="img" aria-label={label ?? (earned ? `Sello del módulo ${number ?? index + 1}, ganado` : `Sello del módulo ${number ?? index + 1}, pendiente`)}>
      <HouseIcon index={index} earned={earned} />
    </span>
  );
}
