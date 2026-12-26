# Plan: loop para la mejor versión de la app (A1 y A2)
Estado: terminado
Última actualización: 2026-12-26 10:10
Objetivo: mejorar por rondas qué enseña la app, cómo lo enseña y cómo se ve, hasta que A1 y A2 se aprendan bien y sin fallos.
Terminado cuando: una pasada única por todas las lecciones de A1 y A2 queda corregida y el cierre (batería completa una vez y revisión de pantallas con un solo navegador) no encuentra nada grave; lo importante que aparezca en el cierre se corrige; los menores van a `docs/loop/menores-pendientes.md`; las tres suites, los tipos y la compilación pasan; CONTINUIDAD.md lo registra. (Regla del usuario desde el 2026-12-26; la anterior era: dos rondas seguidas sin graves ni importantes.)
Plan detallado de referencia: ninguno. La vara de medir vivirá en `docs/loop/vara.md` y cada ronda en `docs/loop/ronda-NN.md`.

## Lo que dijo el usuario (2026-12-23)
- Casi no ha usado la app.
- No le convence: el método, no termina de entender la materia, se repite mucho, no es dinámica, hay fallos y la interfaz se ve básica y hecha por encima. Es contenido, forma de enseñar y forma de mostrarlo.
- Libertad total en el diseño: no hace falta aprobar maquetas antes; se muestran capturas de antes y después.
- Sin tope de rondas.

## Reglas de este loop
- **Nada se publica sin permiso.** Un push a `main` publica la app. Los commits quedan locales.
- **El progreso guardado no se toca.** Una copia de seguridad antigua debe seguir restaurándose.
- **Todo gratis.** Sin servicios de pago ni cambios que cuesten dinero.
- **Italiano nuevo:** primero fuente abierta; si lo escribe la IA va en `scripts/autorales.py`, marcado `authored`, con dos auditores y dudas en `docs/dudas-italiano.md`. Nada se presenta como revisado por un nativo.
- **Misma vara en cada ronda.** Las medidas de la ronda 0 no se cambian para que un resultado se vea mejor; si hay que cambiarlas, se anota por qué y se vuelve a medir la base.
- **Quien revisa no sabe qué se cambió.** Los lectores de cada ronda reciben la app, no la lista de arreglos.
- **En lo grande, dos caminos.** Se prueban dos alternativas y se elige con la vara.
- **Límite declarado:** los lectores simulados no son alumnos reales; el uso del usuario vale más.

## Orden
1. Forma de la lección (explicación, repetición, variedad, ritmo), en A1.
2. Diseño completo sobre esa forma.
3. Llevar a A2 lo que funcionó.
Los fallos que impiden avanzar se arreglan en cada ronda.

## Cada ronda (tarea repetida)
1. Medir con la vara: principiante, profesor de italiano y diseñador, independientes.
2. Elegir los problemas que más pesan.
3. Probar dos caminos en lo grande.
4. Construir, correr las tres suites y tomar capturas de antes y después.
5. Commit local, `docs/loop/ronda-NN.md`, línea en el Registro y, si es relevante, CONTINUIDAD.md.

