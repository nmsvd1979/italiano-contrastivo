# Ronda 14 · Profesor

**Quién escribe:** soy una IA con el papel de profesor de italiano para hispanohablantes. No soy hablante nativo ni un alumno real. Mis juicios sobre el italiano son de una IA y no equivalen a una revisión nativa.

**Lecciones sorteadas:** u35, u112, u113, u24, u60, u109, u103 y u114.
**Fecha:** 2026-12-25. App compilada en `http://localhost:4317/`, modo de prueba, perfil vacío, 375 × 812.

## Resumen

| | Cuenta |
|---|---|
| Graves | 1 |
| Importantes | 11 |
| Menores | 12 |

La app corrige bien la gran mayoría de lo que escribí. El error central de cada lección («me chiamo», «porque», «cuando», «aprano», «dare una passeggiata», «quando sia») se rechaza casi siempre con una explicación corta y verdadera. Los problemas se concentran en u103 (cuánto se tarda) y en lo que va después de «quando» (u113 y u114).

## Medidas

| Medida | Valor |
|---|---|
| B1 · Pide algo no enseñado ni glosado | 1 (u113, dictado con «sbadigliando») |
| B2 · No se sabe qué se pide | 2 (u35: «la entrada» sin contexto; u35: pista de «tè») |
| B3 · Claridad de la explicación | promedio 4,25; la más baja, u103 con 3 |
| B4 · Errores de italiano o traducción | 2 (menores 9 y 10) |
| C1 · Produce sin copiar | promedio 3,6; las más bajas, u113, u24 y u109 con 3 |
| C2 · Orden de entender a usar | promedio 4,1; la más baja, 4 |

B4 cuenta solo frases y traducciones. Las explicaciones falsas van en los hallazgos.

| Lección | B3 | C1 | C2 | Motivo de la nota |
|---|---|---|---|---|
| u35 bar | 4 | 4 | 4 | Tabla clara; parte de la prueba son palabras sueltas |
| u112 órdenes a varios | 5 | 4 | 4 | Una sola idea y buen contraste con «ustedes» |
| u113 perché, quando, per | 4 | 3 | 4 | La prueba da por buena la mitad del contenido mal hecha (I3) |
| u24 la ciudad | 4 | 3 | 4 | Vocabulario: casi la mitad de la prueba son palabras sueltas |
| u60 mi chiamo | 5 | 4 | 5 | Corta, con ejemplo y contraste |
| u109 colocaciones | 5 | 3 | 4 | «Rendersi conto» casi no se produce (I11) |
| u103 ci | 3 | 4 | 4 | Junta «ci» de lugar, «ci vuole», «ci metto» y «me ne vado» |
| u114 quando + futuro | 4 | 4 | 4 | Clara, salvo cuándo vale el presente (I5) |

## Grave

### G1 · u103: dice que la forma de usted es la de tú
- **Consigna (prueba):** «No piense demasiado en eso. (usted = Lei)»
- **Escribí:** `Non ci pensa troppo.`
- **La app:** «Conjugación de «pensare» (pensar): «pensa» es la forma de él o ella, y también usted (lui / lei / Lei); aquí va la de tú (tu): «pensi».»
- **Por qué es grave:** es falso y contradice la consigna. «Pensi» es aquí el imperativo de Lei. Quien se lo crea usará la forma de tú para tratar de usted («non ci credi» en vez de «non ci creda»).
- **Confirmado:** tres veces. Captura `u103-pensi-tu.png`.
- **Propuesta:** si la consigna es de usted y hay mandato, explicar «para pedirle algo a alguien de usted, «pensare» cambia a «pensi»». No nombrar nunca «tú» cuando la consigna dice Lei.

## Importantes

