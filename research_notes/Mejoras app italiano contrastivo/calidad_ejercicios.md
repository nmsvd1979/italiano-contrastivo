# Calidad pedagógica de los ejercicios (A1 y A2)

Fecha: 2026-12-16. Trabajo de solo lectura sobre el repositorio. Muestra con semilla 20261216 (145 ejercicios). Las cifras de población salen de todo el contenido exportado (`web/public/content/`), no solo de la muestra.

## 0. Qué significa esto en simple

- La app tiene **tres tipos de ejercicio** que cubren casi todo: elegir la frase correcta (41 % de los ítems de elección tienen solo 2 opciones), completar un hueco y ordenar palabras. Casi todo el ejercicio es de reconocer o de rellenar una palabra suelta.
- Los **distractores** de elegir la frase son, en su mayoría, otra palabra distinta (vocabulario) o un error de tipeo. Solo una parte pequeña son el error real que comete un hispanohablante.
- Hay **pistas que regalan la respuesta** (la traducción del hueco contiene la misma palabra) y **preguntas de lectura con truco de forma**: la respuesta correcta es la más larga en 60 % de los casos y está en primera posición en 46 %.
- Lo más grave para la pregunta del usuario ("¿son del nivel?"): la progresión dentro de una unidad sube por **longitud de la frase**, no por dificultad gramatical. Y algunas frases de A1 usan congiuntivo (B1).
- Aviso de método: no soy hablante nativo. Las valoraciones de naturalidad son mías y las marco como dudas. Ninguna cifra de este archivo viene de un nativo.

## 1. Qué se midió (población)

Fuente: `web/public/content/items_A1.json` (10.975 ítems) e `items_A2.json` (5.542), más `sentences.json` (4.942 frases), `course.json` (108 unidades), `readings.json` (150 lecturas), `reading_items.json`, `capsules.json`, `minimal_pairs.json`, `speaking.json`.

| Tipo | A1 | A2 | Total |
|---|---|---|---|
| Elegir la frase correcta (`choice_l1_distractor`) | 4.763 | 2.095 | 6.858 |
| Completar hueco (`cloze`) | 3.110 | 1.673 | 4.783 |
| Ordenar palabras (`reorder`) | 3.102 | 1.774 | 4.876 |

Todos los ítems están marcados `validated` y ninguno requiere servidor. Eso significa que «validated» aquí es la compuerta de revisión IA del proyecto, no revisión nativa (ver CLAUDE.md del proyecto).

Otros tipos que existen en la app: traducción ES→IT (`translate_es_it`, 108 en lecturas, más la escritura de cada frase desde el español), pares mínimos (`minimal_pair_audio`, 26 pares), cápsulas, 705 preguntas de lectura (3 opciones), 43 juegos de rol y 21 tareas de habla.

## 2. Diagnóstico por tipo

### 2.1 Elegir la frase correcta (6.858 ítems)

**Consigna.** Hay tres variantes:
- «¿Cuál es la frase correcta en italiano?» — 2.752 (40 %).
- «Escucha la frase y elige cómo se escribe» — 2.207 (32 %). Es un dictado de ortografía de elección, no comprensión auditiva.
- «En «X», ¿qué significa «palabra»?» — 1.899 (28 %). Es vocabulario.

La consigna de las dos primeras no dice qué punto gramatical se evalúa. El alumno ve dos frases casi iguales y tiene que decidir cuál «suena bien». Eso evalúa intuición de forma, no la regla de la unidad. Por ejemplo, en u67 (imperativo negativo) la pregunta no menciona que se trata de imperativo.

**Número de opciones.**
- A1: 3.422 ítems con 3 opciones (72 %), 1.341 con 2 (28 %).
- A2: 1.532 con 2 opciones (73 %), 563 con 3 (27 %).
- Total: 2.873 de 6.858 (41,9 %) tienen solo 2 opciones.
- Azar: 50 % en los de 2 opciones, 33 % en los de 3. La posición de la respuesta correcta está bien repartida (2 opciones: 1.446 y 1.427; 3 opciones: 1.332, 1.336, 1.317). No hay sesgo de posición aquí.
- Evidencia externa: Rodriguez (2005) concluyó que tres opciones son óptimas en la mayoría de los casos (ver §4). En A2, la mayoría de los ítems tiene dos opciones, lo que pierde el efecto de distractores y sube el azar. Esta es la recomendación principal.

