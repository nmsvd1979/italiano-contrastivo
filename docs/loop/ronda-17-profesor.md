# Ronda 17 · Informe del profesor

Fecha: 2026-12-25. Lecciones sorteadas: u39, u28, u41, u05, u126, u124, u116 y u81.

**Quién escribe:** soy una IA (Claude) con el papel de profesor de italiano para hispanohablantes. No soy hablante nativo ni un alumno real. Sirvo para comparar rondas, no para afirmar que alguien aprende.

## Cómo se hizo
- App ya servida en `http://localhost:4317/`, navegador de prueba a 375 × 812, perfil nuevo y vacío, modo de prueba.
- En cada lección: portada, explicación completa, regla, ejemplos, práctica, «Ahora tú» y prueba (varias vueltas, porque las frases rotan).
- Unas 700 respuestas escritas a propósito (502 frases distintas contadas en los registros): correctas, traducciones correctas distintas de la guardada y errores típicos de hispanohablante.
- Cada grave e importante se repitió al menos dos veces; en cada uno digo cuántas.
- No leí código, planes ni informes anteriores.

## Resumen

| | Cantidad |
|---|---|
| Graves | 1 |
| Importantes | 7 |
| Menores | 14 |

La corrección es buena en general: reconoce casi todos los errores típicos probados (artículos, concordancia, «avere che», «fa due anni», «tenere» por «avere», «a/in») y acepta muchas traducciones distintas. Lo que falla se concentra en u81, u116 y u124, y casi siempre en la **explicación** del error, no en la nota.

## Medidas

| Lección | B3 claridad | C1 producción | C2 orden |
|---|---|---|---|
| u39 Molto, poco, troppo, tanto | 4 | 4 | 4 |
| u28 Los animales | 4 | 4 | 4 |
| u41 Cómo es (adjetivos) | 4 | 4 | 4 |
| u05 Ciudades y países: a / in | 5 | 4 | 4 |
| u126 Partitivo: dei, delle, del | 5 | 3 | 5 |
| u124 Trabajo y empleo | 4 | 4 | 4 |
| u116 Tuve que, tenía que | 5 | 4 | 5 |
| u81 Hace…, desde…, en… | 5 | 4 | 5 |
| **Promedio** | **4,5** (más baja 4) | **3,9** (más baja 3) | **4,4** (más baja 4) |

- **B1 = 4.** Palabras que se piden sin ayuda y que no aparecen en las listas de palabras de las lecciones anteriores:
  - u126, prueba, «Tengo pesadillas.»: «incubo» se enseña en la lección 77 y esta es la 59.
  - u126, prueba, «¿Tienes planes para mañana?»: «progetto» se enseña en la lección 125.
  - u05, práctica, «Vive en Londres.»: «Londra» va sin ayuda; en la prueba de la misma lección sí se da («Londra = Londres»).
  - u39, prueba, «Un auto pequeño ocupa poco espacio.»: se ayuda con «occupa», que es transparente, y no con «spazio» o «posto» (lecciones 117 y 100).
  - Límite: solo comparé con las listas de palabras. Pueden haber salido antes en una lectura o un ejemplo.
- **B2 = 2.** La ficha «molto = mucho» con un ejemplo que dice «muy» (menor 5) y los dos avisos cruzados de u05 (menor 7).
- **B4 = 8.** Ninguno está en las frases italianas guardadas, que me parecieron correctas. Son explicaciones, ayudas o traducciones: la regla de «migliore» (G1); «riproducono» con «qualche» (I6); «aquí va carriera» (I4); «artículo l'» (I7); «fra = entre» para «dentro de»; «così = así» para «tan»; «cattivo» que «no tiene nada que ver» con «cautivo»; y «Ya soy demasiado viejo» → «Adesso sono…» (más fiel: «Ormai sono…»).

## Grave

