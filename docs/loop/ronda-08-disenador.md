# Ronda 8 · Diseñador

Evaluación hecha por una IA (Claude) en el papel de diseñador de producto móvil. No es una persona, no es un hablante nativo y no probó en un iPhone.

- **Fecha:** 2026-12-24.
- **Cómo:** app compilada, 375 × 812, navegador de prueba con perfil aparte y modo de prueba activado. Solo se leyó la vara y la ayuda del navegador.
- **Capturas:** `docs/loop/capturas/ronda-08/disenador/` (los nombres citados abajo están ahí, en `.png`).
- **Resultado:** 2 graves, 2 importantes, 9 menores.

## Medidas

| Medida | Valor | Qué se contó |
|---|---|---|
| A1 · Impiden avanzar | 0 | Se puede terminar una tanda en todas, pero en «Transformar» y «Entrena el oído» la tanda no mide nada (ver graves) |
| A2 · No impiden avanzar | 4 | Frase que cambia sola, pareja que cambia sola, corrección tapada, primer toque de «Comprobar» perdido |
| A3 · Errores de consola | 8 o más | Todos el mismo: la IA respondió 503. Ninguna excepción de la app |
| F1 · Jerarquía | 4 | Una sola acción principal, siempre abajo. Baja Progreso, por largo |
| F2 · Tipografía y espacio | 4 | Buen contraste entre letra italiana (con serifa) y española. Baja por títulos pegados |
| F3 · Color e identidad | 4 | Naranja para el español y verde para el italiano: propio y útil |
| F4 · Respuesta y movimiento | 2 | La corrección de las lecciones es de 4–5; dos prácticas cambian la pregunta al responder y una tapa la respuesta |
| F5 · Acabado | 3 | Modo oscuro cuidado; el panel de «Transformar» está roto en los dos temas |
| F6 · Novedad | 3 | Los bloques español/italiano y la comparación del error son propios; Verbos, Fichas y Conversar son listas en tarjetas |
| F7 · Toques < 44 px y contraste | 1 + 1 | «‹ Volver a Hablar» (124 × 22) y el texto de ejemplo del chat en oscuro (3,3:1) |

El movimiento se juzgó con capturas fijas, no viendo la animación. El resto de los textos medidos da 4,5:1 o más.

## Graves

### G1 · Entrena el oído (`#/oido`): al responder, la pareja de palabras cambia por otra
- **Qué se ve:** la pregunta muestra «sera / serra». Se toca una opción y la pantalla pasa a «bruto / brutto» con «¡Bien oído!» (`oido-claro-00a` → `oido-claro-00b`). En oscuro, «copia / coppia» pasó a «Era «cadde»» (`oido-oscuro-00a` → `oido-oscuro-00b`).
- **Repetido:** dos tandas completas; la pareja cambió en 23 de 24 preguntas. También ocurre sin el modo de prueba. «Oír otra vez» y esperar no la cambian: cambia al responder.
- **Por qué es grave:** la app corrige sobre palabras distintas de las que mostró, o sea, enseña algo falso. Además, ese resultado entra en Progreso: «Consonantes dobles: 17 de 34 a la primera».
- **Propuesta:** elegir las 12 parejas una sola vez al abrir la tanda y no volver a sortearlas. Añadir una prueba que compare la pareja antes y después de responder. Revisar si conviene borrar los resultados ya guardados de este tema.

### G2 · Transformar (`#/transformar`): la frase cambia con cada letra que escribes
- **Qué se ve:** «Che altro hai in tasca?» pasó a «Non ha vergogna?» al escribir «N», a «Li ha fermati?» con «o» y a «Non è malata.» con «i» (`tr-antes` → `tr-despues`). También puede cambiar al comprobar.
- **Repetido:** en todas las cargas probadas, en claro y en oscuro.
- **Por qué es grave:** no se puede responder a lo que se pregunta; la corrección compara tu frase con otra. Un principiante creería que falla él.
- **Propuesta:** la misma que en G1: fijar las 8 frases al abrir. Probablemente comparten la causa. Conviene buscar el mismo comportamiento en otras prácticas por tandas. En la práctica de verbos y en la de la lección no ocurrió.

## Importantes

### I1 · Transformar: el panel de corrección tapa la frase correcta
- **Qué se ve:** al fallar aparece «La frase guardada es otra», y debajo «La tenía bien» y «Continuar» encima del texto. La frase correcta y el botón «Oírla» no se ven; asoma media línea cortada («ustedes»), cuenta como bien»).
- **Capturas:** `tr-panel-claro`, `tr-panel-oscuro`. Sigue igual tras 2,5 segundos y tras pulsar Fin y Tab.
- **Efecto:** te piden decidir si la tenías bien sin mostrarte la respuesta.
- **Propuesta:** usar el mismo panel de las lecciones, con «Dijiste / Se dice» arriba y los dos botones juntos en un solo pie.

