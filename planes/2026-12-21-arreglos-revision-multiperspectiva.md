# Plan: arreglos de la revisión multiperspectiva (A1–A2)
Estado: pausado
Última actualización: 2026-12-22
Objetivo: corregir lo que la revisión del 2026-12-21 encontró para que la app lleve a A1 y A2: errores que enseñan mal, enseñar antes de preguntar, huecos, evaluación, formato de examen y uso en el celular.
Terminado cuando: todas las tareas están «hecha» (o «hecha, sin probar» lo que solo se prueba en el iPhone), las cinco suites pasan y CONTINUIDAD.md tiene la entrada.
Plan detallado de referencia: docs/auditoria-2026-12-21-multiperspectiva.md

## Preguntas para el usuario
- (vacío)

## Descartados tras comprobar (no son errores)
- «A me piace»: italiano estándar enfático (dislocación), no un error.
- «locati nel centro» y «Buon giorno»: texto del libro Piacere!; formas válidas (la primera rara) y la glosa ya da «ubicados».
- Opción vacía de «magia» en acento: formato a propósito (sílaba tónica en el índice 1).
- «(usted)» en el español: pista deliberada para traducir con Lei.

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 1 | Glosas de «lei» (usted/ella) y «sta» (de stare) | pipeline/vocab/reading_words.json | - | sí | regenerar; glosas nuevas en web/public/content | hecha | glosas nuevas en reading_words publicado; 8ce93cf |
| 2 | Frases: quitar espacio antes de ?/! (5), rechazar s_740337 (afirmación traducida como pregunta), «nunca deja de llover» | authoring.db, export | - | sí | detect y pytest; textos en sentences.json | hecha | 6 rechazadas, español corregido; pytest 1725 ok; 8ce93cf, e864ee8 |
| 3 | Cápsula ERR_AUX_ESSERE más precisa; revisar distractores de ERR_VOC_QUANTITA | schemas/data/error-codes.json, pipeline/exercises | - | sí | pytest; capsules.json | hecha | ERR_AUX_ESSERE precisada; QUANTITA descartado (es un ejercicio de escucha, los distractores suenan distinto); 8ce93cf |
| 4 | Lecturas tempranas con passato prossimo (rd_dati, rd_david, rd_ristorante): glosar las formas como frase hecha | reading_words / readings | - | sí | glosa visible en la Entrada | hecha | 9 participios glosados «(es pasado)»; 8ce93cf |
| 5 | Práctica de u18 y u37 con léxico A1 (sin frases muy por encima) | pipeline de selección | - | no | nº de frases difíciles antes/después | hecha | filtro de principiante (frecuentes + vocabulario A1, sin stare+gerundio, carga ≤2); u18 47→34, u37 39→36; huella A1 reabierta; pytest ok; 8ce93cf, 3ab331f |
| 6 | Regla c/g sin símbolos fonéticos y ficha visible antes de la regla | course.json u18, PreLesson | - | sí | captura 390 px | hecha | objetivos y reglas de u18, u19 y u20 sin símbolos fonéticos; explicación completa plegable en «Antes de empezar»; captura; 46fa65e, 53ea1d2 |
| 7 | «Non capisco» y «Può ripetere?» en las frases clave de m01 | speaking / autorales | - | sí | aparecen con audio | hecha | tres fórmulas de Tatoeba (373883, 2083658, 5086738) con audio; b6eb1dd |
| 8 | Unidad A1 de vocales y acento antes de la práctica de acento | course.json, syllabus-a1 | - | no | test_cobertura_a1 | hecha | no es requisito del programa: explicación antes de la práctica de acento y acceso desde m01, sin unidad nueva; acento.test 6 ok; 4b11221 |
| 9 | Jerga explicada (calco, Soltura, Ficha, Cierre) | web/src/ui | - | sí | web tests | hecha | calco explicado; Explicación en vez de Ficha; prueba final en vez de cierre; 1d08dd6 |
| 10 | Partitivos (del/della/dei, un po' di) en A1: requisito, unidad y cápsula | syllabus-a1, course.json, topic-codes | - | no | test_cobertura_a1, frases auditadas | hecha | u126 partitivo, 56 frases con dos auditores IA; 5de8bcd, 898cfed, b077437 |
| 11 | Requisitos A2 parciales con práctica (g01, g26, g28, g29, g35, g39, g45) | syllabus-a2, course.json | 10 | no | test_cobertura_a2 | hecha, sin probar | Hecho: g01 (u128, a2c52), g35 (regla de evidencia ampliada; 58 frases nuevas) y g45 (u127, a2c51), 89 frases con dos auditores IA; tope de cápsulas por módulo 5→6 (decisión del usuario 2026-12-22); 3353cf7, 757e9fa. NO hecho: g26, g28, g29, g39 (sin error de calco válido ni frases suficientes en el corpus; no se fabrican). Opción pendiente de decidir: grupo de frases clave en a2m03 |
| 12 | Variedad en frases de la IA («Quanti X hai? Ne ho Y») | scripts/autorales.py | - | sí | conteo del patrón | hecha | Descartada: el patrón son 16 de 260 frases y es el objetivo de la cápsula ne |
| 13 | Hito: escritura acepta paráfrasis correctas (IA) | web/src/state/write.ts, MilestoneScreen | - | sí | web tests | hecha | La IA decide traducciones distintas en examen; 5 pruebas; 8b7ff2b |
| 14 | Hito y cierre sin pistas «Fíjate en…» | web/src (o pipeline) | - | sí | tests | hecha | withoutHint en examen; 8b7ff2b |
| 15 | Bloque de escucha tipo examen (más ítems, varias voces) | pipeline readings/tts | - | no | ítems generados y audio | hecha, sin probar | 4 escuchas nuevas con dos voces y 5 preguntas (A1: 1→3; A2: 2→4), dos auditores IA; 989e584. Audio no escuchado por una persona |
| 16 | Escritura de mensajes con mínimo de palabras | write / Salida | - | sí | web tests | hecha | Descartada: ya existen mínimo de palabras y formato de respuesta a mensaje |
| 17 | Oral cronometrado (presentación + interacción con IA) | SpeakingScreen / ChatScreen | - | sí | web tests | hecha, sin probar | Cronómetro de habla en la tarea oral (tiempo hablado vs minutos de la tarea) y aviso si quedas corto; 0b0c333. La interacción con IA cronometrada no se hizo |
| 18 | Simulacro del hito con tiempos | MilestoneScreen | 15,16,17 | no | web tests | hecha, sin probar | ExamClock informativo en el hito, tiempo total en resultado; 2 pruebas; a67dba9. No probado en iPhone |
| 19 | Botones ≥44 px (audio Entrada, casillas, enlaces) | styles.css | - | sí | medición DOM 390 px | hecha | altavoz del chat 44 pt, casillas de IA con área de 44, títulos de Biblioteca; los enlaces dentro del texto quedan exentos; 53ea1d2 |
| 20 | Error de «Empareja» con texto, no solo color | ejercicio match | - | sí | captura | hecha | texto «X no es Y» además del color; prueba y captura; 53ea1d2 |
| 21 | Teclado no tapa el campo de escribir | Escribir, styles | - | sí | captura alto 500 | hecha, sin probar | la barra se oculta al escribir en un campo; prueba y captura simulada; falta el teclado real del iPhone; 53ea1d2 |
| 22 | Botón de audio alineado en frases largas | styles.css | - | sí | captura | hecha | la frase se parte a la derecha del altavoz; captura; 53ea1d2 |
| 23 | Primera carga más liviana (contenido por nivel) | web/src/content, SW | - | no | MB descargados al abrir Hoy | hecha | Descartada: en el sitio real son ~1,6 MB comprimidos |
| 24 | Práctica extra más visible y pantallas largas plegadas | TodayScreen, Acerca, Hablar | - | sí | captura | hecha | Enlace Conversar en Práctica extra; Hoy y Hablar ya estaban plegados; 14a5ba5 |

## Registro
- 2026-12-21 18:00 · Plan creado tras la revisión (commit 67c01b0). El usuario aprobó hacerlo todo («dale con todo»). Cinco hallazgos descartados tras comprobarlos.
- 2026-12-21 19:30 · Tareas 1–5 hechas. Base de autoría respaldada en data/work/authoring.before-revision-multi.db.
- 2026-12-21 21:00 · Tareas 6–9 y 19–22 hechas (21 sin probar en el iPhone). La 8 se resolvió sin unidad nueva: el acento no es requisito del programa A1.

- 2026-12-21 18:55 · cinco suites en verde, subido a main. Quedan diferidas 11, 15, 17.
- 2026-12-22 · hechas 11 (parcial), 15 y 17; cinco suites en verde (pytest 1728/1 omitida, tsc, web 2523, raíz 29, Worker 27). Quedan g26, g28, g29, g39.