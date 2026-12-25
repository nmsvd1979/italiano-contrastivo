import { useTopOn } from "./kit/useScrollTop";
import { useMemo, useState } from "react";
import type { PackSentence, Unit } from "../content/load";
import { FocusHead } from "./kit/FocusHead";
import { SpeakButton } from "./SpeakButton";
import { MatchItem } from "./MatchItem";
import { falseFriendNote, GENDER_NOTE, sieveText, withArticle } from "../state/words";
import { groupSteps, type LessonStep, lessonGroups, saveGroup, savedGroup, shortGloss, type Word, type WordCard } from "../state/wordLesson";
import { playCue } from "../state/sound";

const KIND: Record<string, string> = { "m|s": "masculino", "f|s": "femenino", "m|p": "masculino plural", "f|p": "femenino plural", "-|s": "masculino y femenino", "-|p": "plural" };

/** «la pantalla (masculino)» confundía: si el género cambia respecto del español, se dice que es el italiano (docs/loop/ronda-15-principiante.md, menor 9). */
const kindOf = (w: Word): string | undefined => {
  const kind = KIND[`${w.gender}|${w.num}`], es = /^(?:(el|los|un)|(la|las|una))\s/.exec(w.gloss);
  return kind && es && ((es[1] && w.gender === "f") || (es[2] && w.gender === "m")) && !/^el a|^el ha/.test(w.gloss) ? `en italiano es ${kind}` : kind;
};