### I1 · u103: el error central se explica con otra causa
- **Consigna:** «Se necesitan tres días para terminar el trabajo.» → `Ci vuole tre giorni per finire il lavoro.`
- **La app:** «Conjugación de «volere» (querer): «vuole» es la forma de él o ella, y también usted…; aquí va la de ellos (loro): «vogliono».»
- **Problema:** es el «No digas» de la lección, y la explicación no dice que «tre giorni» es plural. Habla de querer y de usted. La regla correcta aparece solo al abrir «¿Por qué?».
- **También:** «¿Cuánto se tardará en terminar el trabajo?» → `Quanto si tarderà a finire il lavoro?` → «Pronombre: aquí va «ci», no «si»». Se lee como si bastara cambiar «si» por «ci»; el fallo es usar «tardare».
- **Confirmado:** el primero con «tre giorni» (tres veces), «venti minuti» y «quanti giorni»; el segundo, dos veces. Captura `u103-ci-vuole-tre-giorni.png`.
- **Propuesta:** usar los textos que «Ahora tú» ya muestra bien: «Son varios minutos u horas: «ci vogliono»» y «Lo que se tarda es «ci vuole» o «ci vogliono»».

### I2 · u103: la respuesta mostrada no es la que explica
- **Consigna:** «Para ir a Milán tardo una hora y media.» → `Per andare a Milano tardo un'ora e mezza.`
- **La app:** «Se dice: Per andare a Milano **impiego** un'ora e mezza.» y debajo «se dice «**ci metto**»».
- **Problema:** «impiego» no aparece en la regla ni en la tabla. El alumno ve dos respuestas distintas y la destacada no es la de la lección.
- **Igual con:** «¿Cuánto se tarda de aquí a la estación?» → `Quanto si tarda da qui alla stazione?` → muestra «ci si mette» y explica «ci vuole».
- **Confirmado:** cuatro veces con «tardo» y dos con «si tarda». Captura `u103-tardo-impiego.png`.
- **Propuesta:** si el error es el de la lección, mostrar siempre la frase principal guardada, no la variante más parecida.

### I3 · u113: la prueba da por bueno lo que la lección enseña a evitar
- **Consignas y respuestas:**
  - «Dale esta carta cuando venga. (a ella)» → `Dalle questa lettera quando venga.`
  - «No fumen cuando estén de servicio.» → `Non fumate quando siate in servizio.`
  - «No tengo tiempo para comer ahora.» → `Non ho tempo per mangio adesso.`
- **La app:** «Lo de la lección está bien. Cuenta como acierto, pero el resto de la frase tiene un error».
- **Problema:** la lección enseña «después de «quando» va el indicativo, no el subjuntivo» y «per + infinitivo». Son errores de la lección, no del resto. La causa sí se explica bien.
- **Confirmado:** dos o más veces cada una. Captura `u113-quando-venga.png`.
- **Propuesta:** que en u113 no sumen el subjuntivo tras «quando» ni el verbo conjugado tras «per».

### I4 · u113: marca como error el futuro tras «quando»
- **Consigna:** «Quítate el sombrero cuando entres.» → `Togliti il cappello quando entrerai.`
- **La app:** cuenta el acierto, pero con error: «Tiempo verbal: «entrerai» es futuro de «entrare»; aquí va presente: «entri»».
- **Problema:** la frase es correcta. La propia lección dice «Para el futuro también sirve el futuro: quando arriverò», y en la misma prueba acepta «quando verrà». Además es lo que u114 enseña después.
- **Confirmado:** tres veces. Captura `u113-quando-entrerai.png`.
- **Propuesta:** aceptar presente y futuro tras «quando» en todas las frases de u113 con valor futuro.

### I5 · u114: el presente tras «quando» a veces vale y a veces no
- **Rechaza** con «aquí va futuro»: `Quando venite da noi, portate le foto.`, `Quando può, il dottore ti chiamerà.`, `Quando vedo Marta, le do il tuo regalo.` y, una sola vez, `Quando fa caldo, andremo al mare.`
- **Acepta** con «También se dice así»: `Quando viene a trovarci, la nonna porterà i dolci.`, `Quando vedete Paolo, ditegli di chiamarmi.`, `Quando finisco il lavoro, vado a casa.`
- **Problema:** la lección dice «También es correcto: quando arrivo (presente)» y otras explicaciones dicen «el presente o el futuro». La primera y la tercera frase rechazadas son italiano corriente. No hay forma de deducir el criterio.
- **Confirmado:** «venite» y «può», tres veces; «vedo», dos. Capturas `u114-quando-venite.png` y `u114-quando-puo.png`.
- **Propuesta:** un solo criterio. Por ejemplo: aceptar el presente y añadir «en esta lección practicas el futuro».

