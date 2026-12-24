# Ronda 11 · Lector «principiante»

**Quién escribe:** una IA que hace el papel de una persona adulta hispanohablante, no técnica. No es un alumno real ni una hablante nativa de italiano: los juicios sobre italiano son de la IA y conviene contrastarlos.

**Recorrido (2026-12-24, 375 × 812, perfil vacío):**
1. Sin modo de prueba: «Hoy» → Entrada del módulo 1 de A1 → primera pregunta.
2. Con modo de prueba, `a2m01`: Entrada completa; lección 76 «Participios que el español no anticipa» entera (prueba fallada con 6/8 y aprobada después con 8/8); lección 77 «¿Avere o essere?»: primeras palabras, la regla entera y dos ejercicios de la práctica.

**Resultado: 0 graves, 2 importantes, 8 menores.**

## Medidas

| Medida | Valor | Nota |
|---|---|---|
| A1 · impiden avanzar | 0 | |
| A2 · no impiden avanzar | 3 | m1, m2 y m3 |
| A3 · errores de consola | 0 propios | 13 avisos 503, todos de la IA externa |
| B1 · pide algo no enseñado ni glosado | 5 | lugar de «sempre» y de «mai» (I2); «informe», «en voz alta» y «deciso di… continuare a…» (m4) |
| B2 · no se sabe qué se pide | 2 | hueco de tres palabras sin avisar (I2); «Comprobar» apagado sin motivo (m2) |
| B4 · errores de italiano o de traducción | 3 | dos frases correctas tachadas (I1, I2) y una pista que no cuadra (m5) |
| E1 · ganas de seguir | 4 de 5 | explica bien los errores; baja un punto por las frases correctas tachadas |
| E2 · toques hasta el primer ejercicio | 2 | «Empezar · Entrada y primera lección» → «Ya lo leí: preguntas» |

**E3 · Los tres momentos más pesados**
1. Tras fallar la prueba, el único botón para seguir en la lección es «Practicar otra vez»: otros 15 ejercicios.
2. La práctica de la lección 76: 15 ejercicios y 6 de repaso (fallé 6 a la primera).
3. Salir de la Entrada antes del final y tener que rehacerla desde el texto.

## Graves
Ninguno.

## Importantes

### I1 · «Sono rimasto in casa» se tacha como error, y es correcto
- **Pantalla:** `a2m01`, lección 76, Regla, «Prueba la regla: 6 de 6».
- **Consigna:** «Escribe en italiano: Me quedé en casa todo el día.»
- **Qué hice:** escribí «Sono rimasta in casa tutto il giorno»; al repetir desde cero, «Sono rimasto in casa tutto il giorno».
- **Qué pasó (2 de 2 veces):** al primer intento, «Todavía no. Pista: Sono rimasto __ casa tutto il giorno». Al segundo, «No es así», la frase tachada y «Preposición: la respuesta de la app lleva «a», no «in». Las preposiciones no se traducen palabra por palabra desde el español.»
- **Por qué importa:** «rimanere in casa» es italiano normal. El alumno aprende que está mal. Existe «Mi versión también es correcta», pero queda más abajo, fuera de la vista, y un principiante no sabe que tiene razón. Ocurrió con la IA caída; con la IA activa no se pudo comprobar.
- **Propuesta:** aceptar «in casa» junto a «a casa» con rimanere, restare y stare, en todos los ejercicios con esta frase.
- **Capturas:** `35.png`, `83.png`, `84.png`.

### I2 · Un hueco de tres palabras sin avisar, que tacha «È stato sempre così»
- **Pantalla:** `a2m01`, lección 77, Regla, «Prueba la regla: 5 de 6».
- **Consigna:** «Quieres decir: Así ha sido siempre. ____ così.»
- **Qué hice:** «È stato», y luego «È stato sempre». Al repetir desde cero, «È stato sempre» directamente.
- **Qué pasó:**
  - El hueco mide lo mismo que uno de una sola palabra; solo al fallar dice que son tres.
  - «È stato sempre» se rechazó las 2 veces. La primera acabó en «No es así», con la frase tachada y «Son las mismas palabras en otro orden». La segunda dio la pista «Son 3 palabras y la primera empieza con «È»», que mi respuesta ya cumplía.
  - En este ejercicio no aparece «Mi versión también es correcta».
