# Análisis 3: cómo se generan y se presentan los ejercicios

Fecha: 2026-12-16. Trabajo de solo lectura sobre el repositorio. Lo único escrito es esta nota.
Medición: sobre el contenido exportado en `web/public/content/` (lo que usa la app) y el corpus completo `content/sentences/*.json` (5.618 frases). Scripts y salidas en `/private/tmp/claude-502/s/583342010247/scratchpad/gen/` (`medir.py`, `alcanzables.py`, `porcodigo.py`, `extra.py`; resultados en `medidas.json` y `porcodigo.json`). No se ejecutaron las suites de pruebas: las pruebas citadas son las que habría que adaptar.

"Alcanzable" quiere decir que la frase del ítem aparece en alguna parte de una unidad de la ruta (descubre, práctica, escucha o prueba). Un ítem que no es alcanzable está en el archivo, pero el alumno nunca lo ve.

## 0. Glosario mínimo

- **Generador**: función de Python que, a partir de una frase correcta, fabrica la versión errónea con una regla.
- **Distractor**: opción incorrecta de un ejercicio de elegir.
- **Calco**: error típico de hispanohablante por trasladar la estructura del español («Io tengo fame» por «Io ho fame»).
- **Homógrafo**: dos formas que se escriben igual. Aquí, un distractor que también es italiano correcto con otro sentido o en otro modo verbal.
- **Export**: copia del contenido que la app descarga (`web/public/content/*.json`).
- **Semilla (seed)**: número fijo que hace reproducible un «azar» (el mismo resultado en cada construcción).
- **Huella (`test_a1_congelado.py`)**: suma de control de las partes de las 71 unidades A1 (los ids de sus frases). Si cambia, algo de A1 cambió.
- **IndexedDB**: base de datos del navegador donde la app guarda el progreso en el propio dispositivo.
- **Copia de seguridad**: archivo JSON que el usuario exporta con su progreso.
- **Schema (JSON Schema)**: descripción formal de la forma de un ítem; es la fuente de verdad del proyecto.
- **FSRS**: algoritmo de repaso espaciado que usa la app (`ts-fsrs`).
- **Regex**: patrón de búsqueda dentro de un texto.

## 1. Resumen para el dueño

- Los ejercicios salen de un corpus de frases (Tatoeba y frases propias). Un generador de reglas por código de error crea la opción errónea. Después, la app arma la sesión según un orden fijo y muestra cada ítem sin mezclar ni barajar.
- Los defectos no son azar: son consecuencias de cuatro decisiones de diseño: (a) el distractor se fabrica con una regla y no se comprueba que siga siendo error; (b) la pista de los huecos es la traducción completa, así que a veces contiene la respuesta; (c) la comparación de orden y la lectura usan la forma exacta guardada, sin normalizar ni barajar; (d) la sesión agrupa por tipo.
- Medido sobre lo alcanzable: 27,6 % de las elecciones de A1 y 73 % de A2 tienen dos opciones; 83 ítems de imperativo de A1 tienen un distractor que es italiano válido; 359 pistas de hueco contienen la respuesta (238 de ellas alcanzables en A1); 89 % de los ordenamientos se resuelven por mayúscula y punto; la respuesta correcta de la lectura es la más larga en 60,6 %.
- Corrección a la nota previa: las frases de reserva del Cierre y del hito **no** son las que se practicaron. `reserveParts` las **quita** de la práctica al cargar (`web/src/content/load.ts`, 145-160). Y una frase aparece dos veces en una misma sesión (25 %), no tres.
- Hay 27 códigos del catálogo de errores sin generador (18 de ellos de A1 y A2). Los calcos por regla (22 códigos de A1 y 21 de A2) suman 5.556 ítems.
- Datos que ya existen y bajan el costo de los tipos nuevos: 4.979 pares frase-código utilizables con calco (corregir el error), 1.509 frases de lectura con traducción (emparejar), y los relatos con huecos (completar un texto).

## 2. Mapa del flujo: de la frase al ítem en pantalla

| Paso | Archivo:línea | Qué hace |
|---|---|---|
| Frases y nivel | `pipeline/export.py:27-47` (export por nivel); `pipeline/cefr.py:133` (`estimate`, nivel estimado) | Las frases se reparten por `cefr_estimate`. El nivel es una estimación. No revisé en detalle `cefr.py`. |
| Frases utilizables por código | `pipeline/exercises/capsules.py:30-41` (`usable_sentences`) | Filtra frases etiquetadas con el código en las que el generador encuentra su patrón. Ordena por (nivel, **longitud**, id) en la línea 34. |
| Generadores por regla | `pipeline/exercises/calques.py` (`_GENERATORS`, línea 486); `calques_a2.py` (`GENERATORS` 363, `EXTENSIONS` 388) | Cada función busca un patrón en la frase y devuelve `Calque(code, start, end, correct, wrong, kind)` (`calque_base.py`). |
| Variantes escritas a mano | `pipeline/exercises/manual_calques.json` (9 códigos A2); `calques.py:568` (`find_calque` la consulta primero) | Frases con el error escrito por persona o IA, auditado por una segunda revisión. |
| Vocabulario | `pipeline/exercises/vocab.py:71-97` (`find_vocab`), `:100` (`second_replacement`) | Cambia la palabra del tema por otra del mismo género, número y clase de artículo. |
| Fonética y presente | `pipeline/exercises/phonetics.py:27-42`; `present.py:88-99` | Errores de sonido (geminadas, palatales) y otra persona del mismo verbo. |
| Constructores de ítems | `pipeline/exercises/items.py`: `build_choice` 89-102, `extra_wrong_text` 64-87, `build_cloze` 105-113, `build_reorder` 116-125, `build_meaning` 137-145 | Arman el JSON del ítem. En elegir, la posición de la respuesta sale del índice (`seed % 2`, línea 94). |
| Cápsula | `pipeline/exercises/capsules.py:44-63` (`build_capsule`) y `build_pack` (117-150) | Hasta 6 ítems de recuperación. Escribe `items_A1.json`, `items_A2.json` sin filtrar por la ruta. |
| Ruta (unidades) | `pipeline/exercises/course.py`: `fit_for_level` 44-60, `assign_parts` 72-99 (`pool` en 85), `balance_by_word` (tope de 12 por palabra), `_without_repeated_names` (solo A2) | Reparte cada unidad en descubre, práctica, escucha, prueba. Este reparto es lo que la huella congela. |
| Lecturas | `pipeline/exercises/readings.py:37-43` (valida el índice de la respuesta), `:118` (copia las preguntas sin cambio); `reading_items.py:30-45` | Las preguntas de lectura están escritas a mano en `content/readings/*.json`. El build no las toca. |
| Carga en la app | `web/src/content/load.ts` (`loadContent`), `reserveParts` (145-160) | Aparta 3 frases por unidad de la práctica (reserva para el Cierre y el hito). |
| Sesión de práctica | `web/src/state/steps.ts`: `practiceItems` 39-75 | Tres vueltas sobre las frases; máximo 40 ítems; orden final por tipo (línea 74). |
| Repaso, Cierre, prueba, hito | `steps.ts`: `testItems` 78, `reserveItems` 102, `reserveAllItems` 114, `recognitionItems` 119-140; `web/src/state/milestone.ts` `milestoneItems` 64, `milestoneWriteItems` 94 | El hito usa las frases de reserva. |
| Presentación | `web/src/ui/ItemRunner.tsx` (59: tiempo por ítem; 92-95: qué componente se muestra); `ItemView.tsx:11` (despacho por tipo) | Un ítem a la vez. |
| Elegir | `web/src/ui/items/Choice.tsx`: línea 29 (`es` = traducción), 35 (muestra «Quieres decir» con la traducción), 40 (opciones en el orden guardado) | Con opciones en italiano, la traducción se muestra antes de responder. |
| Huecos | `Cloze.tsx`: 17 (muestra `hint_es`), 27 (acepta solo `answers`, comparación normalizada) | |
| Orden | `Reorder.tsx`: 39 (`built.join(" ") === item.answer.join(" ")`, exacta) | Mayúscula y punto cuentan. |
| Lectura | `web/src/ui/ReadingStep.tsx`: 128 (acierto por índice), 136 (opciones en el orden guardado) | No baraja. |
| Registro | `web/src/state/attempts.ts:8` (`recordAttempt`, por código y por día), `:32` (guarda); `timing.ts:46` (`recordSample`, por tipo de ítem); `store.ts:5` (`DayProgress`), `:66` (almacenes) | Hoy no hay aciertos por ítem. |
| Copia | `web/src/state/backup.ts:8` (versiones), `:17-19` (exporta), `:47-58` (valida solo tarjetas y registros de repaso) | |

