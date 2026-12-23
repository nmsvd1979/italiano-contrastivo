# Ronda 7 · Profesor

**Quién evalúa:** una IA con el papel de profesor de italiano para hispanohablantes. No es un hablante nativo ni un alumno real. Los juicios sobre qué es italiano correcto son suyos.

**Recorrido:** 23-12-2026, modo de prueba, 375 × 812. Lecciones u37, u56, u58, u75 y u93: ejemplos (parte), regla, práctica completa con su repaso, «Ahora tú» y prueba (u37, u58 y u93 más de una vez). Reloj: 17:43 a 19:04. Hubo pausas del equipo que suman unos 50 minutos; el trabajo efectivo fue de unos 30.

Capturas citadas: `docs/loop/capturas/ronda-07/profesor/`.

## Medidas

| Medida | Resultado |
|---|---|
| B1 · Pide algo no enseñado ni glosado | 3 |
| B3 · Claridad de la explicación | promedio 4,4 · mínimo 4 |
| B4 · Errores de italiano o de traducción | 1 (una explicación demasiado general) y 2 dudas de naturalidad |
| C1 · Produce sin copiar | promedio 4,4 · mínimo 4 |
| C2 · Orden de entender a usar | promedio 4,4 · mínimo 4 |
| Graves / importantes / menores | 0 / 3 / 9 |

| Lección | B3 | C1 | C2 | Razón |
|---|---|---|---|---|
| u37 Saludar | 4 | 4 | 4 | Regla correcta y con contraste, pero de 9 filas. La situación de «Ahora tú» es muy buena. La práctica pide «A domani» sin enseñarlo. |
| u56 Reflexivos | 5 | 4 | 5 | Tabla español → italiano muy clara. La consigna de «Ahora tú» regala la forma («con «mi»»). |
| u58 Passato prossimo | 5 | 4 | 4 | Clara y corta. La consigna regala «ho». La prueba incluye «Estuve… trabajando», que no se preparó. |
| u75 Participios | 4 | 5 | 5 | Agrupa bien las formas, aunque es una lista para memorizar. «Ahora tú» obliga a usar dos participios sin darlos. |
| u93 Situar | 4 | 5 | 4 | Contraste de → a muy útil. «In mezzo a» se pide y no está en la regla. |

**B1, los tres casos**
1. u37, práctica 14: «Gracias, Anna. Hasta mañana.» La ayuda es «domani = mañana», pero nada enseña que «hasta mañana» es «a domani».
2. u58, prueba: «Estuve todo el día trabajando en la granja.» Espera «Ho lavorato…»; la regla no dice que «estuve trabajando» se resuelve así.
3. u75, prueba: «Leyó el poema en voz alta.» Glosa «poesia» y no «a voce alta».

Aparte, sin ayuda en pantalla: «nos aburrimos» (u56), «informe» (u75). La app da a entender que ya se vieron; no lo pude comprobar.

## Graves
Ninguno.

## Importantes (fallos de la app, no de la IA externa)

### I1. La prueba de participios no reconoce «-ado» si el verbo es un sinónimo que sí acepta
- **Pantalla:** u58, prueba, «Te mandé un e-mail.»
- **Escribí:** «Ti ho inviado una mail.»
- **Respondió:** «La app no sabe si tu versión es correcta: no es la guardada y no reconoce ningún error.», con el botón «Mi versión también es correcta». Al tocarlo: «✓ Aceptada por ti».
- **Por qué importa:** «-ado» por «-ato» es justo el error de esta lección, y se puede dar por bueno en su propia prueba. «Inviato» sí se acepta, y en «Ahora tú» la app sí corrige «inviado».
- **Propuesta:** aplicar en la práctica y en la prueba el mismo detector de «Ahora tú» antes de decir que no reconoce ningún error, y no ofrecer el comodín si lo encuentra.
- **Verificado:** 2 veces. Capturas `u58-inviado.png`, `u58-inviado-aceptada.png`, `u58-dilo-inviado.png`.

### I2. Señala como error una palabra correcta y calla el error de la lección
- **Pantalla:** u93, prueba, «El bus se detiene frente a mi casa.»
- **Escribí:** «Il bus si ferma davanti di casa mia.»
- **Respondió:** «Tu error: Escribiste «il bus»; la respuesta de la app dice «l'autobus».»
- **Por qué importa:** «il bus» es correcto; el error es «davanti di», el tema de la lección. El alumno se lleva la corrección equivocada. La frase modelo marca en amarillo «fronte» y «a», pero no lo explica.
- **Otros dos casos (una vez cada uno):** «Lui si sedette vicino di me.» → «Escribiste «sedette vicino»; la respuesta de la app dice «è seduta».» y «Il locale è davanti del cinema.» → «La respuesta de la app dice «bar» (el bar), no «locale».»
- **Propuesta:** buscar primero el error de la lección en toda la frase y dejar las diferencias de vocabulario para después.
- **Verificado:** 2 veces el del bus. Captura `u93-bus-davanti-di.png`.

