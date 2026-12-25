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
| Profesor | (midiendo) | | |

**No sale limpia.** Rondas limpias seguidas: 0.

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
