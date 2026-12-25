# Ronda 16 · Principiante

**Quién escribe:** soy una IA que hace el papel de una persona adulta hispanohablante, no técnica, que aprende italiano en el teléfono. No soy un alumno real ni un hablante nativo. No leí el código, el contenido, los planes ni los informes anteriores: solo la vara, el encabezado del navegador de prueba y la app.

## Resumen
- **Graves: 0 · Importantes: 1 · Menores: 13**
- La app se recorre sin tropiezos y las explicaciones de error son lo mejor de la lección: casi siempre dicen qué forma usé, cuál va y por qué. El único hallazgo importante aparece justo donde eso falla.

## Recorrido hecho
1. Perfil vacío, sin modo de prueba: Hoy → «Cómo empezar» → Entrada del módulo 1 → primera pregunta (fallada a propósito).
2. Modo de prueba, módulo 6 «Tiempo libre y planes»:
   - Entrada completa: diálogo, 4 preguntas, frases clave, completar el diálogo, responder y repaso de lo fallado.
   - Lección 32 «Andare, fare, stare, venire» completa: Ejemplos, Regla, Práctica (15 + 7 de repaso), Ahora tú, Prueba fallada (5/8, 63 %) y aprobada (7/8, 88 %). Esta lección no tiene paso «Palabras».
   - Lección 33 «Dare, dire, sapere, uscire, bere»: Ejemplos, Lectura con sus 5 preguntas, Regla y 14 de los 15 ejercicios de la Práctica.
   - Para confirmar hallazgos repetí la Regla de las dos lecciones y una tercera vez la Prueba de la 32.

## Medidas

| Medida | Valor | Nota |
|---|---|---|
| A1 · Fallos que impiden avanzar | 0 | |
| A2 · Fallos que no impiden avanzar | 1 | «Lei» no responde al tocarla (menor 9) |
| A3 · Errores de consola | 0 | En lo que mostró el navegador de prueba, que no informa los 503 |
| B1 · Pide algo no enseñado ni glosado | 0 | «Vengo de Malta» pide «da», que sale en el primer ejemplo pero no se explica en la Regla |
| B2 · No se sabe qué hacer o qué se pide | 4 | Importante 1 y menores 1, 3 y 4 |
| B4 · Errores de italiano o traducción | 0 | Una duda, en el menor 11. No es revisión de un nativo |
| E1 · Ganas de seguir tras la primera lección | 4 | |
| E2 · Toques hasta el primer ejercicio | 2 | «Empezar · Entrada y primera lección» → «Ya lo leí: preguntas» |

**Por qué E1 = 4:** la corrección se siente justa. «Voi pagate» y «Tutti commettiamo errori» valieron, y «Vengo il venerdì» recibió una explicación útil. El final muestra frases que ya puedo decir. No es 5 porque son muchas formas seguidas y muchas frases hablan de ciudades lejanas, no de planes.

**E3 · Los tres momentos más pesados**
1. **Regla de la lección 33:** cinco verbos y 30 formas en una sola tabla, que no cabe en la pantalla.
2. **Práctica de la lección 32:** 15 ejercicios más 7 de repaso, 22 seguidos. Al fallar la Prueba, la app propone otros 15.
3. **«Prueba la regla» de la lección 32:** seis ejercicios inmediatamente después de ver 24 formas nuevas, con cierre «1/6 a la primera · La regla todavía cuesta».

## Graves
Ninguno.

## Importantes

### 1. Un verbo inventado a la española recibe «no reconoce ningún error» y se puede dar por bueno
- **Pantalla y consigna:** lección 33, Regla, 6 de 6: «Escribe en italiano · ¿Bebes cerveza?».
- **Qué hice:** escribí «Beves birra?», el error más esperable de un hispanohablante (bebes → beves). La lección enseña justo «bevi».
- **Qué pasó:** «Tu versión es distinta. La app no sabe si tu versión es correcta: no es la guardada y no reconoce ningún error». No hubo pista ni segundo intento. Toqué «Mi versión también es correcta», salió «Aceptada por ti» y contó como acierto (4/6).
- **Confirmado:**

| Escribí | Dónde | Resultado |
|---|---|---|
| «Beves birra?» | Regla 33, dos veces | No reconoce ningún error, sin segundo intento |
| «Beves caffè?» | Práctica 33, 14 de 15 | Igual, aunque la Práctica promete pista y segundo intento |
| «Sapes tutto» | Regla 33, 2 de 6 (segundo intento) | No reconoce ningún error |
| «Vene anche lei?» | Prueba 32 | No reconoce ningún error y ofrece el comodín |
| «Vate a scuola» | Prueba 32 | No reconoce ningún error y ofrece el comodín |

