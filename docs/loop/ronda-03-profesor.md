# Ronda 3 · Informe del profesor

**Quién evalúa:** una IA en el papel de profesor de italiano, no un hablante nativo. Lo que digo del italiano es un juicio experto simulado.

**Recorrido:** 23 de diciembre de 2026, de 14:18 a 15:06, con un corte de conexión en medio. Modo de prueba, 375 × 812, `http://localhost:4319/`. Lecciones u37, u56, u58, u75 y u93: regla, ejercicios de la regla, práctica, «Ahora tú» y prueba. Capturas en `docs/loop/capturas/ronda-03/profesor/`.

## Medidas

| Lección | B3 claridad | C1 produce | C2 orden | Razón breve |
|---|---|---|---|---|
| u37 saludos | 4 | 5 | 4 | Tabla clara por situación; «Ahora tú» es una situación real. La regla no cubre «auguri» ni «complimenti», y la prueba pide «state» sin haberlo mostrado. |
| u56 reflexivos | 5 | 4 | 5 | Contraste me→mi, nos→ci impecable. «Ahora tú» pide «con «mi»», pero deja pasar un texto sin «mi». |
| u58 passato prossimo | 5 | 4 | 4 | Regla corta y completa. «Ahora tú» deja pasar un texto en presente, y el pasado de la pista puede ser falso (G1). |
| u75 participios irregulares | 4 | 4 | 3 | Parejas claras, pero sin agrupar por parecido. Varias frases exigen estructuras que la lección no enseña. |
| u93 situar | 4 | 4 | 4 | «de» → «a» muy claro. Algunas frases dependen de otra dificultad («apparsa»). |
| **Promedio / mínimo** | **4,4 / 4** | **4,2 / 4** | **4,0 / 3** | |

- **B1: 7.** u37 prueba, «¿Cómo están hoy?» (*state*). u75: «Le he pedido que venga» (*di venire*), «¿Cerraste la puerta con llave?» (*a chiave*), «Acabo de leer este libro» (*appena*), «Pedí prestados dos libros» (glosa «prestito», pero no *prendere in prestito*). u93: «Una chica apareció frente a mí» (*apparsa*), «Miren hacia delante» (espera *davanti a voi*). Límite: entré directo a cada lección; alguna de estas formas podría venir de una lección anterior que no vi.
- **B4: 4 en la app.** Participios inventados (G1, cuento la causa una vez), «di la» → «della» tras «di fronte» (I5), «scala» como falso amigo (M1) y «Conocí a una chica» = «Ho incontrato» (M2). Aparte, 1 de la IA externa: llama calco a «A dopo».

## Graves (1)

### G1 · «Ahora tú» enseña participios que no existen
- **Pantallas:** u58 y u75, «Ahora tú», aviso «Fíjate en esto».
- **Cita:** «Escribiste «rispondido»: se dice «rispondito». En italiano el participio lleva «t», no «d».»
- **Alcance:** 13 de 13 formas en -ido probadas. u75: rispondito, chiedito, prendito, decidito, spendito, leggito, mettito, chiudito, perdito. u58: vendito, bevito, ricevito, comito. Lo correcto es risposto, chiesto, preso, deciso, speso, letto, messo, chiuso, perso (o perduto), venduto, bevuto, ricevuto; «comer» es *mangiare*.
- **Por qué importa:** es falso, sale en la lección que enseña esos participios y responde al error más típico del hispanohablante. «Ha vendido» es el ejemplo de error de la propia u58. Si el alumno obedece y escribe «rispondito», la app le dice entonces «se dice «risposto»».
- **Es de la app,** no de la IA. En los ejercicios y en la prueba la misma falta se explica bien («Se dice «letto»», «Se dice «venduto»»).
- **Propuesta:** antes de cambiar «d» por «t», buscar el participio real del verbo; si no se conoce, decir solo que esa forma no existe.
- **Captura:** `u75-rispondito.png`. Repetido en 13 frases.

## Importantes (6)

### I1 · La prueba rechaza «A dopo» y remite a un botón que no está
- **Pantalla:** u37, prueba, «hasta luego (al despedirse)».
- **Cita:** «Dijiste A dopo / Se dice arrivederci». Y al abrir «¿Por qué?»: «Si crees que está bien, usa «Mi versión también es correcta»». Ese botón no aparece en la pantalla.
- **Por qué importa:** «a dopo» es una traducción normal de «hasta luego». El rechazo cuenta para la nota; saqué 9 de 12 y no aprobé.
- **Reparto:** de la app, no tener la variante y anunciar un botón ausente. De la IA externa, decir «Calco del español 'hasta luego'», que es falso.
- **Propuesta:** aceptar «a dopo», «a presto» y «ci vediamo», o pedir «adiós (formal)»; mostrar el comodín también en palabras sueltas.
- **Captura:** `u37-a-dopo-porque.png`. 2 de 2.

