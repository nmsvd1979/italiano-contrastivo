# Ronda 5 · Informe del profesor

**Quien escribe es una IA en el papel de profesor de italiano para hispanohablantes, no un hablante nativo.** Mis juicios sobre qué es italiano correcto pueden fallar; donde dudo, lo digo.

- Fecha: 2026-12-23. App en `http://localhost:4321/`, modo de prueba, 375 × 812, unos 30 minutos de recorrido.
- Lecciones: u37 (saludos), u56 (reflexivos), u58 (passato prossimo), u75 (participios irregulares), u93 (di fronte a, accanto a).
- Solo juzgué lo que se ve en pantalla; no leí código, historial ni otros informes.
- Capturas en `docs/loop/capturas/ronda-05/profesor/`.

## Medidas

| Medida | Valor |
|---|---|
| B1 · Pide algo no enseñado ni glosado | 5 (ver la lista; son «no visto en la lección», no pude comprobar si salió en una anterior) |
| B3 · Claridad de la explicación | promedio 4,6 · mínimo 4 |
| B4 · Errores de italiano o de traducción | 1 (G1) |
| C1 · Produce lo enseñado | promedio 4,0 · mínimo 4 |
| C2 · Orden de entender a usar | promedio 4,4 · mínimo 4 |

| Lección | B3 | C1 | C2 | Razón breve |
|---|---|---|---|---|
| u37 | 4 | 4 | 4 | Regla cierta, con contraste, pero la tabla junta saludos, tú/usted y agradecer. Se pide «Hasta mañana» sin haber dado «a». |
| u56 | 5 | 4 | 5 | Tabla mínima y exacta (me→mi, nos→ci…). De elegir a escribir, sin saltos. |
| u58 | 5 | 4 | 4 | «Comí» y «he comido» = «ho mangiato»: el contraste justo. La prueba mete «Estuve… trabajando», otra dificultad. |
| u75 | 4 | 4 | 4 | Clara y con ejemplos, pero es una lista de once verbos sin agruparlos por terminación (-so, -sto, -tto). |
| u93 | 5 | 4 | 5 | Una idea («de» → «a»), ejemplos cortos y la unión con el artículo. |

C1 no llega a 5 porque lo que da nota es traducir frases sueltas; la situación real está en «Ahora tú», que es buena pero no puntúa.

**B1, los cinco casos** (sin glosa en pantalla):
1. u37, práctica 14/16: «Gracias, Anna. Hasta mañana.» Se glosa «domani», no «a»; la lista de palabras no trae «a domani».
2. u56, práctica 9/15: «¡Aquí nos aburrimos sin ti!» Falta «annoiarsi» (`u56-aburrimos`).
3. u58, prueba 8/8: «Estuve todo el día trabajando en la granja.» La regla no dice que esa construcción no se calca (`u58-p8`).
4. u75, prueba 1/8: «Leí el informe.» Falta «relazione / rapporto», que no se adivina (`u75-informe`).
5. u75, prueba 5/8: «Decidí continuar estudiando.» No se avisa de «continuare a + infinitivo» (`u75-decidi`).

## Fallos de la app

### Graves

**G1. Aprueba «si» para «ustedes», justo el error que la lección u56 enseña a evitar.**
- Pantalla: u56, prueba. Consigna: «¿A qué hora se levantan? (ustedes = voi)». Escribí «A che ora si alzano?».
- Respuesta: «¡Correcto! A che ora si alzano? SIGNIFICA ¿A qué hora se levantan?».
- Por qué importa: «si alzano» es «ellos se levantan». La regla de la lección dice que para ustedes se usa «vi», y la consigna pide «voi». El calco más probable de un hispanohablante sale premiado. Es grave por la definición literal («enseña algo falso»).
- Alcance: una frase confirmada. En u37 el mismo caso está bien resuelto: con «Come stanno oggi?» dice ««stanno» es la forma de ellos (loro); aquí va la de ustedes / vosotros (voi): «state»».
- Propuesta: quitar «si alzano» de las respuestas de esa frase y revisar todas las que llevan «(ustedes = voi)» en busca de respuestas en tercera persona.
- Repetido: 3 veces, en tres pruebas distintas. Captura: `u56-si-alzano-voi`.

### Importantes

