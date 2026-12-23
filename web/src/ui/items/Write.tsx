import { useEffect, useRef, useState } from "react";
import { gradeWrite, hasTarget, personHint, SPELLING_CODES, writeHint, type WriteItem, type WriteResult } from "../../state/write";
import { diffWords } from "../kit/diff";
import { Feedback, Marked } from "../kit/Feedback";
import { useRun } from "../kit/RunContext";
import { useCardFor } from "../kit/RulesContext";
import { lessonError } from "../../state/diagnose";
import { AiError, loadAi, type CheckVerdict } from "../../state/ai";
import { AiAnalysis, checkCached } from "../AiExplain";
import { aiAccepted, rememberAiAccepted } from "../../state/aiAccepted";

/**
 * «Escribe en italiano»: ves la frase en español y la escribes de memoria. Se corrige contra la traducción guardada; si tu versión
 * es distinta pero también correcta, lo declaras tú («también es válida») y cuenta como acierto. No hay IA ni servidor: es una
 * comparación, y por eso se dice con franqueza cuando puede equivocarse.
 */
/** Tu frase se parece a la guardada (comparte al menos un tercio de las palabras): solo entonces tiene sentido el comodín. */
export function looksSimilar(said: string, right: string): boolean {
  const words = (t: string) => t.toLowerCase().normalize("NFC").split(/[^\p{L}']+/u).filter(Boolean);
  const a = words(said), b = new Set(words(right));
  const common = new Set(a.filter((w) => b.has(w))).size;
  return common > 0 && common * 3 >= Math.max(a.length, b.size);
}

/** Lo más que se espera a la IA antes de mostrar el resultado; si tarda más, sigue por detrás y lo corrige al llegar. */
const AI_WAIT_MS = 4000;
/** «No lo sé» en cualquiera de las dos lenguas: no hay versión que revisar. */
const GAVE_UP = /^\W*(?:non (?:lo )?so|no (?:lo )?s[eé]|boh|x+)?\W*$/i;

export function Write({ item, onAnswer, allowOverride = true }: { item: WriteItem; onAnswer: (correct: boolean) => void; allowOverride?: boolean }) {
  const [value, setValue] = useState("");
  const [graded, setGraded] = useState<WriteResult | null>(null);
  const [firstTry, setFirstTry] = useState<{ g: WriteResult; said: string } | null>(null);   // el primer intento fallido, si se pidió una pista
  const [override, setOverride] = useState(false);
  const [ai, setAi] = useState<{ busy: true } | { verdict: CheckVerdict } | { error: string } | null>(null);
  const run = useRun();
  const card = useCardFor(item.target_error_codes);
  const fix = (item as WriteItem & { fix_wrong?: string }).fix_wrong;   // «Corrige el error»: la frase con el error típico a la vista
  const budget = run.overrides;   // en la prueba de unidad: un comodín por prueba
  const ok = graded?.result === "ok" || graded?.result === "typo" || override;
  const retried = firstTry !== null;
  // Las versiones que la IA ya aceptó en este teléfono cuentan como respuestas guardadas.
  const strict = (item.target_error_codes ?? []).some((c) => SPELLING_CODES.has(c));
  const grade = () => gradeWrite(value, [...item.accepted_it, ...aiAccepted(item.source_es)], item.source_es, strict);
  const accept = () => { budget?.use(); run.onOverride?.(); setOverride(true); };
  // Segunda opinión de la IA (si está configurada en Ajustes): solo «correcta» cuenta como acierto, con el mismo comodín que declararlo tú.
  const askAi = async () => {
    setAi({ busy: true });
    try {
      const verdict = await checkCached(item.source_es, item.accepted_it, value);
      setAi({ verdict });
      if (verdict.verdict === "correcta") { rememberAiAccepted(item.source_es, value); accept(); }
    } catch (e) {
      setAi({ error: e instanceof AiError ? e.message : "No se pudo consultar a la IA." });
    }
  };
  // Al fallar en la práctica, la IA (si está configurada) analiza sola tu frase: si es válida o qué falla y por qué. En las pruebas con comodín
  // sigue siendo un botón, porque aceptar tu versión gasta el comodín.
  useEffect(() => { if (graded?.result === "wrong" && !budget && !override && loadAi() && ai === null) void askAi(); }, [graded]);   // eslint-disable-line react-hooks/exhaustive-deps
  // En la práctica, el primer fallo no muestra la respuesta: da una pista y un segundo intento. El primer intento ya queda anotado como fallo.
  // En el examen de nivel y en la prueba final del módulo no hay comodín: tu versión no se acepta «porque tú lo dices», pero tampoco se castiga
  // una traducción correcta que no es la guardada. Si la IA está encendida, ella decide antes de corregir; solo «correcta» cuenta como acierto
  // (revisión 2026-12-21). Sin IA o si falla, vale la comparación con las respuestas guardadas, como antes.
  // En la práctica se pregunta antes de decir «todavía no» solo si la versión trae la forma de la lección: ahí es probable que sea válida.
  const judges = loadAi() && ((!!budget && !GAVE_UP.test(value)) || (hasTarget(value, item.target) && looksSimilar(value, item.accepted_it[0])));
  const [judging, setJudging] = useState(false);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const current = useRef(value);
  current.current = value;
  const check = async () => {
    const g = grade();
    if (g.result === "wrong" && judges) {
      setJudging(true);
      const said = value;
      const opinion = checkCached(item.source_es, item.accepted_it, said).then((verdict) => {
        const accepted = verdict.verdict === "correcta";
        if (accepted) rememberAiAccepted(item.source_es, said);
        if (!alive.current || current.current !== said) return false;   // ya siguió o está escribiendo otra versión: la respuesta tardía no interrumpe
        setAi({ verdict });
        if (accepted) { run.onOverride?.(); setOverride(true); setGraded(g); }
        return accepted;
      }, (e) => { if (alive.current && current.current === said) setAi({ error: e instanceof AiError ? e.message : "No se pudo consultar a la IA." }); return false; });
      const accepted = await Promise.race([opinion, new Promise<"tarda">((r) => setTimeout(() => r("tarda"), AI_WAIT_MS))]);
      if (!alive.current) return;
      setJudging(false);
      if (accepted === true) return;
      if (accepted === "tarda") setAi({ busy: true });
    }
    if (g.result !== "ok" && g.result !== "typo" && run.retry && !retried) { run.onCheck?.(false); setAi(null); setFirstTry({ g, said: value }); return; }
    setGraded(g);
  };
  return (
    <div className="item">
      {fix
        ? <div className="ask"><p className="eyebrow">Esta frase tiene un error. Escríbela bien</p><p className="tofix" lang="it">{fix}</p><p className="es-line">Quiere decir: {item.source_es}</p></div>
        : <div className="ask"><p className="eyebrow">Escribe en italiano</p><p className="es">{item.source_es}</p>{personHint(item.source_es, item.accepted_it) && <p className="es-line">{personHint(item.source_es, item.accepted_it)}</p>}</div>}
      {item.new_words && graded === null && (
        <p className="newwords"><span>Palabras que aún no viste</span> {item.new_words.map(([it, es], i) => <span key={it}>{i > 0 && " · "}<b lang="it">{it}</b>{es && ` = ${es}`}</span>)}</p>
      )}
      <textarea lang="it" aria-label={fix ? "La frase corregida" : "Tu traducción"} rows={2} value={value} disabled={graded !== null} autoCapitalize="off" autoCorrect="off" spellCheck={false}
        onChange={(e) => setValue(e.target.value)} />
      {firstTry && graded === null && (
        <p className="note retry" role="status"><strong>Todavía no.</strong> {lessonError(firstTry.said, { target: item.target, codes: item.target_error_codes, trap: card?.trap }) ?? ""} {writeHint(firstTry.g, firstTry.said)} Corrige tu frase y vuelve a comprobar.</p>
      )}
      {graded === null ? (
        <div className="actions-bottom">
          <button type="button" className="primary block" disabled={!value.trim() || judging} onClick={() => void check()}>{judging ? "La IA está revisando tu versión…" : "Comprobar"}</button>
          {retried && <button type="button" className="block" onClick={() => setGraded(grade())}>Ver la respuesta</button>}
        </div>
      ) : (
        <Feedback ok={ok} differs={graded.result === "wrong" && !fix && hasTarget(value, item.target)}
          answer={ok && !override && graded.result !== "typo" ? <span>{graded.best}</span> : <Marked segs={diffWords(graded.best, value)} />}
          said={ok ? undefined : value} right={graded.best}
          why={graded.result === "accent" ? "Las palabras son las correctas: lo que falta es el acento (en italiano cambia la palabra o su pronunciación)." : graded.result === "wrong" ? "Lo marcado es lo que tu versión no tenía." : undefined}
          speak={graded.best} es={item.source_es} codes={item.target_error_codes} noAi
          analysis={ai && "verdict" in ai ? <AiAnalysis verdict={ai.verdict} answer={value} /> : undefined}
          extra={<>
            {graded.result === "typo" && <p className="note">Se acepta: el sentido y la gramática están bien. Ojo con la ortografía: {graded.typos!.map(([m, w], i) => <span key={i}>{i > 0 && " y "}«{m}» se escribe «<span lang="it">{w}</span>»</span>)}.</p>}
            {retried && ok && !override && <p><small>Con la pista salió. La nota cuenta tu primer intento.</small></p>}
            {ai && "busy" in ai && <p className="note" role="status">La IA está revisando tu frase{budget ? ": si es correcta, cuenta como acierto. Puedes seguir sin esperar" : ""}…</p>}
            {ai && "error" in ai && <p role="alert" className="alert">{ai.error}</p>}
            {graded.result === "wrong" && allowOverride && !override && (budget && budget.left <= 0
              ? <p><small>Ya usaste el comodín de esta prueba: aquí la respuesta cuenta como fallo.</small></p>
              : <>
                {/* Un solo comodín. Con la IA encendida y sin su opinión todavía, primero le pregunta: si dice «correcta», cuenta; si no, puedes aceptarla igual. */}
                {!loadAi() && <p><small>La explicación con IA está apagada: enciéndela en Progreso › Ajustes.</small></p>}
                {looksSimilar(value, graded.best) && !(ai && "busy" in ai) && (
                  <p>{loadAi() && ai === null
                    ? <button type="button" onClick={() => void askAi()}>Mi versión también es correcta</button>
                    : <button type="button" onClick={accept}>{ai && "verdict" in ai && ai.verdict.verdict !== "correcta" ? "Aceptarla igual: mi versión también es correcta" : "Mi versión también es correcta"}</button>}
                  <br /><small>Solo hay una respuesta guardada y a veces el italiano admite otra{loadAi() && ai === null ? ": la IA la revisa primero" : ": tú decides"}.{budget ? ` Te queda ${budget.left} ${budget.left === 1 ? "comodín" : "comodines"} en esta prueba.` : ""}</small></p>
                )}
              </>)}
          </>}
          onContinue={() => onAnswer(retried ? override : ok)} />
      )}
    </div>
  );
}
