import { Fragment, useEffect, useRef, useState } from "react";
import type { Item } from "../../generated/item";
import { Feedback } from "../kit/Feedback";

export type ClozeTextItem = Extract<Item, { type?: "cloze_text" }>;

const PASS = 0.8;

/**
 * Relato con huecos: el hueco activo va relleno y sus dos opciones están siempre en la hoja de abajo; al elegir se pasa solo al siguiente y se lee la
 * pista del anterior. Antes las opciones salían bajo el texto, fuera de la pantalla (docs/loop/ronda-14-disenador.md, I2).
 * Aprueba con ≥ `pass_ratio` (0,8) de huecos. En el examen no hay segundo intento: no se corrige hueco por hueco, se puede cambiar lo elegido y se
 * entrega con «Comprobar» (docs/loop/ronda-17-disenador.md, menor 11).
 */
export function ClozeText({ item, onAnswer }: { item: ClozeTextItem; onAnswer: (correct: boolean) => void }) {
  const [picked, setPicked] = useState<(number | undefined)[]>([]);
  const [open, setOpen] = useState(0);
  const active = useRef<HTMLButtonElement>(null);
  // Que la hoja no tape el hueco que se está contestando. El primero ya está a la vista: no se mueve la página al abrir.
  useEffect(() => { if (picked.length) active.current?.scrollIntoView?.({ block: "center", behavior: matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const [last, setLast] = useState<number | null>(null);
  const n = item.gaps.length;
  const exam = !!item.exam, [sent, setSent] = useState(false);
  const full = picked.filter((p) => p !== undefined).length === n, done = exam ? sent : full;
  const right = item.gaps.filter((g, i) => picked[i] === g.answer).length;
  const passed = right >= Math.ceil((item.pass_ratio ?? PASS) * n - 1e-9);
  const parts = item.text.split(/\{(\d+)\}/);   // texto, índice, texto, índice…

  const choose = (i: number, k: number) => {
    const now = [...picked];
    now[i] = k;
    setPicked(now);
    const empty = item.gaps.map((_, g) => g).filter((g) => now[g] === undefined);
    setOpen(empty.find((g) => g > i) ?? empty[0] ?? i);
    setLast(i);
  };
  return (
    <div className="item cloze-text">
      <div className="ask">
        <p className="eyebrow">Relato · toca cada hueco y elige ({picked.filter((p) => p !== undefined).length} de {n})</p>
        <p className="big" lang="it">
          {parts.map((seg, j) => {
            if (j % 2 === 0) return <Fragment key={j}>{seg}</Fragment>;
            const i = Number(seg) - 1, g = item.gaps[i];
            const p = picked[i];
            const state = exam && !done ? (open === i ? "open" : p === undefined ? "idle" : "picked") : p === undefined ? (open === i ? "open" : "idle") : p === g.answer ? "correct" : "wrong";
            return (
              <button key={j} ref={open === i ? active : undefined} type="button" className="gap" data-state={state} aria-label={`Hueco ${i + 1}`} disabled={exam ? done : p !== undefined}
                onClick={() => setOpen(i)}>{p === undefined ? "…" : g.options[p]}</button>
            );
          })}
        </p>
      </div>
      {!done && (
        <div className="gap-sheet"><div>
          {!exam && last !== null && <p className="why" role="status" data-ok={picked[last] === item.gaps[last].answer}><b>{picked[last] === item.gaps[last].answer ? "Bien. " : <>Era <span lang="it">{item.gaps[last].options[item.gaps[last].answer]}</span>. </>}</b>{item.gaps[last].why_es}</p>}
          <p className="eyebrow">Hueco {open + 1} de {n}</p>
          <ul className="options gap-options" aria-label={`Opciones del hueco ${open + 1}`}>
            {item.gaps[open].options.map((o, k) => (
              <li key={`${open}-${k}`}><button type="button" lang="it" aria-pressed={exam ? picked[open] === k : undefined} onClick={() => choose(open, k)}>{o}</button></li>
            ))}
          </ul>
          {exam && full && <><p><small>Puedes tocar cualquier hueco y cambiarlo antes de entregar.</small></p><button type="button" className="primary block" onClick={() => setSent(true)}>Comprobar</button></>}
        </div></div>
      )}
      {done && (
        <Feedback ok={passed} lang="es"
          title={passed ? (right < n ? "Aprobado" : undefined) : "Todavía no alcanza"}
          answer={<>{right} de {n} huecos. {passed ? "" : `Se aprueba con ${Math.ceil((item.pass_ratio ?? PASS) * n - 1e-9)}.`}</>}
          extra={<>
            {right < n && <ul>{item.gaps.map((g, i) => (picked[i] === g.answer ? null : <li key={i}>Hueco {i + 1}: <b lang="it">{g.options[g.answer]}</b>. {g.why_es}</li>))}</ul>}
            <details><summary>Ver la traducción</summary><p>{item.translation_es}</p></details>
          </>}
          onContinue={() => onAnswer(passed)} />
      )}
    </div>
  );
}