**Calidad de distractores** (medida como distancia de edición entre la opción correcta y la errónea, en caracteres):

| Tipo de distractor (`distractor_kind`) | A1 (n) | A2 (n) | Distancia mediana | Ejemplo real |
|---|---|---|---|---|
| `different_word` (otra palabra) | 6.201 | 1.225 | 6 (A1) / 8 (A2) | «Tu sei sincero.» vs «Tu sei geloso.» |
| `morphological` (error de forma) | 1.480 | 536 | 2 (A1) / 1 (A2) | «Fai i bagaglos.» |
| `l1_calque` (calco real del español) | 467 | 701 | 2 | «Me chiamo Tom Jackson.» |
| `omission` | 37 | 121 | 3 | «Ha esitato prima rispondere.» |
| `tense_mismatch` / `aspect_mismatch` / `hypercorrection` | 0 | 75 | 5–6 | pocos |

- **Lectura:** el 76 % de los distractores de A1 y el 46 % de A2 son otra palabra (distancia 6–8, que se detecta sin conocer la gramática). Otro 18–20 % son errores de forma de una o dos letras. Los calcos reales del español son el 6 % (A1, 467 de 8.185 distractores) y el 26 % (A2, 701 de 2.658).
- **Cuestión de fondo:** un distractor que es «otra palabra» no pone a prueba el punto de la unidad. En escucha, «Tom è stanotte a letto» (esta noche) frente a «Tom è sempre a letto» pone a prueba el vocabulario del adverbio, pero la unidad trata de otra cosa.
- **Distractores que son italiano correcto** (ambigüedad): ver ejemplos E1, E2 y E3 en §3. Un alumno que sabe italiano puede dudar entre dos respuestas válidas.

**Forma de acertar sin saber.** Con dos opciones, la probabilidad de azar es 50 %. Con «Fai i bagaglos» frente a «Fai i bagagli», se acierta mirando la ortografía. En los ítems de error de tipeo (`morphological` con distancia 1, 87 % de los de A2 con distancia ≤ 2), la respuesta se adivina por apariencia.

**Repetición de la misma frase.** Cada frase tiene de media 3,5 ítems en A1 y 3,1 en A2, de tipos distintos. Dentro de una unidad, la mediana de ítems por frase es 3. Esto es repaso espaciado y bueno. El problema es que las tres formas de la misma frase se ven en la misma sesión (ver §2.5).

### 2.2 Completar hueco (4.783 ítems)

- **Consigna.** «Completa» con una pista en español (`hint_es`). La pista es la traducción de la frase completa.
- **Una sola respuesta aceptada** en 4.740 de 4.783 (99 %). Eso es riesgoso: el italiano admite variantes («sta» / «è», pronombres, orden de adverbios). En el ejemplo E7 (`Non ___.`) la respuesta correcta es «ho ancora pranzato», y «non ho ancora mangiato» sería igualmente válida. La app tiene otra vía para aceptar variantes (`accepted_it`), pero no en los cloze.
- **La pista regala la respuesta** en varios casos (E8, E9): el mismo término aparece en español («le» en «¡Pero le gusta!»; «difícil» en «Su teoría es difícil de entender»). Eso mide reconocer cognados, no producir la forma italiana.
- **Azar.** Sin pista, un hueco de una palabra tiene muchas respuestas. Con la pista, el azar es bajo, pero la pista hace el trabajo.
- **Calidad.** Los huecos cubren casi siempre una palabra (mediana de 4,7 palabras por frase). Son buenos para artículo, pronombre, participio (B6) y tiempo verbal (B3).

### 2.3 Ordenar palabras (4.876 ítems)

- **Consigna.** «Ordena las palabras: «[frase en español]»». Se dan las palabras en desorden (`tokens`).
- **Longitud.** Media 4,7 palabras (A1) y 5,0 (A2). Son frases cortas.
- **Lo que mide.** Orden de palabras y concordancia. Es buen ejercicio de producción controlada, mejor que el hueco en clíticos y en el orden de palabras (B7, B8).
- **Problema de forma.** Con 4 o 5 palabras, el alumno ordena por pistas de mayúscula y puntuación (la palabra con mayúscula va primero, la que lleva punto va al final). El `tokens` mezcla la respuesta con la mayúscula visible. Esto no se midió con un alumno real: es una hipótesis que hay que probar.
- **Un ejemplo de nivel:** en A1 u18 (palatal C/G), «Nonostante sia giovane è molto attento» usa **congiuntivo**, que es B1 en casi todos los programas (E13).

