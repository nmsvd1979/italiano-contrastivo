# Ronda 20 · lecciones y pantallas sorteadas nuevas

Tres lectores simulados (IA), a ciegas: no sabían qué había cambiado. Informes: `ronda-20-principiante.md`, `ronda-20-disenador.md`, `ronda-20-profesor.md`. No son hablantes nativos ni alumnos reales.

| Lector | Graves | Importantes | Menores |
|---|---|---|---|
| Principiante | 1 | 3 | 13 |
| Diseñador | 1 | 2 | 12 |
| Profesor | 2 | 6 | 19 |

**No sale limpia.** Rondas limpias seguidas: 0.

## Graves
- **Principiante, u31:** «cravata» recibía «Participio: este verbo no sigue la regla». La app tomaba por participio irregular cualquier palabra terminada parecido; pasaba también con «gato» y «piato». Ahora hay una lista de participios de verdad, y si solo falta una consonante doble se dice eso.
- **Diseñador, u20:** la ayuda decía «legge = lee» en «cambiare la legge», donde es «ley». Se compararon todas las ayudas con la traducción de su frase: 169 no coincidían a la letra, se leyeron una por una y 24 se corrigieron («ora» = ahora, «saggio» = sabio, «vicina» = cerca…). Las demás son sinónimos.

- **Profesor, u96:** aceptaba «Il impiegato». El cambio «dipendente» → «impiegato» no tocaba el artículo. Se buscaron artículos imposibles en todas las respuestas aceptadas de las dos partes de la app: solo fallaban esas dos palabras (u96 y u124).
- **Profesor, u128:** rechazaba «Poca gente vive sull'isola», que está bien, y «corregía» el verbo. Ahora «gente» en singular vale donde el español dice «gente». Se recorrieron todas las frases con esa equivalencia: 10 la usan y todas salen bien formadas. No vale donde quedaría mal («mi piacciono la gente»).

## Importantes
- **Principiante, artículo:** «la camisa» → «camicia» daba «¡Correcto!», y «lo cappotto» era un fallo: convenía no poner el artículo. Ahora se recuerda una vez, sin castigo; si vuelve a faltar, no cuenta.
- **Principiante, «maglia»:** la tarjeta la enseñaba como «suéter» y la prueba lo rechazaba. Queda «maglia» = suéter fino, camiseta de punto; «maglione» = suéter grueso.
- **Principiante, pasado antes de tiempo:** «He comprado un reloj» se pedía dos módulos antes del pasado. Se buscó lo mismo con todos los tiempos verbales: las frases que usan uno que la ruta enseña después ahora traen su ayuda («ho comprato = he comprado»).
- **Diseñador, pista:** la pista del segundo intento se recalculaba al escribir y decía «Todavía no» de una respuesta ya corregida. Ahora no cambia.
- **Diseñador, «Ver la respuesta»:** ocupaba el lugar de «Comprobar» y marcaba mal una respuesta ya corregida. Ahora va encima, «Comprobar» no se mueve y un doble toque no gasta el segundo intento.
- **Profesor, «poce»:** se explicaba como concordancia; ahora dice que falta la «h», que es el tema de la lección.
- **Profesor, orden de las palabras (u78):** «Non sei un bambino più», «Ho finito il lavoro già» o «Mai sei stato…» no recibían ninguna explicación. Ahora se dice dónde va cada palabra, la tarjeta aclara que «più» va justo detrás del verbo y ese error ya no cuenta como «lo de la lección está bien». «Ancora non ho mangiato» y «Non ho mangiato ancora» valen.
- **Profesor, una sola forma en la primera práctica:** en u08, 18 de los 24 primeros ejercicios eran con «sei»; en u78, 17 con «più». Se midieron todas las lecciones: pasaba en 13. Se sumaron 87 frases (82 de Tatoeba y 5 escritas por la IA, marcadas) leídas por una segunda IA (14 se cambiaron tras su lectura), y ninguna forma llena la primera sesión si hay frases de las otras. Quedan cargadas por falta de frases distintas «mezza» (13 de 24) y «quello che» (20 de 24).
- **Profesor, «desayuno»:** usado como verbo recibía «se dice «Colazione»»; ahora, «Faccio colazione con…».
- **Profesor, «sin embargo» y «entonces»:** la tabla enseñaba «ma» y la prueba no lo aceptaba. Valen «ma» y «dunque» al comienzo de la frase.
- **Profesor, «cajero automático»:** la pista llevaba a «sportello», que tampoco valía; ahora lleva a «bancomat».

## Menores corregidos
Pista de «bolsa»; «borso» se explica como error de género; «la borsa» con un ejemplo que dice «bolso»; artículo de «euro»; frases clave de la tienda; mensaje del dictado; frase entera en el cierre del repaso; sesión de pareja de menos de dos minutos; «Empezar de nuevo» avisa antes de borrar; título neutro en la escucha del examen; «fuente» sin prometer traducción; línea del plan de Hoy; pregunta y audio en columnas en la parte oral.

## Barrido de esta ronda
La **pista del primer intento** no se había revisado nunca: 12.716 pistas de huecos (todas las opciones equivocadas y faltas de ortografía típicas), agrupadas por tipo. Tras el arreglo de los participios, ninguna de las que se leyeron afirma algo falso.

También se probaron las **tablas que enseñan dos formas para lo mismo** (1.061 cambios de una por otra en frases de su lección). Se leyó al menos un rechazo de cada fila: aparte de «pero / sin embargo», que ya estaba corregida, los demás eran justos.

## Sin corregir
Los demás menores están en `menores-pendientes.md`.

## Comprobado
- Pruebas: web 3.979, raíz 29, Python 1.962 (1 omitida). La primera pasada encontró 4 fallos de los cambios de esta ronda, ya corregidos: el aviso de orden marcaba «Ancora non ho mangiato», «Hai cenato già?» y «Non voglio giocare più», que valen.
- 150.000 frases italianas reales de Tatoeba: ningún aviso injusto nuevo.
- Compilación de 16,69 MB sin contar el audio (tope 17).
- A 375 px, en claro y oscuro: Hoy, hueco con segundo intento, recordatorio del artículo, cierre de pareja, regla y prueba de u78 y prueba de u68. Sin desborde ni errores de página.

## No comprobado
Nada se probó en un iPhone, no se oyó ningún audio y el italiano no lo revisó un hablante nativo.
