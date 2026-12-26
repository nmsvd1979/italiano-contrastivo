# Ronda 18 · Diseñador

**Quién escribe:** una IA con el papel de diseñador de producto móvil. No soy una persona, ni alumno real, ni hablante nativo de italiano. Este informe sirve para comparar una ronda con otra; no prueba que alguien aprenda.

## Resultado

| Gravedad | Cuenta |
|---|---|
| Graves | 1 |
| Importantes | 1 |
| Menores | 17 |

| Medida | Valor |
|---|---|
| A1 · Fallos que impiden avanzar | 0 |
| A2 · Fallos que no impiden avanzar | 3 (G1, I1 y M11) |
| A3 · Errores en la consola | 0 |
| F1 · Jerarquía | 4 |
| F2 · Tipografía y espacio | 4 |
| F3 · Color e identidad | 4 |
| F4 · Respuesta y movimiento | 4 |
| F5 · Acabado | 4 |
| F6 · Novedad | 3 |
| F7 · Zonas de menos de 44 px / contraste insuficiente | 0 / 0 en las doce pantallas |

## Cómo se hizo

- App compilada en `http://localhost:4317/`, a 375 × 812, con `scripts/loop/navegar.py` en el puerto 4406, perfil vacío y modo de prueba. El hallazgo I1 se repitió en modo normal con otro perfil vacío.
- Doce pantallas en claro y oscuro: Hoy, Ruta, módulo 1, ejercicio antes de responder, error corregido, Progreso, `#/biblioteca`, `#/escribir`, `#/ubicacion`, `#/debiles`, `#/leer` y `#/hablar`.
- Uso real: ocho prácticas enteras de cinco lecciones (u60, u15 y u56 dos veces cada una; u13 y u111 una vez), una tanda completa de «Lo que más te cuesta», la prueba «Qué sabes y qué no» hasta su resultado, un fragmento de «Reconstruir un texto», un texto propio con «Revisar», una lectura con sus cuatro preguntas, un juego de roles entero y «¿Qué día nos vemos?».
- Contraste, tamaño de toque y desborde horizontal se midieron con un script propio (otro navegador aislado, también sin internet), en reposo y en uso.
- Capturas en `docs/loop/capturas/ronda-18/disenador/`.

## Grave

### G1 · La app da por correcta una frase italiana mal ordenada cuando el pronombre sujeto está fuera de lugar

- **Pantalla:** ejercicios «Ordena las palabras» y «Escribe en italiano», en la práctica de las lecciones y en «Lo que más te cuesta».
- **Qué hice:** puse el sujeto entre el pronombre reflexivo y el verbo, o entre «non» y el verbo.
- **Qué se vio:** panel verde «¡Correcto!» en todos estos casos:

| Respuesta dada | Correcta | Ejercicio | Captura |
|---|---|---|---|
| Mi io chiamo John. | Io mi chiamo John. | Ordenar, u60 | `john-antes`, `john-tras` |
| Mi io chiamo Laurie | Io mi chiamo Laurie. | Escribir, u60 | `laurie-mal` |
| Ci noi alziamo alle otto. | Noi ci alziamo alle otto. | Ordenar, u56 | `g-u56-23` |
| Ci noi laviamo le mani | Ci laviamo le mani. | Escribir, «Lo que más te cuesta» | `ci-noi-laviamo-oscuro` |
| Non io capisco l'inglese. | Io non capisco l'inglese. | Ordenar, u15 | `g-u15-25` |
| Non voi dite mai che mi amate. | Voi non dite mai che mi amate. | u111 (no anoté el tipo) | sin captura |

- **Repetición:** John, Ci noi alziamo y Non io capisco se repitieron en dos pasadas distintas con el mismo resultado. Los otros tres se vieron una vez cada uno.
- **Por qué es grave:** la vara pone aquí lo que «enseña algo falso». Ocurre en la lección que enseña justamente «mi chiamo», y con dos frases así el resultado fue 15/15 «a la primera» (`practica-fin2-claro`). Al ordenar, el panel verde ni siquiera muestra la frase correcta, así que nada avisa del error. Al escribir sí aparece la frase buena debajo, lo que lo atenúa.
- **Alcance:** otros órdenes aceptados («Leggo io una lettera», «Vendi tu scarpe») existen en italiano con énfasis; no los cuento como error. En cambio, «Vendono loro scarpe» se rechazó al ordenar: el criterio no es parejo.
- **Propuesta:** aceptar que falte el pronombre sujeto solo si el resto coincide en orden; si está escrito, exigir que no quede entre «non» o mi/ti/si/ci/vi y el verbo. Al acertar ordenando, mostrar siempre la frase completa, como ya se hace al escribir. Por lo visto desde fuera, parece que el pronombre se quita antes de comparar; no miré el código.