### 2.4 Otros tipos

- **Traducción ES→IT** (`translate_es_it`, lecturas): buena para producción. Tiene `accepted_it` con variantes. Ejemplo bueno: «Io lavo i piatti, spolvero e lavo il pavimento.» Debilidad: se acepta una frase sin mostrar la diferencia con la variante.
- **Pares mínimos** (26): sirven para escucha de sonidos (vano/vanno, sera/serra). No tienen consigna de decisión y solo cubren fonemas (nasal, oclusiva, vibrante). Están bien para el punto fonético, pero no prueban frases.
- **Preguntas de lectura** (705; 3 opciones; 150 lecturas). Hay un problema de forma serio:
  - La respuesta correcta es **la más larga** en el **61 %** (A1) y el **60 %** (A2). Con azar sería 33 %. Un alumno que elige la opción más larga acierta casi dos de cada tres veces sin leer.
  - La respuesta correcta está en **primera posición en el 46 %** de los casos (323 de 705). En tercera, solo el 13 % (93). `ReadingStep.tsx` no reordena las opciones, así que «elige siempre la primera» acierta el 46 %.
  - Ejemplos: `rd_tempolibero` («Leer, jugar al baloncesto y salir con amigos» frente a «Ir al cine y yoga» y «Cocinar»); `doc_a2m10_annuncio` («En el tercero, con ascensor» frente a dos respuestas cortas); `ls_a2m06` («Un documento de identidad y el aviso»).
- **Cápsulas** (`retrieval`): mismo formato que el hueco y la elección, así que las mismas críticas.
- **Juegos de rol y tareas de habla** (43 + 21): son consignas en español («Pedir y pagar en un bar», «Describir cómo eras de niño»). No hay rúbrica en el ítem; la evaluación depende de que el alumno se califique a sí mismo. No pude medir cuánto ayuda eso. Ver §5.

### 2.5 Progresión y secuencia

- **Progresión dentro de la unidad.** Las frases de `course.json` (`parts.practica`) crecen en longitud con la posición: correlación de Pearson media 0,72 (A1) y 0,76 (A2). En el 94 % de las unidades A1 y el 100 % de A2 la longitud sube. Primer cuarto: 3,7 palabras; último cuarto: 5,9 (A1). Esto es **progresión por longitud**, no por gramática. Una frase corta puede ser más difícil (congiuntivo, clíticos) que una larga con tiempos simples.
- **Nivel declarado de las frases.** El estimador `cefr_estimate` clasifica el 12 % de las frases de práctica de A1 como A2 (277 de 2.390) y el 22 % de las de A2 como A1 (298 de 1.348). Es una estimación automática, no verificada.
- **Orden en sesión** (`web/src/state/steps.ts`, `practiceItems`). Cada frase aporta hasta 3 ítems, uno por tipo. Luego la sesión se ordena **por tipo**: primero todas las elecciones, después huecos y al final ordenar. Dentro de cada tipo se mantiene el orden por longitud. Consecuencia: el alumno hace muchas elecciones seguidas (hasta 40 ítems por sesión), luego huecos y luego ordenar. Es andamiaje (de reconocer a producir), pero la frase vuelve a aparecer en otra forma en la misma sesión, con pocos ítems de distancia.
- **Mezcla.** Solo el examen de hito y el Cierre mezclan los tipos (`recognitionItems`, `hitoMezcla`). La práctica diaria no mezcla. Esto es interleaving en el sentido contrario al que recomienda la investigación (§4.3).
- **Cierre y hito en los datos.** No están como ítems exportados. `reserveParts` (en `web/src/content/load.ts`) aparta 3 frases por unidad de `parts.practica` al cargar la app. Eso significa que el Cierre y el hito usan **las mismas frases** que se practicaron, con distinto formato. No pude medir si son frases nuevas. El hito aprueba con 65 % global y 60 % por parte (`milestone.ts`). Si un alumno adivina, la probabilidad de llegar al 60 % con n preguntas de 2 opciones es: n=10 → 38 %; n=20 → 25 %. Con 3 opciones: n=10 → 8 %; n=20 → 1,3 %. El texto de la app dice «adivinar no alcanza», lo que es cierto para 3 opciones y falso para 2.

