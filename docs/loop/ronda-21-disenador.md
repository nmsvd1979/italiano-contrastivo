# Ronda 21 · Diseñador

**Quién escribe:** una IA (Claude) que hace de diseñador de producto móvil exigente. No es una persona, ni un alumno real, ni un hablante nativo. El juicio se hizo usando la app y mirando las capturas, sin leer el código, los planes ni los informes anteriores.

**Cómo:** app compilada en `http://localhost:4317/`, perfil propio y vacío, 375 × 812, claro y oscuro. Se usó sobre todo el modo de prueba; Hoy, la Entrada del módulo 1 y la primera lección se repitieron además en modo normal. Capturas en `docs/loop/capturas/ronda-21/disenador/` (carpeta local, fuera de git).

## Cuentas

| Gravedad | Cantidad |
|---|---|
| Graves | 0 |
| Importantes | 1 |
| Menores | 25 |

## Medidas

| Medida | Valor | Nota |
|---|---|---|
| A1 · Impiden avanzar | 0 | Todo lo empezado se pudo terminar |
| A2 · No impiden avanzar | 2 | Menores 3 y 18 |
| A3 · Errores de consola | 0 | En todo el recorrido (sin contar los 503 del bloqueo de internet) |
| F1 · Jerarquía | 4 | Un botón principal claro abajo en casi todas. Fallan la soltura (el paso siguiente queda en blanco, bajo «Pasada anterior») y «Hablar y escribir», donde nada destaca |
| F2 · Tipografía y espacio | 4 | Italiano con serifa y español sin ella: se distinguen de un vistazo. Pesan los párrafos largos en Escribir, la Biblioteca y los resultados |
| F3 · Color e identidad | 4 | Melocotón para el español, verde para el italiano y amarillo para lo que cambia, igual en toda la app. Cada módulo tiene sello |
| F4 · Respuesta y movimiento | 4 | Acierto, error, segundo intento y cierre se diferencian bien. Baja por el importante 1 y los menores 1, 2 y 5 |
| F5 · Acabado | 4 | Oscuro cuidado y sin desborde horizontal. Quedan detalles sueltos |
| F6 · Novedad | 3 | Ruta, Progreso, tabla de contraste y ejercicios tienen carácter. Escribir, Biblioteca, «Hablar y escribir» y las entradas a la prueba y al examen siguen siendo tarjetas claras con texto y botones |
| F7 · Zonas de menos de 44 px | 0 | |
| F7 · Contraste insuficiente | 0 | El peor valor anotado fue 5,1 en claro y 5,87 en oscuro (mínimo exigido: 4,5) |

F7 se midió por programa en diez pantallas, con los desplegables abiertos, y en un ejercicio de escribir (antes, error y acierto), en claro y oscuro. Quedan fuera los botones inactivos. La casilla se midió con su etiqueta, que también se toca. El peor contraste se anotó solo en parte de las pantallas; que ninguno baje del mínimo se comprobó en todas.

## Qué se usó

| Pantalla | Qué se hizo |
|---|---|
| Hoy | 15, 45 y 75 min, días de la semana, «Cómo empezar»; el plan antes y después de la Entrada y de varios pasos de la lección |
| Ruta y módulo | Abrir módulos y volver; ver que cambian tras aprobar |
| Ejercicio y error corregido | Entrada del módulo 1 completa; lección 1 completa (palabras, ejemplos, lectura, regla, práctica, «Ahora tú» y prueba), fallando y luego aprobando con 10/12 y 12/12 |
| Progreso | Antes y después de aprobar; «Practicar esto» |
| `#/modulo/m06/cierre` | Calentamiento; prueba suspendida (2/19 y 7/19) y aprobada (16/20); salir y retomar |
| `#/modulo/m08/fluidez` | Tres pasadas con su pregunta, fallando y acertando, y «Cuéntalo tres veces» |
| `#/hito/A2` | Examen completo: 61 preguntas, 6 textos, 2 escritos y parte oral; salir y retomar en la 42. La nota (22/94, 23 %) cuadra |
| `#/modulo/a2m04/salida` | Un juego de rol completo, preguntas por voz y el mensaje escrito |
| `#/biblioteca` | Filtros, «Ver más» y registrar minutos |
| `#/escribir` | Reconstrucción de 5 fragmentos y texto propio |

