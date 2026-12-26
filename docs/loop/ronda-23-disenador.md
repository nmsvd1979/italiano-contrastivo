# Ronda 23 · Diseñador

**Quién escribe:** una IA (Claude) en el papel de diseñador de producto móvil. No soy una persona, ni un alumno real, ni hablante nativo de italiano. Leí solo `docs/loop/vara.md` y el encabezado de `scripts/loop/navegar.py`; no leí rondas anteriores, planes, `CONTINUIDAD.md`, el historial de git ni el código de la app.

## Resultado

| Gravedad | Cuenta |
|---|---|
| Graves | 0 |
| Importantes | 1 |
| Menores | 11 |

| Medida | Valor |
|---|---|
| A1 · Fallos que impiden avanzar | 0 |
| A2 · Fallos que no impiden avanzar | 2 (minutos que no se cuentan; guion partido en una ficha) |
| A3 · Errores en la consola | 0 |
| F1 · Jerarquía | 4,5 |
| F2 · Tipografía y espacio | 4,5 |
| F3 · Color e identidad | 4,5 |
| F4 · Respuesta y movimiento | 4 |
| F5 · Acabado | 4,5 |
| F6 · Novedad | 4 |
| F7 · Zonas de toque menores de 44 px / contraste insuficiente | 0 / 0 |

## Qué usé

Pantallas a 375 × 812, en claro y oscuro, con modo de prueba. Capturas en `docs/loop/capturas/ronda-23/disenador/`.

| Pantalla | Qué hice |
|---|---|
| Hoy | Las tres duraciones, los siete días de la semana, empezar y salir. También en modo normal con un perfil nuevo: los planes suman exactamente 15, 45 y 75 min |
| Ruta | Todo desplegado, entrar a módulos, volver, y otra vez después de dos exámenes |
| Módulo 7 | Antes y después de avanzar una lección; apertura de su prueba final |
| Ejercicio antes de responder | Práctica de «Hay: c'è y ci sono»: elegir, completar, ordenar, escribir y los tres dictados |
| Error corregido | Fallos en todos esos tipos, pista, segundo intento, «¿Por qué?», «Ver ficha» y repaso final |
| Progreso | Vacío y con actividad; todo lo plegado abierto |
| `#/conversar` | Elegir situación, enviar un mensaje, «Practicar sin IA» y «Terminar» |
| `#/verbos` | Tabla en dos tiempos, buscar (con y sin resultado) y una tanda completa con fallos |
| `#/fichas` | Abrir y cerrar dos fichas, tocar un audio |
| `#/oido` | Tandas completas con aciertos y fallos |
| `#/real` | Cambiar de recurso y de minutos, registrar y deshacer |
| `#/hito/A1` | Dos exámenes hasta el resultado, con salida y regreso a mitad |

**Lo que muestra corresponde a lo que preguntó.** Lo comprobé así:
- Oído: en 24 de 24 preguntas (dos tandas) la palabra que sonó fue la que la app dio por correcta.
- Práctica, verbos y examen: ningún acierto marcado como error ni al revés en lo que respondí a propósito bien o mal.
- Primer examen: el 63 % coincide con mi suma (55 de 88). También coinciden escuchar, leer, escribir, y léxico y gramática sumados; no pude comprobar el reparto entre esos dos.
- Práctica: el «10/15 a la primera» coincide con mis cinco fallos.

## Importante

### 1. El examen de nivel y la práctica de verbos no suman ningún minuto de estudio
- **Pantallas:** Progreso, `#/hito/A1` y `#/verbos`.
- **Qué hice:** respondí de forma continua, sin pausas de 2 minutos, y miré Progreso antes y después.

| Actividad | Tiempo respondiendo | Minutos en Progreso |
|---|---|---|
| Examen A1, tramo 1 | 235 s | 5 → 5 |
| Examen A1, tramo 2 | 130 s | 7 → 7 |
| Examen A1, último tramo y resultado | unos 140 s | 7 → 7 |
| Verbos, primera vez | 98 s | 9 → 9 |
| Verbos, segunda vez | 123 s | 10 → 10 |
| Control: práctica de una lección | 132 s | 5 → 7 |
| Control: prueba final de módulo | 97 s | 7 → 9 |
| Control: oído | 98 s | 9 → 10 |

- **Repetición con perfiles nuevos:** tras 80 s solo de examen o solo de verbos, Progreso sigue como si no hubiera estudio y ni siquiera aparece «Últimas 4 semanas». Con 66 s de práctica de lección sí aparece: «1 día de estudio · 1 min en total».
- **Por qué importa:** la app anuncia que el examen dura unos 62 min. Quien le dedique esa hora verá el día sin estudio en el calendario, en «Tu ritmo» y en «Tu semana». Además contradice lo que explica «Cómo se cuenta»: se mide lo que haces dentro de la app y se deja de contar tras 2 min sin tocar la pantalla.
- **Duda sobre la gravedad:** está cerca de menor, porque el examen se hace pocas veces y Verbos es práctica extra. Lo dejo en importante porque borra el esfuerzo más largo que pide la app, y ocurrió todas las veces.
- **Capturas:** `tiempo-examen.png`, `tiempo-verbos.png`, `progreso-tiempo.png`, `progreso-como-cuenta.png`.
- **Propuesta:** contar ambas actividades con el mismo reloj que ya usa la práctica (verbos en «Estudiar la lengua»; el examen, repartido por parte). Si se excluyen a propósito, decirlo en «Cómo se cuenta» y marcar igual el día en el calendario.

