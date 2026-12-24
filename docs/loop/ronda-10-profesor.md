# Ronda 10 · Profesor

**Quién evalúa:** una IA con el papel de profesor de italiano para hispanohablantes. No soy hablante nativo ni alumno real; las respuestas «de alumno» las escribí yo. Sirve para comparar rondas, no para afirmar que alguien aprende.

**Qué se recorrió:** u66, u19, u34, u53, u02, u94, u122 y u84, en modo de prueba, a 375 × 812, con la app compilada. En cada una: regla, «Prueba la regla», práctica, «Ahora tú» (u84 no lo tiene) y la prueba, repetida entre 3 y 5 veces con respuestas correctas, otras correctas distintas de la guardada y errores típicos.

## Resultado

| Graves | Importantes | Menores |
|---|---|---|
| 2 | 9 | 10 |

| Medida | Valor |
|---|---|
| B1 · Pide algo no enseñado ni glosado | 3 |
| B2 · No se sabe qué hacer | 1 |
| B3 · Claridad de la explicación | promedio 4,1; más baja 4 |
| B4 · Errores de italiano o traducción en el contenido | 0 seguros, 1 fragmento dudoso (m1) |
| C1 · Produce lo enseñado | promedio 3,8; más baja 2 (u84) |
| C2 · Orden de entender a usar | promedio 3,8; más baja 3 (u84, u122) |

| Lección | B3 | C1 | C2 | Por qué |
|---|---|---|---|---|
| u66 plurales | 4 | 4 | 4 | Clara, pero son nueve casos en una tabla. |
| u19 sce/sche | 5 | 3 | 4 | Regla corta y muy clara; al final se piden palabras sueltas, no una situación. |
| u34 transportes | 4 | 4 | 4 | «in treno» y «a piedi» quedan claros. |
| u53 estudio | 4 | 4 | 4 | Buen aviso de «voto» y «lingua». |
| u02 mio, tuo, suo | 4 | 4 | 4 | Buena tabla. |
| u94 fechas y horarios | 4 | 5 | 4 | «Ahora tú» pide año, piso y hora sobre uno mismo, sin apoyo. |
| u122 familia | 4 | 4 | 3 | 44 palabras en una sola lección. |
| u84 prima di / dopo | 4 | 2 | 3 | Sin «Ahora tú»; en la prueba, 8 de 10 preguntas son de elegir. |

**B1, los tres casos** (en «Prueba la regla», sin ayuda en pantalla): u19 «¿Es una mezquita?» (moschea) y «Bajen de ahí.» (scendete da lì); u94 «Falta un cuarto para las dos.» («manca un quarto alle due»). No están en la regla ni en la lista de palabras de su lección. No revisé si aparecen en «Ejemplos» o en una lección anterior.

## Graves

**G1 · u94: rechaza «Esco alle quattro» y enseña que es incorrecto.**
- Consigna (Prueba la regla, 2 de 6): «Escribe en italiano: Salgo a las cuatro.»
- Escribí: «Esco alle quattro». Es la traducción más directa.
- La app: «No es así», «Se dice: Parto alle quattro» y, de la IA, «para 'salir a una hora' se usa 'partire', no 'uscire'». Es falso. No aparece el botón «Mi versión también es correcta».
- Además se contradice: el modelo de «Ahora tú» de la misma lección dice «esco alle otto» para «salgo a las ocho».
- Repetido en dos recorridos, mismo resultado.
- Propuesta: guardar «Esco alle…» como alternativa en todas las frases de «salgo a las…» con personas, y dejar siempre el botón de apelar cuando el rechazo viene solo de la IA.

**G2 · u34: rechaza «Ci vai a piedi?» con una regla falsa.**
- Consigna (práctica): «Escribe en italiano: ¿Vas a pie?»
- Escribí: «Ci vai a piedi?». Es italiano correcto («¿vas [allí] a pie?»).
- La app: «Pronombre: del español sale «ci vai», pero «andare» no lleva pronombre: «vai»». Es falso: «ci vado», «ci vai» son formas normales. El aviso vale para «mi vado» o «ti vai». Tampoco deja apelar.
- Es una explicación propia de la app, no de la IA. Repetido en tres recorridos.
- Propuesta: excluir «ci» de lugar de esa regla y aceptar la frase.