/** La lista completa del tema, con significado y audio. Se puede tapar el significado para comprobar de memoria (no se califica). */
export function WordList({ words }: { words: Word[] }) {
  const [hide, setHide] = useState(false);
  const [shown, setShown] = useState<Set<string>>(new Set());
  const toggle = (f: string) => setShown((s) => { const n = new Set(s); if (n.has(f)) n.delete(f); else n.add(f); return n; });
  return (
    <>
      <p><label><input type="checkbox" checked={hide} onChange={(e) => { setHide(e.target.checked); setShown(new Set()); }} /> Tapar los significados</label></p>
      <ul className="words">
        {words.map((w) => (
          <li key={w.form}>
            <strong lang="it">{withArticle(w.form, w.art)}</strong> <SpeakButton text={w.form} />
            <br />
            {hide && !shown.has(w.form)
              ? <button type="button" onClick={() => toggle(w.form)}>Ver significado</button>
              : <span>{w.gloss}{kindOf(w) && <small> ({kindOf(w)})</small>}
                  {w.sieve && <small className={`sieve ${w.sieve}`}> · {sieveText(w)}</small>}
                  {w.gdiv && <small className="note"> · ⚠ {GENDER_NOTE}</small>}
                  {w.ff && <small className="note"> · ⚠ Falso amigo: {w.note ?? falseFriendNote(w.form, w.gloss).replace(/^Falso amigo: /, "")}</small>}</span>}
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * «Palabras»: una lección por grupos de pocas palabras. Cada palabra se presenta en una tarjeta (imagen, audio, significado y una frase de
 * ejemplo) y el grupo se practica enseguida (emparejar, qué significa, cuál oíste). Se puede salir y seguir otro día desde el mismo grupo.
 * Al final queda la lista completa. Las palabras salen de `vocab_a1.yaml`; las glosas son traducciones básicas del proyecto.
 */
export function WordsStep({ unit, onFinish, exitHref = "#/", cards = {}, sentences }: { unit: Unit; onFinish: () => void; exitHref?: string; cards?: Record<string, WordCard>; sentences?: PackSentence[] }) {
  const words = unit.words ?? [];
  const groups = useMemo(() => lessonGroups(words), [words]);
  const [group, setGroup] = useState(() => Math.min(savedGroup(unit.id), groups.length));
  const [step, setStep] = useState(0);
  useTopOn(`${group}:${step}`);
  const [again, setAgain] = useState<LessonStep[]>([]);   // lo fallado del grupo vuelve una vez (docs/loop/ronda-15-principiante.md, menor 6)
  const [list, setList] = useState(false);
  const byId = useMemo(() => new Map((sentences ?? []).map((s) => [s.id, s])), [sentences]);
  const first = useMemo(() => (group < groups.length ? groupSteps(groups[group], words) : []), [groups, group, words]);
  const steps = [...first, ...again];
  const done = groups.slice(0, group).reduce((n, g) => n + g.length, 0);

  if (list || group >= groups.length) {
    return (
      <div>
        <FocusHead progress={1} exitHref={exitHref} />
        <h2>Palabras de la lección</h2>
        <p>{words.length} palabras. {group >= groups.length ? "Ya las viste todas: desde mañana vuelven en el repaso, unas pocas cada vez." : "Esta es la lista completa."}</p>
        <WordList words={words} />
        <div className="actions-bottom">
          {group >= groups.length
            ? <button type="button" className="primary block" onClick={onFinish}>Terminar</button>
            : <button type="button" className="primary block" onClick={() => setList(false)}>Volver a la lección</button>}
        </div>
      </div>
    );
  }
  const next = (ok = true) => {
    const back = !ok && step < first.length;
    if (back) setAgain([...again, first[step]]);
    if (back || step + 1 < steps.length) { setStep(step + 1); return; }
    saveGroup(unit.id, group + 1); setGroup(group + 1); setStep(0); setAgain([]);
  };
  const current = steps[step];
  return (
    <div className="wordlesson">
      <FocusHead progress={(done + (step / steps.length) * groups[group].length) / words.length} exitHref={exitHref} count={`${step + 1}/${steps.length}`} label={groups.length > 1 ? `Grupo ${group + 1} de ${groups.length}` : undefined} />
      {(groups.length > 1 || step >= first.length) && <p className="runner-meta">{step >= first.length ? "Otra vez lo que falló" : `Grupo ${group + 1} de ${groups.length}`}</p>}
      {current.kind === "card" && <Card key={current.word.form} word={current.word} card={cards[current.word.form]} example={byId.get(cards[current.word.form]?.ex ?? "") ?? ownExample(cards[current.word.form])} first={group === 0 && step === 0} total={words.length} onNext={() => next()} onList={() => setList(true)} />}
      {current.kind === "match" && <MatchItem key={`m${group}`} set={{ pairs: current.pairs }} onAnswer={() => next()} />}
      {(current.kind === "meaning" || current.kind === "listen") && <Quiz key={`${step}-${current.word.form}`} step={current} card={cards[current.word.form]} onNext={next} />}
    </div>
  );
}

/** La frase que va en la propia tarjeta, cuando ninguna oración de la app trae la palabra. */
const ownExample = (card?: WordCard) => (card?.it && card.es ? { it: card.it, es: card.es } : undefined);

function Card({ word: w, card, example, first, total, onNext, onList }: { word: Word; card?: WordCard; example?: { it: string; es: string }; first: boolean; total: number; onNext: () => void; onList: () => void }) {
  return (
    <div className="item">
      {first && <p className="eyebrow">{total} palabras nuevas, en grupos pequeños: primero las conoces y enseguida las practicas.</p>}
      <section className="wordcard" aria-label="Palabra nueva">
        {card?.e && <p className="pic" aria-hidden="true">{card.e}</p>}
        <p className="form" lang="it">{withArticle(w.form, w.art)}</p>
        <p><SpeakButton text={w.form} autoPlayAlways /></p>
        <p className="gloss">{w.gloss}{kindOf(w) && <small> · {kindOf(w)}</small>}</p>
        {w.gdiv && <p className="warn">⚠ {GENDER_NOTE}</p>}
        {w.ff && <p className="warn">⚠ Falso amigo: {w.note ?? falseFriendNote(w.form, w.gloss).replace(/^Falso amigo: /, "")}</p>}
        {w.sieve === "regular" && <p className="hint"><small>{sieveText(w)}</small></p>}
        {example && (
          <div className="example">
            <p className="eyebrow">En una frase</p>
            <p lang="it"><SpeakButton text={example.it} /> {example.it}</p>
            <p><small>{example.es}</small></p>
          </div>
        )}
      </section>
      <div className="actions-bottom">
        <button type="button" className="primary block" onClick={onNext}>Siguiente</button>
        {first && <button type="button" className="block" onClick={onList}>Ver la lista completa</button>}
      </div>
    </div>
  );
}

/** Reconocer una palabra: «¿qué significa?» (la ves y la oyes) o «escucha y elige» (solo la oyes). También se usa en el repaso de palabras recientes. */
export function Quiz({ step, card, onNext, onChecked }: { onChecked?: (ok: boolean) => void; step: { kind: "meaning" | "listen"; word: Word; options: string[] }; card?: WordCard; onNext: (ok: boolean) => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const w = step.word, right = step.kind === "meaning" ? shortGloss(w.gloss) : w.form;
  const pick = (o: string) => { if (picked) return; setPicked(o); onChecked?.(o === right); playCue(o === right ? "ok" : "bad"); };
  return (
    <div className="item">
      <div className="ask">
        {step.kind === "meaning"
          ? <><p className="eyebrow">¿Qué significa?</p><p className="es" lang="it">{withArticle(w.form, w.art)}</p></>
          : <p className="es">Escucha y elige la palabra</p>}
        <p><SpeakButton text={w.form} autoPlayAlways /></p>
      </div>
      <ul className="options">
        {step.options.map((o) => (
          <li key={o}><button type="button" lang={step.kind === "listen" ? "it" : undefined} disabled={picked !== null} data-state={!picked ? "idle" : o === right ? "correct" : o === picked ? "wrong" : "idle"} onClick={() => pick(o)}>{o}</button></li>
        ))}
      </ul>
      {picked && (
        <div className="feedback" role="status" data-state={picked === right ? "correct" : "wrong"}>
          <div>
            <p className="head"><span className="fb-icon" aria-hidden="true">{picked === right ? "✓" : "✕"}</span>{picked === right ? "¡Correcto!" : "No es así"}</p>
            <p className="answer">{card?.e && <span aria-hidden="true">{card.e} </span>}<span lang="it">{withArticle(w.form, w.art)}</span> = {shortGloss(w.gloss)}</p>
            <button type="button" className="primary" onClick={() => onNext(picked === right)}>Continuar</button>
          </div>
        </div>
      )}
    </div>
  );
}