### 2.6 Números generales

| Medida | A1 | A2 |
|---|---|---|
| Frases distintas en ítems | 3.130 | 1.797 |
| Ítems por frase (media) | 3,5 | 3,1 |
| Longitud media de la frase (palabras, elección) | 4,7 | 5,0 |
| Longitud media (hueco) | 4,7 | 5,1 |
| Longitud media (ordenar) | 4,6 | 5,0 |
| Frases con Tom/Mary/John/Paul (en ítems) | 5,1 % (159) | 8,3 % (150) |
| Frases con Tom/Mary/John/Paul (en práctica de unidad) | 4,9 % | 0,3 % |
| Reconocer (elegir) / producir (hueco + ordenar) | 4.763 / 6.212 | 2.095 / 3.447 |

- **Nombres.** Son de Tatoeba, sobre todo en A1 (Tom, Mary). No es un problema grave de contenido, pero hace los ejercicios menos cercanos al día a día del alumno hispanohablante. Ojo: en las frases de práctica de A2 casi no aparecen.
- **Fuentes de las frases.** 4.744 de 4.942 vienen de Tatoeba (autores Guybrush88, Pharamp, riccioberto). 198 son escritas por IA (Claude). La traducción español es «direct» (2.483) o «llm» (2.459). Esto está declarado en los datos. Una frase de Tatoeba no está graduada por nivel: el nivel es una estimación.

## 3. Ejemplos textuales (ids de la muestra en `/private/tmp/claude-502/s/583342010247/scratchpad/muestra.json`)

### 3.1 Ejercicios flojos (17)

| # | id | Tipo / nivel / unidad | Qué pasa |
|---|---|---|---|
| E1 | `it_choice_s_1281042_ERR_IMPERATIVO_NEG` | elegir, A1, u67 | «Non guardi la TV.» es **italiano correcto** (Lei, imperativo negativo). El distractor no es un error. Ambigüedad de registro. |
| E2 | `it_choice_s_2743583_ERR_IMPERATIVO_NEG` | elegir, A1, u67 | «Non hai paura.» es una frase declarativa correcta. Lo que se evalúa es que sea imperativo, pero la consigna no lo dice. |
| E3 | `it_choice_s_5347958_ERR_IMPERATIVO_FORMA` | elegir, A1, u62 | «Viene a conoscere tutti.» es indicativo válido. Otra ambigüedad. |
| E4 | `it_choice_s_12509033_ERR_PLURAL_FORMA` | elegir, A1, u66 | «Fai i bagaglos.» se descarta por la terminación. No prueba el plural irregular, solo mira la «s». |
| E5 | `it_choice_s_1055122_ERR_VOC_SALUTI` | escucha, A1, u37 | «Mi salve. Parla inglese?» es agramatical; la opción correcta sale por descarte. |
| E6 | `it_choice_s_4532100_ERR_VOC_AVVERBI` | escucha, A1, u40 | Distractor «Tom è stanotte a letto» es otra palabra. Mide vocabulario, no el punto de la unidad. |
| E7 | `it_cloze_s_826582_ERR_PP_AUSILIARE` | hueco, A2, u76 | Solo se acepta «ho ancora pranzato». Una variante válida no cuenta. |
| E8 | `it_cloze_s_5276999_ERR_CLITIC_DIRECT_INDIRECT` | hueco, A2, u85 | «Però ___ piace!» con pista «¡Pero le gusta!»: la pista contiene la respuesta («le»). |
| E9 | `it_cloze_s_1834618_ERR_VOC_AGGETTIVI` | hueco, A1, u41 | «È ___ capire la sua teoria» con pista «Su teoría es difícil de entender»: «difícil» es cognado. |
| E10 | `it_cloze_s_3236013_ERR_ARTICLE_ALLOMORPH` | hueco, A1, u07 | «Usiamo gli articoli più in spagnolo che in altre lingue»: frase de naturalidad dudosa (no soy nativo; marcar como duda). |
| E11 | `it_cloze_s_1107219_ERR_VOC_FAMILIA` | hueco, A1, u21 | «L'___ mangiò del pane.» El apóstrofo ya indica la vocal: la respuesta sale por la forma del artículo. |
| E12 | `it_cloze_s_4623093_ERR_ACCENT_TRANSFER` | hueco, A2, u102 | Solo se pide la tilde de «già». Es un ejercicio de acento, válido, pero aislado. |
| E13 | `it_reorder_s_4652738_ERR_C_G_PALATAL` | ordenar, A1, u18 | «Nonostante sia giovane è molto attento»: **congiuntivo** (B1) en una unidad A1. |
| E14 | `it_reorder_s_1021057_ERR_ARTICLE_ALLOMORPH` | ordenar, A1, u07 | «Il calcio è lo sport più popolare di tutti.»: superlativo relativo, más propio de A2. |
| E15 | `it_choice_s_569347_ERR_VOC_CUCINA` | escucha, A1, u52 | Distractores «frigorifero» y «fornello» son otros objetos de cocina: mide vocabulario, no la unidad. |
| E16 | `rd_tempolibero` (pregunta de lectura) | lectura, A1 | Respuesta correcta la más larga y en primera posición. Se acierta sin leer. |
| E17 | `doc_a2m10_annuncio` (pregunta de lectura) | lectura, A2 | Correcta la más larga; la respuesta contiene dos ideas y los distractores una. |

