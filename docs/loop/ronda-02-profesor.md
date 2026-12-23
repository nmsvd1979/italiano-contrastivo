# Ronda 02 · Profesor

Soy una IA con papel de profesor de italiano, **no un hablante nativo**. Mis juicios sobre el italiano pueden fallar. Recorrido: u37, u56, u58, u75 y u93, en modo de prueba, a 375 × 812. Capturas en `docs/loop/capturas/ronda-02/profesor/`.

## Medidas

**B1 = 6.** Se pide algo no enseñado ni glosado:

| # | Lección y paso | Frase pedida | Qué falta |
|---|---|---|---|
| 1 | u37, Regla 4/6 | «Adiós y buena suerte.» | «fortuna» |
| 2 | u37, Práctica 12/16 | «Gracias, allá todo va bien.» | «lì» |
| 3 | u37, Prueba 2 y 3/6 | «Estoy lleno», «Estoy embarazada» | «estoy» = «sono» (se glosan «pieno» e «incinta», no el verbo; cuenta como 1) |
| 4 | u56, Práctica 9/15 | «¡Aquí nos aburrimos sin ti!» | «annoiamo» |
| 5 | u75, Regla 2/6 | «Le he pedido que venga.» | «chiedere di» + infinitivo, distinto del español |
| 6 | u93, Práctica 12/15 | «Una chica apareció frente a mí.» | «è apparsa», participio irregular |

**B4 = 3**, las tres en glosas que atribuyen al verbo solo el sentido reflexivo: «sveglio = despierto / me despierto» (vista en u56), «rado = me afeito» y «chiamano = se llaman» (estas dos, leídas en `new_words.json`, no en pantalla). No encontré errores claros en las frases italianas del recorrido.

| Lección | B3 | Razón | C1 | Razón | C2 | Razón |
|---|---|---|---|---|---|---|
| u37 saludos | 5 | Tabla por situación, tú y usted lado a lado | 3 | La prueba no pide buonasera, buonanotte ni arrivederci; solo «Ahora tú» usa buonasera | 3 | Buen orden hasta la prueba, que exige «estoy = sono» sin haberlo visto |
| u56 reflexivos | 4 | Contraste directo me→mi; ejemplos de la tabla sin traducir y sin el infinitivo en -si | 4 | 8 frases escritas en la prueba, pero dos glosas dan el pronombre | 4 | Elegir → completar → ordenar → escribir |
| u58 passato prossimo | 4 | Clara; no avisa en la tabla de que «andare» y otros no van con «ho» | 4 | 8 frases escritas y dos propias | 4 | Buena progresión; el dictado la contradice (G1) |
| u75 participios | 4 | Tabla útil, pero «no se puede adivinar» desaprovecha las familias -so, -sto, -tto | 4 | Produce letto, preso, speso, deciso, risposto | 3 | La Regla pide «Le ho chiesto di venire» en el segundo ejercicio |
| u93 lugar | 4 | «de» → «a» muy claro, con contracciones y la excepción «sotto» | 4 | Prueba escrita y consigna real | 4 | Buen orden; mucho «a me», poco artículo |
| **Promedio / mínimo** | **4,2 / 4** | | **3,8 / 3** | | **3,6 / 3** | |

## Versiones correctas probadas

«Guardada» = la app la aceptó sola. «IA» = la aceptó tras consultar el servicio.

