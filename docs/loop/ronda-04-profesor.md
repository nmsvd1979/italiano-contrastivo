# Ronda 4 — informe del profesor (lector simulado)

**Límite declarado:** soy una IA con el papel de profesor de italiano para hispanohablantes, no un hablante nativo. Mis juicios sobre el italiano son los de un modelo de lenguaje y pueden fallar.

- Fecha: 2026-12-23, unos 30 minutos. App en `http://localhost:4320/`, modo de prueba, perfil propio.
- Lecciones: u37 (saludos), u56 (reflexivos), u58 (passato prossimo), u75 (participios irregulares), u93 (locuciones de lugar).
- Capturas en `docs/loop/capturas/ronda-04/profesor/`.
- Manejé la app con acciones automatizadas y leí las pantallas. En una primera vuelta respondí «non so» para ver los ejercicios; en las siguientes, versiones correctas alternativas y errores típicos.

## Medidas

| Medida | Valor |
|---|---|
| B1 · pide algo no enseñado ni glosado | **3** |
| B3 · claridad | promedio **4,4**, mínimo **4** |
| B4 · errores de italiano o traducción en el contenido | **1** (menor) |
| C1 · produce sin copiar | promedio **3,8**, mínimo **3** (u58) |
| C2 · orden | promedio **4,4**, mínimo **4** |
| Hallazgos | **1 grave, 3 importantes, 9 menores** |

| Lección | B3 | C1 | C2 | Razón breve |
|---|---|---|---|---|
| u37 | 4 | 4 | 4 | Tabla útil, pero junta hora, trato y cortesía en nueve filas. Escribe frases enteras y saluda en situación. La prueba pide «state» sin haberlo enseñado. |
| u56 | 4 | 4 | 5 | Contraste me/mi muy claro; no dice que el pronombre va delante del verbo. Buen paso de elegir a escribir. |
| u58 | 5 | 3 | 4 | La regla más clara de las cinco. Se produce, pero la prueba da por buenos participios y personas equivocados (I1, I2). «Ahora tú» pide «viste». |
| u75 | 4 | 4 | 5 | Buenas parejas infinitivo → participio; es una lista larga. La prueba exige los participios. |
| u93 | 5 | 4 | 4 | Regla corta con contraste exacto («de» → «a»). «In mezzo a» se practica sin estar en la regla. |

**Los tres casos de B1**
1. u37, prueba: «Buenos días. ¿Cómo están hoy? (ustedes = voi)» pide «state». La regla solo trae «stai» y «sta», y no aparece en «Palabras que aún no viste», aunque «chi» o «questa» sí se glosan.
2. u58, «Ahora tú»: «Di dos cosas que comiste, compraste o **viste** ayer, con «ho»». «Visto» es irregular y no está en la regla ni glosado.
3. u93, práctica: «Yo estaba sentado entre ellos» → «Io sedevo in mezzo a loro». Ni «in mezzo a» ni «sedevo» están en la regla, las palabras o la glosa. Las fichas vienen dadas, así que pesa poco.

No pude ver si algo de esto se enseña en otra parte del módulo (Entrada u otras lecciones).

## Graves

### G1 · Ante el error central de u93, la explicación propia de la app señala la palabra equivocada
- **Pantallas:** u93, ejercicios de la regla, «Vive al lado mío»; u93, prueba, «¿Pero estaba sentado en el avión a tu lado?».
- **Escribí:** «Vive accanto di me.» y «Ma era seduto in aereo accanto di te?».
- **Cita:** «Tu error: Sobra «accanto»». Al abrir «¿Por qué?»: «Falta «fianco a»». La pista también desvía: «Vive di ______ __ me».
- **Por qué importa:** es falso. «Accanto» está bien y el error es «di» por «a», justo lo que enseña la lección («al lado de» es «accanto a»). La app compara con «di fianco a», aunque también da por buena «Vive accanto a me». Es grave por la definición literal («enseña algo falso»).
- **Alcance:** «Sobra «accanto»» salió dos veces, una mientras la IA revisaba y otra con la IA no disponible. En otros intentos la IA lo tapó: dos veces con la corrección exacta y tres con «no está segura». La pista desviada salió en todos los intentos de ese ejercicio. «Falta «fianco a»» la vi una vez, en el único intento en que abrí «¿Por qué?».
- **Propuesta:** antes de elegir la frase de comparación, buscar la versión aceptada que use la misma locución, y dar prioridad al aviso «Tras «accanto» va «a», no «di»», que «Ahora tú» ya da bien.
- **Capturas:** `u93-sobra-accanto.png`, `u93-sobra-accanto-porque.png` («Sobra «accanto»» quedó en el texto leído, no en captura).