## Importantes

**I1 · u122: el error que la lección enseña a evitar cuenta como acierto.**
- Consigna (prueba): «¿Conoces a los padres de la novia? (en la boda)». Escribí: «Conosci i padri della sposa?»
- La app: «✓ Lo de la lección está bien. Cuenta como acierto», y debajo «Falso amigo: «padri» existe, pero es otra cosa». La regla de u122 es justo «genitori», no «padri».
- Repetido dos veces.
- Propuesta: que «padri» por «genitori» sea error de la lección en u122.

**I2 · u122 y otras: «Ahora tú» no avisa del error de la lección.**
- u122, «Cuenta quiénes fueron a tu último cumpleaños…». Escribí «Sono venuti i miei padri e mia sorella.» y «I miei padri e due cugini.»: ningún aviso, solo el modelo. Con «i miei padri e il mio zio» solo marcó «il mio».
- También sin aviso: u66 «Ho tre gattos e due lampadas» y «Ho due libro e tre casa»; u94 «abito nel terzo piano»; u34 «con treno», «a pie»; u02 «la mio penna».
- Sí avisa con «due libros», «nato in 2003», «a piede» e «il mi zaino». Como a veces avisa, el silencio parece aprobación. La IA de respaldo no respondió.
- Propuesta: usar aquí los mismos detectores que en la prueba y, si no hay aviso, decir que la app no revisó todo.

**I3 · u84: ante «dopo del», la app no sabe si está mal.**
- Consignas: «Ella lee después del almuerzo» → «dopo del pranzo»; «(Siete libere) …» → «dopo della scuola»; «El café llega después de la comida» → «dopo del pasto».
- La app rechaza, pero dice «La respuesta de la app dice «il», no «del». La app no sabe si lo tuyo también vale». Es el error central de la lección («después de» es solo «dopo»), y con «dopo di» sí lo explica.
- Comprobado en las tres frases.
- Propuesta: extender la explicación de «Sobra «di»» a del, della, dei, delle, dello, dell'.

**I4 · u19: la consigna pide dos palabras y el botón exige cuatro.**
- Consigna («Ahora tú»): «Escribe dos palabras: una que suene «sh» y otra que suene «sk».» Escribí «scena, scherzo», «pesche e pesce» y «scena, scuola».
- La app: «Escribe al menos 4 palabras para seguir», con «Listo» inactivo. Quien obedece no puede seguir. Repetido tres veces; captura `u19-dilo-dos-palabras.png`.
- Propuesta: bajar el mínimo a dos en esta lección, o pedir dos frases.

**I5 · u53 (y u94): si cambias el sustantivo, la app culpa al artículo.**
- u53, prueba: «Mira las notas de la página diez.» Escribí «Guarda i voti a pagina dieci». La app: «✓ Lo de la lección está bien… Artículo: con «note» va «le», no «i»». El error es «voti» (notas de examen) por «note» (apuntes), el par que enseña la lección. Repetido dos veces.
- u94, prueba: «La consulta del doctor…». Escribí «La consulta del dottore…»: «Artículo: con «ufficio» va «l'», no «la»», sin decir que «consulta» no sirve. Visto una vez.
- Propuesta: comparar primero el sustantivo; si es otro, explicar la palabra y no el artículo. En u53, que voto/nota cuente como error de la lección.

**I6 · u94: rechaza «Sono le due meno un quarto» con una causa falsa.**
- Consigna (Prueba la regla, 6 de 6): «Falta un cuarto para las dos.» Escribí «Sono le due meno un quarto», forma muy común.
- La app: «No es así… Falta «alle»». A esa frase no le falta nada. La IA no respondió; aquí sí queda «Mi versión también es correcta». Repetido en dos recorridos.
- Propuesta: guardar esta forma como alternativa y no usar «Falta…» si la frase tiene otra estructura.