| Lección | Versión escrita | Respuesta de la app |
|---|---|---|
| u37 | Ciao e buona fortuna | Aceptada, guardada |
| u37 | Scusami, dov'è il bagno? | Aceptada, guardada |
| u37 | No grazie, sono sazio | Aceptada, guardada |
| u37 | Grazie, lì va tutto bene · Ciao John, come va? · Scusi, è questa la farmacia? · Scusa, ma Rossini non mi piace | Aceptadas, IA |
| u37 | Scusa, dove si trova il bagno? (Regla) | **Rechazada**: «Todavía no… Corrige tu frase» |
| u37 | Buongiorno, come si chiama Lei? (2.º intento) | **Rechazada**: «Sobra «lei»». No vi si la IA la rescató; en el repaso, a la primera, «Salve, come si chiama Lei?» fue aceptada (IA) |
| u37 | Ordenar: Ciao, sei tu Ana? | **✕** «No es así», con botón «Mi orden también es correcto» |
| u56 | Si alza di buon'ora · Di solito mi alzo alle otto · Tu non ti senti umiliata? · Lui si rade ogni giorno · Carol si alza presto tutte le mattine · Mi piace il modo in cui ti vesti · A che ora voi vi alzate? | Aceptadas, guardadas |
| u56 | Senza di te ci annoiamo qui! · Voi vi svegliate di buon'ora? · Il papà si fa la barba · Adesso non ti senti sciocca? · Di solito mi sveglio alle 6 | Aceptadas, IA |
| u56 | Lui si sveglia alle dodici (Regla) | **Rechazada** al 1.º. Al 2.º: «Escribiste «alle dodici»; se dice «a mezzogiorno»», y luego la IA la aceptó |
| u56 | Oggi come ti senti? | **Rechazada** al corregir el error (que sí estaba corregido) y **✕** al ordenar |
| u58 | Abbiamo ordinato il cibo · Ha comprato un'auto nuova · Ti ho inviato un'email · Qualcuno mi ha rubato la macchina fotografica | Aceptadas, guardadas |
| u58 | Ho imparato una preziosa lezione oggi · Non mi sono accorto dei tuoi capelli grigi · Ho lavorato nella fattoria tutta la giornata | Aceptadas, IA |
| u58 | Ho compreso il mio sbaglio (2.º intento) | Primero **«compreso» no va aquí**; después aceptada, IA |
| u58 | Ho lasciato il libro a casa (2.º intento) | Rechazada también por la IA; caso discutible |
| u75 | Gli ho chiesto di venire · Cosa hai risposto? · Ho preso la patente di guida! · Quanto hai speso ieri? · Ho bevuto un caffè al bar · Non ho letto tutti i suoi racconti · Io non ho risposto alla sua mail | Aceptadas, guardadas |
| u75 | Ho letto questo libro poco fa · Ho preso due libri in prestito | Aceptadas, IA |
| u75 | Sono restato/a a casa tutto il giorno (Regla) | **Rechazada** al 1.º. Al 2.º: «restato» no va aquí; después aceptada, IA |
| u75 | Hai chiuso a chiave la porta? | **Rechazada** tras consultar la IA, sin decir por qué; enviada igual otra vez, aceptada |
| u75 | Ordenar: Ha messo nel caffè molto zucchero | **✕**, con botón |
| u75 | Ho deciso di proseguire gli studi | Rechazada por la IA por ser «un sinónimo»; queda el comodín |
| u93 | Abita vicino a me · Stavo seduta accanto a lei · Una ragazza è apparsa davanti a me · Ero seduto accanto a lei · L'autobus si ferma davanti a casa mia · Lui viveva vicino a suo zio · Sono passata correndo davanti a loro | Aceptadas, guardadas |
| u93 | In fondo alla via c'è una piazza · Il bar è davanti al cinema | Aceptadas, IA |
| u93 | Guardate avanti, per favore | **Rechazada** sin consultar. Al 2.º, «Guardate in avanti»: primero «se dice «davanti a voi»», después aceptada, IA |
| u93 | Ma stava seduto accanto a te in aereo? | **Rechazada**: «aquí va «essere»». La misma app aceptó «Stavo seduta» en la Regla |

## Hallazgos graves

### G1. El dictado da por «¡Correcto!» el error que la lección quiere quitar
- **Pantalla:** u58 Práctica 5/15 y 10/15; u37 Práctica 6/16. Capturas `u58-dictado-dormido.png`, `u58-dictado-finido.png`, `u37-dictado-scusa.png`.
- **Cita:** «Ho dormido bene» → «✓ ¡Correcto! … Casi: te faltó o te sobró una letra». Igual con «Abbiamo finido la lezione» y con «Scusa, dov'è il bagno?» cuando el audio dice «Scusi».
- **Por qué importa:** la regla dice «No digas *mangiado*» y minutos después la app aprueba «dormido». Tampoco falta ni sobra una letra: se cambió la que se estudia. En u37 valida tratar de tú a quien se trata de usted. Es fosilización con visto bueno.
- **Propuesta:** no perdonar la letra cuando la palabra cambiada es la forma de la lección (los tramos de `divergences`, los distractores ya guardados, -ado/-ido por -ato/-ito, scusa/scusi). Tolerar solo erratas en otras palabras y decir cuál fue.

