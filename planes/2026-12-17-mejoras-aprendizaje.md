# Plan: mejoras de aprendizaje (que la app enseñe y compruebe)
Estado: activo
Última actualización: 2026-12-17 (fase 2 en curso)
Objetivo: aplicar por fases los arreglos del diagnóstico para que la app enseñe a hablar, entender y escribir italiano y compruebe lo aprendido.
Terminado cuando: las fases 0 a 5 están «hecha» o «hecha, sin probar» con su comprobación y su commit; `pytest` (sin `realdata`), `npm --prefix web test`, typecheck y build pasan; cada fase tiene su entrada en CONTINUIDAD.md. La fase 6 (B1) tendrá plan propio.
Plan detallado de referencia: docs/analisis-2026-12-17-app-completa.md (sección 6, «Mapa de arreglos»; los números 0.1, 1.3… son los de ese mapa). Investigación previa: reports/Mejoras app italiano contrastivo.md.

## Preguntas para el usuario
- T1 · ¿Inicias sesión en tiktok.com en tu Chrome para que pueda ver videos? · Sin sesión TikTok no carga; hoy su cobertura es cero.
- T2 · Respondida 2026-12-17: sí a Whisper (medido antes) y sí a volver a publicar el Worker.

## Decisiones ya tomadas (2026-12-16)
- Entran las 21 mejoras del informe y lo nuevo del diagnóstico.
- A1 y A2 se reabren a propósito cuando una tarea lo pida; la huella se actualiza con la razón escrita.
- No habrá hablante nativo; todo italiano nuevo nace `needs_review`, pasa por dos revisores IA independientes y se declara.
- Common Voice: los 10 clips se quedan y se publican (decisión del usuario tras ver el aviso de licencia).
- Cambios de pantalla: maqueta a 375 px y visto bueno antes de construir. Lo demás avanza sin aprobación tarea por tarea.
- `git push` al cerrar cada fase con pruebas en verde.
- Español de las traducciones: neutro latinoamericano («ustedes» es correcto; no se cambia).

## Tareas
Las fases 2 a 5 se dividen en tareas propias al empezarlas, siguiendo el mapa del diagnóstico.

| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 0.1 | Registro de respuestas por ejercicio (ítem, código, acierto, primer intento, tiempo) y exportación | web/src/state/store.ts, attempts.ts, backup.ts, web/src/ui/ItemRunner.tsx | - | no | prueba web: una respuesta crea un registro; una copia de seguridad antigua se restaura | hecha | campo `answers` en el día (sin subir la versión de la copia); pruebas web; 36e6246 |
| 0.2 | Pruebas que no dependan de conteos exactos del contenido | web/src/**/ruta.test.ts, hitoA2.test.ts, tests/py/test_cobertura_a2.py, test_course.py, test_calque_pairs.py | - | sí | las suites pasan; un cambio de contenido que respeta la regla no las rompe | pendiente | se hace al empezar la fase 2: el contenido de la fase 1 no rompió ninguna prueba |
| 0.3 | Que las pruebas de Python bloqueen la publicación | .github/workflows/pages.yml | - | sí | el trabajo de publicación declara `needs` del de pruebas | hecha | `deploy` necesita `build` y `pytest`; pytest ya pasaba en GitHub; 0aa4430. Se confirma en el primer push |
| 0.4 | Validar el contenido con el esquema al cargar en modo desarrollo | web/src/content/load.ts | - | sí | `npm --prefix web test` | pendiente |  |
| 0.5 | Documentar qué congela la huella de A1 y regenerarla con un comando | tests/py/test_a1_congelado.py, scripts/ | - | sí | `pytest tests/py/test_a1_congelado.py` | hecha | `scripts/huella_a1.py "razón"` (dice qué congela y exige la razón) y `scripts/regenerar.sh` (export, capsules, readings, tts, pares); 918e19a |
| 0.6 | Línea base medida: script que reporta todas las cifras del diagnóstico | scripts/medir_ejercicios.py, docs/ | - | sí | el script reproduce: 28,2 % y 73,1 % (2 opciones), 6 % y 26 % (calcos), 89 % (ordenar), 99,1 % (huecos), 46/42/11 (lecturas) | hecha | `scripts/medir_ejercicios.py` reproduce 28,2/73,1, calcos, 99 % huecos, ~89 % ordenar y 46/42/11; 0aa4430 |
| 1.1 | Pistas de hueco sin la respuesta | pipeline/exercises/items.py (`build_cloze`), tests/py/test_items.py | 0.6 | no | pistas con la respuesta: de 359 a 0 | hecha | se descartan (no se enmascara la pista: quedaría sin respuesta posible); 269 → 0; 1ff9ab2 |
| 1.2 | Huecos aceptan variantes revisadas (par «Ciao»/«Salve») | pipeline/exercises/items.py, web/src/ui/items/Cloze.tsx | 1.1 | no | % con una sola respuesta baja de 99,1 %; el par acepta ambas | hecha | una sola respuesta: A1 99,8 → 90,6 %, A2 97,7 → 81,8 %; Ciao/Salve se aceptan; 1ff9ab2 |
| 1.3 | Barajar las opciones de las lecturas con semilla | pipeline/exercises/readings.py | 0.6 | sí | posición de la correcta ≈ tercios (antes 46/42/11 y 46/40/15) | hecha | posición 46/42/11 → 36/34/31 (A1) y 35/33/32 (A2); 38e6d4a |
| 1.4 | Ordenar palabras sin mayúscula ni punto delatores; comparación normalizada | pipeline/exercises/items.py, web/src/ui/items/Reorder.tsx | 1.2 | no | resolubles por forma: de 89 % a 0 % | hecha | 91,5 % y 85,6 % → 0 %; captura a 375 px vista; 1ff9ab2 |
| 1.5 | Ordenar: aceptar los otros órdenes válidos o descartar el ítem | pipeline/exercises/items.py (`build_reorder`) | 1.4 | no | 0 ítems con otro orden válido sin variante | hecha | 23 ejercicios aceptan otro orden atestiguado; queda el botón «Mi orden también es correcto»; 1ff9ab2 |
| 1.6 | Descartar opciones falsas que son italiano válido (83 de imperativo + 42) | pipeline/exercises/calques.py, vocab.py, items.py | 1.2 | no | 0 opciones falsas que existan como frase del corpus; `it_choice_s_1281042_ERR_IMPERATIVO_NEG` corregido o retirado | hecha | con el español a la vista el ejercicio sí se decide: se corrigió la consigna y la explicación falsa («no existe»); 63657da |
| 1.7 | Mezclar tipos del mismo punto y no repetir frase antes de 8 ejercicios | web/src/state/steps.ts | - | sí | simulación de sesión: repeticiones cercanas de 25 % a 0 % | hecha | medido: solo 0,8 % de las frases se repite en una tanda y 1 par a menos de 8 ejercicios; no hizo falta cambiar nada |
| 1.8 | Quitar lenguaje interno de las fichas | content/, schemas/data/course.json | - | sí | «Qué practicas aquí» 33 → 0; «Válido y no es error» 23 → 0; referencias tipo «g13» → 0 | hecha | 6 notas internas y el rótulo «Área temática PLIDA» fuera, también en la fuente; commit «Fichas: fuera las notas internas» |
| 1.9 | Preguntas de lectura con personas que no están en el texto (67) | content/readings/, scripts/autorales.py | 1.3 | no | script: 0 personas ausentes; dos revisores IA | hecha | falso positivo del diagnóstico: los nombres son los hablantes del diálogo (campo `speaker`); con ellos queda 1 caso y es válido (Turín/Torino) |
| 1.10 | «Leer más» filtra por nivel real | web/src/ui/LeerMasScreen.tsx | - | sí | prueba web: una lectura A2 no sale en la lista A1 | hecha | lista por nivel y luego por largo; b5e8ad9 |
| 1.11 | Fallos de pantalla: texto roto en Hoy, barra y resumen que no cuadran, etapas de la Ruta que no abren | web/src/ui/TodayScreen.tsx:44, ItemRunner.tsx, ModuleStepScreen.tsx, RouteScreen.tsx | - | sí | pruebas web; capturas a 375 px | hecha | texto de Hoy, contador «Repaso 1 / n», etapas cerradas con su motivo; 98ee03f, 43878eb |
| 1.12 | Etiquetas honestas de voz («voluntario, no verificado como nativo») | web/src/ui/, web/public/audio/ATTRIBUZIONI-voz-humana.md | - | sí | búsqueda de «nativo» solo en frases de declaración | hecha | la app ya declaraba que NM1 y Common Voice no están verificados como nativos; sin cambio |
| 1.13 | Exportar solo los ejercicios que la ruta muestra | pipeline/exercises/capsules.py (`build_pack`) | 1.6 | no | baja el tamaño del export; la ruta no cambia | pendiente | baja prioridad (solo peso) |
| 1.14 | Segundo intento inmediato al fallar, antes de mandar el ejercicio al final | web/src/ui/ItemRunner.tsx, items/Cloze.tsx | 1.11 | no | prueba web; maqueta | hecha | pista (inicial y letras) y segundo intento en huecos; captura vista; 98ee03f |
| 1.15 | Cierre de la fase 1: medir de nuevo, registro, `git push` | scripts/medir_ejercicios.py, CONTINUIDAD.md | 1.1–1.14 | no | tabla antes/después; pytest, web, typecheck y build en verde | hecha | medición repetida, registro en CONTINUIDAD (67), push 429b2ac con la publicación en verde |
| F.1 | «Italiano real» en Hoy propone un recurso concreto por nivel y día; 5 recursos nuevos verificados | web/public/content/library.json, web/src/state/library.ts, dayplan.ts, LibraryScreen.tsx | 1.15 | sí | pruebas web; captura a 375 px | hecha, sin probar | 1885 pruebas web; captura vista; falta iPhone. A1 solo tiene 3 recursos de escucha (2 explican en inglés); 2e698f6 |
| F.2 | «Para hablar con tu pareja»: misiones opcionales por módulo y corrección anotada al repaso | web/src/ui/PartnerTalk.tsx, ModuleScreen.tsx, state/modules.ts, progress.ts | 1.15 | sí | pruebas web; captura a 375 px | hecha, sin probar | 1889 pruebas web; captura vista; falta iPhone; 9682c1d |
| F.3 | Guía de la semana en Progreso (cuánto de cada cosa, con tus minutos reales) | web/src/ui/WeekCard.tsx, ProgressScreen | F.1 | no | maqueta aprobada por el usuario | pendiente | ya existe «Tu semana» con minutos reales por hebra; falta decidir qué añade la guía (necesita maqueta) |
| 2 | Fase 2: ejercicios que enseñan (3 opciones, calcos reales, cápsulas con respuesta escrita, tipos nuevos, alineación ficha–ejercicio, prerrequisitos, espiral, contenidos ausentes, progresión por gramática, fichas corregidas) | pipeline/exercises/, schemas/, content/, web/src/ui/items/ | fase 1 | no | mapa 2.1–2.19, cada uno con su medición | en curso | tareas 2.1–2.19 abajo: 13 hechas (4 sin cambios o sin probar en iPhone), 4 parciales (2.2, 2.5, 2.19 y lo no hecho de 2.7 y 2.11), 2.9 pendiente; reabre A1 y A2 a propósito; varias pantallas con maqueta |
| 3 | Fase 3: hablar y escuchar (medir Whisper antes de activarlo, dictado parcial, escucha larga con preguntas, recuerdo oral, tiempo mínimo sin salto, medidor de pausas, rúbrica) | web/src/ui/SpeakingScreen.tsx, TalkRun.tsx, DictationItem.tsx, worker/, pipeline/tts/ | fase 1, T2 | no | mapa 3.1–3.14 | pendiente | casi todo necesita maqueta y prueba en el iPhone |
| 4 | Fase 4: italiano real (Wikinotizie y Wikipedia con cobertura medida, libros abiertos A2 con licencia leída, audio M-AILABS y MLS, revisar lecturas y traducciones de IA, italiano hablado) | pipeline/, content/readings/, web/public/audio/ | fase 1 | no | mapa 4.1–4.10 | pendiente | absorbe la tarea 7 del plan «to be» |
| 5 | Fase 5: corrección, repaso adaptativo y medición (detector con género y ortografía, protocolo de IA, repaso que califica por tipo, ciclo error → práctica, cognados sin ventaja, prueba diferida más larga, progreso comprobado) | web/src/writing/detect.ts, web/src/state/srs.ts, session.ts, ReviewScreen.tsx, worker/ | 0.1 | no | mapa 5.1–5.13 | pendiente | absorbe la tarea 5 del plan «to be» (conectores) dentro de 2.9 |
| 6 | Fase 6: B1 con textos reales | — | fases 1–5 en uso | no | plan propio | pendiente | |

