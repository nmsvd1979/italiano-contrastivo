# Plan: llevar el plan de estudio A1–A2 a la app
Estado: pausado
Última actualización: 2026-12-23
Objetivo: que «Hoy», cada módulo de A1 y A2 y «Con tu pareja» guíen el plan de estudio aprobado, sin perder el progreso guardado.
Terminado cuando: las tareas 0a a 10, 15 y 16 y la 13 están «hecha» o «hecha, sin probar», con comprobación y commit; el usuario hizo la tarea 11 en su iPhone; `pytest`, `npm --prefix web test`, `npm run typecheck` y `npm --prefix web run build` pasan; CONTINUIDAD.md lo registra. Las tareas 12 y 14 son una segunda etapa y no bloquean este cierre. B1 tiene plan propio.
Plan detallado de referencia: docs/plan-de-estudio-a1-a2.md (contenido y minutos) y docs/maquetas/2026-12-22-plan-estudio.html (pantallas aprobadas).

## Reglas de esta construcción
- **Nada se publica a medias.** Un push a `main` publica la app (`.github/workflows/pages.yml`). Los commits quedan locales y se hace un solo push al terminar la tarea 10, con el visto bueno del usuario.
- **El progreso guardado no se toca.** Solo se agregan marcas nuevas y opcionales; una copia de seguridad antigua debe seguir restaurándose.
- **Lo nuevo no bloquea.** Escucha real, video y sesión con la pareja no abren ni cierran módulos. Entrada, lecciones, textos, hablar y escribir, soltura y prueba final siguen siendo la ruta obligatoria.
- **Sin servicios de pago, sin cambios en el Worker y sin copiar audio externo:** solo enlaces.

## Decisiones ya tomadas
- Pantallas aprobadas por el usuario el 2026-12-22: «Hoy», módulo y «Con tu pareja».
- 15, 45 o 75 minutos. La guía diaria pasa de 30 a 45. El tiempo elegido vale solo para ese día; al día siguiente vuelve a 45.
- La pareja participa solo 30 minutos por semana: no graba audios ni revisa textos.
- Los enlaces externos están aceptados; sin internet quedan pendientes.
- «Hoy» deja de mostrar la frase, el anillo y la racha. Los minutos reales siguen en «Progreso».

## Ajustes a la maqueta, encontrados al leer el código
1. **Las correcciones no vuelven «en 2 y en 7 días».** Usan el repaso espaciado de la app, que calcula la fecha. El texto dirá: «Volverán en tu repaso».
2. **«Hoy» conserva lo que la maqueta no dibujó:** aviso de copia de seguridad, error de guardado, «Cómo empezar», examen de nivel, nivel completo, refuerzo y prueba diferida. Refuerzo y prueba diferida ocupan el bloque de lección del día en que tocan, no se suman.
3. **«Semana 1 de 2» es orientativa.** Se cuenta desde el primer paso del módulo; pasado el plazo dice «Semana 3», sin «de 2» ni tono de atraso.
4. **Un bloque de lección no recorta el paso.** Muestra los pasos que caben; si el primero es más largo, se muestra ese con su duración real.
5. **Las preguntas de los audios son generales** (¿quién?, ¿dónde?, ¿qué pasa?). Nadie ha escuchado los audios, así que no se inventan preguntas sobre su contenido ni se califican.
6. **La segunda práctica es opcional con 90 % o más al primer intento.** El 90 % es criterio propio, no medido. Si después falla la prueba de la lección, vuelve a ser obligatoria.