- **Contraste:** otras formas inventadas sí se explican bien: «Anche lei vene?», «facete», «andamo», «Bebete birra?», «vais». Con sujeto, «Tu beves birra?» sí dio pista. Todos los casos fallidos iban sin sujeto al inicio, que es lo natural en español y en italiano.
- **Por qué importa:** es el mismo mensaje que recibe una alternativa razonable («Lei si doccia tutti i giorni?»), así que el principiante no distingue «quizá vale» de «ese verbo no existe», y puede aprobar con la forma equivocada.
- **Atenuantes:** la forma correcta sale resaltada en amarillo. La IA externa no estaba disponible; con ella el mensaje podría ser otro, y eso no lo pude probar.
- **Propuesta:** cuando la única diferencia sea el verbo de la lección y lo escrito no sea una forma italiana de ese verbo, decirlo («"beves" no existe; con tu es "bevi"»), dar el segundo intento y no ofrecer «Mi versión también es correcta». Deducir el sujeto de la frase guardada cuando el alumno lo omite.
- **Capturas:** `122`, `132`, `133`, `153`.

## Menores
1. **La pista marca como faltante el sujeto, que es opcional.** «Vado a Kioto» → «__ vado a _____»; «Vengo di Malta» → «__ vengo __ Malta»; «Sai tuto» → «__ sai _____». Pasó casi siempre que omití el sujeto, aunque la app acepta «Stiamo bene». Seguí la pista, agregué «Io» y gasté el segundo intento. Es el menor más cercano a importante. *Propuesta:* no dejar hueco para el sujeto si el alumno lo omitió.
2. **«Vado a Kioto» cuenta como fallo en una lección de verbos** (Regla 32, 6 de 6; repetido). El verbo está bien y solo cambia la grafía de la ciudad; la explicación solo llega al final. *Propuesta:* aceptarla con aviso, como hace la Prueba, o mostrar «Kyoto» como ayuda.
3. **Pista que describe mi propio error.** «Tu ___ a scuola», escribí «vas»: «Empieza con "v" y tiene 3 letras». «vas» ya cumple eso. Repetido. *Propuesta:* si la respuesta cumple la pista, decir qué letra cambia.
4. **«Ordena las palabras» no avisa que hay que usarlas todas.** Con «vado con Tom», correcto en italiano, «Comprobar» queda apagado sin explicación hasta colocar «io». *Propuesta:* «Usa todas las palabras».
5. **Explica un solo error cuando marca dos.** «Vado li tutti i anni»: resalta «lì» y «gli», dice «tiene un error» y explica solo el acento.
6. **Acento avisado a medias en la Entrada.** En «Sara da lezioni di yoga tutti i giovedi» avisa «giovedì», pero no «dà».
7. **Tabla de la lección 33 muy cargada y ordenada al revés que la anterior:** en la 32 las filas son personas; en la 33, verbos con tres formas por casilla.
8. **Frases lejos del tema.** En «Tiempo libre y planes» se practica con Tokio, Kioto, Sapporo, Malta, Boston y Madrid, y poco sobre salir o quedar con alguien.
9. **«Lei» no se puede tocar** en «E Lei?» (Entrada del módulo 1, «¿Se parecen al español?»), aunque dice «Toca una palabra para ver qué es» y el módulo trata de «tu» y «Lei».
10. **Clasificación dispareja del mismo verbo** en la Lectura de la 33: «beviamo», casi como en español; «bevo», hay que aprenderla.
11. **«"sto" es estoy» sin matiz en la Regla.** Que el lugar va con «essere» solo está en «Explicación completa», que viene cerrada. La Práctica traduce «Io sto da mia zia» como «Estoy en casa de mi tía», lo que puede reforzar «estar = stare». *Propuesta:* una línea en la Regla y «Me quedo en casa de mi tía».
12. **Dos explicaciones que no van al caso.** Para «a la» → «alla» el ejemplo es «in + la = nella / en la». Para «di» → «da» lista seis verbos, varios por encima del nivel (smettere, dipendere).
13. **«Andate alla scuola»** (de «a la escuela»): «puede ser otra forma correcta o un error que la app no reconoce». Es un calco muy esperable y merece explicación propia.

## Lo que funcionó bien
- Acepta otras traducciones razonables y otros órdenes («Vieni tu da Boston?», «Oggi esco», «Facciamo tutti errori»).
- «Ahora tú» detectó «a la», «conmigo», «ando» y «Tu viene», cada uno con su motivo.
- Tras fallar la Prueba, la Práctica nueva empieza por lo que fallé; al salir a la mitad, retoma donde quedé.
- Sin IA, la app lo dice con calma y deja seguir.

## Límites
- Alumno simulado: E1 y E3 son estimaciones de una IA, no ganas reales.
- El navegador de prueba no tiene internet: la IA externa respondió 503. No evalué sus correcciones.
- No puedo oír: no evalué audio ni pronunciación, y los dictados los respondí adivinando o por contexto.
- El italiano lo juzga una IA, no un nativo.
- En modo de prueba, el aviso superior ocupa unos 80 px que un alumno real no pierde.
- En la Práctica de la 33 respondí al azar los ejercicios que no eran de escribir, solo para llegar a los que quería comprobar; su porcentaje no dice nada de la dificultad.
- No puedo asegurar qué se enseñó en los módulos 1 a 5: solo vi la lista de sus lecciones.

Capturas en `docs/loop/capturas/ronda-16/principiante/`.
