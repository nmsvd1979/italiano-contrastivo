import { adjOf, conjugate, inflect, isItalian, nounOf, tagsOf } from "./lexicon";
import { formsOf, type VerbsDoc } from "./verbs";

/**
 * Del español al italiano, palabra por palabra, para un texto propio: verbos en cualquier persona («hablas» → parli), plurales («perros» → cani),
 * palabras sin su tilde («carniceria» → macelleria) y las que cambian según lo que tienen al lado («un sobre» es una busta). Antes todo lo que
 * terminaba en «-s» se explicaba como un plural, también «vienes» y «lunes» (docs/loop/ronda-14.md).
 */
const VERBS: Record<string, string> = {
  hablar: "parlare", estudiar: "studiare", trabajar: "lavorare", comprar: "comprare", mirar: "guardare", escuchar: "ascoltare", llegar: "arrivare", regresar: "tornare", volver: "tornare", llamar: "chiamare", necesitar: "avere bisogno di",
  comer: "mangiare", beber: "bere", leer: "leggere", escribir: "scrivere", vivir: "vivere", abrir: "aprire", entender: "capire", dormir: "dormire", jugar: "giocare", querer: "volere", poder: "potere", hacer: "fare", decir: "dire", saber: "sapere",
  conocer: "conoscere", venir: "venire", salir: "uscire", ir: "andare", tener: "avere", ser: "essere", estar: "stare", pensar: "pensare", empezar: "cominciare", terminar: "finire", cerrar: "chiudere", pagar: "pagare", buscar: "cercare", encontrar: "trovare",
  tomar: "prendere", llevar: "portare", dejar: "lasciare", ayudar: "aiutare", esperar: "aspettare", cocinar: "cucinare", caminar: "camminare", viajar: "viaggiare", bailar: "ballare", cantar: "cantare", nadar: "nuotare", limpiar: "pulire", lavar: "lavare",
  gastar: "spendere", preguntar: "chiedere", responder: "rispondere", olvidar: "dimenticare", aprender: "imparare", vender: "vendere", perder: "perdere", poner: "mettere", ver: "vedere", dar: "dare", enviar: "mandare", quedar: "restare", preferir: "preferire",
  sentir: "sentire", subir: "salire", bajar: "scendere", correr: "correre", creer: "credere", ganar: "vincere", descansar: "riposare", cenar: "cenare", desayunar: "fare colazione", almorzar: "pranzare", extrañar: "mancare", reservar: "prenotare", arreglar: "riparare", despertar: "svegliare", levantar: "alzare", desear: "desiderare", alquilar: "affittare", intentar: "cercare", explicar: "spiegare", recordar: "ricordare",
};
export const spanishVerbs: readonly (readonly [string, string])[] = Object.entries(VERBS);
/** Las formas que no salen de la regla: [infinitivo, persona 0-5]. */
const ODD: Record<string, [string, number]> = {};
for (const [inf, forms] of Object.entries({
  querer: "quiero quieres quiere queremos queréis quieren", poder: "puedo puedes puede podemos podéis pueden", ir: "voy vas - vamos vais van", hacer: "hago haces hace hacemos hacéis hacen", decir: "digo dices - decimos decís dicen", saber: "- sabes sabe sabemos sabéis saben",
  venir: "- vienes - venimos venís vienen", salir: "- sales - salimos salís salen", tener: "- tienes - tenemos tenéis tienen", ser: "soy eres es somos sois son", jugar: "juego juegas juega jugamos jugáis juegan", dormir: "duermo duermes duerme dormimos dormís duermen",
  entender: "entiendo entiendes entiende entendemos entendéis entienden", pensar: "pienso piensas piensa pensamos pensáis piensan", empezar: "empiezo empiezas empieza empezamos empezáis empiezan", cerrar: "cierro cierras cierra cerramos cerráis cierran",
  encontrar: "encuentro encuentras encuentra encontramos encontráis encuentran", volver: "vuelvo vuelves vuelve volvemos volvéis vuelven", conocer: "conozco conoces - conocemos conocéis conocen", ver: "veo ves ve vemos veis ven", preferir: "prefiero prefieres prefiere preferimos preferís prefieren",
  sentir: "siento sientes siente sentimos sentís sienten", perder: "pierdo pierdes pierde perdemos perdéis pierden", poner: "- pones - ponemos ponéis ponen", dar: "doy das - damos dais dan", almorzar: "almuerzo almuerzas almuerza almorzamos almorzáis almuerzan", leer: "leo lees lee leemos leéis leen",
  hablar: "hablo hablas habla hablamos habláis hablan",
})) forms.split(" ").forEach((f, i) => { if (f !== "-") ODD[f] = [inf, i]; });
const ENDS: Record<string, string[]> = { ar: ["o", "as", "a", "amos", "áis", "an"], er: ["o", "es", "e", "emos", "éis", "en"], ir: ["o", "es", "e", "imos", "ís", "en"] };
/** Lo que se le manda a alguien, o se le pide que no haga. */
const ORDERS: Record<string, string> = { abre: "apri", cierra: "chiudi", ven: "vieni", toma: "prendi", espera: "aspetta", escucha: "ascolta", hagas: "fare", hables: "parlare", vayas: "andare", abras: "aprire", grites: "gridare", corras: "correre", comas: "mangiare", bebas: "bere", olvides: "dimenticare", toques: "toccare" };
/** Palabras sueltas que la app no tiene como traducción de una sola palabra, o que tiene con otro sentido. */
const WORDS: Record<string, string> = {
  listo: "pronto", listos: "pronti", ola: "onda", olas: "onde", frio: "freddo", "frío": "freddo", fria: "fredda", calor: "caldo", en: "in", euros: "euro", lunes: "lunedì", martes: "martedì", "miércoles": "mercoledì", miercoles: "mercoledì", jueves: "giovedì", viernes: "venerdì", "sábado": "sabato", domingo: "domenica",
  llaves: "chiavi", huevos: "uova", huevo: "uovo", piedra: "pietra", piedras: "pietre", carta: "lettera", grazias: "grazie", gracie: "grazie", tio: "zio", tia: "zia", "tía": "zia", "tío": "zio", stoy: "sto", piacieres: "piaceri", duele: "fa male", duelen: "fanno male", reunion: "riunione", "reunión": "riunione", ya: "già", conmigo: "con me", contigo: "con te",
  gusta: "piace", gustan: "piacciono", gustaria: "piacerebbe", "gustaría": "piacerebbe", quisiera: "vorrei", mensaje: "messaggio", mensajes: "messaggi", empresa: "azienda", falda: "gonna", cajero: "bancomat", dinero: "soldi", dejar: "lasciare", claro: "certo", "estraño": "mi manca", "extraño": "mi manca", camarera: "cameriera", filii: "figli", venticinco: "venticinque", giovana: "giovane", blus: "blu", peruano: "peruviano", peruana: "peruviana", decepcionato: "deluso", decepcionata: "delusa", suelo: "pavimento", barato: "economico", barata: "economica", descargata: "scarica", grasie: "grazie", gratzie: "grazie", ermano: "fratello", ermana: "sorella",
};
delete WORDS.carta; delete WORDS.piacieres;   // «carta» también es italiano
const strip = (w: string) => w.normalize("NFD").replace(/[\u0300\u0301]/g, "").normalize("NFC");
const IT_ODD: Record<string, string[]> = { "avere bisogno di": ["ho bisogno di", "hai bisogno di", "ha bisogno di", "abbiamo bisogno di", "avete bisogno di", "hanno bisogno di"], "fare colazione": ["faccio colazione", "fai colazione", "fa colazione", "facciamo colazione", "fate colazione", "fanno colazione"], mancare: ["mi manca", "ti manca", "gli manca", "ci manca", "vi manca", "gli manca"] };
/** El presente italiano de una persona, por las tablas de «Verbos» o por el diccionario. */
export function present(inf: string, person: number, verbs?: VerbsDoc): string | undefined {
  const v = verbs?.verbs.find((x) => x.inf === inf);
  return IT_ODD[inf]?.[person] ?? (v ? formsOf(v, "presente", verbs!.verbs)[person] : conjugate(inf, `p${person}`));
}
/** «Hablas» → «parli»; «leemos» → «leggiamo». */
export function spanishVerb(w: string, verbs?: VerbsDoc): { good: string; inf: string; person: number } | undefined {
  const odd = Object.hasOwn(ODD, w) ? ODD[w] : undefined;
  let hit = odd;
  if (!hit) for (const inf of Object.keys(VERBS)) {
    const ends = ENDS[inf.slice(-2)], stem = inf.slice(0, -2), i = w.startsWith(stem) ? ends.indexOf(w.slice(stem.length)) : -1;
    if (i >= 0 && stem.length > 1) { hit = [inf, i]; break; }
  }
  if (!hit) return undefined;
  const good = present(VERBS[hit[0]], hit[1], verbs);
  return good ? { good, inf: VERBS[hit[0]], person: hit[1] } : undefined;
}
/** Los infinitivos españoles que la app sabe decir, para «volverò» o «voy a dormir». */
export const spanishInfinitive = (w: string): string | undefined => (Object.hasOwn(VERBS, w) ? VERBS[w] : undefined);

