# Ronda 6 · Informe del profesor

**Quién evalúa:** una IA con el papel de profesor de italiano para hispanohablantes. No soy hablante nativo; mis juicios sobre el italiano pueden fallar y conviene confirmarlos con una fuente.

**Cómo:** 2026-12-23, unos 38 minutos, app en `localhost:4322`, modo de prueba, 375 × 812. Lecciones u37, u56, u58, u75 y u93: regla, ejercicios de la regla, práctica, «Ahora tú» y prueba. La prueba de u37, u56 y u58 la hice dos veces o más; la de u93, una completa y otra parcial. Capturas en `docs/loop/capturas/ronda-06/profesor/`.

**Condición que pesa en todo el informe:** el servicio de IA externo respondió 503 en la gran mayoría de las consultas y contestó bien solo unas pocas veces. Casi todo lo que sigue describe a la app decidiendo sola.

## Medidas

| Lección | B3 claridad | C1 produce | C2 orden | Razón breve |
|---|---|---|---|---|
| u37 saludos | 4 | 4 | 5 | Contraste «buonasera / buonanotte» muy claro, pero nueve filas de golpe en la primera lección. «Ahora tú» pide una situación real; parte de la prueba son palabras sueltas. |
| u56 reflexivos | 5 | 4 | 4 | Tabla me→mi impecable. La prueba son frases sueltas. «¡Aquí nos aburrimos sin ti!» se escribe entera (9/15) antes de verla con huecos (15/15). |
| u58 passato prossimo | 5 | 5 | 5 | Regla corta, con negación y aviso de «sono». Se cuenta algo propio de ayer. |
| u75 participios | 4 | 5 | 5 | Agrupa bien, pero varias filas llevan dos verbos y un solo ejemplo. Prueba variada y con frases nuevas. |
| u93 lugar | 5 | 4 | 4 | «El español dice "de", el italiano "a"» se entiende al instante. Los seis ejercicios de la regla son todos de «al lado de»; «in fondo a» e «intorno a» no salieron en la prueba que completé. |
| **Promedio / mínimo** | **4,6 / 4** | **4,4 / 4** | **4,6 / 4** | |

- **B1 = 1:** «Me senté entre ellos» exige «in mezzo a», que no está en la regla ni como ayuda (hallazgo I4).
- **B4 = 3:** uno claramente falso (G1) y dos imprecisos (M1 y M2).

**Total: 1 grave, 4 importantes, 9 menores.**

## Grave

### G1 · Da por error «a fianco di», que es italiano correcto, con una razón falsa (fallo de la app)
- **Pantalla:** u93, prueba, «La farmacia está al lado del banco».
- **Cita:** escribí «La farmacia è a fianco della banca». Respuesta: «No es así. […] Tu error. Preposición: aquí va «di», no «a». Las preposiciones no se traducen palabra por palabra desde el español.»
- **Por qué importa:** «a fianco di» y «di fianco a» existen las dos. La app afirma una regla falsa, sin matiz y sin el botón «Mi versión también es correcta». Es grave por la definición literal («enseña algo falso»); el alcance es pequeño, porque la lección solo enseña «di fianco a» y pocos escribirán la otra.
- **Repetido:** marcado como error tres veces: «si trova a fianco della banca», «è a fianco della banca» y, al ordenar, «Lui vive a fianco di me» («las mismas palabras en otro orden»). La razón falsa salió en la segunda.
- **Propuesta:** aceptar «a fianco di» en toda la lección y no dar la explicación de preposición cuando la locución es válida.
- **Captura:** `prueba-al-lado-del-banco.png`.

## Importantes

### I1 · No reconoce «no» por «non» ni otros calcos básicos, y dice que pueden ser correctos (fallo de la app)
- **Pantallas y citas:**
  - u58, práctica: «Laura no ha dormito» → «La forma de la lección la usaste bien. Cambia otra parte: puede ser otra forma de decirlo o un error que la app no reconoce», con el botón «Mi versión también es correcta».
  - u58, prueba: «No ho notato i tuoi capelli grigi» → «✓ Lo de la lección está bien. Cuenta como acierto […] puede ser otra forma correcta».
  - u58, «Ahora tú»: «No ho dormito bene» no recibe aviso.
  - u75, práctica: «un libro molto largo» (falso amigo de «lungo») → «puede ser otra forma de decirlo».
  - u37, práctica: «Mi vado a dormire» → lo mismo.
