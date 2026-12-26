import { MissedList } from "./kit/MissedList";
import { useMemo, useState } from "react";
import { useBackCloses } from "./kit/useBackCloses";
import { bothGenders, drill, formsOf, GROUP_LABEL, GROUP_ORDER, passato, sameVerbForm, TENSE_LABEL, THIRD_ONLY, withoutPronoun, type AnyTense, type Tense, type Verb, type VerbsDoc } from "../state/verbs";
import { playCue } from "../state/sound";
import { diagnose } from "../state/diagnose";
import type { Store } from "../state/store";
import { FocusHead } from "./kit/FocusHead";
import { useStrandTimer } from "./kit/useStrandTimer";
import { SpeakButton } from "./SpeakButton";

/** Verbos que van al revés, como «gustar»: el sujeto es la cosa. */
const BACKWARDS = /^(?:piacere|mancare|servire|bastare|sembrare|interessare|dispiacere)$/;
/** «sono andato/a» se lee «sono andato». */
const spoken = (form: string) => form.replace(/([oi])\/[ae]$/, "$1");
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
export function VerbsScreen({ doc, store }: { doc?: VerbsDoc; store: Store }) {
  const [open, setOpen] = useState<string | null>(null);
  const [tense, setTense] = useState<Tense | "passato">("presente");
  const [practice, setPractice] = useState<{ verbs: Verb[]; tense: AnyTense; seed: number } | null>(null);
  const [find, setFind] = useState("");
  useBackCloses(practice !== null, () => setPractice(null));
  if (!doc) return <main><h1>Verbos</h1><p>Las tablas de verbos no están en este paquete de contenido.</p><p><a className="button" href="#/practicar">Volver a Práctica extra</a></p></main>;
  if (practice) return <VerbDrill key={practice.seed} store={store} doc={doc} {...practice} onExit={() => setPractice(null)} onMore={() => setPractice({ ...practice, seed: practice.seed + 10 })} />;
  const verb = doc.verbs.find((v) => v.inf === open);
  const plain = (t: string) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""), wanted = plain(find.trim());
  // «mangio», «sono», «capisco»: también se encuentra por una forma conjugada.
  const matches = (v: Verb) => !wanted || plain(v.inf).includes(wanted) || plain(v.es).includes(wanted) || (wanted.length > 1 && (plain(v.participio) === wanted || Object.values(v.tenses).some((forms) => forms.some((f) => plain(f) === wanted))));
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
          {BACKWARDS.test(verb.inf) && <p><small>Se usa casi siempre en «lui/lei» y «loro», como «gustar» o «faltar»: <span lang="it">mi {verb.inf === "piacere" ? "piace il mare, mi piacciono i gatti" : verb.inf === "mancare" ? "manca la mia famiglia, mi mancano i miei amici" : `${verb.tenses.presente[2]}, mi ${verb.tenses.presente[5]}`}</span>.</small></p>}
          {tense === "passato" && verb.aux === "essere" && (THIRD_ONLY.test(verb.inf)
            ? <p><small>Con «essere» el participio concuerda con {verb.inf === "piacere" ? <>lo que gusta: «mi è piaciut<strong>o</strong> il film», «mi è piaciut<strong>a</strong> la pizza»</> : <>la cosa de la que se habla (el sujeto), no con «mi» o «ti»</>}.</small></p>
            : <p><small>Con «essere» el participio concuerda con quien hace la acción: «sono andato» (él), «sono andata» (ella).</small></p>)}
          <p><button type="button" className="primary block" onClick={() => setPractice({ verbs: [verb], tense, seed: 0 })}>Practicar «{verb.inf}» ({tense === "passato" ? "Passato prossimo" : TENSE_LABEL[tense]})</button></p>
        </section>
      )}
      <p><input type="search" aria-label="Buscar un verbo en italiano o en español" placeholder="Busca: andare, comer…" value={find} autoCapitalize="off" autoCorrect="off" spellCheck={false} onChange={(e) => setFind(e.target.value)} style={{ width: "100%" }} /></p>
      {wanted && !doc.verbs.some(matches) && <p role="status">Ese verbo no está entre los {doc.verbs.length}. Prueba con otra forma, en italiano o en español.</p>}
      {GROUP_ORDER.map((g) => {
        const group = doc.verbs.filter((v) => v.group === g), list = group.filter(matches);
        return list.length ? (
          <section key={g} aria-label={GROUP_LABEL[g]}>
            <h2>{GROUP_LABEL[g]}</h2>
            <p><button type="button" onClick={() => setPractice({ verbs: group, tense, seed: Math.floor(Date.now() / 1000) })}>Practicar este grupo ({tense === "passato" ? "Passato prossimo" : TENSE_LABEL[tense]})</button></p>
            <p className="chips">{list.map((v) => <button key={v.inf} type="button" lang="it" aria-pressed={open === v.inf} onClick={() => { setOpen(v.inf); window.scrollTo?.(0, 0); }}>{v.inf}{wanted && <small lang="es"> · {v.es}</small>}</button>)}</p>
          </section>
        ) : null;
      })}
      <p><small>Formas: {doc.source.name}, {doc.source.authors}, {doc.source.license} (<a href={doc.source.url} target="_blank" rel="noopener noreferrer">fuente</a>). {doc.source.note_es}</small></p>
    </main>
  );
}