### 3.2 Ejercicios buenos (8)

| # | id | Tipo / nivel / unidad | Por qué es bueno |
|---|---|---|---|
| B1 | `it_choice_s_4682783_ERR_CHIAMARSI` | elegir, A1, u60 | «Mi chiamo» frente a «Me chiamo» (calco). Error real del hispanohablante. |
| B2 | `it_choice_s_7451728_ERR_TENERE_AVERE` | elegir, A1, u04 | «Non tengono paura» (calco de «tener miedo») frente a «Non hanno paura». Distractor = error real. |
| B3 | `it_choice_s_383637_ERR_TEMPO_FA_DA` | elegir, A2, u81 | «L'ho visto fa tre anni» (calco) frente a «tre anni fa». Muy bien elegido. |
| B4 | `it_choice_s_2352902_ERR_SI_IMPERSONALE` | elegir, A2, u95 | «se parla» (calco) frente a «si parla». Punto contrastivo claro. |
| B5 | `it_choice_s_7681454_ERR_PARTICIPLE_AGREEMENT` | elegir, A2, u09 | «Siamo nate» frente a «Siamo nato»: concordancia del participio con sujeto femenino. |
| B6 | `it_cloze_s_1824232_ERR_PP_PARTICIPI_IRREG` | hueco, A2, u75 | «Non ho letto alcun libro ieri»: participio irregular, una sola respuesta. |
| B7 | `it_reorder_s_5994527_ERR_CLITICO_POSIZIONE` | ordenar, A2, u86 | «Non possiamo aiutarlo ora»: posición del clítico, el error más frecuente. |
| B8 | `it_reorder_s_1255616_ERR_PARTICIPLE_AGREEMENT` | ordenar, A2, u09 | «Lei è uscita»: concordancia con ser, punto clave y frase natural. |

## 4. Comparación externa

### 4.1 Exámenes y manuales (fuentes locales)

Leí los textos de `biblioteca/` (no los PDF completos). Usé `01-marco-y-examenes/modelos-de-examen/` y los manuales de `02-materiales-a1-b2/`.

- **CILS A1 y A2 (Siena), cuaderno del candidato.** Cuatro formatos de comprensión y gramática:
  1. Escuchar y completar frases eligiendo una de **tres** opciones (A1 y A2). La app tiene esta forma solo en escucha de ortografía, no como comprensión.
  2. Leer un texto y completar eligiendo una de tres opciones.
  3. **Emparejar** textos A–H con cuatro situaciones (1–4). La app no tiene emparejar.
  4. **Completar un texto** con la forma correcta: artículos (A1), auxiliar essere/avere (A1), adjetivos y verbos entre paréntesis (A2). El verbo entre paréntesis (conjugar el lema dado) no existe en la app.
  5. Leer textos e indicar si una información está en el texto (verdadero/falso dentro del texto). Las preguntas de lectura de la app son parecidas, pero no están dentro de un texto más largo.
- **PLIDA A2 (prueba de ejemplo).** Escribir un mensaje a un amigo y responder a uno (**producción con consigna de situación**). Hablar: organizar una fiesta en pareja (**tarea de interacción**). La app tiene tareas de habla, pero no interacción con otra persona.
- **CELI (A2 past papers).** «Indicar si las frases están presentes en el texto» y «completar los datos personales» (rellenar formularios). La app no tiene formularios.
- **Manuales abiertos (Vorrei CC BY 4.0, Palomar 101/102, Spunti 1–2).** Aparecen ejercicios numerados como «Esercizio 1…4» (Palomar). Los tipos concretos no los pude leer en detalle en esta pasada; quedó pendiente.
- **Italiano Plus (muestra A1–A2, Klett).** Solo referencia de formato. Derechos reservados, no reutilizable.

