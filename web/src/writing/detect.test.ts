import { describe, expect, it } from "vitest";
import pairs from "./calque-pairs.json";
import sentences from "../../public/content/sentences.json";
import { detectErrors } from "./detect";
import bank from "./bank.json";
import explanations from "./explanations.json";

const codes = (t: string) => detectErrors(t).map((e) => e.code);

describe("detectErrors: errores típicos del español", () => {
  const casos: [string, string][] = [
    ["Ho andato a casa.", "ERR_AUX_ESSERE"],
    ["Maria ha arrivata tardi.", "ERR_AUX_ESSERE"],
    ["Vado in Roma domani.", "ERR_PREP_PLACE"],
    ["Vivo a Italia.", "ERR_PREP_PLACE"],
    ["Ci sono un gatto in giardino.", "ERR_CE_AGREEMENT"],
    ["C'è due libri sul tavolo.", "ERR_CE_AGREEMENT"],
    ["Vedo a Marco ogni giorno.", "ERR_PERSONAL_A"],
    ["Mia casa è grande.", "ERR_POSSESSIVE_ARTICLE"],
    ["Ha perso tutti suoi soldi.", "ERR_POSSESSIVE_ARTICLE"],
    ["Vado a la scuola.", "ERR_PREP_ARTICLE_CONTRACTION"],
    ["Il libro è in il cassetto.", "ERR_PREP_ARTICLE_CONTRACTION"],
    ["Sono più alto che lui.", "ERR_COMPARATIVE_DI"],
    ["Io tengo fame.", "ERR_TENERE_AVERE"],
    ["Ho un studente nuovo.", "ERR_ARTICLE_ALLOMORPH"],
    ["La latte è fredda.", "ERR_GENERE_ES"],
    ["Ho comprato una fiore.", "ERR_GENERE_ES"],
    ["Oggi sto molto stanco.", "ERR_ESSERE_STARE"],
    ["Stiamo stanchi.", "ERR_ESSERE_STARE"],
    ["Ho uno amico.", "ERR_INDEFINITE_ARTICLE"],
    ["Sono molto cansato.", "ERR_LEXICAL_LEAK"],
    ["Mio hermano lavora qui.", "ERR_LEXICAL_LEAK"],
  ];
  it.each(casos)("%s → %s", (texto, code) => expect(codes(texto)).toContain(code));

  it("da posiciones que cubren el tramo erróneo", () => {
    const e = detectErrors("Vedo a Marco.")[0];
    expect("Vedo a Marco.".slice(e.start, e.end)).toBe("a ");
    expect(e.suggestion).toBe("");
  });
});

describe("detectErrors: no marca italiano correcto", () => {
  it.each([
    "Sono andato a casa.", "Vado a Roma.", "Vivo in Italia.", "C'è un gatto.", "Ci sono due libri.",
    "Vedo Marco.", "La mia casa è grande.", "Mio fratello è alto.", "Questo è mio.", "Vado alla scuola.",
    "Il libro è nel cassetto.", "Sono più alto di lui.", "Ho fame.", "Ho mangiato la pizza.", "Ha salito le scale.",
    "È più bello che utile.", "Casa mia è grande.", "Tutti i miei amici sono qui.", "Ho due miei amici a casa.", "Ho un amico mio che vive a Roma.", "Mamma mia che bello.", "Dio mio!", "Venga a casa mia questo pomeriggio.", "È colpa mia questa volta.", "Di là c'è un bar.", "Ho un amico.", "È uno studente.", "Un sogno bello.", "Il latte è freddo.", "La sera esco.", "Sto bene.", "Uno alla volta.", "Ne ho uno.", "Uno studente.", "Abito in calle Larga.", "Ne ho preso uno anche io.", "Sto mangiando.", "Stai tranquillo.", "Sono stanco.", "Sta attento.",
  ])("%s", (t) => expect(detectErrors(t)).toEqual([]));

  it("ninguna oración validada del paquete sale marcada", () => {
    for (const s of sentences as { it: string }[]) expect(detectErrors(s.it), s.it).toEqual([]);
  });
});