### I2 · Explicación equivocada para «Ciao, Marco. Come stai?»
- **Pantalla:** u37, práctica, dictado con hueco.
- **Cita:** «Trato: «ciao» es de confianza (tú). Con usted se usa otro saludo.»
- **Por qué importa:** la frase es de tú («Come stai?»), así que «ciao» sería correcto. El fallo es solo que el audio decía «Buonasera». La explicación contradice la regla de la lección.
- **Por qué no es grave:** la afirmación suelta es verdadera; lo falso es aplicarla a esta frase.
- **Propuesta:** en dictados decir «se oye «buonasera»» y reservar el aviso de trato para frases de usted.
- **Captura:** `u37-ciao-marco-2.png`. 2 de 2; con «Ciao a tutti» salió el mismo aviso.

### I3 · Rechaza el sujeto «Lei», que es correcto
- **Pantalla:** u56, ejercicio 6 de la regla, «Se despierta a mediodía».
- **Cita:** a «Lei si sveglia a mezzogiorno.» responde «Todavía no. Pista: «Si sveglia a mezzogiorno»».
- **Por qué importa:** el alumno usó bien el reflexivo y pierde el primer intento. Es incoherente: «Lui si sveglia…» y, en u93, «Lei vive accanto a me» sí se aceptaron.
- **Reparto:** la app no acepta por sí sola el sujeto añadido y depende de la IA.
- **Propuesta:** tratar el pronombre sujeto como opcional cuando el español no lo fija.
- **Captura:** `u56-lei-rechazado.png`. 3 de 3, dos con «a mezzogiorno» y una con «alle dodici».

### I4 · «Reconozco muy pocas palabras» ante una frase casi toda italiana
- **Pantalla:** u56, «Ahora tú».
- **Cita:** a «Mi lavo la cara e mi vestisco alle otto.» responde «Reconozco muy pocas palabras en italiano. Revisa cómo están escritas: si no, este paso no cuenta.»
- **Por qué importa:** solo fallan 2 de 9 palabras («cara», «vestisco»), ambas típicas del español. No dice cuáles son y no avanza, tampoco al insistir. Con uno solo de los dos errores pasa sin ningún aviso.
- **Propuesta:** señalar las palabras no reconocidas y dejar seguir.
- **Captura:** `u56-pocas-palabras.png`. 2 de 2.

### I5 · Dos avisos que se contradicen: «di fronte a» y «della»
- **Pantalla:** u93, «Ahora tú».
- **Cita:** a «Casa mia è di fronte di la scuola.» responde «se dice «di fronte a»» y también «Escribiste «di la»: se dice «della»».
- **Por qué importa:** seguir el segundo aviso lleva a «di fronte della scuola», el error que la lección combate. Lo correcto es «alla».
- **Propuesta:** si hay aviso de preposición, dar solo la forma final: «di fronte alla».
- **Captura:** `u93-della.png`. 3 de 3 frases, también con «accanto di il» → «del».

### I6 · u75 exige estructuras que la lección no enseña
- **Pantallas:** ejercicio 2 de la regla y práctica 12 y 14.
- **Cita:** «Le he pedido que venga.» sin ayuda; la pista es «Le ho chiesto __ ______».
- **Por qué importa:** el participio puede estar bien y aun así se pierde el primer intento por «di venire» o «ho appena», que no se muestran ni se glosan. Mezcla dos dificultades en el segundo ejercicio.
- **Propuesta:** glosar «chiedere di + verbo», «appena» y «a chiave», o cambiar las frases.
- **Capturas:** `u75-que-venga2.png`, `u75-chiave.png`, `u75-acabo.png`. Tres frases.

