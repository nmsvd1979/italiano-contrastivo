# Ronda 14 · Diseñador

Soy una IA en el papel de un diseñador de producto móvil exigente. No soy una persona, ni un alumno, ni hablante nativo de italiano. Juzgué la app usándola y mirando capturas, sin leer su código, el plan, el registro ni los informes de otras rondas.

## Resumen

- **Graves: 0. Importantes: 3. Menores: 23.**
- A1 = 0 · A2 = 8 · A3 = 0 errores propios.
- F1 = 4 · F2 = 4 · F3 = 4,5 · F4 = 3,5 · F5 = 3,5 · F6 = 3,5 (promedio 3,8).
- F7 = 17 zonas de toque de menos de 44 px y 0 textos con contraste insuficiente.

Las pantallas de llegada están cuidadas en claro y en oscuro. Lo débil está dentro de las tareas largas y en sus cierres: ubicación, relato con huecos, tarea oral y resultado del examen.

## Qué recorrí

Doce pantallas a 375 × 812, en claro y oscuro.

- **Fijas:** Hoy, Ruta, módulos 1 de A1 y 4 de A2, un ejercicio antes de responder, un error corregido y Progreso.
- **Sorteadas:** `#/hito/A2`, `#/modulo/a2m04/salida`, `#/biblioteca`, `#/escribir`, `#/ubicacion` y `#/debiles`, esta última con y sin fallos previos.

Uso de cada una:

- **Examen A2:** una vez completo, con respuestas buenas y malas (60 %), y una segunda vez hasta el relato.
- **Ubicación:** cuatro veces.
- **Salida de a2m04:** juego de rol, tarea oral (dos veces), preguntas por voz y mensaje escrito.
- **Escribir:** reconstrucción de un texto y paso al siguiente. «Mi propio texto» solo lo abrí.
- **Lecciones:** `u10` entera y la práctica de `u83`.
- **Lo que más te cuesta:** una tanda de 10 frases con su repaso.
- **Biblioteca, Hoy y Ruta:** filtros, registro de tiempo, planes de 15 y 75 minutos, días de la semana y niveles desplegados.
- **Modo real vacío:** un vistazo a las pantallas, sin responder nada.

## Medidas

| Medida | Valor | Detalle |
|---|---|---|
| A1 | 0 | Todo se pudo terminar. |
| A2 | 8 | Importantes 1, 2 y 3; menores 1, 5, 9, 14 y 16. |
| A3 | 0 | La consola solo mostró respuestas 503 y una 429 de la IA externa, que es un límite declarado. |
| F1 | 4 | Hoy, Ruta y módulo dejan claro qué toca. Falla tras entregar en el examen, con tres botones principales a la vez. |
| F2 | 4 | Buen ritmo y buena serif para el italiano. Progreso es largo y denso. |
| F3 | 4,5 | Terracota para el español, menta para el italiano y ocre para A2: se reconoce como propio. |
| F4 | 3,5 | Acierto y error responden muy bien. El relato y el cierre de la tarea oral, no. |
| F5 | 3,5 | Sin desbordes en claro ni oscuro. Quedan controles sin estilo, un crédito roto y desplazamientos heredados. |
| F6 | 3,5 | Los paneles de contraste y la ruta se alejan de la plantilla. Progreso y las autoevaluaciones vuelven a ella. |
| F7 | 17 | 6 huecos del relato (108 × 37), 9 opciones de la autoevaluación oral (290 × 25), el título de la propuesta en Biblioteca (288 × 24) y «Examen A2 de la app» en Progreso (159 × 22). Igual en ambos temas. Contraste de textos: 0. |

F7 se midió por programa en las doce pantallas y en los estados de ejercicio, error, autoevaluación y mensaje revisado. No cuenta controles desactivados, y no evalúa texto sobre imágenes. El borde del hueco del relato tiene un contraste de 1,24:1; no es texto y por eso no entra en la cuenta.

## Graves

Ninguno.

## Importantes

### 1. La ubicación vuelve a preguntar frases cuya respuesta acaba de mostrar