**I7 · u66 y u02: al ordenar palabras, corrige un artículo que estaba bien.**
- u66, «Odio a los perros»: puse «Cani i odio». La app: «Escribiste «i»: se dice «gli»», junto a la respuesta «Odio i cani». Repetido dos veces. Igual con «I odia ragni» (→ «Gli»).
- u02: «Il è studiare tuo dovere» e «Il è tuo qual…» → «se dice «L'»».
- Las fichas vienen dadas: el único fallo posible es el orden.
- Propuesta: en «Ordena las palabras», explicar solo el orden.

**I8 · u66: «Amo ai bambini» se aprueba diciendo que puede ser correcto.**
- Consigna (prueba): «Amo a los niños.» La app: «✓ … puede ser otra forma correcta o un error que la app no reconoce». Repetido dos veces; igual con «Lava ai piatti».
- Es el calco más típico del español. La app sabe explicarlo: con «Amo ai gatti» (Prueba la regla) y «Amo alle feste» (prueba) dice «Sobra la «a»».
- Propuesta: mostrar esa explicación también con «ai», aunque la respuesta cuente.

**I9 · u66: rechaza «Ho alcuni piani».**
- Consigna (práctica): «Tengo unos planes.» Es una traducción correcta. La app: «No es así», con la IA diciendo que «alcuni» → «dei» es el error. Sin botón de apelar. Repetido dos veces.
- En la prueba acepta «Ho alcuni libri» para «Tengo unos libros».
- Propuesta: aceptar «alcuni/alcune» en todas las frases con «unos/unas».

## Menores (vistos una o más veces, no todos repetidos)

- **m1 · u84:** al corregir «dopo di pasto» propone «dopo pasto», fragmento poco natural; la frase guardada es «dopo il pasto».
- **m2 · u84:** la prueba salió idéntica las cuatro veces (mismas frases, mismo orden, misma posición de la correcta). Después de fallar se puede aprobar de memoria.
- **m3 · u94:** ante «Oggi è primo di settembre» muestra «Oggi è il primo di settembre»; la regla dice «sin «de»».
- **m4 · u34:** ante «con treno» muestra «col treno», no la forma enseñada, «in treno».
- **m5 · u53:** «Mi piace il mio idioma» queda en «no sabe si es correcta»; faltaría una nota: «idioma» existe, pero lo normal es «lingua».
- **m6 · u122:** no reconoce «Tom è celibe» para «soltero» si la IA no responde.
- **m7 · u122:** con «Tom è sposato» para «soltero» ofrece «Mi versión también es correcta», aunque es lo contrario.
- **m8 · u19:** no reconoce «Scendete da là» para «Bajen de ahí» si la IA no responde.
- **m9 · u94:** «Il mio dipartimento è al quarto piano» cuenta sin avisar que «dipartimento» no es una vivienda.
- **m10 · u53:** a «oracione» por «frase» lo llama error de ortografía; es otra palabra.

## Lo que funciona bien

- Acepta muchas versiones correctas: «Ho la coscienza pulita», «È in treno», «Dobbiamo prendere il bus?», «Può venire alle nove?», «È casa sua?», «La coppia di anziani non aveva figli».
- En u19 rechazó los seis errores de escritura de la prueba, con la palabra correcta en cada uno.
- Buenas explicaciones: «arancie», «a piede», «avione», «primi» por «cugini», «a le» → «alle», «prima agire», «lavagna sta vuota».
- Las pruebas de las otras siete lecciones no dieron siempre las mismas preguntas en el mismo orden.

## Límites

- La IA externa respondió a ratos (errores 503 y 429, en parte por mi ritmo de consultas). No cuento esas caídas como hallazgos. G1 e I9 dependen de lo que contestó la IA; al repetir salió el mismo texto, quizá guardado.
- «Corregir con IA» en «Ahora tú» no respondió en los dos intentos: no pude juzgarlo.
- No escuché el audio ni evalué dictados con respuestas reales; en ellos puse una respuesta de relleno.
- Entré directo a la regla: de «Palabras» vi la primera pantalla o la lista de algunas lecciones, y de «Ejemplos» solo el inicio de u94. Eso afecta a B1 y C2.
- La práctica no se completó entera en todas las lecciones (en u84 y u122, solo una parte).
- Las notas B3, C1 y C2 son juicio de una IA. El italiano no fue revisado por un nativo.
