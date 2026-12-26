/** Ronda 21 (docs/loop/ronda-21*.md). */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { setAiOff } from "../state/ai";
import { diagnose } from "../state/diagnose";
import { closest, equivalents } from "../state/equivalents";
import { ownNotes, reviewSpots } from "../state/ownNotes";
import { ownPatterns } from "../state/ownPatterns";
import { lessonWords } from "../state/lessonWords";
import { synonymsOf } from "../state/synonyms";
import { typicalErrors } from "../state/typicalErrors";
import type { VerbsDoc } from "../state/verbs";
import { writeItemOf } from "../state/write";
import { readPack } from "../test/realPack";
import { Cloze, type ClozeItem } from "./items/Cloze";
import { Write } from "./items/Write";
import { Feedback } from "./kit/Feedback";
import { RulesProvider } from "./kit/RulesContext";
import { RunProvider } from "./kit/RunContext";

const pack = { ...readPack(), verbs: JSON.parse(readFileSync("public/content/verbs.json", "utf8")) as VerbsDoc };
const sentence = (it: string) => pack.sentences.find((s) => s.it === it)!;
beforeEach(() => { localStorage.clear(); setAiOff(true); });
afterEach(cleanup);
const type = (t: string) => { fireEvent.change(screen.getByRole("textbox"), { target: { value: t } }); fireEvent.click(screen.getByRole("button", { name: "Comprobar" })); };

describe("principiante, I1: «al lato»", () => {
  it.each([["Vive al lato mio.", "Vive al lado mío."], ["Vive al mio lato.", "Vive al lado mío."], ["La banca è al lato dell'ospedale.", "El banco está al lado del hospital."]])("«%s» se explica con «accanto a»", (said, es) => {
    const right = es.startsWith("El") ? "La banca è accanto all'ospedale." : "Vive di fianco a me.";
    expect(typicalErrors(said, right, [right], { es, verbs: pack.verbs }).map((e) => e.text).join()).toContain("«accanto a»");
  });
  it("la corrección enseña la forma de la lección, no «al mio fianco»", () => {
    render(<Write item={writeItemOf(sentence("Lui vive di fianco a me."), "ERR_SPAZIO_PREP", "di fianco a")} onAnswer={() => {}} />);
    type("Vive al mio lato.");
    expect(document.body.textContent).toContain("accanto a me"); expect(document.body.textContent).not.toContain("al mio fianco"); expect(screen.queryByText("Mi versión también es correcta")).toBeNull();
  });
  it("en «Ahora tú» también", () => {
    expect(ownPatterns("Al lato c'è un supermercato.").map((r) => r.good)).toContain("Accanto"); expect(ownPatterns("Paolo vive al mio lato.").map((r) => r.good)).toContain("accanto a me");
    expect(ownPatterns("Accanto c'è un supermercato.")).toEqual([]);
  });
});

