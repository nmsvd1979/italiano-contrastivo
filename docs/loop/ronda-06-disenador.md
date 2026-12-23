# Ronda 6 · Informe del diseñador

**Quién evalúa:** una IA (Claude) en el papel de diseñador de interfaces móviles. No es una persona ni un hablante nativo de italiano. Sirve para comparar rondas, no para demostrar que alguien aprende.

**Cómo:** navegador de prueba a 375 × 812, perfil nuevo, 2026-12-23, `http://localhost:4322/`. Vi las doce pantallas en claro y en oscuro. En la lección u58 (passato prossimo) hice en claro la práctica completa, «Ahora tú» y la prueba; en oscuro, la prueba completa. La explicación en oscuro es la de otra lección (u57), porque u58 ya había quedado avanzada. La franja del modo de prueba no se cuenta. Capturas en `docs/loop/capturas/ronda-06/disenador/`.

**Condición de esta medición:** el servicio de IA respondió 503 en todas las consultas que hice. Lo que describo de los errores es lo que se ve **sin** IA; no pude ver la app con la IA funcionando.

## Resumen
**0 graves · 1 importante · 9 menores.**

## Medidas

| Medida | Valor | Razón |
|---|---|---|
| A1 · fallos que impiden avanzar | **0** | Pude terminar la lección completa. |
| A2 · fallos que no impiden | **2** | Contenido cortado por el botón fijo en la hoja de error (menor 1); la corrección con IA no responde (menor 2). |
| A3 · errores en consola | **3 vistos**, un solo origen | Los tres son el 503 del servicio de IA (dos al ordenar, uno al escribir). El cuarto aviso de IA, en la prueba, debió de dejar otro, pero mi registro lo recortó. Ningún error propio de la app a la vista. |
| F1 · jerarquía | **4** | Un botón principal por pantalla, siempre abajo, que dice qué viene. Baja un punto porque la hoja de error acumula siete bloques o más. |
| F2 · tipografía y espacio | **4** | Serifa para el italiano y palo seco para el español: ayuda de verdad. Fallan ritmos puntuales (menores 4, 5 y 6). |
| F3 · color e identidad | **4** | Terracota = español, verde = italiano, amarillo = lo que cambia. El código se mantiene en la regla, los ejercicios y los errores, también en oscuro. |
| F4 · respuesta y movimiento | **4** | Acierto y error se distinguen por color, icono y texto; hay pista, segundo intento, racha y anillo final. El movimiento no lo pude juzgar con capturas fijas. |
| F5 · acabado | **4** | El modo oscuro está bien resuelto y no vi desbordes horizontales. Quedan cortes de palabra y contenido cortado en la hoja. |
| F6 · novedad | **3** | El par español/italiano y la línea del módulo son propios; Hoy, Progreso y Práctica extra siguen siendo tarjetas redondeadas con botones. |
| F7 · toque de menos de 44 px | **0** | Tamaños dados por el navegador en las pantallas del recorrido. Los dos interruptores de la Entrada son casillas ocultas de 1 × 1, pero la pastilla que se toca mide unos 44 px de alto en la captura. |
| F7 · contraste insuficiente | **0** textos activos | Medido sobre los píxeles de 28 muestras de texto o icono. El más bajo es 4,99:1 («Comprobar» inactivo, claro). Solo baja de 4,5 la ficha ya usada en «Ordena» (1,38:1), que está inactiva y repite una palabra visible arriba. |

## Importante

### I1 · Una frase imposible termina con un visto verde
- **Pantalla:** ejercicio «Ordena las palabras», sin respuesta de la IA.
- **Qué se ve:** ordené «Lui ha mi aiutato a traslocare», que no es italiano posible. La app dice «No es así», pero ofrece «Mi orden también es correcto» con la nota «tú decides». Al tocarlo, la hoja pasa a verde: «Aceptada por ti».
- **Por qué importa:** quien empieza no puede juzgar el orden de «mi» y «ha»: es justo lo que está aprendiendo. La última señal que recibe es de acierto. Además, la hoja verde muestra la frase de la app y no la suya, así que parece que escribió la correcta.
- **Por qué no es grave:** primero la marca mal y muestra la forma correcta. Con un orden absurdo («Traslocare aiutato ha lui a mi») el botón no aparece.
- **Propuesta:** no ofrecer el botón cuando el pronombre queda entre el auxiliar y el participio. En los demás casos sin IA, cambiarlo por «Guardar la duda», en tono neutro, sin visto verde y mostrando las dos frases.
- **Capturas:** `mi-orden-antes`, `mi-orden-despues`, `ordenar-error2`.
- **No comprobado:** si al aceptarla el ejercicio deja de volver al repaso, y qué pasa con la IA activa.

