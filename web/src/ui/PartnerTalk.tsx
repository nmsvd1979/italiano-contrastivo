import { useState } from "react";
import type { CourseModule } from "../content/load";
import { fixCard, fixFor } from "../state/fixes";
import { parejaKey, parejaMissions } from "../state/modules";
import { finishPareja } from "../state/progress";
import type { Store, UnitProgress } from "../state/store";

/**
 * «Para hablar con tu pareja»: misiones cortas de conversación con lo que enseña el módulo. Opcional: no abre ni cierra nada y no se mide
 * en minutos. Si te corrigen algo, lo anotas y entra al repaso (como las correcciones de escritura).
 */
export function PartnerTalk({ module, store, done, doneUnits }: { module: CourseModule; store: Store; done: UnitProgress["done"]; /** Lecciones del módulo ya terminadas: solo se proponen las misiones de lo que ya se enseñó. */ doneUnits?: number }) {
  const missions = parejaMissions(module, doneUnits);
  const [marked, setMarked] = useState<Set<number>>(() => new Set(missions.map((_, k) => k).filter((k) => done[parejaKey(k)])));
  const [wrong, setWrong] = useState("");
  const [right, setRight] = useState("");
  const [msg, setMsg] = useState("");
  const mark = async (k: number) => { await finishPareja(store, module.id, k, new Date()); setMarked((s) => new Set(s).add(k)); };
  const save = async () => {
    const fix = wrong.trim() && right.trim() ? fixFor(wrong.trim(), right.trim()) : null;
    if (!fix) { setMsg(wrong.trim() && right.trim() ? "Las dos frases son iguales: no hay nada que repasar." : "Escribe las dos frases."); return; }
    const card = fixCard(fix, new Date());
    if ((await store.allCards()).some((c) => c.id === card.id)) { setMsg("Esa corrección ya estaba en tu repaso."); return; }
    await store.putCard(card);
    setWrong(""); setRight("");
    setMsg("Guardada: te la preguntaremos en el repaso.");
  };
  return (
    <details className="how">
      <summary>Para hablar con tu pareja (opcional)</summary>
      <p><small>Cuando tengan un rato, prueba en italiano algo de esto. No abre ni cierra nada y no se mide: es para usar de verdad lo del módulo.</small></p>
      <ul className="pareja">
        {missions.map((t, k) => (
          <li key={t}>
            <span>{t}</span>
            {marked.has(k)
              ? <button type="button" className="level" disabled>Hecho ✓</button>
              : <button type="button" className="level" onClick={() => void mark(k)}>Lo hice</button>}
          </li>
        ))}
      </ul>
      <p><strong>¿Te corrigió algo?</strong> <small>Anótalo y entra a tu repaso. La app no comprueba si la corrección es correcta.</small></p>
      <p><label htmlFor="pareja-wrong">Lo que dije</label><br /><input id="pareja-wrong" lang="it" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={wrong} onChange={(e) => setWrong(e.target.value)} /></p>
      <p><label htmlFor="pareja-right">Cómo se dice</label><br /><input id="pareja-right" lang="it" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={right} onChange={(e) => setRight(e.target.value)} /></p>
      <p><button type="button" onClick={() => void save()}>Mandar al repaso</button></p>
      {msg && <p role="status"><small>{msg}</small></p>}
    </details>
  );
}
