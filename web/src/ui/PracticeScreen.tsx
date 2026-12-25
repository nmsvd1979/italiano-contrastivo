import type { TodayPlan } from "../state/session";
import { formatDuration } from "../state/timing";
import type { WeakSpot } from "../state/weak";
import { Tag } from "./kit/Tag";

/** «Practicar»: todo lo que se hace fuera del orden de los módulos (repaso, hablar, escribir). */
export function PracticeScreen({ review, weak }: { review: TodayPlan["review"]; weak: WeakSpot[] }) {
  const pending = review.due + review.newAvailable;
  const available = pending + review.filler; // sin tarjetas vencidas aún hay práctica de recuperación en el repaso
  return (
    <main>
      <p><a className="tap" href="#/" style={{ textDecoration: "none" }}>‹ Hoy</a></p>
      <h1>Práctica extra</h1>
      <section aria-label="Repaso">
        <div className="top"><h2>Repaso</h2><Tag strand="foco" /></div>
        {pending > 0
          ? <p>{pending} {pending === 1 ? "tarjeta toca" : "tarjetas tocan"} hoy{review.filler > 0 && <>, más {review.filler} {review.filler === 1 ? "frase" : "frases"} de lecciones anteriores</>} · {formatDuration(review.seconds)}</p>
          : available > 0 ? <p>Práctica de recuperación de lecciones anteriores · {formatDuration(review.seconds)}</p>
          : <p>No tienes repasos pendientes ahora.</p>}
        {available > 0 && <p><a className="button primary block" href="#/repaso">Repasar</a></p>}
      </section>
      <section aria-label="Hablar">
        <div className="top"><h2>Hablar</h2><Tag strand="salida" /></div>
        <p><a className="button block" href="#/hablar">Juegos de roles, tareas y frases</a></p>
        <p><a className="button block" href="#/conversar">Conversar con la IA: charla libre sobre una situación, con tus errores explicados</a></p>
      </section>
      <section aria-label="Escribir">
        <div className="top"><h2>Escribir</h2><Tag strand="salida" /></div>
        <p><a className="button block" href="#/escribir">Reconstruir un texto y escribir el tuyo</a></p>
        <p><a className="button block" href="#/transformar">Transformar frases: otra persona, otro tiempo</a></p>
      </section>
      <section aria-label="Entrena el oído">
        <div className="top"><h2>Entrena el oído</h2><Tag strand="foco" /></div>
        <p><a className="button block" href="#/oido">Consonantes simples y dobles: nono o nonno</a></p>
        <p><a className="button block" href="#/acento">El acento que cambia: terapìa, no terápia</a></p>
      </section>
      <section aria-label="Leer más">
        <div className="top"><h2>Leer más</h2><Tag strand="entrada" /></div>
        <p><a className="button block" href="#/leer">Lecturas cortas y fáciles, con contador de palabras</a></p>
        <p><a className="button block" href="#/real">Italiano real: una propuesta para hoy</a></p>
        <p><a className="button block" href="#/biblioteca">Más italiano real: videos, podcasts y lecturas de fuera de la app</a></p>
        <p><a className="button block" href="#/verbos">Verbos: tablas de conjugación y práctica</a></p>
        <p><a className="button block" href="#/fichas">Fichas útiles: género, italiano hablado, partitivo, neanche y «dice che…»</a></p>
      </section>
      <section aria-label="Lo que más te cuesta">
        <div className="top"><h2>Lo que más te cuesta</h2><Tag strand="foco" /></div>
        {weak.length > 0
          ? <><p>{weak.map((w) => w.title).join(" · ")}</p><p><a className="button primary block" href="#/debiles">Practicar 10 frases</a></p></>
          : <p><small>Aparece cuando un tema lleva al menos 5 intentos y menos del 80 % de aciertos a la primera.</small></p>}
      </section>
    </main>
  );
}