/** «Buscavo la chiave»: el imperfecto italiano puesto a un verbo español (docs/loop/ronda-19-profesor.md, menor 6). */
export function spanishImperfect(w: string): { es: string; inf: string } | undefined {
  const m = /^(\p{L}{3,}[aei])v(?:o|i|a|amo|ate|ano)$/u.exec(w), es = m && `${m[1]}r`;
  return es && Object.hasOwn(VERBS, es) && VERBS[es] !== `${m![1]}re` && VERBS[es].slice(0, 4) !== es.slice(0, 4) ? { es, inf: VERBS[es] } : undefined;
}

const plural = (it: string): string | undefined => { const n = nounOf(it); if (!n && adjOf(it)?.n === "s") return inflect(it, tagsOf(it).find((t) => /^[MFA]/.test(t))!.replace(/s$/, "p")); return n?.n === "s" ? inflect(it, `${n.g === "m" ? "M" : "F"}p`) : n && !n.n ? it : undefined; };
export type Known = { tongue?: (w: string) => "it" | "es" | undefined; italian?: (w: string) => string | undefined };
/**
 * Una palabra que no es italiana, si es española: cómo se dice y, si hace falta, por qué. `before` y `after` son las palabras de al lado. Nada si no se
 * sabe: nunca se inventa.
 */
