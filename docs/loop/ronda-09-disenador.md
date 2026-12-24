# Ronda 9 · Diseñador

Soy una IA que hace el papel de diseñador de producto móvil. No soy una persona, ni alumna real, ni hablante nativa de italiano. El juicio es independiente: no leí otros informes del loop, planes, continuidad, historial de git ni código de la app.

Fecha: 2026-12-24 · App compilada en `http://localhost:4317/` · 375 × 812 · modo de prueba · claro y oscuro.
Capturas: `docs/loop/capturas/ronda-09/disenador/`.

## Resumen

| Graves | Importantes | Menores |
|---|---|---|
| 0 | 4 | 14 |

| Medida | Valor |
|---|---|
| A1 · Impiden avanzar | 0 |
| A2 · Fallos que no impiden avanzar | 3 (hallazgos 1, 2 y 4) |
| A3 · Errores de consola | 0 al recorrer las pantallas; en el examen aparecieron cuando la IA externa no respondió (límite) |
| F1 · Jerarquía | 4 |
| F2 · Tipografía y espacio | 4 |
| F3 · Color e identidad | 4 |
| F4 · Respuesta y movimiento | 3 |
| F5 · Acabado | 4 |
| F6 · Novedad | 3 |
| F7 · Toque < 44 px / contraste insuficiente | 1 / 0 |

- **F1:** cada pantalla tiene un solo botón principal, abajo y siempre visible. Baja en el examen: la entrada y el resultado son párrafos corridos.
- **F2:** buen ritmo y buena separación entre español (sin serifa) e italiano (con serifa). Progreso es muy larga: unos 6.500 px con todo abierto.
- **F3:** crema, verde, terracota para el español y ámbar para lo corregido. El sistema se sostiene en oscuro.
- **F4:** el panel de error es lo mejor de la app (Dijiste / Se dice / Tu error). Los finales son lo más flojo: repaso, examen y registro de minutos dicen poco o nada.
- **F5:** sin desborde horizontal ni cortes en las pantallas medidas. Baja por la rúbrica oral sin estilo y algunos botones pegados.
- **F6:** los colores por idioma son propios; Ajustes, Progreso y el examen siguen siendo tarjetas y texto.
- **F7:** el único elemento pequeño es el enlace a la fuente de la tarea oral del examen (176 × 20). Contraste mínimo medido en oscuro: 6,52. En claro, ningún texto bajo el mínimo.

## Qué se usó

| Pantalla | Qué hice |
|---|---|
| Hoy | Cambié 15, 45 y 75 min; toqué el domingo; miré el plan tras un repaso, un registro y un examen |
| Ruta | Abrí A2 y «Cómo funciona» |
| Módulo 3 | Entré a una lección; miré las etapas antes y después de la sesión con pareja |
| Ejercicio | «Il, lo, l' y gli, i»: ejemplos, lectura, regla y práctica |
| Error corregido | «Amo gli giochi» y «È il stesso»; abrí «¿Por qué?»; recargué y siguió donde estaba |
| Progreso | Vacío, con minutos registrados y tras el examen |
| Italiano real | Cambié a 20 min y registré: sumó 20 a «Entender» |
| Examen A1 | Fallé, acerté, salí y retomé; dos recorridos completos hasta el resultado y otros parciales |
| Ajustes | Cambié tema y sonido; abrí secciones. No toqué copia, conexión, descarga ni reparación |
| Acento | Una tanda de 10 con aciertos y errores (3 de 10): los avisos y el recuento correspondieron |
| Repaso | Vacío; tarjetas falladas y acertada; fin de tanda |
| Pareja, módulo 3 | Las seis partes, pausa, correcciones y guardado |

## Graves

Ninguno.

## Importantes

### 1. Repaso: la tarjeta de una corrección presenta el error como si fuera el significado
- **Pantalla:** `#/repaso`, tarjetas nacidas de «Correcciones» en la sesión con pareja.
- **Qué hice:** anoté «la mia libro → il mio libro», guardé y abrí el repaso. Repetí con «ho andato → sono andata» y «no capisco → non capisco».
- **Qué se vio:** «Quieres decir: Antes escribiste: «la mia»» y, al corregir, «SIGNIFICA Antes escribiste: «la mia»». Pasa al fallar y al acertar. No aparece qué significa la frase, y la forma incorrecta ocupa el lugar de la traducción. Con «___ libro» también caben otras respuestas. Pasó con las tres tarjetas.
- **Capturas:** `repaso-tarjeta-claro.png`, `repaso-error-full.png`, `repaso-2-r.png`, `repaso-error-oscuro.png`.
- **Propuesta:** rótulo «Corrige lo que dijiste», la frase completa anterior tachada y sin bloque «Significa» si no hay traducción. Pedir la traducción, opcional, al anotar.

### 2. Examen: «Ya usaste el comodín de esta prueba» sin que exista ni se haya usado
- **Pantalla:** `#/hito/A1`, errores en las frases escritas y una de ordenar.
- **Qué hice:** fallé frases en exámenes nuevos, sin usar ningún comodín.
- **Qué se vio:** «Ya usaste el comodín de esta prueba: aquí la respuesta cuenta como fallo». La entrada del examen dice que no existe esa opción. Mientras la IA revisa, el mismo panel dice además «si es correcta, cuenta como acierto»: dos mensajes opuestos. Se repitió en tres exámenes. Una variante correcta («Esse sono sole») sí mostró «¡Correcto!», así que lo falso es el aviso.
- **Captura:** `hito-comodin.png` (el aviso queda más abajo en el panel; el texto se leyó en la página).
- **Propuesta:** quitar el aviso en el examen. Si hace falta, un solo estado: «Cuenta como fallo» o «En revisión».