## Menores
- **M1 · u93, palabras:** «Falso amigo: Parece «escala», pero es la escalera». *Scala* también significa escala.
- **M2 · u58, práctica 13:** «Conocí a una chica estadounidense» = «Ho incontrato…». Lo natural es «Ho conosciuto». Captura `u58-conoci.png`.
- **M3 · u58, práctica:** a «ricevito» y a «bevito» responde «Empieza con «r» y tiene 8 letras» / «Empieza con «b» y tiene 6 letras»: lo escrito ya cumple eso, la pista no ayuda.
- **M4 · Varias:** en «Tu error» a veces solo repite la diferencia: «La frase guardada dice «ci», no «nos»». El motivo está escondido en «¿Por qué?».
- **M5 · Prueba:** ofrece «Aceptarla igual: mi versión también es correcta» tras errores claros de la lección («come te vesti», «Buonanotte… Come sta?», «Scusa» por «Scusi»).
- **M6 · u56, prueba 8:** pide «(ustedes = voi)» y da por correcto «A che ora si alzano?», sin mencionar «vi alzate».
- **M7 · «Ahora tú»:** no avisa si falta lo pedido («Ieri mangio la pizza e studio.» en u58; «Io lavo i denti e ci alziamo» en u56).
- **M8 · u37, práctica 4:** al fallar «prego» muestra la regla de «buonasera», que no viene al caso.
- **M9 · u56:** «¿No te sientes humillada?» y «¿No te sientes tonta ahora?» son frases poco útiles y desagradables para A1.
- **M10 · u58, «Ahora tú»:** pide algo que «comiste, compraste o viste» y el modelo empieza con «Ieri ho lavorato».

## Servicio de IA externo
- Acierta en la mayoría de las variantes que aprobó, con motivos verdaderos.
- Falso: «Calco del español» para «A dopo» (2 de 2).
- Lento a veces: mientras responde, la pantalla ya dice «No es así» en rojo ante frases correctas. Pasó con «Salve, oggi come sta?», «Oggi come ti senti?», «Ho scordato il libro a casa» y «Sono rimasto a casa tutta la giornata». Hubo un corte de conexión cerca de esas horas, así que no lo cuento como fallo. «Oggi come ti senti?» se aceptó al repetirla.

## Versiones correctas probadas

