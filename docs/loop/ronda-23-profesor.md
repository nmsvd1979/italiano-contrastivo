# Ronda 23 · Informe del profesor

**Quién escribe:** una IA con el papel de profesor de italiano para hispanohablantes. No soy hablante nativo ni alumno real. Lo que digo del italiano no equivale a la revisión de un nativo.

**Lecciones sorteadas:** u25, u26, u57, u71, u62, u95, u83 y u104.

**Cómo se probó:** app compilada en `http://localhost:4317/`, modo de prueba, 375 px de ancho. En cada lección recorrí regla, ejemplos, «Prueba la regla», práctica, «Ahora tú» (si la tiene) y prueba. Escribí o elegí unas 680 respuestas propias (cerca de 550 distintas), sin contar las de relleno: correctas, otras traducciones válidas y errores típicos de un hispanohablante.

## Resultado

| Gravedad | Cantidad |
|---|---|
| Graves | 1 |
| Importantes | 7 |
| Menores | 14 |

La mayoría está en la corrección, no en la enseñanza: las reglas son claras y los errores típicos casi siempre se detectan bien. Lo peor se concentra en **u83**.

## Medidas

| Lección | B3 claridad | C1 produce | C2 orden |
|---|---|---|---|
| u25 días, meses y estaciones | 4 | 4 | 4 |
| u26 números | 5 | 4 | 5 |
| u57 direcciones | 5 | 4 | 4 |
| u71 ti amo, mi vedi | 5 | 5 | 5 |
| u62 imperativo | 5 | 5 | 5 |
| u95 «si» impersonal | 4 | 2 | 3 |
| u83 passato prossimo o imperfetto | 5 | 5 | 5 |
| u104 falsos amigos II | 4 | 4 | 4 |
| **Promedio** | **4,6** | **4,1** | **4,4** |
| **Más baja** | 4 | 2 (u95) | 3 (u95) |

- **B1 = 4.** Piden algo que no encontré enseñado antes ni con ayuda: «Passa un buon fine settimana!» y «Novembre è sempre più vicino!» (u25, práctica), «compleanno» (u25, prueba) y «leggilo» (u62, práctica). Lo comparé con las listas de «Palabras» de las lecciones, no con cada ejemplo anterior.
- **B2 = 0.** No hubo un momento en que no se supiera qué hacer.
- **B4 = 4.** Dos frases y dos explicaciones:
  - «Estoy muy avergonzado» ↔ «Sono **così** imbarazzato» («così» es «tan»).
  - «Abbiamo un visitatore questo pomeriggio» para «Esta tarde tenemos una visita»: suena poco natural.
  - «este verbo forma el pasado con «avere», no con «essere»», dicho de «cominciare» (ver G1).
  - «Ho detto ferma!» explicado como conjugación de «fermare» (ver menor 2).

## Grave

