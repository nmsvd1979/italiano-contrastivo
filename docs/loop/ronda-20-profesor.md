# Ronda 20 · Informe del profesor

Fecha: 2026-12-26. Lecciones sorteadas: u13, u08, u22, u45, u68, u128, u96 y u78.

**Quién escribe esto:** una IA que hace de profesor de italiano para hispanohablantes. No soy hablante nativo, ni un alumno real, ni un profesor titulado. Mis juicios sobre el italiano no equivalen a la revisión de un nativo.

## Resultado

| Gravedad | Cantidad |
|---|---|
| Graves | 2 |
| Importantes | 6 |
| Menores | 19 |

Los 8 hallazgos graves e importantes se repitieron y volvieron a salir igual.

| Medida | Valor |
|---|---|
| B1 · pide algo no enseñado ni glosado | 0 |
| B2 · momentos en que no se sabe qué hacer | 2 (I4 e I6) |
| B3 · claridad de la explicación | 4,4 de promedio; la más baja, 4 |
| B4 · errores de italiano o traducción | 1: «il impiegato» dado por bueno (G1). Aparte, 4 correcciones con una causa o un consejo falso (G2, I1, I4 y menor 3) |
| C1 · produce sin copiar | 3,9 de promedio |
| C2 · orden de entender a usar | 4,5 de promedio |

| Lección | B3 | C1 | C2 | Motivo de la nota |
|---|---|---|---|---|
| u13 essere y avere | 5 | 4 | 5 | Contraste claro y errores bien explicados |
| u08 sono andato | 4 | 3 | 4 | Casi toda la práctica se resuelve con «sei» (I3) |
| u22 comida y bebida | 5 | 4 | 5 | Buen recorrido; falla el consejo sobre «desayuno» (I4) |
| u45 nacionalidades | 5 | 4 | 5 | Clara y con muchas respuestas aceptadas |
| u68 unir frases | 4 | 4 | 5 | La tabla y la prueba no coinciden en «sin embargo» (I5) |
| u128 plurales con h | 4 | 4 | 5 | Buena regla; «poce» se explica con otra causa (I1) |
| u96 oficinas y banco | 4 | 4 | 4 | Artículo mal aceptado y pista contradictoria (G1, I6) |
| u78 già, ancora, più | 4 | 4 | 3 | No se corrige el orden y la práctica no prepara toda la prueba (I2, I3) |

## Cómo se probó

- Usé la app compilada en modo de prueba, con un perfil vacío y tamaño de teléfono. No leí su código.
- Recorrí Palabras, Ejemplos, Lectura, Regla y Práctica de las 8 lecciones, cuando la lección tiene ese paso.
- Hice más de 100 pruebas completas entre las 8 lecciones y escribí unos 55 textos en «Ahora tú».
- Mezclé respuestas correctas, otras traducciones válidas y errores típicos de un hispanohablante.

## Graves

### G1 · u96 · Da por bueno «il impiegato»

- **Dónde:** Regla, ejercicio 5 de 6. «¿Cómo se dice en italiano? el empleado».
- **Escribí:** «il impiegato».
- **La app dijo:** «¡Correcto! il impiegato», con botón para escucharlo.
- **Por qué es grave:** enseña una forma que no existe. Lo correcto es «l'impiegato». En la misma lección, «il assegno» sí se rechaza y se explica bien.
- **Confirmación:** salió igual las 3 veces que lo probé. Captura `u96-il-impiegato.png`.
- **Propuesta:** quitar esa respuesta aceptada y revisar que ninguna palabra del vocabulario acepte «il», «lo» o «la» delante de vocal.

### G2 · u128 · Rechaza «Poca gente vive sull'isola» con una explicación falsa

- **Dónde:** Prueba, «Poca gente vive en la isla.»
- **Escribí:** «Poca gente vive sull'isola.» Es correcta y es la traducción más directa.
- **La app dijo:** «No es así. […] Se dice: Poche persone vivono sull'isola. Conjugación de «vivere»: «vive» es la forma de él o ella […]; aquí va la de ellos (loro): «vivono»». En «¿Por qué?» agrega: «Terminación: «poche», no «poca»».
- **Por qué es grave:** «gente» es singular en italiano, así que «poca» y «vive» están bien. La app enseña lo contrario, descuenta el punto y no ofrece «Mi versión también es correcta».
- **Confirmación:** salió igual las 3 veces que lo probé. Captura `u128-poca-gente-porque.png`.
- **Propuesta:** aceptar «Poca gente vive/abita sull'isola» y no corregir verbo ni terminación cuando el alumno usó otro sujeto. Conviene buscar otras frases con «gente».

## Importantes

### I1 · u128 · «poce» y «poci» se explican como falta de concordancia

