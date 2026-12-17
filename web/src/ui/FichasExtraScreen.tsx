import data from "../content/hablado.json";

/** «Fichas útiles»: la regla de género de los cognados y las muletillas del italiano hablado (plan de mejoras 4.5 y 4.10; diagnóstico F-8, F-11). */
export function FichasExtraScreen() {
  return (
    <main>
      <div className="top"><h1>Fichas útiles</h1><a className="tap" href="#/practicar">Volver</a></div>
      {data.fichas.map((f) => (
        <section key={f.id} aria-label={f.titulo}>
          <h2>{f.titulo}</h2>
          <p>{f.intro}</p>
          <dl>
            {f.puntos.map(([k, v]) => <div key={k}><dt lang="it"><strong>{k}</strong></dt><dd>{v}</dd></div>)}
          </dl>
          <p className="note"><small>{f.consejo}</small></p>
        </section>
      ))}
      <p><small>{data.nota}</small></p>
    </main>
  );
}
