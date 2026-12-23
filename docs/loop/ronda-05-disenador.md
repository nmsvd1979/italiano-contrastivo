# Ronda 5 · Informe del diseñador

**Quién evalúa:** una IA (Claude) en el papel de diseñador de interfaces móviles. No es una persona, ni un alumno, ni un hablante nativo. Juzga capturas de un navegador de prueba (Chromium, 375 × 812), no un iPhone.

**Cómo se hizo:** perfil vacío en `http://localhost:4321/`. Hoy, Ruta, módulo 1, Progreso y Práctica extra, en uso normal; tarjeta de palabra, explicación, ejercicios y fin de lección, en modo de prueba (su franja superior no se cuenta; la Entrada en oscuro también se capturó así). Las doce pantallas se miraron en claro y en oscuro. Contraste, zonas de toque y animaciones se midieron con un programa aparte. Capturas en `docs/loop/capturas/ronda-05/disenador/`.

## Medidas

| Medida | Valor | Detalle |
|---|---|---|
| A1 · Impiden avanzar | **0** | |
| A2 · No impiden avanzar | **0** a 375 × 812 | Hay 1 tapado parcial solo con la pantalla reducida a 480 px de alto (hallazgo 1); no se suma porque es una simulación |
| A3 · Errores de consola | **3 avistamientos** | Todos «503» al cargar un recurso, durante ejercicios con revisión de la IA. La app siguió bien. En las pasadas de medición (claro y oscuro): 0 |
| F1 · Jerarquía | **4** | Un botón principal evidente por pantalla y siempre abajo. En Hoy compiten «Cómo empezar», la meta, el tiempo y el plan antes de ver la semana |
| F2 · Tipografía y espacio | **4** | Italiano con serifa y español sin ella: útil y constante. Fallan detalles de separación y saltos de línea |
| F3 · Color e identidad | **4** | Crema, verde, terracota para el español y ámbar para lo que cambia: código propio y con sentido. Los emojis del sistema y el violeta sin explicar lo diluyen |
| F4 · Respuesta y movimiento | **4** | Panel que sube (300 ms), sacudida al fallar (320 ms), anillo de resultado (600 ms), palabra corregida en ámbar. El cierre de lección es correcto pero sobrio |
| F5 · Acabado | **4** | Oscuro cuidado y sin cortes. Quedan signos sueltos, un guion partido y columnas desparejas |
| F6 · Novedad | **3** | El par español/italiano y la corrección son propios; Hoy, Progreso y Práctica extra siguen siendo tarjetas con botones |
| F7 · Toque < 44 px | **0** | 13 estados medidos por tema |
| F7 · Contraste insuficiente | **0** | Mínimos 4,5:1 (3:1 en texto grande). Excepción no contada: fichas ya usadas de «Ordena», inactivas, 1,39:1 en claro y 1,68:1 en oscuro |

Otros datos: sin desborde horizontal; texto más pequeño, 11 px (Progreso); en el resto, 12 px o más.

## Graves
Ninguno.

## Importantes
Ninguno. Los hallazgos de abajo son detalles: ninguno baja *con claridad* el aprendizaje o las ganas de seguir. El 1 y el 2 son los que más conviene atender.

## Menores

1. **La pista puede quedar tapada con poca altura.** Escribir, tras el primer fallo, a 480 px de alto (altura aproximada con teclado abierto).
   - Se ve: «Todavía no. Pista…» asoma cortado tras la barra de «Comprobar» y la página no se desplaza sola.
   - Importa: la ayuda es el objetivo del segundo intento. A 812 px se ve completa.
   - Propuesta: desplazar la pista a la vista al aparecer. Antes, comprobarlo en el iPhone: si ahí ocurre, habría que reconsiderar la gravedad.
   - Captura: `15-alto-480-pista`.
2. **El tiempo de la lección no cuadra.** Hoy, tras completar una lección (modo de prueba).
   - Se ve: «Lección · Palabras, Ejemplos, Lectura, Regla, Práctica, Ahora tú y Prueba · 15 min». La ficha de esa misma lección (`#/unidad/u37`) dice «≈ 31 min en 7 pasos».
   - Importa: promete en 15 minutos lo que la app estima en 31.
   - Propuesta: nombrar solo los pasos que caben, o decir «15 de 31 min». También acorta un detalle de cuatro líneas.
   - Captura: `14-hoy-tras-leccion-claro-full` (los 31 min se leyeron en el texto de la ficha, sin captura).
3. **«Lo que falló» muestra solo las frases correctas.** Fin de prueba no aprobada.
   - Se ve: «Abbiamo ordinato il pasto.» bajo ese título, sin lo que escribió la persona.
   - Importa: puede leerse como que esa frase está mal, y se pierde la comparación.
   - Propuesta: titular «Así se dice» o mostrar «Dijiste / Se dice», como en el panel de error.
   - Captura: `10-prueba-fin-mal-full`.
4. **Dos respuestas distintas en el mismo panel.** Error en la prueba, con la IA.
   - Se ve: arriba «Se dice: Abbiamo ordinato il pasto»; más abajo, la IA cierra con «Así quedaría: Abbiamo ordinato il cibo».
   - Importa: el principiante no sabe cuál vale.
   - Propuesta: que la IA parta de la frase de la app, u ocultar «Así quedaría» si difiere.
   - Captura: `09-error-prueba-claro` (se ve el inicio; el resto está en el texto, al desplazar).