## Importantes

### I1 · Participios mal formados pasan como «¡Correcto!» en la lección de participios
- **Pantallas:** u58, ejercicios de la regla y prueba; u75, prueba.
- **Cita:** «¡Correcto! […] Se acepta: el sentido y **la gramática están bien**. Ojo con la ortografía: «imparito» se escribe «imparato»».
- **Aceptados así:** «ricevito» (repetido), «imparito», «lavorito», «mandatto», «rubatto» y, en u75, «deceso» por «deciso».
- **Por qué importa:** «imparito» no es un desliz de ortografía: es la terminación equivocada (-ito por -ato), lo que la lección enseña. Con cuatro participios mal escritos y tres personas equivocadas (I2), la prueba de u58 dio **7/8 y «¡Lección completada!»**.
- **Por qué no es grave:** la forma correcta aparece resaltada en la misma pantalla, así que se ve la buena.
- **Incoherencia:** «priso», «chiso» y «leto» sí se rechazan en u75.
- **Propuesta:** no aplicar la tolerancia de una letra a la palabra que la lección evalúa.
- **Capturas:** `u58-imparito.png`, `u58-ricevito.png`, `u75-deceso.png`.

### I2 · «Lo de la lección está bien» cuando el fallo está en lo que la lección enseña
- **Cita:** «Lo de la lección está bien. Cuenta como acierto».
- **Casos, todos en la prueba:**
  - u37, «Hola, ¿cómo se llama usted? (usted = Lei)» → «Salve, come **ti chiami**?» (repetido). También «Buonasera, signora. Come **stai**?» y «Ciao, John! Come **sta**?». La regla distingue «come stai» de «come sta», y «Ahora tú» sí corrige ese error.
  - u93, «El bar está enfrente del cine» → «Il bar è **in fronte** al cinema» (tres veces). «Di fronte a» es la primera fila de la regla; en «El bus se detiene frente a mi casa» el mismo error se rechaza.
  - u58, «Compró un auto nuevo» → «**Ho** comprato…» (repetido); «Hemos pedido» → «**Hanno** ordinato…»; «No he notado» → «Non **hai** notato…». La tabla enseña ho, hai, ha.
- **Por qué importa:** confirma como aprendido lo que falló y suma para aprobar.
- **Propuesta:** incluir en lo evaluado el trato (u37), la locución completa (u93) y la persona del auxiliar (u58).
- **Capturas:** `u37-prueba-tu-por-usted.png`, `u93-prueba-in-fronte.png`, `u58-prueba-ho-por-ha.png`.

### I3 · El mismo mensaje sirve para una alternativa correcta y para un error
- **Cita:** «Cuenta como acierto. Mira lo que cambia en el resto de la frase», con «Escribiste» y «Guardada».
- **Correctas que lo reciben:** «Sto soltanto guardando, grazie», «Ciao John, come va?», «Hai chiuso a chiave la porta?».
- **Errores que lo reciben:** «Non ho risposto **la** sua email», «Ho deciso **continuare**», «**Ho** passato davanti a loro», «**tutti** le sue novelle», «**Me** piace».
- **Por qué importa:** quien estudia solo no sabe si su frase valía. Esa pantalla no dice cuál es el caso ni ofrece «¿Por qué?» o la IA. Así se fijan calcos como «rispondere» sin «a».
- **Propuesta:** usar aquí las explicaciones que la app ya tiene (preposición, auxiliar, concordancia); si no reconoce la diferencia, decirlo: «puede ser otra forma o un error». La práctica ya lo hace con «Tu versión es distinta».
- **Capturas:** `u75-ha-por-ho.png`, `u93-prueba-in-fronte.png`.