export function fromSpanish(word: string, { tongue, italian }: Known, at: { before?: string; after?: string; verbs?: VerbsDoc } = {}): { good: string; why?: string } | undefined {
  const w = word.toLowerCase().normalize("NFC"), before = (at.before ?? "").toLowerCase(), dets = /^(?:un|uno|una|il|lo|la|del|dello|della|nel|questo|quel|mio|tuo|suo)$/;
  if (w === "sobre") return dets.test(before) ? { good: "busta", why: "El sobre de una carta es «la busta»." } : { good: "su" };
  if (w === "ola" || w === "olas") return { good: WORDS[w], why: "La ola del mar es «l'onda», en plural «le onde»." };
  if (w === "euros") return { good: "euro", why: "«Euro» no cambia en plural: un euro, dieci euro." };
  if (w === "barrio") return { good: "quartiere" };
  if (isItalian(w) && !/^(?:duele|en|suelo|barato|barata)$/.test(w)) return undefined;
  if (before === "non" && Object.hasOwn(ORDERS, w) && /are$|ere$|ire$/.test(ORDERS[w])) return { good: ORDERS[w], why: "Para pedirle a un amigo que no haga algo va «non» + infinitivo." };
  if (Object.hasOwn(WORDS, w)) return { good: WORDS[w] };
  if (Object.hasOwn(ORDERS, w) && !/^(?:lui|lei|che|si)$/.test(before) && !/are$|ere$|ire$/.test(ORDERS[w])) return { good: ORDERS[w] };
  const verb = spanishVerb(w, at.verbs);
  if (verb && !dets.test(before)) return { good: verb.good };
  // «Verdes», «grandes»: el diccionario las da con el mismo «verde» del singular, y hace falta «verdi» (docs/loop/ronda-22-profesor.md, I5).
  const direct = italian?.(w), alone = /s$/.test(w) ? [w.replace(/s$/, ""), w.replace(/es$/, "")].find((one) => one !== w && one.length > 2 && (one === direct || italian?.(one) === direct)) : undefined;
  if (direct && !(alone && plural(direct))) return { good: direct };
  // «Perros», «llaves», «luces»: el singular español da la palabra, y el diccionario, su plural.
  for (const one of [w.replace(/s$/, ""), w.replace(/ces$/, "z"), w.replace(/es$/, "")]) {
    const it = one !== w && one.length > 2 ? italian?.(one) ?? (one === direct ? direct : undefined) : undefined, many = it && plural(it);
    if (it) return { good: many ?? it, why: many && many !== it ? `Uno es «${it}»; varios, «${many}».` : undefined };
  }
  // «Perri», «caballi»: la palabra española con el plural italiano.
  if (/[ie]$/.test(w) && !tongue?.(w)) for (const one of [w.replace(/[ie]$/, "o"), w.replace(/[ie]$/, "a")]) {
    const it = italian?.(one), many = it && plural(it);
    if (many && tongue?.(one) === "es") return { good: many, why: `Sale del español «${one}»: uno es «${it}» y varios, «${many}».` };
  }
  return undefined;
}
/** Sin tildes: «carniceria» es «carnicería». */
export const bare = strip;
