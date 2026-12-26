/**
 * Errores típicos del hispanohablante (docs/loop/ronda-08-profesor.md, I1 e I2): cada regla nombra su error y calla ante la frase correcta parecida.
 * La última prueba es la regla de oro: ninguna oración del paquete recibe un error.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readPack } from "../test/realPack";
import { glossesOf, tongueOf } from "../ui/kit/RulesContext";
import type { ContentPack } from "../content/load";
import { diagnose, isCertain } from "./diagnose";
import { closest } from "./equivalents";
import { capitalNote, taughtError, typicalErrors } from "./typicalErrors";
import { acceptedForms, gradeWrite } from "./write";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), verbs: read("verbs.json"), readingWords: read("reading_words.json"), lexemes: read("lexemes.json") } as ContentPack;
const g = glossesOf(pack), tables = { verbs: pack.verbs, tongue: tongueOf(pack), gloss: (w: string) => g.get(w) };
/** Lo que ve quien escribe: solo lo seguro. */
const sure = (es: string, said: string, ...stored: string[]) => {
  const accepted = acceptedForms(stored, es);
  return diagnose(said, gradeWrite(said, stored, es).best, { ...tables, es, accepted }).filter(isCertain).join(" · ").replace(/\u2060/g, "");
};

describe("nombra la causa", () => {
  it.each<[string, string, string, RegExp]>([
    // Mandato negativo
    ["¡No seas ridículo!", "Non sei ridicolo!", "Non essere ridicolo!", /^Mandato negativo: .*«non essere»/],
    ["No hagas esto.", "Non fai questo.", "Non fare questo.", /«non fare», no «non fai»/],
    ["No llegues tarde.", "Non arriva tardi.", "Non arrivare tardi.", /«non arrivare»/],
    ["No digas esa palabra.", "Non di' quella parola.", "Non dire quella parola.", /«non dire»/],
    // Hay que, tener que, bisogna di
    ["Hay que comprar pan.", "C'è che comprare il pane.", "Bisogna comprare il pane.", /«c'è che» no existe en italiano\. Se dice «bisogna comprare»/],
    ["Había que tomar una decisión.", "C'era che prendere una decisione.", "Bisognava prendere una decisione.", /«bisognava prendere»/],
    ["Mañana habrá que levantarse a las seis.", "Domani ci sarà che alzarsi alle sei.", "Domani bisognerà alzarsi alle sei.", /«ci sarà che» no existe/],
    ["Había que tomar una decisión.", "Bisognava di prendere una decisione.", "Bisognava prendere una decisione.", /Sobra «di».*«bisognava prendere»/],
    ["Hay que lavarse las manos.", "Bisogna che lavarsi le mani.", "Bisogna lavarsi le mani.", /Sobra «che».*«bisogna lavarsi»/],
    ["Tengo que ir a trabajar.", "Ho che andare al lavoro.", "Devo andare al lavoro.", /«dovere»|«devo andare»/],
    ["Quiero ser enfermero.", "Voglio di essere infermiere.", "Voglio essere infermiere.", /Sobra «di»/],
    // Concordancia: dice con qué
    ["Tus manos están limpias.", "Le tue mani sono puliti.", "Le tue mani sono pulite.", /«pulite» concuerda con «mani», que es femenino plural/],
    ["Ella se levantó.", "Lei si è alzato.", "Lei si è alzata.", /«alzata».*(?:«lei»|«ella»).*femenino/],
    ["Nos divertimos.", "Ci siamo divertito.", "Ci siamo divertiti.", /varias personas.*«divertiti»/],
    ["Estoy furiosa.", "Sono furioso.", "Sono furiosa.", /la consigna dice «furiosa»/],
    ["Llena este formulario.", "Compila questa modulo.", "Compila questo modulo.", /«modulo» es masculino: «questo modulo»/],
    ["Esta flor es bonita.", "Questa fiore è bella.", "Questo fiore è bello.", /«fiore» es masculino/],
    ["Ella se baña cada mañana.", "Lei fa il bagno ogni mattine.", "Lei fa il bagno ogni mattina.", /después de «ogni» va siempre el singular/],
    ["¿Tiene gatos?", "Ha degli gatti?", "Ha dei gatti?", /delante de «gatti».*«dei»/],
    ["Ese estudiante es italiano.", "Quel studente è italiano.", "Quello studente è italiano.", /«quello studente»/],
    ["Tienes una linda sonrisa.", "Hai un bello sorriso.", "Hai un bel sorriso.", /«bel sorriso»/],
    // Pronombre y participio
    ["Los detuviste.", "Gli hai fermati.", "Li hai fermati.", /Pronombre: va «li»/],
    ["¿Las encontraron?", "Li avete trovate?", "Le avete trovate?", /Pronombre: va «le»/],
    ["La vi hace dos años.", "L'ho visto due anni fa.", "L'ho vista due anni fa.", /«l'ho vista»/],
    ["A ella le falta sentido común.", "Gli manca il buon senso.", "Le manca il buon senso.", /va «le», que es «a ella»/],
    ["Me gusta el sol.", "Me piace il sole.", "Mi piace il sole.", /en italiano .*«mi»/],
    ["No puedo soportarlo.", "Non posso lo sopportare.", "Non posso sopportarlo.", /«posso sopportarlo»/],
    // Verbos que se confunden
    ["Helen tiene diecisiete años.", "Helen è diciassette anni.", "Helen ha diciassette anni.", /La edad se dice con «avere»/],
    ["Tengo hambre.", "Sono fame.", "Ho fame.", /«Tener hambre» va con «avere»/],
    ["No tengo perro.", "Non tengo un cane.", "Non ho un cane.", /«Tener» casi siempre es «avere»/],
    ["No soy tímido.", "Non sto timido.", "Non sono timido.", /se dice con «essere»/],
    ["Mi madre está mejor.", "Mia madre è meglio.", "Mia madre sta meglio.", /se dice con «stare»/],
    ["Hay sesenta segundos en un minuto.", "C'è sessanta secondi in un minuto.", "Ci sono sessanta secondi in un minuto.", /plural va «ci sono»/],
    ["Había un castillo en la colina.", "C'erano un castello sulla collina.", "C'era un castello sulla collina.", /va «c'era», no «c'erano»/],
    ["Antiguamente había un puente aquí.", "Anticamente aveva un ponte qui.", "Anticamente c'era un ponte qui.", /«c'era», no «aveva»/],
    ["Todavía no ha llegado.", "Non ha ancora arrivato.", "Non è ancora arrivato.", /«essere», no con «avere»/],
    ["Pocos estudiantes saben leer en latín.", "Pochi studenti conoscono leggere il latino.", "Pochi studenti sanno leggere il latino.", /es «sapere»/],
    // Tiempo y números
    ["Hoy es uno de septiembre.", "Oggi è il uno settembre.", "Oggi è il primo settembre.", /«il primo/],
    ["Hay diecinueve estudiantes.", "Ci sono dieci e nove studenti.", "Ci sono diciannove studenti.", /una sola palabra, sin «e»: «diciannove»/],
    ["Se fue hace diez minutos.", "È partito fa dieci minuti.", "È partito dieci minuti fa.", /«dieci minuti fa»/],
    ["Tardo media hora.", "Metto mezz'ora.", "Ci metto mezz'ora.", /Falta «ci»/],
    // Preposiciones
    ["Necesito un mapa.", "Ho bisogno una mappa.", "Ho bisogno di una mappa.", /Falta la preposición «di»/],
    ["Voy a dar clases en Gales.", "Vado insegnare in Galles.", "Vado a insegnare in Galles.", /«vado a insegnare»/],
    ["Tengo un millón de dólares.", "Ho un milione dollari.", "Ho un milione di dollari.", /«milione di dollari»/],
    ["Hay que lavarse las manos antes de comer.", "Bisogna lavarsi le mani prima mangiare.", "Bisogna lavarsi le mani prima di mangiare.", /«prima di mangiare»/],
    ["No estoy enamorado de ella.", "Non sono innamorato da lei.", "Non sono innamorato di lei.", /«innamorato di/],
    ["Odio a sus padres.", "Odio ai suoi genitori.", "Odio i suoi genitori.", /Sobra la «a»/],
    ["Los hombres son más altos que las mujeres.", "Gli uomini sono più alti che le donne.", "Gli uomini sono più alti delle donne.", /va «di», no «che»/],
    // Calcos, ortografía y vocabulario
    ["Me di cuenta del error.", "Mi sono dato conto dell'errore.", "Mi sono reso conto dell'errore.", /«rendersi conto»/],
    ["Quiero dar un paseo.", "Voglio dare una passeggiata.", "Voglio fare una passeggiata.", /«fare una passeggiata»/],
    ["¿Por qué no me avisaste?", "Per che non mi hai avvisato?", "Perché non mi hai avvisato?", /una sola palabra: «perché»/],
    ["Cada una tiene su sitio.", "Ogni una ha il suo posto.", "Ognuna ha il suo posto.", /«ognuna»/],
    ["Mi padre maneja bien.", "Il mio padre guida bene.", "Mio padre guida bene.", /«mio padre», no «il mio padre»/],
    ["Hay que reservar una mesa.", "Bisogna reservare un tavolo.", "Bisogna prenotare un tavolo.", /«reservare» no existe en italiano.*«prenotare»/],
    ["Él se levanta temprano.", "Lui si alza temprano.", "Lui si alza presto.", /«temprano» no se dice así/],
    ["Él salió.", "Lui è salito.", "Lui è uscito.", /Falso amigo: «salito».*«uscito»/],
    ["El tren sale a las seis.", "Il treno sale alle sei.", "Il treno parte alle sei.", /Falso amigo: «sale»/],
    ["El bar está a la izquierda.", "Il bar è a destra.", "Il bar è a sinistra.", /«destra» es «derecha»/],
  ])("%s ✗ %s", (es, said, right, re) => { expect(sure(es, said, right)).toMatch(re); });
});

describe("calla cuando puede ser correcto", () => {
  it.each<[string, string, string]>([
    ["Nací en julio.", "Sono nato a luglio.", "Sono nata a luglio."],   // nadie dijo que hable una mujer
    ["Me senté al lado de ella.", "Mi sono seduto accanto a lei.", "Mi sono seduta accanto a lei."],
    ["Estamos en Italia.", "Stiamo in Italia.", "Siamo in Italia."],
    ["El gato está debajo de la mesa.", "Il gatto sta sotto il tavolo.", "Il gatto è sotto il tavolo."],
    ["¿Qué tienes en la mano?", "Cosa tieni in mano?", "Cos'hai in mano?"],
    ["Hay un gato.", "Vi è un gatto.", "C'è un gatto."],
    ["Los estoy ayudando.", "Vi sto aiutando.", "Li sto aiutando."],   // «los» también son «ustedes»
    ["Tenía que volver a Boston.", "Doveva tornare a Boston.", "Dovevo tornare a Boston."],
    ["Tienen que verlo.", "Dovete vederlo.", "Devono vederlo."],
    ["Tom tuvo que irse.", "Tom è dovuto partire.", "Tom ha dovuto partire."],
    ["Las encontré.", "Le ho incontrate.", "Le ho trovate."],
    ["No hables de esa manera.", "Non parlare in questo modo.", "Non parlare in quel modo."],
    ["Tom espera verte en octubre.", "Tom spera di vederti a ottobre.", "Tom spera di vederti in ottobre."],
    ["Aquella mesa está sucia.", "Quel tavolo è sporco.", "Quella tavola è sporca."],
    ["Le he pedido que venga.", "Gli ho chiesto di venire.", "Le ho chiesto di venire."],
    ["Ven a las seis, no antes.", "Vieni alle sei, non prime.", "Vieni alle sei, non prima."],   // «sei» es el número, no «eres»
    ["No debes mimar a tu hijo.", "Non devi viziare tuo figlio.", "Non viziare tuo figlio."],
    ["El niño tiene una manzana en el bolsillo.", "Il ragazzo tiene una mela in tasca.", "Il ragazzo ha una mela in tasca."],
    ["La tienda cierra a las once.", "Il negozio chiude alle ventitré.", "Il negozio chiude alle undici."],
    ["Todos somos monos.", "Siamo tutti scimmie.", "Tutti noi siamo scimmie."],
    ["Mi hermano menor nunca ayuda.", "Il mio fratello minore non aiuta mai.", "Il mio fratellino non aiuta mai."],
  ])("%s ✓ %s", (es, said, right) => { expect(typicalErrors(said, right, [right], { ...tables, es })).toEqual([]); });
});

describe("el error de la lección no suma como acierto", () => {
  const taught = (es: string, said: string, right: string, codes: string[]) => taughtError(said, right, [right], { ...tables, es }, codes);
  it("la forma de la lección con otra persona es el error de la lección", () => {
    expect(taught("¡No seas ridículo!", "Non sei ridicolo!", "Non essere ridicolo!", ["ERR_IMPERATIVO_NEG"])).toMatch(/^Mandato negativo/);
    expect(taught("Hay que comprar pan.", "C'è che comprare il pane.", "Bisogna comprare il pane.", ["ERR_BISOGNA"])).toMatch(/«c'è che»/);
  });
  it("otro error se nombra, pero la lección vale", () => {
    expect(taught("Hay que llenar este formulario.", "Bisogna compilare questa modulo.", "Bisogna compilare questo modulo.", ["ERR_BISOGNA"])).toBeUndefined();
  });
});

it("en un dictado no se duda de si lo tuyo también vale", () => {
  const c = diagnose("Vado al parco domani.", "Vado al mercato domani.", { ...tables, exact: true }).join(" ");
  expect(c).not.toBe(""); expect(c).not.toMatch(/no sabe si/);
});
it("meses y días con mayúscula: un aviso, y solo en medio de la frase", () => {
  expect(capitalNote("Vengo a Luglio.", "Vengo a luglio.")).toMatch(/minúscula.*«luglio»/);
  expect(capitalNote("Lunedì vengo.", "Vengo lunedì.")).toBeUndefined();
});

it("ninguna oración del paquete recibe un error, aunque se compare con sus otras versiones", () => {
  const bad: string[] = [];
  // «Le he pedido que venga (a él…)» guarda también «le ho chiesto»: ahí la nota sobre «gli» es cierta.
  // «Mi svegliai» vale por «Me desperté», y es cierto que ese pasado es el de las novelas (ronda 14).
  // «Non riuscii a trovare…»: lo mismo con «riuscii» (ronda 19).
  // «La respuesta de la app dice «ha parlato»…, «parlò» es el passato remoto»: cierto, y no dice que esté mal (ronda 24). Se mira aparte que de verdad lo sea.
  // «En quince minutos» puede ser «in» (lo que tarda) o «tra» (dentro de): la app guarda las dos (ronda 17).
  for (const s of pack.sentences.filter((x) => x.id !== "s_6141494" && x.id !== "s_5345809" && x.id !== "s_3564817" && x.id !== "s_1337135")) {
    const forms = [s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])];
    for (const x of forms) {
      const others = forms.filter((y) => y !== x);
      const found = [...(others.length ? typicalErrors(x, closest(x, others), others, { ...tables, es: s.es }) : []).map((t) => t.text), ...diagnose(x, x, { ...tables, es: s.es, accepted: forms })];
      const wrong = found.filter((t) => { const past = /«(\p{L}+)» es el passato remoto/u.exec(t)?.[1]; return !past || /^(?:così|può|però)$/iu.test(past); });
      if (wrong.length) bad.push(`${s.id} ${x} → ${wrong[0]}`);
    }
  }
  expect(bad).toEqual([]);
}, 300_000);
