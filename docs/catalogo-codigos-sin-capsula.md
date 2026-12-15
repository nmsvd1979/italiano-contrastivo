# Códigos de error sin cápsula (2026-12-15)

`schemas/data/error-codes.json` tiene 49 códigos; 27 no tienen cápsula propia. Ninguno tiene frases etiquetadas y todos declaran una fuente. Esta tabla dice qué pasa con cada uno. No se borró ni se cambió ningún código: retirar los duplicados es una decisión pendiente del usuario (plan `planes/2026-12-15-fase4-resto.md`, pregunta T4).

Método: se cruzó cada código con los 85 códigos de tema (`schemas/data/topic-codes.json`) que usan las unidades y con las reglas del detector de calcos (`pipeline/exercises/calques*.py`). «Cubierto por» significa que una unidad del curso trabaja lo mismo con otro código; no que la cobertura sea idéntica.

## 1. Ya cubiertos por otro código (10)

| Código | Nivel | Lo cubre | Nota |
|---|---|---|---|
| ERR_NEG_IMPERATIVE | A1 | ERR_IMPERATIVO_NEG (u67, «Mandato negativo: non parlare!») | mismo punto |
| ERR_PREP_PENSARE | A2 | ERR_PREP_FIXED_GOV (u98) | el detector lo absorbe explícitamente |
| ERR_FALSE_FRIEND | A1 | ERR_VOC_FALSI_CASA (u92), ERR_VOC_FALSI_CITTA (u104) y los falsos amigos del repaso | genérico; los temas son concretos |
| ERR_GEMINATE | A1 | ERR_CONSONANTE_DOPPIA (u64) | mismo punto (pronunciación) |
| ERR_GEMINATE_SPELLING | A1 | ERR_CONSONANTE_DOPPIA (u64) | u64 trabaja sonido y grafía |
| ERR_GENDER_DIVERGENCE | A1 | ERR_GENERE_ES (u54) y la marca `gdiv` del vocabulario | mismo punto |
| ERR_PLURAL_VOWEL | A1 | ERR_PLURAL_FORMA (u66) | mismo punto |
| ERR_Z_AFFRICATE | A1 | ERR_GN_Z_SPELLING (u63) | mismo punto |
| ERR_AUX_OVERGENERALIZATION | A2 | ERR_PP_AUSILIARE (u76), parte (b) del detector (*sono camminato) | mismo punto |
| ERR_INDIRECT_PRONOUN_GENDER | A2 | ERR_CLITIC_DIRECT_INDIRECT (u85, gli / le) | parcial: u85 se centra en directo / indirecto |

## 2. De B1 o B2: se usarán al construir esos niveles (9)

ERR_CLITIC_COMBINED (B1), ERR_PRONOMINAL_VERB (B1), ERR_CONGIUNTIVO_IMPERSONAL (B1), ERR_CONGIUNTIVO_OVERUSE_TEMPORAL (B1), ERR_CONGIUNTIVO_OVERUSE_RELATIVE (B1), ERR_CONGIUNTIVO_CONCESSIVE (B2), ERR_CONGIUNTIVO_SUPERLATIVE (B2), ERR_CLITIC_CE_NE (B2), ERR_MAGARI_TENSE (B2).

## 3. Huecos reales de A1 y A2 (8)

| Código | Nivel | Qué falta | Se puede etiquetar en frases |
|---|---|---|---|
| ERR_CLITIC_DOUBLING | A2 | «A me mi piace»: duplicar el pronombre | sí |
| ERR_MANCARE | A2 | «Extrañar» → mancare con estructura invertida (mi manchi) | sí |
| ERR_CONGIUNTIVO_OVERUSE_FORSE | A2 | «Quizás + subjuntivo» → forse + indicativo | sí |
| ERR_COLLOCATION_CALQUE | A2 | Colocaciones calcadas (darse cuenta → rendersi conto) | sí, por lista |
| ERR_HETEROTONIC | A2 | Palabras con otra sílaba tónica (burocrazia, oceano) | solo con audio |
| ERR_GEMINATE_NASAL_CONFUSION | A2 | Percepción de [n:] y nasales | solo con audio |
| ERR_LEXICAL_LEAK | A1 | Palabra española italianizada | no (lo marca el catálogo como no etiquetable) |
| ERR_ARTICLE_OMISSION | A1 | Omisión del artículo (otro perro → un altro cane) | no (no etiquetable) |

Los cuatro primeros son de A2 y podrían tener cápsula en un módulo de A2 sin tocar A1, que está congelado. Ser / estar → essere / stare (A1) no tiene código en el catálogo.
