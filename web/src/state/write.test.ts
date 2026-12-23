import { describe, expect, it } from "vitest";
import { gradeWrite, personHint, writeItemOf } from "./write";

const OK = ["Io ho fame."];
describe("gradeWrite", () => {
  it("acepta otra grafía y las palabras equivalentes, si el español las admite", () => {
    expect(gradeWrite("Buon giorno, signora", ["Buongiorno, signora."]).result).toBe("ok");
    expect(gradeWrite("Salve, sono Tom", ["Ciao, sono Tom."], "Hola, soy Tom.").result).toBe("ok");
    expect(gradeWrite("Però non ho denaro", ["Ma non ho soldi."], "Pero no tengo dinero.").result).toBe("ok");
    expect(gradeWrite("Ciao, come si chiama?", ["Salve, come si chiama?"], "Hola, ¿cómo se llama usted?").result).toBe("wrong");
    expect(gradeWrite("Salve, sono Tom", ["Ciao, sono Tom."]).result).toBe("wrong");   // sin el español (dictado) no se sabe
  });
  it("acepta lo que no cambia el sentido: mayúsculas, puntuación y apóstrofo con espacio", () => {
    expect(gradeWrite("io ho fame", OK).result).toBe("ok");
    expect(gradeWrite("Io ho fame!", OK).result).toBe("ok");
    expect(gradeWrite("l' amico è qui", ["L'amico è qui."]).result).toBe("ok");
    expect(gradeWrite("L’amico è qui", ["L'amico è qui."]).result).toBe("ok");
  });
  it("tolera el pronombre io/tu/noi/voi, que el italiano puede omitir, pero no lui/lei", () => {
    expect(gradeWrite("Ho fame", OK).result).toBe("ok");
    expect(gradeWrite("Tu parli italiano", ["Parli italiano."]).result).toBe("ok");
    expect(gradeWrite("Lui parla", ["Lei parla."]).result).toBe("wrong");
    expect(gradeWrite("Lei parla", ["Parla."]).result).toBe("wrong");
  });
  it("tolera lui/lei al comienzo salvo que el español nombre al otro (él/ella)", () => {
    expect(gradeWrite("Lui non sa suonare la chitarra", ["Non sa suonare la chitarra."], "Él no sabe tocar guitarra.").result).toBe("ok");
    expect(gradeWrite("Non mi ama!", ["Lei non mi ama!"], "¡Ella no me ama!").result).toBe("ok");
    expect(gradeWrite("Lei non mi ama", ["Non mi ama!"], "¡Ella no me ama!").result).toBe("ok");
    expect(gradeWrite("Lei non mi ama", ["Non mi ama!"], "¡No me ama!").result).toBe("ok");        // el español no dice quién: vale cualquiera de los dos (docs/loop/ronda-03-profesor.md)
    expect(gradeWrite("Lui non mi ama", ["Non mi ama!"], "¡Ella no me ama!").result).toBe("wrong");   // «lui» con «ella», no
  });
  it("no perdona acentos: avisa que solo falta el acento", () => {
    expect(gradeWrite("Perche no", ["Perché no."]).result).toBe("accent");
    expect(gradeWrite("E qui", ["È qui."]).result).toBe("accent");
  });
  it("marca el calco del español y elige la respuesta guardada más parecida para mostrar la diferencia", () => {
    expect(gradeWrite("Tengo fame", OK).result).toBe("wrong");
    const r = gradeWrite("Sono andato a casa", ["Vado a scuola.", "Sono andato a casa mia."]);
    expect(r.result).toBe("wrong");
    expect(r.best).toBe("Sono andato a casa mia.");
  });
});

import { gradeWord } from "./write";
describe("gradeWord (repaso español → italiano)", () => {
  it("exige la palabra con su artículo", () => {
    expect(gradeWord("il latte", "latte", "il")).toMatchObject({ rating: 3, result: "ok", expected: "il latte" });
    expect(gradeWord("l'acqua", "acqua", "l'")).toMatchObject({ rating: 3 });
    expect(gradeWord("l' acqua", "acqua", "l'").rating).toBe(3);
  });
  it("sin artículo o con un acento mal cuesta «difícil»; con el artículo equivocado (género) es fallo", () => {
    expect(gradeWord("latte", "latte", "il")).toMatchObject({ rating: 2, result: "sin_articulo" });
    expect(gradeWord("il caffe", "caffè", "il")).toMatchObject({ rating: 2, result: "acento" });
    expect(gradeWord("la latte", "latte", "il")).toMatchObject({ rating: 1, result: "articulo" });
  });
  it("otra palabra es fallo; adjetivos y verbos no llevan artículo", () => {
    expect(gradeWord("il pane", "latte", "il").rating).toBe(1);
    expect(gradeWord("Alto", "alto").rating).toBe(3);
    expect(gradeWord("il alto", "alto").rating).toBe(1);
  });
});