### G1 · u39: corrige «è migliore», que es italiano correcto, con una regla falsa
- **Consigna (prueba):** «Escribe en italiano: ¡El gato es mucho mejor!»
- **Escribí:** `Il gatto è molto migliore!` y también `È molto migliore il gatto!`
- **La app dijo:** «Cuenta como acierto, pero el resto de la frase tiene un error. Bien o bueno: «Migliore» es adjetivo y va con un sustantivo (il migliore amico); con un verbo va «meglio»: aquí va «meglio», no «migliore».»
- **Por qué es grave:** con «essere» la norma es justo «migliore» (Questo vino è migliore); «è meglio» es la forma más coloquial o impersonal. El alumno escribe bien, se le dice que está mal y se lleva una regla que le hará corregir frases buenas. No baja la nota, pero enseña algo falso.
- **Repetido:** 5 veces, en vueltas distintas. Captura `u39-il-gatto-molto-migliore-.png`.
- **Contraste externo:** una búsqueda web dio la misma norma (con «essere», «migliore»; con otros verbos, «meglio») en páginas de enseñanza, entre ellas una de la Universidad de Columbia que no pude abrir para leerla completa. No encontré la entrada de Treccani ni de la Crusca.
- **Propuesta:** aceptar «è (molto) migliore» y limitar la regla a los verbos que no son «essere» («canta meglio», no «canta migliore»).

## Importantes

### I1 · u116: no reconoce «dovevo» por «ho dovuto» cuando el modelo lleva «essere»
Es el segundo contraste central de la lección. Con «avere» lo explica muy bien («Dovevamo assumere un avvocato» → «Tiempo: aquí la acción pasó y terminó…»). Con estas frases no:

| Consigna (prueba) | Escribí | La app dijo |
|---|---|---|
| Tuve que decir la verdad. | `Dovevo dire la verità.` | «La app no sabe si tu versión es correcta… no reconoce ningún error» |
| Tuvimos que ir a pie. | `Dovevamo andare a piedi.` | Lo mismo, y en «¿Por qué?»: «También cambia «dovevo»: la app no sabe si eso vale» |
| Tuve que ir a casa a pie. | `Dovevo andare a casa a piedi.` | Lo mismo |
| Yo tenía que ir a casa a cambiarme. | `Sono dovuto andare a casa a cambiarmi.` | Lo mismo |
| Yo tuve que ir allí ayer. | `Dovevo andare lì ieri.` | «Falta «sono»» (añadirlo daría «sono dovevo andare») |

- «Dovevo dire la verità» falla aunque su modelo lleva «avere»; puede ser porque esa frase existe en la lección para «Yo tenía que decir la verdad».
- En todas ofrece «Mi versión también es correcta». Lo pulsé en la primera: «Aceptada por ti» y prueba terminada con 8/8.
- **Repetido:** la primera, 5 veces; las demás, entre 1 y 3.
- **Propuesta:** comparar el tiempo de «dovere» (imperfetto o passato prossimo) sin importar el auxiliar, dar la explicación que ya existe y no ofrecer el comodín en ese caso.

### I2 · u81: confundir «fa», «da», «per» y «tra» se explica como «sobra» o «falta» una palabra
La lección trata de elegir entre esas palabras, y ahí la explicación se queda corta o despista:

| Consigna (prueba) | Escribí | La app dijo |
|---|---|---|
| Vino aquí hace diez minutos. | `È venuto qui da dieci minuti.` | «Sobra «da».» |
| Hace dos años fui a China. | `Da due anni sono andato in Cina.` | «Sobra «da».» |
| Lo conozco desde hace un año. | `Lo conosco un anno fa.` | «Falta «da».» |
| Yo salgo dentro de diez minutos. | `Esco dieci minuti fa.` | «Falta «tra».» |
| Estuvimos juntos un año. | `Siamo stati insieme durante un anno.` | «La app no sabe si tu versión es correcta» |

- Si el alumno hace caso, escribe «È venuto qui dieci minuti» o «Lo conosco da un anno fa», que también están mal. La respuesta correcta sí se muestra, con «fa» resaltado.
- «Durante» es el error que la propia lección presenta como típico («Vado in vacanza durante due mesi») y no lo reconoce, ni en la prueba ni en «Ahora tú».
- En todas ofrece el comodín. Lo pulsé en «Lo conosco un anno fa» y terminé con 8/8.
- **Repetido:** «Sobra «da»» en 11 frases distintas, «Falta «da»» en 3, «Sobra «per»» en 4; «durante», 3 veces en la prueba.
- **Propuesta:** una explicación por pareja («da» es para lo que sigue; esto ya pasó: «dieci minuti fa»), reconocer «durante» y no ofrecer el comodín cuando cambia la expresión de tiempo.

