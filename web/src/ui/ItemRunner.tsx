import { useTopOn } from "./kit/useScrollTop";
import { useEffect, useRef, useState } from "react";
import type { PackSentence } from "../content/load";
import { MatchItem } from "./MatchItem";
import type { MatchSet } from "../state/match";
import type { Item } from "../generated/item";
import { clearRun, loadRun, loadRunFrozen, saveRun, signature, type RunSnapshot } from "../state/runState";
import { kindOf } from "../state/steps";
import { type Kind, recordSample } from "../state/timing";
import { DictationItem, type Taught } from "./DictationItem";
import { ItemView } from "./items/ItemView";
import { asListenCloze } from "../state/listenCloze";
import { SpeakItem } from "./SpeakItem";
import { FocusHead } from "./kit/FocusHead";
import { useSentenceOf } from "../audio/AudioContext";
import { Feedback } from "./kit/Feedback";
import { useTrackAttempt } from "./kit/AttemptsContext";
import { RunProvider } from "./kit/RunContext";

export type RunItem = { id: string; kind: Kind; item?: Item; dictation?: PackSentence; /** Dictado de una lección: lo que enseña y va en la frase. */ taught?: Taught; shadow?: PackSentence; match?: MatchSet };
export const fromItems = (items: Item[]): RunItem[] => items.map((item) => ({ id: item.id, kind: kindOf(item), item }));
export const fromVoice = (v: { kind: "dictation" | "shadow"; sentence: PackSentence }[], taught?: (s: PackSentence) => Taught): RunItem[] =>
  v.map((x) => (x.kind === "dictation" ? { id: `dict_${x.sentence.id}`, kind: "dictation" as const, dictation: x.sentence, ...(taught ? { taught: taught(x.sentence) } : {}) } : { id: `shadow_${x.sentence.id}`, kind: "shadow" as const, shadow: x.sentence }));
export const fromDictations = (s: PackSentence[], taught?: (s: PackSentence) => Taught): RunItem[] => s.map((dictation) => ({ id: `dict_${dictation.id}`, kind: "dictation", dictation, ...(taught ? { taught: taught(dictation) } : {}) }));

export type RunResult = { correct: number; total: number; answers: boolean[]; /** El error reconocido en cada fallo (código de su lección), si la app lo sabe. */ codes?: (string | null)[]; /** Respuestas que la app no supo juzgar («Tu versión es distinta»): en las pruebas no cuentan. */ unsure?: boolean[] };

/**
 * Recorre una lista de ejercicios en modo concentrado: salir (×), barra que avanza con cada ejercicio (lo fallado vuelve aparte, como «Repaso»),
 * y tiempo restante. Mide cuánto tarda cada ejercicio. Con `requeueWrong`, lo fallado vuelve una vez al final; la nota
 * cuenta solo el primer intento. Con `persistKey` se puede retomar a la mitad.
 */