En las tandas revisadas, lo que se mostró tras tocar correspondía a lo preguntado: la frase del texto que justifica cada respuesta, la nota y el avance. Las excepciones están abajo.

## Graves

Ninguno.

## Importantes

### 1. La revisión del texto propio no dice dónde está el error
- **Pantallas:** `#/escribir` → «Mi propio texto», y `#/modulo/a2m04/salida` → mensaje escrito, que es un paso obligatorio.
- **Qué hice:** escribir un texto con errores típicos y tocar «Revisar».
- **Qué se vio:** la app nombra una palabra suelta. No la marca en el texto, no muestra el trozo de frase y no dice cuántas veces falla.

| Texto escrito | Lo que muestra la app | El problema |
|---|---|---|
| «Vado **a** casa e poi chiamo **a** Maria. Domani scrivo **a** Luca e vado **a** Roma **a** vedere **a** mia nonna.» | «a» → bórralo (un solo aviso) | Hay seis «a»: sobran dos y cuatro están bien |
| «Ho visto **a** Paolo e ho parlato **a** Luca.» | «a» → bórralo | Sobra la primera; la segunda está bien |
| «Mi **piace** i libri e mi **piace** la musica.» | «piace» → piacciono. «Son varios, y el verbo concuerda con ellos.» | Hay dos «piace» y solo uno está mal |
| Mensaje de a2m04 con «Ho scritto a Marta… ho visto a Paolo» | «a» → bórralo | «A Marta» está bien; «a Paolo», no |

- **Por qué importa:** quien no sabe la regla puede borrar la «a» correcta y salir creyendo que «scrivo Luca» está bien. La explicación da una pista (nombra verbos típicos), pero deja al alumno la parte difícil. Cuando el aviso trae dos palabras («ho andato», «La mio») sí se ubica.
- **Repetido:** ocho revisiones con textos distintos, en las dos pantallas; siempre igual.
- **Capturas:** `v-a-f`, `v-b-f`, `v-c-f`, `esc-rev-a-f`, `esc-rev-c-f`, `esc-rev-d-f`, `sal-msg-rev-f`.
- **Propuesta:** mostrar el trozo con la palabra resaltada en amarillo, como en los ejercicios: «…chiamo **a** Maria…» → «chiamo Maria». Un aviso por cada aparición, en el orden del texto.

## Menores

El primero es el más cercano a importante.

