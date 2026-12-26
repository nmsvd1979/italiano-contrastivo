import { useState } from "react";
import type { Item } from "../../generated/item";
import { fillSegments } from "../kit/diff";
import { SpeakButton } from "../SpeakButton";
import { useSentenceOf } from "../../audio/AudioContext";
import { Feedback, Marked } from "../kit/Feedback";
import { NewWords } from "../kit/NewWords";
import { keepEndings } from "../kit/ending";
import { reveal } from "../kit/reveal";
import { gapNote } from "../../state/gapNotes";
import { useRun } from "../kit/RunContext";
import { personHint } from "../../state/write";
import { equivalents, gapAccepts, likeness } from "../../state/equivalents";
import { useCardFor, useDiagnoseCtx } from "../kit/RulesContext";
import { lessonError, registerNote } from "../../state/diagnose";
import { gapMisfit } from "../../state/gapFit";

export type ClozeItem = Extract<Item, { type?: "cloze" }>;

const plain = (w: string) => w.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
const undouble = (w: string) => w.replace(/([b-df-hj-np-tv-z])\1/g, "$1");
/** Pista para el segundo intento: no dice la palabra, solo cómo empieza y cuánto mide (si es muy corta, ni eso: sería regalarla). */
export function clozeHint(answer: string, said = ""): string {
  const a = answer.trim(), words = a.split(/\s+/), s = said.trim();
  // Si lo escrito ya cumple la pista («ricevito» por «ricevuto»), se dice dónde está la diferencia.
  if (words.length === 1 && a.length === 3 && s.length === 3 && s.toLowerCase() !== a.toLowerCase() && s[0].toLowerCase() === a[0].toLowerCase() && plain(s) !== plain(a)) return s[2].toLowerCase() === a[2].toLowerCase() ? "Empieza y termina bien: revisa la letra del medio." : "Empieza bien y tiene las letras justas: revisa el final.";   // «vas» por «vai»
  if (words.length === 1 && a.length > 3 && s.length === a.length && s[0]?.toLowerCase() === a[0].toLowerCase()) return s.slice(-2).toLowerCase() === a.slice(-2).toLowerCase() ? "Empieza y termina bien: revisa las letras del medio." : "Empieza bien y tiene las letras justas: revisa el final.";
  if (words.length > 1) {
    const mine = s.toLowerCase().split(/\s+/), good = a.toLowerCase().split(/\s+/);
    if ([...mine].sort().join(" ") === [...good].sort().join(" ")) return "Están todas las palabras: revisa el orden.";
    if (mine.length === good.length && mine[0] === good[0]) return "La primera palabra y el número de palabras están bien: revisa las demás.";
  }
  if (words.length > 1) return `Son ${words.length} palabras y la primera empieza con «${a[0]}».`;
  // «Filia» por «figlia»: la tarjeta ya enseñó «gli»; contar letras no lo recuerda (docs/loop/ronda-17-principiante.md, menor 4).
  if (words.length === 1 && /gli/i.test(a) && !/gli/i.test(s) && /l[il]|ll|j|y/i.test(s) && plain(s)[0] === plain(a)[0]) return "Ese sonido, parecido a «li», en italiano se escribe con tres letras.";
  // «Messagio» por «messaggio»: contar letras no dice qué falta (docs/loop/ronda-15-principiante.md, menor 10).
  if (plain(s) !== plain(a) && undouble(plain(a)) === undouble(plain(s))) return plain(s).length < plain(a).length ? "Falta una letra: alguna consonante es doble y se oye más larga." : plain(s).length > plain(a).length ? "Sobra una letra: alguna consonante es simple." : "Revisa qué consonante es doble y cuál es simple.";
  // «D'accordo» tiene 8 letras y un apóstrofo: decir «9» daba la razón a «di accordo» (docs/loop/ronda-14-principiante.md, I1).
  const letters = a.replace(/[^\p{L}]/gu, "").length, mark = /['’]/.test(a) ? " y lleva apóstrofo" : "";
  if (plain(a) === plain(s) && a.toLowerCase() !== s.toLowerCase()) return "Las letras son esas: revisa el acento.";   // «te» por «tè»
  return a.length <= 2 ? "Es una palabra muy corta, de una o dos letras." : `Empieza con «${a[0]}»${mark ? "," : " y"} tiene ${letters} letras${mark}.`;
}

/** De varias respuestas que valen, la que más se parece a lo escrito («chiamado» → «chiamato», no «telefonato»); si ninguna se parece, la primera. */
const nearest = (said: string, answers: readonly string[]): string => {
  const by = (a: string) => likeness(said.trim().toLowerCase(), a.trim().toLowerCase());
  return answers.reduce((x, a) => (by(a) >= 0.7 && by(a) > by(x) ? a : x), answers[0]);
};
/** El hueco va pegado a lo que sigue («___atmosfera»): si con la respuesta no forma una palabra («un'atmosfera», «di utile»), lo escrito va separado. */
const spaced = (said: string, before: string, after: string, isWord: (w: string) => boolean, answer: string): string => {
  const rest = /^\p{L}+/u.exec(after)?.[0];
  return said.trim() + (rest && !/\p{L}$/u.test(before) && !/['’]$/.test(said.trim()) && !isWord(answer + rest) ? " " : "");
};

/** «Buonasera a tutti» en el hueco de «___ a tutti»: escribió la frase entera; cuenta solo lo que va en el hueco (docs/loop/ronda-19-disenador.md, M2). */
const gapOnly = (said: string, before: string, after: string): string => {
  const s = said.trim(), b = before.trim(), end = after.trim().replace(/[.!?…]+$/u, "").trim(), low = s.toLowerCase().replace(/[.!?…]+$/u, "").trim();
  if ((!b && !end) || !low.startsWith(b.toLowerCase()) || !low.endsWith(end.toLowerCase()) || low.length <= b.length + end.length) return said;
  return s.slice(b.length, low.length - end.length).trim() || said;
};
/** «me», «te», «se» por «mi», «ti», «si»: el calco se nombra, en vez de contar letras. */
const PRONOUN: Record<string, string> = { mi: "me", ti: "te", si: "se" };
const pronounHint = (said: string, answer: string): string | undefined => {
  const es = PRONOUN[answer.trim().toLowerCase()];
  return es && said.trim().toLowerCase() === es ? `«${es}» sale del español; en italiano esta palabra termina en «-i».` : undefined;
};

/** Saludos que caben en el mismo hueco: de oído solo vale el que suena. */
const SALUTI = /^(?:ciao|salve|buon\s?giorno|buona\s?sera)$/i;

export function Cloze({ item, onAnswer }: { item: ClozeItem; onAnswer: (correct: boolean) => void }) {
  const [typed, setValue] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  const [retried, setRetried] = useState(false);
  // La pista es del primer intento y no cambia al escribir: recalculada con cada letra decía «Todavía no» de una respuesta ya corregida
  // (docs/loop/ronda-20-disenador.md, I1).
  const [first, setFirst] = useState<{ said: string; hint: string }>();
  const run = useRun();
  const card = useCardFor(item.target_error_codes);
  const { verbs, tongue, gloss } = useDiagnoseCtx();
  const listen = (item as ClozeItem & { listen_text?: string }).listen_text;   // «escucha y escribe»: viene de un ejercicio de escucha
  const before_said = (item as ClozeItem & { said_before?: string }).said_before;   // repaso de una corrección: tu frase, tal como la dijiste
  const sentence = useSentenceOf((item as ClozeItem & { sentence_id?: string }).sentence_id);
  const [before, after] = item.text.split("___"), value = gapAccepts(item.text, item.answers, typed, item.hint_es) ? typed : gapOnly(typed, before, after);
  /** «____ così» parecía de una sola palabra y pedía tres: se dice desde el principio. */
  const sizes = new Set(item.answers.map((a) => a.trim().split(/\s+/).length)), gap = Math.max(...sizes) < 2 ? undefined : sizes.size === 1 ? `En el hueco van ${[...sizes][0]} palabras.` : "En el hueco pueden ir varias palabras.";
  const best = nearest(value, item.answers), full = (a: string) => fillSegments(item.text, a).map((x) => x.text).join("");
  // En la práctica, el primer fallo no muestra la respuesta: da una pista y un segundo intento en el momento (recordar con ayuda enseña más
  // que leer la solución). El primer intento ya queda anotado como fallo, y el ejercicio vuelve al final igual.
  const right = () => gapAccepts(item.text, item.answers, value, listen ? undefined : item.hint_es);   // de oído vale solo lo que se oyó
  const same = retried && value === first?.said;   // un doble toque no gasta el segundo intento
  const misfit = () => (listen ? undefined : gapMisfit(item.answers, value, item.hint_es ?? sentence?.es, { gloss, verbs, tongue }));
  const check = () => {
    const ok = right();
    if (!ok && run.retry && !retried) { run.onCheck?.(false); setRetried(true); setFirst({ said: value, hint: keepEndings(registerNote(value, best, item.text.replace("___", best), item.hint_es) ?? (listen && SALUTI.test(value.trim()) ? `Aquí también se podría decir «${value.trim()}», pero en el audio suena otra palabra. Escúchalo de nuevo.` : undefined) ?? (listen ? undefined : lessonError(value, { target: best, codes: item.target_error_codes, trap: card?.trap, verbs })) ?? pronounHint(value, best) ?? misfit()?.hint ?? clozeHint(best, value)) }); return; }
    setResult(ok);
  };
  return (
    <div className="item">
      <div className="ask">
        {listen && <><p className="eyebrow">{gap ? "Escucha la frase y escribe lo que falta" : "Escucha la frase y escribe la palabra que falta"}</p><p><SpeakButton text={listen} autoPlayAlways /></p></>}
        {before_said && <><p className="eyebrow">Corrige lo que dijiste</p><p className="tofix" lang="it"><del>{before_said}</del></p></>}
        {item.hint_es && <><p className="eyebrow">Quieres decir</p><p className="es">{item.hint_es}</p>{personHint(item.hint_es, item.answers.map((a) => item.text.replace("___", a))) && <p className="es-line">{personHint(item.hint_es, item.answers.map((a) => item.text.replace("___", a)))}</p>}</>}
        <p className="big" lang="it">
          {before}
          <input lang="it" aria-label="Respuesta" value={result === null ? typed : value} disabled={result !== null} autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" size={Math.max(5, typed.length + 1)}
            onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && value.trim() && !same && result === null) check(); }} />
          {after}
        </p>
        {gap && result === null && <p className="es-line"><small>{gap}</small></p>}
      </div>
      {result === null && !listen && <NewWords words={sentence?.new_words} hide={item.answers} code={item.target_error_codes?.[0]} />}
      {retried && result === null && (
        <p ref={reveal} className="note retry" role="status"><strong>Todavía no.</strong> {first?.hint} Prueba otra vez.</p>
      )}
      {result === null ? (
        <div className="actions-bottom">
          {/* Encima, para que «Comprobar» no se mueva de su sitio. Con la respuesta ya corregida cuenta como comprobarla (ronda 20, diseñador, I2). */}
          {retried && <button type="button" className="block" onClick={() => setResult(right())}>Ver la respuesta</button>}
          <button type="button" className="primary block" disabled={!value.trim() || same} onClick={check}>Comprobar</button>
        </div>
      ) : (
        <Feedback ok={result} heard={!!listen} exact={!!listen} gap cause={result || listen ? undefined : gapNote(item.text, item.answers, value, item.hint_es, gloss)} misfit={result ? undefined : misfit()?.why} answer={result ? undefined : <Marked segs={fillSegments(item.text, best)} glue="" />}
          said={result ? undefined : `${before}${spaced(value, before, after, (w) => tongue?.(w.toLowerCase()) === "it", best)}${after}`} right={listen ? undefined : full(best)} accepted={listen ? undefined : item.answers.flatMap((a) => equivalents(full(a), item.hint_es))}
          speak={listen ?? full(best)} es={item.hint_es ?? sentence?.es} codes={item.target_error_codes}
          extra={retried && result ? <p><small>Con la pista salió. La nota cuenta tu primer intento.</small></p> : undefined}
          onContinue={() => onAnswer(retried ? false : result)} />
      )}
    </div>
  );
}