### 4.2 Nuovo Espresso, Dieci, Nuovo Contatto, Al dente

- **Nuovo Espresso 1 (Alma/Hueber).** Según el manual del profesor en Hueber (`530_20164_001_01_Nuovo_Espresso 1_LHB.pdf`, que el buscador enlaza), las actividades interactivas incluyen cloze con arrastre o escritura libre, **reordenar, emparejar, verdadero/falso, elección múltiple y preguntas abiertas**. La fuente es un documento de formación a distancia que cita la lección 8 de Nuovo Espresso 1 («Extra»). No pude abrir el PDF (redirección 302 que no seguí); la lista es secundaria. Hay que verificarla en el documento.
- **Dieci, Nuovo Contatto, Al dente.** No están en `biblioteca/` y no encontré en esta búsqueda la lista de tipos. Quedan como hueco.

**Tipos que la app no tiene** (lo que pedía el encargo), ordenados por valor pedagógico para A1–A2:

1. **Corregir el error** (decir si una frase es correcta o incorrecta y arreglarla). Es la forma más directa de juzgar frases de lenguas afines (ver §4.3).
2. **Transformación** (pasar de presente a passato, de tú a Lei, de afirmativo a negativo). Es lo que pide el CILS con los verbos entre paréntesis.
3. **Completar un diálogo** con respuestas abiertas. Es el formato del PLIDA y del juego de rol, pero hoy no tiene pista de corrección.
4. **Emparejar** frases con situaciones o con imágenes. Permite interleaving (§4.3) con poco coste.
5. **Cloze de texto entero** (como el CILS): un texto de 5–8 frases con 4–5 huecos y opciones en el texto, no frase suelta. Mide comprensión y forma a la vez.
6. **Vacío de información** (dos alumnos con datos distintos): no tiene versión en la app.

### 4.3 Investigación de diseño de ítems (fuentes primarias y secundarias)

- **Dificultad deseable (Bjork).** Espaciado, intercalado (interleaving), generación y pruebas son dificultades que retrasan el aprendizaje inmediato pero mejoran la retención. Bjork y Bjork (2011), «Making Things Hard on Yourself, But in a Good Way», en *Psychology and the Real World*: [PDF del laboratorio](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf). Richland, Bjork, Finley y Linn (2005) sobre generación e intercalado en módulos de ciencia (citado en el resumen de la búsqueda; no lo abrí).
- **Intercalado frente a bloque.** El intercalado empeora el rendimiento en la sesión y mejora el recuerdo después (resumen de Bjork y Bjork 2011). La práctica diaria de la app agrupa por tipo (ver §2.5): es práctica en bloque, lo contrario de lo que recomienda la investigación para retener.
- **Tasa de acierto de 85 %.** La regla viene de Wilson, Shenhav, Straccia y Cohen (2019), «The Eighty Five Percent Rule for Optimal Learning», *Nature Communications* 10, 4646: [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579). **Corrección:** el encargo la atribuía a Kolodny y Bjork (2020). No encontré ningún trabajo de 2020 con esos autores. La regla se probó en tareas binarias simples de aprendizaje automático y redes neuronales; el propio artículo dice que su aplicación a humanos es especulativa, sobre todo para aprendizaje perceptivo. Úsese como orientación, no como cifra probada para idiomas.
- **Número de opciones.** Rodriguez (2005), «Three Options Are Optimal for Multiple-Choice Items: A Meta-Analysis of 80 Years of Research», *Educational Measurement: Issues and Practice* 24(2), 3–13. No pude leer el texto completo; lo que sé viene de resúmenes y citas (27 artículos; pasar de 4–5 a 3 opciones casi no cambia dificultad ni fiabilidad). Haladyna, Downing y Rodriguez (2002) recomiendan en su taxonomía no fijar un número, pero la revisión de Haladyna y Downing concluye que tres opciones dan el mejor equilibrio entre fiabilidad y eficiencia. **No pude confirmar la regla exacta de 2002.** El resultado a usar es Rodriguez (2005), y aun así hay que verlo en el original.
- **Calidad de distractores.** Haladyna y colegas (2002) sugieren que los distractores sean plausibles y del mismo tipo que la respuesta. Un distractor que es de otra categoría (vocabulario o tipeo) no mide nada del punto de la unidad.
- **Output empujado (pushed output) y hipótesis del output.** Swain (2005) sostiene que producir lengua aporta a aprenderla (noticing, prueba de hipótesis, reflexión metalingüística). No encontré el texto primario de 2005 en la búsqueda; el resumen que obtuve es de una enciclopedia, así que queda marcado como «verificar».
- **Cuatro hebras de Nation.** Input significativo, output significativo, foco en la lengua y fluidez, en partes parecidas de tiempo. Es una recomendación de diseño, no un hallazgo empírico (lo dice el propio resumen). La app ya la usa en el CLAUDE.md del proyecto.
- **Ejercicios de juzgar o corregir errores para lenguas afines.** Los calcos del español son el punto fuerte de la app (B1–B5). Un ejercicio «¿esta frase es correcta? si no, corrígela» es coherente con el contrastivo y no aparece en los ítems actuales. Recomendado por la hipótesis de la atención (noticing), aunque no encontré meta-análisis específico para ES→IT en esta búsqueda.
- **Elicited imitation y dictogloss.** No busqué fuentes primarias en esta pasada; quedan como **hueco de la investigación**. Son formatos viables para la app (repetir una frase oída; reconstruir un texto oído por partes), pero no verifiqué su evidencia.

