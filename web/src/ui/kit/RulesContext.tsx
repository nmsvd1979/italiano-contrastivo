import { createContext, type ReactNode, useContext, useMemo } from "react";
import type { Capsule } from "../../generated/capsule";

const Ctx = createContext<Map<string, string>>(new Map());

/** Da a la hoja de corrección la regla de cada código de error (el texto de su cápsula), para mostrarla donde el ejercicio no la trae. */
export function RulesProvider({ capsules, children }: { capsules: Capsule[]; children: ReactNode }) {
  const rules = useMemo(() => new Map(capsules.map((c) => [c.target_error_codes[0], c.explanation.text_es])), [capsules]);
  return <Ctx.Provider value={rules}>{children}</Ctx.Provider>;
}

/** La regla del primer código que tenga cápsula; `undefined` si no hay proveedor o ninguno la tiene. */
export function useRuleFor(codes?: readonly string[]): string | undefined {
  const rules = useContext(Ctx);
  for (const c of codes ?? []) { const r = rules.get(c); if (r) return r; }
  return undefined;
}