## Preguntas para el usuario
- T8 · ¿Tu pareja puede leer una vez las instrucciones en italiano de los 22 guiones, dentro de una de sus sesiones? · No bloquea. Si no, la app declara que las escribió una IA y que nadie nativo las revisó.

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 0a | Corregir lo que enseña o corrige mal (docs/revision-simulada-a1-a2-2026-12-22.md, «Primero») | fuentes en schemas/data, content, scripts/autorales.py y pipeline/exercises; web/src/ui/WriteScreen.tsx, ModuleStepScreen.tsx | - | no | prueba nueva por cada tipo de falla; volver a medir palabras no mostradas, u84 y órdenes; pruebas completas | hecha | Va antes que las pantallas. Veredictos y textos finales: content/audits/2026-12-22-revision-simulada.json. Hecha 2026-12-22 (33a2faa, 75ea2d0): 0 palabras de prueba sin significado; pruebas en tests/py/test_revision_simulada.py |
| 0b | Corregir lo que confunde o suena mal (mismo informe, «Después») | las mismas fuentes | 0a | no | relectura independiente de cada texto cambiado; pruebas completas | hecha | Dudas a docs/dudas-italiano.md; audio de lo cambiado se regenera. Hecha 2026-12-22: 31 lecturas y diálogos corregidos, 6 frases retiradas, 1 nueva; 2.524 pruebas web y 1.737 de Python pasan. La relectura independiente de lo cambiado se hace en la segunda ronda (tarea 10) |
| 1 | Enlaces por módulo: audios, video, audio para reoír y video de ayuda en español de los 22 módulos, tomados del plan de estudio | web/public/content/listening_links.json (nuevo), web/src/content/load.ts, web/src/content/listeningLinks.test.ts (nuevo) | - | sí | prueba: los 22 módulos existen y tienen escucha; los huecos se declaran (a2m08 no tiene video); ids únicos y https. Aparte, abrir cada enlace y anotar la fecha | hecha | Cargar sin el archivo no debe fallar |
| 2 | Guardar lo nuevo: tiempo elegido hoy, audio oído, sesión con la pareja y resultado «¿Lo lograste?» | web/src/state/store.ts, progress.ts, modules.ts, backup.test.ts | - | no | pruebas: progreso antiguo intacto, copia de ida y vuelta, copia antigua aceptada, y un módulo se completa sin estas marcas | hecha | Campos opcionales; sin cambiar la versión de la base |
| 3 | Segunda práctica opcional | web/src/state/course.ts, progress.ts, web/src/ui/StepScreen.tsx, course.test.ts | 2 | no | pruebas: 90 % la vuelve opcional, 89 % no; fallar la prueba la exige; lecciones ya hechas no cambian | hecha | Es lo que acerca A1 al tiempo real: hoy son unas 62 h y caben unas 40 |
| 4 | Reglas de la semana: qué toca cada día en 15, 45 y 75 min | web/src/state/weekplan.ts (nuevo), weekplan.test.ts (nuevo), targets.ts | 1, 2 | no | pruebas de los 7 días × 3 tiempos: minutos y orden del plan; falta de 1 día; de 2 a 6 días y 7 o más; nada se duplica | hecha | Tras 2 días o más, cero palabras nuevas hasta ponerse al día; tras 7, repaso y repetir la última lección |
| 5 | «Hoy» nuevo | web/src/ui/TodayScreen.tsx, App.tsx, state/dayplan.ts, state/session.ts, styles.css, pruebas de Hoy | 4 | no | pruebas de cada estado del ajuste 2; capturas a 375 px en claro y oscuro | hecha | «Continuar» lleva a la primera fila pendiente. Revisar WeekCard, que usa la guía diaria |
| 6 | Pantalla «Escucha»: enlace, pasos según el día (oír, dictado, repetir encima, reoír), tres preguntas generales y minutos | web/src/ui/ListeningScreen.tsx (nuevo), ListeningScreen.test.tsx (nuevo), App.tsx, kit/TabBar.tsx | 1, 2 | no | pruebas: registrar suma a «Entender» una sola vez y vuelve a su origen; sin conexión lo dice y deja seguir | hecha | Reutiliza la forma de RealScreen |
| 7 | Módulo nuevo: Escucha real, Video y textos, Con tu pareja, ayuda y aviso sin internet | web/src/ui/ModuleScreen.tsx, state/modules.ts, kit/ModuleStrip.tsx, styles.css, pruebas del módulo | 3, 6 | no | pruebas: lo nuevo no bloquea y los módulos completos siguen completos; capturas de un módulo de A1 y otro de A2, claro y oscuro | hecha | Los textos de la app siguen siendo obligatorios; el video no |
| 8 | Guiones de los 22 módulos: situación, imprevisto, cambio y frases de ayuda; una vez al mes, pala/palla | web/public/content/partner_scripts.json (nuevo), web/src/content/partnerScripts.test.ts (nuevo), docs/dudas-italiano.md | - | sí | prueba: 22 guiones completos, 6 partes que suman 30 min, marcados `authored` y `needs_review`; lectura de cada frase contra las palabras del módulo | hecha | Sin género supuesto para ninguna persona. Dudas al documento |
| 9 | «Con tu pareja»: inicio, reloj, hasta 3 correcciones y cierre | web/src/ui/PartnerSession.tsx (nuevo), PartnerSession.test.tsx (nuevo), PartnerTalk.tsx, pareja.test.tsx, App.tsx, kit/TabBar.tsx | 2, 7, 8 | no | pruebas: pausa; pantalla bloqueada y reabierta con la hora correcta; salir no pierde correcciones; máximo 3; tarjetas sin duplicar; se suma el tiempo real | hecha | Reemplaza las misiones actuales sin borrar sus marcas. El reloj se calcula con la hora, no contando segundos |
| 10 | Revisión completa y publicación | CONTINUIDAD.md, CLAUDE.md, este plan | 1 a 9 | no | las cuatro comprobaciones de «Terminado cuando»; recorrido completo a 375 px con progreso vacío y con uno avanzado; push solo con visto bueno | hecha | Publicada el 2026-12-23 con permiso y copia del usuario (250505f); comprobada en línea |
| 11 | Prueba en iPhone: enlaces, volver a la app, reloj con pantalla bloqueada, micrófono y una sesión real | - | 10 | - | la ejecuta el usuario | pendiente | Hasta entonces, «sin probar» |
| 12 | Segunda etapa · Ubicación con escucha y habla | web/src/ui/PlacementScreen.tsx, state/diagnostico.ts | 10 | no | maqueta aprobada antes de construir; pruebas | pendiente | Mientras tanto se usa la semana 0 del plan de estudio, a mano |
| 13 | Vocabulario de A2 por frecuencia | pipeline/vocab, schemas/data/course.json, tests/py | 10 | no | licencia de la lista verificada; conteo de palabras enseñadas (hoy 253, meta 450 o más); `pytest` | hecha | Absorbe 7d del plan 2026-12-20. Commit cfae335 |
| 14 | Segunda etapa · Dobles con voz real y ajuste de la correctora | web/src/ui/OidoScreen.tsx, state/correctionPrompt.ts | 10 | no | cuántos pares tienen grabación humana con licencia válida; pruebas de la correctora | pendiente | Sin grabaciones de la pareja. Antes de tocar la correctora, medir si hace falta: ya limita los errores y puede dudar |
| 15 | Examen A2 confiable: audios, lecturas y dictados distintos por intento; dos textos propios con tiempo; oral no visto antes, valorado por la pareja con pauta | web/src/state/milestone.ts, web/src/ui/MilestoneScreen.tsx, contenido del hito | 0a, 9 | no | pruebas: dos intentos seguidos no comparten material; el oral no usa tareas de los módulos | hecha | Aprobado el 2026-12-22. Commit 236c71c |
| 16 | Aviso antes del examen: audios y sesiones con la pareja pendientes, sin bloquear | web/src/ui/MilestoneScreen.tsx | 2, 15 | no | pruebas con y sin pendientes; siempre se puede entrar | hecha | Aprobado el 2026-12-22. Commit 236c71c |