## Menores
1. **u56, prueba:** «¿A qué hora se levantan? (ustedes = voi)» acepta «A che ora si alzano?» con «¡Correcto!» pleno (repetido), pero «¿Ustedes se despiertan temprano?» rechaza «Si svegliano presto?». Captura `u56-si-alzano.png`.
2. **u93, prueba:** a «accanto al banco» responde «aquí va unida a otro artículo: «alla», no «al»» (repetido). El problema es la palabra: «banco» no es «banca». Falta avisar del falso amigo.
3. **u93, ordenar:** «Lui vive a fianco di me» se rechaza sin opción de reclamar (repetido). Es italiano correcto; la IA lo confirmó en otra frase («a fianco della banca»). Captura `u93-a-fianco-di-me.png`.
4. **«Ordena las palabras»:** ofrece «Mi orden también es correcto» para «Abbiamo la lezione finito» y «Si padre il rade la barba».
5. **«Ahora tú»:** calla ante «Ho vedito», «Ho mangito», «gastato», «Mi levanto», «el gelato» e «in fronte al bar». No afirma nada falso y ofrece la IA. Captura `u58-dilo-vedito.png`.
6. **Fin de los ejercicios de la regla:** con 0/6 o 1/6 dice «Vas entendiendo la regla». Captura `u75-capsula-1de6.png`.
7. **u58, traducción (B4):** «Ya terminamos la clase» para «Abbiamo finito la lezione»; el «ya» no está en el italiano.
8. **u37, regla:** «Al irse, con cualquier persona: arrivederci». Con amigos suena distante; convendría matizarlo.
9. **u37:** ante una respuesta en blanco o muy lejana a «De nada», la respuesta mostrada es «Non c'è di che», no enseñada, en vez de «Prego». Con un intento más parecido sí muestra «Prego».

## Fallos del servicio de IA externo (no de la app)
- «La IA no está disponible ahora (quizá se agotó la cuota gratuita de hoy)» apareció muchas veces. La app no se bloquea y usa su propia explicación.
- «La IA no dio una respuesta clara» ante «Vive accanto di me», un error simple (tres veces).
- Marca «Lessi il rapporto» e «Il treno attraversò un tunnel» como «Error». Son correctas, aunque fuera del tiempo que se enseña.
- Explicación falsa con «accanto a su zio»: «el posesivo concuerda con la persona equivocada». Además escribió «adersi» por «radersi».
- Aciertos: aprobó «Salve, qual è il Suo nome?», «Mi sono dimenticato il libro a casa» y «Tom ha dato un bacio a Mary».

## Versiones correctas que probé

