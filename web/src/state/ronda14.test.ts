/** Ronda 14 del loop (docs/loop/ronda-14.md): los errores que enseña cada lección, explicados por su causa, en «Traduce» y en «Ahora tú». */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readPack } from "../test/realPack";
import { tongueOf } from "../ui/kit/RulesContext";
import { diagnose, isCertain } from "./diagnose";
import { ownNotes } from "./ownNotes";
import { personHint } from "./write";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), verbs: read("verbs.json"), readings: read("readings.json"), readingWords: read("reading_words.json"), lexemes: read("lexemes.json") } as Parameters<typeof tongueOf>[0], tongue = tongueOf(pack);
const why = (said: string, right: string, es: string) => diagnose(said, right, { verbs: pack.verbs, tongue, es, accepted: [right] });
const own = (text: string, codes: string[] = []) => ownNotes(text, pack.verbs, null, { codes, tongue }).join(" | ");

describe("la explicación dice la causa", () => {
  it.each([
    ["Voglio un libro.", "Vorrei un libro.", "Quisiera un libro.", "«quisiera» es «vorrei»"],
    ["Non faccia questo.", "Non fare questo.", "No hagas esto.", "«non fare»"],
    ["Non dillo.", "Non dirlo.", "No lo digas.", "«non dirlo»"],
    ["Non sei già mio amico.", "Non sei più mio amico.", "Ya no eres mi amigo.", "«ya no» es «non… più»"],
    ["Ci vuole una cioccolata calda?", "Chi vuole una cioccolata calda?", "¿Quién quiere chocolate caliente?", "«quién» se escribe «chi»"],
    ["Buonanotte a tutti.", "Buonasera a tutti.", "Buenas noches a todos. (al llegar)", "solo al despedirse"],
    ["Sto abbastanza stanco.", "Sono abbastanza stanco.", "Estoy bastante cansado.", "se dice con «essere»"],
    ["Ero tardi a scuola.", "Ero in ritardo a scuola.", "Yo iba tarde a la escuela.", "«essere in ritardo»"],
    ["Esco in dieci minuti.", "Io esco tra dieci minuti.", "Yo salgo dentro de diez minutos.", "es «tra»"],
    ["Siamo tre anni studiando inglese.", "Da tre anni studiamo inglese.", "Llevamos tres años estudiando inglés.", "«llevar» un tiempo"],
    ["Quanti fratelli hai? Ho due.", "Quanti fratelli hai? Ne ho due.", "¿Cuántos hermanos tienes? Tengo dos.", "Falta «ne»"],
    ["Io vado ogni anno.", "Io ci vado ogni anno.", "Yo voy allí todos los años.", "Falta «ci»"],
    ["Mi dici il tuo nome.", "Dimmi il tuo nome.", "Dime tu nombre.", "detrás del verbo y pegado: «dimmi»"],
    ["Aspette un attimo, signore, per favore.", "Aspetti un attimo, signore, per favore.", "Espere un momento, señor, por favor. (usted)", "el pedido a usted"],
    ["Scrivi il suo nome.", "Scriva il suo nome.", "Escriba su nombre. (usted)", "el pedido a usted"],
    ["Veniti qui!", "Venite qui!", "¡Vengan aquí!", "con «voi» termina en «-te»"],
    ["Eravamo lì.", "Siamo stati lì.", "Estuvimos allí.", "«siamo stati»"],
    ["Dormii bene.", "Ho dormito bene.", "Dormí bien.", "el pasado de las novelas"],
    ["Ho appena alzato.", "Mi sono appena alzato.", "Acabo de levantarme.", "también lleva pronombre"],
    ["Oggi è il uno maggio.", "Oggi è il primo maggio.", "Hoy es primero de mayo.", "«il primo»"],
    ["Chiama alla polizia!", "Chiama la polizia!", "¡Llama a la policía!", "Sobra la «a»"],
    ["Anche mi piace ballare.", "Anche a me piace ballare.", "A mí también me gusta bailar.", "«anche a me»"],
    ["Non ascolta i suoi parenti.", "Non ascolta i suoi genitori.", "Ella no escucha a sus padres.", "Aquí va «genitori»"],
    ["Fa molto calore oggi.", "Fa molto caldo oggi.", "Hace mucho calor hoy.", "Aquí va «caldo»"],
    ["Ya sono pronto.", "Io sono già pronto.", "Ya estoy preparado.", "Aquí va «già»"],
  ])("%s → %s", (said, right, es, text) => { const c = why(said, right, es); expect(c[0], c.join(" | ")).toContain(text); expect(isCertain(c[0])).toBe(true); });
  it("una frase correcta que dice lo mismo no recibe esas explicaciones", () => {
    for (const [said, right, es] of [["Non faccia questo.", "Non faccia questo.", "No haga esto. (usted)"], ["Voglio un libro.", "Voglio un libro.", "Quiero un libro."], ["Torno in un'ora.", "Torno in un'ora.", "Vuelvo en una hora."]]) expect(why(said, right, es), said).toEqual([]);
  });
});

describe("«Ahora tú»: los errores de la lección con cualquier palabra", () => {
  it.each([
    ["Lui bere molto.", "«Lui beve»"], ["Io vado ci ogni anno.", "«ci vado»"], ["A Marta le piacciono i gatti.", "una sola vez"], ["Ho alcun problema.", "«qualche»"], ["Esco dentro dieci minuti.", "«tra dieci minuti»"], ["C'è avuto un incidente.", "«C'è stato»"],
    ["Grazie molto, signora.", "«Molte grazie»"], ["Scusimi, signora.", "«Mi scusi»"], ["È il tu DVD?", "«tuo»"], ["Stiamo a punto per cenare.", "«Stiamo per»"], ["Condivido quello dici.", "«quello che»"], ["Ho qualcuna amica.", "«qualche amica»"], ["Bisogna di studiare.", "«Bisogna»"],
    ["Mai bevo caffè.", "non bevo mai"], ["Vivo qui da cinque anni fa.", "«da cinque anni»"], ["Sto a punto di uscire.", "«Sto per»"],
  ])("%s", (text, note) => expect(own(text)).toContain(note));
  it("lo que se parece y está bien no se marca", () => {
    for (const ok of ["Ho messo su famiglia.", "Ha nascosto le chiavi sotto dei fogli.", "Non ho alcun problema.", "Io ci penso spesso.", "A lei piacciono i gatti.", "Non ne ho alcuna.", "Buonanotte, a domani!", "Lo scrittore ci è molto noto."]) expect(own(ok), ok).toBe("");
  });
});

it("«passeggiate» es una cosa, no «ustedes»: la consigna no lleva «(ustedes = voi)»", () => {
  expect(personHint("Me encanta pasear por el bosque.", ["Amo fare passeggiate nel bosco."])).toBe("");
  expect(personHint("Miren a las chicas.", ["Guardate le ragazze."])).toBe("(ustedes = voi)");
});