- **Por qué importa:** son errores típicos de hispanohablantes, y la propia regla de u58 enseña «para negar: non + ho». Quien no sabe italiano puede darlos por buenos.
- **Repetido:** «no ha dormito», dos veces; «No ho notato», dos veces. «Largo» y «mi vado a dormire», una vez cada uno.
- **Propuesta:** detector propio para «no» + verbo, «largo/lungo» y «mi vado», sin botón de darse la razón.
- **Capturas:** `u58-no-ha-dormito.png`, `prueba-No-he-notado.png`.

### I2 · La prueba promete contar lo que está bien en la lección, y a veces no lo cuenta (fallo de la app)
- **Pantallas:** u37 y u56, prueba.
- **Cita de la promesa:** «Si lo de la lección está bien, cuenta, aunque falle otra parte de la frase.»
- **Citas de lo que pasa:** «Salve, qual è il Suo nome?» y «Si fa la barba tutti i giorni» → «✕ Tu versión es distinta […] La forma de la lección la usaste bien». Cuentan como fallo y no aparece el comodín, aunque no lo había usado.
- **Por qué importa:** las dos frases son correctas. En la misma prueba, «Tutte le mattine Carol si alza di buon'ora» sí contó, y en u37 contó «Come stanno oggi?», que tiene un error real. El alumno no puede entender el criterio y puede suspender con italiano correcto.
- **Repetido:** dos veces cada una.
- **Propuesta:** si la app dice «la usaste bien», debe contar; como mínimo, ofrecer siempre el comodín.
- **Capturas:** `prueba-se-llama-usted.png`, `prueba-a-diario.png`, `u56-prueba-version-correcta.png` (el caso que sí contó).

### I3 · Si la IA no contesta, la app afirma «Todavía no» o «No es así» ante frases correctas (la caída es del servicio; el mensaje es de la app)
- **Pantallas y citas:**
  - u37: «Buondì! Come stai oggi?» → «Todavía no. Pista: «__________ Come stai oggi?». Corrige tu frase». Al volver a comprobar sin cambiar nada, la IA respondió y pasó a «¡Correcto!».
  - u93: «Ero seduta al suo fianco» → «Todavía no […] Corrige tu frase».
  - u58: «Mi è arrivato un messaggio» → «No es así».
  - u56: «Oggi come ti senti?» → «No es así».
- **Por qué importa:** en el primer intento no se avisa que la revisión falló, así que el alumno corrige algo que estaba bien.
- **Repetido:** el mismo comportamiento en cuatro lecciones, con frases distintas.
- **Propuesta:** decir «No pude revisar tu versión; puede ser correcta» y reservar «No es así» para errores reconocidos.
- **Captura:** `u37-buondi.png`.

### I4 · «Me senté entre ellos» rechaza «tra loro», la traducción más directa (fallo de la app)
- **Pantalla:** u93, práctica 14/15.
- **Cita:** «Mi sono seduta tra loro» → «No es así. […] Se dice: Mi sono seduto in mezzo a loro. Tu error: Escribiste «seduta tra»; la respuesta de la app dice «seduto in mezzo a».»
- **Por qué importa:** «tra/fra loro» es lo normal para «entre ellos». «In mezzo a» no está en la regla ni como ayuda; solo salió antes en un ejercicio de ordenar. Además marca «seduta» como diferencia, aunque «me senté» no dice el género. Sí ofrece «Mi versión también es correcta»; por eso no lo pongo como grave.
- **Repetido:** dos comprobaciones seguidas de la misma frase.
- **Propuesta:** aceptar «tra/fra loro» y los dos géneros, o pedir «en medio de ellos (in mezzo a…)».
- **Capturas:** `u93-tra-loro.png`, `u93-tra-loro-error.png`.