## Preguntas para el usuario
- (vacío)

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 0 | Ronda 0: recorrer A1 como principiante a 375 px, con capturas, y fijar la vara con sus valores de partida | docs/loop/vara.md, docs/loop/ronda-00.md, docs/loop/capturas/ | - | no | la app compilada se recorre de verdad en el navegador; cada medida tiene valor de partida y forma de repetirla | hecha | Partida: faf5948. Comprobado: app compilada recorrida en el navegador por tres lectores; cada medida de la vara tiene valor de partida en docs/loop/ronda-00.md; medida D por programa. Sin comprobar: iPhone y audio |
| 1 | Ronda 1: forma de la lección en A1 (dos caminos, elegir con la vara) y graves 1, 2, 4 y 6 de la ronda 0; antes, arreglar la herramienta de recorrido | web/src/state/steps.ts, course.ts, web/src/ui/StepScreen.tsx y pantallas de pasos; scripts/loop/ | 0 | no | vara medida de nuevo; suites, tipos y compilación | hecha | Partida: 642c9fd. Commits 3912e87, 862c488, 7908915. Medida: 48/42 ejercicios y 26/23 min por lección (antes 106/99 y 51/48). Tres lectores: 3 graves, ver docs/loop/ronda-01.md. Sin comprobar: iPhone y audio |
| 2 | Ronda 2: graves e importantes de la ronda 1, tarjeta de la regla y diseño «Testo a fronte», en A1 y A2 | content/, pipeline/exercises/, web/src/, worker/src/index.js | 1 | no | igual que la ronda 1 | hecha | Partida: 7908915. Commits b773a77 a 2cdbab1. Medida: 2 graves y 14 importantes entre los tres lectores (con repetidos), ver docs/loop/ronda-02.md. Sin comprobar: iPhone y audio |
| 3 | Ronda 3: graves e importantes de la ronda 2 | content/, pipeline/exercises/course.py, web/src/ | 2 | no | igual que la ronda 1 | hecha | Partida: 9112704. Commits 0512a5f, 95e4d92, 47454a0. Medida: 3 graves y 10 importantes entre los tres lectores (con repetidos), ver docs/loop/ronda-03.md. Sin comprobar: iPhone y audio |
| 4 | Ronda 4: graves e importantes de la ronda 3 | web/src/, content/, worker/src/index.js, pipeline/tts/ | 3 | no | igual que la ronda 1 | hecha | Partida: 1930d1e. Medida: 1 grave y 6 importantes, ver docs/loop/ronda-04.md. Sin comprobar: iPhone y audio |
| 5 | Ronda 5: graves e importantes de la ronda 4 | web/src/, content/, scripts/palabras_nuevas.py | 4 | no | igual que la ronda 1 | hecha | Partida: 6cfc03d. Medida: 2 graves y 3 importantes, ver docs/loop/ronda-05.md. Sin comprobar: iPhone y audio |
| 6 | Ronda 6: graves e importantes de la ronda 5 | web/src/, scripts/, web/public/content/ | 5 | no | igual que la ronda 1 | hecha | Medida: 3 graves y 6 importantes, ver docs/loop/ronda-06.md. Sin comprobar: iPhone y audio |
| 7 | Ronda 7: graves e importantes de la ronda 6 | web/src/, content/, web/public/content/ | 6 | no | igual que la ronda 1 | hecha | Medida: 0 graves y 5 importantes, ver docs/loop/ronda-07.md. Sin comprobar: iPhone y audio |
| 8 | Ronda 8: barrido completo (127 lecciones, 22 módulos, todas las pantallas), corregir por causa y medir con la vara nueva | web/src/, content/, pipeline/, scripts/loop/ | 7 | sí | igual que la ronda 1, más el barrido repetido | hecha | Partida: e21604f. Medida: 3 graves y 6 importantes, todos corregidos, ver docs/loop/ronda-08.md. Sin comprobar: iPhone y audio |
| 9 | Ronda 9: medir con lecciones sorteadas nuevas y corregir lo que salga | web/src/, content/ | 8 | sí | igual que la ronda 1 | hecha | Commits 5996e3f, 7b68367, 6fc36b1, 23c706b, cfb4f0b. Medida: 3 graves y 12 importantes, corregidos, ver docs/loop/ronda-09.md. Comprobado: web 3.065, raíz 29, Python 1.887, compilación. Sin comprobar: iPhone y audio |
| 10 | Ronda 10: medir con lecciones sorteadas nuevas y corregir lo que salga | web/src/, content/ | 9 | sí | igual que la ronda 1 | hecha | Commits d280535, 9935f46. Medida: 3 graves y 14 importantes, corregidos, ver docs/loop/ronda-10.md. Comprobado: web 3.110, raíz 29, Python 1.887, compilación. Sin comprobar: iPhone y audio |
| 11 | Ronda 11: medir con lecciones sorteadas nuevas y corregir lo que salga | web/src/, content/ | 10 | sí | igual que la ronda 1 | hecha | Commits de b81edad a ef8117d. Medida: 2 graves y 9 importantes, corregidos, ver docs/loop/ronda-11.md. Barrido automático nuevo (6.799 respuestas). Comprobado: web 3.180, raíz 29, Python 1.887, compilación. Sin comprobar: iPhone y audio |
| 12 | Ronda 12: medir con lecciones sorteadas nuevas y corregir lo que salga | web/src/, content/ | 11 | sí | igual que la ronda 1 | hecha | Commits de 2657b37 a 8735c55. Medida: 1 grave y 15 importantes, corregidos, ver docs/loop/ronda-12.md. Barrido de gramática nuevo (6.822 respuestas). Comprobado: web 3.353, raíz 29, Python 1.887, compilación. Sin comprobar: iPhone y audio |
| 13 | Ronda 13: medir con lecciones sorteadas nuevas y corregir lo que salga | web/src/, content/ | 12 | sí | igual que la ronda 1 | hecha | Partida: 8735c55. Commits de bca481f9 a 8960a7e4. Medida: 3 graves y 17 importantes, corregidos, ver docs/loop/ronda-13.md. Barrido de gramática repetido. Comprobado: web 3.433, raíz 29, Python 1.889, compilación. Sin comprobar: iPhone y audio |
| 14 | Ronda 14: antes de medir, barrido del profesor en las 119 lecciones que faltaban (errores típicos y traducciones válidas contra la corrección real); luego medir con lecciones sorteadas | web/src/, content/ | 13 | sí | igual que la ronda 1 | hecha | Partida: 8960a7e4. Commits de 22ce3932 al de cierre de esta ronda. Barrido de las 143 lecciones y de las pantallas no sorteadas (3 graves, 12 importantes). Medida: 1 grave y 18 importantes. Todo corregido, ver docs/loop/ronda-14.md. Comprobado: web 3.589, raíz 29, Python 1.889, compilación 16,01 MB (tope subido a 17). Sin comprobar: iPhone y audio |
| 15 | Ronda 15: medir con lecciones y pantallas sorteadas nuevas y corregir lo que salga | web/src/, content/ | 14 | sí | igual que la ronda 1 | hecha | Partida: c4387e6c. Medida: 1 grave y 8 importantes, corregidos, ver docs/loop/ronda-15.md. Comprobado: web 3.669, raíz 29, Python 1.889, compilación 16,03 MB, 150.000 frases italianas reales sin avisos nuevos. Sin comprobar: iPhone y audio |
| 16 | Ronda 16: medir con lecciones y pantallas sorteadas nuevas y corregir lo que salga | web/src/, content/ | 15 | sí | igual que la ronda 1 | hecha | Partida: 259c6375. Medida: 1 grave y 8 importantes, corregidos, ver docs/loop/ronda-16.md. Comprobado: web 3.763, raíz 29, Python 1.891, compilación 16,07 MB, 150.000 frases italianas reales sin avisos falsos nuevos. Sin comprobar: iPhone y audio |
| 17 | Ronda 17: medir con lecciones y pantallas sorteadas nuevas y corregir lo que salga | web/src/, content/ | 16 | sí | igual que la ronda 1 | hecha | Partida: 87c2ca36. Medida: 1 grave y 9 importantes, corregidos, ver docs/loop/ronda-17.md. Comprobado: web 3.801, raíz 29, Python 1.936, compilación 16,34 MB, 150.000 frases italianas reales sin avisos falsos nuevos. Sin comprobar: iPhone y audio |
| 18 | Ronda 18: medir con lecciones y pantallas sorteadas nuevas y corregir lo que salga | web/src/, content/ | 17 | sí | igual que la ronda 1 | hecha | Partida: 57eea294. Medida: 3 graves y 11 importantes, corregidos, ver docs/loop/ronda-18.md. Comprobado: web 3.878, raíz 29, Python 1.962, compilación 16,51 MB, 150.000 frases italianas reales sin avisos falsos nuevos. Sin comprobar: iPhone y audio |
| 19 | Ronda 19: medir con lecciones y pantallas sorteadas nuevas y corregir lo que salga | web/src/, content/ | 18 | sí | igual que la ronda 1 | hecha | Partida: bb7dbc8b. Medida: 2 graves y 9 importantes, corregidos, y dos barridos de toda la corrección (2.945 respuestas y 3.151 explicaciones), ver docs/loop/ronda-19.md. Comprobado: web 3.947, raíz 29, Python 1.962, 150.000 frases reales sin avisos injustos nuevos salvo uno en una frase en español, compilación 16,56 MB (tope 17). Sin comprobar: iPhone y audio |
| 20 | Ronda 20: medir con lecciones y pantallas sorteadas nuevas y corregir lo que salga | web/src/, content/ | 19 | sí | igual que la ronda 1 | hecha | Partida: f94e72a6. Medida: 4 graves y 11 importantes, corregidos, y tres barridos (pistas, ayudas y tablas), ver docs/loop/ronda-20.md. Comprobado: web 3.979, raíz 29, Python 1.962, 150.000 frases reales sin avisos injustos nuevos, compilación 16,69 MB. Sin comprobar: iPhone y audio |
| 21 | Ronda 21: medir con lecciones y pantallas sorteadas nuevas y corregir lo que salga | web/src/, content/ | 20 | sí | igual que la ronda 1 | hecha | 2 graves, 8 importantes; no limpia. Todo corregido. Detalle y comprobaciones en `docs/loop/ronda-21.md` |
| 22 | Ronda 22: medir con lecciones y pantallas sorteadas nuevas y corregir lo que salga | web/src/, content/ | 21 | sí | igual que la ronda 1 | hecha | 0 graves, 8 importantes; no limpia. Todo corregido. Detalle y comprobaciones en `docs/loop/ronda-22.md` |
| 23 | Ronda 23: medir con lecciones y pantallas sorteadas nuevas y corregir lo que salga | web/src/, content/ | 22 | sí | igual que la ronda 1 | hecha | 1 grave, 9 importantes; no limpia. Todo corregido. Detalle y comprobaciones en `docs/loop/ronda-23.md` |
| 24 | Pasada única: errores típicos y variantes válidas de todas las lecciones, probadas en los ejercicios reales sin navegador, y lectura del contenido | web/src/, content/ | 23 | escribir respuestas: sí; pruebas: no | los rechazos injustos y los errores aceptados o sin explicar, medidos antes y después con las mismas respuestas | hecha | 13.738 respuestas en las 127 lecciones: de 4.409 correctas se aceptaban 2.149 y ahora 4.243. Partida 7dedc142; commits d338ddb5 y beae829b. Detalle en `docs/loop/ronda-24.md` |
| 25 | Cierre: batería completa una vez y revisión de pantallas con un solo navegador | docs/loop/ | 24 | no | tres suites, tipos, compilación y ninguna falla grave en pantalla | hecha | Tres suites, tipos y compilación pasan; 30 pantallas en claro y oscuro sin fallas graves. Sin probar en iPhone |