- **Pantalla:** `#/ubicacion`.
- **Qué hice:** dos recorridos con respuestas mixtas, dejando un módulo «a medias».
- **Qué se vio:** la portada promete «frases que todavía no viste», pero la revisión lección por lección repite oraciones del bloque anterior.
  - Primer recorrido: 4 de 8. «Quizás no es joven.» y «Ciao, tu sei Ana?» salieron idénticas; «¿Cómo se llama este juego?» y «Non so niente sul Giappone», en otro formato.
  - Segundo recorrido: 2 de 8, «Ese enorme mamífero se llama elefante» y «Sé que tienes razón». Las había fallado y la app me había enseñado la respuesta.
- **Efecto:** en el segundo recorrido tres lecciones quedaron como sabidas, y dos de ellas se apoyaban en una frase fallada un minuto antes. La app puede dar por sabido lo que solo se recordó. Lo atenúa que vuelven en los repasos.
- **Confirmación:** dos recorridos.
- **Capturas:** `11j-ubic-06.png`, `11j-ubic-22.png`, `11l-mapa-mixto.png`.
- **Propuesta:** excluir de la revisión toda oración ya mostrada en la sesión. Si faltan frases, no enseñar la respuesta durante la ubicación.

### 2. En el relato del examen, tocar un hueco parece no hacer nada

- **Pantalla:** `#/hito/A2`, «Relato · elige el tiempo de cada hueco».
- **Qué hice:** toqué el primer hueco.
- **Qué se vio:** las opciones aparecen debajo del texto, fuera de la pantalla. El hueco solo cambia de borde punteado a continuo, casi invisible. Un segundo toque en el mismo hueco esconde las opciones. La consigna no dice que haya que tocar el hueco, y al elegir no se pasa al siguiente: son 12 toques para 6 huecos.
- **Medida:** las opciones quedan entre 969 y 1027 px en una pantalla de 812. Sin la banda del modo de prueba quedarían entre 887 y 945, según cálculo.
- **Confirmación:** dos exámenes con relatos distintos, uno en claro y otro en oscuro. En la práctica de `u83` el texto es más corto y asoma el borde de las opciones; sin la banda probablemente se verían.
- **Capturas:** `07r-relato-abierto.png`, `07r-relato-completa.png`, `07r2-toque1.png`, `07r2-toque2.png`, `04f-relato-tocado.png`.
- **Propuesta:** opciones en una hoja fija abajo, hueco activo con relleno de color, avance automático al siguiente y consigna «Toca cada hueco y elige».

### 3. La tarea oral de la salida ofrece «Ver mi resultado» y no muestra ninguno

- **Pantalla:** `#/modulo/a2m04/salida`, «Le mie compere».
- **Qué hice:** terminé la tarea sin marcar la autoevaluación y, otra vez, marcándola completa tras 62 segundos.
- **Qué se vio:** el botón devuelve a la lista, a mitad de página, sin nota ni resumen. El juego de rol y las preguntas por voz sí tienen cierre. Además:
  - La autoevaluación usa controles del navegador sin estilo, con nueve filas de 25 px de alto.
  - El consejo no tiene sentido: «Para la próxima: lo dije en italiano, sin pasar al español; alguien que habla italiano me entendería».
  - Dice «Se sumaron 0 min» tras un minuto hablando.
  - Pide «Escúchate» aunque no haya grabación.
- **Efecto:** hablar es lo que más cuesta, y aquí el esfuerzo termina sin respuesta.
- **Confirmación:** dos veces.
- **Capturas:** `08b-res-c.png`, `08b2-marcado-c.png`, `08b2-res.png`, `08z-auto-claro.png`, `08z-auto-oscuro.png`.
- **Propuesta:** pantalla de cierre con lo logrado, los minutos y una sola cosa que repetir. Usar los segmentos «No / In parte / Sì» que ya existen en la hoja de la pareja.

## Menores

**Examen**

1. La pantalla conserva el desplazamiento: «Un texto» sale cortado y el veredicto «Todavía no» queda fuera de vista (`07w-texto2.png`, `07z-5.png`).
2. La parte escrita no tiene × ni volver, aunque las reglas dicen que se puede salir. Al reabrir sí retoma (`07v-escritura.png`).
3. La duración anunciada cambia en cada apertura (de 104 a 91 min). «Seguir donde lo dejaste» no dice por dónde vas, y el contador de 61 no incluye textos, escritura ni oral.
4. Tras entregar hay tarjetas dentro de tarjetas y tres botones verdes principales. Con 0 errores dice igual «todavía no cuenta: hacen falta 2 errores o menos» (`07w-texto2-entregado.png`, `07v-escritura-entregada-c.png`). El resultado final tampoco explica que un mensaje con 3 errores no cuenta.