### I6 · u24: rechaza la traducción literal correcta
- **Consigna («Prueba la regla»):** «¿Qué haces después de clase?» → `Cosa fai dopo la lezione?`
- **La app:** no la acepta en ningún intento. Con `Che fai dopo la lezione?` dijo «Terminación: «lezioni», no «lezione»».
- **Problema:** «dopo la lezione» es correcto y es lo más cercano a la consigna. La explicación señala un error que no existe.
- **Confirmado:** tres recorridos.
- **Propuesta:** aceptar «dopo la lezione», o cambiar la consigna a «después de la escuela», que lleva a «dopo la scuola».

### I7 · u35: «il menu» se rechaza en un paso y se acepta en otro
- **Consigna («Prueba la regla»):** «el menú» → `il menu`
- **La app:** «Falta el acento: se escribe «menù», no «menu»».
- **Problema:** hasta donde sé, el italiano admite «menu» y «menù» (conviene comprobarlo en un diccionario). La prueba de la misma lección acepta `Non è nel menu` y `Cosa c'è nel menu?` con «También se dice así».
- **Confirmado:** dos veces.
- **Propuesta:** aceptar «il menu» y avisar que la lección usa «menù».

### I8 · u112: niega que una forma de voi sea de voi
- **Consignas:** «Por favor, denle de comer al perro todos los días.» → `Per favore, dategli da mangiare al cane ogni giorno.` y «¡Escuchen todos!» → `Ascoltatemi tutti!`
- **La app:** «la de ustedes / vosotros (voi) de «dare» (dar) es «date», no «dategli»» y «es «ascoltate», no «ascoltatemi»».
- **Problema:** «dategli» y «ascoltatemi» son el mandato de voi con un pronombre pegado, como «leggetelo» y «comportatevi», que la lección usa. Se puede discutir la frase («gli» repite «al cane»; «mi» añade «me»), pero la causa dada es falsa y toca lo que se está enseñando.
- **Confirmado:** cuatro y tres veces. Capturas `u112-dategli.png` y `u112-ascoltatemi.png`.
- **Propuesta:** reconocer el pronombre pegado: «el verbo está bien; aquí sobra «gli», porque ya dices «al cane»».

### I9 · u112: causa falsa para «da mangiare»
- **Consigna:** «Por favor, denle de comer al perro todos los días.» → `Per favore, date di mangiare al cane ogni giorno.`
- **La app:** «Preposición: el punto de partida va con «da»: «da mangiare»».
- **Problema:** la corrección es buena, pero aquí no hay ningún punto de partida.
- **Confirmado:** dos veces.
- **Propuesta:** «Dar de comer es «dare da mangiare»; igual «qualcosa da bere»».

### I10 · u103: rechaza lo que la lección da por correcto
- **Consigna:** «No piense demasiado en eso. (usted = Lei)» → `Non pensi troppo a questo.`
- **La app:** «Tu versión es distinta… La app no sabe si tu versión es correcta».
- **Problema:** la «Explicación completa» de u103 dice «También es correcto: … penso a questo». Cuando la IA externa contestó, también la dio por mala.
- **Confirmado:** dos veces.
- **Propuesta:** guardar «Non pensi troppo a questo / a quello» como variante.