export function ItemRunner({ items, requeueWrong = false, onFinish, exitHref = "#/", why, fichaHref, persistKey, overrideBudget, theme, track = true }: {
  items: RunItem[]; requeueWrong?: boolean; onFinish: (r: RunResult) => void; exitHref?: string; why?: string; fichaHref?: string; persistKey?: string; overrideBudget?: number; /** Prueba de una lección (ver Run.theme). */ theme?: boolean;
  /** Anotar el primer intento de cada ejercicio en su tema (para «lo que más te cuesta»); la ubicación no lo hace. */ track?: boolean;
}) {
  const trackAttempt = useTrackAttempt();
  const [overridesLeft, setOverridesLeft] = useState(overrideBudget ?? 0);
  // Un bloque a medias se retoma con sus propios ejercicios (guardados con él); un guardado antiguo, sin ellos, solo vale si la lista coincide.
  const [resume] = useState<{ saved: RunSnapshot | null; list: RunItem[] }>(() => {
    if (!persistKey) return { saved: null, list: items };
    const frozen = loadRunFrozen(persistKey);
    if (frozen) return { saved: frozen, list: frozen.items as RunItem[] };
    return { saved: loadRun(persistKey, items.map((i) => i.id)), list: items };
  });
  const { saved } = resume;
  const list = persistKey ? resume.list : items;   // sin guardado, la lista es la que llega (como antes)
  const ids = list.map((i) => i.id);
  const [queue, setQueue] = useState<number[]>(() => saved?.queue ?? list.map((_, i) => i));
  const [pos, setPos] = useState(saved?.pos ?? 0);
  useTopOn(pos);
  const [done, setDone] = useState<number[]>(saved?.done ?? []);
  const [streak, setStreak] = useState(saved?.streak ?? 0);
  const first = useRef<(boolean | null)[]>(saved?.first ?? list.map(() => null));
  const codes = useRef<(string | null)[]>(saved?.codes ?? list.map(() => null));
  const unsure = useRef<boolean[]>(saved?.unsure ?? list.map(() => false));
  const requeued = useRef(new Set<number>(saved?.requeued ?? []));
  const started = useRef(Date.now());
  useEffect(() => { started.current = Date.now(); }, [pos]);

  const idx = queue[pos];
  const current = list[idx];
  // El primer intento de un ejercicio se anota al comprobarlo (al mostrar la corrección), no al pulsar «Continuar»: así salir con la ×
  // después de fallar no lo convierte en acierto al volver. Los ejercicios sin hoja de corrección lo anotan al responder.
  const [checkedAt, setCheckedAt] = useState(-1);   // posición ya corregida: ahí sobra «No lo sé»
  const register = (correct: boolean, code?: string, doubt?: boolean) => {
    setCheckedAt(pos);
    if (first.current[idx] !== null) return;
    first.current[idx] = correct;
    codes.current[idx] = (!correct && code) || null;
    unsure.current[idx] = !correct && !!doubt;
    const seconds = (Date.now() - started.current) / 1000;
    recordSample(current.kind, seconds);
    if (track && current.item) trackAttempt(current.item, correct, seconds);
    if (persistKey) saveRun(persistKey, { sig: signature(ids), queue, pos, first: first.current, codes: codes.current, unsure: unsure.current, requeued: [...requeued.current], done, streak, items: list, savedAt: Date.now() });
  };
  const [gaveUp, setGaveUp] = useState(-1);   // posición en la que se tocó «No lo sé»: se enseña la respuesta, como al fallar
  const answer = (correct: boolean) => {
    register(correct);
    let q = queue;
    const willRequeue = !correct && requeueWrong && !requeued.current.has(idx);
    if (willRequeue) {
      requeued.current.add(idx);
      q = [...queue, idx];
      setQueue(q);
    }
    const nextDone = correct || !willRequeue ? [...new Set([...done, idx])] : done;
    const nextStreak = correct ? streak + 1 : 0;
    setDone(nextDone);
    setStreak(nextStreak);
    if (pos + 1 >= q.length) {
      if (persistKey) clearRun(persistKey);
      const answers = first.current.map((a) => a === true);
      onFinish({ correct: answers.filter(Boolean).length, total: list.length, answers, ...(codes.current.some(Boolean) ? { codes: codes.current } : {}), ...(unsure.current.some(Boolean) ? { unsure: unsure.current } : {}) });
    } else {
      setPos(pos + 1);
      if (persistKey) saveRun(persistKey, { sig: signature(ids), queue: q, pos: pos + 1, first: first.current, codes: codes.current, unsure: unsure.current, requeued: [...requeued.current], done: nextDone, streak: nextStreak, items: list, savedAt: Date.now() });
    }
  };

  // El total no crece con los fallos: la primera vuelta cuenta sobre los ejercicios de la tanda y lo fallado vuelve aparte, como «Repaso».
  const again = pos >= list.length;
  const count = again ? `Repaso ${pos - list.length + 1} / ${queue.length - list.length}` : `${pos + 1} / ${list.length}`;

  return (
    <RunProvider value={{ why, fichaHref, theme, onCheck: register, onOverride: () => { first.current[idx] = true; unsure.current[idx] = false; }, requeue: requeueWrong && !requeued.current.has(idx), retry: requeueWrong && !requeued.current.has(idx), overrides: overrideBudget === undefined ? undefined : { left: overridesLeft, total: overrideBudget, use: () => setOverridesLeft((n) => Math.max(0, n - 1)) } }}>
      <FocusHead progress={list.length ? Math.min(pos, list.length) / list.length : 0} exitHref={exitHref} count={count} segments={{ total: list.length, done: Math.min(pos, list.length) }} />
      {saved && pos === saved.pos && pos > 0 && <p className="runner-meta">Retomado donde lo dejaste</p>}
      {streak > 0 && streak % 5 === 0 && checkedAt !== pos && <p className="cheer" role="note">¡{streak} aciertos seguidos!</p>}
      {current.match
        ? <MatchItem key={`${idx}-${pos}`} set={current.match} onAnswer={answer} />
        : current.dictation
        ? <DictationItem key={`${idx}-${pos}`} sentence={current.dictation} taught={current.taught} partial={!!requeueWrong && idx % 2 === 0 && current.dictation.it.split(/\s+/).length >= 4} onAnswer={answer} />   /* en la práctica, uno sí y uno no: parcial (3.8); en pruebas y exámenes, siempre completo */
        : current.shadow
          ? <SpeakItem key={`${idx}-${pos}`} sentence={current.shadow} onAnswer={answer} />
          : <div key={`${idx}-${pos}`} inert={gaveUp === pos}><ItemView item={asListenCloze(current.item!, idx, !!requeueWrong)} exam={overrideBudget === 0} onAnswer={answer} /></div>}
      {gaveUp === pos && current.item && <Unknown item={current.item} onContinue={() => answer(false)} />}
      {!track && checkedAt !== pos && <p className="center"><button type="button" className="tap" onClick={() => { register(false); setGaveUp(pos); }}>No lo sé</button></p>}   {/* ubicación: sin inventar una respuesta */}
    </RunProvider>
  );
}

/** Lo que se ve tras «No lo sé»: cómo se dice, qué significa y cómo suena. */
function Unknown({ item, onContinue }: { item: Item; onContinue: () => void }) {
  const s = useSentenceOf((item as Item & { sentence_id?: string }).sentence_id), w = item as { accepted_it?: string[]; source_es?: string };
  const it = s?.it ?? w.accepted_it?.[0];
  return <Feedback ok={false} title="Se dice así" answer={it} speak={it} es={s?.es ?? w.source_es} noAi noRule onContinue={onContinue} />;
}
