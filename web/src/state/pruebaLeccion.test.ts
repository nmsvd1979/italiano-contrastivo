import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { reserveParts, type ContentPack } from "../content/load";
import { readItems } from "../test/realPack";
import { detectErrors } from "../writing/detect";
import { diagnose, isCertain, mixedRegister, registerNote } from "./diagnose";
import { lessonPractice, testItems } from "./steps";
import { fitsHint, gradeWrite, personHint, showsTarget, writeItemOf } from "./write";
import type { VerbsDoc } from "./verbs";
import verbsDoc from "../../public/content/verbs.json";

/** Contenido real publicado (docs/loop/ronda-02-principiante.md: G1, I2, I4 e I6). */
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { capsules: read("capsules.json"), itemsByCode: readItems(), lexemes: read("lexemes.json"), sentences: read("sentences.json"), manifest: read("manifest.json"),
  course: read("course.json"), readings: read("readings.json"), readingItems: read("reading_items.json"), testTargets: read("test_targets.json") } as ContentPack;
reserveParts(pack.course, pack.sentences);
const units = pack.course.units.filter((u) => u.level !== "B1");
type W = { source_es?: string; id: string; sentence_id?: string; target?: string; accepted_it?: string[] };

describe("prueba de una lección de vocabulario", () => {
  const vocab = units.filter((u) => u.codes[0].startsWith("ERR_VOC_") && u.words?.length && u.productive !== false);
  it("la de saludos pide al menos seis palabras distintas de la lección", () => {
    const u = units.find((x) => x.id === "u37")!;
    const forms = new Set(u.words!.map((w) => w.form));
    const asked = new Set((testItems(u, pack) as unknown as W[]).map((x) => (x.id.startsWith("word_") ? x.id.split("_").pop()! : x.target?.toLowerCase() ?? "")));
    expect([...asked].filter((x) => forms.has(x)).length).toBeGreaterThanOrEqual(6);
  });
  it("suma palabras sueltas que ninguna frase pide, y otras en el intento siguiente", () => {
    for (const u of vocab) {
      const [a, b] = [0, 1].map((t) => (testItems(u, pack, t) as unknown as W[]).filter((x) => x.id.startsWith("word_")).map((x) => x.id));
      expect(new Set(a).size, u.id).toBe(a.length);
      if (u.words!.length >= 18) expect(b.some((x: string) => !a.includes(x)), u.id).toBe(true);
    }
  });
});

describe("tras reprobar", () => {
  it("la segunda prueba no es la primera en el mismo orden", () => {
    for (const u of units.filter((x) => x.productive !== false)) expect(testItems(u, pack, 1).map((x) => x.id), u.id).not.toEqual(testItems(u, pack, 0).map((x) => x.id));
  });
  it("la práctica empieza por lo que falló", () => {
    const u = units.find((x) => x.id === "u56")!;
    const failed = u.parts.prueba.slice(0, 2);
    const items = lessonPractice(u, pack, 1, failed) as unknown as W[];
    expect(items.slice(0, 2).every((x) => failed.includes(x.sentence_id!))).toBe(true);
    expect(new Set(items.map((x) => x.id)).size).toBe(items.length);
  });
});

describe("el punto por lo que la lección enseña", () => {
  it("cuenta si la forma está bien y la frase está casi entera", () => {
    expect(showsTarget("Scusi, sta libero qui?", "Scusi, è libero qui?", "Scusi")).toBe(true);
    expect(showsTarget("Vive accanto a me", "Abita accanto a me.", "a")).toBe(true);
  });
  it("no cuenta si falta la forma, si va en otro sitio o si queda muy poco de la frase", () => {
    expect(showsTarget("Scusa, è libero qui?", "Scusi, è libero qui?", "Scusi")).toBe(false);
    expect(showsTarget("A me abita accanto di", "Abita accanto a me.", "a")).toBe(true);   // «a me» va junto: lo de la lección está
    expect(showsTarget("Abita a accanto di lui", "Abita accanto a lui.", "a")).toBe(false);
    expect(showsTarget("Scusi", "Scusi, dove si trova la spiaggia?", "Scusi")).toBe(false);
  });
});