## Menores
- **M1 · «E-mail» (u58, prueba).** «Ti ho mandato un e-mail» → «delante de «e-mail» va «una», no «un» […] l' ante vocal». La explicación se contradice: por esa regla iría «un'e-mail» (que la app sí acepta). Propuesta: enseñar «un'e-mail». Una vez; sin captura del mensaje.
- **M2 · Ayuda doble (u37, prueba).** «chiama = se llama · si = se (reflexivo)»: «chiama» solo es «llama». Propuesta: «si chiama = se llama». `u37-glosa-chiama.png`.
- **M3 · Explicaciones que solo repiten.** «Escribiste «a la»; la respuesta de la app dice «alla»» (u93) y lo mismo con «a le / alle» (u56), sin decir «a + la = alla», que está en la regla de u93.
- **M4 · Orden imposible que se puede dar por bueno.** «Lui ha mi aiutato a traslocare» (u58) y «Ho chiesto le consiglio» (u75) muestran «Mi orden también es correcto». El pronombre no puede ir ahí.
- **M5 · Falta «me voy = vado» en u56.** La explicación dice «Algunos verbos son reflexivos en un idioma y no en el otro», sin ejemplo. «Mi vado al lavoro» no recibió aviso en «Ahora tú». `u56-dilo.png`.
- **M6 · Frases que sí se vieron.** La prueba anuncia «frases que no viste en la práctica», pero u56 trajo «Él se despierta a mediodía» (en el segundo intento) y u93 «Yo estaba sentado al lado de ella», casi igual a un ejercicio de la regla.
- **M7 · Poca variedad en u93.** Los seis ejercicios de la regla son de «al lado de»; ninguno de «enfrente», «al fondo» o «alrededor».
- **M8 · Aviso de cuota poco fiable.** «Quizá se agotó la cuota gratuita de hoy. Inténtalo más tarde», pero la IA volvió a contestar poco después. Propuesta: reintentar una vez antes de mostrarlo.
- **M9 · Español ambiguo (u93, prueba).** «Él vivía junto a su tío» también se entiende como «vivía con su tío». Propuesta: «al lado de su tío».

## Fallos del servicio de IA externo
- Error 503 en la gran mayoría de las consultas, también en «Corregir con IA» de «Ahora tú» (falló en u56, u58, u75 y u93; en u37 no lo pulsé).
- Cuando contestó, acertó las tres veces: «Salve, oggi come sta Lei?», «Buondì!…» y «Si figuri, signora».
- No sé si la causa es la cuota, el servicio o el uso simultáneo de otros lectores.

## Versiones correctas que probé

