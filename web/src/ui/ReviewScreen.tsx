import { useTopOn } from "./kit/useScrollTop";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Item } from "../generated/item";
import { EmptyState, Loading } from "./kit/EmptyState";
import type { ContentPack, Lexeme } from "../content/load";
import { GENDER_NOTE, wordLexeme, withArticle } from "../state/words";
import { missedLine, MissedList, type MissedLine } from "./kit/MissedList";
import { hub } from "../state/hub";
import { recognitionStep } from "../state/wordLesson";
import { Quiz } from "./WordsStep";
import type { Card } from "../generated/card";
import { afterReview, normalizeDay, pendingMisses, pickItem, ratingFor, reviewQueue, isNewWord, entrySeconds, type ReviewEntry } from "../state/session";
import { fixItemOf } from "../state/fixes";
import { newCard, review } from "../state/srs";
import { localDate, type Store } from "../state/store";
import { wantFromReview } from "../state/progress";
import { formatDuration, loadSamples } from "../state/timing";
import { SpeakButton } from "./SpeakButton";
import { WordRecall } from "./items/WordRecall";
import { VerbRecall } from "./VerbsScreen";
import { formsOf, parseVerbRef, verbPerson, VERB_PREFIX } from "../state/verbs";
import { ItemView } from "./items/ItemView";
import { FocusHead } from "./kit/FocusHead";
import { Ring } from "./kit/Ring";
import { trackAttempt, trackAttemptCode } from "../state/attempts";
import { withoutReserve } from "../state/steps";
import { asProduction, fillerShown } from "../state/capsuleProduction";
import { RunProvider } from "./kit/RunContext";
import { useStrandTimer } from "./kit/useStrandTimer";
import { PreLesson, topicsOf } from "./PreLesson";
import { introSeen, markIntroSeen } from "../state/intro";
import { pauseNewWords } from "../state/weekplan";

