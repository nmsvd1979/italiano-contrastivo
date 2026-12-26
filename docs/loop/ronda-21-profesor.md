# Ronda 21 · Profesor

**Quién escribe:** una IA con el papel de profesor de italiano para hispanohablantes. No soy hablante nativo ni un alumno real. Sirve para comparar rondas, no para afirmar que alguien aprende.

**Resultado:** 2 graves · 5 importantes · 13 menores.

## Qué recorrí
- Lecciones sorteadas: u20 (gli), u21 (familia), u38 (questo/quello), u32 (colores), u55 (un/uno/una/un'), u119 (stare per), u106 (opinar), u85 (lo/gli).
- En cada una: portada con explicación completa, regla, «Prueba la regla», una práctica completa con su repaso, «Ahora tú» y dos series distintas de la prueba. De u85, además, una segunda práctica. Los ejemplos los vi en las ocho.
- Unas 500 respuestas escritas con intención (correctas, otras traducciones válidas y errores típicos), más otras 230 de relleno solo para conocer las consignas.
- App compilada en `http://localhost:4317/`, modo de prueba, 375 × 812, tres perfiles vacíos para poder repetir desde cero.
- Capturas en `docs/loop/capturas/ronda-21/profesor/`.

## Medidas

| Lección | B3 explicación | C1 produce | C2 orden |
|---|---|---|---|
| u20 gli | 5 | 4 | 4 |
| u21 familia | 4 | 4 | 4 |
| u38 questo/quello | 4 | 4 | 4 |
| u32 colores | 4 | 4 | 4 |
| u55 un/uno/una/un' | 4 | 4 | 5 |
| u119 stare per | 4 | 5 | 4 |
| u106 opinar | 5 | 5 | 4 |
| u85 lo/gli | 3 | 3 | 4 |
| **Promedio** | **4,1** (más baja: 3, u85) | **4,1** (más baja: 3, u85) | **4,1** (más baja: 4) |

- **B1 · pide algo no enseñado ni glosado: 5.** «Esto es un auto» (u55: la ayuda dice «auto = auto, coche», sin avisar que es femenino); «El auto es amarillo» (u32, en «Prueba la regla»); «Extraño a mi esposa» → «Mi manca mia moglie» (u20, sin ayuda); «lavaplatos» → «lavastoviglie» (u20, la ayuda solo da «riparare»); «Veo un ratón» → «topo» (u55, la ayuda solo da «vedo»). No comprobé si «topo» o «lavastoviglie» salen en una lección anterior.
- **B2 · no se sabe qué se pide: 1.** «aquel» y «aquellos» sueltos en u38 (ver I2).
- **B4 · errores de italiano vistos: 4, todos en explicaciones de la app** (G1, G2, I3 y menor 7). En las frases guardadas y sus traducciones no vi ninguno. Hay además una duda (menor 8). No es revisión de un nativo.

## Graves

### G1 · u85: la explicación del error central de la lección es falsa
- **Dónde:** prueba, «A veces lo veo en el club.»
- **Escribí:** «A volte gli vedo al club.» (es el «gli vedo» que la regla pone en «No digas»).
- **La app dijo:** «Sobra «gli»: en italiano la persona se dice una sola vez: «a volte» ya dice a quién.»
- **Por qué es grave:** «a volte» es «a veces», no una persona. No sobra un pronombre: hay que cambiar «gli» por «lo». El alumno sale con una regla inventada justo en lo que la lección enseña.
- **Repetido:** 5 veces en dos perfiles, también con «nel club». Con otras frases («non gli conosco», «Gli chiamo», «non gli vedo») la explicación sí es correcta: el fallo aparece cuando la frase empieza por «A volte». Captura `u85-grave-sobra-gli.png`.
- **Propuesta:** que la regla del pronombre doble salte solo si detrás de «a» hay una persona (lui, lei, un nombre, un nombre de familia…), y excluir expresiones como «a volte», «a casa», «a scuola». Si la frase guardada tiene otro pronombre en ese lugar, debe ganar «va «lo», no «gli»».

### G2 · u55: «Ci è un gatto» recibe una explicación falsa y una corrección que no enseña «c'è»
- **Dónde:** prueba, «Hay un gato.»
- **Escribí:** «Ci è un gatto.»
- **La app dijo:** «Se dice: Vi è un gatto. Pronombre: va «vi», que es «os» o «les», de «voi». «Ci» es «nos».»
- **Por qué es grave:** en «vi è» y «c'è», «vi» y «ci» no son «os» ni «nos»: forman «hay». Y muestra «Vi è», de registro formal, en vez de «C'è un gatto», que es la frase guardada.
- **Repetido:** 4 veces, siempre igual. En la misma prueba, «Ci è uno zoo a Boston?» sí recibe la explicación correcta («Hay» se escribe «c'è»). Captura `u55-grave-ci-e.png`.
- **Propuesta:** aplicar primero la regla de «Ci è» → «C'è», y no usar «Vi è…» como frase de comparación cuando lo escrito empieza por «Ci è».

## Importantes

### I1 · u119: rechaza la respuesta más natural
- **Dónde:** «Prueba la regla», 2 de 6: «Yo estaba a punto de usarlo.»
- **Escribí:** «Stavo per usarlo.»
- **La app dijo:** ✕ «Tu versión es distinta. Guardada: Lo stavo per usare. […] puede ser otra forma de decirlo o un error que la app no reconoce.»
- **Por qué importa:** es correcta, es la más cercana al español y sigue el modelo de la propia regla («Stavo per chiamarti»). En la prueba, «Stavo per scriverti» sí se acepta. Además, «Lo stavo per usare» sale como modelo en portada, ejemplos, antes de practicar y al terminar, sin explicar que el pronombre puede ir en los dos sitios.
- **Repetido:** 2 veces, con dos perfiles: una en el primer intento y otra en el segundo.
- **Propuesta:** aceptar «Stavo per usarlo» y «Io stavo per usarlo», y usarla como modelo principal o añadir «también: stavo per usarlo».

### I2 · u38: «aquellos» suelto exige «quei» y rechaza «quelli»
- **Dónde:** prueba, segunda serie: «¿Cómo se dice en italiano? aquellos»
- **Escribí:** «quelli»
- **La app dijo:** ✕ «La respuesta de la app dice «quei» (aquellos), no «quelli». La app no sabe si lo tuyo también vale.»
- **Por qué importa:** la regla de la lección dice que «quelli» es la forma sola, sin nombre, y la palabra se pregunta sola. Quien aprendió bien la regla pierde el punto. Pasa lo mismo en «Prueba la regla» con «aquel»: «quello» recibe «Todavía no».
- **Repetido:** «aquellos», 2 veces; «aquel», 2 veces. Captura `u38-aquellos-quelli.png`.
- **Propuesta:** aceptar las dos formas, o preguntar con contexto: «aquellos (delante de «libri»)».

### I3 · u85: el mensaje de «lo piace» se contradice
- **Dónde:** prueba, «¿Le gusta Nueva York?», «No le gusta.» y «¿Qué le gusta?»
- **Escribí:** «Lo piace New York?», «Non lo piace.», «Cosa lo piace?»
- **La app dijo:** «Se dice: Non le piace.» y, debajo, «Escribiste «lo piace»: se dice «gli piace»». Al abrir «¿Por qué?» añade: «Pronombre: aquí va «le», no «gli»».
- **Por qué importa:** la explicación manda escribir «gli», la frase corregida lleva «le» y «¿Por qué?» prohíbe «gli». Y eso último no es cierto: en esas mismas consignas la app da por buenas «Gli piace New York?» y «Non gli piace.»
- **Repetido:** 6 veces en tres consignas. Captura `u85-lo-piace.png`.
- **Propuesta:** una sola línea: «se dice «le piace» (a ella, a usted) o «gli piace» (a él)», y quitar la de «¿Por qué?» cuando la consigna no dice si es él o ella.

### I4 · u38 y u55: el error central pasa sin aviso
- **«Ahora tú» de u38:** «Quello libro è mio.» → «La app no vio ninguno de los errores que conoce, pero no revisa toda la frase.» Es el «quello libro» del «No digas». Tampoco vio «quello vestito», «quello amico» ni «quelle libri». Sí vio «Compro quello libro e…», «quello ragazzo», «quello cappello» y «quei zaini».
- **«Ahora tú» de u55:** «Ho un'amico italiano e uno zio.» → el mismo mensaje. La regla de la lección avisa que «un amico» va sin apóstrofo.
- **Prueba de u38:** «¿Esos son para mí?» con «Quei sono per me?» → ✕, pero dice que «no reconoce ningún error» y ofrece «Mi versión también es correcta». Es el mismo error de la primera pregunta de «Prueba la regla» («Quei sono miei»). La fila de la regla que muestra debajo sí es la adecuada.
- **Por qué importa:** «Ahora tú» es el único momento de producción libre; si el error de la lección no se marca, el alumno lo da por bueno. La app es honesta al decir que no revisa todo.
- **Repetido:** «Quello libro è mio», 4 veces; «un'amico», 3 veces solo y 1 junto a otro error; «Quei sono per me?», 3 veces.
- **Propuesta:** en u38, marcar «quello/quelle/quei + nombre» con la misma regla que ya usa la prueba; en u55, marcar «un'» ante masculino; en la prueba, marcar «quei» seguido de verbo.

### I5 · u85: lo que enseña la regla no se practica entero
- **Qué vi:** la regla enseña «telefonare», «dire» y «piacere» con «gli, le», y «la, li, le» además de «lo». En dos prácticas y dos pruebas (46 ejercicios), «gli» y «le» salen solo con «piacere», y el otro grupo sale solo con «lo». «Gli telefono», «le dico», «la vedo» y «li aiuto» no aparecen nunca. En la primera práctica, solo 2 de 15 ejercicios piden traducir una frase entera (otros 3 son dictados).
- **Por qué importa:** se aprueba con un atajo («piacere» → gli/le; lo demás → lo) sin decidir según el verbo, que es el título de la lección. «Ahora tú» pide lo mismo: ver y gustar.
- **Propuesta:** añadir a la práctica y a la prueba frases con «telefonare» y «dire» (una con él y otra con ella) y con «la» y «li», y cambiar dos ejercicios de elegir por dos de escribir.

## Menores
1. **u20, prueba:** promete que «si lo de la lección está bien […] cuenta, aunque falle otra parte», pero «È la tua moglie?», «Amo il suo figlio.», «Questo non è il mio figlio.» y «Ho bisogno di tuo consiglio.» no cuentan aunque «gli» esté bien. «Amo a suo figlio.» sí cuenta, y en u21 «Il mio padre guida…» también. La explicación es correcta; falta aplicar el mismo criterio o avisarlo.
2. **u55 y u32, «auto»:** poner «l'auto (femenino)» en la ayuda. En u32, ante «L'auto è giallo», la explicación solo dice que «concuerda con el sujeto»; no dice que «auto» es femenino.
3. **u55:** ante «un scrittore», «un zoo», «uno gatto» o «un mela» repite «Depende del género, del número y de cómo empieza la palabra», sin decir cuál de los tres es. En u38 el mensaje equivalente sí lo dice («empieza por s + consonante, z…»).
4. **u119:** a «Il treno sta arrivando.» y «Sto preparando…» responde «Falta «per»». Ayudaría: «sta arrivando» = está llegando; «sta per arrivare» = está a punto de llegar.
5. **u20:** «tolie» y «voliono» se explican como «forma del verbo», cuando el fallo es la escritura de «gli», el tema de la lección.
6. **u20, prueba:** «Ha tre figli.» por «Él tiene tres hijas»: dice que no reconoce ningún error y ofrece darla por buena, aunque en la práctica sí distingue «figli» de «figlie».
7. **u32, «Ahora tú»:** a «Le mie scarpe sono bianci.» propone «bianchi»; con «scarpe» es «bianche». Si se corrige así, la app avisa después.
8. **u119, duda:** a «…quando è suonato il telefono.» dice que «suonare» no lleva «essere». Treccani da «avere» para el sonido y «essere» cuando se anuncia algo («è già suonata la ritirata»); no menciona el teléfono (consulté la voz en treccani.it a través de un resumen automático). La frase me parece corriente, pero no pude confirmarlo con una fuente. Conviene no llamarla error o anotarla en dudas.
9. **u119:** en la práctica, «Quando stavamo per uscire da Roma, ha cominciato a piovere.» sale con ✕ aunque «la forma de la lección la usaste bien»; en la prueba, un caso así cuenta. Y «So che state per imparare molto.» no se reconoce como la frase guardada sin «voi».
10. **«Ahora tú»:** no ve «Sto per uscendo» (u119) ni «A lui le piace il calcio» (u85).
11. **u20 y u55:** faltan ayudas para «mi manca», «lavastoviglie» y «topo».
12. **u32:** la lectura («Un incontro a Firenze») no tiene ningún color, así que no prepara lo que sigue.
13. **u55, prueba:** «C'è gatto.», sin artículo, recibe «no reconoce ningún error» en una lección sobre artículos.

## Lo que funciona bien
- Acepta muchas traducciones válidas distintas de la guardada: «Ho bisogno del tuo consiglio», «Non vogliamo guerra», «Le rose azzurre…», «Per me il dottore ha ragione», «Hai impegni per stasera?», «Non sopporto quell'uomo».
- Casi todos los errores típicos reciben una explicación verdadera y concreta: «i padri / i parenti», «quei studenti», «un'epoca», «sto d'accordo», «spero che sì», «penso studiare», «sempre è», «amo a».
- La pista del segundo intento apunta a lo que falló sin dar la respuesta.
- «Ahora tú» pone situaciones claras (el amigo que llama, ciudad o campo) y un modelo para comparar.
- Ningún error de consola en el recorrido.

## Límites
- Soy una IA: mis juicios de italiano no equivalen a los de un nativo.
- No escuché el audio; en los dictados me guié por la respuesta que muestra la app.
- El navegador de prueba no tiene internet: la IA externa responde 503. No pude ver qué diría en los casos en que la app «no sabe»; varios podrían mejorar con ella.
- Modo de prueba: todas las lecciones están abiertas y las ayudas pueden no coincidir con las de quien llega paso a paso.
- Lectura: solo vi la de u32. Los pasos «Palabras» los vi como lista (no la de u85), sin hacer sus ejercicios.
- La prueba da dos series antes de repetir en lo que vi; puede haber frases que no me salieron.
- No comparé con rondas anteriores ni leí el código.