## Hallazgos importantes

### I1. Ante *-ado / -ido*, la pista no ayuda y la causa está mal dicha
- **Pantalla:** u58, Regla 5/6 y Práctica 1, 2, 3, 4, 14/15; también Prueba 3/8. Capturas `u58-regalado.png`, `u58-porque.png`.
- **Cita:** a «regalado»: «Empieza con «r» y tiene 8 letras» (*regalado* también). A «giocado»: «Ortografía: se escribe «giocato»».
- **También en:** u93, «a la» → «Empieza con «a» y tiene 4 letras», cuando la regla de la tabla es «a + la = alla»; u75, «chieduto» y «spenduto».
- **Por qué importa:** es el error central y la app lo trata como errata. Ya sabe hacerlo bien: en u56, a «te» responde «del español sale «te», pero en italiano es «ti»».
- **Propuesta:** «Terminaste en -ado, como en español. En italiano es -ato». Para irregulares: «Este verbo tiene forma propia: chiedere → …». Para «a la»: «a + la se juntan».

### I2. «Ahora tú» no avisa del error de la lección
- **Pantalla:** «Ahora tú» de las cinco lecciones.
- **Cita:** u37, «Buonanotte, professoressa! Come stai?» (los dos errores de la lección) → solo el modelo y «Mira si usaste la forma de la lección como aquí». u58, «ho andato… ho mangiado» → tras pedir la IA: «La IA no encontró errores: Muy bien, solo un pequeño error de participio».
- **Por qué importa:** es el único paso de producción libre. El alumno puede irse a la prueba creyendo que está bien. La revisión depende de un botón opcional y del servicio, que falló en 3 de 5 envíos (ver abajo). La app tiene reglas propias que en los ejercicios sí ven estos errores.
- **Propuesta:** pasar el texto por las reglas propias de la lección antes de mostrar el modelo («Escribiste «me sveglio»: revisa el pronombre»). Si esas reglas ven algo, nunca mostrar «no encontró errores». Cambiar «Mira si usaste la forma» por una pregunta concreta: «¿Dijiste buonasera y no buonanotte? ¿sta y no stai?».

### I3. Versiones correctas rechazadas, a veces con una razón falsa
- **Pantalla:** Regla (escribir), segundo intento en Práctica, y Ordenar.
- **Cita:** «Sobra «lei»» (la consigna dice «usted = Lei»); ««restato» no va aquí»; «Todavía no… Corrige tu frase» a «Hai chiuso a chiave la porta?» (`u75-chiave.png`).
- **Por qué importa:** la app corrige italiano bueno. Pasa por tres vías: en la Regla el primer intento no se consulta; en el segundo intento se muestra la razón falsa antes de que responda la IA (y sin conexión se queda); al ordenar no se consulta nunca y se pide decidir a quien no puede saberlo.
- **Propuesta:** (a) si no hay certeza, titular «Tu versión es distinta» y no dar causa; (b) mostrar «revisando» en ambos intentos, como ya hace el primero de Práctica; (c) si son las mismas palabras en otro orden, decirlo también al escribir; (d) guardar las versiones de la tabla de arriba.

### I4. La prueba de la primera lección se reprueba por algo que no es el tema
- **Pantalla:** u37, Prueba.
- **Cita:** la entrada promete «lo que se mide es el tema de la lección». A «Sto incinta» y a «è libero questo posto?» la app dice «La forma de la lección la usaste bien», y aun así cuentan como fallo: «Acertaste 4 de 6 (67 %). Hacen falta 80 %».
- **Por qué importa:** con 6 preguntas, dos fallos ajenos al tema bastan para reprobar la lección 1. «Sto» es lo esperable en un hispanohablante que aún no vio ser/estar. Además, el consuelo «el italiano a veces admite las dos» es falso para «sto incinta». Y la prueba mide solo scusi/scusa y grazie, no los saludos.
- **Propuesta:** no descontar cuando la forma de la lección está bien (mostrar la corrección igual). Glosar «sono = estoy» o cambiar esas dos frases por otras con buonasera, buonanotte y arrivederci.

