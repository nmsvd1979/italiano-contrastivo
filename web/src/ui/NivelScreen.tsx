import { useEffect, useMemo, useState } from "react";
import type { ContentPack } from "../content/load";
import { CHECK_PER_UNIT } from "../state/diagnostico";
import { moduleViews } from "../state/modules";
import { CORE, coveredLevel, LEVEL_ORDER, MAX_POINTS, nivelName, type Nivel, nivelOf, nivelText, PASS_POINTS, planIsNormal, readExamCode, SKILLS, topicsToCheck } from "../state/nivel";
import { leaveLevel } from "../state/progress";
import { type LevelRecord, localDate, type Store, type UnitProgress } from "../state/store";
import { Loading } from "./kit/EmptyState";
import { MiNivel } from "./MiNivel";

type Data = { units: UnitProgress[]; levels: LevelRecord[] };
const pts = (n: number) => String(n).replace(".", ",");
const Back = ({ href, children }: { href: string; children: string }) => <p><a className="tap" href={href} style={{ textDecoration: "none" }}>‹ {children}</a></p>;

/** «Mi nivel»: el examen de muestra (fuera de la app) dice el nivel; aquí se pega su código, se ve el resultado y qué hacer con él. */
export function NivelScreen({ pack, store, view }: { pack: ContentPack; store: Store; view?: string }) {
  const [data, setData] = useState<Data | null>(null);
  const load = () => Promise.all([store.allUnits(), store.allLevels()]).then(([units, levels]) => setData({ units, levels }));
  useEffect(() => { void load(); }, [store, view]);
  const nivel = useMemo(() => (data ? nivelOf(data.levels) : null), [data]);
  if (!data) return <Loading />;
  if (view === "pegar") return <Paste store={store} />;
  if (view === "hacer" && nivel) return <Todo pack={pack} store={store} data={data} nivel={nivel} reload={() => void load()} />;
  return <Home store={store} nivel={nivel} onSaved={() => void load()} />;
}

function Home({ store, nivel, onSaved }: { store: Store; nivel: Nivel | null; onSaved: () => void }) {
  return (
    <main className="plain">
      <Back href="#/progreso">Progreso</Back>
      <h1>Mi nivel</h1>
      {nivel ? <Result nivel={nivel} /> : (
        <>
          <p>Todavía sin medir. La app funciona igual; medirte sirve para saber qué reforzar.</p>
          <h2>Cómo medirte</h2>
          <ol className="nlist">
            <li><b>Haz el examen en tu Mac</b><small>Abre «prueba-de-nivel» en la biblioteca del proyecto. Es un CILS oficial de muestra: parte por A1 y, si lo apruebas, haz A2. En A1, lectura, escucha y gramática toman unos 90 minutos.</small></li>
            <li><b>Copia el código del resultado</b><small>Aparece al terminar. Lleva tus puntajes y los temas que fallaste.</small></li>
            <li><b>Pégalo aquí</b><small>La app te dice qué comprobar y ajusta tu plan.</small></li>
          </ol>
        </>
      )}
      <details className="how"><summary>Qué mide cada prueba</summary>
        <p><b>El examen de muestra</b> dice tu nivel, habilidad por habilidad.</p>
        <p><b>La prueba corta de cada módulo</b> dice qué lecciones ya sabes. No dice tu nivel.</p>
        <p><b>El ensayo final de la app</b>, al terminar los módulos, dice si estás listo para medirte.</p>
      </details>
      {nivel && <p><a className="tap" href="#/nivel/pegar">Pegar otro resultado</a></p>}
      <MiNivel store={store} onSaved={onSaved} />
      <div className="actions-bottom above-tabs">{nivel ? <a className="button primary block" href="#/nivel/hacer">Ver qué hacer ahora</a> : <a className="button primary block" href="#/nivel/pegar">Pegar mi resultado</a>}</div>
    </main>
  );
}

function Result({ nivel }: { nivel: Nivel }) {
  const { title, text } = nivelText(nivel);
  const levels = LEVEL_ORDER.filter((l) => SKILLS.some((s) => nivel.skills[s.id]?.points[l] !== undefined));
  return (
    <section aria-label="Tu resultado">
      <p className="lvl"><b data-long={nivel.general.level ? undefined : true}>{nivelName(nivel)}</b>{nivel.partial && <span>nivel parcial</span>}</p>
      <h2>{title}</h2>
      <p>{text}</p>
      <table className="skills">
        <thead><tr><th scope="col">Habilidad</th>{levels.length ? levels.map((l) => <th key={l} scope="col">Examen {l}</th>) : <th scope="col">Nivel</th>}</tr></thead>
        <tbody>
          {SKILLS.map(({ id, label }) => {
            const s = nivel.skills[id], scored = s && Object.keys(s.points).length > 0;
            return (
              <tr key={id}><th scope="row">{label}</th>
                {!scored ? <td colSpan={Math.max(1, levels.length)} data-ok={s ? undefined : "none"}>{s ? s.level ?? `Aún no ${s.below}` : CORE.includes(id) ? "Sin medir" : "Sin evaluar"}</td>
                  : levels.map((l) => { const p = s.points[l]; return p === undefined ? <td key={l} data-ok="none">Sin hacer</td> : <td key={l} data-ok={p >= PASS_POINTS}>{pts(p)} de {MAX_POINTS}<b>{p >= PASS_POINTS ? "Aprobado" : "No aprobado"}</b></td>; })}
              </tr>
            );
          })}
        </tbody>
      </table>
      <details className="how"><summary>Cómo se decide tu nivel</summary>
        <p>Tu nivel es el de tu habilidad más baja, porque el examen CILS pide aprobar cada una por separado, con {PASS_POINTS} de {MAX_POINTS} en A1 y A2.</p>
        <p>Es parcial hasta que alguien evalúe tu escritura y tu habla. Es un examen de muestra: orienta, no certifica.</p>
      </details>
    </section>
  );
}