## Registro
- 2026-12-23 10:31 · El usuario aprueba el plan («empieza») tras la entrevista. Decisiones: libertad total en lo visual, sin tope de rondas. Se pausa `planes/2026-12-22-ajuste-a1-a2-segun-informe.md` (solo le queda la prueba en iPhone, tarea 11, y la segunda etapa). Commit de partida: faf5948.
- 2026-12-23 11:05 · Ronda 0 cerrada. Partida: lección de 106 ejercicios y 51 min de mediana en A1, rachas de 15 iguales; profesor 3,0 / 2,8 / 2,6; ganas de seguir 2 de 5; diseño 2,3 de 5; 6 graves (rechaza italiano correcto, explicación falsa del error, regla falsa de la IA, orden al revés, mal primer día, reprobar no muestra el resultado). Las capturas quedan fuera de git por peso (39 MB).
- 2026-12-23 12:50 · Ronda 1 cerrada (3 graves) y ronda 2 construida. El computador se apagó a mitad de la ronda 2; se retomó desde los archivos sin perder trabajo. Cambian dos decisiones anteriores: la regla se abre con «¿Por qué?» al fallar y la IA revisa antes de calificar. Nada publicado; el Worker nuevo espera permiso.
- 2026-12-23 14:17 · Ronda 2 medida (2 graves) y ronda 3 construida: la prueba mide lo enseñado, el dictado no perdona la forma de la lección y «Ahora tú» avisa sin IA. Nada publicado.
- 2026-12-23 15:16 · Ronda 3 medida (3 graves, uno introducido en ella) y ronda 4 construida. Nada publicado.
- 2026-12-23 16:04 · Ronda 4 medida (1 grave, 6 importantes; no limpia) y ronda 5 construida. Nada publicado.
- 2026-12-23 16:46 · Ronda 5 medida (2 graves, 3 importantes; no limpia) y ronda 6 construida. Nada publicado.
- 2026-12-23 17:40 · Ronda 6 medida (3 graves, 6 importantes; no limpia) y ronda 7 construida. Nada publicado.
- 2026-12-23 19:45 · Ronda 7 medida (0 graves, 5 importantes). El usuario pide una revisión completa y con más agentes, no una muestra; aprueba el plan («dale»). Cambia la vara (anotado en docs/loop/vara.md): barrido de todo, segunda opinión a ciegas y lecciones sorteadas en cada ronda.
- 2026-12-23 21:40 · El usuario: da lo mismo que la app sin conexión pase los 16 MB. Si vuelve a pasar, se sube el tope de `web/scripts/check-precache.mjs` (hoy pesa 15,3 MB).
- 2026-12-24 09:55 · La sesión se cortó a mitad de la ronda 8 (3 graves, 6 importantes); se retomó desde los archivos sin perder trabajo y se cerró. Empieza la medición de la ronda 9. Nada publicado.
- 2026-12-24 10:54 · Ronda 9 medida (3 graves, 12 importantes; no limpia) y corregida. Los tres graves venían de creerle a la IA externa. Empieza la ronda 10. Nada publicado.
- 2026-12-24 12:31 · Ronda 10 medida (3 graves, 14 importantes; no limpia) y corregida. Los tres graves eran frases correctas rechazadas. Empieza la ronda 11. Nada publicado.
- 2026-12-24 18:11 · Ronda 11 medida (2 graves, 9 importantes; no limpia) y corregida. Nuevo barrido automático que estropea la palabra de cada lección y busca dónde la app da el punto igual. Empieza la ronda 12. Nada publicado.
- 2026-12-24 20:09 · La sesión se cortó y se retomó («puedes volver a donde ibas?»). Ronda 12 medida (1 grave, 15 importantes; no limpia) y corregida. Nuevo barrido de gramática. Empieza la ronda 13. Nada publicado.
- 2026-12-24 22:27 · Ronda 13 medida (3 graves, 17 importantes; no limpia) y corregida. Como cada sorteo mira 8 lecciones distintas y siempre salen fallos del mismo tipo, la ronda 14 empieza probando todas las lecciones con errores típicos antes de medir. Nada publicado.
- 2026-12-25 00:55 · La sesión se cortó otra vez y se retomó («continua donde quedaste antes que se cortara»). Barrido de las 143 lecciones terminado y guardado; los tres lectores de la ronda 14 están midiendo. Nada publicado.
- 2026-12-25 05:45 · Principiante (0 graves, 4 importantes) y diseñador (0 graves, 3 importantes) corregidos y guardados; el profesor sigue midiendo. Antes de la ronda 15 se recorren todas las pantallas que ningún sorteo reciente cubrió, por la misma razón que el barrido de lecciones. El equipo se quedó sin memoria una vez: las pruebas van con 2–3 procesos. Nada publicado.
- 2026-12-25 14:43 · Ronda 14 cerrada: profesor (1 grave, 11 importantes) y recorrido de las pantallas no sorteadas (3 graves, 12 importantes), corregidos. El navegador de prueba ya no tiene salida a internet. Empieza la ronda 15. Rondas limpias seguidas: 0. Nada publicado.
- 2026-12-25 16:31 · Ronda 15 medida (1 grave, 8 importantes; no limpia) y corregida. Empieza la ronda 16. Rondas limpias seguidas: 0. Nada publicado.
- 2026-12-25 18:28 · Ronda 16 medida (1 grave, 8 importantes; no limpia) y corregida. La sesión se cortó dos veces y se retomó. Empieza la ronda 17. Rondas limpias seguidas: 0. Nada publicado.
- 2026-12-25 20:16 · El usuario pregunta por qué tarda tanto y pide avanzar más rápido «sin perjuicio de la calidad». Desde ahora los menores van a `docs/loop/menores-pendientes.md`, las pruebas completas se pasan una vez por ronda y lo que no se cruza se reparte en agentes. La meta no cambia.
- 2026-12-25 20:16 · Ronda 17 medida (1 grave, 9 importantes; no limpia) y corregida. Empieza la ronda 18. Rondas limpias seguidas: 0. Nada publicado.
- 2026-12-25 20:51 · El usuario autoriza publicar la app y actualizar el servicio de IA. Subida la versión de la ronda 17 (57eea294, 153 commits) y desplegado el Worker `italiano-corrector` (versión 98b71bec; la anterior, para volver atrás, es 9ddf647e). El permiso vale para esa versión: lo de la ronda 18 en adelante se vuelve a preguntar.
- 2026-12-25 22:16 · Ronda 18 medida (3 graves, 11 importantes; no limpia) y corregida. Empieza la ronda 19. Rondas limpias seguidas: 0. Lo de esta ronda no está publicado.
- 2026-12-26 00:09 · Ronda 19 medida (2 graves, 9 importantes; no limpia) y corregida, con dos barridos de toda la corrección. Empieza la ronda 20. Rondas limpias seguidas: 0. Las rondas 18 y 19 no están publicadas.
- 2026-12-26 01:56 · Ronda 20 medida (4 graves, 11 importantes; no limpia) y corregida. Entran 87 frases para que la primera práctica no repita una sola forma. Empieza la ronda 21. Rondas limpias seguidas: 0. Las rondas 18, 19 y 20 no están publicadas.
- 2026-12-26 03:31 · Ronda 21 medida (2 graves, 8 importantes; no limpia) y corregida. Entran 62 frases en seis lecciones que enseñaban en su tabla formas que nadie preguntaba. Empieza la ronda 22. Rondas limpias seguidas: 0. Las rondas 18 a 21 no están publicadas; se preguntó al usuario y aún no responde.
- 2026-12-26 04:58 · Ronda 22 medida (0 graves, 8 importantes; no limpia) y corregida. Tres IA leyeron las 2.000 preguntas de prueba: 140 consignas más claras, 19 frases fuera y 27 nuevas. Empieza la ronda 23. Rondas limpias seguidas: 0. Las rondas 18 a 22 no están publicadas; el usuario aún no responde.
- 2026-12-26 07:25 · Ronda 23 medida (1 grave, 9 importantes; no limpia) y corregida. La app deja de responder «no sé si lo tuyo vale» en la mayoría de los huecos mal contestados y cuando falta una palabra. Las lecciones 84 y 95 ahora piden escribir. El usuario avisa de que el loop consume mucha memoria y es poco eficiente: se detiene la ronda 24 y se le propone otro método. Rondas limpias seguidas: 0. Las rondas 18 a 23 no están publicadas; el usuario aún no responde.
- 2026-12-26 08:22 · El usuario autoriza publicar las rondas 18 a 23 y cambiar el método: se publica 7dedc142, comprobado en vivo y las rondas sorteadas se reemplazan por una pasada única por todas las lecciones y un cierre. En su Mac corre un solo trabajo pesado a la vez.
- 2026-12-26 10:10 · Pasada única y cierre hechos. Apareció un fallo grave («tu eri…» salía siempre mal), corregido. Se cumple la regla de término: el loop se cierra. Falta el permiso para publicar esta última parte.
- 2026-12-26 11:04 · El usuario autoriza publicar la última parte. Subida la versión e701d1e8 y comprobada en línea.
