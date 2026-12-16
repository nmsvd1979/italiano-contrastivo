# Diagnóstico completo de la app de italiano

Fecha del análisis: 2026-12-16. Sintetiza cinco revisiones ya hechas (alumno, profesor, generadores de ejercicios, hablar y escuchar, desarrollador), el informe previo con 21 mejoras aprobadas, y las notas de YouTube, Instagram y TikTok. No se modificó nada salvo este archivo. Las cifras del coordinador prevalecen sobre las de las notas.

---

## 1. Veredicto en una página

**Qué es hoy la app para quien quiere hablar, entender y escribir italiano.** Es una app bien hecha por fuera y honesta sobre lo que no sabe. Explica bien la forma del italiano frente al español, y el orden general del curso es razonable. Pero **no comprueba que el alumno haya aprendido**. Muchos ejercicios se aciertan por azar o copiando una pista. Hablar y escribir se autoevalúan. Escuchar son frases sueltas de 12 segundos o menos. El diseño visual no es el problema.

Causas de fondo (cada una con su cifra):

1. **Se acierta sin saber.** Elegir con 2 opciones es el 28,2 % de los ejercicios de elegir en A1 y el 73,1 % en A2. Con 2 opciones, adivinar acierta la mitad de las veces. El hito A2 aprobaría al azar cerca del 38 % de las veces (cálculo propio, ver K-2).
2. **Las opciones falsas enseñan vocabulario, no el error del español.** «Otra palabra» es el 76 % de las opciones falsas en A1 y el 46 % en A2. El calco real del español (el error que comete un hispanohablante) es el 6 % en A1 y el 26 % en A2.
3. **Se rechazan respuestas válidas y se dan por correctas frases falsas.** El 99,1 % de los huecos acepta una sola respuesta. Hay 83 ítems de imperativo de A1 con una opción que también es italiano válido.
4. **Las pistas y las lecturas dan la respuesta.** En el 7,5 % de los huecos la pista contiene la palabra que hay que escribir. En las lecturas, la opción más larga es la correcta en el 46 % (A1) y el 43 % (A2), frente al 33 % del azar.
5. **No se produce italiano de verdad.** En las cápsulas no hay ninguna frase libre escrita. Hablar y escribir se autoevalúan: la app no oye ni corrige. La conversación es un monólogo con guion. El audio de comprensión más largo de la app dura 70 segundos; el de CILS A1 dura 18,4 minutos.
6. **El orden no sigue la gramática.** La dificultad sube con la longitud de la frase (correlación 0,72 en A1 y 0,76 en A2). El imperfecto, el presente de «stare» y el imperativo de «Lei» se usan antes de enseñarse. El partitivo (del, della, dei) no aparece en A1 ni en A2.
7. **No se mide lo que se aprende.** No hay registro de aciertos por ítem: solo se guarda el primer intento por código de error y por día. El progreso «0 de 89» es autoevaluado. No hay datos de alumnos ni revisión nativa (decisión D3). La prueba automática no bloquea la publicación.

---

## 2. Cómo leer este documento

**Marcas de certeza** (última columna de cada tabla):
- **Comprobado**: medido en el contenido exportado, o visto en pantalla, o leído en el código (con archivo y línea cuando se conoce).
- **Opinión IA**: juicio de un revisor de IA, sin medir. Las correcciones de italiano propuestas por el profesor llevan su nivel: *seguro*, *probable* o *duda*. Ninguna es un hecho sin revisión de un nativo.
- **Sin comprobar**: afirmado en una nota sin evidencia suficiente, o no verificado en esta síntesis.

**Abreviaturas de las fuentes:**
- R1 = alumno (`research_notes/Analisis app completa/1_alumno.md`)
- R2 = profesor (`2_profesor.md`)
- R3 = generadores de ejercicios (`3_generadores.md`)
- R4 = hablar y escuchar (`4_hablar_escuchar.md`)
- R5 = desarrollador (`5_desarrollador.md`)
- RI = informe previo con 21 mejoras (`reports/Mejoras app italiano contrastivo.md`)
- RV = videos de YouTube (`videos_cortos_vistos.md`)
- RIG = Instagram y TikTok (`instagram_tiktok_chrome.md`)
- CO = cifras comprobadas por el coordinador

**Glosario mínimo:**
- **Calco**: error que sale de trasladar al italiano la estructura del español («Io tengo fame» en vez de «Io ho fame»).
- **Distractor**: opción incorrecta de un ejercicio de elegir.
- **Hueco (cloze)**: frase con una palabra que falta, que el alumno escribe.
- **FSRS**: algoritmo de repaso espaciado que decide cuándo toca repasar cada tarjeta.
- **Worker**: pequeño programa en la nube de Cloudflare que la app usa para la corrección con IA.
- **Huella**: suma de control. Si cambia, algo de la ruta de A1 cambió.
- **CI**: prueba automática que corre en GitHub al subir cambios.
- **Whisper**: modelo de reconocimiento de voz que convierte audio en texto.
- **Precache**: archivos que la app guarda para funcionar sin conexión.

**Qué no se pudo revisar en ninguna nota** (no hay evidencia de estos puntos):
- El repaso con tarjetas vencidas (no se sembraron tarjetas en la prueba).
- El audio: el navegador de prueba no reproduce sonido, así que dictados, «Escucha y escribe», preguntas por voz y «Siguiente pasada» no se probaron.
- La corrección con IA: no estaba configurada en el perfil de prueba.
- El iPhone: ninguna función nueva se probó allí.
- La revisión por un nativo: no existe.
- Los datos de uso reales: no hay alumnos.

---

## 3. Lo que está bien y no se toca

| Qué | Evidencia | Por qué se mantiene |
|---|---|---|
| Explicación contrastiva con el español («El español dice…», «Error típico») | R2 §2.1: mayoritariamente correcta y en buen castellano; «no *sono mangiando» (u72), «no *lo che» (u91) | Es el punto más fuerte del curso. Comprobado |
| Feedback de error con la diferencia marcada («Dijiste» / «Se dice») | R1 §3 | Muestra la forma correcta en el momento del error. Comprobado (visto) |
| Honestidad sobre lo que no se sabe («Escrito por la IA, sin revisión de un nativo»; «no quiere decir que el texto esté bien») | R1 §3; R2 §5 | Evita que el alumno crea que hay una garantía que no existe. Comprobado (visto) |
| Cierre y hito con frases no practicadas | R3 §2 y CO: `reserveParts` quita esas frases de la práctica (`web/src/content/load.ts:145-160`) | Mide algo nuevo, no la memoria de la práctica. Comprobado (código) |
| Repaso con FSRS: la biblioteca ts-fsrs funciona y sin vulnerabilidades | R5 §1 y §7: ejecutó `srs.test.ts` y `session.test.ts` (33 pruebas); `npm audit --omit=dev` sin vulnerabilidades | Base técnica sólida para el repaso. Comprobado |
| Copia de seguridad que restaura en una sola transacción | R5 §2: `store.ts:145-169` (`replaceAll`) | Evita copias a medias. Comprobado (leído) |
| Worker con clave, origen restringido y límites de entrada | R5 §6: `index.js:106`, `:44-48`, `:17`, `:65-69` | Uso personal seguro para lo que hace hoy. Comprobado (leído) |
| Diseño visual claro a 375 px | R1 §3; CO | El usuario lo da por bueno. Comprobado (visto) |
| Lecturas con audio, diálogos con voz y traducción oculta hasta tocar | R1 §3 | Obliga a intentar antes de leer. Comprobado (visto) |
| Prueba de congelado de A1 (`test_a1_congelado.py`) | R5 §5 | Avisa si se mueve una frase de A1 de sitio. Comprobado (leído) |

---

## 4. Problemas por área

Las tablas usan estas columnas: **ID** (para citarlo en el mapa de arreglos) · **Problema** (entre paréntesis, las revisiones que lo vieron) · **Evidencia** · **Por qué perjudica** · **Gravedad** (crítica = enseña algo falso o impide medir; alta = quita aprendizaje claro; media = molesta o enseña a medias; baja = higiene o detalle) · **Arreglo** (mejora nº del informe previo, o NUEVO, y fase) · **Costo** · **Certeza**.

### (a) Ejercicios que se aciertan sin saber

| ID | Problema (revisiones) | Evidencia | Por qué perjudica | Gravedad | Arreglo | Costo | Certeza |
|---|---|---|---|---|---|---|---|
| A-1 | Elegir con 2 opciones (R3, R1, RI, CO) | A1: 1.341 de 4.763 (28,2 %). A2: 1.532 de 2.095 (73,1 %). En todos los calcos por regla, el 100 % tiene 2 opciones. `items.py:94`, `:96-97` | Con 2 opciones se acierta el 50 % por azar. La mitad de los ejercicios de A2 se puede adivinar | crítica | Tercera opción por regla (mej. 8 y 14; Fase 2) | medio-alto | Comprobado |
| A-2 | Opciones falsas «otra palabra» (R3, R1, RI) | A1: 76 % «otra palabra», 18 % forma, 6 % calco. A2: 46 %, 20 %, 26 % (CO). 3.562 «otra palabra» están en escucha y 3.798 en «¿qué significa?»; solo 66 en elegir frase (R3 D2) | Se elige la palabra del tema, no el error que comete el hispanohablante. Enseña léxico, no el punto de la unidad | alta | Distractores de calco: falsos amigos (33 en `lexemes.json`) y error de género (mej. 14; Fase 2) | alto | Comprobado |
| A-3 | Lectura: la opción más larga es la correcta, y está en primera posición (R1, R2, R3, RI) | Sin empate: correcta más larga 46 % (A1, 325 preguntas), 43 % (A2, 380), azar 33 %. Posición: 46/42/11 % (A1), 46/40/15 % (A2) (CO). `readings.py:118` copia sin barajar; `ReadingStep.tsx:128`, `:136` | El alumno aprende a elegir la opción larga, no a entender el texto | alta | Barajar en el build con semilla y recalcular el índice (mej. 3; Fase 1). Reescribir opciones de igual longitud (mej. 3; Fase 2) | bajo (barajar); medio (reescribir 705 preguntas) | Comprobado |
| A-4 | Pista del hueco que contiene la respuesta (R3 D6, R1 P1, RI) | 359 de 4.783 huecos (7,5 %); A1 238 de 2.873 (8,3 %); A2 85 de 1.555 (5,5 %). Peor código: `ERR_VOC_BAR` 33 de 49. Ej.: `it_cloze_s_5230097_ERR_ARTICLE_ALLOMORPH`, frase «È ___ stesso.», pista «Es lo mismo» (contiene «lo»). `items.py:113` usa `hint_es` completa | Se copia la pista en vez de pensar la palabra | alta | Ocultar la palabra en la pista con «___» (mej. 2; Fase 1). Lista de cognados para los casos que no se resuelven así (Fase 2) | bajo | Comprobado |
| A-5 | Ordenar: la mayúscula y el punto dan la respuesta (NUEVO, R3 D8, CO) | 89 % de los ejercicios tienen una sola ficha con mayúscula (la primera) y una sola con punto final. 22 % tienen 3 fichas o menos. En A1 alcanzable: 91,7 %. `items.py:117`; `Reorder.tsx:39` compara exacto | Se resuelve por forma y no por sintaxis. En frases de 3 palabras se resuelve casi siempre | alta | Fichas en minúscula sin signo final; comparación normalizada (NUEVO; Fase 1) | bajo | Comprobado |
| A-6 | La traducción delata la respuesta en elegir (NUEVO, R3 D5) | 132 de 2.834 distractores (4,7 %) tienen en la traducción mostrada la palabra que los distingue. Ej.: `it_choice_s_3336672_ERR_PREP_PLACE` («Vado a Londra.» frente a «Vado in Londra.») con traducción visible. `Choice.tsx:29`, `:35` | La traducción decide antes de pensar | media | Mostrar la traducción solo después de responder (NUEVO; Fase 2). Decisión de diseño del dueño | bajo | Comprobado |
| A-7 | «¿Qué significa?» y «Fíjate»: las 3 opciones son las frases de la ficha recién leída (R1 P4) | Visto en pantalla | Se acierta por eliminación sin reconocer nada nuevo | alta | Distractores de otras fichas y repaso diferido (NUEVO; Fase 2) | medio | Comprobado |
| A-8 | Entrada: 5 preguntas de elegir seguidas, sin escribir ni hablar (R1 P24) | Visto en pantalla | No se practica la producción en el primer paso del módulo | media | Cambiar 2 preguntas por una de escribir la respuesta en italiano simple (NUEVO; Fase 2) | bajo | Comprobado (visto) |
| A-9 | Acento: dos opciones con el mismo texto; solo cambia el subrayado (R1 P10) | Visto en pantalla. Que el subrayado sea poco visible: sin comprobar | El alumno no sabe qué sílaba se mira hasta que falla | media | Marcar la sílaba en mayúscula o con acento en la misma palabra, y decir antes qué se mide (Fase 3) | bajo | Comprobado (visto); visibilidad sin comprobar |