function Paste({ store }: { store: Store }) {
  const [text, setText] = useState(""), [error, setError] = useState<string | null>(null);
  const read = async () => {
    const r = readExamCode(text), now = new Date();
    if (!r.ok) { setError(r.error); return; }
    try {
      // El mismo código pegado dos veces es el mismo examen: no se guarda otra vez.
      const same = (await store.allLevels()).some((l) => l.scores && JSON.stringify([l.scores, l.topics ?? {}]) === JSON.stringify([r.exam.scores, r.exam.topics ?? {}]));
      if (!same) await store.putLevel({ id: `oficial-${now.toISOString()}`, date: localDate(now), kind: "oficial", examen: `CILS ${Object.keys(r.exam.scores!).join(" y ")} de muestra`, ...r.exam });
      window.location.hash = "#/nivel";
    } catch { setError("No se pudo guardar en este dispositivo. Inténtalo de nuevo."); }
  };
  return (
    <main className="plain">
      <Back href="#/nivel">Mi nivel</Back>
      <h1>Pega tu resultado</h1>
      <label htmlFor="codigo">Código del examen</label>
      <textarea id="codigo" rows={4} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} placeholder="Empieza con ITA" value={text} onChange={(e) => { setText(e.target.value); setError(null); }} aria-invalid={!!error} aria-describedby={error ? "codigo-error" : undefined} />
      {error && <p id="codigo-error" role="alert" className="alert">{error}</p>}
      <p className="legend">El código no lleva tu nombre ni las preguntas del examen.</p>
      <div className="actions-bottom above-tabs"><button type="button" className="primary block" onClick={() => void read()}>Leer resultado</button></div>
    </main>
  );
}

