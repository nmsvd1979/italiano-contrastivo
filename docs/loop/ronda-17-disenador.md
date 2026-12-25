# Ronda 17 · Diseñador

Soy una IA (Claude) con el papel de un diseñador de producto móvil. No soy un alumno real ni un hablante nativo de italiano. No leí el código para juzgar ni informes de otras rondas: solo la vara, el encabezado de `navegar.py` y la app.

- **Fecha:** 2026-12-25. **Versión evaluada:** la servida en `http://localhost:4317/`, compilada a las 18:26 (`index-ikEGiWO1.js`).
- **Tamaño:** 375 × 812, claro y oscuro, en modo de prueba.
- **Capturas:** `docs/loop/capturas/ronda-17/disenador/` (carpeta fuera de git). Los nombres de abajo son de esa carpeta.

## Cuentas

| Gravedad | Cantidad |
|---|---|
| Graves | 0 |
| Importantes | 1 |
| Menores | 15 |

## Medidas

| Medida | Valor | Nota |
|---|---|---|
| A1 · Fallos que impiden avanzar | 0 | Llegué al final de la prueba del módulo 6 (0, 8 y 18 de 20), del examen A2 entero, de una sesión en pareja, de un juego de rol y de un repaso |
| A2 · Fallos que no impiden avanzar | 2 | La consigna de escritura abre fuera de la vista (I1); al volver a Ruta o al módulo se pierde el lugar (M1) |
| A3 · Errores en la consola | 0 | Escuchados de principio a fin en las sesiones de medición, en claro y oscuro. En la sesión principal no guardé la salida de todas las llamadas, así que ahí el cero es parcial |
| F1 · Jerarquía | 4 | Un botón principal claro casi siempre. Baja por la escritura (I1) y la entrada a la prueba final (M2) |
| F2 · Tipografía y espacio | 4 | Dos letras con función: italiano con serifa, español sin ella. Buen aire. Algún bloque largo en negrita |
| F3 · Color e identidad | 4 | Verde para el italiano y terracota para el español, color e ícono por módulo, insignia al completarlo |
| F4 · Respuesta y movimiento | 4 | El panel de error es lo mejor de la app. Baja por el final del audio en Soltura (M3) y el cierre plano de las prácticas (M7) |
| F5 · Acabado | 4 | Modo oscuro completo y sin roturas. Quedan desalineaciones pequeñas |
| F6 · Novedad | 3 | Ejercicios, diálogos y línea de etapas tienen forma propia. Progreso, «Hablar y escribir» y la entrada a la prueba siguen siendo tarjetas con botones |
| F7 · Zonas de menos de 44 px | 0 | |
| F7 · Contraste insuficiente | 1 lugar (2 textos) | Turnos ya pasados del juego de rol, solo en claro (M4) |

F7 se midió por programa en las diez direcciones del encargo y en 28 estados intermedios, en claro y oscuro. El medidor se probó antes con un texto gris y un botón pequeño puestos a propósito, y detectó los dos. Ninguna pantalla se desborda a lo ancho.

## Las doce pantallas

| Pantalla | Qué hice | Resultado |
|---|---|---|
| Hoy | Cambié a 15, 45 y 75 min; volví tras cada actividad | El plan cambia con el tiempo elegido. Ver M5 |
| Ruta | Abrí módulos y volví; la miré también fuera del modo de prueba | Clara. Ver M1 y M14 |
| Módulo (m01, m06) | Antes y después de aprobar la prueba | Buena línea de etapas. Ver M6 |
| Ejercicio antes de responder | Elegir, completar, ordenar, escribir, corregir, relato con huecos | Se entiende qué se pide |
| Error corregido | Error total, de una palabra, de orden y respuesta incompleta | Muy bueno: qué dijiste, qué se dice, qué significa y por qué. Ver M12 y M15 |
| Progreso | Vacío y tras aprobar un módulo | Correcto en los dos estados |
| `#/repaso` | Vacío; luego con una corrección anotada en pareja: fallé, repetí, acerté | Lo que pregunta y lo que corrige coinciden |
| `#/pareja/m03` | Pausa, seis partes, volver atrás, anotar, terminar antes, guardar | Funciona. La corrección llega al repaso |
| `#/modulo/m06/cierre` | Calentamiento fallado; prueba con 0, 8 y 18 de 20; salí en la 9 y retomé | Retoma bien y acepta variantes válidas. Ver M2 |
| `#/modulo/m08/fluidez` | Las tres pasadas, con pregunta fallada y acertada, y el inicio de «Cuéntalo» | Ver M3 |
| `#/hito/A2` | Las 61 preguntas, los 6 textos, los 2 escritos, la parte oral y el resultado; salí y retomé | La cuenta final (17 de 94, 18 %) es correcta |
| `#/modulo/a2m04/salida` | Un juego de rol completo sin micrófono, mensaje corto y mensaje largo con error | Ver I1 |