1. **La app corrige y a la vez duda.** Prueba de la lección 1, «buenas noches (al despedirse)» respondido con «buonasera»: el título dice «No es así» y debajo «La app no sabe si lo tuyo también vale»; en «¿Por qué?» añade «Es otra frase». Es la confusión central de esa lección, y con la frase entera («Buonanotte, signora. Come sta?») sí la explica bien. Pasó en todos los intentos. Queda en menor porque la forma correcta, el tachado y la regla están a la vista, y porque con internet la IA podría explicarlo (no comprobado). `y-a-0`, `buonasera-2`. Propuesta: usar aquí la explicación que ya existe para la frase entera.
2. **Significado mezclado con un rótulo de la tabla.** «“buongiorno” es “buenos días” o “De día”»; «“buonasera” es […] o “Desde media tarde (la hora varía según la región)”». Sale en casi todos los fallos de saludos. `norm-pru1-5`, `norm-pru1-10`. Propuesta: dejar solo la traducción.
3. **Hoy marca una lección que no se hizo.** Con 15 min y solo la Entrada hecha, el plan muestra «Entrada ✓» y además «Lección ✓ Hecho hoy, 8 min». Con 45 min la lección sale pendiente. Visto una vez, en modo normal. `norm-hoy-1-15`. Propuesta: quitar esa fila o poner «Lección: mañana».
4. **Biblioteca:** registrar minutos suma con un toque y no se puede deshacer. `bib-reg-30`, `bib-reg-60`.
5. **«Tu versión es distinta» lleva ✕ roja,** aunque no cuenta y la app no sabe si está mal. `cierre-v8`. Propuesta: signo y color neutros.
6. **Prueba final:** «Io essere bene no» recibió «no reconoce ningún error» y quedó fuera de la nota, cuando es claramente incorrecto.
7. **Soltura:** tras responder, «Siguiente pasada →» queda en blanco y bajo «Pasada anterior», y se sale con «← Salir» al fondo, distinto del resto. `flu-error`, `flu-p2-ok`.
8. **«Versión local» flota a media pantalla** en diálogos y preguntas por voz. `sal-rol2`, `sal-rolc-8`, `sal-voz1`.
9. **Examen a medias:** «Vas por la pregunta 42 de 61» queda bajo el pliegue y la Ruta no lo avisa. `hito-volver`, `hito-salir`.
10. **Dictado fallado:** dos mensajes seguidos dicen lo mismo. `hito-q56`.
11. **Párrafos de varias líneas centrados** en los resultados; cuestan más de leer. `hito-res-f`, `prac-final`.
12. **Escribir → Reconstruir:** pestañas, nivel, selector y una procedencia repetida («Texto escrito por la IA… (Texto propio del proyecto…)») empujan la tarea hacia abajo. `esc-rec-2`, `esc-rec-comp`.
13. **Rótulo «La regla» sobre una lista de vocabulario** («il governo, il parlamento, il ministro») en el examen, pregunta 35.
14. **Juego de rol:** la consigna está escrita para Giulia aunque se elija a Marco. `sal-rol1`.
15. **Frase que no concuerda:** «comprueba que tu respuesta:» seguido de «Usas al menos 3 veces…». `sal-msg-rev-f`.
16. **Prueba final sin «No lo sé»:** hay que escribir algo para seguir.
17. **Prueba final:** aparece «En esta lección practicas…» dentro de una prueba, y que solo cuenta el orden guardado se avisa recién al fallar.
18. **Examen, texto entregado:** queda en una caja pequeña con desplazamiento propio y la primera línea cortada. `hito-esc-entregado`. Propuesta: que la caja crezca con el texto.
19. **Corte «hasta lue-go»** en Emparejar. `u37-pal-4`.
20. **Un desplegable centrado** («La que no cuenta: así la tiene la app») y los demás a la izquierda. `cierre-fin-mal-full`.
21. **Escribir y Biblioteca no tienen enlace para volver;** solo la barra inferior.
22. **Calentamiento:** no dice en qué pregunta vas ni cómo te fue.
23. **Palabras:** al fallar no dice qué significa lo que elegiste; en el calentamiento sí.
24. **«Freemium» sin explicar** en la Biblioteca.
25. **«Hablar y escribir»:** ningún botón destaca cuál es la siguiente tarea.

## Visto y no contado como hallazgo
- «En curso» en los módulos 2 a 12, «Lección» en Hoy frente a «Entrada» en la Ruta y etapas dadas por hechas: son efectos del modo de prueba. En modo normal, Hoy, Ruta y módulo coinciden.
- Un espacio en blanco arriba al terminar la segunda pasada de la soltura (`flu-p2-fin`): se vio una vez y no se intentó reproducir. Puede ser de la captura.

## Lo que conviene conservar
- El código de colores español, italiano y lo que cambia, igual en la regla, el ejercicio y el error.
- La hoja de corrección: lo dicho, lo correcto, el significado, el audio y el porqué, en ese orden.
- La mezcla de tareas del examen y poder retomarlo donde quedó.
- Que la app diga cuándo no sabe, sin micrófono o sin IA, y deje seguir.

## Límites
- Lector simulado por una IA: sirve para comparar rondas, no para afirmar que alguien aprende.
- Sin internet: la IA externa respondió 503 y no se vio ninguna corrección suya ni los videos externos. Sin micrófono: no se probó hablar.
- No se escuchó ningún audio; solo se vio que los controles responden.
- Chromium emulado, no un iPhone real: no se probó el teclado, el gesto de volver ni la app instalada.
- El italiano no lo revisó un nativo.
- Casi todas las capturas llevan el aviso del modo de prueba (unos 82 px), que baja el contenido.
- Las notas F1 a F6 son una opinión razonada, no una medición.