- **Dónde:** Prueba. «Ella tiene pocas amigas.», «Él es un hombre de pocas palabras.», «Pocos estudiantes saben leer en latín.»
- **Escribí:** «Lei ha poce amiche.», «Lui è un uomo di poce parole.», «Poci studenti sanno leggere in latino.»
- **La app dijo:** «Concordancia: delante de un sustantivo «poche» cambia con él: «poche amiche», no «poce»».
- **Problema:** «poce» ya concuerda; lo que falta es la h, que es justo el tema de la lección. En «Ahora tú» el mismo error sí se explica bien con la h.
- **Confirmación:** 4 frases distintas, varias veces. Captura `u128-poce.png`.
- **Propuesta:** usar en la prueba la misma explicación de la h que en «Ahora tú».

### I2 · u78 · No corrige el orden de las palabras, que es el tema de la lección

- **Dónde:** Prueba y «Ahora tú».
- **Escribí y la app no reconoció ningún error:**

| Consigna | Escribí | Orden esperado |
|---|---|---|
| Ya no eres un niño. | Non sei un bambino più. | Non sei più un bambino. |
| Ya no eres mi amigo. | Non sei mio amico più. | Non sei più mio amico. |
| Ya no soy vegetariano. | Non sono vegetariano più. | Non sono più vegetariano. |
| Él ya no trabaja aquí. | Lui non lavora qui più. | Lui non lavora più qui. |
| Ya terminé el trabajo. | Ho finito il lavoro già. | Ho già finito il lavoro. |
| Son las dos y todavía no he comido. | Sono le due e non ancora ho mangiato. | …non ho ancora mangiato. |

- **La app dijo:** «Tu versión es distinta […] La app no sabe si tu versión es correcta: no es la guardada y no reconoce ningún error», y ofreció «Mi versión también es correcta». Al tocarlo, la respuesta quedó «Aceptada por ti».
- **Además:** «Mai sei stato in India?» recibe «Lo de la lección está bien» y cuenta como acierto. En «Ahora tú», «Io non più lavoro» y «Non mangio carne più» pasan sin aviso.
- **Problema:** la regla solo dice que «más» («più») va después del verbo, y eso no descarta «Non sei un bambino più». El alumno puede terminar la lección con el orden equivocado. Otros casos sí se explican bien: «Già non…», «Non più mangio…» y «Appena mi sono alzato».
- **Confirmación:** 8 frases de la prueba, casi todas repetidas, y 4 textos. Capturas `u78-orden.png` y `u78-orden2.png`.
- **Propuesta:** decir en la regla que «più» va justo detrás del verbo conjugado, y reconocer como error «più» al final, «non ancora» antes del auxiliar, «già» al final y «mai» al comienzo. «Ancora non ho mangiato» debe seguir valiendo.

### I3 · u08 y u78 · La primera práctica repite casi siempre la misma forma

- **u08:** 20 de los 21 ejercicios (6 de la regla y 15 de práctica) usan «sei»; el otro usa «siamo». No aparece «sono andato», y nunca hay que escribir un verbo con «avere». Se puede acertar poniendo siempre «sei». Luego «Ahora tú» pide hablar de uno mismo.
- **u78:** 17 de 21 son «non… più». «Non ancora» sale 2 veces, «appena» 1, «mai» 1, «già» ninguna y «sempre» ninguna. La prueba sí pregunta «già», «appena», «mai» y «non ancora».
- **Confirmación:** conté los 21 ejercicios de cada lección desde un perfil vacío y revisé la cuenta. Las vueltas siguientes pueden traer otras frases.
- **Propuesta:** poner un tope por forma en la primera vuelta. En u08, incluir «sono», «è» y verbos con «ho»; en u78, al menos 2 ejercicios de cada palabra que pregunta la prueba.

### I4 · u22 · El consejo sobre «desayuno» lleva a una frase mal hecha

- **Dónde:** «Ahora tú», «¿Qué comes y qué bebes en el desayuno?»
- **Escribí:** «Desayuno pane e burro e bevo un caffè.»
- **La app dijo:** «Escribiste «Desayuno»: se dice «Colazione»».
- **Seguí el consejo:** «Colazione pane e burro e bevo un caffè.» La app respondió que no vio ninguno de los errores que conoce.
- **Problema:** confunde el verbo «yo desayuno» con el sustantivo «el desayuno». El alumno queda con una frase agramatical y sin aviso.
- **Confirmación:** 4 textos distintos; en 2 seguí el consejo hasta el final. Captura `u22-dilo-desayuno.png`.
- **Propuesta:** cuando «desayuno» hace de verbo, sugerir «Faccio colazione con…» o «A colazione mangio…».

### I5 · u68 · La tabla enseña «ma» para «sin embargo», pero la prueba no lo acepta

- **Dónde:** la tabla de la regla pone «pero, sin embargo» con «ma, però». En la prueba salen «sin embargo» y «Sin embargo, no está ahí.»
- **Escribí:** «ma» y «Ma non è lì.»
- **La app dijo:** «La respuesta de la app dice «però» (sin embargo), no «ma». La app no sabe si lo tuyo también vale», y «Tu versión es distinta». Las dos cuentan como fallo.
- **Además:** «dunque» para «entonces» también se rechaza, aunque es una traducción válida.
- **Confirmación:** repetido 2 veces o más en cada consigna.
- **Propuesta:** aceptar «ma» en las dos, o separar las filas de la tabla si se quiere exigir «però». Aceptar «dunque».

