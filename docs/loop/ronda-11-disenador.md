# Ronda 11 · Diseñador (lector simulado)

**Quién evalúa:** una IA con el papel de diseñador de producto móvil. No es un alumno real ni un hablante nativo de italiano. No leyó el código para juzgar, ni las rondas anteriores, planes, continuidad o historial.

**Cómo:** app compilada en `http://localhost:4317/`, perfil nuevo, modo de prueba, 375 × 812, claro y oscuro. Al final, una pasada corta sin modo de prueba para comparar estados vacíos y repetir el hallazgo importante. Capturas en `docs/loop/capturas/ronda-11/disenador/` (carpeta fuera de git).

## Resultado

| Gravedad | Cuenta |
|---|---|
| Graves | 0 |
| Importantes | 1 |
| Menores | 12 |

| Medida | Valor |
|---|---|
| A1 · Fallos que impiden avanzar | 0 |
| A2 · Fallos que no impiden avanzar | 2 (I1 y M1) |
| A3 · Errores de consola propios | 1 (M12); aparte, los 503 de la IA externa, que son un límite |
| F1 · Jerarquía | 4 |
| F2 · Tipografía y espacio | 4 |
| F3 · Color e identidad | 4 |
| F4 · Respuesta y movimiento | 4 |
| F5 · Acabado | 3 |
| F6 · Novedad | 3 |
| F7 · Toques de menos de 44 px / textos con contraste insuficiente | 0 / 0 en lo medido |

**Por qué estas notas**
- F1: casi siempre hay un botón principal abajo y se sabe qué toca. Falla al abrir las frases de Hablar (I1).
- F2: la letra con remate para el italiano y la otra para el español ayudan a leer. Los finales de actividad quedan casi vacíos.
- F3: cada módulo tiene color e icono, y el par terracota (español) y verde (italiano) se reconoce. Fuera de los ejercicios baja: Leer y Hablar son listas de tarjetas iguales.
- F4: el error muestra lo dicho, lo correcto y la palabra cambiada, con una causa concreta. Los cierres son desiguales (M2, M3). Se juzgó con capturas fijas y respuesta al toque, no con video.
- F5: el modo oscuro está cuidado, pero hay un botón cortado y alineaciones sueltas.
- F6: los ejercicios se alejan de la plantilla; las listas siguen siendo tarjetas claras con un botón.

## Las doce pantallas y qué se hizo

| Pantalla | Uso | Resultado |
|---|---|---|
| Hoy | Vacía, con fallos, tras la prueba de ubicación | Cambia bien de módulo y de plan |
| Ruta | Antes y después de la ubicación | Los tres módulos sabidos aparecen completados |
| Módulo 5 | Abierto en modo de prueba y bloqueado en modo real | Sin fallos |
| Ejercicio antes de responder | La hora (15 ejercicios) y verbos en -ere/-ire | Elegir, completar, ordenar, escribir y dictado funcionan; al volver, retoma donde quedó |
| Error corregido | Elección, hueco, orden, escritura, dictado y «¿Por qué?» | La corrección corresponde a lo preguntado |
| Progreso | Vacío y con datos | M4 |
| `#/ubicacion` | Todo «No lo sé», todo mal, y tres módulos bien | 18 de 18 respuestas válidas aceptadas, incluidas variantes («Canta benissimo», «Adoro sciare»); mapa coherente; M5 |
| `#/debiles` | Sin fallos y con fallos; una tanda terminada con su repaso y cinco más recorridas | M2, M6, M7 |
| `#/leer` | Las 12 lecturas con sus 48 preguntas | Cada corrección cita la frase que responde; M3 |
| `#/hablar` | Decidir día (bien y mal), un juego de roles entero, tarea, frases, alfabeto | I1, M1, M8, M9 |
| `#/transformar` | Dos tandas enteras o casi, con fallos y repaso; varias más para ver frases; variantes válidas | Todas las variantes probadas fueron aceptadas; sin hallazgos propios |
| `#/habla/m05` | Las tres rondas completas | M10 |

## Importante

### I1 · «Ver las frases» se abre por la mitad, sin título
- **Pantalla:** `#/hablar` → «Frases para no quedarte callado» → «Ver las frases».
- **Qué hice:** bajar hasta la tarjeta y tocar el botón.
- **Qué se vio:** la pantalla nueva conserva la posición de la anterior. Se cae en «En el bar: pedir y pagar», unos 2.000 px más abajo del inicio. No se ven el título, la instrucción («Tápalas, di la frase…») ni el primer bloque, «Aclarar y ser cortés», que es el más útil para no quedarse callado.
- **Repetido:** 3 veces en modo de prueba (1.975 px en las dos medidas) y 1 en modo real (2.138 px).
- **Mismo origen, más leve:** «Alfabeto y deletreo» abre 275 px abajo, sin título ni la fila A–E completa. Una tarea oral larga abrió 307 px abajo, sin título; una corta, en modo real, abrió bien.
- **Por qué importante:** no impide avanzar, pero oculta de entrada la instrucción y el contenido principal en una pantalla de ayuda.
- **Captura:** `14-scroll-Verlasfrases.png`, `14-real-frases.png`, `14-scroll-Abrir.png`.
- **Propuesta:** al abrir cualquier subpantalla de Hablar, subir al inicio; al volver, recuperar la posición de la lista (eso último ya lo hace).