## 3. Defectos: causa, cuántos, arreglo

Convención: «alc.» es alcanzable; «export» es todo el archivo. «Huella» indica si el cambio rompe `test_a1_congelado.py` (ese test solo congela las partes de las unidades A1, no el contenido de los ítems). «Nuevo» indica que no estaba en la nota previa.

### D1. Elegir con dos opciones
- **Medida**: A1 1.341 de 4.763 (28,2 %; alc. 27,6 %). A2 1.532 de 2.095 (73,1 %; alc. 73,0 %). En todos los códigos de calco por regla, el 100 % de las elecciones tiene dos opciones.
- **Causa**: `items.py:94` y `:96-97`. El tercer distractor solo se añade si `extra_wrong_text` (64-87) puede fabricarlo, y esa función cubre solo presente, vocabulario y sonidos. Los calcos por regla nunca tienen tercera opción.
- **Arreglo**: segundo error del mismo tramo en los calcos morfológicos (artículo: «il» / «lo» / «la»; participio: «-ato» / «-ati»), y tercera opción por regla en los de sintaxis con redacción asistida.
- **Costo**: medio (morfología por regla) a alto (sintaxis, con revisión).
- **Huella**: no. **Pruebas**: `test_items.py`, `test_distractores.py`, `test_calques.py`.
- **Ejemplos**: `it_choice_s_4682783_ERR_CHIAMARSI` (B1 de la nota), `it_choice_s_383637_ERR_TEMPO_FA_DA`, `it_choice_s_7451728_ERR_TENERE_AVERE`, `it_choice_s_5230097_ERR_ARTICLE_ALLOMORPH`, `it_choice_s_2522527_ERR_ARTICLE_ALLOMORPH`.

### D2. El distractor «otra palabra» vive en escucha y en «significado», no en la frase
- **Medida**: de 7.426 distractores `different_word` (A1 + A2), 3.562 son de escucha y 3.798 de «¿qué significa?»; solo 66 están en elegir frase.
- **Causa**: `calques.py:198` (vocabulario en escucha, `listen=True`), `items.py:137-145` (`build_meaning`), y `vocab.py:71-97` (cambia la palabra por otra del tema). Mide léxico, no el punto de la unidad.
- **Arreglo**: un distractor de calco en esos ítems: falsos amigos (33 lexemas `false_friend` en `lexemes.json`) y error de género (`vocab.gender_differs` ya existe). Costo medio. Huella: no.
- **Ejemplos**: `it_meaning_s_801727_ERR_VOC_ABITI`, `it_choice_s_4532100_ERR_VOC_AVVERBI` (E6 de la nota), `it_choice_s_569347_ERR_VOC_CUCINA` (E15), `it_choice_s_1446016_ERR_CONSONANTE_DOPPIA` (escucha, morfológico), `it_choice_s_2302237_ERR_VOC_CONNETTIVI`.

### D3. Opciones que son italiano válido: imperativo (nuevo)
- **Medida**: 83 ítems de imperativo en A1 (49 `ERR_IMPERATIVO_NEG` y 34 `ERR_IMPERATIVO_FORMA`). Todos tienen un distractor que es una forma correcta de otro modo o de otra persona. En 25 de los `NEG`, la forma errónea es exactamente la de Lei o la de «tú» del indicativo en verbos en -are (patrón detectado por script; no un análisis morfológico completo).
- **Causa**: `calques.py:406-415` (`_imperativo_neg`). El distractor sale de `_tu_forms()` (línea 401-403), que toma la forma **indicativa** de «tú». Por ejemplo, «Non guardi» (Lei imperativo o «tú no miras»). `_imperativo` (cerca de la línea 369) hace lo mismo con la tercera persona del indicativo («Viene a conoscere» frente a «Venite»).
- **Arreglo**: antes de guardar un ítem, descartar si la forma errónea aparece en el corpus o si es forma válida de otro modo. Es un filtro de 83 ítems (costo bajo). Un distractor no homógrafo requiere redacción asistida.
- **Huella**: no. **Pruebas**: `test_calques.py`, `test_items.py`.
- **Ejemplos**: `it_choice_s_1281042_ERR_IMPERATIVO_NEG` («Non guardi la TV.»), `it_choice_s_1115434_ERR_IMPERATIVO_NEG` («Non andare via.» frente a «Non vai via.»), `it_choice_s_984731_ERR_IMPERATIVO_NEG` («Non fare tardi.» frente a «Non fai tardi.»), `it_choice_s_10066981_ERR_IMPERATIVO_NEG` («Non aiutare Tom.» frente a «Non aiuti Tom.»), `it_choice_s_5347958_ERR_IMPERATIVO_FORMA` (E3).

