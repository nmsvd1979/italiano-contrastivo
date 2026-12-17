# Plan: mejoras de aprendizaje (que la app enseñe y compruebe)
Estado: activo
Última actualización: 2026-12-17 (fase 2 en curso)
Objetivo: aplicar por fases los arreglos del diagnóstico para que la app enseñe a hablar, entender y escribir italiano y compruebe lo aprendido.
Terminado cuando: las fases 0 a 5 están «hecha» o «hecha, sin probar» con su comprobación y su commit; `pytest` (sin `realdata`), `npm --prefix web test`, typecheck y build pasan; cada fase tiene su entrada en CONTINUIDAD.md. La fase 6 (B1) tendrá plan propio.
Plan detallado de referencia: docs/analisis-2026-12-17-app-completa.md (sección 6, «Mapa de arreglos»; los números 0.1, 1.3… son los de ese mapa). Investigación previa: reports/Mejoras app italiano contrastivo.md.

## Preguntas para el usuario
- T1 · ¿Inicias sesión en tiktok.com en tu Chrome para que pueda ver videos? · Sin sesión TikTok no carga; hoy su cobertura es cero.
- T2 · Whisper (tarea de la fase 3): al activarlo, tu voz saldría del teléfono hacia tu Worker de Cloudflare para transcribirla. ¿Lo aceptas si antes se mide que entiende bien el italiano? · Hoy la app dice «el audio no sale de tu teléfono».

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
| 2 | Fase 2: ejercicios que enseñan (3 opciones, calcos reales, cápsulas con respuesta escrita, tipos nuevos, alineación ficha–ejercicio, prerrequisitos, espiral, contenidos ausentes, progresión por gramática, fichas corregidas) | pipeline/exercises/, schemas/, content/, web/src/ui/items/ | fase 1 | no | mapa 2.1–2.19, cada uno con su medición | en curso | tareas 2.1–2.19 abajo; 2.1, 2.16 y 2.17 parciales; reabre A1 y A2 a propósito; varias pantallas con maqueta |
| 3 | Fase 3: hablar y escuchar (medir Whisper antes de activarlo, dictado parcial, escucha larga con preguntas, recuerdo oral, tiempo mínimo sin salto, medidor de pausas, rúbrica) | web/src/ui/SpeakingScreen.tsx, TalkRun.tsx, DictationItem.tsx, worker/, pipeline/tts/ | fase 1, T2 | no | mapa 3.1–3.14 | pendiente | casi todo necesita maqueta y prueba en el iPhone |
| 4 | Fase 4: italiano real (Wikinotizie y Wikipedia con cobertura medida, libros abiertos A2 con licencia leída, audio M-AILABS y MLS, revisar lecturas y traducciones de IA, italiano hablado) | pipeline/, content/readings/, web/public/audio/ | fase 1 | no | mapa 4.1–4.10 | pendiente | absorbe la tarea 7 del plan «to be» |
| 5 | Fase 5: corrección, repaso adaptativo y medición (detector con género y ortografía, protocolo de IA, repaso que califica por tipo, ciclo error → práctica, cognados sin ventaja, prueba diferida más larga, progreso comprobado) | web/src/writing/detect.ts, web/src/state/srs.ts, session.ts, ReviewScreen.tsx, worker/ | 0.1 | no | mapa 5.1–5.13 | pendiente | absorbe la tarea 5 del plan «to be» (conectores) dentro de 2.9 |
| 6 | Fase 6: B1 con textos reales | — | fases 1–5 en uso | no | plan propio | pendiente | |

## Fase 2: tareas (dividida el 2026-12-17 según el mapa)
Medición de referencia: `scripts/medir_ejercicios.py`. Las tareas con «maqueta» esperan visto bueno antes de tocar la pantalla.

