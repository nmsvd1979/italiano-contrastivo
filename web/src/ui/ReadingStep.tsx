import { type House, StreetScene } from "./kit/Street";
import { useTopOn } from "./kit/useScrollTop";
import { Icon } from "./kit/Icon";
import { useRef, useState } from "react";
import { usePlayer } from "../audio/AudioContext";
import type { Reading, ReadingWord } from "../content/load";
import { RULE_TEXT } from "../state/words";
import { Feedback } from "./kit/Feedback";
import { FocusHead } from "./kit/FocusHead";
import { SpeakButton } from "./SpeakButton";
import { NoVoiceNote } from "./kit/NoVoiceNote";
import { stopSay, waitCurrentEnd } from "./speech";
import { ownNotes } from "../state/ownNotes";
import { useDiagnoseCtx } from "./kit/RulesContext";
import { AiCorrection } from "./CorrectionPanel";
import { loadAi } from "../state/ai";

/**
 * «Lectura»: un texto real de un libro abierto, con audio y traducción de cada oración (marcada como traducción de IA),
 * seguido de preguntas de comprensión escritas en español. No se inventa italiano: el texto es el del libro.
 */
const RANK: Record<string, number> = { A1: 0, "A1+": 0, A2: 1, B1: 2, B2: 3 };
/** El texto es de un nivel más alto que el de la unidad o módulo donde aparece (auditoría 2026-11-25: se decidió dejarlo y avisar). */
export const aboveLevel = (reading: Reading, learnerLevel?: string): boolean =>
  learnerLevel !== undefined && learnerLevel in RANK && reading.level in RANK && RANK[reading.level] > RANK[learnerLevel];

/** Un documento (cartel, horario, formulario). Con muchas columnas no cabe en el teléfono y lo que quedaba fuera no se veía: va por bloques, uno por día (docs/loop/ronda-12-disenador.md, I3). */
function DocTable({ table }: { table: NonNullable<Reading["table"]> }) {
  if (table.head.length > 4) {
    return (
      <table className="doc by-col" lang="it">
        {table.head.slice(1).map((h, c) => (
          <tbody key={h}>
            <tr><th scope="rowgroup" colSpan={2} className="group">{h}</th></tr>
            {table.rows.filter((row) => row[c + 1]).map((row) => <tr key={row[0]}><th scope="row">{row[0]}</th><td>{row[c + 1]}</td></tr>)}
          </tbody>
        ))}
      </table>
    );
  }
  return (
    <table className="doc" lang="it">
      <thead><tr>{table.head.map((h, k) => <th key={k} scope="col">{h}</th>)}</tr></thead>
      <tbody>{table.rows.map((row, r) => <tr key={r}>{row.map((c, k) => (k === 0 ? <th key={k} scope="row">{c}</th> : <td key={k}>{c}</td>))}</tr>)}</tbody>
    </table>
  );
}

/** El texto a mano mientras respondes: leer mide si entiendes, no si te lo sabes de memoria (docs/loop/ronda-12-disenador.md, I4). */
function TextAgain({ reading }: { reading: Reading }) {
  return (
    <details className="how again">
      <summary>Ver el texto</summary>
      <h3 lang="it">{reading.title}</h3>
      {reading.table ? <DocTable table={reading.table} /> : reading.sentences.map((s) => <p key={s.id} lang="it">{s.speaker && <strong>{s.speaker}: </strong>}{s.it}</p>)}
    </details>
  );
}

