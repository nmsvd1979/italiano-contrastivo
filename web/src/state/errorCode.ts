import { detectErrors } from "../writing/detect";
import { diagnose, isCertain, type DiagnoseCtx } from "./diagnose";
import { wordsOf } from "./equivalents";
import { typicalErrors } from "./typicalErrors";

/**
 * De qué lección es el error, para mandar a repasar esa y no la de la frase: «È il mio figlio» fallaba en una frase de «Sonidos: gli» y la prueba
 * final recomendaba «Sonidos: gli» (docs/loop/ronda-13-disenador.md, I2). Solo si la app lo reconoce con certeza; si no, queda la lección de la frase.
 */
const BY_KIND: Record<string, string> = {
  tense: "ERR_PP_VS_IMPERFETTO", "neg-imp": "ERR_IMPERATIVO_NEG", "hay-que": "ERR_BISOGNA", bisogno: "ERR_BISOGNA", "tener-que": "ERR_PRESENT_MODAL", "di-sobra": "ERR_PRESENT_MODAL", "agr-essere": "ERR_PARTICIPLE_AGREEMENT", "agr-clitic": "ERR_PARTICIPLE_AGREEMENT_CLITIC",
  "pron-es": "ERR_CLITICO_MI_TI", number: "ERR_VOC_NUMERI", hay: "ERR_CE_AGREEMENT", "hay-num": "ERR_CE_AGREEMENT", "hay-avere": "ERR_CE_AGREEMENT", piace: "ERR_PIACERE_ACCORDO", tenere: "ERR_TENERE_AVERE", "essere-avere": "ERR_PRESENT_ESSERE_AVERE", "essere-stare": "ERR_ESSERE_STARE",
  fa: "ERR_TEMPO_FA_DA", ci: "ERR_CLITIC_CI", "a-personal": "ERR_PERSONAL_A", "prima-di": "ERR_PRIMA_DI", aux: "ERR_AUX_ESSERE", demo: "ERR_VOC_DIMOSTRATIVI", prep: "ERR_VOC_PREPOSIZIONI", "stare-per": "ERR_STARE_PER", irreg: "ERR_PRESENT_IRREGULAR", meglio: "ERR_COMPARATIVO_IRREG", saber: "ERR_SAPERE_CONOSCERE",
  mezza: "ERR_ORA_ES", conto: "ERR_COLLOCATION_CALQUE", accordo: "ERR_VOC_ACCORDO", mancare: "ERR_MANCARE",
};
const BY_TEXT: [RegExp, string][] = [
  [/^Palabra del español: «es»|^Forma del verbo: .*«(?:essere|avere)»/i, "ERR_PRESENT_ESSERE_AVERE"],
  [/^Artículo: .*va «un/, "ERR_INDEFINITE_ARTICLE"], [/^Artículo: /, "ERR_ARTICLE_ALLOMORPH"],
  [/^Preposición y artículo/, "ERR_PREP_ARTICLE_CONTRACTION"], [/^Preposición: /, "ERR_VOC_PREPOSIZIONI"],
  [/^(?:Consonante doble|Aquí la consonante|Las consonantes dobles)/, "ERR_CONSONANTE_DOPPIA"],
  [/^Auxiliar/, "ERR_AUX_ESSERE"], [/^Participio/, "ERR_PARTICIPIO_ES"],
  [/^Concordancia|(?:^|\. )Va con «[^»]+», que es (?:masculino|femenino)/, "ERR_GENERE_ES"],
];
export function errorCode(said: string, right: string, accepted: readonly string[], ctx: DiagnoseCtx): string | undefined {
  const refs = [right, ...accepted].map((x) => ` ${wordsOf(x).join(" ")} `);
  const found = detectErrors(said).find((e) => !refs.some((r) => r.includes(` ${wordsOf(e.found).join(" ")} `)));
  if (found) return found.code;
  const kind = typicalErrors(said, right, accepted, ctx).map((t) => BY_KIND[t.kind]).find(Boolean);
  if (kind) return kind;
  return diagnose(said, right, { ...ctx, accepted }).filter(isCertain).map((c) => BY_TEXT.find(([re]) => re.test(c))?.[1]).find(Boolean);
}