### D4. Distractor de vocabulario que es otra frase válida y con otro sentido (nuevo)
- **Medida**: 42 distractores de elegir (A1 y A2) coinciden con una frase real del corpus, con otro significado.
- **Causa**: `vocab.py:71-97` cambia la palabra por una del mismo género y número, sin comprobar que la frase resultante no sea otra frase real. En elegir, la traducción (`Choice.tsx:29`) decide.
- **Arreglo**: descartar el par si la frase errónea está en el corpus. Costo bajo. Huella: no.
- **Ejemplos**: `it_choice_s_2286939_ERR_VOC_ABITI` («Dov'è il mio orologio?» frente a «Dov'è il mio anello?»), `it_choice_s_1061083_ERR_VOC_ANIMALI` («Questo è un gatto.» frente a «Questo è un cane.»), `it_choice_s_1310129_ERR_VOC_CIBO` («Le piace il gelato.» frente a «Le piace il caffè.»), `it_choice_s_2302237_ERR_VOC_CONNETTIVI` («Però non voglio.» frente a «Ma non voglio.»), `it_choice_s_396055_ERR_VOC_CORPO` («Ho mal di testa.» frente a «Ho mal di pancia.»).

### D5. La traducción delata la respuesta en elegir (nuevo)
- **Medida**: 132 de 2.834 distractores de elegir frase (4,7 %) tienen la palabra que los diferencia de la respuesta correcta también en la traducción mostrada. Por tipo: morfológico 69 de 1.666; calco 58 de 1.168.
- **Causa**: `Choice.tsx:29` y `:35`. Si las opciones son italiano, la app muestra «Quieres decir» con la traducción de la frase antes de responder. Compara la palabra de la traducción con la de la opción.
- **Arreglo**: mostrar la traducción solo después de responder, o solo en elegir de significado. Costo bajo (UI). Es una decisión de diseño: la traducción ayuda a entender, pero también decide la respuesta.
- **Ejemplos**: `it_choice_s_2422698_ERR_GENERE_ES` («La mappa è sul muro.»; traducción «El mapa está en la pared»), `it_choice_s_3336672_ERR_PREP_PLACE` («Vado a Londra.» frente a «Vado in Londra.»), `it_choice_a_be3d0202_ERR_IMPERATIVO_LEI` («Venga, signore...» frente a «Vieni, signore...»), `it_choice_s_3349015_ERR_POSSESSIVE_SPELLING`, `it_choice_s_5230097_ERR_ARTICLE_ALLOMORPH`.

### D6. La pista del hueco contiene la respuesta
- **Medida**: exacta en 359 de 4.783 huecos (7,5 %); cognada (mismos 5 primeros caracteres) en 142 (3,0 %). Alcanzables: A1 238 de 2.873 (8,3 %); A2 85 de 1.555 (5,5 %). Peores códigos: `ERR_VOC_BAR` 33 de 49; `ERR_CLITIC_DIRECT_INDIRECT` (A2) 33 de 48; `ERR_VOC_CARATTERE` (A2) 20 de 40; `ERR_VOC_COMUNICAZIONE` 15 de 33; `ERR_VOC_SCUOLA` 15 de 37.
- **Causa**: `items.py:113`: `"hint_es": sentence["es"]`. Se usa la traducción completa como pista, sin enmascarar la palabra. `Cloze.tsx:17` la muestra.
- **Arreglo**: para la forma exacta, cambiar en la pista la palabra igual a la respuesta por «___» (costo bajo, huella no). Para los cognados hace falta una lista de equivalencias (costo medio).
- **Pruebas**: `test_items.py`; `ui/clozeText.test.tsx`.
- **Ejemplos**: `it_cloze_s_5230097_ERR_ARTICLE_ALLOMORPH` («È ___ stesso.», pista «Es lo mismo»), `it_cloze_s_5133701_ERR_CONSONANTE_DOPPIA` (pista «Es orgulloso y arrogante»), `it_cloze_s_1016644_ERR_C_G_PALATAL` (pista «Nosotros venimos de Francia»), `it_cloze_s_1446016_ERR_CONSONANTE_DOPPIA` (cognado: «correre» frente a «correr»), `it_cloze_s_5276999_ERR_CLITIC_DIRECT_INDIRECT` (E8).

### D7. Una sola respuesta aceptada en huecos
- **Medida**: 4.740 de 4.783 (99,1 %) aceptan una única respuesta.
- **Causa**: `items.py:113`: `answers = [calque.correct]`, más las de `respuestas_extra.json` solo donde se revisaron a mano (`_with_extra`, 39-45). `Cloze.tsx:27` compara solo con esa lista. Hay un archivo de traducciones alternativas revisadas (`content/alt_revisadas.json`) que el hueco no usa.
- **Arreglo**: usar `reviewed_alts()` (`items.py:23-30`) también en `build_cloze`. Costo bajo. Huella: no.
- **Ejemplos**: `it_cloze_s_826582_ERR_PP_AUSILIARE` (E7: «non ho ancora mangiato» tampoco se acepta), `it_cloze_s_1824232_ERR_PP_PARTICIPI_IRREG` (B6).

### D8. Ordenar: la mayúscula y el punto dan la respuesta (nuevo)
- **Medida**: 4.357 de 4.876 (89,4 %) tienen exactamente una palabra con mayúscula, que es la primera de la frase, y exactamente una con punto final, que es la última. Alcanzables: A1 2.655 de 2.895 (91,7 %); A2 1.457 de 1.619 (90,0 %). En frases de 3 palabras, 983 de 1.054 se resuelven del todo.
- **Causa**: `items.py:117` (`answer = sentence["it"].split()`): las fichas conservan mayúsculas y signos. `Reorder.tsx:39` compara el texto exacto.
- **Arreglo**: fichas en minúscula y sin signo final; el signo se muestra fuera de las fichas; comparación normalizada en `Reorder.tsx`. Costo bajo-medio. Huella: no. **Pruebas**: `test_items.py`, `ui/reorder.test.tsx`.
- **Ejemplos**: `it_reorder_s_5230097_ERR_ARTICLE_ALLOMORPH` (fichas «stesso.», «È», «lo»), `it_reorder_s_5133701_ERR_CONSONANTE_DOPPIA`, `it_reorder_s_1082492_ERR_C_G_PALATAL` («Domani vado a Parigi.»), `it_reorder_s_1086143_ERR_CE_AGREEMENT`, `it_reorder_s_735474_ERR_CONSONANTE_DOPPIA`.