Orden: 0a → 0b; luego 1, 2 y 8 → 3 → 4 → 5 → 6 → 7 → 9 → 15 → 16 → 13 → 10 → 11. Las tareas 1 y 8 pueden ir a la vez. Si 5 termina antes que 6, sus filas de escucha abren la pantalla actual «Italiano real».

## Qué pasó con las tareas del plan anterior
| Antes | Ahora |
|---|---|
| 1 Comparar con el informe | Hecha fuera de este plan: docs/investigacion-independiente-2026-12-22.md y la comparación entregada al usuario |
| 2 y 6 Escucha real | 1, 6 y 7 |
| 3 Vocabulario de A2 | 13 |
| 4 Sesión con la pareja | 8 y 9 |
| 5 Dobles con grabaciones de la pareja | 14, sin esas grabaciones |
| 7 Correctora IA | 14 |
| 8 Maqueta | Hecha y aprobada |
| 9 iPhone | 11 |

La lectura de A2 con fuente real (7e del plan 2026-12-20) sigue abierta: la escucha real aporta voz humana, pero no cambia los textos.

## Registro
- 2026-12-22 · Aprobado por el usuario el plan en 3 partes: (1) comparar con el informe; (2) ajustar la app con maqueta antes de cambios visuales; (3) probar en iPhone lo que solo él puede probar. Decisiones: conversación semanal con su pareja, que es italiana y habla fluido; enlaces externos bien elegidos y verificados; A1 y A2 antes de B1.
- 2026-12-22 · Plan `planes/2026-12-20-auditoria-cursos-reales-b1.md` pausado: este plan lo reemplaza en lo que toca A1 y A2 (absorbe 7d y 7e). Su tarea de B1 sigue pendiente.
- 2026-12-22 · El usuario aprueba el plan de estudio (docs/plan-de-estudio-a1-a2.md) y precisa que su pareja participa solo 30 min por semana. Quedan respondidas las antiguas T1 y T2 (no) y T3 (enlaces, sí).
- 2026-12-22 · El usuario aprueba las tres pantallas de docs/maquetas/2026-12-22-plan-estudio.html. Se reescribe este plan. Punto de partida: commit fe27041; `npm --prefix web test`: 2.523 pruebas pasan. No se tocó código. Falta su visto bueno para construir.
- 2026-12-22 · Aprobado: revisar con simulaciones, corregir y construir 1 a 10 con commits locales, y repetir las simulaciones; sin publicar. Primera ronda hecha: docs/revision-simulada-a1-a2-2026-12-22.md. La app sola no deja en A2. Se agregan 0a y 0b. Falta decidir el alcance.
- 2026-12-22 · El usuario aprueba el alcance ampliado: examen A2 (15), aviso (16) y vocabulario (13) entran en esta etapa. Se empieza por 0a. Commit de partida fe27041.
- 2026-12-22 21:40 · Tareas 1 a 9 construidas (commits locales, sin publicar). Comprobado: Python 1.737 pasan; web 2.532 pruebas, con 3 que citaban textos antiguos ya corregidas; tipos sin errores; compilación; capturas a 375 px con progreso vacío, de A1 y de A2. Añadido a la maqueta: la traducción de las frases de ayuda en el inicio de la sesión con la pareja. Sin comprobar: iPhone, micrófono, audio de los enlaces y modo oscuro (falta repetir la captura).
- 2026-12-22 · Tareas 15 y 16 (236c71c) y 13 (cfae335) hechas, sin publicar. Examen A2: dos versiones; una prueba comprueba que dos intentos seguidos no comparten frases, dictados, lecturas, audios ni oral (el tercero vuelve a la primera versión, con otras frases). Vocabulario: 500 palabras. `wordfreq` se usó solo para ordenar candidatas: no se copió la lista; 41 palabras quedan sin frase de ejemplo. Comprobado: Python 1.739, web 2.540 y tipos, con una falla de prueba ya corregida.
- 2026-12-22 23:00 · Segunda ronda de simulaciones y verificador: graves corregidos (docs/revision-simulada-a1-a2-2026-12-22.md). Última suite completa: Python 1.739 pasan y 1 falla, corregida después y vuelta a pasar junto a sus pruebas vecinas; web 2.550 pasan; tipos sin errores; compilación y capturas a 375 px bien. Se hallaron y guardaron 289 audios que faltaban en los commits anteriores. Falta que el usuario decida el ritmo (42 semanas anunciadas en los módulos, unas 72 medidas) y dé permiso para publicar.
- 2026-12-23 · El usuario decide mostrar el tiempo real: semanas por módulo de 42 a 73 en total (A1 43, A2 30), según la simulación. Falta su permiso y copia de seguridad para publicar.
- 2026-12-23 · Publicado (250505f) tras un primer intento frenado por el tope de peso sin conexión. Falta la tarea 11 (iPhone, usuario).
- 2026-12-23 10:31 · Pausado: el usuario abre el plan `planes/terminados/2026-12-23-loop-mejor-version.md`. Aquí solo quedan la tarea 11 (iPhone, usuario) y la segunda etapa (12 y 14).
