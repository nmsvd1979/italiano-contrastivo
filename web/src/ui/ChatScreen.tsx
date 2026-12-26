import { useEffect, useRef, useState } from "react";
import { ownNotes } from "../state/ownNotes";
import { italianOf, nearOf, tongueOf } from "./kit/RulesContext";
import { usePlayer } from "../audio/AudioContext";
import type { ContentPack, CourseModule } from "../content/load";
import { AiError, type ChatError, chatTurn, loadAi, transcribeAudio, transcribeOn } from "../state/ai";
import { fixCard, fixFor } from "../state/fixes";
import { addedMinutes, cappedSeconds } from "../state/speaking";
import { addDaySeconds } from "../state/strands";
import { finishChat } from "../state/progress";
import type { Store } from "../state/store";
import { Icon } from "./kit/Icon";
import { useKeepInView } from "./kit/useKeepInView";
import { useRecorder } from "./recorder";
import { stopSay } from "./speech";

type Msg = { who: "ai"; it: string; es: string } | { who: "me"; it: string; errors: ChatError[]; corrected?: string; /** La IA contestó, así que lo revisó. Sin respuesta nadie lo miró. */ seen?: boolean };
const SUGGEST_END = 12;   // tras 12 mensajes tuyos se propone cerrar: una conversación corta y frecuente rinde más que una eterna

/**
 * «Conversar con la IA»: práctica libre (no abre ni cierra nada). La IA hace un papel en la situación del módulo, responde en italiano
 * de tu nivel y revisa cada mensaje tuyo (qué falla, por qué y cómo mejorarlo). Escribes o hablas: lo dicho se transcribe y lo puedes
 * retocar antes de enviarlo. El tiempo suma a «Escribir y hablar».
 */
export function ChatScreen({ pack, store, moduleId }: { pack: ContentPack; store: Store; moduleId?: string }) {
  const modules = pack.course.modules ?? [];
  const module = moduleId ? modules.find((m) => m.id === moduleId) : undefined;
  if (!module) return <ChatPicker modules={modules} />;
  return <ChatRun key={module.id} module={module} store={store} pack={pack} />;
}

let picked: string | undefined;   // la situación elegida en la lista: al terminar se vuelve a la lista, y si entraste desde el módulo, al módulo

function ChatPicker({ modules }: { modules: CourseModule[] }) {
  const levels = [...new Set(modules.map((m) => m.level))];
  return (
    <main className="plain">
      <p><a className="tap" href="#/hablar" style={{ textDecoration: "none" }}>‹ Hablar</a></p>
      <h1>Conversar con la IA</h1>
      <p>Elige una situación. La IA hace de la otra persona, te contesta en italiano de tu nivel y te corrige cada mensaje.</p>
      {levels.map((lv) => (
        <section key={lv}>
          <h2>{lv}</h2>
          <ul className="chat-pick">{modules.filter((m) => m.level === lv).map((m) => <li key={m.id}><a className="button block" href={`#/conversar/${m.id}`} onClick={() => { picked = m.id; }}>{m.title}</a></li>)}</ul>
        </section>
      ))}
    </main>
  );
}

/** Para conversar por voz con otra IA: las instrucciones listas para copiar y los minutos. */
function OtherAi({ module, store, level }: { module: CourseModule; store: Store; level: string }) {
  const [msg, setMsg] = useState("");
  const prompt = `Hablemos en italiano nivel ${level}. Frases cortas, una pregunta a la vez. La situación es: ${module.title}. Tú haces el papel de la otra persona y pones un problema pequeño. No me corrijas durante la conversación. Al final dime máximo 3 errores, en español, con la forma correcta. Si no estás seguro de algo, dilo. No subas de nivel.`;
  const copy = async () => { try { await navigator.clipboard.writeText(prompt); setMsg("Copiado."); } catch { setMsg("No se pudo copiar: selecciona el texto."); } };
  const log = async () => { await addDaySeconds(store, "salida", 10 * 60); await finishChat(store, new Date()); window.location.hash = "#/"; };
  return (
    <section aria-label="Con otra IA">
      <h2>Con otra IA, por voz</h2>
      <p>{prompt}</p>
      <p><button type="button" className="block" onClick={() => void copy()}>Copiar las instrucciones</button></p>
      {msg && <p role="status"><small>{msg}</small></p>}
      <p><small>No le pidas nota de pronunciación ni le des datos personales.</small></p>
      <p><button type="button" className="primary block" onClick={() => void log()}>Ya conversé · registrar 10 min</button></p>
    </section>
  );
}

