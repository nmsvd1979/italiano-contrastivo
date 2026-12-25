# Ronda 17 · Lector principiante

**Quién escribe:** una IA que hace el papel de una persona adulta hispanohablante, no técnica, que aprende italiano en el teléfono. No soy un alumno real ni un hablante nativo. Sirve para comparar rondas, no para afirmar que alguien aprende.

**Fecha:** 2026-12-25 · app compilada en `http://localhost:4317/`, 375 × 812, tema claro, perfil vacío.
**Capturas:** `docs/loop/capturas/ronda-17/principiante/` (no se suben a git).

## Resultado

| Graves | Importantes | Menores |
|---|---|---|
| 0 | 1 | 14 |

| Medida | Valor |
|---|---|
| A1 · Fallos que impiden avanzar | 0 |
| A2 · Fallos que no impiden avanzar (roto, cortado, tapado) | 0 |
| A3 · Errores en la consola | 0 |
| B1 · Ejercicios que piden algo no enseñado ni glosado | 1 (Práctica 15/16, «Mi amigo es calabrés.») |
| B2 · Momentos sin saber qué hacer | 0 |
| B4 · Errores de italiano o de traducción | 1 (la regla a medias del hallazgo importante), más 3 dudas |
| E1 · Ganas de seguir tras la primera lección | 4 de 5 |
| E2 · Toques hasta el primer ejercicio que pide respuesta | 2 |
| E3 · Momentos más pesados | ver abajo |

## Qué recorrí

1. **Desde cero, sin modo de prueba.** «Hoy» → «Empezar · Entrada y primera lección» (toque 1) → texto «I saluti» → «Ya lo leí: preguntas» (toque 2) → «¿Cómo se tratan los dos profesores?». Respondí esa y paré ahí. También abrí «Cómo empezar», toqué una frase, puse el audio y «¿Se parecen al español?».
2. **Con modo de prueba, módulo 4 «Tu familia y cómo es la gente».**
   - Entrada completa: texto «Un incontro», 6 preguntas (fallé 2 a propósito), frases clave, diálogo y repaso de lo fallado.
   - Lección 17 «Vocabulario: la familia y las personas», entera: Palabras (27), Ejemplos, Regla, Práctica (16 ejercicios y 10 de repaso), Ahora tú, Prueba reprobada con 8/12 y luego aprobada con 10/12.
   - Lección 18 «El posesivo lleva artículo», el comienzo: portada, Ejemplos, Lectura con sus 5 preguntas, la regla y 3 de sus 6 pruebas.

## Hallazgo importante

### I1 · La lección de la familia pide «il mio…» sin haberlo enseñado, y el aviso da la regla a medias

- **Pantalla:** lección 17, Práctica 15/16, y otra vez en Repaso 9/10.
- **Consigna exacta:** «Escribe en italiano · Mi amigo es calabrés.» (ayuda: «calabrese = calabrés»).
- **Qué hice:** escribí «Mio amico è calabrese», como en español y como «mio padre», que acababa de ver.
- **Qué pasó:** primero, la pista «__ mio amico è calabrese». Al fallar de nuevo: «Falta el artículo: «il». Delante de «mio» el italiano lo pone (il mio libro).» No menciona la excepción de los familiares en singular.
- **Por qué confunde:**
  - En esta misma lección casi todo es la excepción: «Questa è mia sorella», «Suo padre è un medico?», «Mio padre guida molto bene». En el paso anterior (Regla, 6 de 6) la app me había corregido justo al revés, y ahí sí con la excepción: «Escribiste «la mia»: se dice «mia»».
  - El paso «Regla» de la lección solo habla de «genitori» y «parenti». Lo de los posesivos está en «Explicación completa», que viene plegada en la portada, y ahí tampoco dice que con un amigo sí va el artículo. Eso se enseña en la lección siguiente.
  - Apliqué el aviso al pie de la letra en la prueba y escribí «Il mio padre guida molto bene», que está mal. Esa vez la app sí explicó la excepción.