## Menores

- **M1 · Botón cortado en «¿Qué día nos vemos?».** Tras elegir el día, «‹ Volver» queda tapado: solo se ve su borde inferior bajo «Otra semana». Pasa al acertar y al fallar, en claro y oscuro, y no se arregla desplazando. Se sale con «Otra semana» y luego «Volver». Capturas `10l-…` y `10m-…`. Propuesta: dejar los dos botones dentro de la hoja.
- **M2 · El final de «Lo que más te cuesta» no dice qué repasar.** Con 2 de 10 solo muestra la cifra; Transformar sí lista «Lo que falló: así se dice». `08d-fin.png`. Propuesta: usar el mismo cierre.
- **M3 · «Lectura terminada» no da el resultado.** Con 2 de 4 solo dice «Sumaste 50 palabras leídas», y «Practicar» no anuncia que lleva a Práctica extra. `09e-fin.png`. Propuesta: «2 de 4» y un nombre de botón claro.
- **M4 · Progreso parece contradecirse tras la ubicación.** Arriba «0 de 89 comprobados»; abajo, módulos 1 a 3 con «4 de 4», «5 de 5» y «4 de 4». Hay una nota que lo explica, pero la fila no lo dice. `06b-progreso-tras.png`. Propuesta: «saltado» en la fila.
- **M5 · La prueba de ubicación repite las mismas preguntas.** Promete «frases que todavía no viste», pero en cuatro intentos los tres primeros módulos salieron con las mismas 18, después de mostrar las respuestas. Propuesta: variar o avisar.
- **M6 · Frases casi iguales en una tanda de `#/debiles`.** Tres de diez fueron «no puedes / no pueden / no se puede ir a casa hasta las dos y media», seguidas. En otra, «Son las ocho menos cuarto ahora» salió dos veces. Propuesta: una por familia de frase.
- **M7 · La segunda tanda del día entra sin la regla.** La primera abre con la explicación del tema; las siguientes empezaron en 1 / 10 aunque el tema era otro (participios). Propuesta: mostrarla cuando el tema cambie.
- **M8 · Nota interna a la vista.** «tarea de información incompleta (plan de mejoras 3.5; PLIDA parte 2…)». `10b-decidir.png`. Propuesta: dejar solo el origen de las frases.
- **M9 · Dos botones «Otra vez» en el juego de roles.** Uno repite el audio y otro es la nota propia; además «Lento» queda unos píxeles más abajo que su vecino. `10g-rol-03.png`. Propuesta: «Escuchar» para el audio y alinear.
- **M10 · «Tres rondas hechas» afirma de más.** Dice «Dijiste lo mismo en 1 min, 45 s, 30 s» aunque se terminó antes en las tres. `12d-12.png`. Propuesta: mostrar el tiempo real.
- **M11 · Detalles de acabado.** `#/debiles` sin fallos no tiene título y habla de «5 intentos por debajo del 80 %», con «80» y «%» en líneas distintas (`08-debiles-vacio-claro.png`). En «¿Por qué?», el encabezado se parte en «(-» e «ire)» (`05e-porque-claro.png`).
- **M12 · Aviso de consola.** «Transition was skipped. New ViewTransition started» al cambiar de pantalla muy rápido. Sin efecto visible.

## Límites
- La IA externa respondió 503: no se evaluó su corrección. La app lo avisa y deja seguir.
- No hay micrófono: no se probó grabar ni escucharse. La app lo avisa y deja seguir.
- El audio no se escuchó; solo se comprobó que los botones responden.
- Es un navegador de prueba en computador, no un iPhone: no se evaluaron teclado, zonas seguras ni fluidez real.
- Tamaños y contraste se midieron por programa en las doce pantallas y en los estados visitados. No cubre texto de botones inactivos ni texto sobre dibujos con total certeza.
- La consola se leyó completa en una pasada por diez de las doce pantallas; en el resto, algunos mensajes pudieron pasar sin registro.
- El modo de prueba marca casi todos los módulos «En curso» y cambia el primer paso de Hoy; en modo real no ocurre y no se contó.
- El italiano no fue revisado por un nativo. El sorteo de frases cambia, así que no se vieron todas.