function ChatRun({ module, store, pack }: { module: CourseModule; store: Store; pack: ContentPack }) {
  const level = module.level === "A2" ? "A2" : "A1";
  const player = usePlayer();
  const rec = useRecorder();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState<"ai" | "voice" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [over, setOver] = useState(false);   // la IA cerró la situación
  const [ended, setEnded] = useState(false);
  const [saved, setSaved] = useState<Set<number>>(new Set());
  const gaps = useRef<number[]>([]);
  const mark = useRef(Date.now());
  const logged = useRef(false);
  const last = useKeepInView<HTMLDivElement>(`${msgs.length}·${busy}·${problem}`);
  const on = !!loadAi();
  const [back] = useState(() => (picked === module.id ? { href: "#/conversar", label: "Elegir otra situación" } : { href: `#/modulo/${module.id}`, label: "Volver al módulo" }));
  useEffect(() => { picked = undefined; }, []);

  const ask = async (history: Msg[]) => {
    setBusy("ai"); setProblem(null);
    try {
      const r = await chatTurn({ level, situation: module.title, goals: module.can_do_es, history: history.map((m) => ({ who: m.who, it: m.it })) });
      const last = history[history.length - 1];
      const next = [...history];
      if (last?.who === "me") next[next.length - 1] = { ...last, errors: r.errors ?? [], corrected: r.corrected, seen: true };
      next.push({ who: "ai", it: r.reply, es: r.reply_es });
      setMsgs(next);
      if (r.done) setOver(true);
      void player(r.reply);
    } catch (e) {
      setMsgs(history);
      setProblem(e instanceof AiError ? e.message : "La IA no respondió. Inténtalo de nuevo.");
    } finally {
      setBusy(null);
    }
  };
  useEffect(() => { if (on) void ask([]); return () => stopSay(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { // lo grabado se transcribe y queda en el cuadro para que lo revises antes de enviarlo
    if (!rec.blob) return;
    let alive = true;
    setBusy("voice"); setProblem(null);
    transcribeAudio(rec.blob).then((r) => { if (alive) setDraft((d) => (d.trim() ? `${d.trim()} ` : "") + r.text.trim()); },
      (e) => { if (alive) setProblem(e instanceof AiError ? e.message : "No pude transcribir tu voz."); })
      .finally(() => { if (alive) { setBusy(null); rec.reset(); } });
    return () => { alive = false; };
  }, [rec.blob]); // eslint-disable-line react-hooks/exhaustive-deps

  const send = () => {
    const it = draft.trim();
    if (!it || busy) return;
    gaps.current.push((Date.now() - mark.current) / 1000); mark.current = Date.now();
    setDraft("");
    stopSay();
    void ask([...msgs, { who: "me", it, errors: [] }]);
  };
  const finish = () => {
    if (!msgs.some((m) => m.who === "me")) { stopSay(); window.location.hash = back.href; return; }   // sin escribir nada no hay resumen ni minutos
    if (!logged.current) { logged.current = true; void addDaySeconds(store, "salida", cappedSeconds(gaps.current));
      // Sin ninguna respuesta de la IA no hubo conversación: el paso de Hoy sigue pendiente (docs/loop/ronda-19-disenador.md, I1).
      if (msgs.some((m) => m.who === "me" && m.seen)) void finishChat(store, new Date()); }
    stopSay(); setEnded(true);
  };
  const save = async (k: number, m: Extract<Msg, { who: "me" }>) => {
    const fix = m.corrected ? fixFor(m.it, m.corrected) : null;
    if (fix) { const card = fixCard(fix, new Date()); if (!(await store.allCards()).some((c) => c.id === card.id)) await store.putCard(card); }
    setSaved((s) => new Set(s).add(k));
  };

  const mine = msgs.filter((m): m is Extract<Msg, { who: "me" }> => m.who === "me");
  if (!on) {
    return (
      <main>
        <h1>Conversar con la IA</h1>
        <p role="status">La IA de la app está apagada. Enciéndela en <a href="#/ajustes">Ajustes</a> o conversa con la que ya usas.</p>
        <OtherAi module={module} store={store} level={level} />
        <p><a href="#/">‹ Volver al camino</a></p>
      </main>
    );
  }
  if (ended) {
    const fixes = msgs.map((m, k) => [m, k] as const).filter((x): x is readonly [Extract<Msg, { who: "me" }>, number] => x[0].who === "me" && !!x[0].corrected);
    const unseen = mine.filter((m) => !m.seen).length;
    // Lo que la app reconoce sola: si la IA no contestó, es la única revisión; si contestó y no vio nada, también se dice.
    const own = mine.filter((m) => !m.corrected).map((m) => ({ it: m.it, notes: ownNotes(m.it, pack.verbs, null, { tongue: tongueOf(pack), italian: italianOf(pack), near: nearOf(pack) }) })).filter((x) => x.notes.length > 0);
    return (
      <main>
        <h1>Conversación terminada</h1>
        <p>Escribiste o dijiste {mine.length} {mine.length === 1 ? "mensaje" : "mensajes"}.{" "}
          {unseen === mine.length ? (mine.length === 1 ? "La IA no respondió: no lo revisó." : "La IA no respondió: no revisó ninguno.")
            : <>{fixes.length ? `La IA corrigió ${fixes.length}.` : "La IA no vio errores."}{unseen > 0 && ` ${unseen === 1 ? "Uno quedó" : `${unseen} quedaron`} sin revisar, porque no respondió.`}</>}</p>
        <p><small>{addedMinutes(cappedSeconds(gaps.current))}</small></p>
        {fixes.length > 0 && <h2>Lo que conviene repasar</h2>}
        <ul className="chat-fixes">
          {fixes.map(([m, k]) => (
            <li key={k}>
              <p lang="it" className="was">{m.it}</p>
              <p lang="it" className="now">{m.corrected}</p>
              {saved.has(k) ? <small role="status">En tu repaso ✓</small> : <button type="button" className="mini" onClick={() => void save(k, m)}>Guardar para repasar</button>}
            </li>
          ))}
        </ul>
        {own.length > 0 && (
          <section aria-label="Lo que vio la app">
            <h2>Lo que vio la app, sin IA</h2>
            <ul className="chat-fixes">{own.map((x, k) => <li key={k}><p lang="it">{x.it}</p>{x.notes.map((n) => <p key={n}><small>{n}</small></p>)}</li>)}</ul>
          </section>
        )}
        {unseen > 0 && own.length === 0 && <p><small>La app tampoco reconoce errores ahí, pero solo conoce los más típicos: no significa que esté bien.</small></p>}
        {unseen === mine.length && <p>En tu plan de hoy, «Hablar con la IA» sigue pendiente. Si la IA no vuelve, practica con un juego de roles, que no la necesita: <a className="tap" href="#/hablar">ver los juegos de roles</a>.</p>}
        <div className="actions-bottom">
          <a className="button primary block" href={back.href}>{back.label}</a>
        </div>
      </main>
    );
  }
  const newest = busy === "ai" || problem ? -1 : msgs.length - 1;   // lo que hay que tener a la vista: el aviso, «Escribiendo…» o el último mensaje
  return (
    <main className="rp-chat chat-ai">
      <p><a className="tap" href={back.href} style={{ textDecoration: "none" }}>‹ {back.label}</a></p>
      <p className="runner-meta">Conversar con la IA · {module.title}</p>
      <p className="note"><small>Hablas con una IA, no con una persona: puede equivocarse y nada lo revisó un nativo. Lo que escribes o dices se envía a la IA para que te responda.</small></p>
      <div className="reading chat rp-thread">
        {msgs.map((m, k) => m.who === "ai" ? (
          <div key={k} ref={k === newest ? last : undefined} className="line" data-side="l">
            <span className="speaker">IA</span>
            <div className="bubble">
              <span lang="it" className="it">{m.it}</span>
              <span className="chat-tools">
                <button type="button" className="mini" aria-label="Escuchar" onClick={() => void player(m.it)}><Icon name="voz" /></button>
                <button type="button" className="mini" aria-label="Escuchar más lento" onClick={() => void player(m.it, 0.7)}>Lento</button>
              </span>
              {m.es && <details><summary>En español</summary><span className="es">{m.es}</span></details>}
            </div>
          </div>
        ) : (
          <div key={k} ref={k === newest ? last : undefined} className="line" data-side="r">
            <span className="speaker">Tú</span>
            <div className="bubble"><span lang="it" className="it">{m.it}</span></div>
            {m.errors.length > 0 && (
              <div className="chat-fix" role="status">
                {m.corrected && <p className="now"><span className="rp-label">Mejor así</span><span lang="it">{m.corrected}</span></p>}
                {m.errors.map((e, j) => (
                  <div key={j} className="chat-err">
                    <p><s lang="it">{e.fragment}</s> → <strong lang="it">{e.fix}</strong></p>
                    {(e.why || e.tip) && <details><summary>Por qué y cómo mejorarlo</summary>{e.why && <p><strong>Por qué:</strong> {e.why}</p>}{e.tip && <p><strong>Cómo mejorarlo:</strong> {e.tip}</p>}</details>}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {busy === "ai" && <div ref={last} className="line" data-side="l" role="status"><span className="speaker">IA</span><div className="bubble"><span className="es">Escribiendo…</span></div></div>}
      </div>
      {rec.problem && <p role="alert" className="alert">{rec.problem.replace(/: dilo en voz alta igualmente\.?/, "").replace(/\.$/, "")}. Escríbelo.</p>}
      {problem && (
        <div ref={last} role="alert" className="note">
          <p>{problem.replace(/ Puedes seguir sin ella; tu avance no cambia\.?/, "")} Esta charla necesita la IA; los juegos de roles no.</p>
          <p className="chips">{busy === null && msgs[msgs.length - 1]?.who !== "ai" && <button type="button" onClick={() => void ask(msgs)}>Reintentar</button>}<a className="button" href="#/hablar">Practicar sin IA</a></p>
        </div>
      )}
      <div className="actions-bottom">
        <div className="rp-dock">
          {over || mine.length >= SUGGEST_END ? (
            <>
              <p className="rp-note">{over ? "La conversación llegó a su final." : "Buen momento para cerrar: mejor varias charlas cortas."}</p>
              <button type="button" className="primary block" onClick={finish}>Terminar y ver mis errores</button>
            </>
          ) : (
            <>
              <div className="chat-input">
                <textarea lang="it" rows={2} aria-label="Tu mensaje en italiano" placeholder="Escribe en italiano…" value={draft} disabled={busy === "voice"}
                  autoCapitalize="sentences" autoCorrect="off" spellCheck={false} onChange={(e) => setDraft(e.target.value)} />
                <button type="button" className="primary" disabled={!draft.trim() || busy !== null} onClick={send}>Enviar</button>
              </div>
              <div className="chat-row">
                {transcribeOn() && (rec.phase === "recording"
                  ? <button type="button" className="block" onClick={rec.stop}>⏹ Terminar de hablar</button>
                  : <button type="button" className="block" disabled={busy !== null} onClick={() => void rec.start()}><Icon name="mic" /> {busy === "voice" ? "Escuchando tu voz…" : "Hablar"}</button>)}
                <button type="button" className="block" disabled={busy === "ai"} onClick={finish}>Terminar</button>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