### (b) Ejercicios que rechazan respuestas válidas o enseñan algo falso

| ID | Problema (revisiones) | Evidencia | Por qué perjudica | Gravedad | Arreglo | Costo | Certeza |
|---|---|---|---|---|---|---|---|
| B-1 | Huecos con una sola respuesta aceptada (R3 D7, R1 P1, CO) | 4.740 de 4.783 (99,1 %). Par confirmado: `it_cloze_s_4387186_ERR_VOC_SALUTI` (solo «Ciao») y `it_cloze_s_4387187_ERR_VOC_SALUTI` (solo «Salve»), misma frase y misma pista. En el Cierre, «Ciao, John! Come va?» fue rechazada (R1). `Cloze.tsx:27`; `items.py:113` | Se castiga un sinónimo correcto. El alumno cree que solo hay una forma | alta | Usar `reviewed_alts()` (`items.py:23-30`) en `build_cloze` (mej. 2; Fase 1) | bajo | Comprobado |
| B-2 | Imperativo: un distractor que es italiano válido (R3 D3, CO) | 83 ítems de A1 (49 `ERR_IMPERATIVO_NEG`, 34 `ERR_IMPERATIVO_FORMA`). Ej.: `it_choice_s_1281042_ERR_IMPERATIVO_NEG`: «Non guardi la TV.» figura como incorrecta y es válida. Origen: `calques.py:406-415`, `_tu_forms` en `:401-403` | El alumno recibe como error una frase correcta | crítica | Descartar el distractor si la forma existe en el corpus o es forma válida de otro modo (NUEVO; Fase 1) | bajo | Comprobado |
| B-3 | Distractor de vocabulario que es otra frase real del corpus (R3 D4, NUEVO) | 42 ítems. Ej.: `it_choice_s_1061083_ERR_VOC_ANIMALI` («Questo è un gatto.» frente a «Questo è un cane.»). Origen: `vocab.py:71-97` | Son dos frases correctas; la pregunta no tiene una sola respuesta | media | Descartar el par si la frase errónea está en el corpus (NUEVO; Fase 1) | bajo | Comprobado |
| B-4 | Ordenar con más de un orden válido (R3 D9, NUEVO) | Al menos 59 ítems (cota inferior, solo frases de hasta 6 palabras). Ej.: `it_reorder_s_1086143_ERR_CE_AGREEMENT` | Una respuesta correcta se marca mal | media | Guardar las variantes aceptadas o descartar el ítem (NUEVO; Fase 1) | bajo-medio | Comprobado |
| B-5 | Lecturas: preguntas sobre personas que no aparecen en el texto (R2 §7.2, R1 P26) | 67 de 705 preguntas (9,5 %) en 39 textos. Ej.: `rd_stasera` «¿Qué hace Sara los jueves?» (no hay ninguna Sara en el texto); `ls_m03`, `ls_m04`. Además, 120 preguntas sin campo `evidence` (R2) | Enseña a leer mal: la respuesta no está en el texto | alta | Control automático: cada nombre de la pregunta debe estar en el texto; reescribir las 67 y completar las 120 (NUEVO; Fase 1) | medio | Comprobado (script del profesor) |
| B-6 | Traducciones de A2 hechas por IA (R2 §8.20) | 2.968 de 5.542 ítems A2 (`translation_kind = llm`). Ej.: «Amo il suo profumo!» → «¡Amo su perfume!» (debería ser «¡Me encanta su perfume!») | Una traducción torpe enseña un uso falso | media | Revisar las traducciones de A2 con auditor IA y muestra (NUEVO; Fase 4) | medio | Comprobado (conteo); calidad: Opinión IA |
| B-7 | Traducciones con pronombre sujeto de más (R3 D14) | 91 frases alcanzables de 4.558. Ej.: `s_1002526` («Ha paura di suo nonno.» → «Él tiene miedo de su abuelo.») | El alumno aprende a poner «Él» donde el italiano no lo pone | baja | Regla de revisión y revisión manual de 91 frases (NUEVO; Fase 4) | bajo | Comprobado |
| B-8 | Variante regional fija: «ustedes» (R3 D15) | «ustedes» en 125 traducciones; «vosotros» en 0 | Decisión de criterio, no un error | baja | Decidir la variante (decisión del dueño; Fase 4) | bajo | Comprobado |
| B-9 | Ítems poco naturales (R2 §2.2 #17, #18) | «Prendi il tuo tempo» (lo habitual: «Prenditi il tuo tempo»); «Io ne ho visti tantissimi di concerti» (sobra «di») | Modelo de frase que el alumno copia | media | Cambiar los ítems (Fase 2) | bajo | Opinión IA (probable) |

### (c) Ejercicios que no practican lo que enseñan

| ID | Problema (revisiones) | Evidencia | Por qué perjudica | Gravedad | Arreglo | Costo | Certeza |
|---|---|---|---|---|---|---|---|
| C-1 | Alineación entre la ficha y los ítems (R2 §3, NUEVO) | En la muestra (2 ítems por código), 11 de 107 unidades no practican lo que enseña la ficha, y 20 solo en parte. No: u18, u19, u20, u63 (sonidos; reordenar no prueba el sonido), u34 («barca» no está en la unidad), u23 (frase sin sentido), u57, u33, u29, u97 | Se estudia una regla y se practica otra | alta | Regla automática: la forma objetivo aparece en la frase correcta y no en las incorrectas; retirar o reescribir (NUEVO; Fase 2) | medio | Comprobado en muestra (no el 100 %) |
| C-2 | «Quieres decir» en cápsulas: repetición y bloqueo (R1 P5, P6, P7, P8) | 26 ejercicios sobre 15 frases; 11 repeticiones en menos de 15 minutos; respuesta de una palabra; al fallar, el campo se bloquea («volverá al final»); la barra pasa de «1 / 15» a «26 / 26»; el resumen dice «4 de 15» con 26 mostrados | Memoria inmediata, sin reintento en el momento del error | alta | Reintento inmediato con la forma correcta; contar ejercicios únicos; espaciar la frase en repasos siguientes (mej. 9 en parte; Fase 1 y Fase 5) | medio | Comprobado (visto) |
| C-3 | Ítem marcado «solo reconocer» que produce otra forma (R2 §3.2) | u97 (futuro, meta «solo reconocer») tiene una reordenación de condicional sin marcar: `dovresti smettere` | El alumno cree que no tiene que producir ese tiempo y lo produce sin aviso | media | Quitar el ítem o marcar el tiempo (Fase 2) | bajo | Comprobado |
| C-4 | Ítems de cápsula con datos de otra unidad (R2 §3.1) | u34: «barca» no está en la unidad. Vocabulario de la unidad que no figura en su ficha | Se evalúa algo que no se enseñó | media | Mismo arreglo que C-1 (Fase 2) | bajo | Comprobado |

### (d) Nivel, orden del curso y progresión

| ID | Problema (revisiones) | Evidencia | Por qué perjudica | Gravedad | Arreglo | Costo | Certeza |
|---|---|---|---|---|---|---|---|
| D-1 | La dificultad sube con la longitud de la frase (R3 D11, RI, R2) | Correlación posición-longitud 0,72 (A1) y 0,76 (A2). `capsules.py:34` ordena por longitud; `course.py:85` la conserva | Lo fácil no es lo que tiene menos gramática | alta | Ordenar por rasgo gramatical con `cefr.py:51` (mej. 15; Fase 2). **Reabre A1** (cambia la huella) | alto | Comprobado (correlación). Efecto en alumnos: sin comprobar |
| D-2 | Prerrequisitos fuera de orden (R2 §1.2, NUEVO) | `stare` + gerundio se enseña en u72 (m05) y el presente de `stare` en u16 (m06). El imperfecto se usa en u76 (a2m01) y se enseña en u79 (a2m02). El imperativo de «Lei» se usa en u57 (m07) y u29 (m10), y se enseña en u101 (a2m08) | El alumno usa formas que todavía no le enseñaron | alta | Mover la enseñanza antes o quitar esas formas de las unidades (Fase 2). **Reabre A1** (u57, u29, u72) | bajo-medio | Comprobado (texto de las fichas) |
| D-3 | El pasado llega tarde (R2 §1.1, R1) | `passato prossimo` en u58 y u08, en m11 (penúltima de 12). El sílabo CILS A1 pide «contar algo que hiciste» (f13, marcado «covered» sin unidad) | Un alumno no puede decir «he comido» hasta el final de A1 | media | Versión mínima `ho + participio` en m06 o m07 (NUEVO; Fase 2). **Reabre A1** | medio | Opinión IA |
| D-4 | Espiral insuficiente (R2 §1.4, NUEVO) | Piacere, ser/estar, stare + gerundio, a personal, género y plural, y sonidos se ven una vez; en A2, ser/estar solo aparece en frases de ítems | Lo que se ve una vez se olvida | media | Ítems de repaso en los módulos siguientes (NUEVO; Fase 2) | medio | Comprobado (conteo). Efecto: sin comprobar |
| D-5 | Textos de nivel cruzado (R2 §1.2, R1 P16) | A1 usa textos de A2 (u08, u44, u42, u29). A2 abre con textos de A1 (a2m04, a2m05). En «Leer más» aparecen A2 como A1 (`Il giorno dell'esame`) | El alumno no sabe el nivel real del texto | baja | Filtrar por nivel real y decir el nivel de cada texto (Fase 1 y Fase 4) | bajo | Comprobado |
| D-6 | El nivel por frase está mal estimado (RI, R3 D11) | 12 % de las frases de práctica A1 aparecen como A2 y 22 % de las A2 como A1. La estimación es por longitud | Cola de frases fuera de nivel | media | Etiquetar el nivel con criterio gramatical (mej. 15; Fase 2) | alto | Comprobado (informe, medido en el export) |
| D-7 | Estructuras de nivel B1 en A1 (R3 D12) | Congiuntivo 47 ítems (17 frases), futuro 21 (4 frases), passato remoto 3, condicional 228 ítems (58 frases; «vorrei» puede ser correcto). 76 ítems alcanzables. `audit_rules.py:24`, `course.py:44-60` | Se enseña lo que el sílabo A1 no pide | media | Añadir el presente de subjuntivo a la regla y filtrar B1 en la rama A1 (Fase 2). **Reabre A1**; cambia la huella | bajo | Comprobado |
| D-8 | Nombres Tom y Mary en A1 (R3 D13, RI) | 514 ítems de A1 alcanzables (148 huecos). El filtro de nombres solo existe en A2 (`course.py:_without_repeated_names`). En A2 solo 7 ítems alcanzables, aunque el export tiene 431 | Parece que todo gira en torno a dos personas | media | Filtrar nombres en A1 (cambia la huella) o sustituirlos en Tatoeba manteniendo la atribución (Fase 2). Decisión del dueño | medio | Comprobado |
| D-9 | El sílabo declara «covered» sin unidad (R2 §5.3) | A1: 18 de 63 requisitos «covered» tienen `units: []` (f01, f02, f03, f05, f09, f10, f11, f12, f13 y t01–t09). A2: f21 (contestador) marcado `gap`; f13 (reservar, pedir), f23 (trámite), f04, g39 (discurso directo), g29, g25, g31 marcados `partial` | El curso dice que cubre algo que no practica | alta | Asignar unidad y ejercicio a cada requisito, o rebajar su estado (NUEVO; Fase 2) | medio | Comprobado (JSON de sílabo) |
| D-10 | Cierre con pocas frases (R1 P3, R2 §8.14) | Cierre de m01 medido: 8 frases; máximo teórico 12 (3 por unidad, 4 unidades). Pasa con 7 de 8 (87,5 %) | Con 80 % de aciertos se aprueba casi con cualquier error | media | Subir a 20 frases y mezclar módulos anteriores (mej. 14 de la lista de R2; Fase 2) | medio | Comprobado (visto); la regla de 3 por unidad: comprobado en código |
| D-11 | Vocabulario en series cerradas y temas repetidos (R2 §6.1–6.2) | u25 (días, meses y estaciones), u26 (números 0–16 y decenas), u28 (18 animales), u21 (14 familia), u29, u50. Temas repetidos: u24/u51 (naturaleza), u29/u53 (escuela), u46/u52 (comida) | Las series se olvidan si se presentan de golpe | baja | Dividir en 2–3 sesiones con uso en frase; reagrupar (Fase 4) | bajo-medio | Comprobado |
| D-12 | Vocabulario frecuente que no se enseña (R2 §6.3, RI) | RI: 16 de las 300 más frecuentes y 58 de las 500 no se enseñan. R2: 102 de las 400 (lista de subtítulos, sesgada, con insultos). **Las cifras no coinciden**: distinta lista y distinta base | Faltan palabras de uso diario (`tutti`, `volta`, `modo`, `posto`, `caso`, `tipo`, `trovare`, `comunque`, `davvero`) | media | Validar con la lista KELLY de `biblioteca/05/frecuencia/` (mej. 21; Fase 4) | bajo | Sin comprobar (cifras no reproducidas) |

### (e) Explicaciones y fichas

La mayoría de las fichas es correcta. Las correcciones de italiano que hizo el profesor son **opinión de un revisor de IA**, con el nivel de seguridad que él indica. No deben tomarse como hecho sin un nativo. La lista de la tabla E-2 es el trabajo de revisión que sí se puede hacer ya.

| ID | Problema (revisiones) | Evidencia | Por qué perjudica | Gravedad | Arreglo | Costo | Certeza |
|---|---|---|---|---|---|---|---|
| E-1 | Lenguaje interno que ve el alumno (R2 §2.1 y §2.3) | «Qué practicas aquí» (33 fichas), «Situación del módulo» (33), «Válido y no es error» (23), «cierra g13 de A1» (u100), «cierra g16 de A1» (u107), «Medimos la voz sintética Serena…» (u64), «(sin repetir u73)» (u99) | Es texto de auditoría, no de aprendizaje | alta | Reescribir cada ficha como «Di: … / No digas: …» con una línea de contraste (NUEVO; Fase 1). Quitar lo interno | bajo | Comprobado |
| E-2 | Fichas densas y cápsulas de vocabulario como lista (R2 §2.1) | Mediana de 76 palabras por ficha (8.919 en total). 45 de 104 cápsulas son listas de vocabulario; 12 no tienen marca de contraste con el español | Mucha carga y poco contraste | media | Reescribir las cápsulas de vocabulario como contraste (mej. de R2 #21; Fase 4) | medio | Comprobado (conteo); Opinión IA sobre el valor |
| E-3 | Lista de errores con una forma correcta (R2 §2.2 #2 y #3) | u98 da como error «*trattare di», y «trattare di» es correcto («Il libro tratta di storia») | Enseña un error falso | alta | Quitar «*trattare di» de la lista (Fase 2) | bajo | Opinión IA (probable) |
| E-4 | Contradicción entre niveles (R2 §2.2 #1) | u12 (B1): «credo che è» es error. u106 (A2): «penso che è» es «coloquial: evitar en formal», no error | El mismo fallo es error en un nivel y válido en otro | media | Unificar la regla entre niveles (Fase 2) | bajo | Opinión IA (seguro, por contradicción textual) |
| E-5 | Ne partitivo sobreafirmado (R2 #2) | u88: «obliga a repetir la cantidad» y «el participio concuerda»; el texto dice que la concordancia es opcional | Regla más fuerte de lo que es | media | Corregir la ficha (Fase 2) | bajo | Opinión IA (seguro para la cantidad; probable para la concordancia) |
| E-6 | Ficha contradictoria (R2 #4) | u98: «penso a questo» es «válido» y a la vez «el error real es no usar ci» | El alumno no sabe qué es error | media | Decidir: «penso a questo» es correcto; con pronombre, «ci penso» (Fase 2) | bajo | Opinión IA (probable) |
| E-7 | Regla de «nessuno» incompleta (R2 #5) | u90: «nessun» ante consonante no impura, z, gn, ps y vocal | Regla que falla en casos comunes | media | Completar la regla (Fase 2) | bajo | Opinión IA (probable) |
| E-8 | Analogía falsa (R2 #14) | u97: «voy a llover» → «*va a piovere»; «sto per» significa «estar a punto de» | La analogía confunde | media | Dar las dos formas correctas: «pioverà» o «sta per piovere» (Fase 2) | bajo | Opinión IA (probable) |
| E-9 | Falso amigo dudoso (R2 #7) | u64: «carro» es «coche» en español; en italiano es carro de tiro | El alumno confunde palabras | media | Aclarar la ficha (Fase 2) | bajo | Opinión IA (probable) |
| E-10 | Fonética: «geminado entre vocales» (R2 #8) | cap_err_sc_palatal: falso para `pesce`, `scena` (simples); sí en `lascia` | Enseña una regla falsa del sonido | media | Corregir la ficha (Fase 2) | bajo | Opinión IA (probable) |
| E-11 | Regla de «gran» (R2 #6) | u41 omite que «grande» pierde la -e ante singular (un gran libro) | Omisión | baja | Añadir el caso (Fase 2) | bajo | Opinión IA (probable) |
| E-12 | Afirmaciones de pronunciación confusas (R2 #10, #9, #13) | u18: «gi = yi» /dʒi/ (en español «yi» suena /ʝ/, no /dʒ/); cap_err_voc_numeri «sei»; u92 «largo es ancho» (enunciado confuso) | Confunden más que enseñan | baja | Reescribir (Fase 2) | bajo | Opinión IA (probable; seguro para u92) |
| E-13 | Falso amigo dudoso (R2 #11) | u22 y cap_err_voc_cibo: «torta» como falso amigo | Depende de la variante del español | baja | Quitar o aclarar la variante (Fase 2) | bajo | Opinión IA (duda) |
| E-14 | Lista mezclada (R2 #12) | u96 mezcla palabras nuevas con falsos amigos; «firma» es correcta y aparece como error | Confunde lo nuevo con lo falso | baja | Separar en dos listas (Fase 2) | bajo | Opinión IA (probable) |
| E-15 | Afirmación regional sin verificar (R2 #15) | u108: «sto stanco» y «sto d'accordo» se oyen en el sur de Italia | Información no comprobada | baja | Quitar la región (Fase 2) | bajo | Opinión IA (duda) |
| E-16 | Pronombres mezclados (R2 #16) | u71 mezcla directos e indirectos en una sola frase; `le` con dos funciones | Confunde dos sistemas | baja | Separar (Fase 2) | bajo | Opinión IA (probable) |
| E-17 | Explicación que no traduce la palabra clave (R1 P27) | Tras «Mal», el feedback muestra «Bene grazie, e tu?» y no dice que «bene» = «bien» | El alumno no sabe qué ha fallado | media | Mostrar la palabra clave traducida y repetir la respuesta (Fase 1) | bajo | Comprobado (visto) |
| E-18 | Frase dudosa marcada como error (R1 P25) | «Buongiorno, tu sei Ana?» aparece como error en una ficha de saludos | Puede enseñar un error falso | baja | Revisar con auditor IA (Fase 2) | bajo | Sin comprobar (duda de italiano) |

### (f) Huecos de contenido contrastivo y de italiano hablado

| ID | Problema (revisiones) | Evidencia | Por qué perjudica | Gravedad | Arreglo | Costo | Certeza |
|---|---|---|---|---|---|---|---|
| F-1 | Partitivo ausente (R2 §4, NUEVO) | Solo aparece «un po' di pane» (u39). `del/della/dei` no existe en A1 ni en A2 | Es un error muy frecuente en hispanohablantes | alta | Bloque de partitivo en A1 (m06 o m09) con ítems de producción (NUEVO; Fase 2) | medio | Comprobado (ausencia). Frecuencia del error: Opinión IA |
| F-2 | `ci` y `ne` solo se reconocen (R2 §4, §8.6) | `ci` de lugar y `ci vado` no se producen. La unidad «Ci y ne» está planificada en `course.json` pero no construida | Sin producción no hay uso | alta | Al menos 10 ítems de producción para cada uno; construir la unidad (NUEVO; Fase 2) | medio | Comprobado |
| F-3 | «Neanche / nemmeno» ausente (R2 §4) | Ninguna unidad. El sílabo A2 lo marca «partial» (g45) | Falta una palabra de uso diario | media | Añadir en A2 (Fase 2) | bajo | Comprobado |
| F-4 | Combinados (`glielo`) ausentes (R2 §4) | Solo planeados en B1 | Falta un bloque de A2 | media | Añadir en A2 o B1 (Fase 2 o Fase 6) | medio | Comprobado |
| F-5 | Discurso directo e indirecto (R2 §4, §5.3) | Sílabo A2 g39 «partial»; ninguna unidad ni tarea | Falta una estructura de A2 | media | Unidad de discurso indirecto (Fase 2) | medio | Comprobado |
| F-6 | `andare a + infinitivo`, `venire a` y `a` personal (R2 §4) | `andare a` solo como uso en u86, u97, u107; `venire a` no se trabaja; `a` personal es una sola unidad (u10) | Estructuras que se usan sin explicar | baja | Explicación y repaso (Fase 2) | bajo | Comprobado |
| F-7 | Congiuntivo tras `credo/penso che` (R2 §4) | Ausente en A1–A2 (correcto según el sílabo). u12 es B1 y está huérfano | Lo que no se enseña no tiene que aparecer en A2 | baja | Mover a B1 (Fase 6) | bajo | Comprobado |
| F-8 | Género de cognados sin regla (R2 §4) | Se enseña el género irregular, pero no la regla de los cognados | Pérdida de una regla útil | media | Regla de cognados en una ficha (Fase 4) | bajo | Opinión IA |
| F-9 | Falsos amigos como lista sin uso (R2 §4; R3 §4.3) | 33 falsos amigos en `lexemes.json`. Las unidades u22, u92, u104 son listas, no explicaciones de uso | Se memoriza la lista y no el uso | media | Añadir uso contrastivo (Fase 2). Cobertura de los falsos amigos de los creadores: sin comprobar | medio | Comprobado (listas). Cobertura de RIG: sin comprobar |
| F-10 | Errores típicos de los creadores (RV §1, RIG §3) | Ejemplos (a verificar): «a tempo» → «in tempo» (RV 1.13); «Io voleva» → «Io volevo» (RV 1.13); «vado in Roma» → «vado a Roma» (RV 1.2); «a le otto» → «alle otto» (RIG 12); «ci vuole» / «ci vogliono» (RIG 16); «ma» / «però» (RIG 18); «il coperto» = cubiertos (RIG 17); «andare / venire» (RV 1.12); «qualsiasi» (RV 1.8); «Grazzie» (RV 1.4); «mi sento a disagio» (RV 1.6); «la loro macchina» (RV 1.7); «capello / cappello» (RV 1.5); «spesso / speso» (RV 1.3) | Son errores reales de hispanohablantes, pero las reglas de los vídeos son simplificaciones que sus autores no verifican | media | Usar como fuente de ejercicios de «detecta y corrige» con revisión (Fase 4). Ver cuáles ya están en la app | bajo | Sin comprobar (cobertura); a verificar (contenido) |
| F-11 | Italiano hablado y coloquial casi ausente (RV §3, RIG §5) | «Alora», «anzi», «boh / beh / bah», «che sbatti», «figurati», «ci vuole», «allora» como muletilla. Son frases de uso oral que el alumno oirá | El alumno entiende el libro y no entiende la calle | media | Una ficha de muletillas y ejercicio de elegir la muletilla según el contexto (Fase 4) | medio | Opinión IA; a verificar |

### (g) Hablar

| ID | Problema (revisiones) | Evidencia | Por qué perjudica | Gravedad | Arreglo | Costo | Certeza |
|---|---|---|---|---|---|---|---|
| G-1 | La app no oye ni corrige lo que dices (R2 §5.2, R4 §3.4, R5, R1 P12) | Hablar, escribir y la escucha con repetición terminan con «Bien / Casi / Otra vez» puesto por el alumno. La app dice «no mide tu pronunciación». Además, `ProgressScreen.tsx`: lo dicho se da por hecho al completarlo | Lo que se dice no se verifica: es la laguna central de hablar | crítica | Rúbrica de 3 criterios (sé qué decir / lo dije en italiano / me entendieron) y medidor de pausas sin transcripción (mej. 4; Fase 3). Whisper solo después de medirlo (mej. 4 y 7; Fase 3) | medio | Comprobado (código, leído) |
| G-2 | Se puede saltar hablar (R4 §3.3) | 4/3/2 se cierra con «Terminé» sin tiempo mínimo (`TalkRun.tsx:92`; `ModuleStepScreen.tsx:97-98`). Una tarea oral suma 1 minuto aunque no hables (`SpeakingScreen.tsx:190`). En los juegos de rol, «Ver cómo se dice» aparece sin grabar (`:157`) | El alumno puede completar la salida sin hablar | alta | Tiempo mínimo real y registro de la duración de la voz; quitar «Ver cómo se dice» antes de grabar (Fase 3). Decidir el mínimo con el dueño | bajo | Comprobado (leído en código; no probado en iPhone) |
| G-3 | Sin interlocutor: monólogo con guion (R2 §5.2, R4 §4) | 43 juegos de rol son guiones. CILS A1 prueba 1 es conversación cara a cara; la app solo tiene preguntas guía. PLIDA A2 parte 2 («Volete organizzare una festa… DOVETE DECIDERE INSIEME») y la información incompleta no existen | Lo que más se examina no se entrena | alta | Diálogo con respuesta variable (dos voces grabadas o simulación) y una tarea de decidir juntos (NUEVO; Fase 3). Coste alto | alto | Comprobado (texto de tareas); suficiencia: Opinión IA |
| G-4 | Hablar sin criterio (R4 §4) | CILS usa eficacia, morfosintaxis, léxico y pronunciación (1 de 6 puntos por prueba). La app usa solo la nota propia | La autoevaluación no tiene referencia | media | Rúbrica de 3 criterios sin nota automática de pronunciación (mej. 4; Fase 3) | bajo | Comprobado |
| G-5 | La grabación no se guarda y no hay línea base (R4 §3.4, R4 §7) | `recorder.ts:5` y `:22-25`: la grabación solo existe en pantalla | No se puede comparar la primera sesión con la última | media | Guardar la grabación en el dispositivo, con permiso (Fase 3) | bajo | Comprobado (leído) |
| G-6 | Preguntas por voz con el micrófono denegado (R4 §3.3) | Si el micrófono está denegado, «Ya respondí» deja seguir. El texto aparece después de responder (`InterviewRun.tsx:84`) | Se pasa sin hablar | media | Exigir una respuesta de al menos unos segundos (Fase 3) | bajo | Comprobado (leído) |
| G-7 | Whisper no existe en la app y su texto de privacidad quedará falso (R4 §5g, R5 §6) | `worker/src/index.js` solo tiene `/check`, `/correct` y `/ping`. `TalkRun.tsx:61` dice «el audio no sale de tu teléfono» | Si se activa Whisper, el texto mentiría | media | Cambiar el texto antes de activar; pedir permiso cada vez (Fase 3) | bajo | Comprobado (código) |
| G-8 | Dictado del teclado del iPhone no distingue «nono» de «nonno» (R4 §3.4) | `SpeakItem.tsx:69` lo dice la propia app | Falsa sensación de comprobación | baja | Mostrar que el dictado no sirve para esos pares (Fase 3) | bajo | Comprobado (leído) |

### (h) Escuchar

| ID | Problema (revisiones) | Evidencia | Por qué perjudica | Gravedad | Arreglo | Costo | Certeza |
|---|---|---|---|---|---|---|---|
| H-1 | Audio de frase suelta; nada de comprensión larga (R4 §2.3, §4) | Ningún audio supera 12 s. Las 29 lecturas solo de escucha suman 13,6 min en total. CILS A1 comprensión oral: 18,4 min, 200–400 palabras, se oye dos veces. CILS A2: 20,3 min | La comprensión de un examen no se entrena | alta | Textos de 2–4 minutos con dos voces y 6–10 preguntas (mej. 17; Fase 3 para el audio y Fase 4 para los textos). Cada texto unos 0,7 MB por 2 minutos | medio-alto | Comprobado |
| H-2 | Escucha escasa en A2 y casi toda de «escucha y elige cómo se escribe» (R2 §5.1, R4 §2.2) | A1: 1.909 ítems con audio (17 %). A2: 298 (5 %). Casi todos son «escucha la frase y elige cómo se escribe» | Escuchar es poco en A2, y lo que hay mide la ortografía | alta | Más ítems de escucha en A2 y pruebas tipo CILS (anuncio + 3 opciones) (Fase 3) | medio | Comprobado |
| H-3 | Escucha que se resuelve por vocabulario, y pares mínimos con 2 opciones (R3 D19, R1 P9, R4 §2.2) | 2.207 ítems de escucha (A1 1.909; A2 298), con 3.562 distractores «otra palabra» y 350 de sonido. El botón de la pregunta reproduce la respuesta correcta (`Choice.tsx`). Pares mínimos: 26 pares, elegir A o B (`OidoScreen.tsx:49-55`). En los 5 ítems de oído vistos hay 2 opciones | El alumno empareja palabra y texto sin oír la diferencia | alta | En escucha, distractores de sonido (geminada, palatal) y 3 opciones en los pares mínimos; lo de vocabulario pasa a elegir (NUEVO; Fase 3) | medio | Comprobado (código y muestra). Efecto: sin comprobar |
| H-4 | Fluidez sin comprensión y «Siguiente pasada» con audio (R4 §5d, R1 P13) | Tres pasadas (0,8×, 1×, 1,15×) sin pregunta de comprensión (`fluency.ts:5-9`). «Siguiente pasada» no se activó en 25 s sin audio | Se puede escuchar sin entender. Si el audio falla, se bloquea | media | Pregunta de comprensión al final de cada pasada (las preguntas ya existen); permitir avanzar con el botón y registrar el tiempo (mej. 16; Fase 3) | bajo | Comprobado (sin pregunta); bloqueo con audio: sin comprobar |
| H-5 | Voz sintética sin revisión de nativo (R4 §2.1, R2) | Piper: 7.701 clips (7.186 con `serena`, 515 con `paola`), 204 min (3,4 h). Ningún nativo la verificó | La voz puede enseñar una pronunciación poco natural | media | Revisar muestra de clips; decidir voces (Fase 3). La muestra la escucha el dueño | bajo | Comprobado (catálogo); calidad: sin comprobar |
| H-6 | «Voz humana» y «hablantes nativos» (R1 P20, R4 §5g, RIG) | La app dice «voz humana» y R4 escribe «hablantes nativos de Tatoeba». El commit 113d143 y CONTINUIDAD (64) dicen que son voluntarios sin verificar como nativos | Mensaje falso de nativo | media | Cambiar el texto en la app y en las notas (Fase 1) | bajo | Comprobado (texto); nativo: sin comprobar |
| H-7 | Audio sin conexión solo para lo ya oído (R4 §6.2, R5 §6) | El precache no incluye mp3 (`vite.config.ts:33-36`); se guardan al reproducirlos (`:37-43`) | Sin conexión, el audio no siempre suena | media | Descarga por módulo con aviso de tamaño (Fase 3) | medio | Comprobado (leído); en iPhone: sin comprobar |
| H-8 | Dictado: cualquier texto deja seguir; «casi» solo con frases de 12 o más letras (R4 §2.2) | `DictationItem.tsx:25-31` y `:29` | El alumno puede avanzar sin escribir la frase | media | Exigir una escritura mínima y juez por palabras (Fase 3) | bajo | Comprobado (leído) |

### (i) Escribir y corrección

| ID | Problema (revisiones) | Evidencia | Por qué perjudica | Gravedad | Arreglo | Costo | Certeza |
|---|---|---|---|---|---|---|---|
| I-1 | El detector de escritura no ve errores conocidos (R1 P2, R2 §5.1, RI) | En «Mi propio texto», 4 errores conocidos (`Ho uno amico`, `La latte è fredda`, `Sono molto cansato`, `Qual'è`): «No encontré ninguno de los 19 tipos de error». Cubre 18 de 107 códigos A1/A2 (R2). En su banco propio (RI): 38 de 47 con error y 0 falsos en 53 correctas | Da una falsa seguridad. La app lo dice, pero el alumno sigue sin corrección | alta | Reglas de género y ortografía (mej. 12; Fase 5). Cambiar el mensaje «no encontré» para que no parezca un «sí» (Fase 1) | medio | Comprobado (visto); cobertura comprobada |
| I-2 | Sin corrección real de la escritura en la app (R1 P2, RI #1, R5 §6) | La corrección con IA no estaba configurada en el perfil de prueba. El modelo del Worker aceptó 20 de 30 traducciones correctas y marcó 10 como error; detectó 9 de 10 errores (RI, 60 casos etiquetados por IA) | La IA es señal, no juez. Sin protocolo, corrige lo que no es error | alta | Protocolo: autocorregirse primero, luego 2–3 errores con una regla breve, y la IA dice «posible error» (mej. 1; Fase 5) | medio | Comprobado (60 casos); en la app: sin comprobar |
| I-3 | Salida de escritura: 20 palabras bastan y «Revisar» usa solo el detector (R1 P11) | `OWN_TEXT_MIN_WORDS = 20` (`web/src/ui/WriteScreen.tsx:28`). Un tema, no una frase concreta | Escribir 20 palabras sin errores detectados parece bien | alta | Pedir una frase concreta y corregir 2–3 errores con la IA o la lista (mej. 1 y 9; Fases 2 y 5) | medio | Comprobado |
| I-4 | Cápsulas: escribir solo una palabra y ninguna frase libre (RI, R1 §1) | 0 de 648 ítems de cápsula piden una frase libre (RI). En «Quieres decir», la respuesta es una palabra (R1) | No se produce una oración completa | alta | Respuesta escrita de la forma correcta y, después, una frase (mej. 9; Fase 2) | medio | Comprobado |
| I-5 | Textos de escritura: 40–60 palabras con restricciones de forma; PLIDA pide dos partes de 55–75 (R2 §5.2) | Cada módulo A2 pide un texto con «usa al menos 3 verbos con avere…». La parte 2 de PLIDA (responder a un mensaje y proponer) no existe | Mide la forma y no la comunicación | media | Tareas con mensaje que responder; cambiar las restricciones por una lista de comprobación (NUEVO; Fase 2) | medio | Comprobado (texto); efecto: Opinión IA |
| I-6 | Cierre: el comodín promete «mi versión también es correcta» y el ítem dice «Ya usaste el comodín» (R1 P3) | Visto en pantalla. El texto viene de `web/src/ui/items/Write.tsx:71` | El alumno no sabe si puede declarar una variante | media | Un solo mensaje y decir cuántos comodines quedan (Fase 1) | bajo | Comprobado (visto) |
| I-7 | `correct()` del Worker cambia solo la primera aparición de un fragmento (R5 §6) | `worker/src/index.js:95`: `acc.replace(e.fragment, e.fix)` | Si el fragmento aparece dos veces, la corrección queda a medias | media | Reemplazar todas las apariciones (Fase 5) | bajo | Comprobado (leído) |
| I-8 | Escritura A2: no se pudieron aislar ítems (R1 P22) | Los ítems cambian con el progreso | No se puede comprobar un caso concreto | baja | Fijar un ítem de prueba (Fase 0) | bajo | Sin comprobar |
| I-9 | Número de tipos de error del detector (R1 vs R2) | R1 ve «19 tipos» en la pantalla. R2 cuenta 18 códigos A1/A2 (quizá 19 con B1) | Confusión menor en la pantalla | baja | Ajustar el texto al conteo real (Fase 1) | bajo | Sin comprobar (conteo) |

### (j) Repaso y adaptación al alumno

| ID | Problema (revisiones) | Evidencia | Por qué perjudica | Gravedad | Arreglo | Costo | Certeza |
|---|---|---|---|---|---|---|---|
| J-1 | El repaso califica igual elegir que escribir (R5 §1) | Acierto = «Bien» (3), fallo = «Otra vez» (1); nunca 2 ni 4 en ejercicios (`ReviewScreen.tsx:163`). Un acierto al elegir entre 2 opciones vale lo mismo que escribir la frase | FSRS sobrestima a quien solo reconoce | alta | Calificar por tipo: elegir acertado sin segundo intento = «Bien» como máximo; escribir = «Bien» o «Fácil» (NUEVO; Fase 5) | bajo | Comprobado (código) |
| J-2 | «Lo que más te cuesta» no cambia el repaso (R5 §3) | `reviewQueue` (`session.ts:125-154`) no recibe los temas flojos. `weakSpots` (`weak.ts:8`) pide 5 intentos y solo se usa en Hoy, Práctica y Progreso | La adaptación no cierra el ciclo: falla el tema y el repaso no cambia | alta | Tanda con los 2 códigos más flojos de la semana, con ítems de producción (NUEVO; Fase 5) | medio | Comprobado (código). Que `dayplan.ts` no lo use: sin comprobar |
| J-3 | La misma frase vuelve en la misma sesión (R3 D16, R1 P5) | 25 % de las frases aparecen 2 veces en una sesión, a unos 18 ítems de distancia (simulación de R3). El orden final se ordena por tipo: primero elegir, luego huecos, luego orden (`steps.ts:74`) | Memoria inmediata, no recuerdo | alta | Intercalar tipos del mismo punto en bloques de 6–8, y no repetir una frase en menos de 8 posiciones (mej. 6, limitada a formas parecidas; Fase 1) | bajo | Comprobado (simulación; la medición con alumnos no existe) |
| J-4 | Las frases practicadas no entran al repaso espaciado (R5 §1) | Solo entran palabras (`w:`), códigos de error, falsos amigos y oraciones corregidas del alumno. Las oraciones de práctica no entran como tarjetas | Lo que se practica no vuelve con espaciado | alta | Entrar las frases con producción al repaso (NUEVO; Fase 5) | medio | Comprobado (código) |
| J-5 | Producción solo en 1 de cada 3 repasos (R5 §1) | `asProduction` convierte cada tercera repetición (`reps % 3 === 2`) en escritura (`capsuleProduction.ts:22-25`) | Pocas repeticiones de producción | media | Elegir el tipo de respuesta por tarjeta (Fase 5) | bajo | Comprobado (código) |
| J-6 | Cognados y falsos amigos en FSRS sin medir (R5 §1; CO) | Cognado: −1,5 de dificultad y ×1,8 de estabilidad solo si la primera respuesta es correcta (`srs.ts:45-50`). Falso amigo: +2,5 de dificultad y ×0,5 siempre (`srs.ts:50-51`). `calibration.json`: «hipótesis de diseño sin medir». Los cambios solo afectan a tarjetas nuevas | Los números de repaso no tienen base | media | Dejar la ventaja en 1,0 hasta medir; anotar la decisión (mej. de R5 #6; Fase 5) | bajo | Comprobado (código); efecto: sin comprobar |
| J-7 | Vencidas sin tope visible (R5 §1) | `session.ts:110` muestra el total de vencidas. Tras una pausa el número sube | Un número alto desmotiva | media | Repartir sin mostrar el total (Fase 5) | bajo | Comprobado (código); abandono: sin comprobar |
| J-8 | Repaso con tarjetas no probado (R1 P23) | Sin tarjetas vencidas aparece «No tienes repasos pendientes». No se vio qué pide ni cómo califica | No se sabe si el repaso funciona en la práctica | media | Sembrar tarjetas de prueba y recorrer el repaso (Fase 0) | bajo | Sin comprobar |
| J-9 | El mismo código de error en varias unidades (R3 D17) | 28 frases con 2 a 4 códigos; el build no deduplica | Repetición sin valor nuevo | baja | Deduplicar en la práctica o documentar (Fase 1) | bajo | Comprobado |

### (k) Medición del progreso

| ID | Problema (revisiones) | Evidencia | Por qué perjudica | Gravedad | Arreglo | Costo | Certeza |
|---|---|---|---|---|---|---|---|
| K-1 | No hay aciertos por ítem (R3 §5, R5 §2) | `attempts.ts:8` guarda primer intento por código y por día. `ItemRunner.tsx:57-60` ignora los siguientes. El tiempo se guarda por tipo (`timing.ts:46`). No se guarda qué ítem falló | Sin datos no se sabe qué arreglar primero: es la base de todo lo demás | crítica | Registro por respuesta (ítem, código, correcta, primer intento, tiempo). Dos propuestas distintas (ver sección 5) (mej. 5; Fase 0) | bajo-medio | Comprobado (código) |
| K-2 | El hito A2 aprueba adivinando (R1 P19, R3 D20, RI #8) | Con 10 preguntas de 2 opciones y umbral del 60 %, la probabilidad de aprobar al azar es 386/1.024 = 37,7 % (cálculo propio). Con 3 opciones baja a unos 7,7 % (cálculo propio). El hito usa frases reservadas (`milestone.ts:64`). La proporción de 2 opciones dentro del hito no se midió | Es la única medida de paso que el alumno ve | alta | Tercera opción y umbral por parte (mej. 8; Fase 2). Decisión del dueño: un hito más exigente | medio | Comprobado (cálculo); proporción en el hito: sin comprobar |
| K-3 | Progreso autoevaluado: «Ya sabes hacer 0 de 89» (R1 P18) | La lista es de lo que marca el alumno. No mide nada | Un número de avance que no mide nada | media | Separar «marcado por ti» de «comprobado con ejercicios» y mostrar solo el segundo como avance (NUEVO; Fase 5) | bajo | Comprobado (visto) |
| K-4 | Minutos de habla: techo, no medida; cronómetro en «0 min» (R1 §1, R4 §3.2) | El techo de habla es de 4,7 min por módulo (A1) y 7,7 min (A2) según el tiempo planeado. El cronómetro marcó «0 min» tras una cápsula. Ver la contradicción con CLAUDE.md en la sección 5 | El alumno cree que habla más de lo que habla | alta | Medir el tiempo de voz real (medidor de pausas, Fase 3) y revisar el cronómetro de cápsulas (Fase 5) | medio | Comprobado (visto y leído); cómo se mide hoy: sin comprobar |
| K-5 | Prueba diferida de 10 frases a los 14 días (RI) | Tamaño de muestra pequeño | Un resultado con 10 frases dice poco | media | 20–30 frases (mej. 5; Fase 5) | bajo | Comprobado (tamaño) |
| K-6 | Diagnóstico «Qué sabes» con 5 de 6 para «sabido» (R1 P28) | La mitad de las preguntas pide escribir; el primer ítem depende del audio | Se da por sabido con 5 aciertos, y uno puede ser de reconocimiento | media | Exigir una respuesta escrita por módulo para dar un tema por sabido (Fase 5) | bajo | Comprobado (visto) |
| K-7 | No hay datos de alumnos ni examen de muestra (RI, R4, R2) | Ningún alumno ha usado la app con esta medida. `biblioteca/prueba-de-nivel/` está preparada y sin hacer | Sin medida externa, todo lo demás es una hipótesis | alta | Hacer el examen de muestra CILS A1 (mej. 20; dueño) y registrar la nota | bajo | Comprobado (ausencia) |

### (l) Fallos de pantalla que estorban aprender

| ID | Problema (revisiones) | Evidencia | Por qué perjudica | Gravedad | Arreglo | Costo | Certeza |
|---|---|---|---|---|---|---|---|
| L-1 | Texto sin procesar en Hoy (R1 P15, CO) | `web/src/ui/TodayScreen.tsx:44`: `"…pasar de {DAILY_MIN_SECONDS / 60} min."` es una cadena normal, no una plantilla | Se ve código en la pantalla principal | media | Usar comillas invertidas y mostrar 30 min (Fase 1) | bajo | Comprobado (código) |
| L-2 | La barra de progreso retrocede en la cápsula (R1 P7) | «1 / 15» pasa a «26 / 26» | Parece que se ha perdido el avance | media | Contar ejercicios únicos; mostrar los reintentos aparte (Fase 1). Maqueta pequeña | bajo | Comprobado (visto) |
| L-3 | El resumen no cuadra (R1 P8) | «Acertaste 4 de 15» con 26 ejercicios mostrados | El alumno no sabe qué se contó | media | Criterio de conteo dicho en pantalla: «15 frases; 4 a la primera» (Fase 1). Maqueta pequeña | bajo | Comprobado (visto) |
| L-4 | Las etapas de la ruta no responden al tocarlas (R1 P14) | «Textos reales», «Salida», «Fluidez» y «Cierre» parecen botones y no responden | Confunde sobre el orden del módulo | media | Abrir la etapa si está habilitada; si no, decir qué falta (Fase 1). Maqueta pequeña | bajo | Comprobado (visto) |
| L-5 | Recursos de la Biblioteca explican en inglés o en italiano (R1 P17) | «Leggiamo: explica en inglés»; «Piacere!: explica en i[nglés]» | Barrera extra para un hispanohablante | media | Marcar el idioma de la explicación y priorizar los que explican en español (Fase 4) | bajo | Comprobado (visto) |

### (m) Técnica: pruebas, datos, publicación, peso

| ID | Problema (revisiones) | Evidencia | Por qué perjudica | Gravedad | Arreglo | Costo | Certeza |
|---|---|---|---|---|---|---|---|
| M-1 | La prueba de Python no bloquea la publicación (R5 §5) | `.github/workflows/pages.yml`, líneas 36–47: `pytest` corre en paralelo sin `needs`; se puede publicar una versión con pruebas en rojo | Se publica algo roto sin enterarse | alta | Poner `needs` para que la publicación espere a `pytest` (Fase 0) | bajo | Comprobado (leído en código) |
| M-2 | Pruebas con conteos exactos del contenido (R5 §5) | `ruta.test.ts:47` (12 módulos), `hitoA2.test.ts:18` (40), `test_cobertura_a2.py:111` (36 cápsulas), `:129` (10 módulos), `test_course.py:32` (32), `test_calque_pairs.py:17` (19) | Cada cambio de contenido rompe pruebas que no protegen nada | media | Comparar con el esquema o con `course.json`, y usar mínimos (Fase 0) | bajo | Comprobado (leído) |
| M-3 | La huella de A1 protege solo el reparto de frases (R5 §5, R3) | `test_a1_congelado.py:12`. Cambiar opciones o textos no la cambia; mover una frase entre práctica, reserva y prueba, sí | Puede reabrirse A1 sin decidirlo; y sin regenerar la huella, las pruebas fallan | media | Decidir qué se congela y cómo se regenera, en un solo comando (Fase 0) | bajo | Comprobado (leído) |
| M-4 | El contenido no se valida al abrir la app (R5 §4) | `validatePack` (`load.ts:9-18`) solo lo llaman las pruebas (`load.ts:4-8`) | Un JSON mal formado llega al alumno | media | Validar en modo desarrollo (Fase 0) | bajo-medio | Comprobado (leído) |
| M-5 | Worker sin registro de errores, sin límite por clave y clave en `localStorage` (R5 §6) | `index.js:115-118` (cualquier error devuelve 503 sin registro); `web/src/state/ai.ts:19-22` (clave en `localStorage`) | Imposible saber por qué falla; si la clave se filtra, se gasta la cuota | media | Registrar errores sin datos personales y límite por hora (Fase 5) | bajo | Comprobado (leído); uso real: sin comprobar |
| M-6 | Peso del contenido y precache (R5 §6) | ≈11 MB de JSON se descargan en cada arranque (`load.ts:186-216`). Precache: 13,37 MB con tope de 16 MB (`check-precache.mjs`) | Un teléfono antiguo puede tardar. Con más contenido, el tope se acerca | baja | Vigilar el tamaño; mover contenido raro a carga diferida (Fase 5). Medir en iPhone | medio | Comprobado (build); iPhone: sin comprobar |
| M-7 | Copias de datos y carpeta de voz dentro del proyecto (R5 §7) | 2 GB en `data/work` (6 copias de `authoring.db` de 168 MB); `common-voice-it/` de 207 MB dentro del repo pero fuera de Git | Ocupa espacio y se puede perder o subir por error | baja | Comprimir o mover fuera; dejar la última copia (Fase 0) | bajo | Comprobado (tamaños) |
| M-8 | Exportación de ítems que nunca llegan al alumno (R3 D18) | A1: 826 de 10.975 (7,5 %) no alcanzables; A2: 461 de 5.542 (8,3 %) | Peso sin uso | baja | Exportar solo los alcanzables (Fase 1) | bajo | Comprobado |
| M-9 | Token de Cloudflare que quedó en el chat (CONTINUIDAD 63–64) | El registro dice que el token apareció en el chat y hay que revocarlo. No se leyó ningún secreto para esta síntesis | Un token expuesto permite gastar la cuota o usar el Worker | alta | Revocar el token y crear uno nuevo fuera del chat (dueño) | bajo | Comprobado (registro); revocado: sin comprobar |
| M-10 | Scripts de un solo uso y código sin uso (R5 §7) | `scripts/` tiene 34 entradas; `scripts/archivo/` tiene 5. El análisis de código sin uso no es concluyente | Confusión y deuda | baja | Mover los de un solo uso a `scripts/archivo/` y usar una herramienta de análisis (Fase 0) | bajo | Comprobado (conteo); código sin uso: sin comprobar |
| M-11 | Tipos de `load.ts` escritos a mano (R5 §4) | `Unit`, `Reading`, `Speaking`, `Course`, `PackSentence`, `Manifest` (líneas 20–115) no se generan desde el esquema | Dos fuentes de verdad | baja | Generarlos desde el esquema (Fase 0) | medio | Comprobado (leído) |
| M-12 | ts-fsrs: versión 6.0.1 con FSRS-7 por defecto (R5 §1, RI) | La versión instalada (6.0.0) usa FSRS-6 y el comentario de `srs.ts:4` sigue siendo cierto. La 6.0.1 cambia la API y el modelo por defecto; no se instaló | Actualizar cambia los intervalos de todo el alumno a la vez | baja | Decidir con una prueba aparte (Fase 5) | medio | Comprobado (versión instalada); 6.0.1: Sin comprobar |

---

## 5. Contradicciones entre revisores y cómo quedaron

| Tema | Qué dice cada nota | Cómo quedó |
|---|---|---|
| Porcentaje de elegir con 2 opciones | RI: 41,5 % y 41,9 %. R3 y CO: A1 28,2 %, A2 73,1 % | Se usan las de CO. El 41,9 % de RI es el combinado de A1 y A2: (1.341 + 1.532) / (4.763 + 2.095) = 41,9 %. El 41,5 % no se reproduce |
| Lectura: opción más larga | RI: 61 % (A1) y 60 % (A2). R3: 60,6 %. R2: 53 %. CO: 46 % (A1) y 43 % (A2) sin empate | Se usan las de CO. Las de 60–61 % cuentan los empates como acierto. La de 53 % usa otra base. Todas dicen lo mismo: la opción más larga gana mucho más de lo que el azar daría |
| Posición de la respuesta correcta | R1 y R2: 46 %, 41 %, 13 % (sobre 705). CO: por nivel, 46/42/11 (A1) y 46/40/15 (A2) | Se usan las de CO por nivel. Coinciden en que el índice 0 gana |
| Detector de escritura | R1: 0 de 4 errores conocidos. RI: 38 de 47 con error y 0 falsos en 53 | No se contradicen: el banco de RI está hecho a medida del detector; las 4 frases de R1 son reales y no estaban en el banco. El detector no generaliza |
| Escritura en cápsulas | RI: 0 de 648 ítems piden escribir libre. R1: «Quieres decir» pide escribir una palabra | Las dos son ciertas: hay escritura de una palabra (R1) y ninguna frase libre (RI). Se trata en I-4 |
| Autocorrección | RI: «resuelto» (hay segundo intento en `Write.tsx:49`). R1 P6: en cápsulas el campo se bloquea sin segundo intento | Dos pantallas distintas. Escritura libre sí tiene segundo intento; cápsulas no (C-2) |
| Frases del Cierre | R1: 8 frases (m01 medido). R2: «unas 12» | Depende de las unidades. Máximo teórico 12 (3 por unidad × 4 unidades). Se usa 8 medido y 12 como máximo (D-10) |
| Frases repetidas en sesión | Nota previa: «unas 3 veces». R3: 25 % aparece 2 veces, no 3 | Se usa R3 (medición de la sesión simulada). Sin medición con alumnos |
| Hito A2, número de ítems | R1: 41 + 14 + 6 + 5 textos. Prueba `hitoA2.test.ts:18`: 40 de reconocimiento | Se cuadra: 40 de reconocimiento más 1 relato de examen = 41 (`hitoA2.test.ts:15-22`) |
| Tom y Mary | RI: aparecen en 0,3 % de las frases de práctica de A2, pero en 8,3 % de los ítems. R3: 7 ítems alcanzables en A2, 431 en el export | El 8,3 % de RI no se reproduce para nombres: 431 de 5.542 son 7,8 %. El 8,3 % es la cifra de ítems no alcanzables de R3 (D18). Se usa R3 |
| Lecturas generadas por IA | RI: 74 de 78 A2 son de IA. R2: 109 de 150 en total | Coinciden: 35 en A1 más 74 en A2 = 109 (`readings.json`, comprobado) |
| Voz sintética | RI: 3,6 h. R4: 3,4 h (204 min) | Se usa 3,4 h (medido por R4 y CO) |
| Coste de Whisper | R4: 46,63 neuronas por minuto (modelo `whisper-large-v3-turbo`), unos 214 min al día. R5: 41,14 neuronas por minuto (modelo `@cf/openai/whisper`), unos 243 min al día | Son modelos distintos y fuentes distintas. No se puede presupuestar sin consultar el precio del modelo que se use. Sin comprobar |
| Voces «humanas» | R4 llama «hablantes nativos de Tatoeba» a los 608 clips. CONTINUIDAD (64) y commit 113d143 dicen voluntarios sin verificar | Se usa la versión del registro. Ningún clip está verificado como nativo (H-6) |
| Nativo y CLAUDE.md sobre minutos | CLAUDE.md dice que la app «mide minutos reales, no estimados». R4 dice que el habla es un techo y R1 vio «0 min» tras una cápsula | No se resuelve: el tiempo de cápsulas se mide, pero el de habla no. Corregir CLAUDE.md o medir (K-4) |
| Registro de respuestas | R3 (§5): campo `itemAttempts` en `DayProgress`, sin subir la versión de copia. R5 (§2): campos en `ReviewLog` y subir la versión de copia a 4 | Se elige R5 para los datos por respuesta (permite CSV y tiempo) y subir la versión de copia a 4, con prueba de restauración de copias antiguas. R3 se queda con el conteo agregado. Decisión que confirma el dueño |
| Intercalar tipos | RI #6: solo entre formas parecidas (Brunmair 2019 advierte contra intercalar gramática). R3 D16: bloques de 6–8 de todos los tipos | Se usa RI: intercalar tipos del mismo punto gramatical. La medida de R3 sirve para la sesión, no para la gramática |
| Ruta de FSRS | R5: la versión instalada sigue con FSRS-6. RI: «confirmar que el modelo por defecto es FSRS-7» | Solo aplica al actualizar a 6.0.1. Hoy el comentario de `srs.ts:4` es cierto (M-12) |
| ts-fsrs en Node | RI: revisar si 6.0.0 corre en el Node del Mac (la 6 pide Node 24) | R5 ejecutó pruebas con la versión instalada y pasaron. La versión de Node no se verificó |
| Escritura mínima | R2 §5.2: 40–60 palabras por módulo. R1 P11: 20 palabras en la Salida | Son tareas distintas: la Salida de escritura libre pide 20 (`WriteScreen.tsx:28`); el texto de módulo pide 40–60 según R2. La cifra de 40–60 del texto de módulo no se comprobó en el código: sin comprobar |
| Conteo de códigos del detector | R1: «19 tipos». R2: 18 códigos A1/A2 | Ajustar el texto al conteo real (I-9) |
| Common Voice | RI y R4: no publicar (términos de Mozilla). CONTINUIDAD (64) y decisión del dueño: publicar | Decisión tomada por el dueño. Se mantiene, con la advertencia de la sección 8 |
| Mejora 19 (revisión nativa) | RI: recomendable. Decisión D3: no habrá nativo | Se mantiene D3. La app lo declara. La mejora 19 queda sin ejecutar (sección 8) |

---

## 6. Mapa de arreglos

Los arreglos van en fases que se construyen y prueban por separado. El orden es el pedido: primero la red de seguridad, para poder medir antes de cambiar. Cada fase depende de la anterior solo en lo que dice. «Reabre A1/A2» significa que cambia la ruta congelada (la huella) o el reparto de unidades; si solo cambia ítems, se dice «no».

### Fase 0 — Red de seguridad

| Arreglo | Qué es | Archivos principales | Reabre A1/A2 | Maqueta | Cómo se comprueba | Origen |
|---|---|---|---|---|---|---|
| 0.1 Registro de respuestas por ítem (K-1) | Cada respuesta guarda ítem, código, si fue correcta, si fue primer intento y el tiempo | `web/src/state/store.ts` (5, 66), `attempts.ts:8`, `ItemRunner.tsx:57-60`, `backup.ts` (versiones y `parseBackup` 47–66), `schemas/review-log.schema.json` | No | No | Una respuesta crea un registro; una copia vieja se restaura sin error; medición de línea base la primera semana | Mejora 5 |
| 0.2 Pruebas sin conteos (M-2) | Comparar con el esquema o con `course.json`, y usar mínimos | `ruta.test.ts:47`, `hitoA2.test.ts:18`, `tests/py/test_cobertura_a2.py`, `test_course.py`, `test_calque_pairs.py` | No | No | Las pruebas pasan con un cambio de contenido que no altera la regla | NUEVO |
| 0.3 Publicación bloqueada por pruebas (M-1) | `needs` en el trabajo de publicación | `.github/workflows/pages.yml` (36–47) | No | No | Forzar un fallo en `pytest`: la publicación no sale | NUEVO |
| 0.4 Validar el contenido en desarrollo (M-4) | Validar el paquete con el esquema al cargar en modo desarrollo | `web/src/content/load.ts` (4–18) | No | No | Un JSON mal formado falla en desarrollo | NUEVO |
| 0.5 Decidir la huella de A1 (M-3) | Documentar qué se congela y cómo se regenera con un solo comando | `tests/py/test_a1_congelado.py:12`, `scripts/` | No | No | La huella se regenera y pasa | NUEVO |
| 0.6 Tarjetas de prueba para el repaso (J-8) | Sembrar tarjetas en un perfil de prueba para recorrer el repaso | Perfil de prueba | No | No | Se ve qué pide el repaso y cómo califica | NUEVO |
| 0.7 Higiene de datos (M-7, M-10) | Comprimir o mover copias; scripts de un solo uso al archivo | `data/work/`, `common-voice-it/`, `scripts/archivo/` | No | No | Espacio liberado; nada del contenido cambia | NUEVO |

### Fase 1 — Ejercicios que miden bien

| Arreglo | Qué es | Archivos principales | Reabre A1/A2 | Maqueta | Cómo se comprueba | Origen |
|---|---|---|---|---|---|---|
| 1.1 Pistas sin la respuesta (A-4) | Cambiar la palabra de la pista por «___» | `pipeline/exercises/items.py:113` (`build_cloze`) | No (cambia ítems) | No | Pistas que contienen la respuesta: de 7,5 % a 0 %. Prueba con `test_items.py` | Mejora 2 |
| 1.2 Aceptar variantes revisadas en huecos (B-1) | Usar `reviewed_alts()` en los huecos; el par «Ciao»/«Salve» acepta ambos | `items.py:23-30`, `:113`; `Cloze.tsx:27` | No | No | Las respuestas de `alt_revisadas.json` se aceptan; de 99,1 % con una sola respuesta, bajar | Mejora 2 |
| 1.3 Barajar la lectura (A-3) | Barajar las opciones con semilla y recalcular el índice | `pipeline/exercises/readings.py:118` | No | No | Posición de la correcta reparte en tercios: se mide antes (46/42/11) y después | Mejora 3 |
| 1.4 Ordenar sin mayúscula ni punto (A-5) | Fichas en minúscula y sin signo final; comparación normalizada | `items.py:117`, `web/src/ui/items/Reorder.tsx:39` | No | Pequeña (signo fuera de las fichas) | Ítems resueltos por mayúscula y punto: de 89 % a 0 % | NUEVO |
| 1.5 Órdenes válidos en ordenar (B-4) | Guardar las variantes atestiguadas o descartar el ítem | `items.py:116-125` (`build_reorder`) | No | No | Ítems con más de un orden válido: 0 sin variante o descartados | NUEVO |
| 1.6 Quitar distractores que son italiano válido (B-2, B-3) | Descartar si la forma errónea existe en el corpus o es forma válida | `calques.py:406-415`, `vocab.py:71-97`, `items.py:89-102` | No (cambia ítems) | No | Cero distractores que aparezcan en el corpus; 83 + 42 ítems afectados | NUEVO |
| 1.7 Mezclar tipos del mismo punto (J-3) | Intercalar tipos de un mismo punto gramatical y no repetir frase antes de 8 ítems | `web/src/state/steps.ts:46-74` | No | No | Frases repetidas en menos de 8 ítems: de 25 % a 0 %, en simulación de sesión | Mejora 6 |
| 1.8 Lenguaje interno fuera de fichas (E-1) | Quitar «Qué practicas aquí», «Situación del módulo», «Válido y no es error», referencias internas | Contenido de fichas en `content/` y `schemas/data/course.json` | No | No | Conteo: 33, 33, 23 → 0 | NUEVO |
| 1.9 Textos rotos de lectura (B-5) | Reescribir las 67 preguntas con personas ausentes y completar las 120 sin evidencia | `content/readings/*.json` | No | No | El script del profesor da 0 personas ausentes y 0 sin evidencia | NUEVO |
| 1.10 Nivel real en «Leer más» (D-5) | Filtrar por nivel real y decir el nivel antes de empezar | `web/src/ui/` (lecturas) | No | Pequeña | Un texto A2 no aparece en la lista de A1 | NUEVO |
| 1.11 Pantallas que estorban (L-1 a L-4, I-6, E-17) | Texto sin procesar, barra de progreso, resumen, etapas que responden, comodín, palabra clave traducida | `TodayScreen.tsx:44`, `ItemRunner.tsx`, `Write.tsx:71`, `ModuleStepScreen.tsx` | No | Sí, pequeña (barra, resumen y etapas) | Recorrido en el iPhone: ninguna cadena de código visible; la barra no retrocede | NUEVO |
| 1.12 Etiquetas honestas de voz (H-6) | Cambiar «voz humana» y «hablantes nativos» por «voluntario, no verificado como nativo» | Textos de `web/src/ui/` y `ATTRIBUZIONI-voz-humana.md` | No | No | Búsqueda de la palabra «nativo» en la app: solo en las frases de declaración | NUEVO |
| 1.13 Exportar solo ítems alcanzables (M-8) | No exportar lo que la ruta nunca muestra | `pipeline/exercises/capsules.py:117-150` (`build_pack`) | No | No | Tamaño del export baja; la ruta no cambia | NUEVO |
| 1.14 Reintento inmediato en «Quieres decir» (C-2) | Dar un segundo intento con la forma correcta antes de volver al final | `ItemRunner.tsx`, `Cloze.tsx` | No | Sí, pequeña | Un fallo da un segundo intento en el mismo ejercicio; la barra cuenta ejercicios únicos | Mejora 9 en parte |

### Fase 2 — Ejercicios que enseñan

| Arreglo | Qué es | Archivos principales | Reabre A1/A2 | Maqueta | Cómo se comprueba | Origen |
|---|---|---|---|---|---|---|
| 2.1 Tercera opción en calcos morfológicos e hito (A-1, K-2) | Segundo error del mismo tramo (artículo, participio) o redacción asistida para sintaxis | `items.py:64-87` (`extra_wrong_text`), `calques.py`, `tests/py/test_distractores.py` | No (ítems); el hito A2 cambia | No | Elegir con 2 opciones: de 28,2 % y 73,1 % a menos. Azar en el hito: de 37,7 % a 7,7 % con 10 preguntas | Mejora 8 y 14 |
| 2.2 Calcos reales (A-2) | Falsos amigos (33 en `lexemes.json`), error de género (`vocab.gender_differs`), 18 códigos sin generador | `calques.py`, `calques_a2.py`, `pipeline/exercises/lexemes.json` | No (ítems) | No | «Otra palabra»: de 76 % y 46 % a menos; calco real: de 6 % y 26 % a más. Misma muestra antes y después | Mejora 14 |
| 2.3 Cápsulas con respuesta escrita (I-4) | Escribir la forma correcta, luego una frase | `web/src/ui/ItemRunner.tsx`, `ItemView.tsx:11`, `schemas/item.schema.json` | No | Sí | Al menos una respuesta escrita libre por cápsula | Mejora 9 |
| 2.4 Distractores de otras fichas («Fíjate») (A-7) | Opciones de otras fichas y repaso diferido | `pipeline/exercises/items.py` (`build_meaning`) | No | No | Opciones que no son la frase de la ficha recién leída | NUEVO |
| 2.5 Tipos nuevos (corregir el error, transformar, emparejar) | Ítems de corrección, transformación y emparejar | `schemas/item.schema.json`, `pipeline/exercises/`, `web/src/ui/items/` | No | Sí | Cada tipo tiene sus pruebas y una muestra revisada | NUEVO (R3 §6) |
| 2.6 Alineación ficha–ítem (C-1, C-4) | Regla automática: la forma aparece en la correcta y no en las incorrectas | `pipeline/exercises/` (muestreo), `items` de 11 unidades (u18, u19, u20, u63, u34, u23, u57, u33, u29, u97) | No (ítems) | No | La regla pasa en todas las unidades; las 11 quedan reescritas | NUEVO |
| 2.7 Prerrequisitos (D-2, D-3) | Mover la enseñanza de `stare`, `imperfetto` e imperativo de «Lei», o quitar esas formas de las unidades; `ho + participio` en m06–m07 | `schemas/data/course.json`, `content/` (u16, u72, u76, u79, u57, u29, u101, u58) | Sí (A1 y A2) | No | Prueba de orden: ninguna forma se usa antes de su unidad | NUEVO |
| 2.8 Espiral (D-4) | Ítems de repaso de piacere, ser/estar, stare, a personal, género y plural, sonidos | `course.json`, `pipeline/exercises/` | Sí (A1 si se usa A1) | No | Cada punto aparece en al menos 2 unidades | NUEVO |
| 2.9 Contenidos ausentes (F-1, F-2, F-3, F-4, F-5) | Partitivo, `ci` y `ne` con producción, neanche/nemmeno, combinados, discurso indirecto | `schemas/data/course.json`, `pipeline/exercises/`, `content/` | Sí (si se añade en A1) | Sí (unidad nueva) | Cada requisito del sílabo con unidad y ejercicio (ver 2.10) | NUEVO |
| 2.10 Sílabo con unidad (D-9) | Asignar unidad y ejercicio a los requisitos «covered» sin unidad, o rebajar su estado | `schemas/data/syllabus-a1.json`, `syllabus-a2.json`, pruebas `test_cobertura_*` | No | No | Ningún requisito «covered» con `units: []` | NUEVO |
| 2.11 Progresión por gramática (D-1, D-6; mejora 15) | Ordenar por rasgo gramatical, no por longitud | `pipeline/cefr.py:51`, `pipeline/exercises/capsules.py:34`, `course.py:85` | **Sí** (cambia la huella de A1 y A2) | No | Correlación posición-longitud baja de 0,72 y 0,76; se regenera la huella con decisión escrita | Mejora 15 |
| 2.12 Filtro B1 en A1 y nombres (D-7, D-8) | Presente de subjuntivo en la regla; filtrar nombres en A1 | `pipeline/audit_rules.py:24`, `course.py:44-60`, `_without_repeated_names` | **Sí** (huella) | No | Congiuntivo, futuro y condicional fuera de A1 salvo los fijos; nombres por debajo de un umbral | NUEVO |
| 2.13 Consigna con el punto gramatical (mejora 13) | «¿Cuál es la frase correcta?» indica el punto; quitar frases ambiguas | `web/src/ui/items/Choice.tsx`, contenido | No | Sí | Toda pregunta de elegir dice qué punto evalúa | Mejora 13 |
| 2.14 Lectura: opciones de la misma longitud (A-3) | Reescribir las opciones (705 preguntas) con revisión `llm-audit` | `content/readings/*.json` | No | No | La correcta deja de ser la más larga en la muestra; sin nativo | Mejora 3 |
| 2.15 Traducción solo después de responder (A-6) | Ocultar la traducción hasta responder en elegir | `web/src/ui/items/Choice.tsx:29`, `:35` | No | Sí, pequeña | Un distractor que comparte palabra con la traducción no delata la respuesta | NUEVO |
| 2.16 Corrección de fichas (E-3 a E-16) | Corregir las 14 imprecisiones con su nivel de seguridad; las «probables» con revisión IA | `content/` y `schemas/data/course.json` | No | No | Cada ficha corregida con su revisión; sin afirmar como hecho lo que es probable | NUEVO |
| 2.17 Cierre con 20 frases y mezcla (D-10) | Subir a 20 frases y mezclar módulos anteriores | `web/src/content/load.ts:138-160`, `web/src/state/steps.ts` | Sí (reserva) | No | Cierre con al menos 20 frases; un módulo anterior incluido | Mejora 14 de R2 |
| 2.18 Entrada con una pregunta de escribir (A-8) | Cambiar 2 preguntas de elegir por una de escribir | `content/` (Entrada) | No | No | Cada módulo tiene una pregunta de escribir en su Entrada | NUEVO |
| 2.19 Condicional y escritura de A2 (C-3, I-5) | Condicional productivo en u97; tarea con mensaje que responder | `content/`, `items` | No | Sí (tarea de escritura) | Ítems de condicional marcados como producción | NUEVO |

### Fase 3 — Hablar y escuchar

| Arreglo | Qué es | Archivos principales | Reabre A1/A2 | Maqueta | Cómo se comprueba | Origen |
|---|---|---|---|---|---|---|
| 3.1 Medidor de pausas y voz (G-1, K-4) | Medir tiempo de voz, pausas y número de pausas con el micrófono, sin transcribir | `web/src/state/recorder.ts`, `web/src/ui/TalkRun.tsx`, `state/fluency.ts` | No | Sí | Prueba en iPhone: el medidor funciona; línea base de tres repeticiones del mismo tema | Mejora 4 |
| 3.2 Tiempo mínimo y sin salto (G-2) | El 4/3/2 no se cierra antes de un mínimo; la tarea oral cuenta solo la voz; «Ver cómo se dice» aparece después de grabar | `TalkRun.tsx:92`, `ModuleStepScreen.tsx:97-98`, `SpeakingScreen.tsx:157`, `:190` | No | Sí, pequeña | Ninguna ronda se cierra por debajo del mínimo; la tarea no suma sin voz | NUEVO |
| 3.3 Recuerdo oral (mejora 7) | El sistema dice la frase en español y el alumno la dice en italiano antes de oír la respuesta | `ItemRunner.tsx`, `SpeakItem.tsx`, `state/steps.ts` | No | Sí | Prueba diferida a 3–7 días (sin ver la frase antes) | Mejora 7 |
| 3.4 Rúbrica de 3 criterios (G-4) | Tres criterios de autoevaluación con una frase escrita antes | `SpeakingScreen.tsx`, `TalkRun.tsx` | No | Sí | El alumno puntúa 3 criterios en cada tarea | Mejora 4 |
| 3.5 Interlocutor (G-3) | Diálogo con respuesta variable o tarea de decidir juntos (PLIDA parte 2) | `SpeakingScreen.tsx`, `pipeline/tts/generate.py`, `content/speaking` | No | Sí | Una tarea de decidir juntos con dos voces y varias respuestas posibles | NUEVO |
| 3.6 Escucha larga con preguntas (H-1) | Audio de 2–4 minutos con dos voces y 6–10 preguntas | `ReadingStep.tsx` (`listenOnly`), `readings.json`, `scripts/autorales.py` | No | Sí | 6–10 preguntas por texto; el alumno escucha dos veces | Mejora 17 |
| 3.7 Fluidez con comprensión y ritmo fijo (H-4) | Pregunta al final de cada pasada; avanzar con el botón | `SpeakingScreen.tsx` (`FluencyRun`), `state/fluency.ts` | No | Sí | Una pregunta por pasada; avanzar sin audio | Mejora 16 |
| 3.8 Dictado parcial (hablar, f) | Frase con una de cada tres palabras en blanco | `DictationItem.tsx`, `state/steps.ts` | No | No | Aciertos de huecos frente al dictado completo | NUEVO |
| 3.9 Escucha con sonido, no con vocabulario (H-3, A-7) | Distractores de sonido en escucha y 3 opciones en pares mínimos | `calques.py:198`, `:207`, `OidoScreen.tsx:49-55` | No (ítems) | No | Escucha con distractores de sonido; el acierto por azar baja de 50 % a 33 % | NUEVO |
| 3.10 Acento visible (A-9) | Mostrar la sílaba tónica en la palabra | `AcentoScreen.tsx:48-54` | No | Sí, pequeña | La sílaba se ve sin fallar primero | NUEVO |
| 3.11 Whisper: medir antes de activar (G-7) | Ruta de prueba en el Worker con audio en base64. Medir con 608 clips humanos, 60 sintéticos y 30 frases con errores a propósito. Criterios fijados antes | `worker/src/index.js`, `worker/wrangler.toml` | No | No | Umbrales escritos antes de medir; el texto de privacidad se cambia antes de activarlo | Mejora 4 y 7 |
| 3.12 Audio por módulo sin conexión (H-7) | Descarga por módulo con aviso de tamaño | `vite.config.ts:33-43` | No | Sí, pequeña | Módulo descargado suena sin conexión (en iPhone) | NUEVO |
| 3.13 Shadowing (mejora 16) | Repetir a la vez que el audio, con texto a ritmo fijo | `SpeakItem.tsx`, `ReadingStep.tsx` | No | Sí | Pasada con texto y sin texto con el mismo ritmo | Mejora 16 |
| 3.14 Guardar la grabación (G-5) | Grabación guardada en el dispositivo, con permiso | `recorder.ts` | No | Sí, pequeña | La grabación de hoy se puede oír mañana | NUEVO |

### Fase 4 — Italiano real

| Arreglo | Qué es | Archivos principales | Reabre A1/A2 | Maqueta | Cómo se comprueba | Origen |
|---|---|---|---|---|---|---|
| 4.1 Libros abiertos A2 (mejora 11) | Vorrei, Palomar, Spunti como lecturas reales, con licencia leída antes | `content/readings`, `biblioteca/` | No | No | Licencia leída y atribución en el registro | Mejora 11 |
| 4.2 Wikinotizie y Wikipedia A2–B1 (mejora 10) | Textos reales filtrados por nivel, con glosas y cobertura de al menos 95 % | `pipeline/`, `content/` | No | No | Cobertura medida en cada texto; atribución CC BY 2.5 y CC BY-SA | Mejora 10 |
| 4.3 Revisar lecturas de IA (R2 #19) | 109 lecturas (35 A1, 74 A2): revisión con auditor IA en tres criterios (correcto, natural, del nivel) | `readings.json` | No | No | Muestra revisada por el dueño; sin nativo | NUEVO |
| 4.4 Traducciones de A2 y pronombres (B-6, B-7, B-8) | Revisar 2.968 traducciones hechas por IA y 91 frases con pronombre de más; decidir la variante regional | `items`, `content/` | No | No | Muestra de 50 traducciones revisadas | NUEVO |
| 4.5 Italiano hablado y errores de creadores (F-10, F-11) | Fichas de muletillas y errores típicos, sin copiar guiones de los vídeos | `content/`, `pipeline/exercises/` | No | Sí, pequeña | Cada ficha con fuente y «a verificar» hasta revisarla | NUEVO |
| 4.6 Lematizar y validar el vocabulario con KELLY (mejora 21, D-12) | Contar palabras por lema con Stanza (Apache 2.0) o KELLY | `biblioteca/05/frecuencia/`, `pipeline/` | No | No | Lista de palabras frecuentes ausentes validada con KELLY | Mejora 21 |
| 4.7 Vocabulario como contraste (E-2) | Cápsulas de vocabulario con una línea de contraste con el español | `content/capsules` | No | No | 12 cápsulas sin contraste → 0 | NUEVO |
| 4.8 Series cerradas y temas repetidos (D-11) | Dividir series y reagrupar temas | `course.json` | No (si se hace en A1, sí) | No | Ninguna unidad con más de 12 palabras en una serie | NUEVO |
| 4.9 Idioma de explicación en la Biblioteca (L-5) | Marcar el idioma y priorizar los que explican en español | `web/src/ui/` (Biblioteca) | No | No | Cada recurso con su idioma | NUEVO |
| 4.10 Muletillas y cognados (F-8, F-11) | Ficha de regla de cognados y de muletillas | `content/` | No | No | Fichas revisadas | NUEVO |

### Fase 5 — Corrección, repaso adaptativo y medición

| Arreglo | Qué es | Archivos principales | Reabre A1/A2 | Maqueta | Cómo se comprueba | Origen |
|---|---|---|---|---|---|---|
| 5.1 Corrección con IA con protocolo (I-2) | Autocorrección, luego 2–3 errores con regla breve; la IA dice «posible error» | `worker/src/index.js`, `web/src/state/ai.ts`, `WriteScreen.tsx` | No | Sí | Con los 60 casos: no marca como error las correctas más allá del nivel medido | Mejora 1 |
| 5.2 Reglas de género y ortografía en el detector (I-1) | Ampliar el detector con los fallos medidos; el mensaje «no encontré» no se muestra como «sí» | `web/src/writing/detect.ts`, `web/src/ui/` | No | Sí, pequeña | Los 4 errores de R1 se detectan; 0 falsos en las 53 correctas | Mejora 12 |
| 5.3 Escritura con frase concreta (I-3) | Pedir una frase, no un tema; corregir 2–3 errores | `WriteScreen.tsx`, `ModuleStep` | No | Sí | Ningún texto sin frase concreta | Mejora 1 y 9 |
| 5.4 Repaso por tipo y producción (J-1, J-5) | Calificar por tipo; elegir el tipo de respuesta por tarjeta | `web/src/ui/ReviewScreen.tsx:163`, `web/src/state/capsuleProduction.ts:22-25` | No | No | Un acierto al elegir sin segundo intento no pasa de «Bien» | NUEVO |
| 5.5 Ciclo error–práctica (J-2) | Tanda de los 2 códigos más flojos con producción | `web/src/state/session.ts:125-154`, `weak.ts` | No | Sí, pequeña | Un tema flojo aparece en la tanda siguiente | NUEVO |
| 5.6 Frases practicadas al repaso (J-4) | Entrar las frases de producción al repaso espaciado | `web/src/state/srs.ts`, `session.ts` | No | No | Una frase practicada aparece en repaso días después | NUEVO |
| 5.7 Cognados sin ventaja hasta medir (J-6) | Dejar la ventaja en 1,0 y anotar la decisión | `schemas/data/calibration.json`, `srs.ts:45-51` | No | No | Decisión anotada; medición con el registro de 0.1 | NUEVO |
| 5.8 Tope de vencidas (J-7) | Repartir sin mostrar el total | `web/src/state/session.ts:110` | No | Sí, pequeña | El número no aparece en Hoy | NUEVO |
| 5.9 Prueba diferida de 20–30 frases (K-5) | Ampliar la prueba de 10 a 20–30 frases | `web/src/ui/DeferredScreen.tsx` | No | No | Prueba con 20–30 frases y resultado registrado | Mejora 5 |
| 5.10 Progreso comprobado (K-3, K-6) | Separar «marcado por ti» de «comprobado»; exigir una escrita por módulo | `web/src/ui/ProgressScreen.tsx`, diagnóstico | No | Sí | Progreso muestra solo lo comprobado | NUEVO |
| 5.11 Worker: registro, límite y corrección completa (I-7, M-5) | Reemplazar todas las apariciones; límite por hora; registro sin datos personales | `worker/src/index.js:95`, `:115-118` | No | No | Un fragmento repetido se corrige entero; el límite corta una ráfaga | NUEVO |
| 5.12 Examen oficial de muestra (K-7, mejora 20) | Hacer la escalera CILS A1 y registrar la nota | `biblioteca/prueba-de-nivel/` | No | No | Nota anotada en «Mi nivel» | Mejora 20 |
| 5.13 FSRS 6.0.1 (M-12) | Decidir con prueba comparativa antes de actualizar | `web/package.json`, `srs.ts` | No | No | Intervalos comparados en tarjetas de ejemplo | NUEVO |

### Fase 6 — B1

| Arreglo | Qué es | Archivos principales | Reabre A1/A2 | Maqueta | Cómo se comprueba | Origen |
|---|---|---|---|---|---|---|
| 6.1 Texto real más tarea (mejora 18) | B1 con textos reales y tarea, solo cuando A1 esté usado | `content/`, `pipeline/` | No | Sí | Ningún texto B1 sin fuente abierta confirmada | Mejora 18 |
| 6.2 Congiuntivo tras `credo/penso che` (F-7, E-4) | Mover u12 a B1 y unificar la regla | `content/` (u12, u106) | No | No | Una sola regla entre niveles | NUEVO |
| 6.3 Combinados (F-4) | `glielo` y compañía en B1 | `content/` | No | No | Ítems de producción | NUEVO |

---

## 7. Qué no hacer

| Qué no hacer | Por qué |
|---|---|
| Subir el número de opciones sin distractores nuevos | Sale una pregunta con respuesta obvia o sin sentido (riesgo de R5 §8.1) |
| Cambiar FSRS a la versión nueva en un solo paso | Cambia los intervalos de todo el alumno a la vez (R5 §8.3) |
| Añadir campos al registro sin migrar la copia | Rompe la restauración de copias antiguas (R5 §8.2) |
| Tocar A1 sin actualizar la huella | La prueba de congelado falla, o se actualiza sin revisar (R5 §8.4) |
| Usar la IA como juez final de lo que escribe el alumno | Marcó 10 de 30 traducciones correctas; detecta menos que los hablantes avanzados (RI, Fioravanti 2024) |
| Dar una nota automática de pronunciación, o usar el reconocimiento de voz como juez | El reconocimiento tiende a corregir hacia la palabra esperada (RI; R4 §5c). En CILS la pronunciación vale 1 de 6 puntos (R4 §4) |
| Hacer de un chatbot de conversación el eje de la app | Las reseñas describen repetición y mala explicación; no hay estudios grandes en italiano (RI) |
| Intercalar todo en gramática | Brunmair 2019 advierte contra intercalar reglas gramaticales. Solo formas parecidas, y con medición (RI) |
| Fijar el 85 % de aciertos como meta de dificultad | Probado en tareas de máquina; en personas es especulativo (RI) |
| Añadir contenido generado por IA como solución por defecto | 74 de 78 lecturas A2 ya son de IA. Antes de escribir, buscar fuente abierta. Si se escribe, va marcado `authored` y `needs_review` (CLAUDE.md; RI) |
| Enviar textos a Gemini gratis | Sus términos dicen que revisores humanos pueden leer lo enviado (RI) |
| Instalar skills de idiomas de terceros | Sus licencias no están confirmadas (RI) |
| Copiar guiones de los vídeos | Son creaciones de otros creadores. Usar la idea del error, no el texto |
| Dar por validado algo sin nativo | El curso lo declara como revisado por IA (CLAUDE.md, decisión D3) |
| Medir mejoras por cómo suenan | Sin datos de alumnos, cada cambio es una hipótesis (R5 §8.7) |

---

## 8. Lo que solo el dueño puede hacer o probar

**En el iPhone:**
1. Recorrer una unidad completa de A1 y una de A2 de principio a fin. Anotar cada pantalla que estorba.
2. Escuchar los audios: frases sueltas, dos voces y la escucha larga de la lectura solo para escuchar. Decidir si las voces sirven.
3. Probar el 4/3/2 y la Fluidez. Ver si la pasada con audio bloquea «Siguiente pasada» (H-4, sin comprobar).
4. Probar una copia de seguridad: exportar, borrar y restaurar.
5. Probar sin conexión: ¿suena el audio que nunca se oyó?

**Decisiones que siguen siendo tuyas:**
6. **Hito A2 con tres opciones y menos aprobados** (K-2). Recomendación del informe: sí, después de medir el reparto real.
7. **Traducción solo después de responder** en elegir (A-6). Es una decisión de diseño.
8. **Reabrir A1** para cambiar la huella (D-1, D-2, D-7, D-8, 2.11, 2.12). Cada cambio necesita tu visto bueno escrito.
9. **Mínimo de tiempo del 4/3/2 y de la tarea oral** (G-2).
10. **Whisper:** decidir si entra después de medirlo (3.11). Hoy no hay ruta de audio en el Worker.
11. **Variante regional** (ustedes frente a usted/tú; B-8) y **nombres Tom y Mary** en A1 (D-8).
12. **Repo público con material NC** (RI #8): decidir si el material con licencia no comercial queda público.

**Lo que ya decidiste y queda constancia:**
13. **Common Voice (10 clips).** Decidiste publicarlos. Las notas dicen que los términos de Mozilla Data Collective prohíben re-alojar el conjunto (R4 §8.1; RI, aviso urgente). La decisión se tomó después de ver el aviso; no consta que se leyera la cláusula completa. Esto no reabre la decisión; solo deja constancia. Si quieres comprobar la cláusula, léela antes de publicar. Esto no es asesoría legal.
14. **Revisión por un nativo** (mejora 19): no se hará, según D3. La app lo declara. Si lo reabres, basta una muestra pequeña de 40 frases y 2 textos por nivel (RI).

**Lo que no se puede hacer con lo que hay y conviene saber:**
15. **Sesión de TikTok.** TikTok no se vio: sin sesión, no carga resultados (RIG). Si quieres cubrirlo, inicia sesión tú en Chrome y mira 10–15 vídeos. Eso no lo hizo ninguna revisión.
16. **Reddit:** no se leyó (RI). Si quieres, lee 2 hilos y pasa lo que veas (RI #9).
17. **Examen oficial de muestra CILS A1** (K-7, mejora 20): está preparado en `biblioteca/prueba-de-nivel/`. Hazlo antes de decidir nada sobre B1.
18. **Revocar el token de Cloudflare** que apareció en el chat (M-9). Crear uno nuevo fuera del chat.
19. **Corregir CLAUDE.md** o medir el tiempo de habla: el texto dice «mide minutos reales» y hoy no se mide el habla (sección 5).

---

## 9. Lo que quedó sin comprobar

- **Audio:** ninguna nota escuchó los audios. La calidad de las voces, el bloqueo de «Siguiente pasada» con audio y el funcionamiento sin conexión no están comprobados.
- **Repaso con tarjetas:** no se sembraron tarjetas. Qué pide el repaso y cómo califica se leyó en código, no se vio en pantalla (J-8).
- **iPhone:** ninguna función nueva se probó allí, ni el medidor de voz (`AnalyserNode`), ni el decodificado de audio, ni el almacenamiento en iOS.
- **Corrección con IA en la app:** no estaba configurada en el perfil de prueba. Las cifras de RI (20 de 30, 9 de 10) son del modelo del Worker sobre 60 casos etiquetados por IA, no sobre alumnos.
- **Nativo:** ninguna corrección de italiano está verificada. Todo lo marcado «probable» o «duda» en la sección 4 (e) y las frases de italiano hablado de la sección 4 (f) son opinión de un revisor de IA o están a verificar.
- **Datos de uso:** no hay alumnos. Ninguna mejora tiene efecto medido en aprendizaje.
- **Vídeos y cuentas:** YouTube con 16 vídeos vistos (14 solo con subtítulos automáticos, que tienen errores), 25 publicaciones de Instagram sin audio, TikTok sin contenido. Las cuentas citadas no se comprobaron una a una.
- **Cifras no reproducidas:** el 41,5 % (RI), el 8,3 % de nombres (RI), el 102 de 400 frecuentes (R2) y el precio de Whisper (R4 frente a R5).
- **Cobertura de falsos amigos y de errores de creadores** en la app: no se cruzó con las listas de la app (F-9, F-10).
- **Código sin uso** y dependencias: la búsqueda no es concluyente (R5 §7).
- **Cifras de sesión:** la repetición de frases (25 %) viene de una simulación, no de alumnos (R3 §8).
- **Coste de Whisper y de Qwen 3.8 27B** en Cloudflare: el precio del modelo exacto no se encontró (R5 §6).
- **Lo que esta síntesis no revisó:** no se releyeron las 5 notas línea a línea; se usaron las cifras comprobadas por el coordinador y se consultaron solo los puntos en contradicción.

---

## Recuento de problemas

Recuento de las 121 filas de la sección 4 (A-1 a M-12), por gravedad:

| Gravedad | Número |
|---|---|
| Crítica | 4 (A-1, B-2, G-1, K-1) |
| Alta | 34 |
| Media | 60 |
| Baja | 23 |
| **Total** | **121** |

Los arreglos del mapa (sección 6) agrupan estos problemas en 6 fases más una fase de limpieza. La sección 5 recoge 23 contradicciones o tensiones entre notas, con cómo quedaron.
