# Ronda 15 · Diseñador

Fecha: 2026-12-25. Quien evalúa es una IA con el papel de diseñador de producto móvil. No es un usuario real ni un hablante nativo de italiano. Leí solo `vara.md` y el encabezado de `navegar.py`; no miré informes anteriores, planes, historial ni código.

## Resultado

- **Graves:** 0
- **Importantes:** 1
- **Menores:** 16

| Medida | Valor |
|---|---|
| A1 · Fallos que impiden avanzar | 0 |
| A2 · Fallos que no impiden avanzar | 4 (I1 en dos pantallas, M2 y M3) |
| A3 · Errores de consola | 0 (sin contar los 503 que provoca el propio navegador de prueba) |
| F1 · Jerarquía | 4 |
| F2 · Tipografía y espacio | 4 |
| F3 · Color e identidad | 4 |
| F4 · Respuesta y movimiento | 3,5 |
| F5 · Acabado | 3,5 |
| F6 · Novedad | 3 |
| F7 · Toque menor de 44 px y contraste insuficiente | 3 textos con contraste insuficiente, todos en el juego de roles; 0 botones menores de 44 px |

F7 se midió por programa en claro y oscuro: las doce pantallas, salvo el ejercicio y el error dentro de la lección (esos, solo a la vista), más la ficha de la lección, la pista y el error de Transformar, dos turnos del juego de roles y el chat sin IA. Los enlaces dentro de un párrafo («fuente», «Dictado y voz») miden 20 px de alto; los informo aparte y no los cuento. Ninguna pantalla medida se desborda hacia los lados.

## Qué recorrí

A 375 × 812, en claro y oscuro, en modo de prueba. Repetí el hallazgo importante también en modo normal.

- **Fijas:** Hoy (15, 45 y 75 min, y otro día), Ruta (A2 desplegado y «Continuar»), módulo 5, práctica de «La hora» completa (15 ejercicios y 12 de repaso), error corregido, y Progreso vacío y con datos.
- **`#/leer`:** una lectura entera con sus 4 preguntas, el parecido con el español y vuelta a la lista.
- **`#/hablar`:** «¿Qué día nos vemos?», tres juegos de roles (uno con las dos voces), una tarea oral, las frases y el alfabeto.
- **`#/transformar`:** una tanda de 8 con su repaso.
- **`#/habla/m05`:** las tres rondas.
- **`#/conversar`:** cuatro situaciones sin IA.
- **`#/verbos`:** tabla, búsqueda con y sin resultado, y dos tandas.

Lo que se muestra al responder correspondió a lo preguntado en todos los ejercicios que hice. Los totales finales coincidieron con mis respuestas (6 de 8, 1 de 4, 9 de 10, 5 de 6 y 3 de 15).

## Grave

Ninguno.

## Importante

### I1 · En los diálogos, la frase que toca decir queda fuera de la pantalla

- **Pantalla:** juego de roles, tanto en `#/hablar` como en `#/modulo/m05/salida`, que es un paso obligatorio del módulo. El mismo síntoma aparece en `#/conversar/...`.
- **Qué hice:** avancé turno a turno con los botones, sin desplazar la página.
- **Qué se vio:** los turnos se acumulan hacia abajo y la página nunca baja sola. Desde el turno 5 o 6 se ve «Grabarme», pero no la frase que hay que decir. Después se pide «Compárate con el modelo» y el modelo tampoco se ve. También queda oculto «Escuchar otra vez» de la otra persona.
- **Medición:** el desplazamiento fue 0 en todos los turnos medidos. En el diálogo de 15 turnos del módulo 5 quedaron ocultas 6 de las 8 frases del alumno. La última estaba unos 1.400 px por debajo del botón.
- **Repetido:** en cuatro diálogos distintos. En modo normal, tres de ellos; en modo de prueba, el primero y el del módulo 5. En una pantalla de 390 × 664 ya pasa en el turno 3.
- **En el chat:** sin IA, al sexto mensaje no se ven el aviso ni «Reintentar», así que parece que no pasó nada. Lo repetí dos veces. No pude comprobar si baja sola cuando la IA sí responde.
- **Por qué no es grave:** desplazando a mano se encuentra la frase y se puede terminar.
- **Capturas:** `h16-turno5-tras3s`, `h18-turno5-modelo`, `h20-turno7`, `rn0-t5-Grabarme`, `rn0-t7-Grabarme`, `n4-salida-oculto-t6`, `c8-largo`, `c9-6`.
- **Propuesta:** al cambiar de turno, o al aparecer el modelo o un mensaje, llevar el elemento activo justo encima de la barra inferior. Otra opción es plegar los turnos ya pasados y dejar visibles solo el anterior y el actual.

## Menores