### D9. Ordenar: hay más de un orden válido (nuevo)
- **Medida**: al menos 59 ítems tienen otro orden que también es frase atestiguada en el corpus. Es una cota inferior: solo se comprobaron frases de hasta 6 palabras.
- **Causa**: `build_reorder` (116-125) guarda un único `answer`, y `Reorder.tsx:39` exige ese orden exacto.
- **Arreglo**: al construir, comparar permutaciones con el corpus y guardar las variantes aceptadas (o descartar el ítem). Costo bajo para detectar, medio para aceptar variantes. Huella: no.
- **Ejemplos**: `it_reorder_s_1086143_ERR_CE_AGREEMENT` («Ci sono molti fiori nel giardino?»; la frase «Nel giardino ci sono molti fiori.» está en el corpus como `s_384874`), `it_reorder_s_384874_ERR_CE_AGREEMENT`, `it_reorder_s_2362996_ERR_CONSONANTE_DOPPIA` («Sta arrivando l'inverno.»), `it_reorder_s_735474_ERR_CONSONANTE_DOPPIA` («Non è niente, non preoccuparti!»), `it_reorder_s_1082492_ERR_C_G_PALATAL`.

### D10. Lectura: la opción más larga es la correcta y la primera es la correcta
- **Medida** (705 preguntas): la más larga es la correcta en 427 (60,6 %; azar 33 %). La correcta está en primera posición en 323 (45,8 %). Cuando la pregunta comparte palabras con una sola opción, esa es la correcta en 6 casos: poco frecuente.
- **Causa**: las preguntas están escritas a mano en `content/readings/*.json`. `pipeline/exercises/readings.py:37-43` valida el índice y los duplicados, pero no la longitud ni la posición; `:118` las copia sin cambio. `ReadingStep.tsx:128` y `:136` usan el índice y el orden guardados.
- **Arreglo**: (a) barajar las opciones en el build con semilla y recalcular el índice (costo bajo; la primera posición bajaría a un tercio aproximadamente); (b) reescribir las opciones con longitud parecida (705 preguntas; contenido con IA y revisión `llm-audit`; costo medio). Huella: no.
- **Pruebas**: `test_readings.py`, `ui/reading.test.tsx`.
- **Ejemplos**: `rd_tempolibero` (la más larga y en primera posición), `doc_a2m10_annuncio`, `ls_a2m06` («Un documento de identidad y el aviso»), `doc_a2m04_nota` (solape con «Quien escribe la nota»), `rd_albergo` (solape).

### D11. La progresión sube con la longitud, no con la gramática
- **Medida**: correlación posición-longitud dentro de la práctica: 0,72 en A1 (71 unidades) y 0,76 en A2 (36).
- **Causa**: `capsules.py:34` ordena por (nivel, longitud, id); `course.py:85` (`pool`) conserva ese orden para la práctica.
- **Arreglo**: ordenar por una etiqueta de dificultad gramatical. `pipeline/cefr.py:51` (`_grammar_features`) ya detecta rasgos gramaticales; se pueden usar para ordenar. Costo medio-alto. **Huella: sí** (cambia las partes de las unidades A1): hay que regenerar la huella con decisión explícita. Pruebas: `test_cobertura_a1.py`, `test_cobertura_a2.py`, `test_course.py`.

### D12. Frases A1 con tiempos o modos fuera de nivel (nuevo)
- **Medida**: en el export, congiuntivo 47 ítems (17 frases), futuro 21 (4 frases), passato remoto 3 (1 frase). Condizionale 228 ítems (58 frases), de ellos muchos con «vorrei», que es forma fija y puede ser correcta en A1 (a verificar). Alcanzables (detector general por expresión regular): 76 ítems.
- **Causa**: `pipeline/audit_rules.py:24` (`_CONGIUNTIVO_IMP`) lista solo formas del imperfecto de subjuntivo (fossi, fosse…); el presente (sia, abbia, vada, faccia) pasa. `course.py:fit_for_level` (44-60): la rama A1 no mira `cefr_estimate` (solo la rama A2 lo hace).
- **Arreglo**: añadir el presente de subjuntivo a `_CONGIUNTIVO_IMP` y filtrar `cefr_estimate` B1+ en la rama A1. Costo bajo; **huella: sí**, porque cambia el reparto de A1: hay que regenerar la huella.
- **Ejemplos**: `it_reorder_s_4652738_ERR_C_G_PALATAL` («Nonostante sia giovane è molto attento», B1, alcanzable), `it_cloze_s_13894907_ERR_ARTICLE_ALLOMORPH` (frase B2 con «sia»; en export, no sé si alcanzable), `it_choice_s_1272068_ERR_PREP_PLACE` («La statua fu costruita in Francia.», passato remoto, B1), `it_choice_s_1239005_ERR_ARTICLE_ALLOMORPH` (futuro «saranno», A2), `it_choice_s_3796094_ERR_PREP_PLACE` («Mi piacerebbe studiare a Parigi.», A2).

### D13. Nombres Tom y Mary en A1 (nuevo en la medición)
- **Medida**: A1 alcanzable 514 ítems (148 huecos). A2 alcanzable 7 ítems, aunque el export tiene 431: el filtro de A2 (`course.py:_without_repeated_names`) sí funciona para la ruta.
- **Causa**: el filtro de nombres solo existe para A2, y A1 no puede cambiar (congelado).
- **Arreglo**: filtrar nombres en A1 (cambia la huella) o sustituirlos en el texto de Tatoeba (cambia la frase: hay que mantener la atribución). Costo medio.
- **Ejemplos**: `it_cloze_s_13503970_ERR_ARTICLE_ALLOMORPH` («È lo zio di Tom.»), `it_cloze_s_2457911_ERR_ARTICLE_ALLOMORPH` («Mary ha gli occhi grandi.»), `it_cloze_s_2478334_ERR_AUX_ESSERE` («Tom è venuto.»), `it_cloze_s_3132020_ERR_CE_AGREEMENT` («C'è un problema, Tom?»), `it_cloze_s_430326_ERR_IMPERFETTO_FORMA` (A2, «John suonava la chitarra»).

### D14. Traducciones con sujeto de más (nuevo)
- **Medida**: 91 frases alcanzables de 4.558 (93 en el export): la traducción al español pone un pronombre sujeto («Él», «Ella», «Yo») que el italiano no tiene.
- **Causa**: no está en el generador de ítems: la traducción viene del campo `es` de las frases (líneas de `translation_kind` «direct» o «llm»). No revisé el código que la produce.
- **Arreglo**: regla de revisión (si la traducción empieza con pronombre y el italiano no, marcar) y revisión manual de 91 frases. Costo bajo.
- **Ejemplos** (frases): `s_1002526` («Ha paura di suo nonno.» → «Él tiene miedo de su abuelo.»), `s_1019957` («Non si veste mai di verde.» → «Ella nunca se viste de verde.»), `s_1171294` («Coltiva pomodori nel suo giardino.» → «Él cultiva tomates en su jardín.»).

### D15. Una variante regional fija (nuevo)
- **Medida**: «ustedes» aparece en 125 traducciones; «vosotros» en 0. Otros regionalismos son raros (`tío` 8, `jugo` 6, `celular` 4).
- **Causa**: criterio de traducción, no de código.
- **Arreglo**: decidir la variante (solo tú decides). Costo bajo.
- **Ejemplos** (frases): `s_11670260` («Anche voi cucinate?» → «¿Ustedes también cocinan?»), `s_1343728` («Ustedes saben algo.»), `s_13986885` («¿Ustedes ven una estrella?»).

### D16. La misma frase vuelve dentro de la sesión (nuevo; corrige la nota previa)
- **Medida**: en 107 sesiones simuladas (A1 y A2, 40 ítems máximo), 861 de 3.419 frases distintas (25 %) aparecen dos veces, con 18 ítems de distancia de media. No conté casos de tres apariciones. La nota previa decía «~3 veces»; lo medido es 25 % con dos.
- **Causa**: `steps.ts:46-53` (tres vueltas; cada frase trae choice, cloze, reorder y translate, y toma el tipo `(i + ronda) mod n`), y `steps.ts:74` ordena la sesión final por tipo.
- **Arreglo**: intercalar tipos en bloques de 6 a 8 ítems, o impedir que una frase se repita en menos de 8 posiciones. Costo bajo (unas 20 líneas). Huella: no. Pruebas: los tests de `steps` (los que importan `steps.ts`).

### D17. Frases repetidas entre unidades (nuevo)
- **Medida**: 28 frases aparecen con 2 a 4 códigos de error. Tres textos aparecen repetidos en el export.
- **Causa**: una frase se usa por cada código que la etiqueta; el build no deduplica (`capsules.py`, `build_pack`).
- **Arreglo**: no es un error de aprendizaje grave (es repaso). Documentar o deduplicar en la práctica. Costo bajo.
- **Ejemplos** (frases): `s_13894907` (4 códigos: ARTICLE_ALLOMORPH, AUX_ESSERE, PARTICIPLE_AGREEMENT, C_G_PALATAL), `s_1082726` (AUX_ESSERE, REFLEXIVE_AUX, SC_PALATAL), `s_1015680` (PREP_ARTICLE_CONTRACTION, CE_AGREEMENT, C_G_PALATAL).

### D18. Ítems que nunca llegan al alumno (nuevo)
- **Medida**: A1 826 de 10.975 (7,5 %) no son alcanzables; A2 461 de 5.542 (8,3 %).
- **Causa**: `build_pack` genera ítems para todas las frases utilizables, sin filtrar por el reparto de la ruta.
- **Arreglo**: exportar solo los alcanzables. Reduce el tamaño de la descarga. Costo bajo. Huella: no. Pruebas: `test_export.py`, `test_capsules.py`.

### D19. Escucha: ítems que se responden por vocabulario, no por el oído (nuevo)
- **Medida**: 2.207 ítems de escucha (A1 1.909; A2 298). Distractores: 3.562 «otra palabra» (vocabulario) y 350 morfológicos (ortografía de geminadas o palatales).
- **Causa**: `calques.py:198` y `:207` (`listen=True`). El botón de la pregunta reproduce el texto **correcto** (`Choice.tsx`, bloque de la pregunta de escucha), así que el alumno puede emparejar sonido y texto sin distinguir el sonido.
- **Arreglo**: en escucha, usar solo distractores de sonido (geminada, palatal) que el oído pueda distinguir; las de vocabulario pasan a elegir. Costo medio. Huella: no.
- **Ejemplos**: `it_choice_s_1446016_ERR_CONSONANTE_DOPPIA` («A me piace correre.» frente a «corere»), `it_choice_s_963675_ERR_CONSONANTE_DOPPIA`, `it_choice_s_4243177_ERR_CONSONANTE_DOPPIA`, `it_choice_s_1221730_ERR_CONSONANTE_DOPPIA`, `it_choice_s_373873_ERR_CONSONANTE_DOPPIA`.

### D20. Hito con dos opciones
- **Medida**: el hito A2 usa las frases de reserva. Con elegir de dos opciones (73 % de A2), adivinar aprueba alrededor del 38 % de las veces (cálculo de la nota previa, binomial, 10 preguntas y umbral del 60 %).
- **Causa**: `milestone.ts:64` (`milestoneItems`) toma los ítems de elegir de la reserva; si son de dos opciones, el azar es 50 %.
- **Arreglo**: el mismo de D1 (tercera opción) y subir el umbral por parte. Costo medio. Decisión del dueño: aceptar un hito más exigente.

### D21. Cobertura de generadores
- **Medida**: el catálogo tiene 49 códigos de error. 22 tienen generador por regla y 27 no. De los 27, 18 son de A1 o A2 (lista en la sección 4.3). Los 86 códigos de tema (vocabulario, presente) tienen generador. En el export hay 107 códigos con ítems (71 en A1 y 36 en A2); el manifiesto lista 108.
- **Causa**: `calques.py:486` (`_GENERATORS`) y `calques_a2.py:363`.

### Lo que no es defecto (comprobado)
- **Distractor igual a la respuesta salvo mayúscula o puntuación**: 0. Los 23 casos con apóstrofo (`un'idea` frente a `un idea`) son el test de elisión, válido.
- **Posición de la respuesta**: `items.py:94` usa la paridad del índice, no un azar. Medido: las posiciones salen equilibradas (1.446 y 1.427 en dos opciones). Es determinista pero no sesgado.

## 4. Distractores: cómo se generan hoy y qué calco real se puede generar

### 4.1 Los cuatro tipos y su origen

- **`different_word` (otra palabra)**: `vocab.py:71-97` (`find_vocab`) toma la palabra del tema con el mismo género, número y clase de artículo (`art_class`, 32-44). En «significado», las dos glosas incorrectas son otras del mismo tema (`items.py:137-145`). En escucha, la misma regla (`calques.py:198`). En frases, `calques_a2.py:199-202` (comparativo) y `:295` (`Lei`/`tú`, manual).
- **`morphological` (forma)**: regla de forma. Ejemplos: `calques.py:395` (plural en -s: «canos»), `calques.py:99-104` (`_possessive_spelling`, con `SPELL_ES` en la línea 72: «mi» por «mio»), `calques.py:415` (imperativo), y las 5 familias de `present.py` (otra persona del mismo verbo).
- **`l1_calque` (calco del español)**: regla de estructura, con lista cerrada. Ejemplos: `calques.py:115` (`AUX_SWAP`: «ha» por «è»), `calques.py:120-125` (`_prep_place`: «in Roma» por «a Roma»), `calques.py:176` (`_tenere_avere`: «tengo» por «ho»), `calques.py:136` (`_ce_agreement`), `calques.py:484` (`_mi_ti`).
- **`omission`, `tense_mismatch`, `aspect_mismatch`, `hypercorrection`**: manual (`manual_calques.json`, 9 códigos de A2 y 1.381 ítems).

### 4.2 Recuento por grupo (ítems exportados)

| Grupo | Nivel | Códigos | Ítems | Frases |
|---|---|---|---|---|
| Calco por regla | A1 | 22 | 2.586 | 872 |
| Calco por regla | A2 | 21 | 2.970 | 1.038 |
| Escrito a mano | A2 | 9 | 1.381 | 461 |
| Vocabulario (otra palabra) | A1 | 39 | 6.385 | 1.601 |
| Vocabulario (otra palabra) | A2 | 6 | 1.191 | 298 |
| Fonética (sonido) | A1 | 5 | 901 | 308 |
| Presente (otra persona) | A1 | 5 | 1.103 | 381 |

### 4.3 Propuesta código por código (A1 y A2)

Leyenda: **Ya** = ya es calco por regla, no hay que hacer nada salvo el filtro de D3 cuando aplique. **D** = calco nuevo que se puede generar por regla determinista. **A** = necesita redacción asistida con revisión (`llm-audit`) y comprobación de que el distractor no sea italiano válido.

**A1, calco por regla (22 códigos)**

| Código | Correcta (ejemplo) | Distractor hoy | Calco real del español | Propuesta |
|---|---|---|---|---|
| ERR_ARTICLE_ALLOMORPH | È lo stesso. | È il stesso. | «el» frente a «lo» ante s impura | Ya |
| ERR_AUX_ESSERE | Dove sei nata? | Dove hai nata? | «¿has nacido?» (auxiliar) | Ya |
| ERR_CE_AGREEMENT | C'è un grosso buco | Ci sono un grosso buco | «Hay» con singular y plural | Ya |
| ERR_CHIAMARSI | Io mi chiamo Shu | Io me chiamo Shu | «me llamo» | Ya |
| ERR_CLITICO_MI_TI | Tu mi ami? | Tu me ami? | «me amas» | Ya |
| ERR_ESSERE_STARE | È d'accordo | Sta d'accordo | «estar de acuerdo» | Ya |
| ERR_GENERE_ES | Tom ama i fiori | Tom ama le fiori | género del español | Ya |
| ERR_IMPERATIVO_FORMA | Bevi il tuo tè | Beve il tuo tè | imperativo de «tú» | Ya, con filtro de D3 (83 ítems de imperativo) |
| ERR_IMPERATIVO_NEG | Non essere pigro! | Non sei pigro! | «no seas» pasa a indicativo | A (es homógrafo) |
| ERR_INDEFINITE_ARTICLE | Ho già un'idea | Ho già un idea | elisión | Ya |
| ERR_ORA_ES | Sono le tre e mezza | Sono le tre e media | «y media» literal | Ya |
| ERR_PARTICIPIO_ES | Tom ha baciato Mary | Tom ha baciado Mary | participio «-ado» | Ya |
| ERR_PIACERE_ACCORDO | Mi piace la Cina | Mi piacciono la Cina | concordancia de «gusta/n» | Ya |
| ERR_PLURAL_FORMA | Amo i cani | Amo i canos | plural en -s | Ya |
| ERR_POSSESSIVE_ARTICLE | Dov'è la mia auto? | Dov'è mia auto? | «mi» sin artículo | Ya (omisión) |
| ERR_POSSESSIVE_SPELLING | È il mio CD | È il mi CD | «mi» escrito en español | Ya |
| ERR_PREP_ARTICLE_CONTRACTION | alle porte | a le porte | contracción no hecha | Ya |
| ERR_PREP_PLACE | Vivo a Roma | Vivo in Roma | «en» frente a «a» | Ya |
| ERR_PRONOME_TONICO | con te | con tu | pronombre tónico | Ya |
| ERR_RIFLESSIVO_PRONOME | mi senti | te senti | pronombre reflexivo | Ya |
| ERR_STARE_GERUNDIO | sto venendo | sono venendo | «estar + gerundio» | Ya |
| ERR_TENERE_AVERE | Io non ho fame | Io non tengo fame | «tener hambre» | Ya |

**A1, presente (5 códigos: `ERR_PRESENT_ARE`, `_ERE_IRE`, `_ESSERE_AVERE`, `_IRREGULAR`, `_MODAL`; 1.103 ítems).** Distractor: otra persona del mismo verbo. Calco real: confundir la persona cuando el sujeto no se dice. Propuesta: **D con filtro**, porque con sujeto implícito («Parlo italiano») la forma de otra persona («Parla italiano», Lei) es italiano válido. No medido todavía (falta un conjugador).

**A1, sonidos (5 códigos: `ERR_CONSONANTE_DOPPIA`, `ERR_C_G_PALATAL`, `ERR_GLI_PALATAL`, `ERR_GN_Z_SPELLING`, `ERR_SC_PALATAL`; 901 ítems).** Calco real: el español no distingue geminadas ni palatales como el italiano. Propuesta: **Ya** (reglas en `phonetics.py`). Ojo: en escucha, D19.

**A2, calco por regla (21 códigos)**

| Código | Correcta (ejemplo) | Distractor hoy | Calco real | Propuesta |
|---|---|---|---|---|
| ERR_ACCENT_TRANSFER | Lo sa già | Lo sa gia | tilde trasladada | Ya |
| ERR_CE_IMPERFETTO | C'era un ponte lì | C'erano un ponte lì | «hay» en imperfecto | Ya |
| ERR_CLITICO_POSIZIONE | Puoi aprirlo? | Puoi aprirelo? | posición del clítico | Ya |
| ERR_CLITIC_DIRECT_INDIRECT | Ma le piace! | Ma la piace! | «le gusta» | Ya (y corregir D6) |
| ERR_COMPARATIVE_DI | È più forte di me | È più forte che me | «que» frente a «di» | Ya |
| ERR_COMPARATIVO_IRREG | Tom sta meglio | Tom sta migliore | «más bueno» | Ya |
| ERR_FUTURO_RADICE | Sarò a casa | Esserò a casa | futuro irregular | Ya |
| ERR_IMPERFETTO_FORMA | Io non ero a casa | Io non era a casa | forma del imperfecto | Ya |
| ERR_INDEFINITI | Ha qualche libro | Ha qualche libri | plural | Ya |
| ERR_PARTICIPLE_AGREEMENT | Siamo stati lì | Siamo stato lì | concordancia (plural) | Ya |
| ERR_PARTICIPLE_AGREEMENT_CLITIC | Li ho visti | Li ho visto | concordancia con clítico | Ya |
| ERR_PERSONAL_A | Io non amo Tom | Io non amo a Tom | «a» personal | Ya |
| ERR_PP_AUSILIARE | Hai già cenato? | Sei già cenato? | auxiliar | Ya |
| ERR_PP_PARTICIPI_IRREG | Ho preso la patente | Ho prenduto la patente | participio | Ya |
| ERR_PREP_FIXED_GOV | Tom dipende da Mary | Tom dipende di Mary | «depender de» | Ya |
| ERR_REFLEXIVE_AUX | Si è svegliata | Si ha svegliata | auxiliar reflexivo | Ya |
| ERR_RELATIVO_CHE | Ciò che dice è vero | Lo che dice è vero | «lo que» | Ya |
| ERR_SPAZIO_PREP | Vive accanto a me | Vive accanto di me | preposición | Ya |
| ERR_SUBORDINATE | Perché è arrabbiata? | Per che è arrabbiata? | «por qué» | Ya |
| ERR_TEMPO_FA_DA | È partito un'ora fa | È partito fa un'ora | «hace» | Ya |
| ERR_IMPERATIVO_PRONOMI | Dimmi di più | Dimi di più | clítico tras imperativo | Ya |

**A2, escrito a mano (9 códigos; 1.381 ítems).** Propuesta: pasar a regla los que tienen patrón fijo: `ERR_DATE_ORARI` («alle dieci» → «a le dieci»; D), `ERR_OPINIONE` («d'accordo» → «di accordo»; D), `ERR_PRIMA_DI` («prima di agire» → «prima agire»; D), `ERR_CLITIC_CI` («ci vuole» → «vuole»; D), `ERR_SI_IMPERSONALE` («si può» → «se può»; D con lista de verbos). Los que dependen del significado necesitan revisión asistida: `ERR_AVVERBI_PASSATO` («più» frente a «ancora», significado distinto; A), `ERR_CLITIC_NE` (A), `ERR_IMPERATIVO_LEI` (registro; A), `ERR_PP_VS_IMPERFETTO` (aspecto; A).

**Sin generador, dentro de A1 y A2 (18 códigos)**

| Código | Nivel | Categoría | Calco real | Propuesta |
|---|---|---|---|---|
| ERR_FALSE_FRIEND | A1 | Léxico | palabra española parecida (33 falsos amigos en `lexemes.json`) | D |
| ERR_GENDER_DIVERGENCE | A1 | Género | género del español (`vocab.gender_differs`) | D |
| ERR_GEMINATE | A1 | Fonética | sin geminada | D (reglas de `phonetics.py`) |
| ERR_GEMINATE_SPELLING | A1 | Ortografía | doble consonante | D |
| ERR_Z_AFFRICATE | A1 | Fonética | «z» africada | D |
| ERR_PLURAL_VOWEL | A1 | Género y número | plural de -a/-o | D con lista; A para excepciones |
| ERR_ARTICLE_OMISSION | A1 | Género y número | artículo omitido | A |
| ERR_LEXICAL_LEAK | A1 | Léxico | fuga de palabra española | A |
| ERR_NEG_IMPERATIVE | A1 | Calco sintáctico | «no + subjuntivo» frente a «non + infinitivo» | A (homógrafo de D3) |
| ERR_PREP_PENSARE | A2 | Régimen | «pensar a» frente a «pensare di» | A |
| ERR_COLLOCATION_CALQUE | A2 | Léxico | colocación calcada | A |
| ERR_MANCARE | A2 | Léxico | «mancare» frente a «mancare di» | A |
| ERR_HETEROTONIC | A2 | Fonética | acento tónico | A |
| ERR_GEMINATE_NASAL_CONFUSION | A2 | Fonética | «n» frente a «nn» | D |
| ERR_CLITIC_DOUBLING | A2 | Calco sintáctico | clítico duplicado | A |
| ERR_INDIRECT_PRONOUN_GENDER | A2 | Calco sintáctico | «gli» frente a «le» | D con filtro (Lei) |
| ERR_AUX_OVERGENERALIZATION | A2 | Calco sintáctico | auxiliar generalizado | D (lista de verbos de movimiento) |
| ERR_CONGIUNTIVO_OVERUSE_FORSE | A2 | Calco sintáctico | subjuntivo tras «forse» | A |

Los 9 códigos de B1 y B2 sin generador quedan fuera de A1 y A2 y no se tocan ahora.

### 4.4 Otros generadores que no son calco
Los ítems de vocabulario (45 códigos en A1 y A2; 7.576 ítems) usan «otra palabra». Para acercarlos a un calco real, la vía determinista es el error de género (el español dice «el» y el italiano «la») y el falso amigo (33 en `lexemes.json`). Eso cubre una parte; el resto necesita revisión.

## 5. Sesión, orden, repetición y registro

**Cómo se arma la práctica** (`steps.ts:39-75`):
1. Para cada frase de `unit.parts.practica`, reúne sus ítems (elegir, hueco, orden y el de escribir la frase desde el español) y los ordena por tipo (`ORDER`, línea 43).
2. Hace tres vueltas: en cada vuelta toma `lista[(i + vuelta) mod n]`, así cada frase aporta un tipo distinto por vuelta (líneas 46-53).
3. Añade los ítems de la lectura de la unidad y los relatos con huecos (líneas 55-63).
4. Toma ítems hasta el tiempo objetivo (`TARGET_MINUTES.practica` = 10 min, `targets.ts:2`) y un máximo de 40 (`PRACTICE_MAX`).
5. **Ordena el resultado final por tipo** (línea 74): primero todas las elecciones, luego los huecos y al final el orden. Ese es el «andamiaje» de la nota previa, y es la causa de D16.

**Dónde se decide el orden y la repetición**: solo en `steps.ts`. El orden de las frases dentro de la unidad lo fija el build (D11). La repetición la decide la vuelta (paso 2) y el paso final por tipo.

**Qué se registra de cada respuesta**:
- `attempts.ts:8`: `recordAttempt(day, code, correct)` suma un primer intento por **código de error** y por día (`DayProgress.attempts`, `store.ts:5`). No se guarda el id del ítem.
- `timing.ts:46` y `ItemRunner.tsx:59`: el tiempo por **tipo** de ítem (`recordSample(kind, segundos)`).
- Resultado: no hay aciertos por ítem. Se puede saber que el alumno falla en un tema, pero no qué frase le cuesta.

**Propuesta para registrar aciertos por ítem sin romper las copias**:
- Añadir un campo opcional dentro de `DayProgress`: `itemAttempts?: Record<itemId, { ok: number; n: number }>` (en `store.ts:5`). Se llena en `ItemRunner.tsx` después de responder, con una función paralela a `recordAttempt` (`attempts.ts:8`).
- **Por qué no rompe la copia**: `exportBackup` (`backup.ts:17-19`) ya incluye `days` completo, y `parseBackup` (47-58) valida solo tarjetas y registros de repaso. Un campo nuevo opcional entra en la copia sin subir la versión (la 3). Hay que confirmar con `backup.test.ts` y con una copia real que `restoreBackup` (línea 70) copie los días tal cual.
- **Alternativa descartada**: un almacén nuevo en IndexedDB. Obliga a subir la versión de la base (`store.ts:79` solo añade lo que falta) y a cambiar la copia (versión 4). Más costo y más riesgo.
- Tamaño: unos 40 ítems por día, con 2 números cada uno: insignificante.

## 6. Tipos nuevos: qué falta y qué ya existe

| Tipo | Qué añadir al esquema (`schemas/item.schema.json`) | Pipeline | Interfaz | Datos que ya existen | Costo |
|---|---|---|---|---|---|
| Corregir el error (juzgar y corregir) | Tipo `correct_error`: `wrong`, `correct`, `error_code` | Usar el `Calque` ya generado: cada frase utilizable tiene el par correcto y el erróneo | Componente nuevo en `ui/items/`, despacho en `ItemView.tsx:11` | 4.979 pares frase-código utilizables (suma de `manifest.json`, `codes.usable`) | Medio |
| Transformar (tú→Lei, presente→passato) | Tipo `transform`: `from`, `to`, `answer` | Formas de `present.py` (6 formas por lema) y `imperativo_lei` manual | Igual que hueco | Formas de `present.py`, 1.381 ítems manuales de A2 | Medio |
| Emparejar | Tipo `match`: pares de español e italiano (o pregunta y respuesta) | Pares desde `readings.json` | Tocar o arrastrar; corrección inmediata | 150 lecturas, 1.509 frases con traducción | Medio |
| Completar un texto entero | Ya existe `cloze_text` en los relatos | `pipeline/exercises/relatos.py` (`relato_item`) | `ui/items/ClozeText.tsx` ya existe | `content/relatos/a2.json`; hueco en el texto | Bajo |
| Recuerdo oral | Tipo `recall`: `prompt_es`, `answer_it`, `audio` | Frases con audio (7.701 clips según el informe) | Usa `SpeakItem.tsx` (ya lo usa el sombreo); revelar y autoevaluar | `speaking.json`; 7.701 clips de audio (cifra del informe) | Bajo-medio |

Nota: no hay servidor, así que el reconocimiento de voz no puede juzgar la respuesta. El recuerdo oral se autoevalúa con el audio correcto a la vista. Cambiar el esquema obliga a regenerar los tipos (`web/src/generated/item.d.ts`) y los modelos Pydantic desde el esquema (regla del proyecto); las pruebas son `tests/schemas.test.mjs` y `tests/py/test_esquemas_datos.py`.

## 7. Lista final de cambios, por impacto y costo, en lotes independientes

Cada lote se puede hacer y probar por separado. «Huella» indica si hay que regenerar `test_a1_congelado.py`.

**Lote 1: bajo costo, sin tocar la huella** (corrige lo que el alumno ve hoy)
1. Pista de hueco sin la palabra respuesta (D6, exacto). `pipeline/exercises/items.py` (`build_cloze`, 105-113). Pruebas: `test_items.py`, `clozeText.test.tsx`.
2. Barajar las opciones de lectura en el build (D10a). `pipeline/exercises/readings.py` (~118). Pruebas: `test_readings.py`, `reading.test.tsx`.
3. Comparación normalizada de orden y fichas sin mayúscula ni signo (D8). `items.py` (`build_reorder`, 116-125) y `web/src/ui/items/Reorder.tsx` (39). Pruebas: `test_items.py`, `reorder.test.tsx`.
4. Aceptar traducciones alternativas revisadas en huecos (D7). `items.py` (`build_cloze`, usando `reviewed_alts`). Pruebas: `test_items.py`.

**Lote 2: bajo costo, filtros** (quita ítems malos)
5. Descartar distractores que son italiano válido (D3 y D4). `calques.py` (`_imperativo_neg` 406-415; `_imperativo`) y `vocab.py` (`find_vocab` 71-97); filtro en `items.py` (`build_choice`, 89-102). Afecta a 83 + 42 ítems. Pruebas: `test_calques.py`, `test_distractores.py`, `test_items.py`.
6. Exportar solo ítems alcanzables (D18). `pipeline/exercises/capsules.py` (`build_pack`, 117-150). Pruebas: `test_export.py`, `test_capsules.py`. No toca la huella.
7. Intercalar tipos en la sesión (D16). `web/src/state/steps.ts` (46-74). Pruebas: tests de `steps`. No toca la huella.

**Lote 3: medio costo, mejora la elección**
8. Tercera opción en calcos morfológicos y fonéticos (D1, y D20 en el hito). `items.py` (`extra_wrong_text`, 64-87) y `calques.py`. Hay 2.601 ítems alcanzables de dos opciones (1.209 en A1 y 1.392 en A2); los de calco por regla tienen dos opciones en el 100 % de los casos. Pruebas: `test_items.py`, `test_distractores.py`.
9. Decidir la traducción en elegir (D5): mostrarla después de responder. `web/src/ui/items/Choice.tsx` (29, 35). Es decisión de diseño: el dueño decide.
10. Escucha sin distractores de vocabulario (D19): pasarlos a elegir. `calques.py` (198). Pruebas: `test_calques.py`, `test_vocab_contrast.py`.

**Lote 4: medio, con decisión porque cambia A1 (huella)**
11. Filtro de presente de subjuntivo y de nivel B1+ en A1 (D12). `pipeline/audit_rules.py` (24) y `course.py` (`fit_for_level`, 44-60). Regenerar la huella con decisión explícita. Pruebas: `test_a1_congelado.py`, `test_cobertura_a1.py`, `test_course.py`.
12. Nombres Tom y Mary en A1 (D13). Filtrar o sustituir (cambia la huella, o la frase Tatoeba con atribución). Decisión del dueño.

**Lote 5: medio, medición y tipos nuevos**
13. Aciertos por ítem en `DayProgress` (sección 5). `store.ts` (5), `attempts.ts`, `ItemRunner.tsx` (tras responder). Pruebas: `attempts.test.ts`, `backup.test.ts`.
14. Tipos nuevos: corregir el error y emparejar (sección 6). `schemas/item.schema.json`, `pipeline/exercises/`, `web/src/ui/items/`. Pruebas: `tests/schemas.test.mjs`, `test_esquemas_datos.py`.

**Lote 6: costo alto, redacción asistida con revisión `llm-audit`**
15. Progresión por dificultad gramatical (D11). `pipeline/cefr.py` (`_grammar_features`, 51), `capsules.py` (34), `course.py` (85). Cambia la huella de A1 y de A2.
16. Opciones de lectura de misma longitud (D10b; 705 preguntas) y distractores de calco para los 18 códigos sin generador y para los 9 manuales (sección 4.3).
17. Traducciones con sujeto de más (D14, 91 frases) y variante regional (D15, decisión del dueño).

**Lo que más sube el aprendizaje por costo**: lotes 1 y 2. Son pocas líneas, no tocan A1 congelado y quitan ítems que enseñan a adivinar o que dan la respuesta.

## 8. Límites y lo que no comprobé

- No se ejecutaron las pruebas. Las cifras son medidas sobre el contenido exportado; la de «alcanzable» sale de `course.json` (unidades y partes).
- «Italiano válido» se midió contra el corpus (5.618 frases). Una opción que no está en el corpus no prueba que sea error, y una que sí está no prueba que sea correcta para la frase. El caso del imperativo se detectó por patrón de forma, no por análisis gramatical completo.
- No medí los distractores de presente que son válidos como otra persona (haría falta un conjugador).
- «Deducible sin oír» (escucha) se estimó con el tipo de distractor, no con un experimento.
- No leí `cefr.py` en detalle, ni `ReviewScreen.tsx`, ni el código que produce las traducciones (`es`), ni la restauración de la copia (`restoreBackup`, `backup.ts:70`). Por eso las causas de D11 y D14 y la compatibilidad de la copia en la sección 5 están marcadas para verificar.
- La cifra de «25 % de frases repetidas» viene de una simulación de la sesión: no tiene en cuenta la duración real de cada ítem (`estimateSeconds`), así que es aproximada.
- Ninguna de estas medidas viene de un alumno ni de un hablante nativo.