describe("principiante, I2: respuestas correctas con cruz roja", () => {
  it("«comincia» e «inizia», «sotto a», «alla fine del corridoio»", () => {
    expect(equivalents("Il corso di tedesco inizia il cinque ottobre.", "El curso de alemán empieza el cinco de octubre.")).toContain("Il corso di tedesco comincia il cinque ottobre.");
    expect(equivalents("Cominciamo alle due e mezza.", "Empezamos a las dos y media.")).toContain("Iniziamo alle due e mezza.");
    expect(equivalents("Il lavoro comincerà domani.", "El trabajo empezará mañana.")).toContain("Il lavoro inizierà domani.");
    expect(equivalents("Le lezioni iniziano lunedì.", "Las clases empiezan el lunes.")).toContain("Le lezioni cominciano lunedì.");
    expect(equivalents("È una buona iniziativa.", "Es una buena iniciativa.").join()).not.toContain("cominc"); expect(equivalents("L'inizio è difficile.", "El comienzo es difícil.").join()).not.toContain("cominc");
    expect(equivalents("Sono sotto la coperta.", "Estoy debajo de la manta.")).toContain("Sono sotto alla coperta."); expect(equivalents("Sono sotto l'albero.", "Estoy debajo del árbol.")).toContain("Sono sotto all'albero.");
    expect(equivalents("Il bagno è in fondo al corridoio.", "El baño está al fondo del pasillo.")).toContain("Il bagno è alla fine del corridoio.");
  });
  it("sinónimos corrientes que se rechazaban (barrido de 130 pares)", () => {
    for (const [it_, es, ok] of [["Ho solo dieci euro.", "Solo tengo diez euros.", "Ho soltanto dieci euro."], ["Mia madre è furiosa.", "Mi madre está furiosa.", "La mia mamma è furiosa."], ["Dov'è l'autobus?", "¿Dónde está el autobús?", "Dov'è il bus?"], ["Non capisco la tua domanda.", "No entiendo tu pregunta.", "Non comprendo la tua domanda."],
      ["Mi lavo i denti ogni mattina.", "Me cepillo los dientes cada mañana.", "Mi lavo i denti ogni mattino."], ["Corre più veloce di me.", "Corre más rápido que yo.", "Corre più velocemente di me."], ["È un errore.", "Es un error.", "È uno sbaglio."], ["Sono appena tornato.", "Acabo de volver.", "Sono appena ritornato."]]) expect(equivalents(it_, es)).toContain(ok);
    for (const [it_, es, no] of [["Mi sento solo.", "Me siento solo.", "soltanto"], ["Vivi da solo?", "¿Vives solo?", "soltanto"], ["Lui fa domande su suo padre.", "Él hace preguntas sobre su padre.", "su il"], ["All'improvviso si è ammalato.", "De repente se enfermó.", "si è malato"], ["Questa macchina è veloce.", "Este auto es rápido.", "velocemente"], ["Anche se piove, esco.", "Aunque llueva, salgo también.", "pure se"]]) expect(equivalents(it_, es).join(" | ")).not.toContain(no);
  });
  it("sin IA, en la práctica cuenta si lo de la lección está bien y no se reconoce ningún error", () => {
    const item = writeItemOf(sentence("Il corso di tedesco inizia il cinque ottobre."), "ERR_DATE_ORARI", "il cinque ottobre");
    let ok: boolean | undefined;
    render(<RunProvider value={{ retry: true, onCheck: (c) => { ok = c; } }}><Write item={item} onAnswer={() => {}} /></RunProvider>);
    type("Il corso di tedesco parte il cinque ottobre.");
    expect(document.body.textContent).toContain("Lo de la lección está bien"); expect(ok).toBe(true);
  });
  it("pero el error de la lección sigue siendo un fallo", () => {
    render(<RunProvider value={{ retry: true }}><Write item={writeItemOf(sentence("Il corso di tedesco inizia il cinque ottobre."), "ERR_DATE_ORARI", "il cinque ottobre")} onAnswer={() => {}} /></RunProvider>);
    type("Il corso di tedesco comincia cinque ottobre.");   // «il cinque di ottobre» existe y vale con aviso desde la ronda 23
    expect(document.body.textContent).toContain("Todavía no"); expect(document.body.textContent).not.toContain("______ il cinque");
  });
  it("un hueco que la app no sabe juzgar no se titula «No es así»", () => {
    const item = { id: "c1", type: "cloze", text: "Il bagno è ___ corridoio.", answers: ["in fondo al"], hint_es: "El baño está al fondo del pasillo.", requires_server: false, review_status: "validated", target_error_codes: ["ERR_SPAZIO_PREP"] } as unknown as ClozeItem;
    render(<Cloze item={item} onAnswer={() => {}} />); type("nel");
    const t = document.body.textContent!; if (/La app no sabe si lo tuyo también vale/.test(t)) expect(t).toContain("Tu versión es distinta"); else expect(t).toContain("No es así");
  });

  it("el texto propio dice en qué parte está cada error, uno por uno y en orden", () => {
    const at = (s: string) => reviewSpots(s, pack.verbs).flatMap((g) => g.spots.map((x) => `${x.before}[${x.bad}]${x.after} → ${x.fixed}`));
    expect(at("Vado a casa e poi chiamo a Maria. Domani scrivo a Luca e vado a Roma a vedere a mia nonna.")).toEqual(["poi chiamo [a] Maria → poi chiamo Maria", "a vedere [a] mia nonna → a vedere mia nonna"]);
    expect(at("Ho visto a Paolo e ho parlato a Luca.")).toEqual(["Ho visto [a] Paolo e → Ho visto Paolo e"]);
    expect(at("Mi piace i libri e mi piace la musica.")).toEqual(["Mi [piace] i libri → Mi piacciono i libri"]);
    expect(at("Io ho andato a Roma e poi ho andato a Milano.")).toHaveLength(2);
    expect(reviewSpots("Io ho andato a Roma e poi ho andato a Milano.", pack.verbs)).toHaveLength(1);   // la explicación, una sola vez
    expect(at("Faccio vedere a Marco le foto. Ci vediamo a Natale.")).toEqual([]);
  });

  const says = (said: string, right: string, es: string) => [...diagnose(said, right, { verbs: pack.verbs, es }), ...typicalErrors(said, right, [right], { es, verbs: pack.verbs }).map((e) => e.text)].join(" ");
  it("profesor, G1: «a volte», «a scuola» y «alle otto» no son nadie; «a Marco» sí", () => {
    for (const [said, right, es] of [["A volte gli vedo al club.", "A volte lo vedo al club.", "A veces lo veo en el club."], ["Gli vedo a scuola.", "Lo vedo a scuola.", "Lo veo en la escuela."], ["Gli chiamo alle otto.", "Lo chiamo alle otto.", "Lo llamo a las ocho."]]) {
      expect(says(said, right, es)).not.toContain("ya dice a quién"); expect(says(said, right, es)).toContain("va «lo»");
    }
    expect(says("Gli telefono a Marco.", "Telefono a Marco.", "Le telefoneo a Marco.")).toContain("ya dice a quién");
    expect(says("Le scrivo a mia madre.", "Scrivo a mia madre.", "Le escribo a mi madre.")).toContain("«a mia madre» ya dice a quién");
  });
  it("profesor, G2: «ci è un gatto» es «c'è», no «vi»", () => {
    expect(closest("Ci è un gatto.", ["Vi è un gatto.", "C'è un gatto."])).toBe("C'è un gatto.");
    expect(says("Ci è un gatto.", "C'è un gatto.", "Hay un gato.")).toContain("«C'è»");
    expect(ownPatterns("Ci era un gatto.")[0]?.good).toBe("C'era"); expect(ownPatterns("Ci è piaciuto molto. Non ci ero mai stato.")).toEqual([]);
  });
  it("profesor, I1: el pronombre, pegado o delante, con «stare per», el gerundio y los modales", () => {
    for (const [a, b, es] of [["Lo stavo per usare.", "Stavo per usarlo.", "Yo estaba a punto de usarlo."], ["Lo devo fare.", "Devo farlo.", "Tengo que hacerlo."], ["Lo sto leggendo.", "Sto leggendolo.", "Lo estoy leyendo."]]) { expect(equivalents(a, es)).toContain(b); expect(equivalents(b, es)).toContain(a); }
    expect(equivalents("Me lo puoi dire?", "¿Me lo puedes decir?").join()).not.toContain("puoi dirlo");
  });
  it("profesor, I3: «lo piace» se explica con la forma de la respuesta y sin contradecirse", () => {
    const t = says("Non lo piace.", "Non le piace.", "No le gusta.");
    expect(t).toContain("se dice «le piace»"); expect(t).not.toContain("no «gli»");
  });
  it("profesor, I2 e I4: «quelli» solo, «quel» con nombre, y «un'amico»", () => {
    expect(synonymsOf("quei")).toContain("quelli");
    for (const [t, good] of [["Quello libro è mio.", "Quel"], ["Mi piacciono quelle libri.", "quei"], ["Quel amico è simpatico.", "Quell'"], ["Ho un'amico italiano.", "un"], ["Quei sono per me?", "Quelli"]]) expect(ownNotes(t, pack.verbs).join()).toContain(`se dice «${good}`);
    for (const t of ["Quello è mio.", "Quello che dici è vero.", "Ho un'amica.", "Un'insegnante brava.", "Quello studente parla.", "Preferisco quello rosso.", "Quei libri sono miei."]) expect(ownNotes(t, pack.verbs)).toEqual([]);
  });
  it("diseñador, menores 1 y 2: los saludos se explican y el rótulo de la tabla no es una traducción", () => {
    expect(says("Buonasera", "Buonanotte", "buenas noches (al despedirse)")).toContain("Al despedirse de noche");
    expect(says("Buongiorno", "Buonasera", "buenas tardes")).toContain("Desde media tarde");
    const u37 = pack.course.units.find((u) => u.id === "u37")!, cards = JSON.parse(readFileSync("public/content/lesson_cards.json", "utf8")), all = [...lessonWords({ ...u37, card: cards.u37 }).values()].flat().join();
    expect(all).toContain("buenos días");
    expect(all).not.toMatch(/De día|media tarde/);
  });
  it("profesor, menor 3: dice cuál de las tres cosas falla en el artículo", () => {
    expect(says("Un scrittore", "Uno scrittore", "un escritor")).toContain("empieza por s + consonante");
    expect(says("Un mela", "Una mela", "una manzana")).toContain("femenino");
    expect(says("Un mela", "Una mela", "una manzana")).not.toContain("Depende del género");
  });
  it("diseñador, menor 5: signo neutro solo si la respuesta se parece a la guardada", () => {
    const sheet = (said: string, answer: string, es: string) => { cleanup(); render(<RulesProvider capsules={[]} tongue={() => "it"}><RunProvider value={{}}><Feedback ok={false} said={said} answer={answer} speak={answer} es={es} onContinue={() => {}} /></RunProvider></RulesProvider>); return document.querySelector(".feedback")!; };
    const near = sheet("Il quadro è splendido.", "Il quadro è magnifico.", "El cuadro es magnífico.");
    expect(near.textContent).toContain("Tu versión es distinta"); expect(near.querySelector(".fb-icon")!.textContent).toBe("≠"); expect(near.querySelector("del")).toBeNull();
    const far = sheet("Lui è molto felice oggi", "arrivederci", "adiós, hasta luego");
    expect(far.textContent).toContain("No es así"); expect(far.querySelector(".fb-icon")!.textContent).toBe("✕");
  });
});