| Lección | Escribí | Respuesta de la app |
|---|---|---|
| u37 | buona notte / buona sera / Buon giorno | Correcto |
| u37 | ciao (hasta luego) | Correcto |
| u37 | ci vediamo (hasta luego) | Correcto, vía IA |
| u37 | Salve, qual è il Suo nome? | Correcto, vía IA |
| u37 | Mi scusi, chi è questa signora? | Correcto |
| u37 | Scusami, dov'è il bagno? | Correcto |
| u37 | Di niente, signora. / Prego, signora. | Correcto |
| u37 | Buonasera signora, come sta Lei? | Correcto |
| u37 | Sto soltanto guardando, grazie. | Acierto, «lo de la lección está bien» |
| u37 | Ciao John, come va? | Acierto, ídem |
| u37 | Buongiorno. Oggi come state? | Acierto, ídem |
| u56 | Si sveglia alle dodici | Correcto |
| u56 | Di solito mi sveglio alle sei. | Correcto |
| u56 | Non ti senti sciocca adesso? | Correcto |
| u56 | Mi piace il modo in cui ti vesti. | Correcto |
| u56 | Carol si alza presto tutte le mattine. | Correcto |
| u56 | Si rade ogni giorno. / Il padre si fa la barba. | Correcto |
| u56 | Oggi come ti senti? | **Rechazada**, con «Mi versión también es correcta» |
| u58 | Abbiamo ordinato da mangiare. | Correcto |
| u58 | Ha comprato un'auto nuova. | Correcto |
| u58 | Il treno ha attraversato una galleria. | Correcto |
| u58 | Mi hanno rubato la macchina fotografica. | Correcto |
| u58 | Ti ho inviato un'email. | Correcto |
| u58 | Non ho notato i tuoi capelli bianchi. | Correcto |
| u58 | Ho capito il mio sbaglio. | Correcto |
| u58 | Mi ha aiutato lui a traslocare (ordenar) | Correcto |
| u58 | Ho lavorato tutto il giorno nella fattoria. | Acierto, «lo de la lección está bien» |
| u58 | Mi sono dimenticato il libro a casa. | Correcto, vía IA |
| u58 | Tom ha dato un bacio a Mary. | Primero «Todavía no»; luego correcto, vía IA |
| u75 | Ho letto la relazione. | Correcto |
| u75 | Non ho letto tutti i suoi racconti. | Correcto |
| u75 | Ho bevuto un caffè al bar. | Correcto |
| u75 | Non ho risposto alla sua mail. | Correcto |
| u75 | restato (por rimasto) | Correcto |
| u75 | Ieri ha chiuso la fabbrica. | Acierto, «lo de la lección está bien» |
| u75 | Hai chiuso a chiave la porta? | Acierto, ídem |
| u75 | Ha letto il poema a voce alta. | Acierto, ídem |
| u75 | Ho deciso di continuare gli studi. | Acierto, ídem |
| u75 | Le ho chiesto che venga. | **Rechazada**; el enunciado avisa que se use «di + infinitivo» |
| u93 | Stavo seduta accanto a lei. | Correcto |
| u93 | L'autobus si ferma davanti a casa mia. | Correcto |
| u93 | Era seduto al mio fianco. | Primera vez «Todavía no» y luego correcto vía IA; segunda vez, correcto directo |
| u93 | Si è seduto al mio fianco. | Correcto, vía IA |
| u93 | Viveva vicino allo zio. | Correcto, vía IA |
| u93 | La farmacia è a fianco della banca. | Correcto, vía IA |
| u93 | Ma era seduto accanto a te sull'aereo? | Correcto, vía IA |
| u93 | Sono passato di corsa davanti a loro. | Acierto, «lo de la lección está bien» |
| u93 | Il bar si trova di fronte al cinema. | Acierto, ídem |
| u93 | Lui vive a fianco di me (ordenar) | **Rechazada**, sin opción de reclamar |
| u93 | In fondo al corridoio è il bagno (ordenar; orden marcado) | **Rechazada**, con «Mi orden también es correcto» |
| u93 | Alla fine della strada c'è una piazza. | No aceptada: «Tu versión es distinta […] puede ser otra forma de decirlo o un error que la app no reconoce» |

En las pruebas, ninguna de las versiones correctas de esta tabla se contó como fallo. Los rechazos ocurrieron en la práctica y en los ejercicios de la regla.

## Qué está bien
- Las reglas son cortas, contrastan con el español y muestran «No digas / Di» con el error real del hispanohablante.
- Acepta muchas versiones correctas, incluso con otro vocabulario.
- Salvo G1 y los menores 2 y 3, las explicaciones propias son concretas y verdaderas: «terminaste en «-ado», como en español», «con «si» el pasado se forma con «essere»», «Trato: «scusa» es de tú», «Delante de «mio» el italiano lo pone».
- «Ahora tú» acertó en todo lo que señaló: «Me alzo», «comprado», «leggiuto», «spenduto», «ho andato», «accanto del», «stai» con «professoressa».
- El paso de elegir a completar, ordenar, dictado y frase entera es gradual, y la prueba exige escribir.
- La app declara que la voz es sintética y que la IA puede equivocarse.

## Qué no pude comprobar
- El audio: no lo escuché. En los dictados me guié por las respuestas mostradas.
- La naturalidad del italiano según un nativo, y el uso en un iPhone real.
- La práctica de u75 desde el ejercicio 12, en la segunda vuelta (sí la recorrí entera en la primera). La práctica de u37 llegó al ejercicio 12 de 16.
- La corrección con IA de «Ahora tú»: la pedí dos veces; una respondió bien («gastato» → «speso») y la otra no estaba disponible.
- Si lo contado en B1 se enseña en la Entrada u otras lecciones.