## Menores
1. **Contenido cortado en la hoja de error.** El botón «Continuar» corta la última línea visible («regalato», «¿Por qué?», el aviso de IA) y nada indica que se puede deslizar. *Propuesta:* degradado de 24 px sobre el botón y menos bloques. `hueco-error2`, `escribir-error2`, `prueba-r6`.
2. **El aviso «La IA no está disponible» pesa más que la explicación.** Es una caja rosa con borde carmesí, el mismo color del error del alumno, y sale aunque la app ya haya explicado bien el fallo. *Propuesta:* una línea gris al pie, solo si falta explicación. `prueba-r6`, `escribir-error2`.
3. **Con dos errores a la vez se pierde la explicación útil.** En «Ho capido mio errore» aparece «Escribiste «capido»; la respuesta de la app dice «capito il»», aunque en el primer intento sí explicó «-ido» → «-ito». *Propuesta:* explicar primero el error de la lección y luego «falta il». `escribir-error1`, `escribir-error2`.
4. **«e-mail» se parte en «e-» y «mail».** Pasa en el ejercicio y en la hoja, en claro y oscuro. También «-ado» se parte tras el guion en la cabecera de la lección. *Propuesta:* guion que no se corta. `pista-oscuro`, `prueba-r6`, `u58-inicio`.
5. **Ruta: «Lecciones» y «Textos» casi se tocan** y se leen como una sola etiqueta. *Propuesta:* bajar un punto el tamaño o repartir el ancho según el texto. `ruta-claro`, `ruta-oscuro`.
6. **Progreso: títulos de dos líneas pegados a las líneas divisorias**, mientras los de una línea respiran. *Propuesta:* relleno vertical fijo de 12 px en lugar de alto fijo. `progreso-normal-claro-full`, `progreso-oscuro`.
7. **La barra llega al 100 % y aún faltan ejercicios.** En «Repaso 1 / 5» ya está llena y no se mueve. *Propuesta:* barra propia para el repaso, en otro tono. `repaso-errores`.
8. **Ayuda confusa:** «fotografica = macchina fotografica = cámara de fotos». *Propuesta:* «macchina fotografica = cámara de fotos». `prueba-p5`.
9. **Hoy: lo ya hecho no sigue la línea del plan.** El visto va pegado al texto y la segunda línea vuelve al margen, fuera de la columna de los círculos. *Propuesta:* usar el mismo círculo, relleno y con visto. `hoy-raiz-oscuro`.

## Qué está bien
- **La hoja de error es lo mejor del producto:** lo dicho tachado, lo correcto con la palabra que cambia en amarillo, el significado, el audio y la causa. `elegir-error-b`.
- **Primero pista, después respuesta** en huecos y escritura; no castiga a la primera. `hueco-error1`.
- **El fin de lección dice qué puedes decir ahora**, con frases, no solo un puntaje. `fin-leccion-claro-full`.
- **La Entrada parece una conversación**, con voz por frase y turnos claros. `entrada-claro`.
- **El modo oscuro está diseñado, no invertido:** los colores conservan su significado.
- **Honestidad visible:** «voz sintética», «IA, sin revisar por un nativo».

## Qué no pude comprobar
- Animaciones, vibración y sonido: solo tengo capturas fijas; a los 100 ms la hoja ya estaba en su sitio.
- La app con la IA funcionando.
- El teclado del iPhone sobre los campos, el área segura, el tamaño de letra del sistema y Safari real.
- El audio: no lo escuché.
- En oscuro no repetí todos los tipos de error: vi el de hueco, no los de escribir, ordenar ni dictado.
- La pestaña «Hoy» se ve apagada si se entra por `#/hoy`, pero encendida en la dirección normal `#/` y al tocar la pestaña. Lo atribuyo a la dirección usada en la prueba y no lo cuento.
