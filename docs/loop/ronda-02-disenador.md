# Ronda 02 · Diseñador

Lector simulado (IA), a 375 × 812, tema claro y oscuro. Capturas en `docs/loop/capturas/ronda-02/disenador/`. Hoy, Ruta, módulo 1, Entrada, Progreso y Práctica extra se vieron en modo normal con perfil vacío; lección, ejercicios y fin de lección en modo de prueba (la franja superior no cuenta como defecto y quita 82 px de alto).

## Medidas

| Medida | Valor |
|---|---|
| A1 · Impiden avanzar | 0 |
| A2 · No impiden avanzar | 4 (I2, M1, M2, M3) |
| A3 · Errores de consola | 0 vistos (ver «No comprobado») |
| F1 · Jerarquía | 4 |
| F2 · Tipografía y espacio | 4 |
| F3 · Color e identidad | 4 |
| F4 · Respuesta y movimiento | 3 |
| F5 · Acabado | 3 |
| F6 · Novedad | 3 |
| F7 · Zonas < 44 px | 1 patrón: las palabras del modo «Palabras» de Entrada |
| F7 · Textos con contraste insuficiente | 0 |

- **F1 = 4.** Siempre hay un solo botón verde fijo que dice qué viene («Empezar · Entrada y primera lección»). Baja en la hoja de error y al final de Progreso.
- **F2 = 4.** La serif para el italiano y la sans para el español se leen bien y tienen sentido. Bajan los textos de 11 px (barra y tramos de Ruta) y el vacío de unos 200 px al pie de las páginas.
- **F3 = 4.** Coral = español, verde = italiano, ámbar = lo que cambia: es un sistema propio. Pierde cuando el color se contradice (I1, M4, M5).
- **F4 = 3.** Acierto y fin de lección responden bien. El primer fallo casi no tiene señal y la prueba se queda esperando a la IA.
- **F5 = 3.** Modo oscuro sólido; quedan cortes, roces y controles nativos sin estilo.
- **F6 = 3.** Regla en dos columnas, burbujas y línea de etapas son propias. Hoy, Progreso y Práctica extra siguen siendo tarjetas con borde y botones.

### F7, lista completa
**Zonas de toque:** en Entrada con «Palabras» activado, cada palabra es un botón de 34–36 px de alto. Las más chicas: «c» y «è» 12×34, «E» 15×34, «ti» 17×34, «mi» 28×36, «sta» 29×34, «Tu» y «Mi» 29×36, «Lei» 32×34. También Buon 53×36, giorno 66×34, Professor 92×36, Rossi 52×34, come 53×36, Bene 49×36, grazie 60×36, Non 42×36, male 49×36, Ciao 45×36, chiamo 73×36, chiami 68×36, Francesca 97×36, Stefano 75×36, piacere 71×34; el resto del diálogo repite el patrón. Las casillas de 22×22 no cuentan: se toca toda la píldora, de unos 44 px. Todo lo demás impreso mide 44 px o más.

**Contraste de texto** (calculado con los colores de la hoja de estilos; mínimo 4,5):

| Texto | Claro | Oscuro |
|---|---|---|
| Gris sobre fondo | 5,61 | 8,82 |
| «Comprobar» inactivo | 4,99 | 6,52 |
| «voz sintética» en acierto | 5,10 | 5,87 |
| Frase errónea sobre verde | 6,09 | 5,44 |

**No es texto, solo como dato:** carril vacío de la barra de progreso 1,12 (claro) y 1,35 (oscuro); círculos de módulos 1,36 y 1,72; borde de las fichas de palabras 1,51 y 1,50.

## Graves
Ninguno.

## Importantes

**I1 · La hoja de error explica lo mismo varias veces y usa el ámbar para lo correcto y para lo incorrecto.**
- Captura: `error-ia-claro.png` (texto cargando: `error2-claro.png`).
- Se ve: arriba, «Se dice: Come [ti] senti [oggi?]» en ámbar marca lo correcto. Más abajo, «Come [te senti]¹ [adesso]²», en el mismo ámbar, marca lo incorrecto. El pronombre se explica en «Tu error», en el resumen de la IA y en su detalle. Siguen la corrección repetida, un aviso, un botón y «¿Por qué?», casi todo bajo el corte. Mientras carga hay dos mensajes de espera a la vez.
- Por qué importa: es el momento en que más se aprende y la marca visual se contradice.
- Propuesta: dejar a la vista Dijiste / Se dice, audio y una sola explicación. Si «Tu error» ya identificó la causa, plegar la IA en «Más detalle de la IA». En la frase del alumno, subrayado rojo; ámbar solo para la forma correcta. Un único mensaje de carga.

**I2 · En la prueba, una respuesta que no coincide bloquea la pantalla mientras responde la IA.**
- Captura: no quedó una del estado de espera. El texto lo registró el navegador: botón inactivo «La IA está revisando tu versión…».
- Se midió: 5,3 s y 8,9 s en las dos respuestas cronometradas; 1,2 s cuando la respuesta coincide (incluye 0,6 s de pausa del guion). Pasa incluso con «non lo so». Había otros lectores a la vez, así que la espera puede ser menor en uso normal. El código permite hasta 25 s (`state/ai.ts`, `call`).
- Por qué importa: fallar cuesta varios segundos sin salida, en cada pregunta fallada, y la demora misma delata el fallo.
- Propuesta: mostrar ya el resultado local y dejar que la IA lo cambie a acierto si corresponde. Como mínimo, límite de 3–4 s, botón «Seguir sin esperar» y no consultar cuando la respuesta no se parece (la práctica ya aplica ese filtro).

