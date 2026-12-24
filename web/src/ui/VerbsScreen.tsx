import { MissedList } from "./kit/MissedList";
import { useMemo, useState } from "react";
import { drill, formsOf, GROUP_LABEL, GROUP_ORDER, passato, sameForm, sameVerbForm, TENSE_LABEL, type AnyTense, type Tense, type Verb, type VerbsDoc } from "../state/verbs";
import { playCue } from "../state/sound";
import { diagnose } from "../state/diagnose";
import { FocusHead } from "./kit/FocusHead";
import { SpeakButton } from "./SpeakButton";

const TENSES: Tense[] = ["presente", "imperfetto", "futuro", "condizionale"];

/** La tabla de un verbo: seis personas en el tiempo elegido; las formas irregulares del presente van marcadas. */
export function VerbTable({ verb, tense, doc }: { verb: Verb; tense: Tense | "passato"; doc: VerbsDoc }) {
  const forms = tense === "passato" ? passato(verb, doc.verbs) : verb.tenses[tense];
  return (
    <table className="conj" aria-label={`${verb.inf}: ${tense === "passato" ? "passato prossimo" : TENSE_LABEL[tense]}`}>
      <tbody>
        {doc.persons.map((p, i) => (
          <tr key={p}><th scope="row" lang="it">{p}</th><td lang="it" className={tense === "presente" && verb.irregular?.includes(i) ? "irr" : undefined}>{forms[i]}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

/** «Verbos»: los más usados, con su tabla en cuatro tiempos y una práctica de conjugar. Las formas vienen de Morph-it! (se declara abajo). */
export function VerbsScreen({ doc }: { doc?: VerbsDoc }) {
  const [open, setOpen] = useState<string | null>(null);
  const [tense, setTense] = useState<Tense | "passato">("presente");
  const [practice, setPractice] = useState<{ verbs: Verb[]; tense: Tense; seed: number } | null>(null);
  if (!doc) return <main><h1>Verbos</h1><p>Las tablas de verbos no están en este paquete de contenido.</p><p><a className="button" href="#/practicar">Volver a Práctica extra</a></p></main>;
  if (practice) return <VerbDrill doc={doc} {...practice} onExit={() => setPractice(null)} />;
  const verb = doc.verbs.find((v) => v.inf === open);
  const drillTense: Tense = tense === "passato" ? "presente" : tense;
  return (
    <main>
      <p><a className="tap" href="#/practicar" style={{ textDecoration: "none" }}>‹ Práctica extra</a></p>
      <h1>Verbos</h1>
      <p>Los {doc.verbs.length} verbos más usados, conjugados. Toca uno para ver su tabla; después practica conjugando.</p>
      <p className="chips" role="group" aria-label="Tiempo">
        {([...TENSES, "passato"] as const).map((t) => <button key={t} type="button" aria-pressed={tense === t} onClick={() => setTense(t)}>{t === "passato" ? "Passato prossimo" : TENSE_LABEL[t]}</button>)}
      </p>
      {verb && (
        <section aria-label={verb.inf} className="verbcard">
          <h2 lang="it">{verb.inf} <SpeakButton text={verb.inf} /></h2>
          <p>{verb.es} · {GROUP_LABEL[verb.group] ?? verb.group}{tense === "passato" && <> · con «{verb.aux}»</>}</p>
          <VerbTable verb={verb} tense={tense} doc={doc} />
          {tense === "presente" && verb.irregular?.length ? <p><small>Las formas marcadas no siguen la regla: hay que aprenderlas de memoria.</small></p> : null}
          {tense === "passato" && verb.aux === "essere" && <p><small>Con «essere» el participio concuerda con quien hace la acción: «sono andato» (él), «sono andata» (ella).</small></p>}
          <p><button type="button" className="primary block" onClick={() => setPractice({ verbs: [verb], tense: drillTense, seed: 0 })}>Practicar «{verb.inf}» ({TENSE_LABEL[drillTense]})</button></p>
        </section>
      )}
      {GROUP_ORDER.map((g) => {
        const list = doc.verbs.filter((v) => v.group === g);
        return list.length ? (
          <section key={g} aria-label={GROUP_LABEL[g]}>
            <h2>{GROUP_LABEL[g]}</h2>
            <p><button type="button" onClick={() => setPractice({ verbs: list, tense: drillTense, seed: Math.floor(Date.now() / 1000) })}>Practicar este grupo ({TENSE_LABEL[drillTense]})</button></p>
            <p className="chips">{list.map((v) => <button key={v.inf} type="button" lang="it" aria-pressed={open === v.inf} onClick={() => { setOpen(v.inf); window.scrollTo?.(0, 0); }}>{v.inf}</button>)}</p>
          </section>
        ) : null;
      })}
      <p><small>Formas: {doc.source.name}, {doc.source.authors}, {doc.source.license} (<a href={doc.source.url} target="_blank" rel="noopener noreferrer">fuente</a>). {doc.source.note_es}</small></p>
    </main>
  );
}

/** «Conjuga»: ves el pronombre y el infinitivo y escribes la forma. Diez por tanda; al fallar se ve la forma y la tabla entera. */
export function VerbDrill({ doc, verbs, tense, seed, onExit, size = 10 }: { doc: VerbsDoc; verbs: Verb[]; tense: Tense; seed: number; onExit: () => void; size?: number }) {
  const prompts = useMemo(() => drill(verbs, tense, size, seed), [verbs, tense, size, seed]);
  const [i, setI] = useState(0);
  const [value, setValue] = useState("");
  const [checked, setChecked] = useState<boolean | null>(null);
  const [right, setRight] = useState(0);
  const [missed, setMissed] = useState<{ it: string; es: string }[]>([]);
  if (i >= prompts.length) {
    return (
      <main className="center fin">
        <h1>{right === prompts.length ? "¡Todas bien!" : "Tanda terminada"}</h1>
        <p>Conjugaste bien {right} de {prompts.length}.</p>
        <MissedList items={missed} />
        <div className="actions-bottom"><button type="button" className="primary block" onClick={onExit}>Volver a los verbos</button></div>
      </main>
    );
  }
  const p = prompts[i];
  const check = () => { const ok = sameForm(value, p.answer); setChecked(ok); if (ok) setRight(right + 1); else setMissed([...missed, { it: `${doc.persons[p.person]} ${p.answer}`, es: `${p.verb.inf}: ${p.verb.es}` }]); playCue(ok ? "ok" : "bad"); };
  return (
    <main className="focus">
      <FocusHead progress={i / prompts.length} exitHref="#/verbos" />
      <div className="item">
        <div className="ask"><p className="eyebrow">Conjuga en {TENSE_LABEL[tense].toLowerCase()}</p><p className="es" lang="it">{doc.persons[p.person]} · {p.verb.inf}</p><p><small>{p.verb.es}</small></p></div>
        <input lang="it" aria-label="La forma conjugada" value={value} disabled={checked !== null} autoCapitalize="off" autoCorrect="off" spellCheck={false} style={{ width: "100%" }}
          onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && value.trim() && checked === null) check(); }} />
        {checked === null ? (
          <div className="actions-bottom"><button type="button" className="primary block" disabled={!value.trim()} onClick={check}>Comprobar</button></div>
        ) : (
          <div className="feedback" role="status" data-state={checked ? "correct" : "wrong"}>
            <div>
              <p className="head"><span className="fb-icon" aria-hidden="true">{checked ? "✓" : "✕"}</span>{checked ? "¡Correcto!" : "No es así"}</p>
              {!checked && <p><small>Escribiste: <del lang="it">{value.trim()}</del></small></p>}
              <p className="answer" lang="it">{doc.persons[p.person]} {p.answer}</p>
              {!checked && <VerbWhy given={value} answer={p.answer} doc={doc} />}
              <p className="fb-listen"><SpeakButton text={p.answer} autoPlay /></p>
              {!checked && <VerbTable verb={p.verb} tense={tense} doc={doc} />}
              <button type="button" className="primary" onClick={() => { setI(i + 1); setValue(""); setChecked(null); }}>Continuar</button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export const tenseName = (t: AnyTense): string => (t === "passato" ? "passato prossimo" : TENSE_LABEL[t].toLowerCase());

/** «Conjuga» en el repaso: una persona de un verbo ya estudiado. Bien = «Bien» (3); mal = «Otra vez» (1) y se ve la tabla. */
export function VerbRecall({ doc, verb, tense, person, onRate }: { doc: VerbsDoc; verb: Verb; tense: AnyTense; person: number; onRate: (r: 1 | 3) => void }) {
  const [value, setValue] = useState("");
  const [checked, setChecked] = useState<boolean | null>(null);
  const answer = formsOf(verb, tense, doc.verbs)[person];
  const check = () => { const ok = sameVerbForm(value, answer); setChecked(ok); playCue(ok ? "ok" : "bad"); };
  return (
    <div className="item">
      <div className="ask"><p className="eyebrow">Conjuga en {tenseName(tense)}</p><p className="es" lang="it">{doc.persons[person]} · {verb.inf}</p><p><small>{verb.es}</small></p></div>
      <input lang="it" aria-label="La forma conjugada" value={value} disabled={checked !== null} autoCapitalize="off" autoCorrect="off" spellCheck={false} style={{ width: "100%" }}
        onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && value.trim() && checked === null) check(); }} />
      {checked === null ? (
        <div className="actions-bottom"><button type="button" className="primary block" disabled={!value.trim()} onClick={check}>Comprobar</button></div>
      ) : (
        <div className="feedback" role="status" data-state={checked ? "correct" : "wrong"}>
          <div>
            <p className="head"><span className="fb-icon" aria-hidden="true">{checked ? "✓" : "✕"}</span>{checked ? "¡Correcto!" : "No es así"}</p>
            {!checked && <p><small>Escribiste: <del lang="it">{value.trim()}</del></small></p>}
            <p className="answer" lang="it">{doc.persons[person]} {answer}</p>
            {!checked && <VerbWhy given={value} answer={answer} doc={doc} />}
            <p className="fb-listen"><SpeakButton text={answer} autoPlay /></p>
            {!checked && <VerbTable verb={verb} tense={tense} doc={doc} />}
            <button type="button" className="primary" onClick={() => onRate(checked ? 3 : 1)}>Continuar</button>
          </div>
        </div>
      )}
    </div>
  );
}

/** «Tu error» en las prácticas de conjugar: qué persona o qué verbo es la forma que escribiste. */
function VerbWhy({ given, answer, doc }: { given: string; answer: string; doc: VerbsDoc }) {
  const causes = diagnose(given, answer.replace(/([oi])\/[ae]$/, "$1"), { verbs: doc });
  return causes.length ? <section className="fb-why" aria-label="Tu error"><h3>Tu error</h3><p>{causes[0]}</p></section> : null;
}
