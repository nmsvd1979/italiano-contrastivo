import { useEffect, useState } from "react";
import type { ContentPack, Reading } from "../content/load";
import { finishFreeReading, freeReadings, readingWordCount, readSummary } from "../state/leerMas";
import type { DayProgress, Store } from "../state/store";
import { type MissedAnswer, MissedAnswers, ReadingStep } from "./ReadingStep";
import { useStrandTimer } from "./kit/useStrandTimer";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** «Leer más»: lecturas cortas y fáciles para leer sin prisa. Lo que importa es leer mucho: el contador suma las palabras de cada lectura una vez. */
export function LeerMasScreen({ pack, store }: { pack: ContentPack; store: Store }) {
  const [days, setDays] = useState<DayProgress[] | null>(null);
  useEffect(() => { void store.allDays().then(setDays); }, [store]);
  // por nivel real (un texto A2 no se mezcla entre los de A1) y, dentro del nivel, de la más corta a la más larga
  const list = [...freeReadings(pack)].sort((a, b) => a.level.localeCompare(b.level) || readingWordCount(a) - readingWordCount(b) || a.title.localeCompare(b.title));
  if (!days) return <p>Cargando…</p>;
  const done = readSummary(days), next = list.find((r) => !done.ids.has(r.id));
  return (
    <main>
      <p><a className="tap" href="#/practicar" style={{ textDecoration: "none" }}>‹ Práctica extra</a></p>
      <h1>Leer más</h1>
      <p>Lecturas cortas, por nivel y de la más corta a la más larga. Léelas sin traducir de entrada: la traducción de cada frase está si la necesitas.</p>
      {next && <p><a className="button primary block" href={`#/leer/${next.id}`}><span>{done.ids.size ? "Seguir con" : "Empezar por"} «<span lang="it">{next.title}</span>»</span></a></p>}
      <p><b>{plural(done.ids.size, "lectura terminada", "lecturas terminadas")} · {done.words.toLocaleString("es")} palabras leídas.</b></p>
      {list.length === 0 ? <p><small>Todavía no hay lecturas de este tipo en el paquete.</small></p> : (
        <ul className="library">
          {list.map((r) => (
            <li key={r.id}>
              <h3 lang="it">{r.title}{done.ids.has(r.id) ? " ✓" : ""}</h3>
              <p><small>{r.level} · {readingWordCount(r)} palabras · {plural(r.questions.length, "pregunta", "preguntas")}{r.authored ? " · IA*" : ` · Del libro «${r.source.book}» (${r.source.license})`}</small></p>
              <a className="button" href={`#/leer/${r.id}`}>{done.ids.has(r.id) ? "Volver a leer" : "Leer"}</a>
            </li>
          ))}
        </ul>
      )}
      {list.some((r) => r.authored) && <p><small>* Escritas por la IA para esta app: sin revisión de un nativo.</small></p>}
    </main>
  );
}

/** Una lectura libre: el lector de siempre (texto, audio, traducción por frase y preguntas) y, al terminar, las palabras que suma. */
export function FreeReadingScreen({ pack, store, id }: { pack: ContentPack; store: Store; id: string }) {
  const [added, setAdded] = useState<number | null>(null);
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const [lost, setLost] = useState<MissedAnswer[]>([]);
  useStrandTimer(store, "entrada", added === null);
  const reading: Reading | undefined = freeReadings(pack).find((r) => r.id === id);
  if (!reading) return <main><p>No encuentro esa lectura.</p><p><a className="button" href="#/leer">Volver a Leer más</a></p></main>;
  if (added !== null) {
    return (
      <main className="center">
        <h1>Lectura terminada</h1>
        {score[1] > 0 && <p>Respondiste bien {score[0]} de {score[1]} preguntas.</p>}
        <p>{added > 0 ? `Sumaste ${added.toLocaleString("es")} palabras leídas.` : "Ya la habías leído: releer sirve, pero no suma palabras."}</p>
        <MissedAnswers items={lost} />
        <div className="actions-bottom" style={{ gap: 10 }}>
          <a className="button primary" style={{ flex: 1 }} href="#/leer">Otra lectura</a>
          <a className="button" style={{ flex: 1 }} href="#/practicar">Práctica extra</a>
        </div>
      </main>
    );
  }
  return <main className="focus"><ReadingStep reading={reading} words={pack.readingWords} exitHref="#/leer" learnerLevel={reading.level} onFinish={(correct, total, missed) => { setScore([correct, total]); setLost(missed ?? []); void finishFreeReading(store, reading, new Date()).then(setAdded); }} /></main>;
}