export function ReviewScreen({ pack, store, now }: { pack: ContentPack; store: Store; now?: Date }) {
  const [queue, setQueue] = useState<ReviewEntry[] | null>(null);
  const [i, setI] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [intro, setIntro] = useState(true);   // «Antes de empezar»: una vez por día
  useTopOn(`${intro}:${i}`);
  useStrandTimer(store, "foco");
  const [lost, setLost] = useState<MissedLine[]>([]);   // lo que se escapó en la tanda: se cuenta y se muestra al final
  const [right, setRight] = useState<Map<string, number>>(new Map());   // veces que acertaste cada tarjeta
  const back = useMemo(hub, []);
  // Corregida la tarjeta, ya cuenta: si se sale sin tocar «Continuar» se guarda al salir, y no se vuelve a preguntar (docs/loop/ronda-13-disenador.md, menor 2).
  const answered = useRef<{ rating: 1 | 2 | 3 | 4; save: (r: 1 | 2 | 3 | 4) => Promise<void> } | null>(null);
  useEffect(() => {
    const flush = () => { const a = answered.current; answered.current = null; if (a) void a.save(a.rating).catch(() => undefined); };
    window.addEventListener("pagehide", flush);
    return () => { window.removeEventListener("pagehide", flush); flush(); };
  }, []);
  const busy = useRef(false); // un segundo toque mientras se guarda no debe calificar dos veces
  const [missed, setMissed] = useState<Set<string>>(new Set());
  const [more, setMore] = useState<ReviewEntry[]>([]);   // lo que queda vencido al terminar la tanda
  const load = () =>
    Promise.all([store.allCards(), store.allUnits(), store.getDay(localDate(now ?? new Date())), store.allDays(), store.allLogs()]).then(([cards, units, day, days, logs]) => {
      const ok = new Map<string, number>();
      for (const l of logs) if (l.rating >= 2) ok.set(l.card_id, (ok.get(l.card_id) ?? 0) + 1);
      setRight(ok);
      setMissed(pendingMisses(days, now ?? new Date()));
      return reviewQueue({ pack, cards, now: now ?? new Date(), units, samples: loadSamples(), day, pauseNew: pauseNewWords(days, localDate(now ?? new Date()), cards, now ?? new Date()) });
    });
  useEffect(() => { void load().then(setQueue); }, [pack, store, now]);
  const finished = queue !== null && queue.length > 0 && i >= queue.length;
  useEffect(() => { if (finished) void load().then((q) => setMore(q.some((e) => "card" in e) ? q : [])); }, [finished]);
  const sentenceIndex = useMemo(() => new Map(pack.sentences.map((s) => [s.id, s])), [pack.sentences]);
  if (!queue) return <Loading />;
  if (queue.length === 0) return <EmptyState title="No tienes repasos pendientes ahora." body="Cuando vuelvan tarjetas, aparecerán en Camino." action={back} />;
  if (i >= queue.length) return <main className="center"><Ring /><h2>Terminaste esta tanda.</h2>{lost.length > 0 && <p>{lost.length === 1 ? "Una se te escapó: volverá" : `${lost.length} se te escaparon: volverán`} en los próximos días.</p>}<MissedList items={lost} />{more.length > 0 && <p><button type="button" className="block" onClick={() => { setQueue(more); setMore([]); setRevealed(false); setLost([]); setI(0); }}>Hacer otra tanda · {formatDuration(more.reduce((t, e) => t + entrySeconds(e, loadSamples()), 0))}</button></p>}<div className="actions-bottom"><a className="button primary block" href={back.href}>{back.label}</a></div></main>;

  const today = localDate(now ?? new Date());
  if (intro && i === 0 && !introSeen("repaso", today)) {
    const codes = queue.flatMap((e) => ("card" in e && e.card.subject.kind === "error_code" ? [e.card.subject.ref] : "filler" in e ? (e.filler as { target_error_codes?: string[] }).target_error_codes?.slice(0, 1) ?? [] : []));
    const topics = topicsOf(codes, pack.course);
    if (topics.length) {
      const words = queue.filter((e) => "lexeme" in e || ("card" in e && e.card.subject.kind === "lexeme" && !e.card.subject.ref.startsWith(VERB_PREFIX))).length;
      const verbs = queue.filter((e) => "card" in e && e.card.subject.ref.startsWith(VERB_PREFIX)).length;
      return <PreLesson heading="Antes de repasar" topics={topics}
        howto={[
          "Son ejercicios de lo que ya practicaste: vuelve lo que está por olvidarse.",
          ...(words ? [`También hay ${words} ${words === 1 ? "palabra" : "palabras"} para recordar: escribes la palabra en italiano con su artículo.`] : []),
          ...(verbs ? [`Y ${verbs} ${verbs === 1 ? "verbo" : "verbos"} para conjugar: escribes la forma que pide la persona.`] : []),
          "Si fallas un «completar» o «escribir», te damos una pista y un segundo intento; la nota cuenta solo el primero. Lo que falles vuelve una vez al final de la tanda, sin contar para la nota, y otra vez en los próximos días.",
          "Al corregir, la frase suena sola, ves qué significa y la regla del tema. Puedes repetirla u oírla lenta.",
        ]}
        onStart={() => { markIntroSeen("repaso", today); setIntro(false); }} />;
    }
  }
  const entry = queue[i], again = !!entry.again;
  const total = queue.filter((e) => !e.again).length;
  const place = (extra = "") => (again ? "Otra vez: lo que se te escapó" : `Repaso ${i + 1} de ${total}${extra}`);
  /** Pasa a la siguiente. Lo que falló se anota y vuelve una vez al final. */
  const next = (missedNow?: MissedLine) => {
    if (missedNow && !again) { setLost((l) => [...l, missedNow]); setQueue([...queue, { ...entry, again: true }]); }
    setRevealed(false);
    setI(i + 1);
  };
  const card: Card | null = "card" in entry ? entry.card : null;
  const lexeme: Lexeme | undefined = "lexeme" in entry ? entry.lexeme : card?.subject.kind === "lexeme" ? pack.lexemes.find((l) => l.id === card.subject.ref) ?? wordLexeme(pack, card.subject.ref) : undefined;
  const items = card?.subject.kind === "error_code" ? withoutReserve(pack.itemsByCode[card.subject.ref] ?? [], pack.course) : undefined;

  if ("filler" in entry) {
    const code = (entry.filler as { target_error_codes?: string[] }).target_error_codes?.[0];
    const shown = fillerShown(entry.filler, i, sentenceIndex);
    const advance = async (ok: boolean) => {
      if (again) return next();
      const at = now ?? new Date();
      const day = normalizeDay(await store.getDay(localDate(at)), at);
      await store.putDay(afterReview(day, !!card && isNewWord(card)));
      next(ok ? undefined : missedLine(entry.filler, sentenceIndex));
    };
    return (
      <main className="focus">
        <RunProvider value={{ why: pack.capsules.find((c) => c.target_error_codes[0] === code)?.explanation.text_es }}>
          <FocusHead progress={i / Math.max(1, queue.length)} exitHref={back.href} />
          <p className="runner-meta">{again ? place() : `Práctica de lecciones anteriores · ${i + 1} de ${total}`}</p>
          <ItemView key={`${entry.filler.id}-${i}`} item={shown} onAnswer={(c) => { if (!again) void trackAttempt(store, entry.filler, c, now ?? new Date()); void advance(c); }} />
        </RunProvider>
      </main>
    );
  }

  const grade = async (rating: 1 | 2 | 3 | 4) => {
    if (busy.current) return;
    busy.current = true;
    try {
      await save(rating);
      setSaveError(false);
    } catch {
      setSaveError(true); // no se avanza: la tarjeta sigue pendiente y se puede reintentar
    } finally {
      busy.current = false;
    }
  };
  const hold = (rating: 1 | 2 | 3 | 4) => { if (!again) answered.current = { rating, save }; };
  /** Lo que valdría la tarjeta si se saliera ahora: el primer intento, o lo que declare «mi versión también es correcta». */
  const onLeave = (item: { type?: string }) => {
    const put = (ok: boolean) => hold(ratingFor(item, ok));
    return { onCheck: (ok: boolean) => { if (!answered.current) put(ok); }, onOverride: () => put(true) };
  };
  const save = async (rating: 1 | 2 | 3 | 4) => {
    answered.current = null;
    if (again) return next();
    const at = now ?? new Date();
    const base = card ?? newCard({ kind: "lexeme", ref: lexeme!.id }, "false_friend", at);
    const { card: updated, log } = review(base, rating, at);
    await store.putCard(updated);
    await store.addReviewLog(log);
    if (rating === 1 && base.subject.kind === "error_code") await wantFromReview(store, pack.course, base.subject.ref, at);
    const day = normalizeDay(await store.getDay(localDate(at)), at);
    await store.putDay(afterReview(day, !!card && isNewWord(card)));
    next(rating === 1 ? missedOf() : undefined);
  };

  const verbRefd = card ? parseVerbRef(card.subject.ref) : undefined;
  const verb = verbRefd && pack.verbs?.verbs.find((v) => v.inf === verbRefd.inf);
  const missedOf = (): MissedLine => {
    if (verb && verbRefd && pack.verbs) { const p = verbPerson(card!.subject.ref, card!.fsrs.reps); return { it: `${pack.verbs.persons[p]} ${formsOf(verb, verbRefd.tense, pack.verbs.verbs)[p]}`, es: `${verb.inf}: ${verb.es}` }; }
    if (lexeme) return { it: withArticle(lexeme.form, lexeme.art), es: lexeme.gloss_es };
    const base = fixItem ?? shownItem;
    return base ? missedLine(base, sentenceIndex) : { it: "", es: "" };
  };
  if (card && verbRefd && verb && pack.verbs) {
    return (
      <main className="focus">
        <FocusHead progress={i / Math.max(1, queue.length)} exitHref={back.href} />
        <p className="runner-meta">{place(" · un verbo")}</p>
        {saveError && <p role="alert" className="alert">No se pudo guardar tu respuesta. Inténtalo de nuevo.</p>}
        <VerbRecall key={`${card.id}-${i}`} doc={pack.verbs} verb={verb} tense={verbRefd.tense} person={verbPerson(card.subject.ref, card.fsrs.reps)} onRate={(r) => void grade(r)} onChecked={hold} />
      </main>
    );
  }

  const fixItem = card ? fixItemOf(card) : undefined;
  if (fixItem) {
    return (
      <main className="focus">
        <RunProvider value={{ why: "Esta frase la escribiste tú y una corrección la arregló: es justo el tipo de error que conviene fijar.", ...onLeave(fixItem) }}>
          <FocusHead progress={i / Math.max(1, queue.length)} exitHref={back.href} />
          <p className="runner-meta">{place(" · una frase tuya corregida")}</p>
          {saveError && <p role="alert" className="alert">No se pudo guardar tu respuesta. Inténtalo de nuevo.</p>}
          <ItemView key={`${card!.id}-${i}`} item={fixItem} onAnswer={(c) => grade(ratingFor(fixItem, c))} />
        </RunProvider>
      </main>
    );
  }
  if (!lexeme && !(items && items.length)) return <main><p>Este repaso no tiene ejercicios todavía.</p><button type="button" onClick={() => setI(i + 1)}>Saltar</button></main>;
  const shownItem = items?.length && !lexeme ? asProduction(pickItem(items, card!.fsrs.reps, undefined, missed) as Item & { sentence_id?: string }, card!.fsrs.reps, sentenceIndex) as Item : undefined;
  const why = card?.subject.kind === "error_code" ? pack.capsules.find((c) => c.target_error_codes[0] === card.subject.ref)?.explanation.text_es : undefined;
  return (
    <main className="focus">
      <RunProvider value={{ why, retry: card?.subject.kind === "error_code", ...(shownItem ? onLeave(shownItem) : {}) }}>
      <FocusHead progress={i / Math.max(1, queue.length)} exitHref={back.href} />
      <p className="runner-meta">{place()}</p>
      {saveError && <p role="alert" className="alert">No se pudo guardar tu respuesta. Inténtalo de nuevo.</p>}
      {lexeme && lexeme.id.startsWith("w:") ? (
        (() => {
          // Palabra reciente: las dos primeras veces se reconoce (significado, luego de oído); desde la tercera se escribe.
          const rec = recognitionStep(lexeme.form, card ? right.get(card.id) ?? 0 : 0, pack.course.units);
          return rec
            ? <Quiz key={`${lexeme.id}-${i}`} step={rec} card={pack.wordCards?.[lexeme.form]} onNext={(ok) => void grade(ok ? 2 : 1)} onChecked={(ok) => hold(ok ? 2 : 1)} />
            : <WordRecall key={`${lexeme.id}-${i}`} lexeme={lexeme} onRate={(r) => void grade(r)} onChecked={hold} />;
        })()
      ) : lexeme ? (
        <section>
          <h2 lang="it">{withArticle(lexeme.form, lexeme.art)}</h2>
          <SpeakButton text={lexeme.form} />
          {!revealed ? (
            <p><button type="button" className="primary block" onClick={() => setRevealed(true)}>Mostrar significado</button></p>
          ) : (
            <div>
              <p>{lexeme.gloss_es}</p>
              {lexeme.lexical_type === "false_friend" && <p><small>Falso amigo: no significa lo que parece en español.</small></p>}
              {lexeme.gdiv && <p><small>{GENDER_NOTE}</small></p>}
              <p className="ratings">
                {([["Otra vez", 1], ["Difícil", 2], ["Bien", 3], ["Fácil", 4]] as const).map(([label, r]) => (
                  <button key={r} type="button" onClick={() => grade(r)}>{label}</button>
                ))}
              </p>
            </div>
          )}
        </section>
      ) : (
        <ItemView key={`${card!.id}-${i}`} item={shownItem!} onAnswer={(c) => { if (!again && card!.subject.kind === "error_code") void trackAttemptCode(store, card!.subject.ref, c, now ?? new Date()); void grade(ratingFor(shownItem!, c)); }} />
      )}
      </RunProvider>
    </main>
  );
}