- **Repetido:** el mismo aviso incompleto salió en Práctica 15/16, en Repaso 9/10, en la segunda prueba («Miei genitori sono anziani» → «Delante de «miei» el italiano lo pone») y en la lección 18 («Dov'è mia auto?»).
- **A favor:** en la prueba, el error de artículo no resta («Lo de la lección está bien»), y la lección 18 lo explica bien desde la portada. Por eso no es grave.
- **Propuesta:** completar el aviso: «Delante de «mio» va el artículo (il mio libro, il mio amico), salvo con un familiar en singular: mio padre». Y en la práctica de la lección 17, contar ese error como en la prueba, o dar «il mio = mi» como ayuda.

## Hallazgos menores

1. **La prueba no siempre cumple lo que promete.** Dice: «Si lo de la lección está bien y la frase se parece a la guardada, cuenta, aunque falle otra parte». Pero «Lei non ascolta ai suoi genitori» cuenta como fallo aunque «genitori» está bien (repetido en las dos pruebas). En cambio, «Sto orgoglioso del mio fratello», con dos errores, y «Non riesco a sopportare a quell'uomo», con la misma «a» de más, cuentan como acierto. La explicación del error es buena; lo desparejo es la cuenta. Es el menor de más peso.
2. **El artículo se promete y no se exige.** La portada dice «con su artículo y su género». «genitori», «nonno» y «figlia» se aceptan sin artículo y la app los muestra así («figlia · significa la hija»), pero «lo figlio» es fallo. Bastaría con mostrar siempre «la figlia».
3. **Misma consigna, trato distinto.** «Escucha la frase y escribe la palabra que falta» da pista y segundo intento en 2, 7 y 9/16, pero no en 11/16 («È __ mio fratello»). La portada de la práctica promete segundo intento «al completar».
4. **Pista que no ayuda.** Escribí «filia» por «figlia» y salió «Empieza con «f» y tiene 6 letras». La tarjeta ya había enseñado j → gli: esa sería la pista útil.
5. **La misma imagen para palabras distintas:** 👩 madre y donna, 👨 padre y uomo, 👦 fratello y bambino, 👧 sorella y bambina.
6. **Los mismos ejemplos muchas veces.** «Chi è il suo amico?» y «Tony è un ragazzo educato.» salen en la portada, en Ejemplos, antes de la práctica, antes de la prueba y al completar la lección.
7. **Palabras poco claras para quien no es técnico:** «lo que induce a omitirlo o a sobreusarlo», «la frase guardada», «Guardada», «Las fuentes piden frenar este calco desde el primer día».
8. **Dos ejemplos que parecen contradecirse en la lección 18.** La explicación pone «la mia sorella maggiore», con artículo, y la lectura de la misma lección dice «c'è mia sorella minore Giuditta», sin artículo y sin nota.
9. **Pregunta abierta de la Entrada:** en «Con uno amigo» avisa de «uno» pero no de «amigo», que en la prueba sí reconoce como palabra del español.
10. **El contador y la barra no dicen lo mismo en Palabras:** «6/11» es del grupo, y la barra, casi vacía, es de todo el paso.
11. **«Lo que más te cuesta»** se nombra al terminar la práctica y la prueba sin decir que está en Progreso ni enlazarlo.
12. **La voz cambia de una tarjeta a otra** («voz sintética», «voz del sistema», «grabación de una persona»). «timido/a» y «cileno/a» van con la voz del sistema; no pude oír cómo lee la barra.
13. **Ayuda que sobra:** «maria = María», además en minúscula.
14. **El recuadro de la fuente del texto**, al abrirlo, queda sin espacio abajo: la última línea toca el borde.

### Dudas de italiano (no contadas como error)
- «Il nostro cibo è economico.» suena poco natural; que lo mire alguien que sepa.
- «Lei è mia sorella» se acepta para «Esta es mi hermana» y la app le pone ese significado, cuando es «Ella es mi hermana».
- «la mia sorella maggiore» frente a «mia sorella minore» (menor 8).

## E3 · Los tres momentos más pesados

1. **Palabras de la lección 17.** 27 palabras en 6 grupos con la misma secuencia: tarjetas, emparejar, escuchar y elegir, «¿Qué significa?». Son 27 tarjetas y 33 ejercicios como mínimo (40 con mis fallos), todos de reconocer; ninguno pide escribir. Hacia el grupo 4 ya iba en automático.
2. **El repaso de la práctica.** Tras 16 ejercicios vinieron 10 más, idénticos, porque también vuelve lo que saqué con pista.
3. **Las frases clave de la Entrada.** Después de leer el texto y responder 6 preguntas, las mismas frases vuelven en tarjetas, en «¿Qué significa?», en «¿Cómo se dice?», en el diálogo y en el repaso de lo fallado.

## Lo que me hizo querer seguir

- Los avisos a errores típicos del español son muy buenos: «i padri», «la sposa», «Tengo», «se chiama», «No ho», «Sto orgoglioso», «sorela».
- «Ahora tú» marcó tres errores; al corregirlos, marcó los dos que quedaban. Con la frase limpia dijo con honestidad que no revisa todo.
- Se aceptan otras formas correctas: «Suo padre è medico?», «La mia mamma…», «Dove è vostra madre?», «Non posso sopportare quell'uomo».
- Reprobar no se siente como castigo: dice «Casi», muestra lo que falló y propone practicar.

**Por qué E1 es 4 y no 5:** salgo pudiendo decir algo de mi familia y sé qué sigue, pero el paso Palabras se hace largo y el artículo con «mio» me dejó confundido hasta la lección siguiente.

## Límites

- Soy una IA con un papel: el cansancio y las ganas son una estimación.
- **No puedo oír.** Respondí los ejercicios de escucha y los dictados a ciegas, así que parte de mis fallos (y de las notas 0/6 y 6/16) viene de eso o fue a propósito. No evalúo la calidad del audio.
- El navegador de prueba no tiene internet. La IA externa no respondió, como se esperaba; la app lo dijo con claridad y dejó seguir. No vi correcciones de la IA ni los videos.
- La segunda prueba la abrí desde la portada de la lección, sin rehacer la práctica que la app propone.
- No abrí «Ver ficha» ni «¿Mi versión es correcta?». No probé un iPhone real, el modo oscuro ni otros tamaños.
- De la lección 18 solo vi el comienzo. No revisé qué enseñan los módulos 1 a 3, así que B1 se juzga con lo visto en el módulo 4.
