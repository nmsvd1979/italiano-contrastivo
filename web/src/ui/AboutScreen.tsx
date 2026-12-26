import { useState } from "react";
import type { Manifest, PackSentence, Reading } from "../content/load";
import type { WordCard } from "../state/wordLesson";

const REVIEWER: Record<string, string> = { me: "revisadas por ti (sin conocimientos de italiano)", "llm-audit": "auditadas por IA" };

export function AboutScreen({ manifest, sentences, readings = [], words = {} }: { manifest: Manifest; sentences: PackSentence[]; readings?: Reading[]; words?: Record<string, WordCard> }) {
  const examples = Object.entries(words).filter(([, c]) => c.it);
  const proposed = Math.round(sentences.reduce((n, s) => n + (s.alt_ia?.length ?? 0), 0) / 100) * 100;   // contadas: escritas a mano se quedaron en 4.000 cuando ya eran 12.300
  const [open, setOpen] = useState(false);   // la lista completa (miles de enlaces) solo se dibuja al abrirla
  return (
    <main>
      <p><a className="tap" href="#/progreso" style={{ textDecoration: "none" }}>‹ Progreso</a></p>
      <h1>Cómo se revisó este contenido</h1>
      <p>El contenido fue revisado con ayuda de IA y por una persona que no sabe italiano: sin validación de nativos. Puede haber errores.</p>
      <ul>
        {Object.entries(manifest.reviewers).map(([who, n]) => (
          <li key={who}>{n} oraciones {REVIEWER[who] ?? `revisadas por ${who}`}</li>
        ))}
      </ul>
      <p>Algunas oraciones tienen la traducción al español generada por IA (se marcan «traducción de IA»).</p>
      <p>En «Escribe en italiano» se aceptan otras traducciones además de la guardada: las de Tatoeba (escritas por personas) y {proposed ? `unas ${proposed.toLocaleString("es")}` : "otras"} que propuso una IA (Claude). La mayoría las leyó después otra IA; el resto, no. Ninguna la revisó un hablante nativo: solo sirven para no marcarte mal una respuesta válida, no se enseñan.</p>
      <h2>Voces</h2>
      <p>Las oraciones se escuchan con una voz sintética: Piper «it_IT-serena-high» (datos de entrenamiento CC BY 4.0), generada automáticamente; no es una persona. En los diálogos, una segunda voz sintética (Piper «it_IT-paola-medium», CC0) hace de interlocutor; ambas son voces femeninas, así que se distinguen poco.</p>
      <p>Algunas palabras sueltas usan grabaciones de hablantes nativos de Lingua Libre (CC BY-SA 4.0). Si falta el clip, suena la voz del sistema. Licencias y hablantes: <a href={`${import.meta.env.BASE_URL ?? "./"}audio/ATTRIBUZIONI-audio.md`}>Atribuciones de audio</a>.</p>
      <p>Unas 600 frases suenan con <strong>voz humana</strong>: grabaciones de Tatoeba del usuario NM1 (CC BY 4.0), recomprimidas para la app. Se usan en el dictado con voz humana de cada módulo y, cuando el texto coincide, en lugar de la voz sintética. No sabemos si NM1 es hablante nativo. Otras 10 frases suenan con voces de voluntarios de Common Voice (CC0), que tampoco están verificadas como nativas. Lista completa: <a href={`${import.meta.env.BASE_URL ?? "./"}audio/ATTRIBUZIONI-voz-humana.md`}>Atribuciones de la voz humana</a>.</p>
      <h2>Atribuciones</h2>
      <p>Las oraciones provienen de Tatoeba (tatoeba.org) bajo la licencia CC BY 2.0 FR.</p>
      <p>El italiano va en la letra Literata (The Literata Project Authors) el español en Atkinson Hyperlegible Next (Braille Institute of America) y los títulos en Archivo (The Archivo Project Authors), las tres bajo la licencia SIL Open Font License 1.1: <a href={`${import.meta.env.BASE_URL ?? "./"}fonts/Literata-OFL.txt`}>licencia de Literata</a>, <a href={`${import.meta.env.BASE_URL ?? "./"}fonts/Atkinson-OFL.txt`}>licencia de Atkinson</a> y <a href={`${import.meta.env.BASE_URL ?? "./"}fonts/Archivo-OFL.txt`}>licencia de Archivo</a>.</p>
      {readings.length > 0 && (
        <>
          <h2>Lecturas y diálogos</h2>
          <p>Los textos italianos de las lecturas son de libros abiertos (licencias CC BY y CC BY-NC). La traducción al español es de IA y no fue revisada por un nativo; las preguntas están escritas en español.</p>
          <details className="how"><summary>Los {readings.filter((r) => !r.authored).length} textos de libros abiertos (fuente y licencia)</summary>
          <ul className="attributions">
            {readings.filter((r) => !r.authored).map((r) => (
              <li key={r.id}>«{r.title}» — <a href={r.source.url}>{r.source.book}</a>, {r.source.authors} ({r.source.license})</li>
            ))}
          </ul>
          </details>
          {readings.some((r) => r.authored) && (
            <>
              <h3>Textos escritos por la IA</h3>
              <p>Cuando no se encontró una fuente abierta (por ejemplo, el bar con caja, la tienda, el tiempo, los mensajes, el menú o el horario), los textos los <strong>escribió la IA (Claude)</strong> a pedido tuyo, con italiano simple y apoyándose en frases de libros abiertos. No son de un libro y <strong>no los revisó un hablante nativo</strong>: pueden tener errores o sonar poco naturales.</p>
              <details className="how"><summary>Los {readings.filter((r) => r.authored).length} textos escritos por la IA</summary>
              <ul className="attributions">
                {readings.filter((r) => r.authored).map((r) => <li key={r.id}>«{r.title}»</li>)}
              </ul>
              </details>
            </>
          )}
        </>
      )}
      <details className="how" onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
        <summary>Las {sentences.length} oraciones, una por una (autor y enlace)</summary>
        {open && (
          <ul className="attributions">
            {sentences.map((s) => (
              <li key={s.id}>
                «{s.it}» — {s.source === "authored" ? "oración escrita por la IA para esta app (no es de Tatoeba ni de un libro; no la revisó un nativo)" : <>autor del italiano: {s.author}
                {s.translation_kind === "llm" ? "; traducción de IA" : `; traducción: ${s.es_author}`}</>}
                {s.source_id && <> · <a href={`https://tatoeba.org/es/sentences/show/${s.source_id}`}>ver en Tatoeba</a></>}
              </li>
            ))}
          </ul>
        )}
      </details>
      {examples.length > 0 && (
        <details className="how">
          <summary>Las {examples.length} frases de ejemplo de las tarjetas de palabras</summary>
          <p>{examples.filter(([, c]) => c.by).length} son de Tatoeba. Las otras {examples.filter(([, c]) => !c.by).length} las escribió la IA y no las revisó un hablante nativo.</p>
          <ul className="attributions">
            {examples.map(([form, c]) => (
              <li key={form}>
                «{c.it}» — {c.by ? <>Tatoeba, autores (italiano, español): {c.by} · <a href={`https://tatoeba.org/es/sentences/show/${c.id}`}>ver en Tatoeba</a></> : "escrita por la IA"}
              </li>
            ))}
          </ul>
        </details>
      )}
    </main>
  );
}
