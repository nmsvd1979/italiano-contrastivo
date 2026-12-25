# Ronda 15 · Principiante

**Quién escribe:** una IA que hace el papel de una persona adulta hispanohablante, no técnica, que aprende italiano en el teléfono. No es un alumno real ni un hablante nativo. Sirve para comparar rondas, no para afirmar que alguien aprende.

**Recorrido (2026-12-25, 375 × 812, tema claro):**
1. Perfil vacío, sin modo de prueba: «Hoy» → Entrada del módulo 1 → primera pregunta.
2. Modo de prueba, módulo 12 (`#/modulo/m12`): Entrada completa; lección «Vocabulario: teléfono, mensajes y tecnología» entera (Palabras, Ejemplos, Regla, Práctica, Ahora tú, Prueba: primero 7/10, después 9/10); y el comienzo de «Vocabulario: correos, trámites y servicios» (primer grupo de palabras, ejemplos y regla).

## Cuentas

| Gravedad | Cantidad |
|---|---|
| Graves | 0 |
| Importantes | 2 |
| Menores | 13 |

## Medidas

| Medida | Valor | Nota |
|---|---|---|
| A1 · Impiden avanzar | 0 | |
| A2 · No impiden avanzar (roto, cortado, tapado, sin respuesta) | 0 | |
| A3 · Errores de consola | 0 | El navegador de prueba no cuenta los 503 de la IA |
| B1 · Pide algo no enseñado ni glosado | 1 | «Enciende la radio.» (menor 1) |
| B2 · No se sabe qué hacer o qué se pide | 1 | «Tu versión es distinta… tú decides» (menor 2) |
| B4 · Errores de italiano o de traducción | 1 | Está en la explicación: «Dos palabras cambian de género» (importante 1). No vi errores en las frases italianas ni en sus traducciones |
| E1 · Ganas de seguir | 4 de 5 | Las correcciones explican el error concreto; cansa repetir tanto las mismas palabras |
| E2 · Toques hasta el primer ejercicio | 2 | «Empezar · Entrada y primera lección» → «Ya lo leí: preguntas» |

**E3 · Los tres momentos más pesados**
1. **Palabras de la lección 73:** 31 pantallas en tres rondas con el mismo formato (tarjetas, parejas, elegir). Se pregunta lo que se leyó segundos antes y una pregunta es «internet» = «internet».
2. **Entrada del módulo 12, después de las cinco preguntas:** parece terminada (barra al 84 %), pero la barra retrocede y siguen 8 tarjetas de frases y 13 preguntas más.
3. **Final de la Práctica:** 16 ejercicios más 5 de repaso, con varias respuestas seguidas marcadas «Tu versión es distinta» sin decir si estaban bien.

## Graves

Ninguno.

## Importantes

### 1. La regla de la lección dice que dos palabras cambian de género, y son al menos tres
- **Pantalla:** lección 73, paso Regla. El mismo texto sale en «Repasar la regla», antes de la Práctica, y en el resultado de la prueba fallada. Captura `50-regla.png`.
- **Texto exacto:** «Dos palabras cambian de género: «lo schermo» es la pantalla y «la mail» es el correo electrónico.»
- **Qué pasa:** más abajo, la misma tabla trae «teclado → la tastiera», que también cambia (el teclado, *la* tastiera). En la tarjeta de «internet» ocurre algo parecido: dice «masculino» y la traducción es «Internet está muy lenta».
- **Consecuencia:** la prueba pregunta justo eso. En «Tu teclado está sucio.» escribí «Il tuo tastiera è sucio», la app lo marcó mal por el género de «tastiera» y, en la pantalla de resultado, volvió a decir que solo cambian «schermo» y «mail».
- **Confirmado:** leído en tres pantallas distintas (Regla, «Repasar la regla» y resultado de la prueba).
- **Por qué no es grave:** la tarjeta y la tabla sí muestran «la tastiera» con su artículo; lo falso es la frase que resume.
- **Propuesta:** «Tres palabras cambian de género: lo schermo (la pantalla), la tastiera (el teclado) y la mail (el correo electrónico)». Convendría que Ejemplos muestre alguna: hoy marca «radio», «numero», «messaggio» y «sito», que no cambian.

### 2. «Ahora tú» deja pasar los errores que la lección enseña a evitar
- **Pantalla:** lección 73, paso «Ahora tú». Capturas `123.png`, `128.png`, `155.png`, `156.png`.
- **Consigna exacta:** «Conociste a alguien en una fiesta: pídele el número y dile que le mandas un mensaje.»
- **Qué hice y qué pasó:**

| Escribí | Qué dijo la app |
|---|---|
| Ciao, puoi darmi il tuo numero? Dopo ti mando un **messagio**. | «La app no vio ninguno de los errores que conoce, pero no revisa toda la frase.» |
| Mi dai il tuo numero? Ti mando un **messagio** domani. | Lo mismo |
| **La schermo** del telefono è **rotta**. Dammi il tuo numero, ti mando un **messagio**. | Lo mismo |
| Ho rotto **la schermo**. Ti mando un messaggio. | Lo mismo |
| Mi piace **la schermo** grande. **La numero** è questo. | Lo mismo |
| **La schermo** è **nuova**. Ti mando un messaggio. | Solo corrige «nuova» → «nuovo»: quien le haga caso termina con «La schermo è nuovo» |