describe("writeItemOf: traducciones alternativas de Tatoeba", () => {
  it("acepta la traducción guardada y las alternativas, que van después", () => {
    const item = writeItemOf({ id: "s_1", it: "Vorrei studiare a Parigi.", es: "Me gustaría estudiar en París.", cefr_estimate: "A1", alt: ["Mi piacerebbe studiare a Parigi."] });
    expect(item.accepted_it).toEqual(["Vorrei studiare a Parigi.", "Mi piacerebbe studiare a Parigi."]);
    expect(gradeWrite("Mi piacerebbe studiare a Parigi", item.accepted_it).result).toBe("ok");
    expect(writeItemOf({ id: "s_2", it: "Ciao.", es: "Hola.", cefr_estimate: "A1" }).accepted_it).toEqual(["Ciao."]);
  });
});

describe("descuidos de ortografía (no es no saber la frase)", () => {
  const acc = ["Ha un'esperienza professionale."];
  it("una letra de más o de menos en una palabra larga se acepta y dice cuál era", () => {
    const r = gradeWrite("Ha un'esperienza proffesionale.", acc, undefined);
    expect(r.result).toBe("typo");
    expect(r.typos).toEqual([["proffesionale", "professionale"]]);
    expect(gradeWrite("Ha un'esperienza profesionale", acc).result).toBe("typo");
  });
  it("una letra cambiada entre vecinas (atomsfera) también", () => {
    expect(gradeWrite("L'hotel ha un'atomsfera gradevole.", ["L'hotel ha un'atmosfera gradevole."]).result).toBe("typo");
  });
  it("el género, el número o la persona NO se perdonan: cambian el final de la palabra", () => {
    expect(gradeWrite("Mia moglie è cinesi.", ["Mia moglie è cinese."]).result).toBe("wrong");
    expect(gradeWrite("Lui abita a Roma.", ["Lui abito a Roma."]).result).toBe("wrong");
    expect(gradeWrite("Ho una amico simpatico.", ["Ho un amico simpatico."]).result).toBe("wrong");
  });
  it("las palabras cortas (un/uno/una, gli/li) no se tocan, ni otra palabra distinta", () => {
    expect(gradeWrite("Ho un zio ricco.", ["Ho uno zio ricco."]).result).toBe("wrong");
    expect(gradeWrite("Lavoro come obrero.", ["Lavoro come operaio."]).result).toBe("wrong");
  });
  it("en los temas de ortografía y sonido no hay tolerancia", () => {
    expect(gradeWrite("Ha un'esperienza proffesionale.", acc, undefined, true).result).toBe("wrong");
  });
});

describe("palabras que aún no se enseñaron", () => {
  it("la oración las lleva al ejercicio de escribir; sin ellas no hay campo", () => {
    const s = { id: "s1", it: "Uno struzzo non vola.", es: "Un avestruz no vuela.", cefr_estimate: "A1" };
    expect(writeItemOf({ ...s, new_words: [["struzzo", null], ["volare", "volar"]] }).new_words).toEqual([["struzzo", null], ["volare", "volar"]]);
    expect("new_words" in writeItemOf(s)).toBe(false);
  });
});

describe("pista de persona", () => {
  it("ustedes → voi o loro según la respuesta guardada; usted → Lei; si no hace falta, nada", () => {
    expect(personHint("¿Ustedes hablan italiano?", ["Parlate italiano?"])).toBe("(ustedes = voi)");
    expect(personHint("Ustedes son muy amables.", ["Loro sono molto gentili."])).toBe("(ustedes = loro)");
    expect(personHint("¿Usted es italiano?", ["Lei è italiano?"])).toBe("(usted = Lei)");
    expect(personHint("Tengo hambre.", ["Ho fame."])).toBe("");
    expect(personHint("¿Cómo están hoy?", ["Come state oggi?"])).toBe("(ustedes = voi)");
    expect(personHint("Llámenme mañana.", ["Chiamatemi domani."])).toBe("(ustedes = voi)");
    expect(personHint("En verano hace calor.", ["In estate fa caldo."])).toBe("");
    expect(personHint("Estuvimos afuera.", ["Siamo state fuori."])).toBe("");
  });
});