### I3. «Ordena las palabras» declara incorrecto un orden correcto
- **Pantalla:** u56, práctica, «¿Cómo te sientes hoy?»
- **Armé:** «Oggi come ti senti?»
- **Respondió:** «No es así. Mira la diferencia», la frase tachada y «Son las mismas palabras en otro orden: lo marcado va en otro lugar.»
- **Por qué importa:** es una frase normal en italiano. Debajo ofrece «Mi orden también es correcto», así que se contradice. El mismo texto sale con un orden realmente malo («Sempre si alza alle sei»), y el alumno no puede distinguirlos. Al escribir, la app sí dice «Tu versión es distinta».
- **También:** «Alle otto noi ci alziamo.», «Mi ha aiutato lui a traslocare.», «L'ufficio è a destra in fondo al corridoio.»
- **Relación con la IA:** el servicio externo no respondía y podría haberlo aceptado; el texto que se muestra sin ella es de la app.
- **Propuesta:** título y texto de «distinta» cuando la app no sabe, y guardar los órdenes habituales.
- **Verificado:** 2 veces el principal. Capturas `u56-orden-oggi.png`, `u56-orden-alle-otto.png`, `u58-orden-lui.png`, `u93-orden-ufficio.png`.

## Menores
1. **Dice que se usó la forma de la lección sin haberla usado.** u93, «Alla fine della strada c'è una piazza.» → «La forma de la lección la usaste bien.» No usa «in fondo a». Repetido 2 veces. `u93-alla-fine.png`. Propuesta: decirlo solo si la forma está.
2. **Explicaciones que solo comparan.** «La respuesta de la app dice «vi», no «os».» (u56), «…dice «il», no «el».» (u58), «…dice «buonasera»…, no «buonanotte».» (u37, repetido 2 veces, `u37-buonanotte.png`). En «Ahora tú» de u37 el mismo error sí se explica muy bien; conviene reutilizar ese texto.
3. **Participio con «avere» sin motivo.** «Terminación: «letto», no «letti».» (u75) y «…«ricevuto», no «ricevuta».» (u58). Falta decir que con «avere» no cambia.
4. **Regla demasiado general (B4).** u58: «los verbos en «-ere» no lo forman con «-ido» ni «-ito», sino con «-uto».» Faltan «los regulares», que la tabla de la lección sí dice: existen «preso», «letto», «esistito».
5. **Falso amigo sin nombrar.** u93, «accanto al banco» → «aquí va unida a otro artículo: «alla», no «al».» La causa es que «banco» no es «banca». Visto una vez.
6. **Tres casos de B1** (arriba). El de «Estuve… trabajando» invita a escribir «sono stato… lavorando», y la respuesta no explica por qué no. `u58-granja.png`.
7. **Criterio distinto entre práctica y prueba.** Con la forma de la lección bien y el resto diferente, la prueba suele dar ✓ y la práctica da ✕ y repite el ejercicio. `u75-troppi.png`.
8. **Huecos que rechazan otra palabra correcta.** «Buondì» (u37, `u37-buondi.png`) y «Sono stata a casa» (u75, `u75-stata.png`) reciben «Todavía no» y bajan la nota. Vistos una vez.
9. **Naturalidad y presentación.** «Ho guardato intorno a me» (lo habitual es «Mi sono guardato intorno»; duda, no error seguro). «¿Pero estaba sentado en el avión a tu lado?» y «cabellos grises» suenan traducidos. Al ordenar, la ficha «corridoio,» deja «corridoio,.» en pantalla.

## Servicio de IA externo
Todas las consultas que vi terminaron en «La IA no respondió ahora. Inténtalo en un momento.», con error 503 en la consola, también en «Corregir con IA». No es un fallo de la app: avisa y deja seguir. No pude evaluar la calidad de sus correcciones, y varios «distinta» de la tabla quizá se habrían aceptado con ella.

## Versiones correctas que probé

De 55 versiones que considero correctas: 30 aceptadas sin reparos, 7 aceptadas con aviso, 11 «distinta», 4 «No es así» y 3 «Todavía no». Es decir, 37 de 55 contaron como acierto.

