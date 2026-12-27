import type { TodayPlan } from "../state/session";
import { formatDuration } from "../state/timing";
import type { SessionKind } from "../state/kinds";
import type { WeakSpot } from "../state/weak";
import type { IconName } from "./kit/Icon";
import { KindTile } from "./kit/Sessions";

const Head = ({ kind, icon, children }: { kind: SessionKind; icon?: IconName; children: string }) => <h2><KindTile kind={kind} icon={icon} />{children}</h2>;

/** «Practicar»: todo lo que se hace fuera del orden de los módulos (repaso, hablar, escribir). */
export function PracticeScreen({ review, weak }: { review: TodayPlan["review"]; weak: WeakSpot[] }) {
  const pending = review.due + review.newAvailable;
  const available = pending + review.filler; // sin tarjetas vencidas aún hay práctica de recuperación en el repaso
  return (
    <main className="plain practice">
      <h1>Practicar</h1>
      <p>Todo esto es opcional. Lo que toca hoy está en <a href="#/">Camino</a>.</p>
      <section className="kblock" data-kind="repasar" aria-label="Repaso">
        <Head kind="repasar">Repaso</Head>
        {pending > 0
          ? <p>{pending} {pending === 1 ? "tarjeta toca" : "tarjetas tocan"} hoy{review.filler > 0 && <>, más {review.filler} {review.filler === 1 ? "frase" : "frases"} de lecciones anteriores</>} · {formatDuration(review.seconds)}</p>
          : available > 0 ? <p>Práctica de recuperación de lecciones anteriores · {formatDuration(review.seconds)}</p>
          : <p>No tienes repasos pendientes ahora.</p>}
        {available > 0 && <p><a className="button primary block" href="#/repaso">Repasar</a></p>}
      </section>
      <section className="kblock" data-kind="producir" aria-label="Hablar">
        <Head kind="producir">Hablar</Head>
        <ul className="rows">
          <li><a href="#/hablar"><span>Juegos de roles, tareas y frases<small>Oyes, respondes en voz alta y te evalúas</small></span></a></li>
          <li><a href="#/conversar"><span>Conversar con la IA<small>Charla libre sobre una situación, con tus errores explicados</small></span></a></li>
        </ul>
      </section>
      <section className="kblock" data-kind="producir" aria-label="Escribir">
        <Head kind="producir" icon="lapiz">Escribir</Head>
        <ul className="rows">
          <li><a href="#/escribir"><span>Reconstruir un texto y escribir el tuyo<small>Lo lees, lo tapas y lo escribes de memoria</small></span></a></li>
          <li><a href="#/transformar"><span>Transformar frases<small>La misma frase con otra persona o en otro tiempo</small></span></a></li>
        </ul>
      </section>
      <section className="kblock" data-kind="entender" aria-label="Entrena el oído">
        <Head kind="entender">Entrena el oído</Head>
        <ul className="rows">
          <li><a href="#/oido"><span>Consonantes simples y dobles<small>«nono» o «nonno»</small></span></a></li>
          <li><a href="#/acento"><span>El acento que cambia<small>«terapìa», no «terápia»</small></span></a></li>
        </ul>
      </section>
      <section className="kblock" data-kind="entender" aria-label="Leer más">
        <Head kind="entender" icon="biblioteca">Leer más</Head>
        <ul className="rows">
          <li><a href="#/leer"><span>Lecturas cortas y fáciles<small>Con contador de palabras leídas</small></span></a></li>
          <li><a href="#/real"><span>Italiano real<small>Una propuesta para hoy</small></span></a></li>
          <li><a href="#/biblioteca"><span>Más italiano real<small>Videos, podcasts y lecturas de fuera de la app</small></span></a></li>
        </ul>
      </section>
      <section className="kblock" data-kind="estudiar" aria-label="Consultar">
        <Head kind="estudiar">Consultar</Head>
        <ul className="rows">
          <li><a href="#/primeros-pasos"><span>Primeros pasos<small>Cómo suena el italiano, primeras palabras y saludos</small></span></a></li>
          <li><a href="#/verbos"><span>Verbos<small>Tablas de conjugación y práctica</small></span></a></li>
          <li><a href="#/fichas"><span>Fichas útiles<small>Género, italiano hablado, partitivo, neanche y «dice che…»</small></span></a></li>
        </ul>
      </section>
      <section className="kblock" data-kind="repasar" aria-label="Lo que más te cuesta">
        <Head kind="repasar">Lo que más te cuesta</Head>
        {weak.length > 0
          ? <><p>{weak.map((w) => w.title).join(" · ")}</p><p><a className="button primary block" href="#/debiles">Practicar 10 frases</a></p></>
          : <p><small>Aparece cuando un tema lleva al menos 5 intentos y menos del 80 % de aciertos a la primera.</small></p>}
      </section>
    </main>
  );
}
