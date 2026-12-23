import { createContext, type ReactNode, useContext, useMemo } from "react";
import type { Capsule } from "../../generated/capsule";
import type { DiagnoseCtx } from "../../state/diagnose";
import type { LessonCard } from "../../content/load";
import type { VerbsDoc } from "../../state/verbs";

const Ctx = createContext<Map<string, string>>(new Map());
const CardCtx = createContext<Map<string, LessonCard>>(new Map());
const DiagCtx = createContext<DiagnoseCtx>({});

/** Da a la hoja de corrección la regla de cada código de error (el texto de su lección), para mostrarla donde el ejercicio no la trae. */
export function RulesProvider({ capsules, units, verbs, glosses, children }: { capsules: Capsule[]; units?: { codes: string[]; card?: LessonCard }[]; verbs?: VerbsDoc; glosses?: Map<string, string>; children: ReactNode }) {
  const rules = useMemo(() => new Map(capsules.map((c) => [c.target_error_codes[0], c.explanation.text_es])), [capsules]);
  const cards = useMemo(() => new Map((units ?? []).flatMap((u) => (u.card ? [[u.codes[0], u.card] as const] : []))), [units]);
  const diag = useMemo<DiagnoseCtx>(() => ({ verbs, gloss: (w) => glosses?.get(w) }), [verbs, glosses]);
  return <Ctx.Provider value={rules}><CardCtx.Provider value={cards}><DiagCtx.Provider value={diag}>{children}</DiagCtx.Provider></CardCtx.Provider></Ctx.Provider>;
}

/** Tablas de verbos y glosas para explicar el error concreto («Tu error»). */
export const useDiagnoseCtx = (): DiagnoseCtx => useContext(DiagCtx);

/** La regla del primer código que tenga lección; `undefined` si no hay proveedor o ninguno la tiene. */
export function useRuleFor(codes?: readonly string[]): string | undefined {
  const rules = useContext(Ctx);
  for (const c of codes ?? []) { const r = rules.get(c); if (r) return r; }
  return undefined;
}

/** La tarjeta (idea y tabla) del primer código que la tenga. */
export function useCardFor(codes?: readonly string[]): LessonCard | undefined {
  const cards = useContext(CardCtx);
  for (const c of codes ?? []) { const r = cards.get(c); if (r) return r; }
  return undefined;
}

const glossCache = new WeakMap<object, Map<string, string>>();
/** Palabra italiana → su significado, desde las unidades de vocabulario y los lexemas (una vez por paquete de contenido). */
export function glossesOf(pack: { course: { units: { words?: { form: string; gloss: string }[] }[] }; lexemes: { form: string; gloss_es: string }[] }): Map<string, string> {
  const hit = glossCache.get(pack);
  if (hit) return hit;
  const m = new Map<string, string>();
  for (const l of pack.lexemes) if (!m.has(l.form.toLowerCase())) m.set(l.form.toLowerCase(), l.gloss_es);
  for (const u of pack.course.units) for (const w of u.words ?? []) if (!m.has(w.form.toLowerCase())) m.set(w.form.toLowerCase(), w.gloss);
  glossCache.set(pack, m);
  return m;
}