## Hallazgos menores
1. **Glosas reflexivas** (u56): «sveglio = despierto / me despierto» contradice la lección. Usar el formato que ya tiene «annoio = aburro (mi annoio = me aburro)». Es menor porque la regla y los ejercicios la desmienten, pero conviene arreglarla ya. Igual con «rado» y «chiamano».
2. **La glosa regala la respuesta** (u56, Prueba): «si rade = se afeita», «ti vesti = te vistes» en 3 de 8 preguntas.
3. **Tabla de u58** sin aviso de essere: «Algunos verbos, como andare, no van con ho: lo verás en la lección siguiente». La consigna «dos cosas que hiciste ayer» invita a «ho andato».
4. **Ejemplos de la tabla sin traducir** en u56 («Vi riposate», «Si divertono») y en u93.
5. **u93:** «a fianco di» también existe; hoy, al ordenar «Lui vive a fianco di me», solo se dice que es otro orden. Falta «in mezzo a» en la tabla, aunque se practica.
6. **Consignas que no llevan al modelo:** «Miren hacia delante» → «davanti a voi»; «Estuve todo el día trabajando» → «Ho lavorato».
7. **Huecos del dictado lejos del tema:** u93 borra «di» y «me», no la «a»; u58 borra «Mike».
8. **«Tom ha baciato a Mary»** (u58): la pista da la frase entera y no explica que en italiano no hay «a» delante de persona.
9. **Etiqueta «cambio regular: otra correspondencia»** en las palabras: no informa nada.
10. **Emparejar:** al terminar bien tras un desliz dice «✕ No es así».
11. **u37:** «prego» y «arrivederci» no traen frase de ejemplo; «Ciao, sono nuova su Tatoeba» es rara para el primer día.
12. **u75:** el objetivo repite el título.

## Servicio de IA (aparte, no cuenta como hallazgo de la app)
- **No ve errores claros en «Ahora tú»:** en u56 no marcó «Me sveglio» y sí «mi doccio»; en u58 no marcó «ho andato» ni «ho mangiado»; en u93 dijo «no encontró errores» a «di fronte del parco e accanto di la farmacia» y, con el mismo texto otra vez, vio dos.
- **Consejo falso** (u93): «Usa la preposición articulada 'del'» para corregir «di fronte del».
- **Razón falsa** (u37, Prueba): llama a «Mi scusi» «calco del español». La app lo agrava: lo muestra junto a su propia respuesta guardada, «Mi scusi, è libero qui?». Bastaría descartar toda marca sobre palabras que están en la guardada.
- **Rechaza por ser sinónimo** (u75): «proseguire gli studi».
- **A favor:** aceptó con buena razón la mayoría de las variantes que la app no tenía guardadas.

## Qué está bien
- Las tablas de regla son cortas, con contraste y un «No digas / Di» muy eficaz.
- Palabras, ejemplos, regla, práctica, producción y prueba van en orden lógico. La prueba es toda escrita, con frases nuevas.
- Correcciones ejemplares: ««scusa» es de tú; aquí se habla de usted», «del español sale «te», pero en italiano es «ti»», «Preposición: aquí va «a», no «di»».
- Muchas variantes ya se aceptan solas: sujeto puesto u omitido, sinónimos, «gli» por «le».
- La prueba de u58 sí rechaza «attraversado».
- Las consignas de «Ahora tú» son situaciones reales y el modelo responde a la consigna.

## Qué no pude comprobar
- El audio: no lo escuché. En los dictados juzgué solo la corrección escrita.
- Si un nativo diría estas frases así.
- La lectura de u56 y u58: es la Entrada del módulo y no está dentro de la lección.
- El último ejercicio de Práctica en u56, u58, u75, y los dos últimos de u93; el repaso final solo lo hice en u37. La última pregunta de la Prueba de u93 tampoco.
- La IA de «Ahora tú» en u37: no la pedí.
- El comodín y «Mi orden también es correcto»: los vi, no los usé.
- El comportamiento sin conexión: lo deduzco de lo que se ve antes de que responda la IA.
