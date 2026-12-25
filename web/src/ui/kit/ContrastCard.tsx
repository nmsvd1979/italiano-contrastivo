import type { ContentPack, Unit } from "../../content/load";
import { otherPerson } from "../../state/otherPerson";
import { noticeCards, SOUND_CODES } from "../../state/steps";

export type ContrastData = { id: string; es: string; before: string; changed: string; after: string; wrong: string; soundOnly: boolean; vocab: boolean; /** Otra persona del mismo verbo: está mal, pero no viene del español. */ person?: boolean; author?: string };

/** El español dice «que» y «como»: escribir «di» por «che», o «che» por «come», está mal, pero no viene de ahí (docs/loop/ronda-16-profesor.md, menor 12). */
const notFromSpanish = (right: string, wrong: string) => (/^che$/i.test(right) && wrong === "di") || (/^(?:come|quanto)$/i.test(right) && wrong === "che");
export const plainWrong = (right: string, wrong: string, verbs: ContentPack["verbs"]): boolean => notFromSpanish(right, wrong) || !!otherPerson(right, wrong, verbs);

/** Ejemplos de contraste de una unidad: frases reales con lo que cambia marcado (las mismas «divergencias» de «Descubre»). */
export function contrastCards(unit: Unit, pack: ContentPack, max = 3): ContrastData[] {
  const soundOnly = SOUND_CODES.has(unit.codes[0]);
  const vocab = unit.codes[0].startsWith("ERR_VOC_"); // en vocabulario «wrong» es otra palabra, no un error típico
  return noticeCards(unit, pack).slice(0, max).map(({ sentence, start, end, wrong }) => ({
    id: sentence.id, es: sentence.es, before: sentence.it.slice(0, start), changed: sentence.it.slice(start, end), after: sentence.it.slice(end), wrong, soundOnly, vocab, person: plainWrong(sentence.it.slice(start, end), wrong, pack.verbs), author: sentence.author,
  }));
}

/** El ejemplo que cierra la sesión: en vocabulario, una palabra que no se escriba igual en español («radio» no enseña nada; «lo schermo», sí). */
export function takeaway(unit: Unit, pack: ContentPack): ContrastData | undefined {
  const plain = (t: string) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""), cards = contrastCards(unit, pack, 12);
  return cards.find((c) => !c.vocab || !plain(c.es).match(/\p{L}+/gu)?.includes(plain(c.changed))) ?? cards[0];
}

/** El contraste con forma propia: español en gris, italiano en serif con lo que cambia resaltado y el error típico tachado. */
export function ContrastCard({ data }: { data: ContrastData }) {
  const { es, before, changed, after, wrong, soundOnly, vocab, person } = data;
  return (
    <div className="contrast">
      <span className="l">ES</span><span className="es">{es}</span>
      <span className="l">IT</span><span className="itx" lang="it">{before}<mark>{changed}</mark>{after}</span>
      {!vocab && <span className="rule">{soundOnly ? "Mal escrito (no sonaría igual)" : person ? "Así no" : "Error típico de hispanohablantes, está mal"}: <del lang="it">{before + wrong + after}</del></span>}
    </div>
  );
}