## 5. Mejoras concretas (ordenadas por impacto)

1. **Quitar el truco de la respuesta más larga en lectura.** Aleatorizar el orden de las opciones (`ReadingStep.tsx`, `NoticeStep.tsx`) y reescribir las opciones con la misma longitud (sobre todo en `rd_tempolibero`, `doc_a2m10_annuncio`, `ls_a2m06`). Hoy el alumno acierta 61 % sin leer.
2. **Subir a tres opciones todas las de elección A2** (hoy 73 % tienen dos) y **barajar las opciones** en el componente `Choice.tsx`. Con dos opciones el azar es 50 %; con tres, 33 %. El hito debe usar solo tres.
3. **Reescribir la consigna de «¿Cuál es la frase correcta?»** para decir el punto de la unidad («¿Cuál es el imperativo correcto para «no mirar»?»). Eso convierte un ejercicio de intuición en uno de regla.
4. **Reemplazar distractores de «otra palabra» y de tipeo por calcos reales.** Para cada unidad, el distractor debe ser el error que comete el hispanohablante. Hoy solo 6 % (A1) y 26 % (A2) lo son. Ver los ejemplos B1–B5 como modelo.
5. **Eliminar ambigüedades (E1–E3).** Revisar a mano los ítems donde el distractor es italiano correcto. Empezar por las unidades de imperativo (u62, u67).
6. **Quitar pistas que contienen la respuesta** en los cloze (E8, E9). La pista debe tener una palabra distinta a la respuesta o describir el sentido sin repetirla.
7. **Aceptar variantes correctas** en huecos y orden (`accepted_it`), con el mismo tratamiento que la escritura. Hoy el 99 % de los huecos aceptan una sola respuesta (E7).
8. **Ajustar la progresión a la gramática, no a la longitud.** Hoy la dificultad sube por número de palabras (correlación 0,72–0,76). Etiquetar cada frase con su punto gramatical y ordenar por dificultad declarada. Revisar las frases que el estimador marca fuera de nivel (E13: congiuntivo en A1).
9. **Mezclar tipos dentro de la sesión** (interleaving). Hoy se ordenan por tipo (§2.5). Mantener el andamiaje, pero intercalar 2 o 3 tipos por bloque, sobre todo en el repaso.
10. **Medir el éxito real y ajustar la dificultad** hacia ~85 % de aciertos, como orientación, con los datos de la app. Hoy no hay medición de aciertos por ítem en este análisis (no hay datos de alumnos). Es lo primero que haría si hay datos de uso.
11. **Añadir tipos que faltan:** corregir el error (juzgar y corregir), transformar (tú→Lei, presente→passato), emparejar, y cloze de texto entero. Empezar por «corregir el error» en las unidades de calcos, porque es lo más directo para hispanohablantes.
12. **Clarificar el hito.** La frase «adivinar no alcanza» es falsa con dos opciones (30 % de azar en 10 preguntas, §2.5). Con tres opciones y el umbral del 60 %, el azar baja a 8 % en 10 preguntas. Reducir a tres opciones (punto 2) y subir el mínimo por parte.
13. **Revisar nombres y escenas** (Tom/Mary en A1 5 %, A2 8 %): usar nombres y lugares italianos (Luca, Giulia, Chiara) en A2 donde el texto lo permita.
14. **Verificar las frases de IA con un nativo antes de confiar en ellas.** Las 198 frases escritas por IA son el 4 % del total, pero están en las lecturas y en el hito. El proyecto ya lo declara; aquí solo lo recuerdo.