## Importante

### I1 · «Qué sabes y qué no» pierde todo lo respondido al salir, sin avisar

- **Pantalla:** `#/ubicacion`.
- **Qué hice:** respondí el módulo 1 entero y dos preguntas del 2, y toqué «×». Después volví a entrar. Aparte, recargué la página tras una respuesta, como si se cerrara la app.
- **Qué se vio:** «×» lleva a Hoy sin preguntar. Al volver, la pantalla inicial no dice que haya nada a medias y «Empezar» arranca en «Módulo 1 de 22 · 1 / 6». Con la recarga pasa lo mismo.
- **Repetición:** dos veces en modo de prueba (tras una pregunta y tras un módulo) y dos en modo normal (con «×» y con recarga). Capturas `real-ubic-antes-de-salir`, `real-ubic-tras-salir`, `real-ubic-reempieza`.
- **Por qué es importante:** son 6 preguntas por módulo y hasta 22 módulos, la mitad escribiendo. Quien más sabe es quien más avanza y quien más pierde con una llamada o un toque en «×». El resto de la app sí lo cuida: la práctica dice «Retomado donde lo dejaste» (`retomar-practica`) y la prueba final guarda 7 días.
- **Propuesta:** guardar cada respuesta y ofrecer «Seguir en el módulo 2» junto a «Empezar de nuevo». Como mínimo, confirmar al tocar «×».

## Menores

| N.º | Pantalla | Qué se ve | Propuesta | Captura |
|---|---|---|---|---|
| M1 | Repaso de una tanda | La barra queda llena desde «Repaso 1 / 12» y no se mueve en 12 ejercicios | Reiniciarla en otro tono o añadir un tramo para el repaso | `repaso-inicio` |
| M2 | Escribir, reconstruir | Pestañas, nivel, selector y fuente siguen arriba al escribir y al corregir: el campo empieza hacia los 600 px (unos 525 sin la franja de prueba) y la corrección queda bajo el borde | Plegar esa cabecera al tocar «Taparlo y escribir» | `escribir-tapado`, `escribir-corregido` |
| M3 | Escribir, corrección | El mismo ámbar marca lo que faltó y lo que sobró; en los ejercicios el error va en rojo tachado | Usar el mismo código en toda la app | `escribir-corregido-full` |
| M4 | Escribir, fuente | «Texto escrito por la IA (Claude) para esta app (Texto propio del proyecto, sin revisión…)» dice lo mismo dos veces en cuatro líneas | Una línea: «Escrito por IA, sin revisión de un nativo» | `escribir-claro` |
| M5 | Escribir, texto propio | Hoja en blanco sin ninguna idea de qué escribir; «tu intermediario de Cloudflare» es jerga | Dos o tres temas sugeridos y «se envía a una IA en internet» | `escribir-propio-revisado` |
| M6 | Hablar, Escribir, Biblioteca | «Volver» cambia de sitio y de forma: enlace arriba, botón abajo, enlace abajo. Leer y Hablar llevan «‹ Práctica extra»; Escribir y Biblioteca, no | Un solo lugar: arriba a la izquierda | `rol-1`, `frases-1`, `tarea-1`, `biblioteca-claro` |
| M7 | Ubicación, resultado | «Tu mapa» es una lista con viñetas, sin iconos ni camino | Reutilizar la línea de módulos de Ruta con tres estados | `ubic-fin-claro` |
| M8 | Biblioteca | Tocar dos veces «10 min» suma 20 min a Progreso y no hay cómo deshacerlo | «Deshacer» junto a «Registrado» | `bib-registrado2` |
| M9 | Ruta | Distinto aire entre título y texto según ocupe una o dos líneas; la línea «· 4 lecciones» empieza con el separador; el título de nivel es más pequeño que el de los módulos | Igualar el espacio, cortar antes del punto, subir el rango del nivel | `ruta-claro`, `ruta-claro-full` |
| M10 | Escribir, Biblioteca | La flecha del selector queda pegada al borde derecho (en Chromium; en iPhone puede verse distinto) | Flecha propia con margen | `escribir-claro` |
| M11 | Dictado con huecos | El punto final cae solo a la línea siguiente | Unir el punto al último hueco | `g-u56-17` |
| M12 | Lectura terminada | Las preguntas en español salen en la letra con remates que la app reserva para el italiano, más grandes que la respuesta | Español en la letra normal | `leer-p7` |
| M13 | Módulo | La etapa «Soltura» lleva la etiqueta «Soltura» | Quitar la etiqueta ahí | `modulo-claro-full` |
| M14 | Progreso | 2 de 12 aparece como 16 % (es 16,7) | Redondear | `progreso-datos-claro-full` |
| M15 | Lo que más te cuesta | Progreso lista tres temas, pero la tanda trabaja dos y no lo dice | «Hoy, los dos que más te cuestan» | `debiles-datos-claro` |
| M16 | Escucha (desde Hoy) | El botón principal es «Hecho · registrar 15 min»; abrir el audio, que es la tarea, es secundario | Invertirlos hasta que se abra el audio | `hoy-escucha` |
| M17 | Ubicación, módulo 2 | Pide «Estoy regando las flores», una forma que tiene su lección en el módulo 5 | Preguntar solo con lo enseñado hasta ese módulo | sin captura |