## Fase 2: tareas (dividida el 2026-12-17 según el mapa)
Medición de referencia: `scripts/medir_ejercicios.py`. Las tareas con «maqueta» esperan visto bueno antes de tocar la pantalla.

| # | Tarea | Depende de | Estado | Nota |
|---|-------|------------|--------|------|
| 2.1 | Tercera opción en calcos (otro error real de la misma frase) | - | hecha | 44df40c y 844355c (sonidos: otra grafía imposible; palabritas a la española; «Vivo en Roma»). Elegir con 2 opciones: A1 28,2 → 12,0 %; A2 73,1 → 38,0 %. No medido: el azar en el examen de hito |
| 2.2 | Calcos reales: falsos amigos y género | - | parcial | 2c1bc08: «¿qué significa?» ofrece la trampa del falso amigo (25 palabras, 118 preguntas, `pipeline/vocab/trampas.json`) y la correcta ya no trae la aclaración que la delataba. «Otra palabra»: A1 72,7 → 68,9 %, A2 37,5 → 32,0 %; calco real: A1 8,2 → 10,3 %, A2 31,1 → 37,9 %. Falta: generadores de calco para los códigos sin generador y el calco de género |
| 2.3 | Cápsulas con respuesta escrita | - | hecha, sin cambios | Ya existía y el diagnóstico contó el JSON exportado: al abrir la cápsula, 3 de sus 6 ejercicios se piden escribiendo la frase entera (`withProduction`, con prueba sobre las 107 cápsulas). Desde a9d903c uno de esos es «corrige el error» |
| 2.4 | Distractores de otras fichas | 2.1 | hecha, sin probar | c49b02b: «¿Qué significa?» pregunta por frases de la unidad no mostradas en «Fíjate», con falsas tampoco mostradas. Pruebas web; captura a 375 px. Falta iPhone |
| 2.5 | Tipos nuevos: corregir, transformar, emparejar | - | parcial, sin probar | a9d903c: «corrige el error» (la frase con el error típico tachada; se escribe bien) en las cápsulas de gramática. Pruebas web; captura a 375 px. No hechos: transformar y emparejar. Falta iPhone |
| 2.6 | Alineación ficha–ítem (11 unidades) | - | hecha | 0731f78: sonidos sin «ordenar palabras»; la palabra falsa de vocabulario sale de la lista de la unidad (fuera de lista 261 → 14 de 3.510) y cabe tras el apóstrofo (ya no «l'francese»). Regla automática: `tests/py/test_alineacion.py`. No revisadas una a una u23, u33, u57, u29 |
| 2.7 | Prerrequisitos (stare, imperfetto, imperativo de Lei) | - | hecha | Partida 501c05e. La ficha de u72 da el presente de stare; la de u57 declara «giri / vada» como fórmula de usted (A2); fuera de u01 dos frases en imperfetto. Prueba `tests/py/test_prerrequisitos.py`. u76 no tenía imperfetto en sus frases (medido). No hecho: adelantar el passato prossimo (D-3, opinión IA). 7eb224a |
| 2.8 | Espiral de repaso | 2.7 | hecha, sin cambios | Comprobado en código: el repaso espaciado crea una tarjeta por punto (`closeCapsule`, `reviewQueue` en `web/src/state/session.ts`) y lo trae cada día; el cierre mezcla 4 frases de los dos módulos anteriores (b1619e0). El diagnóstico no lo contaba. No se añaden ítems de repaso dentro de las unidades |
| 2.9 | Contenidos ausentes (partitivo, ci/ne, neanche…) | 2.7 | pendiente | Se deja para el final de la fase. El partitivo no está en el programa oficial de A1 ni A2; neanche/nemmeno (g45) tiene 273 candidatas de Tatoeba sin revisar |
| 2.10 | Sílabo con unidad (requisitos «covered» sin unidad) | 2.9 | hecha, sin cambios | Falso positivo del diagnóstico: los 18 (A1) y 39 (A2) requisitos sin unidad se apoyan en lecturas, juegos de rol y tareas obligatorias; ninguno queda sin referencia y `test_lo_cubierto_se_apoya_en_algo_obligatorio_de_la_ruta` lo exige |
| 2.11 | Progresión por gramática (no por longitud) | - | hecha | Partida 64460b6. `pipeline/exercises/difficulty.py` (carga gramatical). Correlación posición-largo en la práctica, media por unidad: A1 0,92 → 0,70; A2 0,89 → 0,60. No hecho: reestimar el nivel de cada frase con criterio gramatical (D-6). 501c05e |
| 2.12 | Filtro B1 en A1 y nombres | - | hecha | Partida b4eecb2. A1: presente de subjuntivo 5 frases → 0; Tom/Mary 139 → 30 frases (4,8 % → 1,1 %). u01 recibió 8 frases de Tatoeba auditadas por IA (`content/audits/2026-12-17-u01-relleno.json`) con audio. 64460b6 |
| 2.13 | Consigna de elegir con el punto gramatical | - | hecha, sin probar | 6c3eded: «¿Cuál es la frase correcta en italiano? Fíjate en el posesivo.» (56 códigos, `pipeline/exercises/focus.py`); nombra el área, no la regla. Captura a 375 px. Falta iPhone |
| 2.14 | Lecturas: opciones de la misma longitud (705 preguntas) | - | hecha | 4178eca: 111 preguntas con las dos falsas reescritas (`content/readings_opciones.json`). La correcta es la más larga: A1 46,2 → 30,5 %; A2 43,2 → 27,4 % (azar 33 %). Redacción y dos revisiones por IA, sin nativo. 29 con dudas quedaron como estaban; 12 preguntas con la correcta dudosa en `docs/dudas-lecturas-2026-12-17.md` |
| 2.15 | Traducción solo después de responder | - | hecha, sin probar | f96f770: si las falsas son errores de forma, la traducción aparece al responder; si alguna es italiano válido con otro sentido, se muestra desde el principio. Pruebas web; captura a 375 px. Falta iPhone |
| 2.16 | Corrección de fichas (14 imprecisiones) | - | hecha | fc109dd. Comprobado el 2026-12-17 leyendo cada ficha: E-3 a E-16 ya no están. No hecho: reescribir las fichas de vocabulario como contraste (E-2) ni revisar «Buongiorno, tu sei Ana?» (E-18). Sin nativo |
| 2.17 | Cierre con 20 frases y mezcla de módulos | - | hecha | b1619e0 y 6877579: 20 frases en 16 de 22 módulos (también el primero de cada nivel); 19 en los de 3 cápsulas y 14 en los de 2, porque el Cierre no usa frases ya escritas en la prueba de la cápsula |
| 2.18 | Entrada con una pregunta de escribir | - | hecha, sin probar | 3a2351e y 5362575: la última pregunta que el texto responde con una frase se contesta escribiendo; se compara con esa frase, con avisos del detector, y el alumno marca si dijo lo mismo. Se cambió una pregunta, no dos. Captura a 375 px. Falta iPhone |
| 2.19 | Condicional y escritura de A2 | - | parcial | eeecf0b: las 7 unidades de «solo reconocer» ya no piden escribir (ni la frase, ni el hueco, ni en la cápsula). No hecho: tarea de escritura con un mensaje que responder (I-5) ni condicional productivo |

## Fases 3 a 5: tareas (dividida el 2026-12-17 según el mapa)
| # | Tarea | Estado | Nota |
|---|-------|--------|------|
| 3.1 | Medidor de pausas y voz | hecha, sin probar | 69e3e43: tras cada ronda del 4/3/2, segundos hablados y pausas de 1 s o más, medidos en el teléfono sin enviar el audio. Falta línea base de 3 repeticiones en el iPhone |
| 3.2 | Tiempo mínimo y sin salto en el 4/3/2 y tareas orales | hecha, sin probar | fe6b5c6: el 4/3/2 no cierra antes de la mitad; «Ver cómo se dice» tras grabar; la tarea oral suma solo el tiempo grabado. Falta iPhone |
| 3.3 | Recuerdo oral (decir la frase antes de oír la respuesta) | hecha | Ya existía en los juegos de rol («Tu turno: di en italiano» con el español a la vista); desde fe6b5c6 el modelo aparece solo después de grabar. No hecho: prueba diferida oral a 3–7 días |
| 3.4 | Rúbrica de 3 criterios | hecha, sin probar | d061ffd: rúbrica de 3 criterios (sabía qué decir, en italiano, me entenderían) en la tarea oral |
| 3.5 | Interlocutor con respuestas variables (PLIDA parte 2) | pendiente | maqueta; contenido nuevo |
| 3.6 | Escucha larga de 2–4 min con 6–10 preguntas | pendiente | contenido; audio sin escuchar |
| 3.7 | Fluidez con una pregunta por pasada | hecha | 380e136: pregunta de comprensión al terminar cada pasada; la siguiente espera la respuesta; sin audio se avanza leyendo |
| 3.8 | Dictado parcial (una de cada tres palabras en blanco) | hecha, sin probar | 349a5fc: en la práctica, uno de cada dos dictados deja en blanco una de cada tres palabras; en pruebas, completo. Falta medir aciertos frente al completo |
| 3.9 | Escucha con distractores de sonido | hecha | 5a6dc80: en escucha de vocabulario, la tercera opción es la misma palabra mal escrita según suena (265 A1, 68 A2). Pares mínimos de «Entrena el oído» siguen con 2 opciones |
| 3.10 | Acento visible en la palabra | hecha, sin probar | e4c2a43: sílaba tónica en mayúsculas en cada opción (decisión del usuario: «lo mejor para aprender»); se sigue eligiendo por el oído |
| 3.11 | Whisper: medir antes de activar | hecha, sin probar | Decisión del usuario 2026-12-17: sí. Medido antes (docs/whisper-medicion-2026-12-17.md): humana 93 %, sintética 96,7 %, conserva errores 22/30 (no ve «a le»/«alle»). 038b5c1: «Ver lo que dije» en juegos de rol, apagado por defecto. Worker publicado (versión 223dcb49). Falta probar con tu voz en el iPhone |
| 3.12 | Audio por módulo sin conexión | hecha, sin probar | 6f575e3: «Bajar el audio de este módulo (≈ N MB)» en la pantalla del módulo. Falta probar sin conexión en el iPhone |
| 3.13 | Shadowing (repetir a la vez que el audio) | hecha | 19229f6: la 2.ª pasada de Fluidez es de sombreo (decir el texto a la vez que la voz). Versión mínima |
| 3.14 | Guardar la grabación en el dispositivo, con permiso | hecha, sin probar | 439c5a2: «Guardar mi grabación» descarga el audio al teléfono con la fecha, en la tarea oral y en el 4/3/2 |
| 4.1 | Libros abiertos A2 como lecturas reales (licencia leída) | pendiente | hay que leer cada licencia antes de enlazar |
| 4.2 | Wikinotizie y Wikipedia A2–B1 con cobertura medida | pendiente | licencias CC BY-SA a verificar |
| 4.3 | Revisión IA de las 109 lecturas de IA (correcto, natural, nivel) | pendiente | muestra para que la revises tú |
| 4.4 | Revisar 2.968 traducciones de A2 y 91 frases con pronombre de más | pendiente | muestra de 50 para tu revisión |
| 4.5 | Italiano hablado y errores típicos de los creadores (fichas) | pendiente | no copiar guiones de vídeos |
| 4.6 | Vocabulario por lema con KELLY | pendiente |  |
| 4.7 | Vocabulario como contraste con el español (12 cápsulas) | pendiente |  |
| 4.8 | Series cerradas y temas repetidos | pendiente | cambia A1 si se hace allí |
| 4.9 | Idioma de explicación en la Biblioteca | pendiente | maqueta |
| 4.10 | Fichas de cognados y muletillas | pendiente |  |
| 5.1 | Corrección con IA con protocolo | hecha | 80aee18 y de30d69: «La IA ve N posibles errores» con aviso de que se equivoca (1 de cada 3 correctas en la medición). La autocorrección previa y el tope de 3 ya existían |
| 5.2 | Reglas de género y ortografía en el detector | hecha | 9f11055: «uno amico» y palabras españolas (cansato…); 3 de los 4 errores de R1 detectados; «Qual'è» sin código en el catálogo. Mensaje sin avisos: «Revisión limitada: no te puedo decir si está bien» |
| 5.3 | Escritura con frase concreta | hecha, sin cambios | Comprobado: las 22 consignas de escritura piden un texto concreto (pedido, mensaje, e-mail…). Corregir con IA ya disponible. La tarea de responder a un mensaje (I-5) sigue en 2.19 |
| 5.4 | Repaso por tipo y producción | hecha | beb60a6: elegir u ordenar bien = Difícil (2), escribir bien = Bien (3); escritura en una de cada dos repeticiones |
| 5.5 | Ciclo error–práctica con los 2 códigos más flojos | hecha, sin probar | aec1ae2: el refuerzo usa los 2 temas más flojos y escribe uno de cada dos ejercicios |
| 5.6 | Frases practicadas entran al repaso espaciado | hecha | 4e9b3ef: el repaso trae primero los ejercicios fallados en 14 días y no vueltos a acertar (registro 0.1) |
| 5.7 | Cognados sin ventaja hasta medir | hecha | 2fdf5b1: calibration.json neutro y pruebas actualizadas |
| 5.8 | Tope de vencidas sin mostrar el total | hecha, sin probar | eb15d62: Hoy dice «Hay repaso pendiente», sin cifra; prueba en `ui.test.tsx`. Falta captura y iPhone |
| 5.9 | Prueba diferida de 20–30 frases | hecha | 021f0d8: 20 frases; el tope de 30 queda por decidir |
| 5.10 | Progreso separa «marcado» de «comprobado» | hecha, sin probar | 034c9bc: «Ya sabes hacer» cuenta solo lo comprobado con la prueba de cierre; lo marcado y lo saltado van aparte |
| 5.11 | Worker: corrección completa, límite por hora, registro sin datos personales | hecha | cc31f0c: replaceAll, límite 20/min (Workers no admite ventana de una hora), registro sin texto. Publicado (223dcb49); comprobado 401 sin clave y 403 de otro origen |
| 5.12 | Examen oficial de muestra CILS A1 | bloqueada | lo hace el usuario en el Mac y anota la nota |
| 5.13 | Actualizar FSRS 6.0.1 con prueba comparativa | hecha | a017bff: 8 secuencias, intervalos idénticos en 6.0.0 y 6.0.1; actualizado |

Fase 6 (B1) tiene plan propio y no se empieza en este encargo.

## Registro
- 2026-12-16 23:30 · Plan creado tras la investigación (`reports/Mejoras app italiano contrastivo.md`) y el diagnóstico (`docs/analisis-2026-12-17-app-completa.md`, 121 problemas: 4 críticos, 34 altos). Reemplaza al plan «to be» (queda pausado, con sus tareas 5 y 7 absorbidas aquí). Decisiones del usuario arriba. Pendiente de la investigación: Reddit (en curso al crear el plan) y TikTok (T1).
- 2026-12-17 00:30 · Fases 0 y 1 hechas salvo 0.2, 0.4, 0.5 y 1.13 (pendientes, no bloquean). pytest 1589, web 1879, typecheck en verde. Decisión del usuario: ejecutar todo el plan e integrar recursos externos y la conversación con su pareja (opcional, no medible) en la app.
- 2026-12-17 02:00 · Parte F: propuesta diaria de «Italiano real» y misiones de conversación con la pareja, hechas y sin probar en el iPhone. Language Transfer se enlaza en /italian (la dirección «complete-italian» no existe).
- 2026-12-17 · Retomado. Commit c2dce1b (detector: género y estar con estado) con pruebas en verde. Los commits 021f0d8, b1619e0, fc109dd y 44df40c, que no estaban aquí, se registran como parciales de la fase 2 (2.1, 2.16, 2.17). Fase 2 dividida en tareas (sección «Fase 2: tareas»). Pendiente: maquetas de 2.3, 2.5, 2.13 y 2.15; decisión sobre 2.7, 2.11 y 2.12.
- 2026-12-17 · Plan de la fase 2 aprobado por el usuario: solo la fase 2; las pantallas las decide Claude y muestra capturas al final; A1 y A2 se reabren. Bloque 1 (contenido y orden): 2.12, 2.11, 2.7 hechas; 2.10 y 2.8 comprobadas sin cambios; 2.9 al final. Se instaló `lame` con Homebrew (lo pide el audio). Respaldo de la base: `data/work/authoring.pre-fase2.db`.
- 2026-12-17 · Bloques 2 y 3 de la fase 2. Hechas: 2.1, 2.4, 2.6, 2.13, 2.14, 2.15, 2.16, 2.17, 2.18; parciales: 2.2, 2.5, 2.19; 2.3 ya existía; 2.9 pendiente. pytest 1.613, web 2.127, typecheck y build (precaché 13,49 MB) en verde. Capturas a 375 px en `data/work/capturas/fase2-*.png`. Dos commits (eeecf0b, 3a2351e) entraron antes de terminar la suite por un encadenado mal hecho; se comprobaron después (el segundo necesitó 5362575). No se hizo `git push`: la fase no está cerrada.
- 2026-12-17 · Fases 3 a 5 divididas en 42 tareas. Hechas: 5.7 (2fdf5b1) y 5.9 (021f0d8). Bloqueadas por decisiones tuyas: 3.11 (Whisper, T2), 5.1 y 5.11 (cambian el Worker ya publicado), 5.12 (examen oficial). El resto queda pendiente.
- 2026-12-17 · Pasada de tareas sin bloqueo: 5.8 hecha (eb15d62). Quedan pendientes las demás de las fases 3 a 5 sin bloqueo.
- 2026-12-17 · Decisiones del usuario: Whisper sí, publicar el Worker sí, acento «lo mejor para aprender». Hechas 3.2, 3.8, 3.10, 3.11, 5.1, 5.2, 5.4, 5.5, 5.6, 5.11, 5.13. Se instaló wrangler 4.171.0 con npx para publicar.
- 2026-12-17 · Hechas 3.1, 3.3, 3.4, 3.7, 3.9, 3.12, 3.13, 3.14, 5.3 y 5.10. Quedan de la fase 3: 3.5 y 3.6 (contenido nuevo).