## Menores

- **M1 · Corte feo en la tabla de la regla.** `explica-oscuro.png`: «demasiado, -» / «a, -os, -as». Usar guion que no se corte o escribir las formas completas.
- **M2 · «¡5 aciertos seguidos!» sigue visible sobre un error.** `p-bien-6.png`. Quitarlo al responder.
- **M3 · Los botones de audio rozan el bloque verde del hueco.** `ejercicio-oscuro.png`: unos 2 px. Dar 12 px.
- **M4 · Una instrucción ocupa el bloque coral del español.** `ejercicio-claro.png` y `acierto-claro.png`: «¿Cuál es la frase correcta…?» va en el bloque reservado a la frase; al responder se achica, aparece la traducción y las opciones bajan unos 47 px. Además «Significa» sale dos veces. Poner siempre la instrucción arriba, en pequeño, y la traducción solo en la hoja.
- **M5 · La frase por corregir está tachada entera, en rojo sobre verde.** `corregir-claro.png`: la línea cruza justo el «te» que hay que detectar, y el verde significa «italiano bueno» en el resto. Mostrarla sin tachar, en fondo neutro.
- **M6 · El primer fallo no parece un fallo.** `error-claro.png`: «Todavía no. Pista…» es texto corriente, sin icono, color ni cambio en el campo, y el hueco «__» casi no se ve. Franja ámbar con icono y hueco más ancho.
- **M7 · Cierre de la práctica muy básico.** `practica-fin-claro.png`: «Resultado / Acertaste 3 de 6» y una pantalla vacía. Usar el anillo del fin de lección, las frases falladas y un botón con el paso siguiente en vez de «Terminar».
- **M8 · El fallo se cuenta tres veces.** `fin-fallo-full.png`: «0/8», «Fallaste 8 ejercicios», «Acertaste 0 de 8 (0 %)». Dejar el anillo y una frase.
- **M9 · «Palabras» no dice qué hace, y su leyenda es larga.** `entrada-claro.png`, `entrada-toque-claro.png`: tres categorías en el mismo verde, con seis líneas de explicación; el apellido «Rossi» sale como palabra que hay que aprender. Rotular «¿Se parece al español?», leyenda en una línea y nombres propios sin marca. Agrandar el área de toque (F7).
- **M10 · Casillas nativas del navegador.** `entrada-claro.png`, `entrada-oscuro.png`: cuadrado gris dentro de una píldora. La píldora encendida basta. También sobra el tirador de los campos de texto (`resize: none`).
- **M11 · Progreso termina en un formulario de examen oficial.** `progreso-claro-full.png`: el primer día aparece «CILS A2», seis controles y el único botón verde de la página. Plegarlo como «Anotar un examen oficial». Las flechas de las listas quedan pegadas al borde.
- **M12 · Filas sin acción al final de A1.** `ruta-claro-full.png`: tres «(próximamente)» con un punto suelto, después del examen. Moverlas a «Cómo funciona».
- **M13 · Nombres que no calzan.** `modulo-claro-full.png`: la etapa se llama «Video y textos», pero la siguiente dice «Se abre cuando termines «Textos»». En Ruta solo el módulo 1 lleva número; en Progreso, todos.
- **M14 · Texto fantasma tras las barras fijas.** `hoy-claro.png`, `ruta-claro.png`: se leen restos de la página bajo el botón y la barra. Fondo opaco.
- **M15 · Un tramo aparece avanzado con progreso cero.** `ruta-claro.png`: «Entrada» sale 40 % llena con «0 de 22». Marcar «actual» con contorno.
- **M16 · La tarjeta de palabra no sigue la forma de las demás.** `palabra-claro.png`: esquinas más rectas y 6 px más angosta; el rótulo pasa de «voz del sistema» a «voz sintética» y mueve la fila (`palabra-oscuro.png`). Unificar y reservar el espacio.
- **M17 · Práctica extra es una lista de frases largas.** `practica-claro-full.png`: nueve o más filas de igual peso. Título corto y descripción en gris; una sugerencia destacada arriba.

## Qué está bien
- La regla en dos columnas con ejemplo por fila y «No digas / Di» se entiende de un vistazo (`explica-claro.png`).
- El fin de lección es sobrio y útil: anillo, «Ya puedes decir» con lo aprendido marcado, avance del módulo y siguiente lección (`fin-bien.png`).
- Tras reprobar se ven las frases falladas y la regla en la misma página, con «Practicar otra vez» a mano.
- «Dijiste / Se dice», con la diferencia marcada, funciona cuando no hay texto de IA debajo (`error-oscuro.png`).
- Hoy cabe en una pantalla: meta, tiempo, plan y botón.
- El modo oscuro mantiene los significados de color y todos los textos medidos pasan el mínimo.

## No comprobado
- iPhone real: teclado abierto sobre «Comprobar» y la pista, zonas seguras, Safari y sonido.
- Movimiento: se juzgó con capturas fijas y las reglas de la hoja de estilos, no en video.
- Consola: no apareció ningún error en las salidas completas, pero varias llamadas se filtraron y pudieron ocultar alguno.
- El ejercicio de opción múltiple no se repitió en oscuro (la lección ya estaba hecha): en oscuro, regla, ejercicio, acierto y error son de otra lección (`u39`) y otro tipo de ejercicio. Tampoco se vio la opción múltiple fallada.
- La demora de la IA con un solo usuario.
- Pantallas con progreso avanzado (Hoy a mitad de semana, Progreso con datos).
