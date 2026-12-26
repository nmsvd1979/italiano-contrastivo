# Ronda 19 · Diseñador

Fecha: 2026-12-25. Quien evalúa es una IA (Claude) con el papel de diseñador de producto móvil. No es una persona, ni un alumno real, ni un hablante nativo de italiano.

## Resumen

| Gravedad | Cuenta |
|---|---|
| Graves | 1 |
| Importantes | 1 |
| Menores | 17 |

| Medida | Resultado |
|---|---|
| A1 · Impiden avanzar | 0 |
| A2 · No impiden avanzar | 6 (G1, I1, M1, M2, M3 y M4) |
| A3 · Errores de consola | 0 |
| F1 · Jerarquía | 4 |
| F2 · Tipografía y espacio | 4 |
| F3 · Color e identidad | 4 |
| F4 · Respuesta y movimiento | 4 |
| F5 · Acabado | 4 |
| F6 · Novedad | 3 |
| F7 · Zonas de menos de 44 px / contraste insuficiente | 1 / 0 |

## Qué se recorrió

A 375 × 812, en claro y en oscuro, en modo de prueba:

- **Fijas:** Hoy, Ruta, módulo 1, un ejercicio antes de responder, un error corregido y Progreso.
- **Sorteadas:** Transformar, Habla (módulo 5), Conversar, Verbos, Fichas y Oído.

Uso real, no solo foto:

- **Lección 1 de A1 completa**, con sus siete pasos. La prueba se suspendió, se aprobó y se repitió varias veces.
- **Transformar:** una tanda de 8 fallada entera, con su repaso.
- **Oído:** dos tandas de 12. En la segunda se comparó el archivo de audio de la pregunta con el de la opción dada por correcta: coinciden 12 de 12.
- **Verbos:** una tanda de «andare», buscador con y sin resultados, y cuatro de los cinco tiempos.
- **Habla:** las tres rondas con su cronómetro.
- **Conversar:** mensaje, reintento, terminar y salida sin IA.
- **Fichas:** las cinco abiertas y tres audios tocados.
- **Salir a la mitad:** la prueba de la lección se retoma donde quedó; Transformar y Oído empiezan otra tanda.

## Grave

### G1 · La corrección afirma que «día» se dice «dia» y «país» se dice «pais»

- **Pantalla:** error corregido, en la prueba de la lección 1.
- **Qué hice:** ante «¡Hola, John! ¿Cómo estás?» escribí «Buen día John, qué tal?».
- **Qué se vio:** en «Tu error»: «Escribiste «día»: se dice «dia». Tildes puestas por analogía con el español…». Con «El país» o «Mi país»: «se dice «pais»».
- **Por qué es grave:** la vara llama grave a enseñar algo falso. En italiano son «giorno» y «paese». La app reconoce una palabra española y la presenta como italiana sin tilde.
- **Alcance:** acotado. De 19 palabras españolas con tilde que la app llegó a diagnosticar, falló en estas 2. Se vio en frases completas que no piden esa palabra; ante palabras sueltas, o cuando la frase sí la pide («Buon día. Come stai oggi?»), respondió bien. La frase correcta sí aparece arriba.
- **Repetición:** «día», 4 veces en dos frases distintas; «país», 6 veces en cinco frases distintas.
- **Capturas:** `Z11-buen-dia-john.png`, `Z12-pais.png`, `T6-22.png`.
- **Propuesta:** dar el consejo de la tilde solo si la palabra sin tilde es la que pide la frase, o una palabra italiana con el mismo significado (teléfono → telefono). En los demás casos, usar el mensaje que ya existe: «Palabra del español: «día» no es italiano».

## Importante

### I1 · «Hablar con la IA» queda como hecho aunque la IA no haya respondido

- **Pantalla:** Conversar y Hoy.
- **Qué hice:** con la lección 1 aprobada, toqué «Hablar con la IA» en Hoy. La IA no respondió. Escribí un mensaje, lo envié, siguió sin responder y toqué «Terminar».
- **Qué se vio:** la pantalla final dice «La IA no respondió: no lo revisó» y suma ~1 min. En Hoy, el paso aparece con visto y «Hecho hoy», tanto en el plan de 45 min (10 min previstos) como en el de 75 (25 min previstos).
- **Por qué es importante:** es el único paso de hablar del plan de ese día. Se da por cumplido sin conversación y Hoy ya no lleva a practicar.
- **Aclaración:** que la IA no responda es un límite de esta prueba. El hallazgo es lo que hace la app en ese caso, que ella misma anuncia como posible («a veces se agota por hoy»). No pude medir con qué frecuencia pasa.
- **Repetición:** 3 veces, en tres perfiles distintos. Si se termina sin escribir nada, vuelve al módulo sin mostrar cierre; no comprobé qué marca Hoy en ese caso con la lección aprobada.
- **Capturas:** `Y0-plan-tras-leccion.png` (antes), `Y4-charla-terminada.png`, `W6-hoy75.png` (después).
- **Propuesta:** marcar el paso solo si hubo al menos una respuesta de la IA. Si no la hubo, dejarlo pendiente y ofrecer ahí mismo el juego de roles sin IA del módulo, que sí lo cumpliría.

## Menores

