import { useEffect, useState } from "react";
import { BELOW_A1, MAX_POINTS, SKILLS as ALL } from "../state/nivel";
import { localDate, type LevelRecord, type Store, type UnitProgress } from "../state/store";

const LEVELS = ["—", BELOW_A1, "A1", "A2", "B1", "B2"] as const;
const DAY = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });
const SKILLS = ALL.map((s) => [s.id, s.label] as const);
const scoresOf = (r: LevelRecord) => Object.entries(r.scores ?? {}).map(([level, s]) => `${level}, ${Object.entries(s).map(([k, v]) => `${(SKILLS.find(([x]) => x === k)?.[1] ?? k).toLowerCase()} ${String(v).replace(".", ",")} de ${MAX_POINTS}`).join(", ")}`).join("; ");

/** Anotar a mano un resultado (otro examen, o lo que evaluó un profesor) y el historial. Más reciente primero. */
export function MiNivel({ store, now = new Date(), onSaved }: { store: Store; now?: Date; onSaved?: () => void }) {
  const [exams, setExams] = useState<{ level: string; last: NonNullable<UnitProgress["lastExam"]> }[]>([]);
  const [records, setRecords] = useState<LevelRecord[] | null>(null);
  const [examen, setExamen] = useState("CILS A2");
  const [date, setDate] = useState(localDate(now));
  const [skills, setSkills] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false), [missing, setMissing] = useState(false);

  const load = () => store.allLevels().then((all) => setRecords([...all].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))));
  useEffect(() => { void load(); void store.allUnits().then((us) => setExams(us.flatMap((u) => (u.unitId.startsWith("hito:") && u.lastExam ? [{ level: u.unitId.slice(5), last: u.lastExam }] : [])))); }, [store]);

  const save = async () => {
    const given = Object.fromEntries(Object.entries(skills).filter(([, v]) => v && v !== "—"));
    setMissing(!Object.keys(given).length || !examen.trim());
    if (!Object.keys(given).length || !examen.trim()) { setSaved(false); return; }
    await store.putLevel({ id: `oficial-${date}-${Date.now()}`, date, kind: "oficial", examen: examen.trim(), skills: given });
    setSkills({});
    setSaved(true);
    void load();
    onSaved?.();
  };

  return (
    <section aria-label="Anotar e historial">
      <h2>Anotar e historial</h2>
      <p className="muted">Anota aquí tu escritura y tu habla cuando alguien las evalúe, o el resultado de otro examen oficial.</p>

      <details className="card" style={{ marginBottom: 12 }}><summary>Anotar escritura, habla u otro examen</summary>
        <label style={{ display: "block", marginBottom: 8 }}>Examen
          <input value={examen} onChange={(e) => setExamen(e.target.value)} style={{ display: "block", width: "100%", minHeight: 44 }} />
        </label>
        <label style={{ display: "block", marginBottom: 8 }}>Fecha
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ display: "block", width: "100%", minHeight: 44 }} />
        </label>
        {SKILLS.map(([key, label]) => (
          <label key={key} style={{ display: "block", marginBottom: 8 }}>{label}
            <select aria-label={label} value={skills[key] ?? "—"} onChange={(e) => setSkills({ ...skills, [key]: e.target.value })} style={{ display: "block", width: "100%", minHeight: 44 }}>
              {LEVELS.map((l) => <option key={l} value={l}>{l === "—" ? "Sin anotar" : l}</option>)}
            </select>
          </label>
        ))}
        <button type="button" className="primary block" onClick={() => void save()}>Guardar resultado</button>
        {missing && <p role="status" style={{ marginTop: 10 }}>Falta algo: escribe el nombre del examen y elige el nivel de al menos una habilidad.</p>}
        {saved && <p className="muted" role="status">Guardado.</p>}
      </details>

      {exams.length > 0 && <ul>{exams.map(({ level, last }) => <li key={level}><strong>{DAY(localDate(new Date(last.at)))}</strong> · {Math.round(last.total * 100)} %, {last.passed ? "aprobado" : "no aprobado"}<br /><a className="tap" href={`#/hito/${level}`}>Ensayo final {level} de la app</a></li>)}</ul>}
      {records === null || (records.length === 0 && exams.length > 0) ? null : records.length === 0 ? <p className="muted">Todavía no hay resultados.</p> : (
        <ul>
          {records.map((r) => (
            <li key={r.id}>
              <strong>{DAY(r.date)}</strong> · {r.kind === "oficial"
                ? `${r.examen ?? "Examen"}: ${r.scores ? scoresOf(r) : Object.entries(r.skills ?? {}).map(([k, v]) => `${SKILLS.find(([s]) => s === k)?.[1] ?? k} ${v}`).join(" · ")}`
                : r.lessons ? `Prueba corta${r.scope === "examen" ? " de tu examen" : ""}: ${r.lessons.sabe} ${r.lessons.sabe === 1 ? "lección sabida" : "lecciones sabidas"}, ${r.lessons.por_estudiar} por estudiar`
                : `«Qué sabes y qué no»: ${r.modules?.sabe ?? 0} ${r.modules?.sabe === 1 ? "módulo sabido" : "módulos sabidos"}, ${r.modules?.a_medias ?? 0} a medias, ${r.modules?.por_estudiar ?? 0} por estudiar`}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