## Notas de diseño

- **F1 · 4.** Hoy, Ruta, módulo y ejercicios dejan claro qué tocar, con un solo botón lleno y fijo abajo. Baja por Escribir (M2) y Escucha (M16).
- **F2 · 4.** Buena pareja de letras: una para el español y otra con remates para el italiano. Baja por el espacio irregular de Ruta y por bloques largos de texto gris en Biblioteca y Hablar.
- **F3 · 4.** Se reconoce como propia: terracota para el español, verde para el italiano, ámbar para la diferencia y opciones con forma de globo de diálogo.
- **F4 · 4.** El panel de error es lo mejor de la app: «Dijiste / Se dice», la causa y la regla plegada. En lo que probé, la corrección siempre habló de la pregunta hecha. Baja por la barra del repaso (M1). G1 se cuenta aparte, como fallo de corrección.
- **F5 · 4.** Modo oscuro completo y cuidado, sin desbordes horizontales. Baja por M10, M11 y la falta de vuelta uniforme.
- **F6 · 3.** El contraste español/italiano, la línea del módulo y el diálogo por turnos se alejan de la plantilla. Progreso, Hablar, Leer y Biblioteca siguen siendo tarjetas blancas con botones.
- **F7 · 0 y 0.** Aparte de las doce pantallas en reposo: en la lectura, con «¿Se parecen al español?» activado, 21 palabras cortas («a», «è», «il») miden entre 24 y 42 px de ancho por 44 de alto. Son palabras dentro de una frase y no las cuento como fallo.

## Límites

- El navegador de prueba no tiene internet: la IA externa responde 503. No evalué «Conversar con la IA», «Corregir con IA» ni las explicaciones de la IA. El aviso de que no respondió se entiende y deja seguir.
- Sin micrófono: vi el camino alternativo («dilo en voz alta igualmente»), no la grabación.
- No oí ningún audio ni probé la app en un iPhone, con su teclado real o con lector de pantalla.
- Usé Chromium a tamaño de iPhone, no Safari.
- La franja verde «Modo de prueba» y el texto «En curso» en todos los módulos son del modo de prueba y no los conté.
- El contraste se calculó con los colores que declara la página; no incluye iconos ni bordes.
- Mi juicio del italiano en G1 es el de una IA; conviene que lo confirme alguien que domine el idioma.
- Independencia: no leí otros informes, planes, continuidad, historial ni código. Mi sesión sí recibió de forma automática las instrucciones del proyecto y los títulos de los últimos commits.