### I6 · u96 · La pista de «el cajero automático» lleva a otro error

- **Dónde:** Regla, ejercicio 2 de 6. «el cajero automático; también la tarjeta de débito».
- **Escribí:** «il cajero automatico».
- **La app dijo:** «Aquí va «sportello». Pista: «il ________»».
- **Seguí la pista:** «il sportello». La app respondió: «Se dice il bancomat», y además que se dice «lo sportello».
- **Problema:** la pista junta «il» con una palabra que lleva «lo» y que la lección no enseñó. Quien obedece vuelve a fallar.
- **Confirmación:** salió igual las 3 veces que lo probé. Captura `u96-il-sportello.png`.
- **Propuesta:** que la explicación diga «bancomat», como la respuesta esperada.

## Menores

1. **Aviso ambiguo ante un error claro.** «Il contratto vince oggi», «Lei si ha sposato con…» (u96), «Lei non è altra» (u13) y «Lei gli piace il gelato» (u22) cuentan como acierto con «puede ser otra forma correcta o un error que la app no reconoce».
2. **u96:** no explica calcos previsibles como «il pago», «Hai un appunto con lui?» o «citazione».
3. **u22:** «Non è un pesco.» recibe «Concordancia: con «un» va «pesce», no «pesco»». La causa es falsa: «un pesco» existe y es el melocotonero.
4. **u22:** ante «il pastello» para «el pastel» dice que no conoce la palabra. Existe (lápiz de color) y sería un buen falso amigo.
5. **u22:** «Mi piace colazione con voi.» no se reconoce como error; falta «fare».
6. **u22:** «Lei piace il gelato» anuncia 3 errores, pero es el mismo repetido.
7. **u68:** «Ho fame ed sete» y otros «ed» ante consonante no se reconocen como error.
8. **u68:** «Ma mi piace dormire!» no cuenta como acierto aunque la app dice que la forma de la lección está bien; en u22 un caso parecido sí cuenta.
9. **u68:** ante «Anna balla anche.» la explicación no dice que «anche» va delante de «Anna».
10. **u68, «Ahora tú»:** «tengo que studiare» se corrige primero a «tengo che» y solo después a «devo».
11. **u68:** la tarjeta «allora» avisa «Falso amigo» sin decir con qué palabra se confunde («ahora»).
12. **u78:** «Finisco di leggere…» y «Vengo di leggere…» no reciben la explicación de «acabo de»; tampoco se explica «non ho già mangiato».
13. **u78:** los «errores típicos» del contraste son de ortografía («anchora», «apena») o poco probables («Il film è ancora finito» para «ya terminó»). Serviría más mostrar un orden equivocado.
14. **u45:** la prueba acepta «cittadino Italiano» y «Tedesco» con mayúscula sin avisar, aunque es el titular de la regla. «Ahora tú» sí lo marca.
15. **u08:** ante «Arrivasti in tempo.» dice «Falta «sei»»; convendría explicar que es otro tiempo verbal.
16. **u08:** acepta con aviso «uscitto», «andatto», «venutto» y «arivato», pero rechaza «natto».
17. **«Ahora tú»** no señala «io son Pedro», «le mie amiche sono stanchi» ni «cassiere automatico».
18. **Ayudas poco útiles:** «uscita = salida» cuando ahí significa «salido», y «bravi = muy bien (bravos)».
19. **u96:** «la domanda», «multa», «fila» y «comune» se presentan, pero no vi ningún ejercicio que pida escribirlas.

## Lo que funciona bien

- **Acepta muchas alternativas válidas:** «Quanto viene una birra?», «perciò», «C'è pure Paolo», «Sono cittadino americano», y masculino o femenino según quién habla.
- **Explica bien los errores centrales:** «ho andato», «tengo» por «ho», «sto» por «sono», «già non», «a» sin h, «alemanno», «licenza», «larghe» y «due anni prima».
- **Enseña antes de preguntar:** no encontré palabras exigidas sin haberlas visto ni glosado.
- **La pista y el segundo intento ayudan**, y la app aclara que la nota cuenta el primer intento.
- **Suele reconocer lo que no sabe**, en vez de inventar una corrección.
- La consola del navegador no mostró errores en lo recorrido.

## Límites

- La IA externa de la app respondió 503 porque el navegador de prueba no tiene internet. No evalué sus explicaciones ni lo cuento como hallazgo.
- No escuché el audio. Los dictados se respondieron a partir del texto que muestra la app.
- No probé en un iPhone real, ni el habla ni el dictado del teléfono.
- Envié muchas respuestas en tandas automáticas, así que no mido cansancio ni tiempo real de estudio.
- En modo de prueba todo está abierto: no evalué los bloqueos ni el repaso a varios días.
- Las notas B3, C1 y C2 son un juicio mío, no una medición con alumnos.
- Las capturas están en `docs/loop/capturas/ronda-20/profesor/`, que git ignora.
