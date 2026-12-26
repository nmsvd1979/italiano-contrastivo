import { useEffect, useRef, useState } from "react";
import type { ContentPack } from "../content/load";
import { fixCard, fixFor } from "../state/fixes";
import { advance, keepSession, leftNow, loadSession, MAX_NOTES, pairsThisTime, PHASES, startSession, toggle, turnOf, type Session } from "../state/partnerSession";
import { finishPartnerSession } from "../state/progress";
import type { Achieved, Store } from "../state/store";
import { ModuleMotif, toneOf } from "./kit/ModuleMotif";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
/** Menos que esto no cuenta como conversación: al empezar y terminar de inmediato decía «Hablaron 1 min» y dejaba la etapa hecha (docs/loop/ronda-20-disenador.md, m4). */
const MIN_TALK = 120;
const ANSWERS: [Achieved, string][] = [["no", "Todavía no"], ["ayuda", "Con ayuda"], ["si", "Sí"]];

/** «Con tu pareja»: 30 minutos a la semana en italiano, con guion y reloj. Opcional: no abre ni cierra nada. Pantallas aprobadas el 2026-12-22. */
export function PartnerSession({ pack, store, moduleId }: { pack: ContentPack; store: Store; moduleId: string }) {
  const modules = pack.course.modules ?? [];
  const index = modules.findIndex((m) => m.id === moduleId);
  const doc = pack.partnerScripts, script = doc?.modules[moduleId];
  const goal = pack.links?.modules[moduleId]?.goal_es;
  const [session, setSession] = useState<Session | null>(() => loadSession(moduleId));
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [wrong, setWrong] = useState("");
  const [right, setRight] = useState("");
  const [msg, setMsg] = useState("");
  const [achieved, setAchieved] = useState<Achieved | undefined>();
  const [saving, setSaving] = useState(false);
  const running = open && session !== null && session.since !== null;
  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 500);
    document.addEventListener("visibilitychange", tick);   // al desbloquear la pantalla, la hora correcta de inmediato
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", tick); };
  }, [running]);
  const [sure, setSure] = useState(false);
  const latest = useRef<{ s: Session | null; open: boolean }>({ s: null, open: false });
  latest.current = { s: session, open };
  useEffect(() => () => { const { s, open: was } = latest.current; if (was && s && s.since !== null && s.phase < PHASES) keepSession(moduleId, toggle(s, Date.now())); }, [moduleId]);   // salir con × pausa; bloquear la pantalla, no
  if (index < 0 || !doc || !script) return <main><p>Este módulo todavía no tiene guion.</p><p><a className="button" href="#/">Volver a Hoy</a></p></main>;
  const module = modules[index];
  const tone = toneOf(index);
  const put = (s: Session | null) => { setSession(s); keepSession(moduleId, s); setNow(Date.now()); };
  const go = (to?: number) => { if (session) { put(advance(session, doc.parts[session.phase].minutes, Date.now(), to)); setMsg(""); window.scrollTo?.(0, 0); } };

  const begin = () => { void store.allUnits().then((u) => { put(startSession(Date.now(), pairsThisTime(u, new Date()))); setOpen(true); }); };
  if (!session || !open) {
    return (
      <main className="focus pair module" data-tone={tone}>
        <p><a className="tap" href={`#/modulo/${moduleId}`} style={{ textDecoration: "none" }}>‹ Módulo</a></p>
        <header className="mhead">
          <ModuleMotif index={index} className="motif motif-bg" />
          <small>{module.title}</small>
          <h1>30 minutos con tu pareja</h1>
          <p>En italiano, con guion y reloj.</p>
        </header>
        <section aria-label="Lo que harán">
          <h2>Lo que harán</h2>
          <ol className="script">{doc.parts.map((p) => <li key={p.id}><span>{p.title}</span><span className="mins">{p.minutes} min</span></li>)}</ol>
        </section>
        <section aria-label="Frases para salir del paso">
          <h2>Frases para salir del paso</h2>
          <ul className="rescue">{script.help.map((h) => <li key={h.it}><span lang="it">{h.it}</span><small>{h.es}</small></li>)}</ul>
        </section>
        <p><small>Pueden pausar o terminar antes. Se guarda el tiempo que hablaron.</small></p>
        <p><small>El guion lo escribió una IA y nadie nativo lo ha revisado: si algo suena raro, díganlo a su manera.</small></p>
        <div className="actions-bottom">
          {session ? (
            <div className="dock">
              {/* Borra lo anotado: si hay correcciones, se pregunta antes; después empieza de una vez (ronda 20, diseñador, m5). */}
              <button type="button" onClick={() => { if (session.notes.length && !sure) { setSure(true); return; } begin(); }}>{sure ? `Sí, borrar ${session.notes.length === 1 ? "la corrección" : `las ${session.notes.length} correcciones`}` : "Empezar de nuevo"}</button>
              <button type="button" className="primary" onClick={() => { put(session.since === null && session.phase < PHASES ? toggle(session, Date.now()) : session); setOpen(true); }}>Seguir donde quedaron</button>
            </div>
          ) : (
            <button type="button" className="primary block" onClick={begin}>Empezar</button>
          )}
        </div>
      </main>
    );
  }

  const head = (
    <div className="focus-head">
      <a className="x" href={`#/modulo/${moduleId}`} aria-label="Salir" style={{ textDecoration: "none" }}>×</a>
      <div className="tramos" role="img" aria-label={`Parte ${Math.min(session.phase + 1, PHASES)} de ${PHASES}`}>{doc.parts.map((p, i) => <i key={p.id} className={i < session.phase ? "d" : undefined} />)}</div>
    </div>
  );

  if (session.phase >= PHASES) {
    const short = session.total < MIN_TALK && !session.notes.length && !achieved;
    const save = async () => {
      if (saving) return;
      setSaving(true); setMsg("");
      try {
        const have = new Set((await store.allCards()).map((c) => c.id));
        for (const n of session.notes) {
          const fix = fixFor(n.wrong, n.right);
          if (!fix) continue;
          const card = fixCard(fix, new Date());
          if (!have.has(card.id)) { await store.putCard(card); have.add(card.id); }
        }
        if (!short) await finishPartnerSession(store, moduleId, { at: new Date().toISOString(), seconds: session.total, ...(achieved ? { achieved } : {}) });
        keepSession(moduleId, null);
        window.location.hash = "#/";
      } catch { setSaving(false); setMsg("No se pudo guardar. Tus correcciones siguen aquí: inténtalo de nuevo."); }
    };
    return (
      <main className="focus pair" data-tone={tone}>
        {head}
        <h1>{short ? "Terminaron antes" : "Listo por esta semana"}</h1>
        <p>{short ? "Pasaron menos de 2 minutos: la etapa queda pendiente. Si hablaron sin el reloj, digan abajo cómo les fue y cuenta" : session.total < 60 ? "Hablaron menos de 1 min con el reloj" : `Hablaron ${Math.round(session.total / 60)} min en italiano`}{session.notes.length ? " y ya tienes material para repasar" : ""}.</p>
        <section aria-label="Correcciones">
          <h2>{session.notes.length ? "Van a tu repaso" : "Sin correcciones anotadas"}</h2>
          {session.notes.length ? (
            <>
              <ul className="fixes">{session.notes.map((n) => <li key={n.right} lang="it"><del>{n.wrong}</del><br /><b>{n.right}</b></li>)}</ul>
              <p><small>Volverán en tu repaso. La app no comprueba si son correctas.</small></p>
            </>
          ) : <p>También está bien: lo importante era conversar.</p>}
        </section>
        <section aria-label="¿Lo lograste?">
          <h2>¿Lo lograste?</h2>
          {goal && <p>{goal[0].toUpperCase() + goal.slice(1)}.</p>}
          <div className="dock">{ANSWERS.map(([k, label]) => <button key={k} type="button" aria-pressed={achieved === k} onClick={() => setAchieved(k)}>{label}</button>)}</div>
        </section>
        {msg && <p role="alert" className="alert">{msg}</p>}
        <div className="actions-bottom"><button type="button" className="primary block" disabled={saving} onClick={() => void save()}>Guardar y volver a Hoy</button></div>
      </main>
    );
  }

  const part = doc.parts[session.phase];
  const turn = turnOf(doc, script, session.phase, session.pairs);
  const left = leftNow(session, part.minutes, now);
  const add = () => {
    const w = wrong.trim(), r = right.trim();
    if (!w || !r) { setMsg("Escribe las dos frases."); return; }
    if (!fixFor(w, r)) { setMsg("Las dos frases son iguales: no hay nada que repasar."); return; }
    if (session.notes.some((n) => n.right === r)) { setMsg("Esa ya está anotada."); return; }
    put({ ...session, notes: [...session.notes, { wrong: w, right: r }] });
    setWrong(""); setRight(""); setMsg("");
  };
  return (
    <main className="focus pair" data-tone={tone}>
      {head}
      <p className="runner-meta">Parte {session.phase + 1} de {PHASES}</p>
      <h1>{part.title}</h1>
      <p className="clock" role="timer" aria-label="Tiempo que queda">{clock(left)}</p>
      {left === 0 && <p role="status" className="note">Se cumplió el tiempo. Pasen a la siguiente parte cuando quieran.</p>}
      <dl className="who">
        <dt>Tú</dt><dd>{turn.you}</dd>
        <dt>Tu pareja</dt>
        <dd lang="it">{turn.partner.map((t) => <p key={t}>{t}</p>)}</dd>
      </dl>
      {turn.pairs && <section aria-label="Parejas de palabras"><ul className="pairs" lang="it">{turn.pairs.map(([a, b]) => <li key={a}>{a} · {b}</li>)}</ul></section>}
      {turn.help && <section aria-label="Si te trabas"><h2>Si te trabas</h2><ul className="rescue">{turn.help.map((h) => <li key={h.it}><span lang="it">{h.it}</span></li>)}</ul></section>}
      {session.phase === 2 && (
        <section aria-label="Correcciones" className="fix">
          <h2>Correcciones: {session.notes.length} de {MAX_NOTES}</h2>
          {session.notes.map((n, i) => (
            <p key={n.right} lang="it"><del>{n.wrong}</del> → <b>{n.right}</b> <button type="button" lang="es" className="mini quit" onClick={() => put({ ...session, notes: session.notes.filter((_, k) => k !== i) })}>Quitar</button></p>
          ))}
          {session.notes.length < MAX_NOTES && (
            <>
              <label htmlFor="pair-wrong">Lo que dije</label>
              <input id="pair-wrong" lang="it" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={wrong} onChange={(e) => setWrong(e.target.value)} />
              <label htmlFor="pair-right">Cómo se dice</label>
              <input id="pair-right" lang="it" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={right} onChange={(e) => setRight(e.target.value)} />
              <button type="button" onClick={add}>Anotar</button>
            </>
          )}
          {msg && <p role="status"><small>{msg}</small></p>}
        </section>
      )}
      <p className="acts">{session.phase > 0 && <button type="button" className="link" onClick={() => go(session.phase - 1)}>‹ Parte anterior</button>}{session.phase < PHASES - 1 && <button type="button" className="link" onClick={() => go(PHASES)}>Terminar ahora</button>}</p>
      <div className="actions-bottom">
        <div className="dock">
          <button type="button" onClick={() => put(toggle(session, Date.now()))}>{session.since === null ? "Seguir" : "Pausar"}</button>
          <button type="button" className="primary" onClick={() => go()}>{session.phase < PHASES - 1 ? "Siguiente" : "Terminar"}</button>
        </div>
      </div>
    </main>
  );
}