1. **M1 · Portada de lección contradictoria.** Tras aprobar, si se repite la prueba y se suspende, la portada muestra «Prueba · pendiente», pero dice «Mejor nota: 100 %» y el módulo la da por «Completada». El avance no se pierde. Visto 3 veces (`V3-tras-suspender.png`). Propuesta: que una prueba aprobada siga hecha.
2. **M2 · Frase entera en un hueco.** Si en «___ a tutti» se escribe «Buonasera a tutti», la pista no avisa de que sobra texto. Al segundo intento dice «La respuesta de la app no lleva «a tutti»», justo debajo de «Buonasera a tutti» (`R2-frase-entera2.png`). Propuesta: «Escribe solo la palabra que falta», o aceptarla.
3. **M3 · «Guardar resultado» no responde.** En Progreso, con todo en «Sin anotar», se toca y no pasa nada (`Z5-guardar-vacio.png`). Propuesta: decir qué falta o desactivarlo.
4. **M4 · Aviso cortado al emparejar.** Con cinco pares de significado largo, el aviso del error queda entre los 772 y 822 px de una pantalla de 812, aun sin la cinta de prueba (`Y2-empareja-error-sin-cinta.png`). La casilla sí se pone roja.
5. **M5 · «Practicar sin IA» pierde la situación.** Desde «Tu rutina y tu semana» lleva a la lista general, que empieza por saludar (`CV4.png`).
6. **M6 · Orden del plan.** Al terminar la lección, en 45 y 75 min el paso hecho queda debajo del paso actual; en 15 min queda arriba (`W5-hoy15.png`, `W6-hoy75.png`).
7. **M7 · Títulos de Fichas pegados arriba.** 3 px sobre el texto y 12 px debajo, en las tarjetas cerradas (`11-fichas-claro.png`).
8. **M8 · Habla se ve vacía.** La consigna es una viñeta suelta, sin el bloque de color de los demás ejercicios, y queda más de media pantalla en blanco (`HB1-grabando.png`).
9. **M9 · Buscador de Verbos desplazado.** Al abrir una tabla, el buscador baja a 968 px y hay que pasar la tabla para elegir otro verbo.
10. **M10 · Contador y barra no coinciden.** En Palabras se lee «12/13» con la barra a menos de un tercio: el número es del grupo y la barra, del paso entero.
11. **M11 · Detalles distintos para lo mismo.** «Dijiste» y «Escribiste»; «¡Correcto!» con y sin icono; el nombre de la práctica encima de la × en Transformar y debajo en Oído.
12. **M12 · «¡Correcto!» con falta de ortografía.** «arivederci» se celebra igual que la forma exacta, aunque es la palabra que se enseña. El aviso está, pero al final. Propuesta: «Correcto, con una falta».
13. **M13 · Dos botones principales.** En «Ahora tú» compiten «Corregir con IA» y «Seguir a la prueba», ambos en verde lleno (`A1-comparar-full.png`).
14. **M14 · Justificación a medias.** En la lectura, para «Roma y Florencia» solo cita «Sono di Firenze».
15. **M15 · Cifra difícil de leer.** «Cómo funciona», en Ruta, dice «≈ 1807 min de pasos». Propuesta: unas 30 h.
16. **M16 · Fichas incompletas.** «dunque», «cioè», «insomma», «boh» y «figurati» no tienen ejemplo ni audio, y «-sión» se parte tras el guion (`Z2-fichas-todas.png`).
17. **M17 · Enlace pequeño.** «fuente», en Verbos, mide 42 × 20 px. Es el único caso de F7.

## Notas de diseño

- **F1 · 4.** Casi siempre hay un solo botón principal, fijo abajo y con el nombre de lo que sigue. Bajan la nota M8 y M13.
- **F2 · 4.** Buen ritmo y tamaños cómodos; el italiano va en letra con remates y el español sin ellos, y eso ayuda a leer. Bajan M7 y el vacío de Habla.
- **F3 · 4.** Verde para el italiano, terracota para el español y amarillo para lo que cambia: es un código propio y constante. Las listas (Conversar, Verbos) son más genéricas.
- **F4 · 4.** El panel de error compara lo escrito con lo correcto y explica la causa. «Ahora tú» detectó a la vez «buonanotte» y «stai» mal usados. Bajan G1 e I1.
- **F5 · 4.** Sin desbordes horizontales. El modo oscuro está cuidado en las doce pantallas. Bajan M1, M4 y M7.
- **F6 · 3.** Los bloques de contraste y el camino de etapas se salen de lo habitual; el resto sigue siendo tarjetas claras con botones.
- **F7 · 1 zona y 0 textos.** Medido por programa en 22 estados por tema. El contraste más bajo fue 4,99 en claro (botón inactivo) y 5,87 en oscuro. Aparte, en la lectura, con «¿Se parecen al español?» activo, las palabras cortas miden 24 a 36 px de ancho por 44 de alto. Son palabras dentro de un texto y esa pantalla no es de las doce, así que no se cuentan.

## Límites

- Navegador de prueba (Chromium) a tamaño de iPhone, no un iPhone: no se vio el teclado, el área segura ni Safari.
- Sin internet: la IA respondió siempre 503. No se evaluó una charla real ni la corrección con IA.
- Sin micrófono: Habla se recorrió sin grabar.
- No se oyó ningún audio. Se comprobó qué archivo suena, no cómo suena.
- El italiano de G1 es criterio de una IA, no de un nativo.
- Se recorrió una lección de A1 entera. Las demás lecciones y A2 no se usaron.
- Varias comprobaciones se repitieron en perfiles nuevos con un programa propio, con la misma red bloqueada.
- Durante la evaluación había cambios sin guardar en el código del proyecto, de otro trabajo. Se juzgó lo que servía `http://localhost:4317/` en ese momento.

Capturas en `docs/loop/capturas/ronda-19/disenador/` (las de los 22 estados medidos empiezan por `M-claro-` y `M-oscuro-`).
