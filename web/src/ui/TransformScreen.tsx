import { Icon } from "./kit/Icon";
import { useEffect, useMemo, useState } from "react";
import { useClipPlayer } from "../audio/AudioContext";
import type { ContentPack } from "../content/load";
import { trackAttemptCode } from "../state/attempts";
import { moduleViews } from "../state/modules";
import type { Store, UnitProgress } from "../state/store";
import { buildTransformRound, gradeTransform, TRANSFORM_SIZE, type TransformTrial } from "../state/transform";
import type { WriteResult } from "../state/write";
import { diffWords } from "./kit/diff";
import { Marked } from "./kit/Feedback";
import { FocusHead } from "./kit/FocusHead";
import { useStrandTimer } from "./kit/useStrandTimer";

/**
 * «Transformar»: ves una frase italiana y la reescribes para que diga lo que pide el español. Las dos frases son reales y validadas;
 * la guardada es una de las posibles (por ejemplo, «ustedes» puede ser voi o loro): si tu versión también encaja, puedes marcarla como bien.
 */
export function TransformScreen({ pack, store, seed = Date.now() }: { pack: ContentPack; store: Store; seed?: number }) {
  const [units, setUnits] = useState<UnitProgress[] | null>(null);
  useEffect(() => { void store.allUnits().then(setUnits); }, [store]);
  const round = useMemo(() => {
    if (!units) return [];
    const open = new Set(moduleViews(pack.course, units).units.filter((v) => v.state !== "locked").map((v) => v.unit.id));
    return buildTransformRound(pack.transforms ?? [], pack.sentences, pack.course, open, seed);
  }, [units, pack, seed]);
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState("");
  const [graded, setGraded] = useState<WriteResult | null>(null);
  const [ok, setOk] = useState(0);
  const play = useClipPlayer();
  const done = i >= round.length;
  useStrandTimer(store, "foco", round.length > 0 && !done);
  if (!units) return <main><p role="status">Cargando…</p></main>;
  if (round.length === 0) return <main><p>Todavía no hay frases para transformar en las lecciones que tienes abiertas. Aparecen al avanzar en la ruta.</p><p><a className="button" href="#/practicar">Volver a Práctica extra</a></p></main>;
  if (done) {
    return (
      <main className="center">
        <h1>Tanda terminada</h1>
        <p>Transformaste bien {ok} de {round.length}.</p>
        <div className="actions-bottom" style={{ gap: 10 }}>
          <a className="button" style={{ flex: 1 }} href="#/practicar">Volver a Práctica extra</a>
        </div>
      </main>
    );
  }
  const t: TransformTrial = round[i];
  const record = (correct: boolean) => {
    if (correct) setOk((n) => n + 1);
    if (t.code) void trackAttemptCode(store, t.code, correct, new Date()).catch(() => undefined);
  };
  const check = () => {
    if (graded || !answer.trim()) return;
    const g = gradeTransform(answer, t);
    setGraded(g);
    if (g.result === "ok") record(true);
  };
  const next = (wrongCounts: boolean) => {
    if (wrongCounts) record(false);
    setGraded(null); setAnswer(""); setI(i + 1);
  };
  return (
    <main className="focus">
      <FocusHead progress={i / Math.min(TRANSFORM_SIZE, round.length)} exitHref="#/practicar" />
      <p className="runner-meta">Transformar · {i + 1} de {round.length}</p>
      <div className="item">
        <div className="ask">
          <p className="eyebrow">Cambia esta frase</p>
          <p className="es" lang="it">{t.from.it}</p>
          <p className="es-line">para que diga: «{t.to.es}»</p>
        </div>
        <textarea lang="it" aria-label="Tu frase en italiano" rows={2} value={answer} disabled={!!graded} autoCapitalize="off" autoCorrect="off" spellCheck={false}
          onChange={(e) => setAnswer(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); check(); } }} />
        {!graded && <div className="actions-bottom"><button type="button" className="primary block" disabled={!answer.trim()} onClick={check}>Comprobar</button></div>}
        {graded && (
          <div className="feedback" role="status" data-state={graded.result === "ok" ? "correct" : "wrong"}>
            <div>
              <p className="head">{graded.result === "ok" ? "¡Bien!" : graded.result === "accent" ? "Casi: revisa los acentos" : "La frase guardada es otra"}</p>
              <p lang="it">{graded.result === "ok" ? t.to.it : <Marked segs={diffWords(t.to.it, answer)} />}</p>
              {t.to.audio && <p><button type="button" lang="it" onClick={() => void play(t.to.it, t.to.audio!)}><Icon name="voz" /> Oírla</button></p>}
              {graded.result === "ok"
                ? <button type="button" className="primary" onClick={() => next(false)}>Continuar</button>
                : <>
                    <p><small>La guardada es una de las posibles. Si tu frase dice lo mismo con otra forma que también encaja (por ejemplo, «loro» en vez de «voi» para «ustedes»), cuenta como bien.</small></p>
                    <div className="actions-bottom" style={{ gap: 10 }}>
                      <button type="button" style={{ flex: 1 }} onClick={() => { record(true); next(false); }}>La tenía bien</button>
                      <button type="button" className="primary" style={{ flex: 1 }} onClick={() => next(true)}>Continuar</button>
                    </div>
                  </>}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
