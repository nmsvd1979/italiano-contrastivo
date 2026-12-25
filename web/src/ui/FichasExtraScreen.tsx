import data from "../content/hablado.json";
import { Icon } from "./kit/Icon";
import { usePlayer } from "../audio/AudioContext";

type Punto = { it?: string; es?: string; explica: string; ejemplos?: string[][] };

/**
 * «Fichas útiles»: la regla de género de los cognados y las muletillas del italiano hablado (plan de mejoras 4.5 y 4.10; diagnóstico F-8, F-11).
 * Los ejemplos van aparte, con la letra del italiano, su traducción y su audio (docs/loop/ronda-16-disenador.md, menor 7).
 */
export function FichasExtraScreen() {
  const player = usePlayer();
  return (
    <main>
      <p><a className="tap" href="#/practicar" style={{ textDecoration: "none" }}>‹ Práctica extra</a></p>
      <h1>Fichas útiles</h1>
      {data.fichas.map((f) => (
        <details key={f.id} className="ficha" aria-label={f.titulo}>
          <summary><h2>{f.titulo}</h2></summary>
          <p>{f.intro}</p>
          <dl>
            {(f.puntos as Punto[]).map((p) => (
              <div key={p.it ?? p.es}>
                <dt lang={p.it ? "it" : undefined}><strong>{p.it ?? p.es}</strong></dt>
                <dd>{p.explica}
                  {p.ejemplos && (
                    <ul className="fichaex">
                      {p.ejemplos.map(([it, es]) => (
                        <li key={it}><button type="button" className="mini" aria-label={`Escuchar: ${it}`} onClick={() => void player(it)}><Icon name="voz" /></button><span><span lang="it">{it}</span><small>{es}</small></span></li>
                      ))}
                    </ul>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <p className="note"><small>{f.consejo}</small></p>
        </details>
      ))}
      <p><small>{data.nota} El audio es sintético.</small></p>
    </main>
  );
}