1. **Contraste bajo en el juego de roles.** Los turnos pasados se atenúan: nombre 2,60:1, traducción 2,73:1 y frase 4,26:1 en claro (en oscuro, 4,17 y 3,87 en nombre y traducción). Es justo la línea a la que hay que contestar. Propuesta: no atenuar el turno inmediatamente anterior. `h9`, `n14-rol-osc`.
2. **El reloj empieza en «0:00».** En «Cuéntalo tres veces», el primer segundo muestra 0:00 en vez de 1:00 y luego salta a 0:59. Repetido dos veces. `b2`, `b9-inicio`.
3. **Huecos que cortan lo escrito.** En el dictado con varios huecos, escribir «mezza» en el primero tapa la primera letra. Propuesta: que el hueco crezca con el texto. Visto una vez. `q6-huecos`.
4. **«la — la · hay que aprenderla».** El parecido con el español marca como palabra nueva una idéntica. Visto en dos lecturas. `l3-parecidas`, `n12-palabra`.
5. **Chat sin IA: el aviso no encaja.** Dice «Puedes seguir sin ella», pero esa pantalla es solo la IA. Aparece en rojo y no ofrece alternativa. Propuesta: tono neutro y un botón al juego de roles del mismo tema. `c1`.
6. **El chat no vuelve a donde estabas.** Entrando desde «Conversar con la IA», al terminar lleva al módulo. Tampoco hay salida arriba, solo «Terminar» abajo. `c6-fin`, `c7-finvacio`.
7. **Cada final se arma distinto.** El botón principal cambia de lado y de función: «Otra tanda» en Transformar, «Volver» en Verbos y a la derecha en Hablar. La lectura terminada queda casi vacía y no muestra lo fallado, aunque Transformar y Verbos sí. `t16-fin`, `v8-fin`, `h12-fin`, `l9-fin`.
8. **Volver atrás salta un nivel.** Desde las frases de Hablar o una tanda de Verbos, el gesto de atrás sale de la sección entera. En «Frases», «Volver» aparece solo al final de una lista muy larga. Hablar no tiene el enlace «‹ Práctica extra» que sí tienen Leer y Verbos. `h21-frases`, `h30-abajo`.
9. **`#/conversar` no marca ninguna pestaña.** Hablar, Leer y Verbos marcan «Hoy». `s-conversar-claro`.
10. **«0 de 3 textos de la app» sobre dos videos.** La lista del módulo muestra videos que no son esos tres textos; los tres aparecen solo al entrar. `03-modulo5-claro-full`, `n1-textos`.
11. **Dos cifras para la misma práctica.** El final dice 3/15 a la primera y Progreso dice «3 de 12». La diferencia coincide con los tres dictados, pero no se explica. `q-fin`, `06b-progreso-uso-oscuro-full`.
12. **Hoy con «15 min» da por hecha la lección.** Tras practicar otra lección (módulo 5), marca «Lección · Hecho hoy», aunque la del plan no se abrió. Con 45 min vuelve a «toca ahora». `01b-hoy-uso`, `01c-hoy-15`.
13. **Sin micrófono se repite el fallo en cada turno.** Hay que tocar «Grabarme», ver el aviso y seguir, siempre; no hay opción de decirlo sin grabar. Además, el juego de roles suma el tiempo sin grabar y la tarea oral no. `h10`, `h12-fin`, `h25`.
14. **Partes de Hablar con acabado más pobre.** «Tu agenda» es una lista con viñetas. En «Frases», el español usa la letra reservada al italiano, hay tarjetas dentro de tarjetas y una fuente repite tres veces que el texto es de la IA. `h1-full`, `h29`, `h30-abajo`.
15. **Verbos no sigue la pauta de Transformar.** No dice cuántos ejercicios quedan ni repite lo fallado al final. También pide «noi · morire» en pasado, una frase poco útil. `v4-prac`, `v8-fin`.
16. **Textos apretados.** En Ruta, «Hablar y escribir» se parte en tres líneas. En el módulo, los títulos de las lecciones tienen 123 px y ocupan tres líneas junto a «Explicación». `02-ruta-claro`, `03-modulo5-claro-full`.

## Lo que funciona bien

- La corrección es el punto más fuerte: tu frase, la correcta con la diferencia marcada, el significado y la causa concreta («Escribiste "a le": se dice "alle"»).
- El par terracota para el español y verde para el italiano es constante y da identidad propia, también en oscuro.
- La práctica se retoma donde se dejó, da pista y segundo intento, y repite lo fallado al final.
- El modo oscuro está bien resuelto en las doce pantallas.
- Si falta el micrófono o la IA, la app lo dice y no inventa resultados.

## Límites

- El navegador de prueba no tiene internet: la IA externa responde 503. No evalué sus respuestas ni sus correcciones.
- No hay micrófono: no probé grabar ni escucharse.
- No oí ningún audio; solo comprobé que los controles aparecen y cambian de estado.
- Es Chromium con tamaño de teléfono, no un iPhone: no probé el teclado real, Safari ni los gestos. «Atrás» se probó con la función del navegador.
- La franja de «Modo de prueba» ocupa 82 px y adelanta un poco I1; por eso lo repetí sin ella.
- Los juicios sobre el italiano no equivalen a la revisión de un nativo. Las notas de F1 a F6 son criterio de diseño, no una medición.
