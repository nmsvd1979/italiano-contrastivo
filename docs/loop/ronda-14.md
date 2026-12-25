# Ronda 14 · todas las lecciones y luego un sorteo

## Antes de medir: barrido de las 143 lecciones
Las rondas 9 a 13 miraban ocho lecciones cada una y siempre salían fallos del mismo tipo. Esta vez se probaron todas, con cinco lectores (IA) que escribieron los errores típicos de un hispanohablante y otras traducciones válidas.

- **«Traduce»:** 500 respuestas. Ninguna que trae el error de la lección cuenta como acierto. Quedan 6 sin explicación, casi todas defendibles («Ti voglio ancora bene» por «te amo todavía»).
- **«Ahora tú»:** 619 textos. Los 126 «No digas» de las lecciones se reconocen. Quedan 21 sin comentario: son trozos sueltos o textos correctos.
- **Traducciones válidas que se rechazaban:** unas 240 agregadas a `content/alt_revisadas.json`. Las revisó una IA; no un nativo ni un segundo revisor.

### Qué cambió en la app
- **G. Un error en lo que evalúa la lección ya no suma.** «La problema» en la lección de los masculinos en «-a», «sto timido» en la del carácter o «voglio studio» en la de los verbos modales contaban como acierto, porque la palabra pedida estaba en la frase (`web/src/state/themeSlip.ts`). En el barrido de gramática, 348 respuestas de 6.822 pasaron de «cuenta» o «distinta» a «mal»; se miraron todas y todas traen un error verdadero.
- **I. La explicación dice la causa.** «Ci» por «chi», «voglio» por «quisiera», «non faccia» a un amigo, «ya no», «dentro de», «llevar tres años», «falta ne» y otras maneras de pensar en español (`spanishWays.ts`); la palabra española o inventada (`spanish.ts`, `madeUpVerb.ts`, `nearest.ts`).
- **I. «Ahora tú» y «Mi propio texto»** reconocen unos 125 patrones más (`ownPatterns.ts`).

### Alarmas falsas
Ninguna frase, lectura ni modelo de la app sale marcada. Con 150.000 frases reales de Tatoeba se marcan 24, casi todas erratas verdaderas de esas frases.


## Resultado de los tres lectores
Tres lectores simulados (IA), a ciegas: no sabían qué había cambiado. Informes: `ronda-14-principiante.md`, `ronda-14-disenador.md`, `ronda-14-profesor.md`.

| Lector | Graves | Importantes | Menores |
|---|---|---|---|
| Principiante | 0 | 4 | 11 |
| Diseñador | 0 | 3 | 23 |
| Profesor | 1 | 11 | 12 |

**No sale limpia.** Rondas limpias seguidas: 0.

### Grave
- **Profesor, u103 («ci»):** con usted, «pensi» se explicaba como la forma de tú. Ahora un mandato de usted se nombra como tal y nunca se habla de tú si la consigna dice Lei.

### Importantes
- **Principiante:** la pista de «d'accordo» contaba el apóstrofo como letra; «daccordo» se explica por su ortografía; «penso avere» pide «di»; «lui» en medio de la frase; las frases clave de 13 módulos se eligieron a mano para que sirvan en la situación.
- **Diseñador, ubicación:** la revisión lección por lección repetía frases cuya respuesta se acababa de enseñar, y así daba lecciones por sabidas. Ahora ninguna frase sale dos veces (probado con los 22 módulos y tres intentos: siempre quedan frases nuevas de sobra). «No lo sé» enseña la respuesta.
- **Diseñador, relato con huecos:** las opciones salían fuera de la pantalla. Ahora están siempre en una hoja abajo, el hueco activo va relleno y al elegir se pasa solo al siguiente.
- **Diseñador, tarea oral:** «Ver mi resultado» no mostraba ninguno. Ahora hay un cierre con lo que lograste y una sola cosa que repetir, y la autoevaluación usa botones.

### Menores corregidos
- **Examen:** cada parte empieza arriba; se puede guardar y salir mientras se escribe; la duración anunciada ya no cambia; dice por qué pregunta vas y qué viene después; explica por qué un texto no cuenta.
- **Escribir:** el primer toque en «Revisar» se perdía cuando la barra de abajo volvía a aparecer (reproducido antes y comprobado después); avisa cuándo el paso queda hecho y si aún hay errores; la corrección con otra IA va plegada; los textos para reconstruir se eligen por nivel.
- **Progreso:** explicaciones plegadas, fechas legibles y un solo nombre para «Qué sabes y qué no».
- **Biblioteca:** la propuesta del día no se repite ni es un curso en inglés; las notas ya no hablan en primera persona.
- **Otros:** la práctica tras suspender ya no pide la misma frase dos veces seguidas; de oído dice «se oye»; el mismo error no se explica dos veces; «Lo que más te cuesta» no dice que no tienes puntos débiles si aún no hay datos.