function Todo({ pack, store, data, nivel, reload }: { pack: ContentPack; store: Store; data: Data; nivel: Nivel; reload: () => void }) {
  const [error, setError] = useState(false);
  const views = useMemo(() => moduleViews(pack.course, data.units, false), [pack, data]);
  const reached = useMemo(() => new Set(views.modules.filter((m) => m.state !== "locked").flatMap((m) => m.module.units)), [views]);
  const { check, later, words } = topicsToCheck(nivel, pack.course, data.units, reached);
  const lessons = [...new Set(check.flatMap((c) => c.units))];
  const waiting = views.units.filter((u) => u.progress.wanted);
  const normal = planIsNormal(nivel.id);
  // Tu examen cubre un nivel que en la app tienes a medias: puedes pasar al siguiente sin repetirlo (solo si la app tiene un nivel siguiente).
  const covered = coveredLevel(nivel), levels = pack.course.levels.map((l) => l.id).filter((l) => views.modules.some((m) => m.module.level === l));
  const open = views.modules.filter((m) => m.state !== "completed");
  const here = levels.find((l) => covered && LEVEL_ORDER.indexOf(l) <= LEVEL_ORDER.indexOf(covered) && levels.indexOf(l) < levels.length - 1 && open.some((m) => m.module.level === l && !m.aside));
  const following = here && levels[levels.indexOf(here) + 1];
  const left = levels.filter((l) => open.some((m) => m.module.level === l && m.aside));
  const gap = covered ? open.find((m) => LEVEL_ORDER.indexOf(m.module.level) <= LEVEL_ORDER.indexOf(covered) && m.units.some((u) => !u.progress.completed)) : undefined;
  const leave = (level: string, on: boolean) => leaveLevel(store, pack.course, level, on, new Date()).then(reload, () => setError(true));
  const nothing = !check.length && !waiting.length && !nivel.weak.length && !here && !left.length && !gap;
  return (
    <main className="plain">
      <Back href="#/nivel">Mi nivel</Back>
      <h1>Qué hacer ahora</h1>
      {error && <p role="alert" className="alert">No se pudo guardar en este dispositivo. Inténtalo de nuevo.</p>}
      {here && following && (
        <section aria-label={`Seguir en ${following}`}>
          <h2>Seguir en {following}</h2>
          <p>Tu examen ya cubre {here}. Puedes pasar a {following} sin terminar los módulos de {here}: sus lecciones quedan abiertas para cuando quieras.</p>
          <button type="button" className="block" onClick={() => void leave(here, true)}>Seguir en {following}</button>
        </section>
      )}
      {left.map((l) => (
        <section key={l} aria-label={`Módulos de ${l}`}>
          <h2>Dejaste {l} atrás</h2>
          <p>Tu plan sigue en el nivel siguiente. Las lecciones de {l} están abiertas en <a href="#/ruta">Todo el camino</a>.</p>
          <button type="button" className="block" onClick={() => void leave(l, false)}>Volver a los módulos de {l}</button>
        </section>
      ))}
      {check.length > 0 && (
        <section aria-label="Lecciones por comprobar">
          <h2>Comprobar {lessons.length} {lessons.length === 1 ? "lección" : "lecciones"}</h2>
          <p>Un error puede ser un descuido. Son {CHECK_PER_UNIT} preguntas por lección.</p>
          <ul className="nlist">{check.map((c) => <li key={c.topic}><b>{c.label}</b><small>{c.failed === c.total ? `Fallaste ${c.failed === 1 ? "la única pregunta" : `las ${c.total}`}` : `Fallaste ${c.failed} de ${c.total}`}. {c.units.length === 1 ? "Lección" : "Lecciones"}: {c.units.map((u) => u.title).join("; ")}.</small></li>)}</ul>
        </section>
      )}
      {waiting.length > 0 && (
        <section aria-label="Lecciones que entran primero">
          <h2>{waiting.length === 1 ? "Entra" : "Entran"} primero en tu plan</h2>
          <ul className="nlist">{waiting.map((u) => <li key={u.unit.id}><a className="tap" href={`#/unidad/${u.unit.id}`}>{u.unit.title}</a></li>)}</ul>
        </section>
      )}
      {(nivel.weak.length > 0 || words) && (
        <section aria-label="Reforzar">
          <h2>Reforzar</h2>
          <ul className="nlist">
            {nivel.weak.map((w) => <li key={w.skill}><b>{SKILLS.find((s) => s.id === w.skill)!.label}</b><small>{w.points !== undefined ? `${pts(w.points)} de ${MAX_POINTS} en ${w.level}. ` : ""}Tu plan le suma una sesión corta los días con lección.</small></li>)}
            {words && <li><b>Palabras</b><small>Fallaste {words[0]} de {words[1]} que no son de una lección concreta. Leer y oír más es lo que ayuda.</small></li>}
          </ul>
        </section>
      )}
      {later.length > 0 && <p>También fallaste temas que el curso te enseñará más adelante: {[...new Set(later)].map((u) => u.title).join("; ")}. No hace falta adelantarlos.</p>}
      {gap && <section aria-label="Buscar vacíos"><h2>Buscar vacíos</h2><p>El examen no pregunta todo. Con una prueba corta por módulo encuentras lo que todavía no sabes.</p><p><a className="tap" href={`#/ubicacion/${gap.module.id}`}>Empezar por: {gap.module.title}</a></p></section>}
      {nivel.missing.length > 0 && <section aria-label="Falta medir"><h2>Falta medir</h2><ul className="nlist"><li><b>{SKILLS.filter((s) => nivel.missing.includes(s.id)).map((s, i) => (i ? s.label.toLowerCase() : s.label)).join(", ")}</b><small>{nivel.missing.some((s) => CORE.includes(s)) ? "Termina el examen en tu Mac. " : ""}{nivel.missing.some((s) => !CORE.includes(s)) ? "Escritura y habla las evalúa una persona, mejor un profesor. Después las anotas en Mi nivel." : ""}</small></li></ul></section>}
      {nothing && <p>No hay nada que corregir por ahora. Sigue tu camino.</p>}
      {normal && <p className="note"><small>Estás en el plan normal, así que tu plan no usa este resultado. Puedes cambiarlo en Camino.</small></p>}
      <div className="actions-bottom above-tabs">{lessons.length ? <a className="button primary block" href="#/ubicacion/examen">Comprobar, {lessons.length * CHECK_PER_UNIT} preguntas</a> : <a className="button primary block" href="#/">Ver mi plan</a>}</div>
    </main>
  );
}

/** En Progreso: el nivel en una línea y la puerta a «Mi nivel». */
export function NivelCard({ store }: { store: Store }) {
  const [nivel, setNivel] = useState<Nivel | null | undefined>(undefined);
  useEffect(() => { void store.allLevels().then((l) => setNivel(nivelOf(l))); }, [store]);
  if (nivel === undefined) return null;
  return (
    <section aria-label="Mi nivel">
      <h2>Mi nivel</h2>
      {nivel ? <><p className="lvl"><b data-long={nivel.general.level ? undefined : true}>{nivelName(nivel)}</b>{nivel.partial && <span>nivel parcial</span>}</p><p>{nivelText(nivel).text}</p></> : <p>Sin medir. Se mide con un examen oficial de muestra, fuera de la app.</p>}
      <p><a className="tap" href="#/nivel">{nivel ? "Ver mi resultado" : "Cómo medirme"}</a></p>
    </section>
  );
}