| Lección | Versión escrita | Respuesta |
|---|---|---|
| u37 | Scusami, (Marco) | ✓ |
| u37 | Buon giorno | ✓ |
| u37 | Buondì | «Todavía no» |
| u37 | Vado a letto, buonanotte. | ✓ |
| u37 | Grazie, Anna. Ci vediamo domani. | «distinta» |
| u37 | Buona notte | ✓ |
| u37 | A dopo | ✓ y añade «En esta lección practicas «arrivederci»» |
| u37 | Buongiorno! Oggi come state? | ✓ con aviso |
| u37 | Di niente, signora. | ✓ |
| u37 | Scusami, dove si trova il bagno? | ✓ |
| u37 | Mi scusi, chi è questa signora? | ✓ |
| u37 | Buongiorno, Lei come si chiama? | ✓ |
| u56 | Lei si (sveglia a mezzogiorno), en el hueco | «Todavía no» (el hueco es de una palabra) |
| u56 | Oggi come ti senti? | «No es así» (I3) |
| u56 | Ci annoiamo qui senza te! | «distinta» |
| u56 | Alle otto noi ci alziamo. | «No es así» (I3) |
| u56 | Tu non ti senti umiliata? | ✓ |
| u56 | Di solito mi alzo alle otto. | ✓ |
| u56 | Voi vi svegliate di buon'ora? | ✓ con aviso |
| u56 | Il padre si fa la barba. | ✓ |
| u56 | Lui si rade tutti i giorni. | ✓ |
| u56 | Adesso non ti senti stupida? | ✓ con aviso |
| u56 | Normalmente mi sveglio alle sei. | ✓ |
| u56 | A che ora vi alzate voi? | ✓ con aviso |
| u58 | Ho capito il mio sbaglio. | ✓ |
| u58 | Mi ha aiutato lui a traslocare. | «No es así» (I3) |
| u58 | Mi sono dimenticato il libro a casa. | «distinta» |
| u58 | Abbiamo ordinato da mangiare. | ✓ |
| u58 | Si è comprato un'auto nuova. | «distinta» |
| u58 | Il treno ha attraversato una galleria. | ✓ |
| u58 | Oggi ho appreso una lezione preziosa. | «distinta» |
| u58 | Qualcuno mi ha rubato la fotocamera. | ✓ con aviso |
| u58 | Ti ho inviato una mail. | ✓ |
| u58 | Ho lavorato in fattoria tutto il giorno. | ✓ |
| u75 | (Sono) stata (a casa) | «Todavía no» |
| u75 | (Sono) rimasta (a casa) | ✓ |
| u75 | Ha scelto un libro lunghissimo. | «distinta» |
| u75 | Questo mese ho speso troppi soldi. | «distinta» |
| u75 | Le ho chiesto che venga. | «distinta» |
| u75 | Gli ho chiesto di venire. | ✓ |
| u75 | Ho letto la relazione. | ✓ |
| u75 | La fabbrica ha chiuso ieri. | ✓ |
| u75 | Ho bevuto un caffè al bar. | ✓ |
| u75 | Non ho letto tutti i suoi racconti. | ✓ |
| u75 | Non ho risposto alla sua mail. | ✓ |
| u93 | Alla fine della strada c'è una piazza. | «distinta» |
| u93 | Guardate avanti, per favore. | «distinta» |
| u93 | Lui vive a fianco di me. | ✓ |
| u93 | Davanti a me è apparsa una ragazza. | «distinta» |
| u93 | L'ufficio è a destra in fondo al corridoio. | «No es así» (I3) |
| u93 | Mi sono seduta in mezzo a loro. | ✓ |
| u93 | Ero seduto a fianco di lei. | ✓ |
| u93 | Ma era seduto vicino a te sull'aereo? | ✓ con aviso |
| u93 | Il bar è davanti al cinema. | ✓ con aviso |
| u93 | Sono passata correndo davanti a loro. | ✓ |

No cuento órdenes muy marcados («Questo libro ho appena letto», «In mezzo a loro sedevo io») ni frases que cambian el sentido («Carol si sveglia presto» por «se levanta»: contó como acierto con aviso).

## Lo que está bien
- **«Ahora tú» corrige sin IA y con la causa.** Detectó «mangiado», «Me sveglio», «leggiuto», «di fronte del», «accanto di» y, en u37, a la vez el «stai» a la profesora y el «buonanotte» al llegar. En tres textos sin el error de la lección no dio falsas alarmas.
- **Acepta mucho italiano distinto y bueno:** «si fa la barba», «una galleria», «la relazione», «a fianco di me».
- **Explica bien los errores típicos:** «se/si», «te/ti», «-ado/-ato», «decidito/deciso», «a la/alla», «accanto di». También vio que faltaba «di» en «Ho deciso continuare».
- **Es honesta:** cuando no sabe, casi siempre lo dice, y avisa de que la IA no es un nativo.
- **La prueba usa frases nuevas**, varía entre intentos y obliga a escribir.

## Lo que no pude comprobar
- El audio: no lo oigo. En los dictados probé frases, no la calidad de la voz.
- La lectura de u37, los pasos de palabras de u75 y u93, y el final de «Ejemplos».
- Las correcciones de la IA, por el error 503.
- Si las palabras sin glosa se vieron antes en la ruta.
- El efecto en un alumno real.
