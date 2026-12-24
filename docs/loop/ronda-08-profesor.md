# Ronda 8 — informe del profesor

Fecha: 2026-12-24. **Quien evalúa es una IA en el papel de profesor de italiano: no es hablante nativo ni un alumno real.** Sirve para comparar rondas, no para afirmar que alguien aprende.

Lecciones: u27, u67, u69, u25, u26, u87, u77 y u118, en modo de prueba, a 375 × 812. En cada una: regla, ejemplos, práctica hasta el final (varias veces), «Ahora tú» y prueba (al menos dos veces).

**Resultado: 0 graves, 2 importantes, 12 menores.**

## Medidas

| Medida | Valor |
|---|---|
| B1 · Pide algo no enseñado ni glosado | 1 (u27: «dei bei capelli») |
| B2 · No se sabe qué se pide | 1 (u69: «por supuesto, naturalmente») |
| B3 · Claridad de la explicación | promedio 4,4; la más baja, 4 |
| B4 · Errores de italiano o traducción | 1 (u87: «vedute» dado por erróneo) |
| C1 · Produce sin copiar | promedio 4,0; la más baja, 4 |
| C2 · Orden de entender a usar | promedio 4,3; la más baja, 4 |

## Notas por lección

| Lección | B3 | C1 | C2 | Comentario |
|---|---|---|---|---|
| u27 El cuerpo | 4 | 4 | 4 | Buenos avisos de género y falsos amigos. La regla enseña «mi fanno male», pero se practica poco antes de pedirlo en «Ahora tú». |
| u67 Non parlare! | 5 | 4 | 5 | Regla de una frase, con contraste exacto. Falla la corrección de los verbos irregulares (I1). |
| u69 Acuerdo y duda | 4 | 4 | 4 | Clara. «Magari» queda corto: se enseña «a lo mejor», pero no se acepta por «quizás». |
| u25 Días y meses | 4 | 4 | 4 | Completa, pero carga mucho a la vez: 36 palabras, fechas y ordinales. |
| u26 Números | 5 | 4 | 4 | Tabla muy útil. Varias frases son poco útiles (el soneto, los satélites de Marte). |
| u87 L'ho vista | 4 | 4 | 4 | Regla bien explicada. El error central se explica solo como «Terminación». |
| u77 Reflexivos en pasado | 4 | 4 | 4 | El auxiliar está muy bien corregido. La concordancia aparece en la tabla, pero no en la frase de la regla. |
| u118 Bisogna | 5 | 4 | 5 | Regla corta y buen contraste. Falla la corrección de «c'è che» (I1). |

C1 no llega a 5: se escriben frases sin apoyo y hay una situación en «Ahora tú», pero con la IA caída casi nada de ese texto libre se corrige.

## Graves

Ninguno.

## Importantes

### I1. El error que la lección enseña a evitar recibe «no reconoce ningún error» y se puede dar por bueno

En la prueba, sin respuesta de la IA, la app dice: «La app no sabe si tu versión es correcta: no es la guardada y **no reconoce ningún error**». Debajo ofrece «Mi versión también es correcta».

| Lección | Pedía | Respondí |
|---|---|---|
| u67 | ¡No seas ridículo! | Non sei ridicolo! |
| u67 | No seas difícil. | Non sei difficile |
| u67 | No hagas esto. | Non fai questo |
| u67 | No digas nunca mentiras. | Non dici mai bugie |
| u118 | Hay que llenar este formulario… | C'è che compilare questo modulo… |
| u118 | Había que tomar una decisión. | C'era che prendere una decisione |
| u118 | Mañana habrá que levantarse… | Domani ci sarà che alzarsi alle sei |
| u26 | Hay diecinueve estudiantes… | Ci sono dieci e nove studenti… |

- La regla de u67 marca «Non sei pigro!» como «está mal», y la de u118, «C'è che andare a scuola». La app se contradice.
- Toqué el botón con «Non sei ridicolo!» y quedó «✓ Aceptada por ti» (captura `u67-comodin2`).
- Variante sin botón en u25: «Oggi è il uno settembre», igual al «No digas» de la regla, recibe «La app dice «primo», no «uno». La app no sabe si lo tuyo también vale».
- También en la práctica de u67: al elegir «Non dici troppo» responde «no sabe si lo tuyo también vale».
- Con verbos regulares funciona bien: «Non apri la finestra» y «Non parli in classe» reciben la regla correcta.

**Propuesta:** reconocer sin IA el error típico de cada lección en todas sus formas: «non» + sei, fai, dici, vai…; «c'è / c'era / ci sarà che» + infinitivo; «il uno» + mes; números separados con «e». En esos casos, dar la regla y no ofrecer el botón.

### I2. «Lo de la lección está bien» deja pasar en verde errores de la propia lección o muy básicos

La app marca ✓, cuenta el acierto y dice: «El resto no es como la frase guardada: puede ser otra forma correcta o un error que la app no reconoce».

| Lección | Respondí | Debía ser |
|---|---|---|
| u77 | Lei si è alzato tardi | alzata |
| u77 | Ci siamo divertito ieri sera | divertiti |
| u87 | Gli hai fermati / Gli ha fermati | Li |
| u87 | Li avete trovate (¿Las encontraron?) | Le |
| u118 | Bisognava di prendere una decisione | sin «di» |
| u118 | Bisogna che lavarsi le mani… | sin «che» |
| u27 | Le tue mani sono puliti? | pulite |
| u26 | Helen è diciassette anni | ha |
| u26 | In un minuto c'è sessanta secondi | ci sono (en otra frase sí lo explicó) |

