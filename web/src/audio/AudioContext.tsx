import { createContext, type ReactNode, useContext, useMemo } from "react";
import type { ContentPack } from "../content/load";
import { comunitariaFile, forVoice, say, type SpeakResult } from "../ui/speech";
import { type AudioIndex, audioIdFor } from "./clips";

type Pack = Pick<ContentPack, "sentences" | "lexemes" | "readings"> & Partial<Pick<ContentPack, "course" | "speaking" | "firstSteps" | "links">>;
type Value = { pack: Pack; index: AudioIndex; words: Map<string, string> } | null;
const Ctx = createContext<Value>(null);

export function AudioProvider({ pack, index, words = new Map(), children }: { pack: Pack; index: AudioIndex; words?: Map<string, string>; children: ReactNode }) {
  return <Ctx.Provider value={{ pack, index, words }}>{children}</Ctx.Provider>;
}

/** Reproduce cualquier texto (los de una lectura, por ejemplo) con el mismo criterio que `useSay`: nativo → clip → voz del sistema. */
export function usePlayer(): (text: string, rate?: number) => Promise<SpeakResult> {
  const ctx = useContext(Ctx);
  return (text, rate = 1) => {
    const spoken = forVoice(text), clipId = ctx ? audioIdFor(spoken, ctx.pack) : undefined;
    return say(text, { nativeFile: ctx?.words.get(spoken), clipId, index: ctx?.index, rate });
  };
}

/** Reproduce un clip concreto (p. ej. la misma palabra con otra voz); si no está, la voz del sistema. */
export function useClipPlayer(): (text: string, clipId: string) => Promise<SpeakResult> {
  const ctx = useContext(Ctx);
  return (text, clipId) => say(text, { clipId, index: ctx?.index });
}

/** ¿Este texto tiene grabación de una persona? (Para ejercicios en que la voz sintética no sirve, como el de entonación.) */
export function useHasHuman(): (text: string) => boolean {
  const ctx = useContext(Ctx);
  return (text) => !!ctx?.words.get(text);
}

/** Cómo sonará un texto: con clip (voz sintética) o con la voz del sistema, y la función que lo reproduce. */
export function useSay(text: string): { source: "native" | "comunitaria" | "clip" | "system"; play: (rate?: number) => Promise<SpeakResult> } {
  const ctx = useContext(Ctx);
  const spoken = forVoice(text);   // «timido/a» suena con el clip de «timido», no con la voz del sistema
  const clipId = ctx ? audioIdFor(spoken, ctx.pack) : undefined;
  const hasClip = !!clipId && !!ctx?.index.has(clipId);
  const nativeFile = ctx?.words.get(spoken);
  const source = nativeFile ? (comunitariaFile(nativeFile) ? "comunitaria" : "native") : hasClip ? "clip" : "system";
  return { source, play: (rate = 1) => say(text, { nativeFile, clipId, index: ctx?.index, rate }) };
}

/** La frase (italiano y español) de una oración por su id, si el paquete la tiene; `undefined` sin id, sin proveedor o sin esa oración. */
export function useSentenceOf(sentenceId?: string): { it: string; es: string; new_words?: [string, string | null][] } | undefined {
  const ctx = useContext(Ctx);
  const byId = useMemo(() => new Map((ctx?.pack.sentences ?? []).map((x) => [x.id, { it: x.it, es: x.es, new_words: x.new_words }])), [ctx?.pack.sentences]);
  return sentenceId ? byId.get(sentenceId) : undefined;
}