### 3. Examen: el resultado manda a repasar «lo que más te costó» sin decir qué, y después no se encuentra
- **Pantalla:** resultado de `#/hito/A1`.
- **Qué hice:** terminé dos exámenes reprobados (18 % y 13 %) y busqué el resultado en Hoy, Progreso y la entrada del examen.
- **Qué se vio:** un párrafo centrado con siete cifras seguidas, «Repasa las lecciones que más te costaron» y un único botón, «Ver la ruta». Progreso sí calcula «Lo que más te cuesta» con «Practicar esto», pero el resultado no lo menciona ni enlaza. Al salir no encontré la nota: la entrada del examen no la muestra y «Mi nivel» dice «Todavía no hay resultados». Para una prueba de unos 47–62 min, es un final pobre.
- **Capturas:** `hito-oral-1.png`, `hito-resultado-2.png`, `progreso-tras-examen.png`, `hito-tras-reprobar.png`.
- **Propuesta:** una barra por parte con su mínimo, las tres lecciones más falladas con enlace, botón «Practicar esto» y el último resultado guardado en la entrada del examen y en «Mi nivel».

### 4. Examen: ayuda con el significado equivocado, «sole = sol» para «Ellas están solas»
- **Pantalla:** `#/hito/A1`, pregunta 41 de 58, «Escribe en italiano».
- **Qué hice:** llegué a la frase y la respondí. Volvió a salir en otros exámenes sorteados.
- **Qué se vio:** la ayuda dice «sole = sol», pero la respuesta es «Loro sono sole», donde «sole» es «solas». La ayuda desvía justo de la palabra que se necesita.
- **Capturas:** `hito-escribir.png`, `hito-sole.png`, `hito-sole-repetido.png`.
- **Gravedad:** la vara llama grave a «enseña algo falso». Lo dejo en importante porque el significado existe en italiano, el error está en aplicarlo a esta frase y la corrección muestra la traducción correcta. Es una decisión discutible.
- **Propuesta:** «sole = solas (también: sol)», como ya se hace con «vivi = vivos (también: tú vives)», y revisar otras palabras con dos significados.

## Menores

1. Repaso: tras fallar la única tarjeta, sale un visto grande y «Terminaste esta tanda», sin mencionar el fallo ni cuándo vuelve (`repaso-tras-error.png`).
2. Repaso: dice «una corrección de tu texto» aunque venga de la conversación con la pareja.
3. Hoy: calcula 8 min de repaso para una sola tarjeta (`pareja-guardada-hoy.png`).
4. Italiano real: al registrar minutos vuelve a Hoy sin ninguna confirmación (`real-hecho.png`).
5. Italiano real: la propuesta para alguien en el módulo 1 fue un pódcast explicado en inglés; «30 min» queda solo en otra fila (`real-claro.png`).
6. Pareja: pasar las seis partes en menos de un minuto marca la etapa como hecha, aunque pide 30 min.
7. Pareja: en la última parte conviven «Terminar ahora» y «Terminar» (`pareja-6.png`).
8. Examen: la entrada es un muro de texto con porcentajes y excepciones (`hito-claro.png`).
9. Examen: Ruta anuncia «40 preguntas», pero son 58, más 6 textos y una tarea oral (`ruta-a2.png`).
10. Examen: dice «No hay pistas», pero muestra recuadros de «Ayuda».
11. Examen: la duración estimada cambia según lo rápido que respondes (62, 61, 47 min), incluso a mitad de la prueba. La tarea oral pide «hasta 2 minutos» y el reloj marca «unos 4 min» (`hito-hablar.png`).
12. Examen: «Descartarlo y empezar un examen nuevo» borra lo entregado con un toque, sin confirmar. El texto es claro y está lejos del botón principal (`hito-oral-volver.png`).
13. Examen, parte oral: la autoevaluación usa el recuadro y los botones de opción del navegador, sin el estilo de la app; se puede pedir el resultado sin marcar nada y cuenta 0 (`hito-rubrica.png`).
14. Botones pegados al elemento de arriba: «Probar conexión» y «Reiniciar la prueba» en Ajustes, «‹ Volver» en la parte oral (`ajustes-abierto.png`, `hito-hablar.png`).

## Límites

- Navegador de escritorio que imita un teléfono: sin iPhone real, teclado en pantalla, gestos ni lector de pantalla.
- No se oyó el audio. En acento comprobé que el aviso corresponde a la opción tocada, no que la voz acentúe bien.
- Sin micrófono: la parte oral se recorrió sin grabar.
- La IA externa respondió a veces y otras no. Una de sus explicaciones sobre «i giochi» fue confusa (dijo que empieza con «gn»); viene avisada como IA y no se cuenta como hallazgo.
- El examen se respondió casi todo mal a propósito y por programa: no vi la pantalla de aprobado.
- El modo de prueba abre todo y muestra «En curso» en módulos sin empezar; no se juzga como fallo. También añade una franja superior que quita altura.
- El movimiento se juzgó por capturas y estados, no por video.
- Contraste y zonas de toque se midieron con un programa auxiliar en las doce pantallas, con secciones abiertas. Sin medir: el interior del examen (salvo los tamaños que imprime el navegador de prueba) y, en oscuro, el interior de la sesión con pareja.
- Al inicio, parte de mis órdenes llegó al navegador del lector principiante, por un archivo auxiliar con el mismo nombre en la carpeta temporal compartida. Quedaron capturas mías en `capturas/ronda-09/principiante/` (nombres `*-claro*` y `*-oscuro*`). Repetí todas las mías desde una carpeta propia.