**Salida**

5. El primer toque en «Revisar» se pierde si el botón cae en la franja de la barra inferior, que reaparece al soltar el campo (`08f-tap-perdido.png`). Se repitió siempre en esa posición; con el botón más arriba funciona. No lo probé con teclado de iPhone.
6. El mensaje queda «✓» con errores detectados y sin los pronombres que pide la consigna, y no avisa que quedó hecho.
7. «‹ Volver» va pegado a «Empezar» y a «Terminé» (`08b-tarea-c.png`, `08c-voz.png`).
8. En las preguntas por voz «Bien» destaca en verde frente a «Casi» y «Otra vez»; en el juego de rol son iguales.
9. Crédito roto: «sin revisión de un hablante nativo: . Tarea escrita por la IA…». Otro repite la autoría dos veces.

**Relato, práctica y lección**

10. El hueco errado solo se tacha en gris, y «Ver la traducción» sale en rojo dentro del panel verde de aprobado (`07s-relato-fin.png`).
11. El contador de palabras se queda en «1/1» mientras la barra avanza (`04-lec.png`).
12. En «Ahora tú» el mismo error se explica dos veces (`04d-dilo.png`).
13. El fin de práctica dice que 13 fallos cuentan para «Lo que más te cuesta», pero Progreso muestra «2 de 12».

**Lo que más te cuesta**

14. Al cerrar la tanda, donde debería ir la traducción aparece la consigna del ejercicio (`12g-fin-osc.png`).
15. Vacío, dice «No tienes puntos débiles ahora» aunque no haya datos o se acabe de fallar un examen (`12b-debiles.png`). Mejor: «Todavía no hay datos suficientes».

**Ubicación**

16. El total de preguntas crece durante la prueba (de 22 a 26).
17. «No lo sé» no muestra la respuesta y el error sí. En audio dice «La respuesta de la app dice…» en vez de «se oye».

**Escribir**

18. Invita a escribir «con tus palabras», pero cuenta solo palabras exactas.
19. La lista de unos 145 textos es un desplegable único y mezcla títulos en español e italiano.

**Biblioteca y módulo**

20. La propuesta de hoy se repite idéntica como primera ficha, y es un curso explicado en inglés.
21. Hay notas en primera persona de quien hizo la app: «No encontré un video corto…», «No pude confirmar si…».

**Progreso**

22. Es muy largo (unos 4.400 px) y mezcla el avance con explicaciones de método. Hay descripciones que empiezan con un «·» suelto (`06b-progreso-tras-fallos.png`).
23. Llama «Diagnóstico» a lo que en otra pantalla es «Qué sabes y qué no», y muestra fechas como 2026-12-25.

## Lo que funciona y conviene no tocar

- La corrección «Dijiste / Se dice», con la causa del error en una frase y la regla plegada.
- El examen guarda y retoma en cada parte.
- La práctica oral sin micrófono está bien resuelta: se puede seguir en voz alta.
- La barra inferior con una sola acción principal en Hoy y en el módulo.
- El modo oscuro es coherente en las doce pantallas.

## Límites

- Lector simulado. No demuestra que alguien aprenda.
- Chromium emulado, no un iPhone. No probé teclado en pantalla, instalación ni uso sin conexión.
- Sin micrófono. No escuché el audio ni juzgué su calidad.
- La IA externa respondió 503 o 429: no evalué sus explicaciones. La app le envió sola algunas frases de prueba como «non lo so», sin datos personales.
- No toqué «Corregir con IA», «Copiar el encargo» ni los enlaces externos.
- Casi todo se hizo en modo de prueba, con una banda superior de unos 82 px que no existe en el uso real.
- Leí los datos de contenido servidos solo para obtener respuestas y avanzar; no para juzgar.
- El italiano no fue revisado por un hablante nativo.
- Los menores se vieron al menos una vez; no repetí todos.

Las capturas están en `docs/loop/capturas/ronda-14/disenador/`, carpeta que git ignora.