### I3 · u124: la prueba dice que no conoce «intervista», la trampa que la lección enseña
- **Consigna (prueba):** «¿Cómo se dice en italiano? la entrevista (de trabajo o de estudio)»
- **Escribí:** `l'intervista`, `intervista`, `l'intervista di lavoro`.
- **La app dijo:** «La respuesta de la app dice «colloquio» (la entrevista), no «intervista». La app no conoce «intervista».»
- La regla de la lección dice lo contrario: «l'intervista» es la que hace un periodista. En «Ahora tú» sí lo reconoce («es justo lo que esta lección enseña a evitar»).
- Pasa algo parecido con «el oficio» → `l'ufficio`: «La app no sabe si lo tuyo también vale». Es un falso amigo clásico (ufficio = oficina).
- **Repetido:** «intervista» 6 veces; «ufficio» 3.
- **Propuesta:** usar en la prueba la misma explicación que en «Ahora tú» y añadir «ufficio = oficina».

### I4 · u124: la explicación señala una palabra equivocada
- **Consigna (prueba):** «Merezco un ascenso.»
- **Escribí:** `Merito un aumento.`
- **La app dijo:** «Se dice: Merito una promozione», y debajo: «Aquí va «carriera», que es «la carrera profesional».»
- La explicación contradice al modelo que está encima. Ascenso y aumento se enseñan juntos, así que confundirlos es probable. En la práctica, con «Merece un ascenso.», la explicación es correcta («Aquí va «promozione»»).
- **Repetido:** 3 veces, siempre igual.
- **Propuesta:** que la explicación compare con la misma frase que se muestra en «Se dice».

### I5 · u126: la prueba del partitivo se aprueba con 100 % sin usar ningún partitivo
- **Consignas (prueba):** «¿Tienes gatos?», «Tiene problemas.», «Quiero agua.», «Hay riesgos.»…
- **Escribí:** `Hai gatti?`, `Ha problemi.`, `Voglio acqua.`, `Ci sono rischi.`… en las 16 frases de las dos versiones de la prueba.
- **La app dijo:** «¡Correcto! También se dice así. En esta lección practicas «Hai dei gatti?»». Resultado: 8/8 y 8/8, «¡Lección completada!».
- Aceptarlas es justo, porque son correctas. El problema es la consigna: no pide el partitivo, y quien lo evita nunca lo demuestra. Por eso C1 queda en 3.
- **Propuesta:** pedirlo en la consigna («usa dei, degli, delle…») o poner «unos», «unas» o «algo de» en el español. Si responde sin él, darlo por bueno y pedir la otra forma.

### I6 · u28: rechaza «qualche animale» y pide un plural que sería incorrecto
- **Consigna (prueba):** «Algunos animales se reproducen en los zoológicos.»
- **Escribí:** `Qualche animale si riproduce negli zoo.`
- **La app dijo:** «No es así… «riproduce» es la forma de una sola persona, en presente; aquí va la forma de ellos (loro): «riproducono».» Con `nello zoo`: «Terminación: «animali», no «animale»».
- «Qualche» va siempre en singular. La frase es gramatical (aunque «alcuni» suene mejor aquí), y seguir el consejo da «qualche animale si riproducono». No ofrece darla por buena cuando dice «riproducono».
- **Repetido:** 4 veces.
- **Propuesta:** aceptar «qualche» + singular como variante de «alcuni» + plural o, al menos, no corregir el verbo.

### I7 · u81: llama «artículo» al pronombre y no ve el calco «incontrare con»
- **Consignas (prueba):** «Me encontré con ella hace una hora.» y «…hace tres días.»
- **Escribí:** `Ho incontrato con lei un'ora fa.`
- **La app dijo:** «Cuenta como acierto, pero… Falta el artículo: «l'».»
- En «l'ho incontrata», «l'» es el pronombre «la», no un artículo. El error real es el calco «con lei», que no se menciona: el alumno puede acabar escribiendo «l'ho incontrato con lei».
- **Repetido:** 6 veces, con 4 frases distintas.
- **Propuesta:** «Pronombre: «encontrarse con ella» es «incontrarla»: «l'ho incontrata», sin «con»».