## Importante

### I1 · «Escribir mi mensaje» abre sin mostrar qué hay que escribir

- **Pantalla:** «Hablar y escribir» → «Escribir mi mensaje» (`#/modulo/a2m04/salida`; también m01, m03 y a2m01).
- **Qué hice:** bajé hasta el botón, que está al final de la página, y lo toqué.
- **Qué se vio:** la pantalla nueva se abre ya desplazada hacia abajo. Se ven el aviso de privacidad, un cuadro vacío y «Revisar». El título y la consigna quedan arriba, fuera de la vista: el título está 296 px por encima del borde en a2m04 y 148 px en m03. En a2m01 queda oculto hasta el mensaje de Giulia que hay que responder.
- **Por qué importa:** es una tarea obligatoria, y lo primero que se ve es un cuadro vacío sin saber de qué escribir. Nada avisa que hay algo más arriba. Además la app no lo compensa: en a2m04 la consigna pide un «ne» de cantidad, entregué un texto sin ninguno y dijo «Este paso queda hecho» sin mencionarlo.
- **Por qué no es grave:** subiendo con el dedo aparece todo.
- **Confirmación:** 33 aperturas desplazadas, en 4 módulos, 6 perfiles, claro y oscuro, con toque simulado y con clic. Pasa al entrar directo, tras entrar y salir de una práctica, tras completar una práctica y tras recargar.
- **Excepción sin explicar:** en mi sesión más larga abrió bien 4 veces seguidas. Al recargar la app volvió a fallar. No encontré la causa.
- **Comparación:** «Practicar», «Empezar» y «Empezar la prueba» sí abren desde arriba.
- **Capturas:** `12o-escribir-abre`, `12r-escribir-m01`, `12r-escribir-a2m01`, `12s-escribir-abre-oscuro`, `12t-escribir-m03-sesion-principal`; cómo debería verse: `12t-escribir-caso-que-abrio-bien`.
- **Propuesta:** abrir siempre desde arriba, como las otras prácticas. Mejor aún, dejar un resumen de la consigna pegado sobre el cuadro («Nota a tu compañero de piso · 40 a 60 palabras»), porque con el teclado abierto tampoco se verá.

## Menores