## Menores

1. **Examen, «Tu versión es distinta»:** dice «la app no sabe si lo tuyo también vale», pero no avisa que cuenta como fallo. En el primer examen esas dos respuestas restaron. La prueba de módulo sí lo explica antes de empezar. Propuesta: añadir «En el examen no suma». (`hb23.png`)
2. **Ruta, fila del examen:** después de dos resultados (63 % y 19 %) sigue diciendo «Listo: preguntas, lecturas y hablar». El resultado solo está al final de Progreso. Propuesta: «Último intento: 63 %». (`ruta2-examen.png`)
3. **Conversar, «Practicar sin IA»:** elegí «Comer y beber fuera» y me llevó al inicio general de Hablar; se pierde la situación. Propuesta: abrir el juego de roles de ese módulo. (`conv-sin-ia.png`)
4. **Conversar, «Terminar» sin haber conversado:** lleva a la página del módulo 8, no a la lista de situaciones de donde venía.
5. **«Ver ficha» dentro de una corrección:** saca de la práctica y deja en la portada de la lección, donde el botón principal es «Empezar» otro paso y nada ofrece volver al ejercicio. Con «atrás» sí se retoma en el lugar correcto. Propuesta: abrirla encima o añadir «Volver a la práctica». (`ver-ficha-destino.png`)
6. **Ficha del género:** «(-ción, -sión)» se parte y deja el guion solo al final de la línea. Propuesta: guion que no se separe. (`ficha-genero-oscuro.png`)
7. **Dictado fallado:** «No coincide con lo que se dijo» repite lo que «Tu error» acaba de explicar. (`pr10.png`, `pb0.png`)
8. **Frase escrita que no se parece a la guardada:** el título afirma «No es así» y el texto dice que la app no puede decir si también vale. El título debería ser igual de prudente. Visto en el examen, con la IA sin conexión.
9. **Ordenar palabras:** el signo final queda pegado a la última ficha y, al acertar, no se muestra la frase limpia con mayúscula, como sí ocurre al escribir. (`pa2.png`)
10. **Lista de verbos:** 155 palabras seguidas sin significado hasta tocarlas; el buscador sí lo muestra («mangiare · comer»). Propuesta: mostrarlo también en la lista o plegar los grupos. (`verbos-claro.png`)
11. **«Tu ritmo» al comienzo:** «10 min de estudio activo» y, en la frase siguiente, «0 h por semana». Propuesta: usar minutos mientras sea menos de una hora. (`progreso-tiempo.png`)

## Por qué esas notas

- **F1:** cada pantalla tiene un botón principal claro y con nombre («Continuar · Entrada · ≈ 8 min»). Resta el módulo, donde cada lección muestra dos enlaces verdes de igual peso (título y «Explicación»), y lo largo de Progreso.
- **F2:** buen ritmo y tamaños cómodos; la letra con remates para el italiano ayuda a distinguirlo. Resta el amontonamiento de Verbos.
- **F3:** español en terracota e italiano en verde, con el amarillo para lo que cambia. Es un sistema propio y se mantiene en oscuro.
- **F4:** el aviso muestra qué se dijo, qué se dice y por qué, y lo fallado vuelve. El cambio de pestaña dura unos 0,3 s. Restan los minutos no contados y los menores 1, 3, 4 y 5.
- **F5:** sin cortes ni desbordes a 375 px y con el modo oscuro bien resuelto. Resta el guion partido.
- **F6:** los bloques de contraste y el camino por etapas se alejan de la plantilla. Progreso, Conversar y Práctica siguen siendo sobre todo tarjetas y listas.
- **F7:** medido por programa en las pantallas con lo plegado abierto y en los estados de ejercicio, en ambos temas. Probé antes el medidor con un botón malo a propósito y lo detectó. No cuento los enlaces dentro de una frase («fuente», 42 × 20) ni las fichas ya usadas al ordenar, que están inactivas (contraste 1,4 en claro y 1,7 en oscuro).

## Límites

- El navegador de prueba no tiene internet: la IA respondió 503 y no evalué una conversación ni una corrección reales. Los recursos externos no se abrieron.
- No hay micrófono: la parte oral se hizo sin grabar.
- No escuché el audio. Comprobé qué archivo suena, no cómo suena.
- Es Chromium con tamaño de iPhone, no un iPhone con Safari: no vi el teclado real, las zonas seguras ni la vibración.
- El modo de prueba abre todo y muestra «En curso» en módulos sin empezar; en modo normal eso no aparece y no lo cuento.
- Para responder rápido usé un programa que tomaba las respuestas de los archivos de contenido de la app. El ritmo no es el de una persona.
- Para medir contraste, tamaños, audio y minutos usé, además del navegador del puerto 4406, un segundo navegador de prueba con perfiles vacíos y el mismo bloqueo de internet.
- Solo repetí de forma sistemática el importante. Los menores los vi al menos una vez.
- No revisé si el italiano es correcto: no es mi papel en esta ronda.