describe("calcos frecuentes que faltaban (ronda 17 del loop)", () => {
  it("«al dentista», «vieni a me», «in Stati Uniti» y «più forte che il lupo» se avisan con su forma", () => {
    const fixed = (s: string) => detectErrors(s).map((e) => e.suggestion);
    expect(fixed("Vado al dentista domani.")).toEqual(["dal"]); expect(fixed("Vieni a me!")).toEqual(["da"]);
    expect(fixed("Ho amici in Stati Uniti.")).toEqual(["negli"]); expect(fixed("Il leone è più forte che il lupo.")).toEqual(["del"]);
    expect(fixed("Non c'è problemi.")).toEqual(["ci sono"]); expect(fixed("Non ci sono nessun problema.")).toEqual(["c'è"]);
  });
  it("sin falsas alarmas en frases parecidas que están bien", () => {
    for (const s of ["Chiedo al medico.", "È più facile che il treno arrivi tardi.", "È meno probabile che lo faccia.", "È più fortunato che intelligente.", "Chi c'è domani sera?", "Non c'è crisi."]) expect(detectErrors(s), s).toEqual([]);
  });
});

describe("detectErrors con los calcos del corpus", () => {
  it("cada calco generado se detecta con su código", () => {
    // «ha uscito / ha entrato / ha salito» son válidos como transitivos: el detector no los marca a propósito.
    const hueco = /\b(ha|ho|hai|abbiamo|avete|hanno|ed ha)\s+(uscit|entrat|salit|sces)/i;
    // «Mie sono peggio»: posesivo usado como pronombre; con un verbo detrás el detector no arriesga (podría ser «casa mia è»).
    // «loro» también es pronombre («a loro piace»): el detector no lo revisa (límite conocido y documentado).
    const loro = /\bloro\b/i;
    // «se n'ha andato»: el auxiliar pegado a un clítico elidido (n'ha) queda fuera del detector a propósito (límite conocido).
    // «ci sono la domenica» puede ser «estoy allí el domingo» (ci = ahí): el detector no lo marca.
    const ciSono = /\bci sono (?:il|la|lo|l')\b/i;
    // «Non ha vento» (del español «no hay»): «non ha zucchero» puede ser «no tiene azúcar»; no se arriesga.
    const haDeHay = /\bnon ha (?:vento|zucchero)\b/i;
    const elidido = /\b\w+['’](?:ha|ho|hai|hanno)\s/i;
    const pronombre = /\b(mie|miei|mio|mia|tuo|tua|tue|tuoi|suo|sua|sue|suoi)\s+(sono|è|era)\b/i;
    // «più ragazze di ragazzi»: fuera de la lección, «più libri di storia» es correcto. Lo ven la corrección y «Ahora tú» (ownNotes), no este detector.
    const cosaDeCosa = /(?:più|meno) .* di (?!(?:me|te|lui|lei|noi|voi|loro)\b)/i;
    for (const p of pairs.filter((q) => !(q.code === "ERR_COMPARATIVE_DI" && cosaDeCosa.test(q.wrong)) && !hueco.test(q.wrong) && !pronombre.test(q.wrong) && !loro.test(q.wrong) && !elidido.test(q.wrong) && !ciSono.test(q.wrong) && !haDeHay.test(q.wrong))) expect(codes(p.wrong), p.wrong).toContain(p.code);
  });
});

describe("detectErrors: reglas de A2", () => {
  const malos: [string, string, string][] = [
    ["Ieri mi ho alzato tardi.", "ERR_REFLEXIVE_AUX", "sono"],
    ["Ti hai lavato le mani?", "ERR_REFLEXIVE_AUX", "sei"],
    ["Ieri ho stato a Roma.", "ERR_PP_AUSILIARE", "sono stato"],
    ["Non mi ha piaciuto il film.", "ERR_PP_AUSILIARE", "è"],
    ["Non capisco lo che dici.", "ERR_RELATIVO_CHE", "quello che"],
    ["Sono di accordo con te.", "ERR_OPINIONE", "d'accordo"],
    ["Secondo io è giusto.", "ERR_OPINIONE", "me"],
    ["Ho comprato qualche libri.", "ERR_INDEFINITI", "alcuni"],
    ["Domani anderò al mare.", "ERR_FUTURO_RADICE", "andrò"],
    ["Domani venirò da te.", "ERR_FUTURO_RADICE", "verrò"],
    ["Poterei venire domani.", "ERR_FUTURO_RADICE", "Potrei"],
    ["Ho visto a Marco ieri.", "ERR_PERSONAL_A", ""],
    ["Vado para mangiare.", "ERR_SUBORDINATE", "per"],
  ];
  it.each(malos)("%s → %s", (texto, code, sug) => {
    const e = detectErrors(texto).find((x) => x.code === code);
    expect(e, texto).toBeTruthy();
    expect(e!.suggestion).toBe(sug);
  });

  it("corrige sin dejar espacios raros", () => {
    const t = "Ho visto a Marco ieri.";
    const e = detectErrors(t).find((x) => x.code === "ERR_PERSONAL_A")!;
    expect(t.slice(0, e.start) + e.suggestion + t.slice(e.end)).toBe("Ho visto Marco ieri.");
    const u = "Non capisco lo che dici.";
    const f = detectErrors(u).find((x) => x.code === "ERR_RELATIVO_CHE")!;
    expect(u.slice(0, f.start) + f.suggestion + u.slice(f.end)).toBe("Non capisco quello che dici.");
  });

  it.each([
    "Mi sono alzato tardi.", "Mi ha detto la verità.", "Ti ho visto ieri.", "Ci abbiamo pensato molto.", "Vi ho chiamato ieri.",
    "Sono stato a Roma.", "Mi è piaciuto il film.", "Il biglietto ha costato troppo.", "Il pranzo non è bastato.",
    "Non capisco quello che dici.", "Sono d'accordo con te.", "Secondo me è giusto.", "Sono d'accordo, secondo me.",
    "Ho comprato qualche libro.", "C'è stata una crisi: qualche crisi ogni anno.", "Ho qualche amico a Roma.",
    "Domani andrò al mare.", "Verrò da te.", "Potrei venire domani.", "Volerò a Roma domani.", "Viverò a Milano.", "Sarò a casa.",
    "Ho visto Marco ieri.", "Ho telefonato a Marco ieri.", "Ho chiamato a Roma.", "Ho chiamato a Berlino.", "Telefono a mia madre.", "Vado per mangiare.", "Paradiso e para-medico.",
    "Mi hanno detto che hai comprato i biglietti.",
  ])("no marca italiano correcto: %s", (t) => {
    const hits = detectErrors(t).filter((e) => ["ERR_REFLEXIVE_AUX", "ERR_PP_AUSILIARE", "ERR_RELATIVO_CHE", "ERR_OPINIONE", "ERR_INDEFINITI", "ERR_FUTURO_RADICE", "ERR_SUBORDINATE", "ERR_PERSONAL_A"].includes(e.code));
    expect(hits).toEqual([]);
  });
});

// Aplicar la sugerencia debe dejar la frase correcta: así se prueba lo que la pantalla muestra, no solo el código.
const fix = (t: string) => {
  let out = t;
  for (const e of [...detectErrors(t)].sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.suggestion + out.slice(e.end);
  return out;
};

describe("detectErrors: la sugerencia deja la frase corregida", () => {
  it.each([
    ["Mia casa è grande.", "La mia casa è grande."],
    ["Ha perso tutti suoi soldi.", "Ha perso tutti i suoi soldi."],
    ["Vado a mia casa.", "Vado alla mia casa."],
    ["Parlo con miei amici.", "Parlo con i miei amici."],
    ["Nostre vacanze sono finite.", "Le nostre vacanze sono finite."],
    ["Ho piaciuto il film.", "Mi è piaciuto il film."],
    ["Non mi ha piaciuto il film.", "Non mi è piaciuto il film."],
    ["Mi hanno piaciuti i libri.", "Mi sono piaciuti i libri."],
    // La concordancia del participio con lo que gusta (piaciuta la cena) no se toca: depende de un sujeto que va después.
    ["Abbiamo piaciuto il film.", "Ci è piaciuto il film."],
    ["Abbiamo stato a Roma.", "Siamo stati a Roma."],
    ["Hanno stato bravi.", "Sono stati bravi."],
    ["Ho stata malata.", "Sono stata malata."],
    ["Vedo a mia madre ogni giorno.", "Vedo mia madre ogni giorno."],
    ["Penso in te.", "Penso a te."],
    ["Dipende di te.", "Dipende da te."],
    ["Vengo di Madrid.", "Vengo da Madrid."],
    ["Sono interessato in questo corso.", "Sono interessato a questo corso."],
    ["Il studente legge.", "Lo studente legge."],
    ["Il amore è bello.", "L'amore è bello."],
    ["I amici arrivano.", "Gli amici arrivano."],
    ["Ho un zaino.", "Ho uno zaino."],
    ["È piu bello.", "È più bello."],
    ["Perchè no?", "Perché no?"],
    ["Un pò di pane.", "Un po' di pane."],
    ["Devo pérdere peso.", "Devo perdere peso."],
    ["Domani parleró.", "Domani parlerò."],
    ["Tengo fame.", "Ho fame."],
    ["Tengo molta fame.", "Ho molta fame."],
    ["Quanti anni tieni?", "Quanti anni hai?"],
    ["Tengo venti anni.", "Ho venti anni."],
    ["Il mio fratello si chiama Pablo.", "Mio fratello si chiama Pablo."],
    ["Sto d'accordo con te.", "Sono d'accordo con te."],
    ["Stiamo di accordo.", "Siamo d'accordo."],
    ["Penso sempre in te.", "Penso sempre a te."],
    ["Studio nella università.", "Studio nell'università."],
  ] as [string, string][])("%s → %s", (mal, bien) => expect(fix(mal)).toBe(bien));

  it.each([
    "Tieni caldo il bambino.", "Il cappotto tiene caldo.", "Ho chiamato a Berlino.", "Vado in pensione in agosto.", "Penso in italiano.",
    "Lo studente legge.", "L'amore è bello.", "Gli amici arrivano.", "Uno zaino nuovo.", "Il signore è qui.", "Lo zero è un numero.",
    "Più bello di così.", "Perché no?", "Un po' di pane.", "Vengo da Madrid.", "Dipende da te.", "Il pero è un albero.", "Ovviamente la amo.", "Il mio fratello maggiore vive a Roma.", "La mia mamma cucina bene.", "Alla una ci vediamo.", "Vengo da Valparaíso.",
  ])("no marca: %s", (t) => expect(detectErrors(t)).toEqual([]));
});

describe("detectErrors: medición sobre un banco aparte (bank.json)", () => {
  // Multiconjunto: cada aviso del detector cuenta como acierto si la frase tiene un error con ese código aún sin emparejar.
  const covered = new Set(Object.keys(explanations));
  let tp = 0, fp = 0, allErrors = 0, coveredErrors = 0;
  const falsos: string[] = [];
  for (const { text, errors } of bank.items) {
    const left = [...errors];
    for (const c of codes(text)) {
      const i = left.indexOf(c);
      if (i >= 0) { tp++; left.splice(i, 1); } else { fp++; falsos.push(`${text} → ${c}`); }
    }
    allErrors += errors.length;
    coveredErrors += errors.filter((c) => covered.has(c)).length;
  }
  it("precisión ≥ 95 % (casi nunca marca lo que está bien)", () => {
    console.info(`[banco] avisos correctos ${tp}, falsos ${fp}; alcance ${tp}/${coveredErrors} de los errores que busca, ${tp}/${allErrors} de todos`);
    expect(falsos).toEqual([]);
    expect(tp / (tp + fp)).toBeGreaterThanOrEqual(0.95);
  });
  it("alcance ≥ 85 % de los errores de los tipos que dice cubrir", () => expect(tp / coveredErrors).toBeGreaterThanOrEqual(0.85));
});
