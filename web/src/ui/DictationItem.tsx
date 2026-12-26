import { byEar, joinSpelling } from "../state/equivalents";
import { Icon } from "./kit/Icon";
import { useState } from "react";
import { participleNote } from "../state/diagnose";
import { spellingSlip } from "../state/themeSlip";
import { useDiagnoseCtx } from "./kit/RulesContext";
import { useRun } from "./kit/RunContext";
import { useSay } from "../audio/AudioContext";
import { Feedback, Marked } from "./kit/Feedback";
import { diffWords } from "./kit/diff";
import type { PackSentence } from "../content/load";

const strip = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
const clean = (s: string) => joinSpelling(s.toLowerCase().replace(/[’`´]/g, "'").replace(/[.,;:!?¿¡"«»()\-–—]/g, " ").replace(/\s+/g, " ").trim());

function distance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

export type DictationVerdict = "exact" | "accent" | "near" | "wrong";
/** La palabra que no coincide, si es una sola. */
const oddWord = (a: string, b: string): [string, string] | undefined => {
  const x = a.split(" "), y = b.split(" ");
  const at = x.length === y.length ? x.flatMap((w, i) => (w !== y[i] ? [i] : [])) : [];
  return at.length === 1 ? [x[at[0]], y[at[0]]] : undefined;
};
/** Una letra que cambia la gramática no es una errata: la vocal final (scusa / scusi), el participio (dormido / dormito), una palabra corta (di / da) u otra palabra que existe. */
const changesMeaning = (w: string, r: string, exists?: (w: string) => boolean): boolean =>
  r.length <= 3 || w.at(-1) !== r.at(-1) || !!participleNote(w, r) || !!exists?.(w);
/** Compara lo escrito con la frase: ignora mayúsculas y puntuación; una tilde mal puesta o una errata de una letra cuentan como «casi». */
export function judgeDictation(typed: string, target: string, exists?: (w: string) => boolean): DictationVerdict {
  const a = byEar(clean(typed)), b = byEar(clean(target));
  if (a === b) return "exact";
  if (strip(a) === strip(b)) return "accent";
  const odd = oddWord(strip(a), strip(b));
  if (b.length >= 12 && odd && distance(odd[0], odd[1]) <= 1 && !changesMeaning(odd[0], odd[1], exists)) return "near";
  return "wrong";
}

/** Lo que la lección enseña y va en esta frase: ahí una letra mal no es un descuido. */
export type Taught = { codes: string[]; words: string[] };
/**
 * «Volliamo», «lecioni», «perche» en la lección que enseña justo eso: la app decía «¡Correcto!… casi», contaba acierto y no repetía la frase
 * (docs/loop/ronda-18-profesor.md, I1). Devuelve [escrita, buena]. En las demás palabras se sigue perdonando una letra.
 */
export function lessonSlip(typed: string, target: string, taught?: Taught): [string, string] | undefined {
  if (!taught) return undefined;
  const a = clean(typed).split(" "), b = clean(target).split(" "), words = taught.words.flatMap((w) => clean(w).split(" ")).filter((w) => w.length > 2);
  const at = a.length === b.length ? b.findIndex((w, i) => w !== a[i] && byEar(w) !== byEar(a[i]) && words.includes(w)) : -1;
  return at >= 0 ? [a[at], b[at]] : spellingSlip(clean(typed), clean(target), taught.codes);
}

const NOTE: Record<DictationVerdict, string> = {
  exact: "", accent: "Correcto, pero revisa las tildes.", near: "Casi: revisa una letra.", wrong: "No coincide con lo que se dijo.",
};

/** «Un insegnante» y «un'insegnante» suenan igual: vale, y se dice qué cambia. */
const earNote = (typed: string, target: string): string | undefined => {
  const at = (s: string) => clean(s).match(/(?<!\p{L})un['’]?\s?\p{L}+/gu) ?? [], mine = at(typed), k = mine.findIndex((x, i) => at(target)[i] !== undefined && x !== at(target)[i] && byEar(x) === byEar(at(target)[i]));
  const w = k < 0 ? "" : byEar(mine[k]).replace(/^un\s/, "");
  return w && `Suena igual: «un ${w}» es un hombre y «un'${w}», una mujer. La frase grabada se escribe «${at(target)[k]}».`;
};

/** Qué palabra lleva otra tilde: «revisa las tildes», sin decir cuál, no ayuda. */
const accentNote = (typed: string, target: string): string => {
  const a = clean(typed).split(" "), b = clean(target).split(" "), odd = a.length === b.length ? b.flatMap((w, i) => (w !== a[i] ? [`«${w}», no «${a[i]}»`] : [])) : [];
  return odd.length ? `Correcto, pero ojo con la tilde: ${odd.join("; ")}.` : NOTE.accent;
};

/** Palabras de la frase con su posición; una de cada tres (la 2.ª, 5.ª, 8.ª…) queda en blanco en el dictado parcial. */
export function partialBlanks(it: string): { parts: string[]; blanks: number[] } {
  const parts = it.split(/(\s+)/);
  const words = parts.map((p, i) => ({ p, i })).filter(({ p }) => /\p{L}/u.test(p));
  const blanks = words.filter((_, k) => k % 3 === 1).map(({ i }) => i);
  return { parts, blanks };
}
const bare = (w: string) => w.replace(/^[^\p{L}']+|[^\p{L}']+$/gu, "");

/** Dictado parcial: la frase escrita con una de cada tres palabras en blanco (diagnóstico 2026-12-17, tarea 3.8). Puente hacia el completo. */
function PartialDictation({ sentence, taught, onAnswer }: { sentence: PackSentence; taught?: Taught; onAnswer: (correct: boolean) => void }) {
  const { play } = useSay(sentence.it);
  const { parts, blanks } = partialBlanks(sentence.it);
  const [vals, setVals] = useState<string[]>(blanks.map(() => ""));
  const [verdict, setVerdict] = useState<DictationVerdict | null>(null);
  // La consigna es la de los huecos de escucha, que en la práctica dan un segundo intento: aquí también (docs/loop/ronda-17-principiante.md, menor 3).
  const [missed, setMissed] = useState<string[] | null>(null);
  const run = useRun();
  const check = () => {
    const each = blanks.map((i, k): DictationVerdict => (lessonSlip(vals[k], bare(parts[i]), taught) ? "wrong" : judgeDictation(vals[k], bare(parts[i]))));
    if (run.retry && !missed && each.includes("wrong")) { run.onCheck?.(false); setMissed(vals.filter((_, k) => each[k] === "wrong").map((v) => v.trim())); return; }
    setVerdict(each.every((v) => v === "exact") ? "exact" : each.every((v) => v === "exact" || v === "accent") ? "accent" : "wrong");
  };
  // Lo que escribiste, como frase entera: tus palabras puestas en sus huecos (para mostrar «Dijiste / Se dice»).
  const written = parts.map((p, i) => { const k = blanks.indexOf(i); return k < 0 ? p : p.replace(bare(p), vals[k].trim()); }).join("");
  return (
    <section className="item">
      <div className="ask">
        <p className="eyebrow">Escucha la frase y escribe {blanks.length === 1 ? "la palabra que falta" : "las palabras que faltan"}.</p>
        <p className="speak">
          <button type="button" onClick={() => void play(1)}><Icon name="voz" /> Escuchar</button>
          <button type="button" aria-label="Escuchar más lento" onClick={() => void play(0.7)}>Lento</button>
        </p>
      </div>
      <p className="big" lang="it">
        {parts.map((p, i) => {
          const k = blanks.indexOf(i);
          if (k < 0) return <span key={i}>{p}</span>;
          const tail = p.slice(bare(p).length + p.indexOf(bare(p)));
          return <span key={i}>{p.slice(0, p.indexOf(bare(p)))}<input type="text" lang="it" aria-label={`Palabra ${k + 1}`} size={Math.max(3, bare(p).length, (vals[k] ?? "").length + 1)} value={vals[k]} disabled={verdict !== null} autoCapitalize="off" autoCorrect="off" spellCheck={false}
            onChange={(e) => setVals((v) => v.map((x, j) => (j === k ? e.target.value : x)))} />{tail}</span>;
        })}
      </p>
      {missed && verdict === null && <p className="note retry" role="status"><strong>Todavía no.</strong> {blanks.length === 1 ? "No es esa palabra" : `Revisa ${missed.map((w) => `«${w}»`).join(" y ")}`}. Escucha otra vez, más lento si quieres.</p>}
      {verdict === null ? (
        <div className="actions-bottom">
          <button type="button" className="primary block" disabled={vals.some((v) => !v.trim())} onClick={check}>Comprobar</button>
        </div>
      ) : (
        <Feedback ok={verdict !== "wrong"} noAi noRule exact heard answer={verdict === "wrong" ? <Marked segs={diffWords(sentence.it, written)} /> : sentence.it} said={verdict === "wrong" ? written : undefined} speak={sentence.it} es={sentence.es} extra={<p><small>{missed && verdict !== "wrong" ? "Al segundo intento salió. La nota cuenta el primero." : NOTE[verdict]}</small></p>} onContinue={() => onAnswer(!missed && verdict !== "wrong")} />
      )}
    </section>
  );
}

export function DictationItem({ sentence, onAnswer, partial = false, taught }: { sentence: PackSentence; onAnswer: (correct: boolean) => void; partial?: boolean; taught?: Taught }) {
  if (partial && partialBlanks(sentence.it).blanks.length > 0) return <PartialDictation sentence={sentence} taught={taught} onAnswer={onAnswer} />;
  return <FullDictation sentence={sentence} taught={taught} onAnswer={onAnswer} />;
}

function FullDictation({ sentence, taught, onAnswer }: { sentence: PackSentence; taught?: Taught; onAnswer: (correct: boolean) => void }) {
  const { play } = useSay(sentence.it);
  const [value, setValue] = useState("");
  const [verdict, setVerdict] = useState<DictationVerdict | null>(null);
  const { gloss } = useDiagnoseCtx();
  const slip = verdict === "wrong" && judgeDictation(value, sentence.it, (w) => !!gloss?.(w)) !== "wrong" ? lessonSlip(value, sentence.it, taught) : undefined;
  // La palabra se cita como está en la frase: sin tildes enseñaba «cos'e» (docs/loop/ronda-19-principiante.md, I1).
  const bare = verdict === "near" ? oddWord(strip(clean(value)), strip(clean(sentence.it))) : undefined, whole = (text: string, w: string) => clean(text).split(" ").find((x) => strip(x) === w) ?? w;
  const odd = bare && [whole(value, bare[0]), whole(sentence.it, bare[1])];
  const note = verdict === null ? "" : [slip ? `«${slip[1][0].toUpperCase() + slip[1].slice(1)}» es justo lo que enseña esta lección: por eso no cuenta como acierto.` : odd ? `Casi: escribiste «${odd[0]}» y es «${odd[1]}».` : verdict === "accent" ? accentNote(value, sentence.it) : NOTE[verdict], verdict !== "wrong" ? earNote(value, sentence.it) : ""].filter(Boolean).join(" ");
  return (
    <section className="item">
      <div className="ask">
        <p className="eyebrow">Escucha la frase y escríbela en italiano.</p>
        <p className="speak">
          <button type="button" onClick={() => void play(1)}><Icon name="voz" /> Escuchar</button>
          <button type="button" aria-label="Escuchar más lento" onClick={() => void play(0.7)}>Lento</button>
        </p>
      </div>
      <textarea lang="it" rows={2} aria-label="Lo que escuchaste" value={value} disabled={verdict !== null} autoCapitalize="off" autoCorrect="off" spellCheck={false}
        onChange={(e) => setValue(e.target.value)} />
      {verdict === null ? (
        <div className="actions-bottom">
          <button type="button" className="primary block" disabled={!value.trim()} onClick={() => { const v = judgeDictation(value, sentence.it, (w) => !!gloss?.(w)); setVerdict(v !== "exact" && lessonSlip(value, sentence.it, taught) ? "wrong" : v); }}>Comprobar</button>
        </div>
      ) : (
        <Feedback ok={verdict !== "wrong"} noAi noRule exact heard answer={verdict === "wrong" ? <Marked segs={diffWords(sentence.it, value.trim())} /> : sentence.it} said={verdict === "wrong" ? value.trim() : undefined} speak={sentence.it} es={sentence.es} extra={note ? <p><small>{note}</small></p> : undefined} onContinue={() => onAnswer(verdict !== "wrong")} />
      )}
    </section>
  );
}