### I11 · u109: «rendersi conto» da nombre a la lección y casi no se practica
- **Lo que vi:** no aparece en los 6 ejercicios de «Prueba la regla» ni en los 15 de una práctica completa. En la prueba sale en un solo ejercicio de uno de los dos juegos de preguntas; el otro no lo pide. «Ahora tú» pide un paseo y tener cuidado.
- **Problema:** se puede aprobar sin haberlo escrito nunca. En «Ahora tú» escribí `Mi sono dato conto che il pavimento è bagnato` y la app no lo señaló (probado una vez), aunque es el primer error típico que la lección declara.
- **Confirmado:** una práctica entera y parte de otra, y más de quince pruebas. Pueden existir ejercicios que no me tocaron.
- **Propuesta:** dos o tres ejercicios de «mi rendo conto» y «mi sono reso conto» en la práctica, uno en cada juego de la prueba, y detectar «dato conto».

## Menores

1. **u35, pista de «tè».** Con `te` o `té` dice «Es una palabra muy corta, de una o dos letras», y ya se escribieron dos. Con «città» la pista sí habla del acento.
2. **u35, «la entrada».** Sin contexto, `l'entrata` es lo natural. Bastaría «la entrada (en un menú)».
3. **Variantes correctas que la app no conoce.** Lo dice con honestidad y ofrece el comodín: `Fate attenzione a non lasciar cadere la bottiglia`, `Per favore, attendete mezz'ora`, `Prendete almeno due bicchieri di latte al giorno`. `State attenti a quello che dice` se acepta en un juego de preguntas y no en el otro.
4. **Errores típicos sin detectar**, que cuentan con «puede ser otra forma correcta»: `Mi robot si chiama Multi`, `Sto alla stazione`, `Lui sta in ospedale`, `Scusa, dove il bar?`, `Dagli` por «dalle» (a ella), `Quando farà calore`.
5. **u103, `Non pensi ci troppo`.** Es el error que la lección declara («Penso ci ogni giorno»). Se rechaza, pero sin reconocerlo.
6. **u113 y u114, explicación circular:** ««venga» es como «venga» en «cuando venga»».
7. **u113, `para mangiare`.** La explicación habla sobre todo de «porque» y «por qué», y dice «como viste en A1» dentro de A1.
8. **u113, dictado con «sbadigliando»** (bostezando), sin ayuda, en una lección de A1.
9. **u109, modelo «Devi fare attenzione a nuotare in mare».** Suena poco natural para «al nadar»; mejor «quando nuoti in mare». Que lo confirme un nativo.
10. **u24, «Sabrina se va al hotel» = «Sabrina va in albergo».** «Se va» sería «se ne va»; mejor «Sabrina va al hotel».
11. **«Ahora tú» deja pasar errores de la lección:** `quando sia grande` y `per lavoro in Italia` (u113), `Si siedano qui` (u112), `si vogliono due ore` (u103). La pantalla avisa que no revisa toda la frase.
12. **u35, ««cucchiaia» no existe en italiano».** Creo que existe con otro sentido (cucharón, pala). Visto una vez y no comprobado en diccionario.

## Lo que funciona bien

- Las explicaciones de «mi / me», «quando / cuando», «perché / porque», «fare / dare una passeggiata» y «voi / Loro» son cortas y verdaderas.
- «También se dice así. En esta lección practicas…» acepta la variante sin perder el objetivo.
- El vocabulario de u24 se corrige con precisión: falso amigo «banco», «l'» ante vocal, acento de «università».
- «Ahora tú» explica «ci vuole due ore» y «tardo» mejor que la prueba.

## Límites

- Soy una IA; nadie nativo revisó esto. No consulté diccionarios.
- Di unas 600 respuestas con intención, contando repeticiones. En los ejercicios que no traía preparados puse «boh» para ver la consigna y la respuesta.
- No escuché el audio: en los dictados solo juzgué el texto.
- No recorrí enteros los pasos «Palabras» y «Lectura».
- La IA externa dio 503 en la primera parte y contestó después. Por eso algunas respuestas cambiaron: `Vuoi una tazzina di caffè?` se rechazó primero y se aceptó luego. No lo cuento como hallazgo. Las explicaciones de esa IA tampoco se evalúan aquí.
- Los ejercicios varían entre visitas; no vi todos.
- El contexto con el que empecé mostraba títulos de commits recientes. No abrí el historial, los planes ni otros informes del loop.