| Lección | Pedido | Mi versión | Respuesta de la app |
|---|---|---|---|
| u37 | Hola. ¿Cómo está usted hoy? | Salve, oggi come sta Lei? | Correcto (IA) |
| u37 | Buenos días. ¿Cómo estás hoy? | Buondì! Come stai oggi? | «Todavía no»; al repetir, correcto (IA) |
| u37 | De nada, Anna | Di niente, Anna | Correcto |
| u37 | Disculpa, Marco | Scusami | Correcto |
| u37 | Gracias, Anna. Hasta mañana | Grazie, Anna. Ci vediamo domani | «Distinta», con botón |
| u37 | hasta luego | A dopo | Correcto |
| u37 | felicitaciones por un logro | Congratulazioni | Correcto |
| u37 | De nada, señora | Si figuri, signora | Correcto (IA) |
| u37 | ¡Hola, John! ¿Cómo estás? | Ciao, John! Come va? | Cuenta |
| u37 | Solo estoy mirando, gracias | Do solo un'occhiata, grazie | Cuenta |
| u37 | ¿dónde está el baño? | Scusami, dove si trova il bagno? | Correcto |
| u37 | ¿cómo se llama usted? | Salve, qual è il Suo nome? | **Fallo, sin comodín** (2 veces) |
| u56 | Él se levanta temprano | Si alza di buon'ora | Correcto |
| u56 | ¿Cómo te sientes hoy? | Oggi come ti senti? | «No es así», con botón (2 veces) |
| u56 | Se despierta a mediodía | Lei si sveglia alle dodici | Correcto |
| u56 | ¡Aquí nos aburrimos sin ti! | Ci annoiamo qui senza di te! | «Distinta», con botón |
| u56 | Normalmente me levanto a las ocho | Di solito mi alzo alle otto | Correcto |
| u56 | El padre se afeita la barba | Il padre si fa la barba | Correcto |
| u56 | Él se afeita a diario | Si fa la barba tutti i giorni | **Fallo, sin comodín** (2 veces) |
| u56 | Carol se levanta temprano… | Tutte le mattine Carol si alza di buon'ora | Cuenta |
| u56 | Me gusta cómo te vistes | Mi piace il modo in cui ti vesti | Correcto |
| u56 | Me gusta cómo te vistes | Mi piace il tuo modo di vestirti | «No es así» (evita la forma pedida) |
| u58 | Recibí un mensaje | Mi è arrivato un messaggio | «No es así», con botón |
| u58 | He entendido mi error | Ho capito il mio sbaglio / Ho compreso il mio errore | Correcto las dos |
| u58 | Hemos pedido la comida | Abbiamo ordinato da mangiare | Correcto |
| u58 | El tren atravesó un túnel | Il treno ha attraversato una galleria | Correcto |
| u58 | Alguien me ha robado la cámara | Mi hanno rubato la macchina fotografica | Correcto |
| u58 | Compró un auto nuevo | Ha comprato un'auto nuova | Correcto |
| u75 | Me quedé en casa todo el día | Sono restata a casa tutto il giorno | Correcto |
| u75 | Gasté demasiado este mes | Questo mese ho speso troppi soldi | «Distinta», con botón |
| u75 | Leí el informe | Ho letto la relazione | Correcto |
| u75 | Ayer cerró la fábrica | Ieri la fabbrica ha chiuso | Correcto |
| u75 | Leyó el poema en voz alta | Ha letto la poesia a voce alta | Correcto |
| u75 | No he leído todos sus cuentos | Non ho letto tutti i suoi racconti | Correcto |
| u75 | No respondí a su correo | Non ho risposto alla sua mail | Correcto |
| u93 | Estaba sentado a mi lado | Era seduto di fianco a me | Correcto |
| u93 | Yo estaba sentada al lado de ella | Ero seduta al suo fianco | «Todavía no» |
| u93 | Hay una plaza al final de la calle | In fondo alla via c'è una piazza | «Distinta», con botón |
| u93 | Miren hacia delante, por favor | Guardate davanti a voi, per piacere | «Distinta», con botón |
| u93 | Una chica apareció frente a mí | Davanti a me è apparsa una ragazza | «Distinta», con botón |
| u93 | Me senté entre ellos | Mi sono seduta tra loro | **«No es así»**, con botón |
| u93 | La farmacia está al lado del banco | La farmacia è a fianco della banca | **«No es así», con razón falsa** |
| u93 | Pasé corriendo delante de ellos | Sono passata di corsa davanti a loro | Cuenta |
| u93 | Se sentó a mi lado | Si è seduta al mio fianco | «No es así», con comodín |

## Qué está bien
- **Reglas cortas y contrastivas,** con ejemplo y un «No digas / Di» que apunta al error real.
- **Muchas versiones alternativas aceptadas sin IA,** incluso difíciles: «Ieri la fabbrica ha chiuso», «a voce alta», «di buon'ora».
- **Explicaciones precisas en lo propio de cada lección:** «si» frente a «vi» con «voi», «stanno» frente a «state», la «a» personal, los participios, «di continuare».
- **«Ahora tú» detecta sin IA los errores de la lección:** «Buonanotte» al llegar, «stai» con la profesora, «mangiado», «leggiuto», «accanto del».
- **Buen trato en los dictados:** «Aquí también se podría decir «Salve», pero en el audio suena otra palabra.»
- **Tolera erratas sin esconderlas:** «profesoressa» se acepta con aviso.

## Qué no pude comprobar
- El audio: no lo oigo. Los dictados los respondí por deducción, así que no juzgo voz ni pronunciación.
- Si palabras sin ayuda como «annoiamo», «rapporto», «rubato» o «Indovinate» se enseñaron antes; no las conté en B1.
- La calidad de «Corregir con IA» en «Ahora tú».
- Los repasos finales completos, y todas las tarjetas de palabras una por una: vi la lista completa de u37, u75 y u93.
- Las reglas de italiano las juzgué de memoria, sin consultar un diccionario.

**Nota de método:** además de la cabecera de `navegar.py`, leí el resto de ese archivo (solo maneja el navegador). No leí código de la app, historial ni otros informes.