## Menores
1. **u41:** «El café está malo.» → `Il caffè non è buono.` sale como error («buono» es «bueno»), sin ver el «non». `Il caffè è pessimo.` tampoco se reconoce.
2. **u124:** `il colloquio di lavoro` no se acepta, aunque es la expresión que usa la regla; queda el comodín. `Si merita una promozione` no se acepta y `Mi merito una promozione`, sí.
3. **u126:** `Vorrei dell'acqua` no se acepta para «Quiero agua.»; `Hai dei programmi` queda en duda, mientras que `Hai programmi` y `Hai dei piani` se aceptan.
4. **Ayudas:** en la prueba de u81, «da = desde, de» regala la respuesta de «desde hace tres años»; en la práctica, «fra = entre» no es el sentido que se pide (dentro de). En u41, «così = así» para «tan».
5. **u39:** la primera ficha dice «molto = mucho · masculino» y su ejemplo es «È molto lenta. Es muy lenta.»; pasa igual con «troppo». El «muy» no se explica hasta la regla.
6. **u124:** la ficha «disoccupato · masculino» trae un ejemplo con «disoccupata».
7. **u05, «Ahora tú»:** con `Vivo in Lima, a Perù.` salen dos avisos seguidos, «Escribiste «in»: se dice «a»» y «Escribiste «a»: se dice «in»», sin citar «Lima» ni «Perù».
8. **u05:** `Vive a Londres`, `in España` e `in Alemania` reciben «puede ser otra forma de decirlo»; no los reconoce como español.
9. **u05:** la lectura, «Fare le spese», trata de compras, es larga para el nivel y casi no muestra «a» o «in» con ciudades y países.
10. **Comodín:** se ofrece «Mi versión también es correcta» aunque la app ya nombró el error (`una buon iniziativa`, `Siamo dovuto andare`, `dei immagini`, `al Milano`).
11. **Errores que cuentan como acierto con «puede ser otra forma correcta»:** `Quanto clienti hai?`, `assumere a un avvocato`, `Come avevo fretta`, `Abbiamo studiato inglese da tre anni`, `È stato andato`.
12. **«Ahora tú»:** no ve `molta simpatica` en u41 (en u39 sí ve `molta stanca`) ni `Vorrei di pane` en u126. La app avisa con honestidad de que no revisa toda la frase.
13. **Explicaciones que confunden:** `per tres anni` recibe «va con «da»: «da tres anni»», que repite el «tres» español; `una bene iniziativa` recibe «bene es masculino: un bene».
14. **u41:** «cattivo… no tiene nada que ver» con «cautivo» no es exacto (viene de «captivus»). La regla enseña «bel» y «buon», pero ningún ejercicio que vi los pide.

## Lo que funciona bien
- u05: en todas las frases probadas aceptó la preposición correcta, rechazó la incorrecta y explicó por qué.
- u116: «avere che» y «tenevo che» se detectan siempre, con la forma correcta al lado.
- u126: `uni gatti`, `degli gatti`, `del zucchero` y `delle problemi` reciben explicaciones ciertas y concretas.
- Distingue el error de la lección de los demás («Lo de la lección está bien… pero»).
- Declara lo que no sabe y que las traducciones de los textos son de una IA.

## Límites
- La IA externa de la app no respondió (503), porque el navegador de prueba no tiene salida a internet. No evalué sus correcciones. En uso real podría aclarar parte de lo que aquí queda en «la app no sabe».
- No escuché el audio: los dictados solo los vi por escrito.
- Fichas de palabras: revisé las listas completas y todas las fichas con ejemplo de u28, 20 de las 35 de u124 y 5 de cada una en u39 y u41. En las lecturas de u41 y u05 vi el texto y la primera pregunta.
- En modo de prueba todo está abierto: no comprobé cómo cambian las ayudas para quien avanza paso a paso.
- Evalué la app compilada que estaba servida (compilación del 2026-12-25 a las 18:26). Los archivos del proyecto cambiaban mientras yo trabajaba, así que algo de esto puede estar ya en revisión.
- Capturas en `docs/loop/capturas/ronda-17/profesor/`.
