import { useEffect, useMemo, useRef, useState } from "react";
import { acceptedForms, fitsHint, gradeWrite, hasTarget, missesLesson, missesRow, personHint, sameSentence, showsTarget as showsForm, SPELLING_CODES, targetIn, hintSaid, writeHint, type WriteItem, type WriteResult } from "../../state/write";
import { diffWords } from "../kit/diff";
import { Feedback, Marked } from "../kit/Feedback";
import { MaskNote } from "../kit/NewWords";
import { keepEndings } from "../kit/ending";
import { reveal } from "../kit/reveal";
import { useRun } from "../kit/RunContext";
import { useCardFor, useDiagnoseCtx, useLessonWords } from "../kit/RulesContext";
import { mixUp } from "../../state/lessonWords";
import { diagnose, isCertain, isFormError, lessonError, sharesContent } from "../../state/diagnose";
import { AiError, loadAi, type CheckVerdict } from "../../state/ai";
import { AiAnalysis, checkCached } from "../AiExplain";
import { detectErrors } from "../../writing/detect";
import { wideSlip, spellingSlip, themeSlip } from "../../state/themeSlip";
import { capitalNote, taughtError } from "../../state/typicalErrors";
import { closest, distance, usualIn } from "../../state/equivalents";
import { leftOut } from "../../state/gapFit";
import { aiAccepted, rememberAiAccepted } from "../../state/aiAccepted";

/**
 * «Escribe en italiano»: ves la frase en español y la escribes de memoria. Se corrige contra la traducción guardada; si tu versión
 * es distinta pero también correcta, lo declaras tú («también es válida») y cuenta como acierto. No hay IA ni servidor: es una
 * comparación, y por eso se dice con franqueza cuando puede equivocarse.
 */
