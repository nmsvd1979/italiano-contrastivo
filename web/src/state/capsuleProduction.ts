import type { Capsule } from "../generated/capsule";
import type { Item } from "../generated/item";
import type { PackSentence } from "../content/load";
import { changedIn, fixableWrong, fixItemOf, writeItemOf } from "./write";

/** La forma que evalúa un ejercicio de elegir o completar: en ella una letra mal no es un descuido. */
function formOf(it: Item): string | undefined {
  if (it.type === "cloze") return (it as { answers?: string[] }).answers?.[0];
  const right = it.type === "choice_l1_distractor" ? it.options.find((o) => o.correct)?.text : undefined, wrong = it.type === "choice_l1_distractor" ? it.options.find((o) => !o.correct && o.distractor_kind === "l1_calque")?.text : undefined;
  return right && wrong ? changedIn(wrong, right) : undefined;
}

/**
 * Producir fija más que reconocer. Las lecciones traen 6 ejercicios de reconocimiento (elegir, completar, ordenar): al abrirlas, la 2.ª, 4.ª y 6.ª
 * práctica se piden escribiendo la misma frase desde el español (o, si tocaba elegir, corrigiendo la frase con el error típico). Se arma al vuelo, sin tocar el contenido publicado: es una función de la lección
 * y de las oraciones, así que siempre sale igual y un avance a medias se puede retomar. Una frase sin traducción se deja como estaba.
 */
export function withProduction(c: Capsule, sentences: Map<string, PackSentence>, /** Palabras de la regla (vocabulario): ocupan tres de los seis lugares. */ words: Item[] = []): Capsule {
  const code = c.target_error_codes[0];
  const retrieval = c.retrieval.map((it, i) => {
    if (i % 2 === 0) return it;
    const s = sentences.get((it as { sentence_id?: string }).sentence_id ?? "");
    if (!s?.es) return it;
    // Si lo que tocaba era elegir entre la frase buena y la del error típico, se muestra la del error y se pide escribirla bien.
    const wrong = fixableWrong(it as Item);
    return wrong ? fixItemOf(s, code, wrong) : writeItemOf(s, code, formOf(it as Item));
  });
  const at = [1, 2, 4].filter((i) => i < retrieval.length), kept = JSON.stringify(retrieval.filter((_, i) => !at.includes(i))).toLowerCase();
  const fresh = words.filter((w) => !(w as { accepted_it?: string[] }).accepted_it?.some((a) => new RegExp(`(?<!\\p{L})${a.toLowerCase()}(?!\\p{L})`, "u").test(kept)));
  at.forEach((i, k) => { if (fresh[k]) retrieval[i] = fresh[k] as (typeof retrieval)[number]; });
  return { ...c, retrieval } as Capsule;
}

/** Una de cada dos repeticiones de una tarjeta de tema se pide escribiendo (a partir de la frase del ejercicio que tocaba). Antes era una de
 * cada tres: con tan poca producción el repaso medía sobre todo reconocer (diagnóstico 2026-12-17, J-5). */
export function asProduction<T extends { sentence_id?: string; target_error_codes?: string[] }>(item: T, reps: number, sentences: Map<string, PackSentence>): T | ReturnType<typeof writeItemOf> {
  const s = reps % 2 === 1 && item.sentence_id ? sentences.get(item.sentence_id) : undefined;
  return s?.es ? writeItemOf(s, item.target_error_codes?.[0], formOf(item as unknown as Item)) : item;
}

/**
 * En la práctica de relleno, uno de cada dos ejercicios de elegir se convierte en «Escribe en italiano» con la misma frase: producir
 * fija más que reconocer (la recuperación productiva rinde más que la de reconocimiento). La respuesta cuenta igual para el tema.
 */
export function fillerShown(item: Item, i: number, sentences: Map<string, PackSentence>): Item {
  const s = item.type === "choice_l1_distractor" && i % 2 === 1 ? sentences.get((item as Item & { sentence_id?: string }).sentence_id ?? "") : undefined;
  return s?.es ? (writeItemOf(s, (item as { target_error_codes?: string[] }).target_error_codes?.[0], formOf(item)) as Item) : item;
}