### Profesor: importantes corregidos
- **La causa, no el síntoma:** «ci vuole tre giorni» se explica por el plural de «giorni», y «si tarderà» por «ci vuole / ci vogliono»; «dategli» y «ascoltatemi» se reconocen como mandatos de voi con un pronombre pegado; «date di mangiare» ya no habla de un punto de partida.
- **La respuesta mostrada es la de la lección** cuando el error es el de la lección («ci metto», no «impiego»).
- **«Quando»:** el subjuntivo tras «quando» y el verbo conjugado tras «per» ya no suman en la prueba de u113. El futuro y el presente valen con el mismo criterio en u113 y u114.
- **Respuestas correctas que se rechazaban:** «dopo la lezione», «il menu», «non pensi troppo a questo» y otras (38 alternativas nuevas en `content/alt_revisadas.json`).
- **u109:** «rendersi conto» da nombre a la lección y solo tenía tres frases. Ahora tiene ocho, sale repartida en la práctica y al menos dos veces en la prueba (dos frases de Tatoeba y tres escritas por la IA, en `docs/dudas-italiano.md`).

## Recorrido de todas las pantallas
Antes de la ronda 15, dos lectores más recorrieron las pantallas que ningún sorteo reciente cubría.

| Zona | Graves | Importantes | Menores |
|---|---|---|---|
| Práctica extra (repaso, verbos, transformar, leer, fichas, oído, acento, italiano real) | 2 | 4 | 17 |
| Módulos, hablar, pareja, examen y ajustes | 1 | 8 | unos 40 |

### Graves corregidos
- **Verbos** rechazaba «io vado» por llevar el pronombre.
- **Repaso** tachaba sinónimos («mi scusi» por «scusi»). Ahora valen y lo dice.
- **Dictado:** daba por mala «un'insegnante», que suena igual que «un insegnante», y enseñaba una regla falsa. Valen las dos, con la diferencia explicada (hombre / mujer).

### Importantes corregidos
- **Prueba final y examen:** lo que la app no sabe juzgar («Tu versión es distinta») ya no cuenta como fallo: sale de la nota, siempre que quede juzgada al menos la mitad, y se muestra aparte.
- **Tareas orales:** «Terminé» parecía reiniciar la tarea. Ahora la pantalla pasa a «Autoevaluación», con las preguntas plegadas; al hablar también van plegadas.
- **Juegos de rol:** «Otra vez» repite la frase en el momento; al final se puede repetir el diálogo; se puede salir a mitad; un tramo con dos conversaciones te da una voz en cada una.
- **Escuchas y dictado:** terminan con el resultado, lo que no salió y un botón para volver a hacerlo.
- **Alfabeto:** añade J, K, W, X e Y (marcadas como añadidas) y explica la ñ.
- **«¿Qué día nos vemos?»:** cada semana empieza arriba y sin la respuesta a la vista.
- **Entrada:** tu frase ya no sale hacia la IA sin que lo pidas; el botón dice qué revisa y qué no.
- **Revisor de textos:** usa el mismo detector que «Ahora tú» («amigos», «davanti di il», «sul mio scrivania») y reconoce además «la film» y «ho molto fame».
- **Repaso, Transformar e Italiano real:** las cuentas cuadran, lo fallado vuelve una vez al final, la pista no contradice la respuesta y se puede pedir otro recurso.

### Menores pendientes
«Cosa diresti…?» (condicional) en la prueba final de m06, con ayuda; fichas sin audio y con ejemplos sin traducir; palabras de la lectura de 24 px de ancho; frases útiles largas y sin índice; en la entonación, cuatro frases sin traducción; «Ya conversé» vuelve a Hoy sin confirmarlo.

## Comprobado al cerrar
Pruebas web (3.589), raíz (29) y Python (1.889). La compilación pesa 16,01 MB: el tope sin conexión sube de 16 a 17 MB. Frases correctas marcadas por error: 22 de 150.000 (igual que antes). Barrido de gramática (6.822 respuestas con un error puesto a propósito): sacó un fallo introducido en esta misma ronda (con «Avete un indirizzo e-mail?» mostraba «Ha una mail?»), ya corregido, y otros 25 errores que la app veía pero no explicaba. Ahora, si a tu frase solo le falla una palabra, se compara siempre con la principal.

Las pantallas cambiadas se miraron en Chrome a 375 px, en claro y en oscuro. Eso sacó fallos que las pruebas no ven y se corrigieron: un botón partido en «Leer más», «¡Correcto!» repetido en el dictado, botones desalineados y un aviso rojo de la IA que, sin conexión, tapaba el modelo en cada turno del diálogo.

## Sin comprobar
Nada fue revisado por un hablante nativo. No se escuchó el audio ni se probó en un iPhone.
