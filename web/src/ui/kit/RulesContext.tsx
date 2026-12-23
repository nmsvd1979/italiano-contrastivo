import { ALSO_ITALIAN } from "../../state/alsoItalian";
import { createContext, type ReactNode, useContext, useMemo } from "react";
import type { Capsule } from "../../generated/capsule";
import type { DiagnoseCtx } from "../../state/diagnose";
import type { ContentPack, LessonCard } from "../../content/load";
import { formsOf, type VerbsDoc } from "../../state/verbs";

const Ctx = createContext<Map<string, string>>(new Map());
const CardCtx = createContext<Map<string, LessonCard>>(new Map());
const DiagCtx = createContext<DiagnoseCtx>({});

/** Da a la hoja de corrección la regla de cada código de error (el texto de su lección), para mostrarla donde el ejercicio no la trae. */
export function RulesProvider({ capsules, units, verbs, glosses, tongue, children }: { capsules: Capsule[]; units?: { codes: string[]; card?: LessonCard }[]; verbs?: VerbsDoc; glosses?: Map<string, string>; tongue?: DiagnoseCtx["tongue"]; children: ReactNode }) {
  const rules = useMemo(() => new Map(capsules.map((c) => [c.target_error_codes[0], c.explanation.text_es])), [capsules]);
  const cards = useMemo(() => new Map((units ?? []).flatMap((u) => (u.card ? [[u.codes[0], u.card] as const] : []))), [units]);
  const diag = useMemo<DiagnoseCtx>(() => ({ verbs, gloss: (w) => glosses?.get(w), tongue }), [verbs, glosses, tongue]);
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

const tongueCache = new WeakMap<object, NonNullable<DiagnoseCtx["tongue"]>>();
/** En qué lengua conoce la app una palabra, según sus propios textos. Se prepara la primera vez que hace falta (al corregir un error). */
export function tongueOf(pack: ContentPack): NonNullable<DiagnoseCtx["tongue"]> {
  const hit = tongueCache.get(pack);
  if (hit) return hit;
  let sets: { it: Set<string>; es: Set<string> } | undefined;
  const tokens = (t: string) => t.toLowerCase().normalize("NFC").match(/\p{L}+/gu) ?? [];
  const build = () => {
    const it = new Set<string>([...glossesOf(pack).keys(), ...Object.keys(pack.readingWords ?? {})]), es = new Set<string>();
    for (const s of pack.sentences) { for (const t of [s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])]) for (const w of tokens(t)) it.add(w); for (const w of s.es.normalize("NFC").match(/(?<!\p{L})\p{Ll}+/gu) ?? []) es.add(w); }   // los nombres propios no son «español»
    for (const v of pack.verbs?.verbs ?? []) for (const f of [v.inf, v.participio ?? "", ...(["presente", "imperfetto", "futuro", "condizionale"] as const).flatMap((t) => formsOf(v, t, pack.verbs!.verbs))]) for (const w of tokens(f)) it.add(w);
    for (const g of glossesOf(pack).values()) for (const w of tokens(g)) es.add(w);
    return { it, es };
  };
  const tongue = (w: string) => { sets ??= build(); const k = w.toLowerCase().normalize("NFC"); return sets.it.has(k) ? "it" as const : k.length > 2 && sets.es.has(k) && !ALSO_ITALIAN.has(k) ? "es" as const : undefined; };
  tongueCache.set(pack, tongue);
  return tongue;
}