it("«sei tu Ana?» y «tu sei Ana?» son la misma pregunta", () => expect(gradeWrite("Ciao, sei tu Ana?", ["Ciao, tu sei Ana?"], "Hola, ¿eres Ana?").result).toBe("ok"));

describe("«Ahora tú»: tú y usted mezclados", () => {
  it("avisa", () => expect(mixedRegister("Buonasera professora, professoressa, come stai?")).toMatch(/«stai» es de tú/));
  it("no avisa si no se dirige a esa persona o si el trato es el que va", () => {
    expect(mixedRegister("Buonasera, professoressa. Come sta?")).toBeUndefined();
    expect(mixedRegister("Ciao, Marco! Come stai?")).toBeUndefined();
    expect(mixedRegister("Ciao Anna, come stai? La professoressa è simpatica.")).toBeUndefined();
    expect(mixedRegister("Buonasera, professoressa. Come sta?\nCiao, Marco! Come stai?")).toBeUndefined();
  });
});

describe("saludos: otras formas habituales también valen, y el trato se respeta", () => {
  it.each([
    ["Muchas gracias, señora.", "Grazie mille, signora.", "Molte grazie, signora."],
    ["De nada, Anna.", "Prego, Anna.", "Di niente, Anna."],
    ["¡Muchas felicidades, Anna! (en su cumpleaños)", "Tanti auguri, Anna!", "Buon compleanno, Anna!"],
    ["¡Felicitaciones, Marco! (por un logro)", "Complimenti, Marco!", "Congratulazioni, Marco!"],
    ["Adiós, profesor. (trato formal)", "Arrivederci, professore.", "ArrivederLa, professore."],
    ["Hola, señora. (trato formal)", "Salve, signora.", "Buongiorno, signora."],
  ])("%s: %s = %s", (es, stored, mine) => expect(gradeWrite(mine, [stored], es).result).toBe("ok"));
  it.each([
    ["Hola, señora. (trato formal)", "Salve, signora.", "Ciao, signora."],
    ["Adiós, profesor. (trato formal)", "Arrivederci, professore.", "Ciao, professore."],
  ])("%s: %s no es %s", (es, stored, mine) => expect(gradeWrite(mine, [stored], es).result).toBe("wrong"));
});

describe("ronda 3 del loop: explicaciones que no eran verdad", () => {
  it("«ciao» solo falla por el trato si la frase es de usted", () => {
    expect(registerNote("Ciao", "Buonasera", "Buonasera, Marco. Come stai?")).toBeUndefined();
    expect(registerNote("Ciao", "Buonasera", "Buonasera a tutti.")).toBeUndefined();
    expect(registerNote("Ciao", "Buonasera", "Buonasera, signora. Come sta?")).toMatch(/confianza/);
  });
  it("una palabra movida no «falta»: se nombra el error real y el orden", () => {
    const d = diagnose("Solo sto guardando, gratzie.", "Sto solo guardando, grazie.").join(" ");
    expect(d).not.toMatch(/Falta|Sobra/); expect(d).toMatch(/gratzie/); expect(d).toMatch(/Orden/);
  });
  it("«estai» nombra la «e» del español", () => expect(diagnose("Come estai oggi?", "Come stai oggi?")[0]).toMatch(/no se pone «e»/));
  it("«ci vediamo pronto» se reconoce sin IA; «è pronto» y «pronto?» son correctos", () => {
    for (const t of ["Ci vediamo pronto.", "A pronto!", "Torno pronto."]) expect(detectErrors(t)[0]?.suggestion, t).toBe("presto");
    for (const t of ["Il caffè è pronto.", "Pronto, chi parla?", "Vado al pronto soccorso.", "Sono pronto per uscire."]) expect(detectErrors(t), t).toEqual([]);
  });
  it("«Come sta Lei?» vale por «Come sta?»", () => expect(gradeWrite("Salve. Come sta Lei?", ["Salve. Come sta?"], "Hola. ¿Cómo está usted?").result).toBe("ok"));
});