| # | Tarea | Depende de | Estado | Nota |
|---|-------|------------|--------|------|
| 2.1 | Tercera opción en calcos (otro error real de la misma frase) | - | parcial | 44df40c: elegir con 2 opciones A1 28,2 → 20,8 %, A2 73,1 → 44,2 %. Falta el azar del hito |
| 2.2 | Calcos reales: falsos amigos y género | - | pendiente (investigada) | Línea base 2026-12-17 (`medir_ejercicios.py`): A1 «otra palabra» 72,7 %, calco real 8,2 %; A2 «otra palabra» 37,5 %, calco real 31,1 %. Solo 14 de los 33 falsos amigos están en temas de vocabulario, así que usarlos como distractor mueve poco la cifra. Hace falta generar calcos para los 18 códigos sin generador (`calques.py`, `calques_a2.py`); es tarea de varias sesiones |
| 2.3 | Cápsulas con respuesta escrita | - | pendiente | maqueta |
| 2.4 | Distractores de otras fichas | 2.1 | pendiente | |
| 2.5 | Tipos nuevos: corregir, transformar, emparejar | - | pendiente | maqueta |
| 2.6 | Alineación ficha–ítem (11 unidades) | - | pendiente | |
| 2.7 | Prerrequisitos (stare, imperfetto, imperativo de Lei) | - | hecha | Partida 501c05e. La ficha de u72 da el presente de stare; la de u57 declara «giri / vada» como fórmula de usted (A2); fuera de u01 dos frases en imperfetto. Prueba `tests/py/test_prerrequisitos.py`. u76 no tenía imperfetto en sus frases (medido). No hecho: adelantar el passato prossimo (D-3, opinión IA). 7eb224a |
| 2.8 | Espiral de repaso | 2.7 | hecha, sin cambios | Comprobado en código: el repaso espaciado crea una tarjeta por punto (`closeCapsule`, `reviewQueue` en `web/src/state/session.ts`) y lo trae cada día; el cierre mezcla 4 frases de los dos módulos anteriores (b1619e0). El diagnóstico no lo contaba. No se añaden ítems de repaso dentro de las unidades |
| 2.9 | Contenidos ausentes (partitivo, ci/ne, neanche…) | 2.7 | pendiente | Se deja para el final de la fase. El partitivo no está en el programa oficial de A1 ni A2; neanche/nemmeno (g45) tiene 273 candidatas de Tatoeba sin revisar |
| 2.10 | Sílabo con unidad (requisitos «covered» sin unidad) | 2.9 | hecha, sin cambios | Falso positivo del diagnóstico: los 18 (A1) y 39 (A2) requisitos sin unidad se apoyan en lecturas, juegos de rol y tareas obligatorias; ninguno queda sin referencia y `test_lo_cubierto_se_apoya_en_algo_obligatorio_de_la_ruta` lo exige |
| 2.11 | Progresión por gramática (no por longitud) | - | hecha | Partida 64460b6. `pipeline/exercises/difficulty.py` (carga gramatical). Correlación posición-largo en la práctica, media por unidad: A1 0,92 → 0,70; A2 0,89 → 0,60. No hecho: reestimar el nivel de cada frase con criterio gramatical (D-6). 501c05e |
| 2.12 | Filtro B1 en A1 y nombres | - | hecha | Partida b4eecb2. A1: presente de subjuntivo 5 frases → 0; Tom/Mary 139 → 30 frases (4,8 % → 1,1 %). u01 recibió 8 frases de Tatoeba auditadas por IA (`content/audits/2026-12-17-u01-relleno.json`) con audio. 64460b6 |
| 2.13 | Consigna de elegir con el punto gramatical | - | pendiente | maqueta |
| 2.14 | Lecturas: opciones de la misma longitud (705 preguntas) | - | pendiente | revisión llm-audit, sin nativo |
| 2.15 | Traducción solo después de responder | - | pendiente | maqueta |
| 2.16 | Corrección de fichas (14 imprecisiones) | - | parcial | fc109dd: fichas A2 reescritas y explicaciones corregidas; falta comprobar las 14 |
| 2.17 | Cierre con 20 frases y mezcla de módulos | - | parcial | b1619e0: 16 frases del módulo y 4 de repaso; objetivo 20 |
| 2.18 | Entrada con una pregunta de escribir | - | pendiente | |
| 2.19 | Condicional y escritura de A2 | - | pendiente | |

## Registro
- 2026-12-16 23:30 · Plan creado tras la investigación (`reports/Mejoras app italiano contrastivo.md`) y el diagnóstico (`docs/analisis-2026-12-17-app-completa.md`, 121 problemas: 4 críticos, 34 altos). Reemplaza al plan «to be» (queda pausado, con sus tareas 5 y 7 absorbidas aquí). Decisiones del usuario arriba. Pendiente de la investigación: Reddit (en curso al crear el plan) y TikTok (T1).
- 2026-12-17 00:30 · Fases 0 y 1 hechas salvo 0.2, 0.4, 0.5 y 1.13 (pendientes, no bloquean). pytest 1589, web 1879, typecheck en verde. Decisión del usuario: ejecutar todo el plan e integrar recursos externos y la conversación con su pareja (opcional, no medible) en la app.
- 2026-12-17 02:00 · Parte F: propuesta diaria de «Italiano real» y misiones de conversación con la pareja, hechas y sin probar en el iPhone. Language Transfer se enlaza en /italian (la dirección «complete-italian» no existe).
- 2026-12-17 · Retomado. Commit c2dce1b (detector: género y estar con estado) con pruebas en verde. Los commits 021f0d8, b1619e0, fc109dd y 44df40c, que no estaban aquí, se registran como parciales de la fase 2 (2.1, 2.16, 2.17). Fase 2 dividida en tareas (sección «Fase 2: tareas»). Pendiente: maquetas de 2.3, 2.5, 2.13 y 2.15; decisión sobre 2.7, 2.11 y 2.12.
- 2026-12-17 · Plan de la fase 2 aprobado por el usuario: solo la fase 2; las pantallas las decide Claude y muestra capturas al final; A1 y A2 se reabren. Bloque 1 (contenido y orden): 2.12, 2.11, 2.7 hechas; 2.10 y 2.8 comprobadas sin cambios; 2.9 al final. Se instaló `lame` con Homebrew (lo pide el audio). Respaldo de la base: `data/work/authoring.pre-fase2.db`.