/** Tu frase se parece a la guardada (comparte al menos un tercio de las palabras): solo entonces tiene sentido el comodín. */
export function looksSimilar(said: string, right: string): boolean {
  const words = (t: string) => t.toLowerCase().normalize("NFC").split(/[^\p{L}']+/u).filter(Boolean);
  const a = words(said), b = new Set(words(right));
  const common = new Set(a.filter((w) => b.has(w))).size;
  return common > 0 && common * 3 >= Math.max(a.length, b.size);
}

/** Comparten algo más que un «non» o un artículo. */
const sharesMore = (a: string, b: string): boolean => { const ws = (t: string) => t.toLowerCase().normalize("NFC").match(/\p{L}+/gu) ?? [], mine = new Set(ws(a)); return ws(b).some((w) => mine.has(w) && !/^(?:non|no|e|o|ma|che|se|il|lo|la|i|gli|le|un|uno|una|di|a|da|in|con|su|per|mi|ti|si|ci|vi|l)$/.test(w)); };

/** «Alla fine della strada» trae «alla», pero no «in fondo alla»: una palabra corta de la lección solo cuenta junto a la que la acompaña. */
const usedInPlace = (said: string, right: string, target?: string): boolean => {
  const ws = (t: string) => t.toLowerCase().normalize("NFC").split(/[^\p{L}'’]+/u).filter(Boolean), r = ws(right), i = r.indexOf((target ?? "").toLowerCase());
  return !target || target.length > 5 || i < 1 || ws(said).join(" ").includes(`${r[i - 1]} ${r[i]}`) || (i + 1 < r.length && ws(said).join(" ").includes(`${r[i]} ${r[i + 1]}`));
};
/** Las palabras están bien y falla un acento: ¿falta, sobra o va hacia el otro lado? */
function accentWhy(said: string, right: string): string {
  const marks = (t: string) => (t.normalize("NFD").match(/[\u0300\u0301]/g) ?? []).length, mine = marks(said), good = marks(right);
  return `Las palabras son las correctas: ${mine < good ? "falta un acento, que en italiano cambia la palabra o su pronunciación" : mine > good ? "sobra un acento. En italiano solo se escribe en la última vocal, y no en todas las palabras" : "el acento no va así"}.`;
}
/** Lo más que se espera a la IA antes de mostrar el resultado; si tarda más, sigue por detrás y lo corrige al llegar. */
export const AI_WAIT_MS = 4000;
const UPSIDE_DOWN = "En italiano no existen «¿» ni «¡»: el signo va solo al final.";
/**
 * La forma que la lección practica y el español no obliga a usar: «Hai gatti?» y «Mangio» son italiano correcto, y con ellos se aprobaba al 100 % la
 * prueba del partitivo sin escribir ninguno. Se pide en la consigna, y si falta se pide otra vez antes de corregir (docs/loop/ronda-17-profesor.md, I5).
 */
const ARTICLE = /^(?:(?:il|lo|la|i|gli|le) |l['’])/i;
const ASKED: [code: string, form: RegExp, line: string][] = [
  ["ERR_STARE_GERUNDIO", /(?<!\p{L})(?:st(?:o|ai|a|iamo|ate|anno)|stav\p{L}+|star\p{L}*)\s(?:.*\s)?\p{L}+[ae]ndo(?!\p{L})/iu, "Dilo con «stare» y el gerundio."],
  ["ERR_PARTITIVO", /(?<!\p{L})(?:dei|degli|delle|del|dello|della)(?!\p{L})|(?<!\p{L})dell['’]/iu, "Dilo con «di» y el artículo juntos: «dei», «degli», «delle», «del»…"],
];
/** «No lo sé» en cualquiera de las dos lenguas: no hay versión que revisar. */
const GAVE_UP = /^\W*(?:non (?:lo )?so|no (?:lo )?s[eé]|boh|x+)?\W*$/i;

export function Write({ item, onAnswer, allowOverride = true }: { item: WriteItem; onAnswer: (correct: boolean) => void; allowOverride?: boolean }) {
  const [value, setValue] = useState("");
  const [graded, setGraded] = useState<WriteResult | null>(null);
  const [firstTry, setFirstTry] = useState<{ g: WriteResult; said: string } | null>(null);   // el primer intento fallido, si se pidió una pista
  const [override, setOverride] = useState(false);
  /** Lo que la consigna pide usar, y si ya se te recordó o se corrigió por no llevarlo. */
  const asks = ASKED.find(([code, form]) => (item.target_error_codes ?? []).includes(code) && form.test(item.accepted_it[0]));
  const [reminded, setReminded] = useState<"" | "once" | "missed">("");
  /** Práctica sin IA que consultar: si lo de la lección está bien y la app no reconoce ningún error, cuenta como en la prueba, en vez de una cruz roja a «comincia» por «inizia» (docs/loop/ronda-21-principiante.md, I2). */
  const [lenient, setLenient] = useState(false);
  // «La camisa» → «camicia»: el artículo es lo que enseña la lección de palabras. Omitirlo daba «¡Correcto!» y ponerlo mal era un fallo, así que
  // convenía no ponerlo (docs/loop/ronda-20-principiante.md, I1). Se recuerda una vez, sin castigo; si vuelve a faltar, no cuenta.
  // «El lunes» de una frase es «lunedì», sin artículo: es justo lo que enseña la lección (docs/loop/ronda-23-profesor.md, I7).
  const weekday = item.id.startsWith("word_") && /^el (?:lunes|martes|miércoles|jueves|viernes|sábado|domingo)$/i.test(item.source_es.trim());
  const wantsArticle = !weekday && item.id.startsWith("word_") && ARTICLE.test(item.accepted_it[0]) && /^(?:el|la|los|las) /i.test(item.source_es);
  const noArticle = (said: string) => wantsArticle && !ARTICLE.test(said.trim());
  const [ai, setAi] = useState<{ busy: true } | { verdict: CheckVerdict } | { error: string } | null>(null);
  const run = useRun();
  const card = useCardFor(item.target_error_codes);
  const fix = (item as WriteItem & { fix_wrong?: string }).fix_wrong;   // «Corrige el error»: la frase con el error típico a la vista
  const from = (item as WriteItem & { transform_from?: string }).transform_from;   // «Transformar»: la frase italiana de partida
  const tables = useDiagnoseCtx();
  const lessonVocab = useLessonWords(item.target_error_codes);
  const accepted = useMemo(() => acceptedForms(item.accepted_it, item.source_es), [item]);
  const diag = useMemo(() => ({ ...tables, accepted, es: item.source_es }), [tables, accepted, item.source_es]);
  /** El error seguro que esta lección enseña a evitar («Non sei ridicolo», «C'è che…»): con él, traer la palabra pedida no demuestra nada. */
  const swapped = (said: string, ref: string) => mixUp(said, ref, accepted, lessonVocab);
  /** Falla otra palabra de la tabla de esta misma lección («quanti diti» por «quante dita»): también es lo de la lección (docs/loop/ronda-10-principiante.md, I1). */
  const tableSlip = (said: string, ref: string) => {
    if (!(item.target_error_codes ?? []).some((c) => c.startsWith("ERR_VOC_"))) return undefined;
    const ws = (t: string) => [...(t.toLowerCase().match(/\p{L}{4,}/gu) ?? [])] as string[], mine = ws(said), good = ws(ref);
    const missed = (card?.rows ?? []).flatMap((r) => ws(r[1])).filter((w) => good.includes(w) && !mine.includes(w));
    const wrong = diagnose(said, ref, diag).find((c) => { const f = c.match(/^Falso amigo: «([^»]+)»/)?.[1]; return !!f && (card?.rows ?? []).some((r) => ws(r[1]).some((w) => w.slice(0, -1) === f.slice(0, -1))); });
    return swapped(said, ref) ?? wrong ?? (missed.length ? diagnose(said, ref, diag).find((c) => isCertain(c) && missed.some((w) => c.toLowerCase().includes(w))) : undefined);
  };
  /** Trae la forma de la lección y todo lo demás que enseña su tabla y va en esta frase. */
  const showsTarget = (said: string, ref: string, target?: string, codes?: readonly string[]) => {
    // «Ascoltatemi tutti», en la lección de «ascoltate»: la forma está, con un pronombre de más (docs/loop/ronda-14-profesor.md, I8).
    const text = codes?.includes("ERR_IMPERATIVO_VOI") && target ? said.replace(new RegExp(`(?<!\\p{L})(${target})(?=(?:mi|ci|lo|la|li|le|gli|ne)(?!\\p{L}))`, "iu"), "$1 ") : said;
    return showsForm(text, ref, target, codes) && !missesRow(text, ref, card?.rows);
  };
  const taughtWords = useMemo(() => new Set([...lessonVocab.keys(), ...(card?.rows ?? []).flatMap((r) => (r[1] ?? "").toLowerCase().match(/\p{L}{3,}/gu) ?? [])]), [lessonVocab, card]);
  /** La frase guardada trae una palabra de la tabla de esta lección que lo escrito no trae. */
  const lacksLessonWord = (said: string) => { const mine = new Set(said.toLowerCase().match(/\p{L}+/gu) ?? []); return (item.accepted_it[0].toLowerCase().match(/\p{L}{3,}/gu) ?? []).some((w) => taughtWords.has(w) && !mine.has(w)); };
  /** «¿Dove abiti?» en la lección que enseña que ese signo no existe. En las demás se avisa, y vale. */
  const upsideDown = (said: string) => /[¿¡]/.test(said) && /[¿¡]/.test(card?.trap?.wrong ?? "");
  /**
   * «Quando venga», «per mangio»: la palabra pedida está, pero lo que esa lección enseña es lo que va detrás. Contaban como acierto
   * (docs/loop/ronda-14-profesor.md, I3).
   */
  const afterSlip = (said: string, ref: string) => {
    // «Sto già annoiata»: en la lección de cómo te sientes, «essere» es la mitad de la lección (docs/loop/ronda-15-profesor.md, I1).
    if ((item.target_error_codes ?? []).some((c) => /VOC_EMOZIONI|ESSERE_STARE/.test(c))) return diagnose(said, ref, diag).find((c) => /se siente alguien se dice con «essere»/.test(c));
    if (!(item.target_error_codes ?? []).some((c) => /SUBORDINAT|QUANDO_FUTURO/.test(c))) return undefined;
    return diagnose(said, ref, diag).find((c) => /detrás de «quando» no va/.test(c) || (/aquí va el infinitivo: «([^»]+)»/.test(c) && ref.toLowerCase().includes(`per ${/aquí va el infinitivo: «([^»]+)»/.exec(c)![1]}`)));
  };
  // La misma frase se analiza varias veces al corregir y en cada pintado: se guarda el resultado mientras no cambie el ejercicio ni lo que se acepta.
  const done = useMemo(() => new Map<string, unknown>(), [item, diag, card]);
  const once = <T,>(name: string, f: (said: string) => T) => (said: string): T => { const k = `${name}|${said}`; if (!done.has(k)) done.set(k, f(said)); return done.get(k) as T; };
  const taughtSlip = once("slip", (said) => {
    if (upsideDown(said)) return UPSIDE_DOWN;
    const against = (ref: string) => taughtError(said, ref, accepted, diag, item.target_error_codes, card?.trap);
    return against(closest(said, [gradeWrite(said, item.accepted_it, item.source_es).best, ...accepted])) ?? against(item.accepted_it[0]) ?? tableSlip(said, closest(said, [item.accepted_it[0], ...accepted])) ?? afterSlip(said, closest(said, [item.accepted_it[0], ...accepted])) ?? wideSlip(diagnose(said, closest(said, [item.accepted_it[0], ...accepted]), diag), item.target_error_codes, taughtWords, lacksLessonWord(said));
  });
  const lesson = (said: string) => lessonError(said, { target: item.target, codes: item.target_error_codes, trap: card?.trap, verbs: diag.verbs }) ?? taughtSlip(said);
  /** La app ya sabe cuál es el error: no hace falta preguntar si la versión vale. */
  /** «Ha tre.»: la palabra que no se sabía quedó fuera, y se daba por «otra versión» (docs/loop/ronda-23.md). */
  const skipped = (said: string) => leftOut(said, item.accepted_it, item.source_es, diag);
  const known = once("known", (said) => !!lesson(said) || !!skipped(said) || detectErrors(said).length > 0 || diagnose(said, gradeWrite(said, item.accepted_it, item.source_es).best, diag).some(isCertain));
  /** Trae la forma de la lección y no le falta casi toda la frase («Grazie, tante» no es otra forma de decir «Solo estoy mirando, gracias»). */
  const enough = (said: string, right: string) => said.trim().split(/\s+/).length * 2 > right.trim().split(/\s+/).length;
  /** Tu frase se parece y la app no reconoce nada concreto que falle (ni siquiera una preposición o una palabra que falta): no puede afirmar que esté mal. */
  const noIdea = (said: string, right: string) => {
    if (known(said)) return false;
    // «Non lo so» por «Però non c'è» solo comparte el «non»: no es otra manera de decirlo.
    if (looksSimilar(said, right) && sharesMore(said, right)) return diagnose(said, right, diag).every((c) => /^(?:La respuesta de la app|Verbo: la respuesta de la app|Escribiste|Orden|Son las mismas palabras)/.test(c));
    // No se parece, pero es una frase hecha solo de palabras italianas: puede ser otra manera de decirlo. Si no comparte ni una palabra con
    // contenido, habla de otra cosa («Mentre dormivo, è suonato il telefono» por «La encontré…»; docs/loop/ronda-13-principiante.md, menor 9).
    // «Potrei sbagliarmi» trae la forma pedida: basta con dos palabras para no afirmar que está mal (docs/loop/ronda-18-profesor.md, I6).
    const words = said.match(/\p{L}+/gu) ?? [], shown = words.length > 1 && hasTarget(said, item.target);
    if (!shown && !sharesContent(said, [right, ...item.accepted_it])) return false;
    return (shown || (words.length >= 3 && enough(said, right))) && !!diag.tongue && words.every((w) => /^\p{Lu}/u.test(w) || diag.tongue!(w) === "it");
  };
  /** Lo que escribiste no es italiano: la IA no puede darlo por bueno, ni ahora ni por haberlo aprobado antes. */
  const malformed = (said: string) => detectErrors(said).length > 0 || diagnose(said, gradeWrite(said, item.accepted_it, item.source_es).best, diag).some(isFormError);
  /** Tampoco si es el error que la lección enseña o un falso amigo: dio por bueno «lungo» para «ancho» (docs/loop/ronda-09-profesor.md, G1). */
  const vetoed = (said: string) => malformed(said) || !!taughtSlip(said) || diagnose(said, gradeWrite(said, item.accepted_it, item.source_es).best, diag).some((c) => /^Falso amigo/.test(c));
  /** Lo que se le manda a la IA: la consigna con su aclaración de persona, para que no apruebe «si alzano» cuando se pidió «voi». */
  const asked = [item.source_es, personHint(item.source_es, item.accepted_it)].filter(Boolean).join(" ");
  const budget = run.overrides;   // en la prueba de unidad: un comodín por prueba
  const exact = graded?.result === "ok" || graded?.result === "typo" || override;
  const retried = firstTry !== null;
  /** «giappone» → «Giappone»: como está en la respuesta, salvo la mayúscula del comienzo. */
  const inBest = (w: string) => graded?.best.slice(1).match(/\p{L}+/gu)?.find((x) => x.toLowerCase() === w) ?? w;
  const strict = (item.target_error_codes ?? []).some((c) => SPELLING_CODES.has(c) || /ACCENT/.test(c));
  // En los saludos lo que se enseña es la frase entera: «Hasta domani» y «Come stano?» no la demuestran aunque lleven la palabra pedida.
  const notItalian = (said: string, right: string) => (item.target_error_codes ?? []).includes("ERR_VOC_SALUTI") && diagnose(said, right, diag).some((c) => /^(?:Palabra del español|Forma del verbo)/.test(c));
  /** La forma de la lección en la versión con la que se te compara («Gli piace» si no escribiste «Le piace»). */
  const formIn = (best: string) => targetIn(best, item.accepted_it[0], item.target);
  const themeOk = (!!run.theme || lenient) && !fix && !spellingSlip(value, graded?.best ?? "", item.target_error_codes) && (graded?.result === "wrong" || (graded?.result === "accent" && !strict)) && showsTarget(value, graded.best, formIn(graded.best), item.target_error_codes) && !notItalian(value, graded.best) && !taughtSlip(value) && !themeSlip(value, graded.best, accepted, formIn(graded.best), diag.verbs, item.target_error_codes);   // la lección se demostró; lo demás se muestra, pero no resta
  // Las versiones que la IA ya aceptó en este teléfono cuentan como respuestas guardadas.
  const graded_ = () => gradeWrite(value, fitsHint(item.source_es, [...item.accepted_it, ...aiAccepted(item.source_es).filter((x) => !vetoed(x))]), item.source_es, strict, (item.target_error_codes ?? []).some((c) => c.startsWith("ERR_VOC_")) ? undefined : item.target, diag.tongue, item.id.startsWith("word_"));
  /**
   * En vocabulario se perdona una letra, menos en la palabra de la lección cuando lo escrito es la palabra española («tranquilo») o suena distinto
   * («gheloso»): ahí no se sabe la palabra (docs/loop/ronda-11-profesor.md, I3).
   */
  const plain = (w: string) => w.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  /** «Cumpleanno», «cugnato», «ciudadino»: se parece más a la palabra española que a la italiana. No se sabe la palabra (docs/loop/ronda-14.md). */
  const single = (w: string) => w.replace(/(.)\1/g, "$1"), calque = (m: string, w: string, es: ReadonlySet<string>) => single(m) !== single(w) && [...es].some((x) => x.length > 4 && distance(m, x) <= (x.length > 6 ? 4 : 3) && distance(m, x) < distance(w, x));
  const copied = (g: WriteResult) => {
    if (g.result !== "typo") return false;
    if ((item.target_error_codes ?? []).some((c) => c === "ERR_COMPARATIVO_IRREG") && g.typos!.some(([m, w]) => /issim[oaie]$/.test(w) && !/issim[oaie]$/.test(m))) return true;   // «moltisimo»
    if (!(item.target_error_codes ?? []).some((c) => c.startsWith("ERR_VOC_"))) return false;
    const es = new Set((plain(item.source_es).match(/\p{L}+/gu) ?? [])), root = (w: string) => w.replace(/h?[aeio]$/, ""), roots = new Set([...taughtWords].map((w) => root(plain(w))));
    // «Preocupato», «profesore», «l'acetto», «fagiogli»: la doble y el sonido son la mitad de saber la palabra. Una letra cambiada al teclear se sigue
    // perdonando (docs/loop/ronda-19.md).
    return g.typos!.some(([x, y]) => { const m = plain(x).replace(/^.*'/, ""), w = plain(y).replace(/^.*'/, ""); return m !== w && (item.id.startsWith("word_") || roots.has(root(w))) && (single(m) === single(w) || es.has(m) || diag.tongue?.(m) === "es" || calque(m, w, es) || /[cg]h[ei]/.test(m) !== /[cg]h[ei]/.test(w) || /gl[io]/.test(m) !== /gl[io]/.test(w) || m.replace(/u/g, "o") === w.replace(/u/g, "o")); });
  };
  /** «Figlia» vale sin artículo, pero la palabra se muestra como la enseña la lección: «la figlia» (docs/loop/ronda-17-principiante.md, menor 2). */
  const taughtWord = (g: WriteResult): WriteResult => (item.id.startsWith("word_") && (g.result === "ok" || g.result === "typo") ? { ...g, best: item.accepted_it.find((a) => a.replace(/^(?:(?:il|lo|la|i|gli|le) |l')/i, "") === g.best && a !== g.best) ?? g.best } : g);
  const checked = (): WriteResult => { const g = taughtWord(graded_()); return copied(g) || (fix && sameSentence(value, fix)) || upsideDown(value) ? { result: "wrong", best: g.best } : g; };
  /** Con el error de la lección se muestra la frase que la enseña («Ci sono alcune uova»), no la variante más parecida («C'è qualche uovo»). */
  const grade = () => {
    const g = checked();
    // «In la scatola» → «nella scatola»: si al corregir lo que la app reconoce sale una respuesta aceptada, se muestra esa y no «dentro la scatola»
    // (docs/loop/ronda-19.md).
    const mended = g.result === "wrong" ? [...detectErrors(value)].sort((x, y) => y.start - x.start).reduce((t, e) => t.slice(0, e.start) + e.suggestion + t.slice(e.end), value) : value;
    const own = mended !== value ? accepted.find((a) => sameSentence(mended, a)) : undefined;
    if (own) return { ...g, best: own };
    // «La panaderia» se parece a «la panetteria», pero la palabra de la lección es «il panificio»: la pista era «la ____» y llevaba a «la panificio»
    // (docs/loop/ronda-16-profesor.md, I3).
    if (g.result === "wrong" && item.id.startsWith("word_") && (value.match(/\p{L}{4,}/gu) ?? []).some((w) => diag.tongue?.(w.toLowerCase()) === "es")) return { ...g, best: item.accepted_it[0], only: true };
    // «Il cajero automatico» se parecía a «lo sportello automatico» solo por la palabra que ya trae la consigna, y la pista era «sportello», que
    // tampoco valía (docs/loop/ronda-20-profesor.md, I6).
    if (g.result === "wrong" && item.id.startsWith("word_") && g.best !== item.accepted_it[0]) {
      const long = (t: string): string[] => plain(t).match(/\p{L}{4,}/gu) ?? [], ask = long(item.source_es), ofMine = long(value);
      if (!long(g.best).some((w) => !ask.includes(w) && ofMine.some((m) => distance(m, w) <= 2))) return { ...g, best: item.accepted_it[0], only: true };
    }
    if (g.result !== "wrong" || !item.target || hasTarget(g.best, item.target)) return g;
    // Si solo falla una palabra, se queda la versión que escribiste («C'erano molta gente» → «C'era molta gente», no «C'erano molte persone»).
    const [mineW, bestW] = [value, g.best].map((t) => t.toLowerCase().match(/[\p{L}']+/gu) ?? []);
    if (taughtSlip(value)) return mineW.length === bestW.length && mineW.length > 2 && mineW.filter((w, i) => w !== bestW[i]).length === 1 ? g : { ...g, best: item.accepted_it[0] };
    // «Il noticiero» se parece a «il notiziario» por el español, pero la lección enseña «il telegiornale» (docs/loop/ronda-13-profesor.md, menor 7).
    const taught = accepted.filter((a) => hasTarget(a, item.target)), prompt = item.source_es.toLowerCase().split(/[^\p{L}]+/u), spanish = (value.match(/\p{L}{4,}/gu) ?? []).some((w) => diag.tongue?.(w.toLowerCase()) === "es" && prompt.includes(w.toLowerCase()));
    if (spanish && taught.length) return { ...g, best: closest(value, taught), only: true };
    // La variante guardada solo se muestra si escribiste algo suyo: con «tardo un'ora» enseñaba «impiego» y explicaba «ci metto»
    // (docs/loop/ronda-14-profesor.md, I2).
    const ws = (t: string): string[] => t.toLowerCase().match(/\p{L}+/gu) ?? [], lesson = ws(item.accepted_it[0]), mine = ws(value);
    return taught.length && !ws(g.best).some((w) => !lesson.includes(w) && mine.includes(w)) ? { ...g, best: closest(value, taught) } : g;
  };
  const [byMe, setByMe] = useState(false);   // la aceptaste tú, no la IA
  const accept = () => { budget?.use(); run.onOverride?.(); setOverride(true); };
  // Segunda opinión de la IA (si está configurada en Ajustes): solo «correcta» cuenta como acierto, con el mismo comodín que declararlo tú.
  const askAi = async () => {
    setAi({ busy: true });
    const said = value;
    try {
      const verdict = await checkCached(asked, item.accepted_it, said);
      if (!alive.current || current.current !== said) return;   // la opinión es de otra versión
      if (verdict.verdict === "correcta" && vetoed(said)) { setAi({ error: "La IA no vio el error, pero la app sí lo reconoce." }); return; }
      setAi({ verdict });
      if (verdict.verdict === "correcta") { rememberAiAccepted(item.source_es, value); accept(); }
    } catch (e) {
      setAi({ error: e instanceof AiError ? e.message : "No se pudo consultar a la IA." });
    }
  };
  // Al fallar en la práctica, la IA (si está configurada) analiza sola tu frase: si es válida o qué falla y por qué. En las pruebas con comodín
  // sigue siendo un botón, porque aceptar tu versión gasta el comodín.
  useEffect(() => { if (graded?.result === "wrong" && reminded !== "missed" && !budget && !override && loadAi() && ai === null) void askAi(); }, [graded]);   // eslint-disable-line react-hooks/exhaustive-deps
  // En la práctica, el primer fallo no muestra la respuesta: da una pista y un segundo intento. El primer intento ya queda anotado como fallo.
  // En el examen de nivel y en la prueba final del módulo no hay comodín: tu versión no se acepta «porque tú lo dices», pero tampoco se castiga
  // una traducción correcta que no es la guardada. Si la IA está encendida, ella decide antes de corregir; solo «correcta» cuenta como acierto
  // (revisión 2026-12-21). Sin IA o si falla, vale la comparación con las respuestas guardadas, como antes.
  // En la práctica se pregunta antes de decir «todavía no» si la versión se parece y la app no reconoce un error: ahí puede ser válida.
  // En la prueba de una lección no hace falta si lo enseñado está bien: ya cuenta.
  const judges = loadAi() && !(run.theme && !fix && showsTarget(value, item.accepted_it[0], item.target, item.target_error_codes)) && ((!!budget && !GAVE_UP.test(value)) || (!fix && looksSimilar(value, item.accepted_it[0]) && (hasTarget(value, item.target) || !known(value))));
  // En la lección de reflexivos la glosa no regala el pronombre que se pregunta («rade = afeita», sin «si rade = se afeita»).
  const glossFor = (es: string) => ((item.target_error_codes ?? []).some((c) => c.startsWith("ERR_RIFLESSIVO")) ? es.replace(/\s*\((?:mi|ti|si|ci|vi) [^)]*\)/g, "") : es);
  const [judging, setJudging] = useState(false);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const current = useRef(value);
  current.current = value;
  const missed = reminded === "missed";
  const ok = (exact || themeOk) && !(missed && wantsArticle);
  const monthNote = exact && graded ? (/[¿¡]/.test(value) ? UPSIDE_DOWN : capitalNote(value, graded.best)) : undefined;
  const check = async () => {
    const g = grade();
    if ((g.result === "ok" || g.result === "typo") && noArticle(value)) {
      if (!reminded) { setReminded("once"); return; }
      setReminded("missed"); setGraded({ result: "wrong", best: g.best, only: true }); return;
    }
    if (asks && !fix && !from && (g.result === "ok" || g.result === "typo") && !asks[1].test(value)) {
      if (!reminded) { setReminded("once"); return; }
      setReminded("missed"); setGraded({ result: "wrong", best: item.accepted_it[0], only: true }); return;
    }
    let offline = !loadAi();
    if (g.result === "wrong" && judges) {
      setJudging(true);
      const said = value;
      const opinion = checkCached(asked, item.accepted_it, said).then((verdict) => {
        const accepted = verdict.verdict === "correcta" && !vetoed(said);
        if (accepted) rememberAiAccepted(item.source_es, said);
        if (!alive.current || current.current !== said) return false;   // ya siguió o está escribiendo otra versión: la respuesta tardía no interrumpe
        if (verdict.verdict === "correcta" && !accepted) { setAi({ error: "La IA no vio el error, pero la app sí lo reconoce." }); return false; }
        setAi({ verdict });
        if (accepted) { run.onOverride?.(); setOverride(true); setGraded(g); }
        return accepted;
      }, (e) => { if (alive.current && current.current === said) setAi({ error: e instanceof AiError ? e.message : "No se pudo consultar a la IA." }); return "sin-ia" as const; });
      const accepted = await Promise.race([opinion, new Promise<"tarda">((r) => setTimeout(() => r("tarda"), AI_WAIT_MS))]);
      if (!alive.current) return;
      setJudging(false);
      if (accepted === true) return;
      offline = accepted === "sin-ia";
      if (accepted === "tarda") setAi({ busy: true });
    }
    // La forma de la lección está, la app no reconoce ningún error y no se pudo preguntar a la IA: no se dice «todavía no» de algo que puede estar
    // bien. Se muestra la diferencia y decide quien escribe (docs/loop/ronda-05-profesor.md, I2).
    // Lo mismo si se le preguntó a la IA y no contestó: la app no sabe si está mal, así que no lo afirma (docs/loop/ronda-06-profesor.md, I3).
    // Tampoco basta con que la IA vea un error: marcó 1 de cada 3 frases que estaban bien, y tachó «Ha un naso appuntito» (docs/loop/ronda-10-principiante.md, G1).
    const unsure = g.result === "wrong" && !fix && !known(value) && (showsTarget(value, g.best, formIn(g.best), item.target_error_codes) || (judges && noIdea(value, g.best)));
    setLenient(!!unsure && offline && !budget);
    if (g.result !== "ok" && g.result !== "typo" && run.retry && !retried && !unsure) { run.onCheck?.(false); setAi(null); setFirstTry({ g, said: value }); return; }
    setGraded(g);
  };
  // «Una banana è giallo»: la pista tapaba la palabra sin decir qué fallaba (docs/loop/ronda-16-profesor.md, menor 13).
  const agrees = (g: WriteResult, said: string) => !diagnose(said, g.best, diag).some((c) => /^Concordancia: /.test(c));
  const firstWhy = firstTry ? lesson(firstTry.said) ?? skipped(firstTry.said)?.hint ?? (agrees(firstTry.g, firstTry.said) ? "" : "Falla una concordancia: revisa si va en masculino o femenino, y en singular o plural.") : "";
  return (
    <div className="item">
      {fix
        ? <div className="ask"><p className="eyebrow">Esta frase tiene un error. Escríbela bien</p><p className="tofix" lang="it">{fix}</p><p className="es-line">Quiere decir: {item.source_es}</p></div>
        : from
        ? <div className="ask"><p className="eyebrow">Cambia esta frase</p><p className="es" lang="it">{from}</p><p className="es-line">para que diga: «{item.source_es}»{personHint(item.source_es, item.accepted_it) && ` ${personHint(item.source_es, item.accepted_it)}`}</p></div>
        : <div className="ask"><p className="eyebrow">{item.id.startsWith("word_") ? "¿Cómo se dice en italiano?" : "Escribe en italiano"}</p><p className="es">{item.source_es}</p>{personHint(item.source_es, item.accepted_it) && <p className="es-line">{personHint(item.source_es, item.accepted_it)}</p>}{asks && <p className="es-line">{asks[2]}</p>}</div>}
      {item.new_words && graded === null && (
        <p className="newwords"><span>Ayuda</span> {item.new_words.map(([it, es], i) => <span key={it}>{i > 0 && " · "}<b lang="it">{it}</b>{es && (glossFor(es).toLowerCase() === it.toLowerCase() ? " (igual que en español)" : ` = ${glossFor(es)}`)}</span>)}<MaskNote words={item.new_words} /></p>
      )}
      <textarea lang="it" aria-label={fix ? "La frase corregida" : "Tu traducción"} rows={2} value={value} disabled={graded !== null} autoCapitalize="off" autoCorrect="off" spellCheck={false}
        onChange={(e) => setValue(e.target.value)} />
      {reminded === "once" && graded === null && (
        <p ref={reveal} className="note retry" role="status">{wantsArticle ? <><strong>La palabra es esa.</strong> Falta el artículo: escríbelo delante, como en «{item.source_es}».</> : <><strong>Está bien dicho,</strong> pero aquí se practica otra forma de decirlo. {asks![2]}</>}</p>
      )}
      {firstTry && graded === null && (
        <p ref={reveal} className="note retry" role="status"><strong>Todavía no.</strong> {keepEndings(firstWhy)} {hintSaid(firstTry.g, firstTry.said, firstWhy) ? "" : `${writeHint(firstTry.g, firstTry.said)} `}Corrige tu frase y vuelve a comprobar.</p>
      )}
      {graded === null ? (
        <div className="actions-bottom">
          {retried && <button type="button" className="block" onClick={() => setGraded(grade())}>Ver la respuesta</button>}
          <button type="button" className="primary block" disabled={!value.trim() || judging || (retried && value === firstTry?.said)} onClick={() => void check()}>{judging ? "La IA está revisando tu versión…" : "Comprobar"}</button>
        </div>
      ) : (
        <Feedback title={missed ? (wantsArticle ? "Falta el artículo" : "Bien dicho, pero falta lo que se pedía") : undefined} ok={ok} mine={byMe} partial={themeOk && !exact} differs={graded.result === "wrong" && !fix && !known(value) && ((hasTarget(value, item.target) && enough(value, graded.best)) || noIdea(value, graded.best))}
          answer={exact && !override && graded.result !== "typo" ? <span>{graded.best}</span> : <Marked segs={diffWords(graded.best, value)} />}
          said={exact || missed ? undefined : value} right={graded.best} accepted={graded.only ? [graded.best] : accepted}
          why={graded.result === "accent" ? accentWhy(value, graded.best) : graded.result === "wrong" ? (diffWords(graded.best, value).every((x) => x.changed) ? "Es otra frase: compárala con la tuya." : diffWords(graded.best, value).some((x) => x.changed) ? "Lo marcado es lo que tu versión no tenía." : "Tienes todas las palabras de la frase guardada; en la tuya sobra alguna.") : undefined}
          cause={exact ? undefined : missed ? (wantsArticle ? `Una palabra se aprende con su artículo: «${graded.best}», no solo «${value.trim()}».` : `«${value.trim()}» es italiano correcto. Esta prueba pide la otra forma, la de la lección.`) : upsideDown(value) ? UPSIDE_DOWN : swapped(value, graded.best) /* contra la frase que se muestra: docs/loop/ronda-17-profesor.md, I4 */}
          misfit={exact || missed ? undefined : skipped(value)?.why}
          speak={graded.best} es={item.source_es} codes={item.target_error_codes} noAi taught={hasTarget(value, item.target) && !missesLesson(value, graded.best, item.target ?? "", item.target_error_codes ?? []) && !missesRow(value, graded.best, card?.rows) && usedInPlace(value, graded.best, item.target)}
          analysis={ai && "verdict" in ai ? <AiAnalysis verdict={ai.verdict} answer={value} /> : undefined}
          extra={<>
            {graded.result === "typo" && <p className="note">Se acepta: el sentido y la gramática están bien. Ojo con la ortografía: {graded.typos!.map(([m, w], i) => <span key={i}>{i > 0 && " y "}«{m}» se escribe «<span lang="it">{inBest(w)}</span>»</span>)}.</p>}
            {item.id.startsWith("word_") && graded.result === "ok" && graded.best.replace(/^(?:il|lo|la|i|gli|le) |^l'/i, "") !== item.accepted_it[0].replace(/^(?:il|lo|la|i|gli|le) |^l'/i, "") && <p><small>También se dice así. En esta lección practicas «<span lang="it">{item.accepted_it[0]}</span>».</small></p>}
            {!item.id.startsWith("word_") && graded.result === "ok" && item.target && !hasTarget(graded.best, item.target) && <p><small>También se dice así. En esta lección practicas «<span lang="it">{item.accepted_it[0]}</span>».</small></p>}
            {monthNote && <p className="note">{monthNote}</p>}
            {ok && weekday && <p className="note">«El lunes voy» es «lunedì vado», sin artículo. «Il lunedì» son todos los lunes.</p>}
            {ok && usualIn(value, item.accepted_it[0]) && <p className="note">{usualIn(value, item.accepted_it[0])}</p>}
            {retried && ok && !override && <p><small>Con la pista salió. La nota cuenta tu primer intento.</small></p>}
            {ai && "busy" in ai && <p className="note" role="status">La IA está revisando tu frase{budget ? ": si es correcta, cuenta como acierto. Puedes seguir sin esperar" : ""}…</p>}
            {ai && "error" in ai && !known(value) && <p role="status" className="ai-off"><small>{ai.error}</small></p>}
            {graded.result === "wrong" && !themeOk && allowOverride && !override && (budget && budget.left <= 0
              ? (budget.total > 0 && <p><small>Ya usaste el comodín de esta prueba: aquí la respuesta cuenta como fallo.</small></p>)   // en el examen no hay comodín: no se habla de él
              : <>
                {/* Un solo comodín. Con la IA encendida y sin su opinión todavía, primero le pregunta: si dice «correcta», cuenta; si no, puedes aceptarla igual. */}
                {!loadAi() && <p><small>La explicación con IA está apagada: enciéndela en Progreso › Ajustes.</small></p>}
                {(looksSimilar(value, graded.best) || noIdea(value, graded.best) || (hasTarget(value, item.target) && enough(value, graded.best))) && !known(value) && !missed && !(ai && "busy" in ai) && (
                  <p>{loadAi() && ai === null
                    ? <button type="button" onClick={() => void askAi()}>Mi versión también es correcta</button>
                    : <button type="button" onClick={() => { setByMe(true); accept(); }}>{ai && "verdict" in ai && ai.verdict.verdict !== "correcta" ? "Aceptarla igual: mi versión también es correcta" : "Mi versión también es correcta"}</button>}
                  <br /><small>La app guarda pocas respuestas y a veces el italiano admite otra{loadAi() && ai === null ? ": la IA la revisa primero" : ": tú decides"}.{budget ? ` Te queda ${budget.left} ${budget.left === 1 ? "comodín" : "comodines"} en esta prueba.` : ""}</small></p>
                )}
              </>)}
          </>}
          onContinue={() => onAnswer(retried ? override : ok)} />
      )}
    </div>
  );
}
