# Ronda 8 · Principiante (módulo a2m04)

**Quién lo escribe:** una IA que hace el papel de una persona adulta hispanohablante. No es un alumno real ni un hablante nativo.

**Recorrido:** 375 × 812, perfil vacío.
1. Sin modo de prueba: «Hoy» → Entrada de «Saludar y presentarte» hasta la primera pregunta.
2. Con modo de prueba, `#/modulo/a2m04`: Entrada completa; primera lección entera («Lo/la/li/le o gli/le: el verbo decide»: palabras, ejemplos, regla, práctica, Ahora tú, prueba fallada con 5/8, segunda práctica y prueba aprobada con 8/8); comienzo de la segunda («Sin «a» personal»: palabras, ejemplos y la regla con sus preguntas).

Capturas en `docs/loop/capturas/ronda-08/principiante/` (los nombres van entre paréntesis).

## Medidas

| Medida | Valor | Nota |
|---|---|---|
| A1 · Fallos que impiden avanzar | 0 | |
| A2 · Fallos que no impiden avanzar | 1 | La IA de corrección no respondió ninguna vez |
| A3 · Errores de consola | al menos 18 | Todos iguales: error 503, coinciden con los intentos de la IA |
| B1 · Pide algo no enseñado ni glosado | 2 | «Moscú» → *Mosca* (f12); «conocían» → *conoscevate* en la prueba (k01) |
| B2 · No se sabe qué se pide | 3 | «¿Qué le gusta?» sin decir a quién (f04); dos «toca ahora» a la vez (d00); «Fíjate en el pronombre» cuando cambia otra cosa |
| B4 · Errores de italiano o traducción | 0 en los textos | Sí hay una corrección falsa (G1) |
| E1 · Ganas de seguir | 4 de 5 | |
| E2 · Toques hasta el primer ejercicio | 2 | «Empezar» y «Ya lo leí: preguntas» |

**E3 · Los tres momentos más pesados**
1. La práctica de 15 más 7 repasos, seguida de la prueba, y tras el 5/8 otra práctica de 15 más 3 repasos. Los tres dictados eran las mismas frases en las dos vueltas.
2. «¿Qué le gusta?» (regla, 2 de 6): escribí algo correcto según la tabla y me lo tacharon.
3. El final de la Entrada: tras 5 preguntas, la barra vuelve a cero y siguen 8 frases, 8 preguntas y 7 diálogos.

## Relato breve
«Hoy» se entiende enseguida: un plan y un botón grande. La Entrada del restaurante es agradable y tocar una frase para ver qué significa ayuda mucho. En la lección, la tabla de la regla es clara: el verbo decide. Casi siempre, al fallar, supe por qué («piace» / «piacciono», «vedo» / «aiuta»). Me gustó que aceptara «Gli telefono quando torno in ufficio» por «Lo llamo…». Me desanimó que me tacharan «gli» sin haberme dicho si era él o ella, y no saber si lo que escribí por mi cuenta estaba bien. La segunda lección empieza muy bien: la regla se entiende a la primera.

## Hallazgos

### Graves (1)

**G1 · «¿Qué le gusta?» tacha una respuesta correcta y da una explicación falsa.**
- Pantalla: lección 1, Regla, «Prueba la regla: 2 de 6» (`#/unidad/u85/capsula`; f04–f09, m01, m02).
- Qué hice: escribí «Che cosa gli piace?». Nada dice si es a él, a ella o a usted.
- Qué pasó: «Todavía no. Pista: «Che cosa __ piace?»» y, al insistir, «No es así… Pronombre: aquí va «le», no «gli»».
- Por qué es grave: la tabla de la misma lección dice «le digo (a él) → gli + … piacere». La corrección enseña que «gli» está mal en el punto exacto de la lección.
- Repetido: sí, en dos pasadas, y también con «Cosa gli piace?». En otras frases sin persona («¿Le gusta Moscú?», «Le gusta vivir en Tokio», «No le gusta») «gli» sí se acepta.
- Atenuante: existe «Mi versión también es correcta», y la IA, que estaba caída, quizá lo habría aceptado.
- Propuesta: aceptar «gli» y «le» (con *cosa*, *che cosa* y *che*), o escribir «(a ella)» en el enunciado. Buscar otras frases con «le» sin persona que acepten un solo pronombre.

### Importantes (2)

**I1 · En la prueba, el mismo descuido cuenta como acierto con «le» y como fallo con «gli».**
- Pantalla: prueba de la lección 1 (`#/unidad/u85/prueba`; i02, m04, m06, i04, m07).
- Qué hice y qué pasó:

| Enunciado | Escribí | Resultado |
|---|---|---|
| ¿Le gusta el té? | Le piace il te? | «Lo de la lección está bien. Cuenta como acierto» |
| ¿Le gusta el té? | Gli piace il te? | «No es así»: fallo |
| ¿Le gusta Nueva York? | Le piace Nuova York? | Cuenta como acierto |
| ¿Le gusta Nueva York? | Gli piace Nuova York? | «Tu versión es distinta»: sin acierto, salvo que use el comodín |

- Por qué importa: la app promete «Si lo de la lección está bien y la frase se parece a la guardada, cuenta, aunque falle otra parte». Los dos pronombres son correctos ahí. Fue uno de mis tres fallos del 5/8. El resumen final además muestra «Le piace il tè?», como si el error hubiera sido «gli».
- Repetido: el caso del té, dos veces; el de Nueva York, una vez con cada pronombre.
- Propuesta: aplicar la regla de «cuenta como acierto» a todas las respuestas aceptadas, no solo a la principal, y mostrar en el resumen la versión más cercana a lo que se escribió.

**I2 · En «Ahora tú», el error propio de la lección pasa sin aviso si la IA no responde.**
- Pantalla: lección 1, Ahora tú (`#/unidad/u85/dilo`; h02, h03).
- Qué hice: escribí «Lo vedo molto. Lo piace il calcio e gli piace la pizza. Gli telefono spesso.»
- Qué pasó: salió el modelo («Lo vedo spesso e gli piace cucinare») y, al pedir la corrección, «La IA no respondió ahora. Inténtalo en un momento.» Nada señaló «Lo piace».
- Por qué importa: es el único momento de escribir por cuenta propia. En los ejercicios la app sí reconoce ese error sin la IA («aquí va «gli», no «lo»»).
- Repetido: el texto, una vez; la caída de la IA, en todos los intentos y en varias pantallas.
- Propuesta: pasar ese texto por el detector propio, al menos para el error de la lección, y mostrar el aviso aunque la IA falle.

### Menores (11)
1. **IA caída.** «La IA no respondió ahora» en todos los intentos; aparecen a la vez «Corregir con IA» y «Reintentar», que hacen lo mismo (c18). Propuesta: un solo botón.
2. **Explicación que no calza.** En «Todos lo llaman Mac» escribí «gli» y dijo «del español sale «gli»», pero el español de la pantalla dice «lo» (j09; visto una vez). Propuesta: «igual que en español: lo».
3. **Pista que no nombra el error.** «Conosci a Tom in persona?» recibe «__ conosci Tom __ persona?»: no avisa de la «a», que es la lección, y sugiere que falta algo al comienzo (m08, repetido). La explicación buena llega solo tras el segundo fallo.
4. **Segundo intento que no siempre llega.** Se promete «una pista y un segundo intento»; con «Lo conosco da un anno fa» y «Gli piace Moscu?» no lo hubo (g23, f12).
5. **«Fíjate en el pronombre»** cuando una opción falsa solo cambia el acento o la «y»: «da piu di dieci anni», «la pioggia y la neve».
6. **Palabras sin ayuda.** *Mosca* (f12) y el pasado «conoscevate» (k01); la corrección lo llama «imperfetto» sin explicarlo. Contó como acierto y la frase había salido en la tarjeta de *nemmeno*.
7. **Dos «toca ahora» a la vez** (Escucha real y Lecciones) y el botón dice «Palabras» (d00). «Ver las lecciones» deja arriba del módulo, no en las lecciones.
8. **Textos poco claros:** «cambio regular» sin decir cuál en *cucinare*, «1/1» en Palabras, «Guardada», «marca el objeto directo de persona», «centro = centro».
9. **Tabla de la regla:** los ejemplos no tienen traducción, y la fila «los veo / las veo» no nombra *aiutare* aunque su ejemplo es «Li aiuto spesso» (f00c).
10. **Tiempo irreal:** «Prueba de la lección (≈ 30 s)» para 8 frases escritas.
11. **Detalles:** «¡Correcto!» sale dos veces en los dictados (g32); «Cómo empezar» dice «la usas con tu pareja», y quien no tiene pareja no sabe qué hacer.

## Límites
- No pude oír los audios: los dictados los respondí a ciegas la primera vez, así que parte de los 7 fallos de la práctica son míos y no de la app.
- La IA de corrección no respondió nunca. No sé si es del entorno de prueba o si también le pasa al usuario; no pude juzgar sus correcciones.
- El modo de prueba añade una franja arriba que tapa parte de la respuesta en algunas pantallas. Sin él, en la única que comprobé, la respuesta se ve: no lo cuento como fallo.
- B1 supone lo que «ya sé» de A1 y del comienzo de A2; no revisé qué se enseñó antes.
- De la segunda lección no hice la práctica ni la prueba.