/** Una pregunta fallada: la consigna, la respuesta y la frase del texto que la da. */
export type MissedAnswer = { ask: string; answer: string; it?: string };
/** Las preguntas que no salieron, con la respuesta y la frase del texto donde estaba. */
export function MissedAnswers({ items }: { items: MissedAnswer[] }) {
  return items.length === 0 ? null : <section className="learned" aria-label="Lo que falló"><h2>Lo que no salió</h2><ul>{items.map((m) => <li key={m.ask}><span>{m.ask}</span><small>{m.answer}{m.it && <>: «<span lang="it">{m.it}</span>»</>}</small></li>)}</ul></section>;
}
/** «la» — «la»: igual que en español, aunque la clasificación diga que hay que aprenderla. */
const alike = (form: string, w?: ReadingWord): ReadingWord | undefined => {
  const plain = (t: string) => t.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  return w && !w.ff && w.k !== "transparente" && plain(w.g) === plain(form) ? { ...w, k: "transparente" } : w;
};
export function ReadingStep({ reading, words = {}, onFinish, exitHref = "#/", hideTranslation = false, listenOnly = false, learnerLevel, writeAnswer = false, upTo = 1, scene }: {
  /** La casa del módulo: su planta baja encabeza el texto de la Entrada. */ scene?: House;
  /** Hasta dónde llena la barra, si después viene otra parte (las frases clave de la Entrada). */
  upTo?: number;
  reading: Reading; words?: Record<string, ReadingWord>; onFinish: (correct: number, total: number, missed: MissedAnswer[]) => void; exitHref?: string;
  /** Entrada del módulo: una de las preguntas se responde escribiendo en italiano y se compara con la frase del texto. */
  writeAnswer?: boolean;
  /** Nivel de la unidad o módulo: si el texto es de un nivel más alto, se avisa. */
  learnerLevel?: string;
  /** Examen: sin traducción ni tamices, para medir si entiendes el texto de verdad. */
  hideTranslation?: boolean;
  /** Comprensión auditiva: el texto no se ve; solo se oye (y se responde). Implica sin traducción. */
  listenOnly?: boolean;
}) {
  if (listenOnly) hideTranslation = true;
  const [phase, setPhase] = useState<"read" | "ask">("read");
  const [shown, setShown] = useState<Set<number>>(new Set());
  const [layer, setLayer] = useState(false);           // capa de tamices: palabras tocables y coloreadas por su parentesco con el español
  const [picked1, setPicked1] = useState<{ i: number; w: string } | null>(null);
  const player = usePlayer();
  const [playing, setPlaying] = useState<number | null>(null);   // frase que suena en «Escuchar todo»
  const [noVoice, setNoVoice] = useState(false);
  const cancel = useRef(false);
  const [slow, setSlow] = useState(false);
  // Un diálogo se ve como un chat: cada hablante en un lado (el primero a la izquierda, el segundo a la derecha), según su primera aparición.
  const speakers = [...new Set(reading.sentences.map((x) => x.speaker).filter(Boolean))] as string[];
  const chat = reading.kind === "dialogo" && speakers.length >= 2;
  const sideOf = (name: string) => (speakers.indexOf(name) % 2 === 0 ? "l" : "r");
  const listenAll = async () => {
    cancel.current = false;
    setNoVoice(false);
    for (let i = 0; i < reading.sentences.length && !cancel.current; i++) {
      setPlaying(i);
      const r = await player(reading.sentences[i].it, slow ? 0.7 : 1);
      if (r === "no_voice") setNoVoice(true);
      if (r === "superseded" || r === "no_voice") break;
      await waitCurrentEnd();
    }
    setPlaying(null);
  };
  const stopAll = () => { cancel.current = true; stopSay(); setPlaying(null); };
  const [q, setQ] = useState(0);
  useTopOn(`${phase}:${q}`);
  const { verbs, tongue } = useDiagnoseCtx();
  const [picked, setPicked] = useState<number | null>(null);
  const hits = useRef(0), missed = useRef<MissedAnswer[]>([]);
  const [askAi, setAskAi] = useState(false);
  const [typed, setTyped] = useState("");
  const [revealed, setRevealed] = useState(false);
  // En la Entrada del módulo, la última pregunta que el texto responde con una frase se contesta ESCRIBIENDO en italiano: el primer paso
  // del módulo eran cinco preguntas de elegir seguidas, sin producir nada (diagnóstico 2026-12-17, A-8). El modelo es la frase del texto.
  const writeIndex = writeAnswer && !hideTranslation ? reading.questions.reduce((last, x, i) => (x.evidence !== undefined && reading.sentences[x.evidence] ? i : last), -1) : -1;
  const toggle = (i: number) => setShown((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; });

  // Un documento (cartel, horario, formulario) no tiene frases que tocar: sus palabras que no se parecen al español se explican en una lista.
  const tableWords = reading.table ? [...new Set([...reading.table.head, ...reading.table.rows.flat()].flatMap((c) => c.toLowerCase().match(/[a-zà-öø-ÿ]+/g) ?? []))].filter((w) => words[w] && (words[w].k !== "transparente" || words[w].ff)) : [];

  if (phase === "read") {
    return (
      <div>
        <FocusHead progress={0.1 * upTo} exitHref={exitHref} />
        {scene && <StreetScene house={scene} band />}
        {/* De oído, el título («un biglietto per Firenze») contestaba una pregunta (ronda 20, diseñador, m6). */}
        {listenOnly ? <h2>Escucha y responde</h2> : <h2 lang="it">{reading.title}</h2>}
        {!hideTranslation && aboveLevel(reading, learnerLevel) && (
          <p className="note"><small>⚠ Texto de nivel {reading.level}, un poco por encima del tuyo: puede traer formas que todavía no viste. Usa la traducción de cada frase; no hace falta entenderlo todo.</small></p>
        )}
        <details className="how src">
          <summary>{reading.kind === "dialogo" ? "Diálogo" : reading.kind === "documento" ? "Documento" : "Lectura"}{hideTranslation ? " · fuente" : " · fuente y traducción (IA, sin revisar por un nativo)"}</summary>
          <p><small>{reading.kind === "dialogo" ? "Diálogo" : reading.kind === "documento" ? "Documento" : "Lectura"} · {reading.authored ? "Texto escrito por la IA (Claude) para esta app: no es de un libro ni lo revisó un nativo." : `${reading.source.book} (${reading.source.authors}), ${reading.source.license}.${reading.adapted ? " Texto adaptado: con recortes o correcciones menores." : ""}`}{hideTranslation ? "" : " Traducción al español: IA, sin revisar por un nativo."}</small></p>
        </details>
        {reading.table && <DocTable table={reading.table} />}
        {reading.table && !hideTranslation && tableWords.length > 0 && (
          <details className="how">
            <summary>Ver qué significan las palabras difíciles</summary>
            <p>{tableWords.map((w, k) => <span key={w}>{k > 0 && " · "}<strong lang="it">{w}</strong>: {words[w].g}{words[w].n ? ` (${words[w].n})` : ""}</span>)}</p>
            <p><small>Significados escritos por la IA, sin revisar por un nativo.</small></p>
          </details>
        )}
        {!reading.table && <p className="listenbar">
          {playing === null
            ? <button type="button" className="primary" onClick={() => void listenAll()}><Icon name="voz" /> Escuchar todo el texto</button>
            : <button type="button" onClick={stopAll}>⏹ Detener · frase {playing + 1} de {reading.sentences.length}</button>}{" "}
          <label className="chip"><input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} /> Más lento</label>
          {Object.keys(words).length > 0 && !hideTranslation && (
            <label className="chip"><input type="checkbox" checked={layer} onChange={(e) => { setLayer(e.target.checked); setPicked1(null); }} /> <span className="sr-only">Ver qué palabras se parecen al español</span><span aria-hidden="true">¿Se parecen al español?</span></label>
          )}
        </p>}
        {listenOnly && reading.sentences.length >= 20 && <p className="note"><small>Escucha larga, como en el examen: óyela entera <strong>dos veces</strong> antes de pasar a las preguntas. La primera para la idea general; la segunda para los detalles.</small></p>}
        {noVoice && <NoVoiceNote>{listenOnly ? "Mientras tanto se muestra el texto para que puedas seguir." : null}</NoVoiceNote>}
        {!reading.table && <p className="rd-hint">{listenOnly ? "Solo escucha: el texto no se muestra. Puedes oírlo las veces que quieras y luego responde." : hideTranslation ? "Toca el altavoz para oír una frase. Aquí no hay traducción: se trata de entender el texto." : layer ? "Toca una palabra para ver qué es y cómo se parece al español; «Traducción» muestra la frase." : (chat ? "Escúchalo primero sin mirar la traducción. Toca una frase para oírla y ver qué significa." : "Escúchalo primero sin mirar la traducción; luego toca una frase para oírla y ver qué significa.")}</p>}
        {layer && <p><small><span className="tok" data-k="transparente">Se parece</span> · <span className="tok" data-k="regular">cambia un poco</span> · <span className="tok" data-k="opaca">hay que aprenderla</span>. Clasificado por IA.</small></p>}
        <div className={chat ? "reading chat" : "reading"}>
          {reading.sentences.map((s, i) => (
            <div key={s.id} className="line" data-side={chat && s.speaker ? sideOf(s.speaker) : undefined} data-playing={playing === i ? "true" : undefined}>
              {s.speaker && <strong className="speaker">{s.speaker}</strong>}
              <div className="bubble">
              <button type="button" className="mini" aria-label={`Escuchar la frase ${i + 1}`} onClick={() => void player(s.it, slow ? 0.7 : 1)}><Icon name="voz" /></button>{" "}
              {layer ? (
                <>
                  <span className="sentence-tokens" lang="it">
                    {s.it.split(/([A-Za-zÀ-ÖØ-öø-ÿ]+)/).map((part, k, parts) => {
                      const name = /^\p{Lu}/u.test(part) && k > 1 && !/[.!?:«"]\s*$/.test(parts[k - 1]);   // «Rossi»: un nombre no es una palabra que haya que aprender
                      const found = alike(part, words[part.toLowerCase()]);
                      const w = (name && part !== "Lei" && found?.k === "opaca") || (part.length === 1 && /^['’]/.test(parts[k + 1] ?? "")) ? undefined : found;   // la «l» de «l'antipasto» no es un botón: quedaba separada
                      return k % 2 === 1 && w
                        ? <button key={k} type="button" className="tok" data-k={w.k} aria-pressed={picked1?.i === i && picked1.w === part.toLowerCase()} onClick={() => setPicked1({ i, w: part.toLowerCase() })}>{part}</button>
                        : <span key={k}>{part}</span>;
                    })}
                  </span>{" "}
                  <button type="button" className="mini" aria-expanded={shown.has(i)} onClick={() => toggle(i)}>Traducción</button>
                  {picked1?.i === i && (() => {
                    const w = alike(picked1.w, words[picked1.w])!;
                    return (
                      <span className="wordcard" role="status">
                        <strong lang="it">{picked1.w}</strong> — {w.g}
                        <small> · {w.k === "regular" ? `casi como en español${w.r && RULE_TEXT[w.r] ? `: ${RULE_TEXT[w.r]}` : ""}` : w.k === "transparente" ? "se parece al español" : "hay que aprenderla"}</small>
                        {w.ff && <small className="note"> · ⚠ Falso amigo{w.n ? `: ${w.n}` : ""}</small>}
                        {!w.ff && w.n && <small> · {w.n}</small>}
                      </span>
                    );
                  })()}
                </>
              ) : (
                <button type="button" className="sentence" lang="it" aria-expanded={shown.has(i)} onClick={() => (hideTranslation ? void player(s.it).then((r) => { if (r === "no_voice") setNoVoice(true); }) : toggle(i))}>{listenOnly && !noVoice ? `Frase ${i + 1} (sin texto)` : s.it}</button>
              )}
              {shown.has(i) && <span className="gloss"><small>{s.es}</small>{!chat && <> <SpeakButton text={s.it} /></>}</span>}
              </div>
            </div>
          ))}
        </div>
        <div className="actions-bottom"><button type="button" className="primary block" onClick={() => setPhase("ask")}>{listenOnly ? "Ya lo escuché: preguntas" : "Ya lo leí: preguntas"}</button></div>
      </div>
    );
  }
  const question = reading.questions[q];
  const ok = picked === question.answer;
  const advance = (hit: boolean) => { if (hit) hits.current += 1; else missed.current.push({ ask: question.prompt_es, answer: question.options[question.answer], it: question.evidence !== undefined ? reading.sentences[question.evidence]?.it : undefined }); setPicked(null); setTyped(""); setRevealed(false); setAskAi(false); if (q + 1 >= reading.questions.length) onFinish(hits.current, reading.questions.length, missed.current); else setQ(q + 1); };
  const next = () => advance(ok);
  if (q === writeIndex && question.evidence !== undefined) {
    const model = reading.sentences[question.evidence];
    const warnings = revealed ? ownNotes(typed, verbs, undefined, { tongue }) : [];   // los mismos avisos que «Ahora tú»: también «amigo» por «amico» (docs/loop/ronda-17-principiante.md, menor 9)
    return (
      <div>
        <FocusHead progress={(0.2 + 0.8 * (q / reading.questions.length)) * upTo} exitHref={exitHref} />
        <p className="runner-meta">Pregunta {q + 1} de {reading.questions.length}</p>
        <div className="ask">
          <p className="eyebrow">Responde en italiano, con una frase corta</p>
          <p className="es">{question.prompt_es}</p>
        </div>
        <textarea id="read-write" lang="it" rows={2} aria-label="Tu respuesta en italiano" value={typed} disabled={revealed} autoCapitalize="off" autoCorrect="off" spellCheck={false} onChange={(e) => setTyped(e.target.value)} />
        {!revealed && <div className="actions-bottom"><button type="button" className="primary block" disabled={!typed.trim()} onClick={() => setRevealed(true)}>Comparar con el texto</button></div>}
        {revealed && (
          <div className="feedback" role="status">
            <div>
              <p className="head">Así lo dice el texto</p>
              {/* El panel tapa el recuadro: sin tu frase aquí no hay con qué comparar (docs/loop/ronda-13-principiante.md, menor 1). */}
              <dl className="cmp">
                <dt>Escribiste</dt><dd lang="it">{typed}</dd>
                <dt>El texto</dt><dd lang="it" className="answer">{model.it}</dd>
              </dl>
              <p className="why">{model.es}</p>
              {warnings.map((w) => <p key={w} className="why">{w}</p>)}
              <p className="why">No hace falta que sea igual, sino que diga lo mismo.{" "}Compara tú: la app no sabe si dice lo mismo.</p>
              {loadAi() && !askAi && <p><button type="button" onClick={() => setAskAi(true)}>Revisar mi italiano con IA</button><br /><small>Envía tu frase a la IA. Mira si está bien escrita, no si responde a la pregunta.</small></p>}
              {askAi && <AiCorrection text={typed} level={learnerLevel === "A2" ? "A2" : "A1"} task={`Responder a: ${question.prompt_es}`} seen={warnings.length > 0} auto title="Cómo está escrita (no si es lo que dice el texto)" />}
              <div className="acts">
                <button type="button" className="primary" onClick={() => advance(true)}>Dije lo mismo</button>
                <button type="button" onClick={() => advance(false)}>No lo tenía</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
  return (
    <div>
      <FocusHead progress={(0.2 + 0.8 * (q / reading.questions.length)) * upTo} exitHref={exitHref} />
      <p className="runner-meta">Pregunta {q + 1} de {reading.questions.length}</p>
      <h2>{question.prompt_es}</h2>
      <ul className="options">
        {question.options.map((o, i) => (
          <li key={i}><button type="button" disabled={picked !== null} data-state={picked === null ? undefined : i === question.answer ? "correct" : i === picked ? "wrong" : undefined} onClick={() => setPicked(i)}>{o}</button></li>
        ))}
      </ul>
      {!listenOnly && picked === null && <TextAgain reading={reading} />}
      {picked !== null && (
        <Feedback ok={ok} answer={question.evidence !== undefined ? reading.sentences[question.evidence].it : undefined}
          why={ok ? undefined : question.evidence !== undefined && reading.sentences[question.evidence].es ? `En español: «${reading.sentences[question.evidence].es}» Ahí está la respuesta: ${question.options[question.answer]}` : `La respuesta es: ${question.options[question.answer]}`} onContinue={next} />
      )}
    </div>
  );
}