- **Por qué importa:** «È stato sempre così» también es correcto. La lección trata de elegir ho o sono, y eso estaba bien; se falla por el lugar de «sempre», que la regla no explica.
- **Mismo patrón, visto una vez:** Práctica 2 de 15, «¿Has estado alguna vez en Asia? ____ in Asia?». Con «Sei stata mai», «Tu error» señala «stata», cuando lo que cambia es el lugar de «mai» («Sei mai stata»). Una mujer puede entender que el femenino está mal.
- **Propuesta:** dejar en el hueco solo el auxiliar y el participio, o solo el auxiliar («__ sempre stato così»); aceptar «È stato sempre così»; si el hueco lleva varias palabras, decirlo desde el inicio.
- **Capturas:** `78.png`, `79.png`, `80.png`, `82.png`, `86.png`.

## Menores
- **m1 · La Entrada no guarda el avance.** Si se sale en las preguntas o en las frases clave, vuelve al texto, sin aviso. Las lecciones sí retoman donde se dejaron. Repetido. Propuesta: retomar igual que en las lecciones.
- **m2 · «Comprobar» apagado sin explicación.** Lección 76, Práctica 8, «¿Qué has respondido?»: con «cos'hai risposto» (correcto) no se puede comprobar porque sobra la ficha «che». Propuesta: «Usa todas las palabras» o quitar «che». Captura `42.png`.
- **m3 · Apóstrofo suelto.** En la Entrada, con «¿Se parecen al español?», «un po'» se parte: «po» termina una línea y «'» empieza la siguiente. Captura `06-entrada-abierta.png`.
- **m4 · La prueba pide cosas sin ayuda.** «Leí el informe» (rapporto), «en voz alta» (a voce alta) y «Decidí continuar estudiando» (deciso di… continuare a…) salen sin glosa, aunque se anuncia que lo no visto aparece como ayuda. No quita puntos: cuenta como acierto y, en «informe» y «deciso di», explica bien el error. Puede que alguna se haya visto en A1, que no recorrí.
- **m5 · Pista que contradice la palabra.** Tarjeta y lista de «decidere»: «casi como en español: -ar/-er/-ir → -are/-ere/-ire». Con esa pista, «decidir» daría «decidire». Propuesta: quitarla aquí o decir «ojo: decidir → decidere».
- **m6 · La segunda prueba trae las mismas 8 frases,** solo en otro orden. El aviso dice que «puede volver alguna». Yo entré a la prueba desde la lista de pasos, sin terminar la nueva práctica; con la práctica hecha no lo comprobé.
- **m7 · «Ho preso un caffè nel bar»** recibe «puede ser otra forma correcta o un error que la app no reconoce». Es una interferencia típica del español y merecería una nota propia («al bar»).
- **m8 · «También es correcto» confuso.** Explicación completa de la lección 76: mezcla variantes («veduto y perduto», sin decir de qué verbos ni frente a qué forma) con participios que no son variantes («fatto, detto, scritto, aperto»).

## Lo que funcionó
- Acepta bien otras traducciones: «Gli ho chiesto di venire», «Ieri la fabbrica ha chiuso», «Ho letto la relazione», «ad alta voce», «alla sua mail», «restata».
- Los errores típicos reciben una explicación concreta sin IA: *leggiuto*, *spenduto*, *chiudito*, *informe*, «deciso» sin «di».
- Las pistas conservan lo que uno escribió bien y dejan en blanco solo lo que falla.
- La prueba fallada muestra las frases falladas y la regla.

## Límites
- La IA externa respondió 503 todas las veces. La app lo avisa y deja seguir; no se evaluó la corrección con IA.
- El navegador de prueba no permite oír: no se juzgó el audio. En los ejercicios de escucha deduje la respuesta o fallé a propósito.
- El modo de prueba abre todos los pasos, así que no se comprobó si en uso normal se puede ir directo a la prueba tras fallarla.
- De la práctica repetida tras el fallo hice 1 ejercicio de 15. De la lección 77 no hice los ejemplos, el resto de la práctica ni la prueba.
- No se probó en un iPhone real.