/** «Conjuga»: ves el pronombre y el infinitivo y escribes la forma. Diez por tanda; al fallar se ve la forma y la tabla entera. */
export function VerbDrill({ store, doc, verbs, tense, seed, onExit, onMore, size = 10 }: { store: Store; doc: VerbsDoc; verbs: Verb[]; tense: AnyTense; seed: number; onExit: () => void; onMore?: () => void; size?: number }) {
  const first = useMemo(() => drill(verbs, tense, size, seed, doc.verbs), [verbs, tense, size, seed, doc]);
  const [retry, setRetry] = useState<typeof first>([]);   // lo fallado vuelve una vez al final, como en Transformar
  const prompts = [...first, ...retry];
  const [i, setI] = useState(0);
  const [value, setValue] = useState("");
  const [checked, setChecked] = useState<boolean | null>(null);
  const [right, setRight] = useState(0);
  const [missed, setMissed] = useState<{ it: string; es: string }[]>([]);
  useStrandTimer(store, "foco", i < prompts.length);   // no sumaba a Progreso (docs/loop/ronda-23-disenador.md, I1)
  if (i >= prompts.length) {
    return (
      <main className="center fin">
        <h1>{right === first.length ? "¡Todas bien!" : "Tanda terminada"}</h1>
        <p>Conjugaste bien a la primera {right} de {first.length}.</p>
        <MissedList items={missed} />
        <div className="actions-bottom">{onMore && <button type="button" className="primary block" onClick={onMore}>Otra tanda</button>}<button type="button" className={onMore ? "block" : "primary block"} onClick={onExit}>Volver a los verbos</button></div>
      </main>
    );
  }
  const p = prompts[i];
  const check = () => { const ok = sameVerbForm(value, p.answer, p.person); setChecked(ok); if (i >= first.length) { playCue(ok ? "ok" : "bad"); return; } if (ok) setRight(right + 1); else setRetry([...retry, p]); if (!ok) setMissed([...missed, { it: `${doc.persons[p.person]} ${p.answer}`, es: `${p.verb.inf}: ${p.verb.es}` }]); playCue(ok ? "ok" : "bad"); };
  return (
    <main className="focus">
      <FocusHead progress={i / prompts.length} count={`${i + 1} / ${prompts.length}`} exitHref="#/verbos" onExit={onExit} />
      {i >= first.length && <p className="runner-meta">Otra vez lo que falló</p>}
      <div className="item">
        <div className="ask"><p className="eyebrow">Conjuga en {tenseName(tense)}</p><p className="es" lang="it">{doc.persons[p.person]} · {p.verb.inf}</p><p><small>{p.verb.es}</small></p></div>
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
              {!checked && <VerbWhy given={value} answer={p.answer} person={p.person} doc={doc} />}
              <p className="fb-listen"><SpeakButton text={spoken(p.answer)} autoPlay /></p>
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
export function VerbRecall({ doc, verb, tense, person, onRate, onChecked }: { onChecked?: (r: 1 | 3) => void; doc: VerbsDoc; verb: Verb; tense: AnyTense; person: number; onRate: (r: 1 | 3) => void }) {
  const [value, setValue] = useState("");
  const [checked, setChecked] = useState<boolean | null>(null);
  const answer = formsOf(verb, tense, doc.verbs)[person];
  const check = () => { const ok = sameVerbForm(value, answer, person); setChecked(ok); onChecked?.(ok ? 3 : 1); playCue(ok ? "ok" : "bad"); };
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
            {!checked && <VerbWhy given={value} answer={answer} person={person} doc={doc} />}
            <p className="fb-listen"><SpeakButton text={spoken(answer)} autoPlay /></p>
            {!checked && <VerbTable verb={verb} tense={tense} doc={doc} />}
            <button type="button" className="primary" onClick={() => onRate(checked ? 3 : 1)}>Continuar</button>
          </div>
        </div>
      )}
    </div>
  );
}

/** «Tu error» en las prácticas de conjugar: qué persona o qué verbo es la forma que escribiste. */
function VerbWhy({ given, answer, person, doc }: { given: string; answer: string; person: number; doc: VerbsDoc }) {
  const { form, pronoun } = withoutPronoun(given, person), [m, f] = bothGenders(answer);
  const other = /^(io|tu|lui|lei|noi|voi|loro)\s+(\S.*)$/.exec(form);   // quedó un pronombre: es de otra persona
  if (!pronoun && other && sameVerbForm(other[2], answer, person)) return <section className="fb-why" aria-label="Tu error"><h3>Tu error</h3><p>Pronombre: la forma está bien, pero va con «{doc.persons[person]}», no con «{other[1]}».</p></section>;
  // «lei è andat»: se compara con el femenino si lo que escribiste es de mujer (el pronombre o la terminación lo dicen).
  const causes = diagnose(form, /^(?:lei|ella|esse)$/.test(pronoun ?? "") || (f !== m && !/^(?:lui|egli|essi)$/.test(pronoun ?? "") && /[ae]$/.test(form)) ? f : m, { verbs: doc });
  return causes.length ? <section className="fb-why" aria-label="Tu error"><h3>Tu error</h3><p>{causes[0]}</p></section> : null;
}