**I1. La prueba suspende versiones correctas con la forma de la lección bien usada, contra lo que ella misma promete.**
- Promesa en pantalla: «Si lo de la lección está bien, cuenta, aunque falle otra parte de la frase.»
- u93, «¿Pero estaba sentado en el avión a tu lado?»: escribí «Ma era seduto accanto a te in aereo?» → «No es así» y «Tu error: Falta «sull'aereo»». No falta nada: «in aereo» está ahí, y el resumen final de la propia app da como buena «Ma era seduto in aereo di fianco a te?».
- u93, «El bus se detiene frente a mi casa.»: «Il bus si ferma di fronte a casa mia.» → «No es así… Escribiste «il bus»; la respuesta de la app dice «l'autobus»». «Il bus» es italiano corriente.
- También cuentan como fallo dos respuestas a las que la app dice «La forma de la lección la usaste bien»: «Si è comprato una macchina nuova» (u58, correcta) y «Vi alzate presto?» (u56, con otro verbo).
- Por qué importa: en una pasada de u93 di ocho respuestas correctas y saqué 6/8, menos del 80 %. Con un solo comodín no se arregla todo.
- Por qué no la pongo como grave: al lado aparece «Mi versión también es correcta… tú decides». «Falta «sull'aereo»» queda al borde de «enseña algo falso».
- Propuesta: si la forma de la lección está, contar siempre como acierto; no decir «Falta…» cuando la frase trae otra expresión en su lugar; aceptar «bus» e «in aereo».
- Repetido: las dos frases de u93, dos veces o más. Capturas: `u93-aereo`, `u58-p2`.

**I2. En el primer intento, una versión correcta recibe «Todavía no… Corrige tu frase», sin avisar de que nadie pudo revisarla.**
- Pantalla: práctica y ejercicios de la regla, al escribir la frase.
- Ejemplo: u93, «Per favore, guardate davanti a voi.» → «Todavía no. Pista: «Guardate davanti a voi, ___ ______». Corrige tu frase y vuelve a comprobar.» Al enviarla otra vez (solo sin la coma): «Tu versión es distinta… La forma de la lección la usaste bien… La IA no está disponible ahora».
- Ejemplo: u56, «Oggi come ti senti?» → «Todavía no»; segundos después, la misma frase: «¡Correcto!… La IA dice: tu versión es correcta».
- Otras: «Ha scelto un libro lunghissimo», «Mi sono dimenticato il libro a casa», «C'è una piazza alla fine della strada», «Grazie, Anna. Ci vediamo domani», «Ha chiesto un bicchier d'acqua».
- Por qué importa: la persona corrige algo que estaba bien y pierde el punto («La nota cuenta tu primer intento»). En ese paso no hay aviso ni botón «Mi versión también es correcta».
- Parte externa: en tres de los siete casos vi el error 503 del servicio de IA en ese momento; en los otros cuatro no vi error y no sé la causa. El silencio es de la app.
- Propuesta: si la forma de la lección está y no se pudo revisar, decirlo («No pude comprobar tu versión») y no descontar el primer intento; aceptar sin IA los cambios de orden evidentes («per favore», «oggi»).
- Repetido: siete frases distintas en las cinco lecciones. Capturas: `u93-perfavore`, `u93-perfavore-2`, `u56-oggi-come-ti`, `u56-oggi-come-ti-2`, `u75-lunghissimo`, `u58-dimenticato`, `u93-allafine`, `u75-bicchier`.

### Menores

Vistos una vez salvo que se indique; no los repetí todos.

- **M1. Al elegir entre frases, a veces solo se dice cuál era.** «La respuesta de la app dice «vi», no «os»»; «…«le», no «las»»; «Escribiste «a le»; la respuesta de la app dice «alle»» (no escribí, elegí). En otros ejercicios la app sí explica esa unión: «En italiano «a» y «la» se juntan en una sola palabra». Visto 5 veces.
- **M2. «Si svegliate» para ustedes** recibe «Es una palabra muy corta, de una o dos letras», una pista que «si» ya cumple. Con «te» o «di» la pista es excelente.
- **M3. «ricevuta»** en «Hai ___ la mia lettera?» recibe «Empieza con «r» y tiene 8 letras», que también cumple. Convendría decir que con «avere» no cambia (`u58-ricevuta`).
- **M4. Errores claros tratados como posible variante** en la prueba: «a le sei», «in voce alta», «continuare studiando» → «puede ser otra forma correcta o un error que la app no reconoce». La frase buena se ve al lado (`u56-normalmente`, `u75-voce`, `u75-decidi-2`).
- **M5. «Si ha seduto accanto di me»**: explica bien el auxiliar, pero no nombra «accanto di», el error de la lección.
- **M6. «¿Por qué?» muestra la regla general** aunque no venga al caso: en el dictado «Grazie mille, signora» explica «buonasera».
- **M7. «Buonanotte» al llegar, en la prueba de u37**: la explicación la puso solo la IA; no apareció «Tu error» propio (`u37-buonanotte`).
- **M8. Glosa como no vistas palabras de la propia lección**: «sveglio = despierto» en u56 y «mettere = poner» en u75, que están en la regla.
- **M9. «Buondì» y «posato»** (las llaves) no se aceptan en el hueco; la pista reconduce, pero cuesta el primer intento.
- **M10. Español poco natural**: «¿Pero estaba sentado en el avión a tu lado?»; «Miren hacia delante, por favor. (delante de ustedes) (ustedes = voi)», con dos paréntesis (`u93-avion`, `u93-miren`).
- **M11. «Sono passato correndo…»** no se da por idéntica porque la guardada era «passata»; cuenta como acierto, pero siembra duda (`u93-corriendo-2`).