it("«Lei si sveglia…» vale si la consigna no dice quién; «Lei ho fame» no", () => {
  expect(gradeWrite("Lei si sveglia a mezzogiorno", ["Si sveglia a mezzogiorno."], "Se despierta a mediodía.").result).toBe("ok");
  expect(gradeWrite("Lei ho fame", ["Ho fame."], "Tengo hambre.").result).toBe("wrong");
  expect(gradeWrite("Lei si sveglia presto", ["Lui si sveglia presto."], "Él se despierta temprano.").result).toBe("wrong");
});
it("«A dopo» vale por «hasta luego»", () => expect(gradeWrite("A dopo", ["arrivederci"], "hasta luego (al despedirse)").result).toBe("ok"));

it("«Lei» como sujeto de usted se puede poner u omitir también tras un saludo; con «él» no", () => {
  expect(gradeWrite("Buongiorno, Lei come si chiama?", ["Buongiorno, come si chiama?"], "Hola, ¿cómo se llama usted?").result).toBe("ok");
  expect(gradeWrite("Scusi, Lei parla italiano?", ["Scusi, parla italiano?"], "Disculpe, ¿habla usted italiano?").result).toBe("ok");
  expect(gradeWrite("Lei come si chiama?", ["Lui come si chiama?"], "¿Cómo se llama él?").result).toBe("wrong");
  expect(gradeWrite("Vengo con parla", ["Vengo con Lei parla"], "Vengo con usted").result).toBe("wrong");
});

describe("ronda 4, profesor", () => {
  const doc = verbsDoc as unknown as VerbsDoc;
  it("G1: se compara con la versión aceptada más parecida, y el error es la preposición", () => {
    const g = gradeWrite("Vive accanto di me", ["Vive di fianco a me.", "Vive accanto a me."], "Vive a mi lado.");
    expect(g).toEqual({ result: "wrong", best: "Vive accanto a me." });
    expect(diagnose("Vive accanto di me", g.best, { verbs: doc }).filter(isCertain)[0]).toContain("tras «accanto» va «a», no «di»");
    expect(diagnose("Il bar è in fronte al cinema", "Il bar è di fronte al cinema.", { verbs: doc })[0]).toContain("di fronte a");
    expect(diagnose("Ho imparito molto", "Ho imparato molto.", { verbs: doc })[0]).toContain("«-ato»");
  });
  it("I1: un participio mal formado no es un descuido de ortografía", () => {
    for (const [bad, good] of [["imparito", "imparato"], ["ricevito", "ricevuto"], ["lavorito", "lavorato"]]) expect(gradeWrite(`Ho ${bad} molto`, [`Ho ${good} molto`]).result, bad).toBe("wrong");
    expect(gradeWrite("Ho deceso di partire", ["Ho deciso di partire"], undefined, false, "deciso").result).toBe("wrong");
    expect(gradeWrite("Ho rubatto la macchina", ["Ho rubato la macchina"], undefined, false, "rubato").result).toBe("wrong");
    expect(gradeWrite("Ho rubato la machina", ["Ho rubato la macchina"], undefined, false, "rubato").result).toBe("typo");
  });
  it("I2: no se da por bueno lo que la lección enseña si falla el trato, la persona del auxiliar o la locución", () => {
    expect(showsTarget("Salve, come ti chiami?", "Salve, come si chiama?", "Salve", ["ERR_VOC_SALUTI"])).toBe(false);
    expect(showsTarget("Salve, come chiama?", "Salve, come si chiama?", "Salve", ["ERR_VOC_SALUTI"])).toBe(true);
    expect(showsTarget("Ho comprato una macchina nuova", "Ha comprato una macchina nuova.", "comprato", ["ERR_PARTICIPIO_ES"])).toBe(false);
    expect(showsTarget("Ha comprato un coche nuova", "Ha comprato una macchina nuova.", "comprato", ["ERR_PARTICIPIO_ES"])).toBe(true);
    expect(showsTarget("Il bar è in fronte al cinema", "Il bar è di fronte al cinema.", "al", ["ERR_SPAZIO_PREP"])).toBe(false);
    expect(showsTarget("Il bar è davanti al cinema", "Il bar è di fronte al cinema.", "al", ["ERR_SPAZIO_PREP"])).toBe(true);
  });
  it("I3: errores que se saben con seguridad aunque lo de la lección esté bien", () => {
    const sure = (a: string, b: string) => diagnose(a, b, { verbs: doc }).filter(isCertain);
    expect(sure("Non ho risposto la sua email", "Non ho risposto alla sua email.")[0]).toContain("Falta la preposición");
    expect(sure("Ho deciso continuare a studiare", "Ho deciso di continuare a studiare.")[0]).toContain("«di»");
    expect(sure("Non ho letto tutti le sue novelle", "Non ho letto tutte le sue novelle.")[0]).toContain("Concordancia");
    expect(sure("Sto soltanto guardando, grazie", "Sto solo guardando, grazie.")).toEqual([]);
  });
});

