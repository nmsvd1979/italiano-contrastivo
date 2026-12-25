import { useEffect, useState } from "react";
import type { Lexeme } from "../../content/load";
import { askGloss, falseFriendNote, GENDER_NOTE, withArticle } from "../../state/words";
import { gradeWord, type WordGrade } from "../../state/write";
import { distance } from "../../state/equivalents";
import { isItalian } from "../../state/lexicon";
import { Feedback } from "../kit/Feedback";

const MESSAGE: Record<WordGrade["result"], string> = {
  ok: "", sin_articulo: "Te faltó el artículo: en italiano el sustantivo se aprende con él.", acento: "Casi: revisa el acento.", sinonimo: "También se dice así. Aquí repasas la palabra de la lección.",
  articulo: "La palabra es esa, pero el artículo no: ojo con el género (no siempre coincide con el español).", wrong: "",
};

/** ¿Puede ser otra palabra válida? No si no es italiano («zzz») ni si es la misma mal escrita («grazzie»): ahí la app ya sabe cuál es el error. */
const maybeOther = (said: string, expected: string): boolean => {
  const words = said.toLowerCase().replace(/’/g, "'").split(/[^\p{L}']+/u).flatMap((w) => w.split("'")).filter(Boolean);
  return words.length > 0 && words.every(isItalian) && distance(said.trim().toLowerCase(), expected.toLowerCase()) > 2;
};

/**
 * Repaso de una palabra en dirección español → italiano: ves la glosa y escribes la palabra con su artículo. Recordar (producir) fija más que
 * reconocer; por eso no se muestra la palabra italiana antes. Si tu respuesta es otra palabra válida (sinónimo), lo declaras tú.
 */
export function WordRecall({ lexeme, onRate, onChecked }: { /** La nota que ya tiene al corregirla, por si se sale sin «Continuar». */ onChecked?: (rating: 1 | 2 | 3) => void; lexeme: Lexeme & { gdiv?: boolean; ff?: boolean }; onRate: (rating: 1 | 2 | 3) => void }) {
  const [value, setValue] = useState("");
  const [graded, setGraded] = useState<WordGrade | null>(null);
  const [override, setOverride] = useState(false);
  const rating = override ? 3 : graded?.rating ?? 1, same = graded?.result === "sinonimo";   // otra palabra que significa lo mismo no es un error: ✓, y se recuerda la de la lección
  const other = graded?.result === "wrong" && maybeOther(value, graded.expected);
  useEffect(() => { if (graded) onChecked?.(rating); }, [graded, rating]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="item">
      <div className="ask"><p className="eyebrow">Escribe en italiano</p><p className="es">{askGloss(lexeme.gloss_es)}</p></div>
      <input lang="it" aria-label="Tu respuesta" value={value} disabled={graded !== null} autoCapitalize="off" autoCorrect="off" spellCheck={false} style={{ width: "100%" }}
        onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && value.trim() && !graded) setGraded(gradeWord(value, lexeme.form, lexeme.art)); }} />
      {graded === null ? (
        <div className="actions-bottom"><button type="button" className="primary block" disabled={!value.trim()} onClick={() => setGraded(gradeWord(value, lexeme.form, lexeme.art))}>Comprobar</button></div>
      ) : (
        <Feedback ok={rating === 3 || same} title={same ? "También se dice así" : rating === 2 ? "Casi" : undefined} answer={<span>{graded.expected}</span>} said={rating === 3 || same ? undefined : value} right={graded.expected}
          why={override ? undefined : MESSAGE[graded.result] || undefined}
          speak={lexeme.form} es={lexeme.gloss_es}
          extra={<>
            {same && <p className="why">«{value.trim()}» también vale. Aquí repasas la palabra de la lección: <span lang="it">{graded.expected}</span>.</p>}
            {lexeme.gdiv && <p><small>{GENDER_NOTE}</small></p>}
            {lexeme.ff && <p><small>{falseFriendNote(lexeme.form, lexeme.gloss_es)}</small></p>}
            {other && !override && (
              <p><button type="button" onClick={() => setOverride(true)}>Mi respuesta también es válida (otra palabra)</button></p>)}
          </>}
          onContinue={() => onRate(rating)} />
      )}
    </div>
  );
}