5. **El panel de error cambia de altura solo.** Escribir.
   - Se ve: «La IA está revisando tu frase…» desaparece sin resultado y el panel baja unos 25 px.
   - Importa: se mueve lo que se está leyendo y no se sabe qué pasó con la revisión.
   - Propuesta: reservar el espacio y cerrar con un mensaje breve, p. ej. «La IA no respondió».
   - Capturas: `09-error-escribir2-claro`, `09-error-escribir3-claro`.
6. **Signos sueltos en «Ordena las palabras».**
   - Se ve: con el renglón vacío hay un «!» solo a la izquierda; con tres fichas, el punto cae solo a la línea siguiente y el área crece.
   - Importa: parece un error de dibujo y empuja las fichas.
   - Propuesta: mostrar el signo solo cuando haya fichas, unido a la última, y reservar dos renglones.
   - Capturas: `07-ordenar-signo-suelto`, `07-ordenar-medio`.
7. **Guion partido.** Portada de la lección 68.
   - Se ve: «(no -» al final de una línea y «ado, -ido)» en la siguiente.
   - Importa: es justo la terminación que se enseña. En la regla sí se mantiene unida.
   - Propuesta: usar allí el mismo guion que no se parte.
   - Captura: `06d-indice-claro`.
8. **Violeta sin explicación.** Barra de pasos de la lección.
   - Se ve: los pasos hechos son violetas; en Ruta el avance es verde.
   - Importa: dos colores para la misma idea.
   - Propuesta: verde con marca de hecho.
   - Capturas: `06d-indice-claro`, `02-ruta-claro`.
9. **Emparejar: columnas desparejas y color prestado.**
   - Se ve: las fichas de la izquierda no se alinean con las de la derecha, de altura variable. La instrucción va en la caja terracota que en otras pantallas marca la frase en español.
   - Importa: cuesta recorrerlo y se debilita el código de color.
   - Propuesta: filas de igual altura y la instrucción como texto normal.
   - Captura: `05-palabra-ejercicio`.
10. **Separaciones irregulares.**
    - «Escuchar / Lento» casi pegado a la caja verde (`07-escucha-hueco-claro`).
    - «Lecciones» y «Textos» casi se tocan, y una línea empieza por «· 4 lecciones» (`02-ruta-claro`).
    - En «hecho hoy», la segunda línea cae bajo la marca y no bajo el texto (`14-hoy-tras-leccion-claro-full`).
    - La «×» queda unos 2 px más baja que la barra de avance (`07-ejercicio-antes-claro`).
    - Propuesta: 12 px entre audio y frase, etiquetas más cortas y sangría alineada.
11. **La regla se centra tras suspender.**
    - Se ve: el párrafo y «No digas / Di» centrados; en la lección van a la izquierda.
    - Propuesta: alinear a la izquierda.
    - Captura: `10-prueba-fin-mal-full`.
12. **Textos poco naturales.**
    - «la respuesta de la app dice «scusi signora»» suena a máquina; mejor «se dice…» (`09-error-dictado-claro`).
    - «· no cambia» junto a un saludo no se entiende sin contexto; quitarlo en saludos (`05-palabra-claro`).
    - El hueco solo dice «Quieres decir»; falta «Completa la frase» (`07-ejercicio-5`).
13. **Ruta termina en relleno.**
    - Se ve: tres filas «(próximamente)» con un punto como icono, entre el examen de A1 y A2.
    - Importa: alarga la lista sin ofrecer nada que tocar.
    - Propuesta: agruparlas en un desplegable.
    - Captura: `02-ruta-claro-full` (la barra inferior aparece en medio por ser captura completa).

## Qué está bien
- **La corrección es lo mejor de la app:** lo dicho tachado, lo correcto con la palabra exacta en ámbar, el significado, el audio y una causa concreta («terminaste en -ido, como en español»). La primera vez da una pista, no la respuesta.
- «Continuar» y «¿Por qué?» quedan a la vista en los errores normales. Con una respuesta larga de la IA, «¿Por qué?» queda más abajo.
- El modo oscuro tiene sus propios tonos, no es una inversión.
- El cierre «Ya puedes decir…» muestra lo logrado con frases reales y ofrece la lección siguiente.
- La lección se retoma donde quedó al salir y volver.
- El acierto y el error se distinguen por icono y texto, no solo por color.

## Qué no se pudo comprobar
- iPhone real: teclado, zonas seguras, vibración, instalación en inicio y emojis de Apple en ese equipo.
- El sonido: los botones se ven, pero no se oyó nada.
- Error de hueco, de ordenar y de dictado en oscuro (sí opción y escribir; comparten el mismo panel).
- Hoy, Ruta y Progreso con semanas de uso: se vieron vacíos o con una sola lección hecha.
- De dónde viene exactamente el 503: la consola no mostró la dirección.
- Lector de pantalla y tamaño de letra aumentado.
- El italiano: no se evaluó.

**Descartado al verificar:** en `#/hoy` escrito a mano la pestaña «Hoy» sale sin marcar, pero la app usa `#/` y ahí se marca bien (`13-hoy-pestana-tocada`). No se cuenta. Por eso las capturas `01-hoy-*` la muestran gris.