- **Lo que sí detecta ahí mismo:** «La schermo è rotta» escrita igual que en la regla, «Il schermo», «Il tastiera», «una messaggio», «il mail», «tuo numero» sin artículo, «de» y «a la». El hueco parece ser «la» delante de un sustantivo masculino, y la consonante doble.
- **Por qué importa:** es el único paso de producción libre de la lección. La app sí conoce los dos errores: en la Práctica corrigió «messagio» («Consonante doble: se escribe «messaggio»») y en la Regla «la schermo». Decir que no vio «ninguno de los errores que conoce» tranquiliza sin razón.
- **Confirmado:** «messagio» en tres frases y «la schermo» en cinco, en entradas distintas al paso.
- **Atenuantes:** la pantalla avisa que no revisa toda la frase (solo cuando no encontró nada), muestra un modelo con «messaggio» y ofrece la IA, que aquí no se pudo probar.
- **Propuesta:** revisar en «Ahora tú» el artículo «la» con sustantivos masculinos, y las palabras de la lección con una letra doble de menos, con los mismos avisos que ya usa la Práctica. Si se corrige el adjetivo, corregir también el artículo.

## Menores

1. **Regla 73, 4 de 6, «Enciende la radio.»:** pide «accendi» sin ayuda. La lección solo mostró «Spegni». No encontré «accendere» en las listas de palabras, fichas ni reglas de A1; sí en las tablas de «Verbos». La pista («_______ la radio») no ayuda a adivinarlo. Propuesta: glosarlo, como ya se hace con «sbagliato».
2. **Práctica, «Llama a este número.»:** con «Chiami questo numero» la app dice «puede ser otra forma de decirlo o un error que la app no reconoce» y me deja decidir. En la Regla, con «Lasci un messaggio», sí explica que son formas para personas distintas. Propuesta: usar el mismo aviso.
3. **«Explicación completa» de la 73:** propone «Para pedir algo: Lasci un messaggio. Mi manda il numero?» sin traducir ni decir que es de usted. Después, «Deja un mensaje.» rechaza «Lasci un messaggio» y la primera pista no explica por qué.
4. **Entrada:** la barra de avance retrocede al pasar de las preguntas (84 %) a las frases clave (24 % en la segunda pregunta).
5. **Palabras:** el contador vuelve a «1/11» en cada grupo sin decir «grupo 2 de 3».
6. **Entrada y Palabras:** lo fallado no vuelve («Pronto, studio Bianchi», «tastiera», «videogioco»), aunque en la Práctica sí.
7. **Preguntas que se responden solas:** «¿Qué significa? internet» → «internet», y «Verdi: vu, e, erre, di, i.», que es la única opción que empieza con «Verdi». Deletrear ese apellido tampoco es una frase clave útil para otra situación.
8. **Entrada:** «¿qué responde Segretaria?» sin artículo.
9. **Lista de palabras:** «la pantalla (masculino)» y «el teclado (femenino)» ponen el género italiano junto a la palabra española y confunden. Además, «videogioco» sale como «hay que aprenderla» y «mail» como «se parece al español», aunque se traduce «correo electrónico».
10. **Hueco con audio:** «messagio» recibe «Empieza con «m» y tiene 9 letras», mientras que al escribir la frase entera la app explica la consonante doble.
11. **Tarjeta «la mail»:** la frase de ejemplo es «Ha due indirizzi e-mail.», que no muestra «la mail» ni su género.
12. **«Quédate con esto»** al cerrar la Práctica destaca «radio», que es igual en español, y no «lo schermo» o «la mail».
13. **«Explicación completa» de la 74:** repite la palabra («modulo: modulo = formulario», «carta: carta = tarjeta o papel»).

## Lo que funcionó bien
- Acepta otras traducciones razonables: «la posta elettronica», «la telefonata», «il sito web», «l'app», «Funziona la tastiera?», «Hai un indirizzo mail?», «Hai sbagliato numero».
- Explica errores típicos del español: «Tengo un messaggio», «Toma un numero», «encendi», «il canal», «sucia».
- Al salir de la Práctica por «Ver ficha» y volver, retoma en el mismo ejercicio.
- La prueba fallada muestra qué falló y permite repetirla.
- Sin la IA la app no se traba: avisa con calma y deja seguir.

## Límites
- **No puedo oír.** Los dictados y las preguntas de escucha los respondí a ciegas o por descarte. No juzgo voces, velocidad ni pronunciación.
- **Sin internet en el navegador de prueba:** la IA respondió siempre 503. No sé qué habría dicho ante los casos del importante 2. Tampoco abrí la «Escucha real» ni el video, que están fuera de la app.
- **Módulo 12 sin haber hecho los anteriores:** el modo de prueba abre todo con progreso vacío. Un alumno real llegaría con más vocabulario, y algunas ayudas podrían cambiar.
- Para el menor 1 recorrí por programa las listas de palabras, fichas y reglas de A1. No miré los ejercicios ni las lecturas de esas lecciones: «accendere» podría salir ahí.
- Los menores 2 y 4 a 13 los vi una vez; no los repetí.
- Navegador de escritorio con tamaño de teléfono, no un iPhone real. Solo tema claro.
- El italiano lo juzga una IA, no un nativo.

Capturas en `docs/loop/capturas/ronda-15/principiante/`.