## Servicio de IA externo

- **Disponibilidad:** respondió a ratos. Muchas veces devolvió error 503 y la app lo dijo: «La IA no está disponible ahora (quizá se agotó la cuota gratuita de hoy)». El fallo es del servicio; la excepción es I2, donde la app calla.
- **Calidad cuando respondió:** no le vi explicaciones falsas. Aceptó bien «come va oggi?», «A mezzogiorno si sveglia» y «Ti ho spedito una mail»; explicó bien «buonanotte» y el calco «Sono stato… lavorando».
- **Matiz:** en «Tom baciò Mary» llama «Error» al passato remoto. La forma existe y es correcta; en esta lección es razonable pedir «ha baciato», pero «error» es una palabra fuerte.

## Versiones correctas que probé

| Lección | Consigna | Escribí | Respuesta |
|---|---|---|---|
| u37 | hasta luego | a dopo | Correcto |
| u37 | felicitaciones por una fiesta | tanti auguri | Correcto (ver «No pude comprobar») |
| u37 | felicitaciones por un logro | complimenti / congratulazioni | Correcto las dos |
| u37 | ¿Cómo estás hoy? | Buongiorno, come va oggi? | Correcto (IA) |
| u37 | Adiós y buena suerte (ordenar) | Buona fortuna e arrivederci | Correcto (tras la IA) |
| u37 | Disculpa, Marco | Scusami | Correcto |
| u37 | Buenos días (hueco) | Buondì | **Todavía no** |
| u37 | Me voy a dormir… | Io vado a letto, buonanotte. | Correcto |
| u37 | Hasta mañana | Grazie, Anna. Ci vediamo domani. | **Todavía no** |
| u37 | Buenos días, profesora | Buongiorno, prof. (informal) | Distinta; IA no segura; deja aceptarla |
| u37 | De nada, señora | Di niente, signora. | Correcto |
| u37 | ¡Hola, John! ¿Cómo estás? | Ciao John, come va? | Cuenta como acierto |
| u37 | Solo estoy mirando | Do solo un'occhiata, grazie. | Cuenta como acierto |
| u37 | ¿quién es esta señora? | Scusi, chi è questa donna? | Cuenta como acierto |
| u37 | ¿cómo se llama usted? | Buongiorno, come si chiama? | Correcto |
| u56 | ¿Cómo te sientes hoy? (corregir) | Oggi come ti senti? | **Todavía no**; repetida, correcto (IA) |
| u56 | ¿Cómo te sientes hoy? (ordenar) | Oggi come ti senti? | Correcto |
| u56 | Se despierta a mediodía | A mezzogiorno si sveglia. | Correcto (IA) |
| u56 | Aquí nos aburrimos sin ti | Ci annoiamo qui senza di te! | Distinta, IA caída; deja aceptarla |
| u56 | Nos levantamos a las ocho (ordenar) | Alle otto noi ci alziamo | **No es así**, IA caída; deja aceptarla |
| u56 | Normalmente me levanto… | Di solito mi alzo alle otto. | Correcto |
| u56 | El padre se afeita la barba | Il padre si fa la barba. | Correcto |
| u56 | Él se afeita a diario | Si rade tutti i giorni. | Correcto |
| u56 | Carol se levanta temprano… | Ogni mattina Carol si alza presto. | Cuenta como acierto |
| u58 | He entendido mi error | Ho capito il mio sbaglio / Ho compreso il mio errore | Correcto las dos |
| u58 | Olvidé el libro en casa | Mi sono dimenticato il libro a casa. | **Todavía no** |
| u58 | Olvidé el libro en casa | Ho lasciato il libro a casa. | **No es así**, IA caída; deja aceptarla |
| u58 | Hemos pedido la comida | Abbiamo ordinato da mangiare. | Correcto |
| u58 | Compró un auto nuevo | Si è comprato una macchina nuova. | **Fallo**, IA caída; deja aceptarla |
| u58 | El tren atravesó un túnel | Il treno ha attraversato una galleria. | Correcto |
| u58 | Hoy he aprendido… | Ho imparato una preziosa lezione oggi. | Cuenta como acierto |
| u58 | Alguien me ha robado… | Mi hanno rubato la macchina fotografica. | Correcto |
| u58 | Te mandé un e-mail | Ti ho spedito una mail. | Correcto (IA) |
| u75 | Le he pedido que venga | Gli ho chiesto di venire. | Correcto |
| u75 | Pidió un vaso de agua | Ha chiesto un bicchier d'acqua. | **Todavía no** |
| u75 | Me quedé en casa | Sono restata a casa… / hueco «stato» | Correcto las dos |
| u75 | Puse las llaves (hueco) | posato | **Todavía no** |
| u75 | Eligió un libro muy largo | Ha scelto un libro lunghissimo. | **Todavía no** |
| u75 | Gasté demasiado este mes | Questo mese ho speso troppo. | Correcto |
| u75 | Leí el informe | Ho letto la relazione. | Correcto |
| u75 | Ayer cerró la fábrica | Ieri la fabbrica ha chiuso. | Correcto |
| u75 | ¿Cerraste con llave? | Hai chiuso a chiave la porta? | Cuenta como acierto |
| u75 | Tomé un café en el bar | Ho bevuto un caffè al bar. | Correcto |
| u75 | sus cuentos | Non ho letto tutti i suoi racconti. | Correcto |
| u93 | Vive al lado mío | Abita a fianco a me. | Correcto |
| u93 | Estaba sentado a mi lado | Era seduto di fianco a me. | Correcto |
| u93 | sentada al lado de ella | Ero seduta vicino a lei. | Correcto |
| u93 | plaza al final de la calle | …alla fine della strada | **Todavía no** |
| u93 | plaza al final de la calle | …in fondo alla via | Distinta, IA caída; deja aceptarla |
| u93 | Miren hacia delante | Per favore, guardate davanti a voi. | **Todavía no**; repetida, distinta |
| u93 | sentado al lado de ella | Io sedevo accanto a lei. | Cuenta como acierto |
| u93 | sentado en el avión | Ma era seduto accanto a te in aereo? | **No es así** («Falta «sull'aereo»») |
| u93 | enfrente del cine | Il bar è davanti al cinema. | Cuenta como acierto |
| u93 | al lado del banco | La farmacia è di fianco alla banca. | Correcto |
| u93 | El bus se detiene… | Il bus si ferma di fronte a casa mia. | **No es así** |
| u93 | Pasé corriendo… | Sono passato correndo davanti a loro. | Cuenta como acierto |

## Lo que está bien

- Las cinco reglas son ciertas, cortas y parten del español («No digas / Di»).
- Las explicaciones del error típico son muy buenas: «terminaste en «-ido», como en español. En italiano es «-uto», con «t»»; «tras «intorno» va «a», no «di»»; «del español sale «te», pero en italiano es «ti»»; «con «si» (verbo reflexivo) el pasado se forma con «essere»».
- «Ahora tú» detecta sin IA los errores de la lección en texto libre: «me lavo», «comprado», «leggiuto», «accanto di la», «Davanti della».
- Acepta muchas versiones guardadas, incluidas femeninas y de estructura distinta («Mi hanno rubato…»).
- La prueba usa frases en general nuevas, y tras hacerla la práctica también trae otras.
- Es honesta: avisa de que la IA puede equivocarse y de cuánto se equivocó al medirla.

## Lo que no pude comprobar

- El audio: no lo oigo. No juzgué pronunciación, ritmo ni si el dictado se entiende.
- «Tanti auguri»: en la primera prueba de u37 pasó por la IA y el resumen la contó como fallo («Lo que falló: auguri»), pero no alcancé a ver el mensaje. Al repetirla salió «¡Correcto!». No la cuento como hallazgo.
- Si las palabras de B1 salieron en lecciones anteriores.
- La práctica completa: hice los 16 ejercicios de u37, 14 de 15 en u56, u58 y u75, y 9 de 15 en u93; no hice el repaso final de ninguna. De las palabras de u37 vi el primer grupo; de u75 y u93, solo la primera tarjeta y la lista. u56 y u58 no tienen ese paso.
- Si la causa de los cuatro casos de I2 sin error visible es la IA u otra cosa.