it("ronda 5: en un error se muestra la respuesta enseñada, salvo que otra aceptada se parezca de verdad", () => {
  expect(gradeWrite("a presto", ["arrivederci"], "hasta luego (al despedirse)").best).toBe("arrivederci");
  expect(gradeWrite("Scusi, dove è il bagno?", ["Scusa, dov'è il bagno?"], "Disculpa, ¿dónde está el baño?").best).toBe("Scusa, dov'è il bagno?");
});

describe("ronda 5, profesor", () => {
  it("G1: si la consigna aclara «ustedes = voi», la forma de «loro» no vale", () => {
    const bad = pack.sentences.map((s) => writeItemOf(s)).filter((i) => personHint(i.source_es, i.accepted_it) === "(ustedes = voi)" && i.accepted_it.some((x) => /^(?:a che ora si alzano|hanno un appuntamento|possono venire)/i.test(x)));
    expect(bad).toEqual([]);
    expect(fitsHint("¿A qué hora se levantan?", ["A che ora vi alzate?", "A che ora si alzano?"])).toEqual(["A che ora vi alzate?"]);
    expect(fitsHint("Ustedes se quedaron.", ["Voi siete rimasti.", "Voi siete rimaste."])).toHaveLength(2);
    expect(personHint("Debes mantener limpios tus zapatos.", ["Devi tenerti pulite le scarpe."])).toBe("");
    expect(personHint("Las avisé.", ["Le ho avvisate."])).toBe("");
  });
  it("I1: una diferencia fuera de la lección no suspende («bus», «in aereo»)", () => {
    const target = { "L'autobus si ferma": "di fronte a", "Ma era seduto": "accanto a" } as Record<string, string>;
    for (const [a, start] of [["Il bus si ferma di fronte a casa mia.", "L'autobus si ferma"], ["Ma era seduto accanto a te in aereo?", "Ma era seduto"]]) {
      const i = writeItemOf(pack.sentences.find((s) => s.it.startsWith(start))!, "ERR_SPAZIO_PREP", target[start]), g = gradeWrite(a, i.accepted_it, i.source_es, false, i.target);
      expect(showsTarget(a, g.best, i.target, i.target_error_codes), a).toBe(true);
    }
  });
});

it("«Scusi, dove è…» por «Scusa, dov'è…»: el error es el trato", () => {
  expect(diagnose("Scusi, dove è il bagno?", "Scusa, dov'è il bagno?")[0]).toContain("es de usted");
  expect(gradeWrite("Scusa, dove è il bagno?", ["Scusa, dov'è il bagno?"]).result).toBe("ok");
});