### I2 · Transformar y práctica de Verbos: el primer toque en «Comprobar» se pierde
- **Qué se ve:** con el cursor en el campo, la barra de pestañas está oculta y «Comprobar» queda abajo del todo. Al tocarlo, la barra reaparece, el botón sube y no pasa nada; hay que tocar otra vez (`cmp-foco-tra` → `cmp-tra-1` → `cmp-tra-2`).
- **Repetido:** en cada intento con el cursor en el campo, en las dos pantallas. Con Enter, o quitando antes el cursor, funciona a la primera. En las lecciones, que no tienen barra, no pasa.
- **Límite:** el robot toca como un ratón; falta confirmarlo con el dedo en el iPhone.
- **Propuesta:** ocultar la barra de pestañas durante toda la práctica, como en las lecciones.

## Menores

1. **Conversar:** «‹ Volver a Hablar» mide 22 px de alto y está al final de 22 situaciones. Las otras pantallas lo tienen arriba y de 44 px (`conversar-claro-full`).
2. **Conversar, oscuro:** «Escribe en italiano…» es gris sobre azul oscuro, 3,3:1 (`conv-oscuro`).
3. **Ruta y Progreso:** los títulos de dos líneas quedan pegados al texto de abajo; los de una línea tienen aire (`ruta-claro-full`, módulos 8 y 9). Dar siempre la misma separación.
4. **Módulo:** los nombres de las lecciones caben en 123 px y se parten en tres líneas, porque «Explicación» se repite en cada fila (`mod-claro-full`). Dar el ancho al nombre.
5. **Módulo:** hay textos que no cuadran. «0 de 3 textos de la app» muestra dos filas, ambas «Video». «Soltura» dice «Cuéntalo tres veces», pero abre primero tres pasadas de escucha, y tras hacer las tres rondas de habla sigue «pendiente» sin decir qué falta (`mod-abierto`, `soltura-1`).
6. **Verbos:** en la tabla, el verbo toca los botones de audio y «voz del sistema» sale en negrita con serifa (`verbo-1`). El botón para practicar «-are» queda después de más de 80 verbos (`verbos-claro-full`).
7. **Fin de tanda en Verbos y Transformar:** solo dice «0 de 10» o «1 de 8», sin lo fallado ni repetir (`vp-osc-fin`, `tr-oscuro-final`). «Entrena el oído» sí da un consejo y «Otra tanda».
8. **Fichas:** cada término está tan cerca de la explicación anterior como de la suya, y los ejemplos italianos van con la misma letra que el español (`fichas-claro-full`). Al pie aparece una nota interna: «para el plan de mejoras (4.5 y 4.10)».
9. **Oído:** «Oír otra vez» está pegado al recuadro de la pregunta (`oido-claro-1`).

## Lo que funciona

- **Corrección en las lecciones:** «Dijiste / Se dice» con la palabra clave en amarillo, significado, audio y motivo del error. Es lo mejor de la app (`ej-claro-error`, `ejo-00b`).
- **Acierto y pista:** el acierto es breve y verde; el fallo al completar da una segunda oportunidad y avisa que la nota cuenta el primer intento (`ej-claro-acierto`, `ej-claro-pista`).
- **Retomar:** al volver a la práctica sigue donde quedó y lo dice.
- **Hoy:** se entiende de un vistazo qué hacer, cuánto dura y dónde tocar. El plan cambia al elegir 15, 45 o 75 minutos.
- **Modo oscuro:** colores propios, no una inversión; legible salvo el caso anotado.
- **Verbos:** al tocar uno del final de la lista, la tabla aparece a la vista, con las formas irregulares en verde.
- **Cuéntalo tres veces:** sin micrófono avisa y deja seguir; el reloj se lee muy bien.

## Límites

- **La IA no respondió en ningún intento** (503). No se vio una conversación real ni una corrección de la IA; solo su aviso de error, que es claro y permite reintentar. No se sabe si es un corte pasajero o un límite diario, y no se contó como hallazgo.
- **Sin sonido:** no se escuchó ningún audio. En G1 se comprobó el cambio de palabras en pantalla, no qué palabra sonó.
- **«Transformar» solo se probó en modo de prueba,** porque un perfil vacío todavía no tiene frases ahí.
- **Modo de prueba:** añade una franja arriba que ocupa unos 80 px, muestra todos los módulos «En curso» y despliega las listas de Progreso. Eso no se juzgó.
- **Hablar:** el navegador no tiene micrófono; no se probó la grabación. La etapa «Soltura» no se completó entera.
- **Tema oscuro:** se vieron las doce pantallas y el panel de error, pero no se miró una captura del acierto. Los paneles desplegados de Hoy, Ruta, Módulo y Progreso solo se abrieron en claro.