## 6. Dudas y límites (para quien lee)

- No soy hablante nativo. Las valoraciones de naturalidad de E10, E13, E14 y del ejemplo de Nuovo Espresso son dudas, no juicios firmes.
- Las cifras de población son exactas sobre el contenido exportado. Las de la muestra (145 ítems, semilla 20261216) son cualitativas: sirven para leer ejemplos, no para medir porcentajes.
- No hay datos de alumnos. Todo lo que dice «el alumno acierta» es probabilidad de azar o de heurística, no medición.
- El CILS/PLIDA/CELI están en `biblioteca/` como texto; no revisé los PDF enteros. Las tareas citadas vienen de las instrucciones impresas.
- Nuovo Espresso: la lista de tipos viene de un documento secundario. No se abrió el manual del profesor (redirección sin seguir). Hay que verificarla.
- Rodriguez (2005) y Haladyna (2002): solo resúmenes. La regla de tres opciones es la mejor evidencia disponible, pero no la leí en el original.
- Swain (2005) y Richland et al. (2005): sin texto primario.
- Wilson et al. (2019): artículo verificado en PMC; la atribución a Kolodny y Bjork (2020) del encargo no se confirmó.
- Hueco abierto: elicited imitation, dictogloss y ejercicios de corregir errores para lenguas afines (evidencia específica ES→IT).

## 7. Fuentes

- Bjork, E. L. y Bjork, R. A. (2011). «Making Things Hard on Yourself, But in a Good Way». En *Psychology and the Real World*. https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf (leído en resumen de búsqueda)
- Wilson, R. C., Shenhav, A., Straccia, M. y Cohen, J. D. (2019). «The Eighty Five Percent Rule for Optimal Learning». *Nature Communications* 10, 4646. https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579 (leído en resumen de búsqueda)
- Rodriguez, M. C. (2005). «Three Options Are Optimal for Multiple-Choice Items: A Meta-Analysis of 80 Years of Research». *Educational Measurement: Issues and Practice* 24(2), 3–13. (resúmenes y citas; sin texto completo)
- Haladyna, T. M., Downing, S. M. y Rodriguez, M. C. (2002). Revisión de pautas para redactar ítems de opción múltiple (taxonomía de 31 reglas). Revista y páginas no verificadas en esta búsqueda. (no pude confirmar la regla de número de opciones de este artículo)
- Swain, M. (2005). Output hypothesis. (sin texto primario; resumen de enciclopedia, marcado «verificar»)
- Nation, P. «Four strands» (recomendación de diseño, no empírica; referencia exacta no verificada).
- Nuovo Espresso 1, manual del profesor (Hueber), `530_20164_001_01_Nuovo_Espresso 1_LHB.pdf`. (no abierto; lista de tipos de fuente secundaria)
- Repositorio: `biblioteca/01-marco-y-examenes/modelos-de-examen/a1_cils-siena_quaderno-candidato.txt`, `a2_cils-siena_quaderno-candidato.txt`, `a2_plida_prova-esempio-scrivere.txt`, `a2_plida_prova-esempio-parlare.txt`, `a2_celi-1_pastpapers.txt`.
- Repositorio: `web/src/state/steps.ts` (`practiceItems`), `web/src/state/write.ts`, `web/src/state/milestone.ts`, `web/src/content/load.ts` (`reserveParts`), `web/src/ui/items/Choice.tsx`, `web/src/ui/ReadingStep.tsx`.
- Repositorio: `docs/revision-2026-12-a1-a2.md` y `docs/auditoria-2026-12-14-app-completa.md` (no repetí sus hallazgos de gramática: el italiano de A1–A2 se revisó como correcto).