1. **M1 · Al volver se pierde el lugar.** Bajé 900 px en Ruta, abrí el módulo 10 y volví: aparece arriba del todo, con «atrás» y con «‹ Ruta». En el módulo pasa igual (700 px → 0). Propuesta: recordar la posición.
2. **M2 · La prueba final esconde su botón.** «Empezar la prueba» está a 1.102 px de altura, en una pantalla de 812. Con una prueba a medias, «Seguir la prueba (llevas 9 de 20)» queda aún más abajo y arriba nada lo dice. Tras aprobar con 90 %, la pantalla no lo menciona. Propuesta: botón fijo abajo, como en el examen y en pareja, y una línea de estado arriba. Capturas: `09-cierre-claro`, `09o-reanudar`, `09r-cierre-tras-aprobar`.
3. **M3 · Al terminar el audio de Soltura no cambia nada a la vista.** La pregunta aparece más abajo: a 1.118, 1.167 y 837 px en las tres pasadas. En las dos primeras, «Siguiente pasada» queda inactivo sin decir que falta responder. En la tercera, trece filas de «· · ·» ocupan el lugar de la pregunta. Propuesta: llevar la vista a la pregunta y quitar esas filas. El modo de prueba añade una franja de 82 px, así que en uso real la tercera se vería en parte. Capturas: `10c-fin-audio`, `10h-pasada3-fin`.
4. **M4 · Contraste bajo en turnos pasados del juego de rol, en claro.** La traducción da 4,01 y «Tú» 4,33; el mínimo es 4,5. Captura: `12f-fin-rol`.
5. **M5 · Hoy da por hecha una lección que no se hizo.** Tras la prueba y el examen marca «Lección ✓ Hecho hoy · 27 min», con 0 de 128 lecciones completas. En un perfil nuevo, una prueba final fallada bajó la lección de 31 a 13 min. Respondí a velocidad de programa, así que los minutos pueden no ser representativos; la etiqueta sí confunde. Propuesta: «Estudio» o «Prueba final». Captura: `01-hoy-oscuro`.
6. **M6 · Etapa marcada con ✓ junto a «8 lecciones · 0 completas».** Sale al aprobar la prueba sin hacer las lecciones, cosa que quizá solo permita el modo de prueba. Captura: `09p-modulo-tras-prueba`.
7. **M7 · Terminar una práctica hablada se siente plano.** «Listo» sin marca ni color, y en la lista la práctica hecha solo se distingue por «hecho sin grabar tu voz», con el mismo peso que el título. Propuesta: ✓ y «Repetir». Capturas: `12g-fin-rol`, `12h-salida-tras`.
8. **M8 · Textos que se contradicen o tienen errores.** La parte oral dice «unos 10 minutos» y en la pantalla siguiente «2 a 3 minutos»; «1 errores típicos detectados»; «Prueba final» y «prueba de cierre» son lo mismo; el examen remite a «Corregir con IA», pero ahí el apartado se llama «Pedir una corrección completa».
9. **M9 · «Las 20 frases que fallaron» desalineada.** Viñetas a la izquierda y texto centrado. Captura: `09i-resultado-abierto`.
10. **M10 · Detalles de acabado.** «Quitar» con serifa entre botones sin ella; la casilla «Ver el texto» más alta que su texto; el reloj de Soltura con serifa y el de pareja sin ella. Capturas: `08e-correccion`, `10g-pasada3`, `10k-hablando`.
11. **M11 · El relato con huecos se corrige solo al llenar el último.** No deja revisar, y en el examen no hay segundo intento. Propuesta: botón «Comprobar». Captura: `11g-relato`.
12. **M12 · Una respuesta incompleta se puede dar por buena.** A «Yo me llamo Luis» respondí «mi chiamo» y la app ofreció «Mi versión también es correcta», sin decir que falta «Luis». Con «Io Sara mi chiamo» ofreció «Mi orden también es correcto». Lo vi con la IA caída. Propuesta: si solo faltan palabras, decir cuáles. Capturas: `05-version-distinta-oscuro`, `05-error-oscuro`.
13. **M13 · La consigna de a2m04 es un bloque de ocho líneas en negrita** con seis requisitos. a2m01 usa una lista y se lee mejor. Captura: `12i-escribir`.
14. **M14 · En Ruta, «Entrada» parece empezada.** Su barra sale rellena en parte sin haber hecho nada. Captura: `02-ruta-claro`.
15. **M15 · Se tacha la frase entera aunque falle una palabra.** En «Chi vuole tradurre questa articolo?» solo sobra «questa». Y con una respuesta muy distinta el título dice «Mira la diferencia», pero no hay nada marcado. Capturas: `05d-error-cercano`, `05b-error2`.

## Lo que conviene no tocar

- El panel de error: respuesta, forma correcta con lo distinto marcado, significado y una razón concreta («Va con «mappa», que es femenino singular»).
- El par de colores español e italiano, que enseña el contraste sin explicarlo.
- La corrección anotada en pareja que vuelve sola como tarjeta de repaso.
- El resultado del examen por partes, con lo que falta en cada una.
- La honestidad de los textos sobre qué escribió la IA y qué no puede medir la app.

## Límites

- Soy una IA que mira capturas y mide con programas. Las notas F1 a F6 son juicio, no medición.
- Navegador de prueba en un computador, no un iPhone: no probé teclado real, gestos, vibración, zonas seguras ni lector de pantalla.
- Sin internet: la IA externa responde 503 y no pude ver su corrección. Tampoco abrí los audios y videos de fuera.
- Sin micrófono: vi el camino alternativo, no la grabación. No escuché la calidad de los audios.
- En modo de prueba todo está abierto; miré solo de paso el modo real, vacío.
- No revisé el italiano como lo haría un profesor o un nativo.
- Además del navegador del puerto 4406 usé otros sin puerto, con perfiles vacíos propios y el mismo bloqueo de red, para medir y repetir hallazgos.
- **Un toque que no debía hacer:** un programa mío tocó por error «Corregir con IA» una vez, con un texto inventado y sin datos personales. El navegador tenía la red externa bloqueada y la app mostró «La IA no respondió ahora», así que no salió nada.