| Lección | Pedido | Escribí | Respuesta de la app |
|---|---|---|---|
| u37 | ¿Cómo está usted hoy? | Salve, oggi come sta? | Rechazada; IA pendiente |
| u37 | ¿Cómo estás hoy? | Buongiorno, oggi come stai? | Aceptada (IA) |
| u37 | Adiós y buena suerte | Buona fortuna e arrivederci | Aceptada |
| u37 | De nada, Anna | Di niente, Anna | Aceptada |
| u37 | Disculpa, Marco | Scusami | Aceptada (2.º intento) |
| u37 | Me voy a dormir… | Vado a letto, buonanotte | Aceptada |
| u37 | hasta luego | A dopo | **Rechazada, 2 de 2** |
| u37 | felicitaciones por una fiesta | Tanti auguri | Aceptada (IA) |
| u37 | felicitaciones por un logro | Congratulazioni | Aceptada |
| u37 | De nada, señora | Si figuri / Non c'è di che | Aceptadas |
| u37 | ¿dónde está el baño? | Scusa, dove si trova il bagno? | Aceptada |
| u37 | ¡Hola, John! ¿Cómo estás? | Ciao John, come va? | Cuenta como acierto |
| u37 | Solo estoy mirando | Do solo un'occhiata, grazie | Cuenta como acierto |
| u37 | ¿quién es esta señora? | Mi scusi, questa signora chi è? | Cuenta como acierto |
| u37 | ¿cómo se llama usted? | Buongiorno, qual è il Suo nome? | Rechazada la 1.ª vez, aceptada la 2.ª |
| u56 | Él se levanta temprano | Si alza di buon'ora | Aceptada (2.º intento) |
| u56 | ¿Cómo te sientes hoy? | Oggi come ti senti? | 1.ª vez rechazada con IA pendiente; 2.ª aceptada |
| u56 | Se despierta a mediodía | Lei si sveglia a mezzogiorno / alle dodici | **Rechazadas, 3 de 3** |
| u56 | Se despierta a mediodía | Lui si sveglia a mezzogiorno | Aceptada (IA) |
| u56 | Aquí nos aburrimos sin ti | Qua ci annoiamo senza di te! | Aceptada |
| u56 | ¿No te sientes humillada? | Tu non ti senti umiliata? | Aceptada |
| u56 | Normalmente me levanto… | Normalmente mi alzo alle otto | Aceptada |
| u56 | ¿se despiertan temprano? | Vi svegliate di buon'ora? | Cuenta como acierto |
| u56 | se afeita la barba / a diario | si fa la barba / ogni giorno | Aceptadas |
| u56 | Carol se levanta temprano… | Ogni mattina Carol si alza presto | Cuenta como acierto |
| u56 | ¿No te sientes tonta ahora? | Adesso non ti senti una sciocca? | Cuenta como acierto |
| u58 | Recibí un mensaje | Mi è arrivato un messaggio | Aceptada (IA) |
| u58 | He entendido mi error | Ho capito il mio sbaglio | Aceptada (2.º intento) |
| u58 | Olvidé el libro en casa | Ho scordato il libro a casa | Rechazada; IA pendiente |
| u58 | Hemos pedido la comida | Abbiamo ordinato da mangiare | Aceptada |
| u58 | Compró un auto nuevo | Lei ha comprato una macchina nuova | Cuenta como acierto |
| u58 | El tren atravesó un túnel | Il treno è passato in una galleria | Rechazada; IA pendiente (versión libre) |
| u58 | Te mandé un e-mail | Ti ho inviato una mail | Aceptada |
| u58 | cabellos grises | capelli bianchi | Aceptada |
| u58 | Estuve todo el día trabajando… | Tutto il giorno ho lavorato in fattoria | Cuenta como acierto |
| u75 | Le he pedido que venga | Gli ho chiesto di venire | Aceptada (2.º intento) |
| u75 | Me quedé en casa todo el día | …tutta la giornata | Rechazada; IA pendiente |
| u75 | Ha puesto mucho azúcar… | Ha messo nel caffè molto zucchero | Rechazada, con «Mi orden también es correcto» |
| u75 | Acabo de leer este libro | Ho appena finito di leggere… | Aceptada (2.º intento) |
| u75 | He obtenido mi licencia | Ho preso la patente! | Aceptada |
| u75 | ¿Cuánto dinero gastaste ayer? | Ieri quanto hai speso? | Cuenta como acierto |
| u75 | Pedí prestados dos libros | Ho chiesto in prestito due libri | Rechazada en la prueba, con comodín (1 vez) |
| u75 | sus cuentos | i suoi racconti | Aceptada |
| u93 | Vive al lado mío | Lei vive accanto a me | Aceptada (IA) |
| u93 | Estaba sentada al lado de ella | Sedevo accanto a lei | Rechazada en 1.er intento (1 vez) |
| u93 | Yo estaba sentado al lado de ella | Ero seduto vicino a lei | Aceptada |
| u93 | Hay una plaza al final… | In fondo alla via c'è una piazza | Aceptada (IA) |
| u93 | Miren hacia delante | Guardate avanti, per favore | Aceptada (IA) |
| u93 | Una chica apareció… | Davanti a me è apparsa una ragazza | Aceptada (IA, 2.º intento) |
| u93 | El bar está enfrente del cine | Il bar è davanti al cinema | Cuenta como acierto |
| u93 | El bus se detiene… | L'autobus si ferma davanti alla mia casa | Aceptada |

## Qué está bien
- Reglas cortas, con tabla, contraste y un par «No digas / Di» muy claro.
- Acepta muchas variantes reales, y en la prueba «Lo de la lección está bien» no castiga lo que la lección no enseña.
- Explicaciones de ejercicio muy buenas: «terminaste en «-ido», como en español. En italiano es «-uto»», «Es justo lo de esta lección: del español sale «te», pero en italiano es «ti»», «En italiano «a» y «la» se juntan».
- «Ahora tú» de u37 detecta sin IA el «stai» con la profesora y el «Buonanotte» para saludar.
- Declara con honestidad que la IA no es un nativo y que se equivoca.

## Qué no pude comprobar
- El audio: no oigo. Los dictados los respondí a ciegas; no juzgo voz ni pronunciación.
- Si las palabras sin glosa (annoiarsi, portare, dimenticare, attraversare, rubare) se enseñaron en lecciones anteriores. No las conté en B1.
- Un posible cruce visto una sola vez: en u56, tras corregir «se» por «si», la IA mostró «Error: «se» → «si»» bajo la frase ya correcta. No se repitió en un segundo intento igual.
- «Ho chiesto in prestito» y «Sedevo accanto a lei» se probaron una sola vez; no las cuento como hallazgo.
- No completé los repasos finales de u56, u58, u75 y u93, ni sus últimos uno o dos ejercicios de práctica. En las pruebas de u58, u75 y u93 respondí a propósito con texto sin sentido algunos ítems para avanzar, así que esas notas finales no significan nada. No probé el resto de los pasos (lectura, palabras) más que por encima.
