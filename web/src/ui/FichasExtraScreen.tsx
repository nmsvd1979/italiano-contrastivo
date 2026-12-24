import data from "../content/hablado.json";

/** «Fichas útiles»: la regla de género de los cognados y las muletillas del italiano hablado (plan de mejoras 4.5 y 4.10; diagnóstico F-8, F-11). */
export function FichasExtraScreen() {
  return (
    <main>
      <p><a className="tap" href="#/practicar" style={{ textDecoration: "none" }}>‹ Práctica extra</a></p>
      <h1>Fichas útiles</h1>
      {data.fichas.map((f) => (
        <details key={f.id} className="ficha" aria-label={f.titulo}>
          <summary><h2>{f.titulo}</h2></summary>
          <p>{f.intro}</p>
          <dl>
            {f.puntos.map(([k, v]) => <div key={k}><dt lang="it"><strong>{k}</strong></dt><dd>{v}</dd></div>)}
          </dl>
          <p className="note"><small>{f.consejo}</small></p>
        </details>
      ))}
      <p><small>{data.nota}</small></p>
    </main>
  );
}