### G1 · u83, prueba: rechaza «è cominciato a piovere» y enseña una regla falsa
- **Consigna:** «Mientras volvía a casa, empezó a llover. (yo = io)».
- **Escribí:** «Mentre tornavo a casa, è cominciato a piovere.» (5 veces, mismo resultado).
- **La app dijo:** ✕ «Se dice: Mentre tornavo a casa, ha cominciato a piovere. Auxiliar: este verbo forma el pasado con «avere», no con «essere». Va «ha cominciato».» No ofrece «Mi versión también es correcta».
- **Por qué está mal:** la frase es correcta. El [Treccani](https://www.treccani.it/vocabolario/cominciare/) da «è (o más a menudo ha) cominciato a piovere» y marca «essere» como auxiliar del uso intransitivo. La propia lección enseña «è finita la festa», que funciona igual.
- **Por qué es grave:** la vara llama grave a «enseña algo falso». El alcance es pequeño: una frase, y «ha cominciato» es la forma más usada.
- **Propuesta:** aceptar «è cominciato / è iniziato a piovere» y no mostrar el mensaje de auxiliar con «cominciare», «iniziare» y «finire» cuando el uso admite los dos.
- **Captura:** `u83-e-cominciato.png`.

## Importantes

### I1 · u83, prueba: no reconoce «è stato / sono stati» como pasado, justo lo que la regla prohíbe
La tarjeta dice: no digas «Quando sono stato piccolo…», di «Quando ero piccolo…».
- **Consigna:** «Se casaron cuando aún eran jóvenes.» **Escribí:** «Si sono sposati quando sono stati ancora giovani.» (4 veces). **La app dijo:** ✓ «Lo de la lección está bien. Cuenta como acierto… Tiempo verbal: «sono» es presente de «essere»; aquí va imperfetto: «erano».»
- **Consigna:** «Era tarde cuando terminó la fiesta.» **Escribí:** «È stato tardi quando è finita la festa.» (2 veces). **La app dijo:** ✕ «Tiempo verbal: «è» es presente de «essere»; aquí va imperfetto: «era».»
- **Problema:** en el primer caso cuenta como acierto el error central de la lección. En los dos llama «presente» a un pasado.
- **Propuesta:** leer «essere + stato/a/i/e» como passato prossimo, contarlo como error de la lección y explicar «cómo era todo va en imperfetto».
- **Capturas:** `u83-sono-stati.png`, `u83-e-stato.png`.

### I2 · u83, prueba: culpa a «mentre» de un error que está en el otro verbo
- **Consignas:** «Mientras yo cocinaba, llegó Anna.» y «Mientras cenábamos, llegó Marco.»
- **Escribí:** «Mentre cucinavo, ha arrivato Anna.» (4 veces), «Mentre cenavamo, ha arrivato Marco.» (3) y «Mentre cenavamo è arrivata Marco.» (1).
- **La app dijo:** ✕ «Tiempo: detrás de «mentre», lo que estaba en curso va en imperfecto: «cucinavo», no «ha arrivato».»
- **Problema:** el alumno sí escribió «cucinavo». El error real es el auxiliar («ha» por «è»), muy típico del español, y no se lo dicen. «Ahora tú» explica bien ese mismo error.
- **Propuesta:** comparar cada verbo con su pareja del modelo y usar aquí el mensaje de auxiliar o de concordancia.
- **Captura:** `u83-ha-arrivato.png`.

### I3 · u83 y u104: marca mal a una mujer que habla de sí misma
- **Consigna:** «Cuando me desperté estaba nevando.» **Escribí:** «Quando mi sono svegliata stava nevicando.» (4 veces). **La app dijo:** ✕ «Terminación: «svegliato», no «svegliata». Concuerda en género y número con el sujeto de «essere».»
- **Consigna:** «Llovía con fuerza cuando me levanté esta mañana.» **Escribí:** la frase con «mi sono alzata» (3 veces). **La app dijo:** ✕, el mismo mensaje.
- **Consigna:** «Se perdió mientras caminaba por el bosque.» **Escribí:** «Si è persa mentre camminava nei boschi.» (3 veces). **La app dijo:** acierto, pero «tiene un error: «perso», no «persa»».
- **u104:** «Sono pronta per votare.» (3 veces en la prueba) y «Sono quasi pronta.» (2) también salen ✕. Aquí el español dice «preparado» y «listo», así que el caso es más débil, y se ofrece «Mi versión también es correcta».
- **Problema:** nada en las tres consignas de u83 indica que habla un hombre. La regla de concordancia es cierta, pero está mal aplicada. En la misma lección, el relato lo cuenta una mujer («Sabato sono andata a Firenze»), y u71 sí acepta «Mi sento sola».
- **Propuesta:** aceptar -a/-e cuando el español no fija el género, o escribir «(hombre)» en la consigna.
- **Capturas:** `u83-svegliata.png`, `u83-persa.png`, `u104-pronta.png`.

### I4 · u25: se contradice sobre «di» en las fechas
- **Consigna:** «Mi cumpleaños es el diez de noviembre.» **Escribí:** «Il mio compleanno è il dieci di novembre.» (6 veces) y «…il 10 di novembre.» (2). **La app dijo:** ✕ «Sobra «di».» (ofrece «Mi versión también es correcta»).
- **Problema:** la explicación de la lección dice que «también existe «il 3 di ottobre», pero es menos frecuente». Un dictado de la práctica es «Oggi è il due **di** gennaio.» y exige el «di». «Oggi è il primo di settembre.» (1 vez) recibe «¡Correcto!».
- **Propuesta:** aceptarlo siempre con la nota «lo normal es sin «di»», y cambiar el dictado por una fecha sin «di».
- **Captura:** `u25-dieci-di-novembre.png`.

### I5 · u25, prueba: la corrección de «il primo» se contradice
- **Consigna:** «Hoy es primero de septiembre.» **Escribí:** «Oggi è l'uno settembre.» (5 veces).
- **La app dijo:** ✕ «Se dice: Oggi è **l'1** settembre. Expresión: El día uno del mes se dice «il primo»…». Si se escribe «Oggi è l'1 settembre.» (1 vez), responde «¡Correcto!».
- **Problema:** el modelo que muestra es lo mismo que acaba de rechazar, en cifra, y contradice la explicación de abajo. Es la regla central de las fechas.
- **Propuesta:** mostrar siempre «Oggi è il primo settembre» como modelo.
- **Captura:** `u25-uno-settembre.png`.

### I6 · u104, práctica: trata el falso amigo principal como una falta de letras
- **Consignas:** «Estoy preparado para votar. / Sono __ per votare.» con «presto», y «Él se levanta temprano. / Lui si alza __.» con «pronto» (2 veces cada una).
- **La app dijo:** «Todavía no. Empieza y termina bien: revisa las letras del medio. Prueba otra vez.» Al corregirlo: «¡Correcto! Con la pista salió.»
- **Problema:** «pronto» y «presto» se parecen por casualidad. La pista permite acertar cambiando letras, sin enterarse de que son dos palabras distintas. En el repaso y en la prueba sí lo explica bien («Listo» es «pronto»; «presto» es «temprano»).
- **Propuesta:** si lo escrito es el falso amigo de la lección, dar la pista de significado: ««presto» es «temprano»; aquí va «listo»».
- **Captura:** `u104-presto.png` (tras corregir con la pista: no explica el significado).

### I7 · u25: pide «il lunedì» para «el lunes», justo después de enseñar que no son lo mismo
- **Consigna:** «el lunes» («Prueba la regla», 2 de 6) y «el martes» (prueba). **Escribí:** «lunedì» (2 veces) y «martedì» (1).
- **La app dijo:** «La palabra es esa. Falta el artículo: escríbelo delante, como en «el lunes».» Si se insiste: ✕ «Falta el artículo: il lunedì».
- **Problema:** la regla dice que «il lunedì» es «los lunes» (todos) y que «lunedì» solo es «este lunes». Quien la entendió y escribe «lunedì» recibe una corrección, y se entrena el calco que la regla quiere evitar.
- **Propuesta:** preguntar «los lunes (todos)» → «il lunedì», o aceptar «lunedì» para «el lunes».
- **Captura:** `u25-lunedi.png`.

## Menores
1. **u62:** «Di quello che vuoi.» y «Di agli altri di sbrigarsi.» (sin apóstrofo, o con «Dì») reciben «no reconoce ningún error», aunque la lección enseña «di'». Con «va», «fa» y «da» sí lo explica.
2. **u104:** «Ho detto ferma!» se explica como verbo («aquí va la de yo (io): «fermo»»); en esa frase «fermo» es adjetivo.
3. **u104:** no reconoce «in cinta» como error de escritura de «incinta».
4. **u104:** ante «Mi piace la fattoria» el modelo es «Mi piace la ditta», no «l'azienda», que es la palabra de la lección.
5. **u83:** no reconoce frases correctas con «stare + gerundio» («Mentre stavamo cenando…», «Mentre io stavo cucinando…»), aunque acepta «Lui stava ridendo…». Tampoco «pranzavamo dalla nonna».
6. **u83:** dos explicaciones a medias: «Lo ha beccato fumando» solo corrige «l'ha», y «le domeniche» recibe «con «domenica» va «la», no «le»».
7. **Otras formas correctas sin reconocer:** «Posso correre insieme a te?» (u71), «Sono preparato per votare» (u104), «L'inverno è in arrivo» (u25), «Devo prendere questo treno». Solo hay un «Mi versión también es correcta» por prueba.
8. **Errores reales contados como acierto** con la nota «puede ser otra forma correcta»: «Bevi altro bicchiere», «Vengo nel luglio», «Piove molto nel giugno», «comincia nel aprile», «Sono a Boston dal ottobre», «La gente sono fuori», «C'è duemila libri».
9. **u26:** «vinti», «treci» y «dui» reciben «no reconoce ningún error». «È le due meno un quarto» recibe una explicación de conjugación que no dice lo útil: la hora va en plural.
10. **u57 y u62:** «una tavola» e «il medicamento» solo reciben corrección de artículo, no de la palabra.
11. **Ordenar palabras:** marca ✕ órdenes válidos («Si parlano molte lingue sulla Terra.», «L'azienda piace a me.») y ofrece «Mi orden también es correcto» en otros imposibles («Con stai noi»).
12. **u95:** solo se reconoce; no hay «Ahora tú» y se escribe una sola palabra («si»). La prueba salió igual cada vez, y sus dos huecos repiten las preguntas 1 y 2. La app lo declara, pero «si parla» y «si può» ya se pueden producir en A2.
13. **u25 y u62:** faltan ayudas en las cuatro consignas contadas en B1.
14. **u25 y u104:** las dos traducciones contadas en B4.

## Lo que funciona bien
- Detecta y explica con verdad la mayoría de los errores típicos: te/ti, me/mi, «con ti», «per mi», apre/apri, beve/bevi, «estai», «alla destra», «lontano del», «dieciasette», «ventiotto», «due mila», «sono tredici anni», «imbarazzata/incinta», «fattoria/fabbrica» y los cambios entre passato e imperfetto con otros verbos.
- Acepta muchas alternativas correctas: «Voglio venire con te», «È l'una e quarantacinque», «Prendi la mia macchina», «Resta con noi».
- «Ahora tú» encontró el error que puse a propósito en 6 de 6 textos y dio un modelo.
- El relato de u83 explica cada hueco por su motivo («Mentre» marca una acción en curso: imperfetto). Es el mejor ejercicio de las ocho lecciones.
- Con todas las respuestas correctas, u71 (8/8) y u95 (10/10) terminan sin problemas.

## Límites
- **IA externa:** el navegador de prueba no tiene internet y la explicación con IA respondió 503. No se evaluó y no es un hallazgo. Con ella encendida, algunas explicaciones podrían mejorar.
- **Audio:** no se escuchó. Los dictados se respondieron casi siempre con relleno.
- **u95:** no recibió tantas pasadas como las otras; tiene pocas respuestas posibles.
- **B1:** la comparación con lecciones anteriores usó solo sus listas de «Palabras».
- **Fuentes:** solo G1 se comprobó en un diccionario. Los demás juicios de italiano son míos.
- **Independencia:** no leí otros informes, planes, `CONTINUIDAD.md`, `git log` ni el código de la app. Mi entorno me mostró, sin pedirlo, la guía del proyecto, los títulos de los planes y los de los últimos commits.
- Todo se hizo en modo de prueba, en un navegador de escritorio con ancho de teléfono, no en un iPhone.

Capturas en `docs/loop/capturas/ronda-23/profesor/`.