- En u77 completé la lección dos veces (8/8 y 7/8) con tres errores de concordancia, sin que se explicara ninguno. La lección siguiente trata justo esa concordancia.
- En u87, pronombre y participio son el tema: «Li avete trovate» es el error de la lección.
- La app sí conoce parte de esto. En dictado corrigió «Si è svegliato» («Concuerda en género y número…») y «Gli ho trovati» («aquí va «li», no «gli»»).
- En u69, «Siete di accordo?» también suma como acierto, aunque es el «No digas» de la regla; ahí al menos se explica.

**Propuesta:** usar en la prueba las explicaciones que ya existen en el dictado. En u87, exigir también el pronombre; en u118, que tras «bisogna» venga el infinitivo. Si el error es el «No digas» de la lección, no sumar. Para lo demás, mantener el acierto, pero decir cuál es el error.

## Menores

1. **u87, explicación corta.** «Li abbiamo visto» recibe solo «Terminación: «visti», no «visto»». El motivo (copia a «li») está un toque más allá, en «¿Por qué?». Propuesta: ponerlo en la misma línea.
2. **u77, corrección fuera de tema.** «Mi ho sbagliato» recibe «Se dice: Ho sbagliato. Sobra «mi»». Es correcto, pero la lección practica «Mi sono sbagliato».
3. **u87, respuestas válidas no aceptadas.** «Mi sono incontrato con lei un'ora fa» queda como desconocida. «Le avete vedute» se corrige a «viste», aunque «veduto» existe (poco usado).
4. **u69, sinónimos.** Para «por supuesto, naturalmente», «certo» se rechaza sin botón de rescate, aunque la misma prueba traduce «¡Por supuesto que…!» con «Certo che…». «Magari lei viene» tampoco se reconoce para «Quizás ella viene».
5. **Mensaje contradictorio en dictados.** «La app no sabe si lo tuyo también vale» aparece junto a «No coincide con lo que se dijo». En un dictado, otra palabra está mal.
6. **u25, mayúsculas.** «Piove tanto a Giugno» y «Sono a Boston da Ottobre» reciben «¡Correcto!» sin aviso, aunque la regla dice que van con minúscula.
7. **«Frases que no viste en la práctica» no siempre se cumple.** Tras suspender u67, la práctica trajo «¡No seas ridículo!», «No seas difícil» y «No llegues tarde», y una prueba posterior las repitió.
8. **La práctica repetida promete más de lo que da.** Anuncia «escribes la frase entera», pero en las repeticiones de u25, u26, u27, u77 y u118 no hubo ningún «Escribe en italiano» (sí dictados). En la primera pasada de u27, u67, u69 y u25 sí los hubo.
9. **u118, matiz ausente.** La tabla iguala «no hay que» con «non bisogna». «No hay que pagar» en el sentido de «no hace falta» es «non c'è bisogno di pagare».
10. **u87, «error típico» poco creíble.** «L'ho viste una settimana fa» no es lo que diría un hispanohablante; lo típico es «L'ho visto».
11. **u27, frase por encima de lo enseñado.** «Tengo el pelo bonito» tiene como modelo «Ho dei bei capelli»; «dei bei» no se explica en la lección. Atenuante: acepta «Ho i capelli belli».
12. **u67, «voi» sin explicar.** La lectura abre con «fate attenzione e non parlate!», pero la regla y la explicación solo tratan «tú». Propuesta: una línea que diga que con «voi» es «non parlate».

## Lo que funciona

- Las reglas son cortas, con tabla, contraste con el español y un «No digas / Di» claro.
- El auxiliar de los reflexivos está muy bien corregido: «con «si» (verbo reflexivo) el pasado se forma con «essere», no con «avere»».
- Acepta muchas alternativas: «Non arrivare in ritardo», «Occorre lavarsi…», «Li ha arrestati», «La spalla destra mi fa male», «Tom ha mal di denti», «Hai le mani pulite?».
- Buenas explicaciones: «quanti diti» → «le dita»; «larghe» como falso amigo; «tercera» y «sentato» como palabras del español; «c'è» con plural.
- El segundo intento con pista ayuda y dice con claridad que la nota cuenta el primero.
- Lo fallado vuelve al final y la lección se retoma donde quedó.

## Límites

- **La IA de la app no respondió en todo el recorrido** (error 503: «La IA no respondió ahora»). I1 e I2 describen la app sin esa ayuda; no sé qué diría con ella.
- No escuché el audio: los dictados se juzgan solo por el texto.
- La primera pasada usó respuestas de relleno para ver los ejercicios; las respuestas pensadas vinieron en las siguientes. Por eso casi todas las prácticas se juzgaron repetidas, y la app cambia las preguntas al repetir.
- Del paso «Palabras» vi la lista de seis lecciones (no la de u26; u67 no tiene ese paso), sin hacer sus ejercicios.
- Leí los textos del paso «Lectura» (u67, u25 y u26), sin responder sus preguntas.
- En modo de prueba no se sabe qué vio antes la persona, así que B1 puede quedar corto o largo.
- Los hallazgos I1 e I2 se repitieron con la misma frase o con otra equivalente. De los menores, el 3 («vedute»), el 4 («certo») y el 10 se vieron una vez.
- Capturas en `docs/loop/capturas/ronda-08/profesor/`.
