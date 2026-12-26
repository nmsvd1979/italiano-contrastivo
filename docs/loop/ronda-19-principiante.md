# Ronda 19 · Principiante (2026-12-25)

**Quién escribe:** una IA que hace el papel de una persona adulta hispanohablante, no técnica, que aprende italiano en el teléfono. No es un alumno real ni un hablante nativo: sirve para comparar rondas, no para afirmar que alguien aprende.

**Recorrido:** (1) desde cero, con perfil vacío y sin modo de prueba: «Hoy», la Entrada del módulo 1 y su primera pregunta; (2) con modo de prueba, módulo sorteado a2m08 («Favores, sugerencias e instrucciones»): la Entrada completa; la lección 113 entera (u100, imperativo con pronombres), con la prueba fallada (5/8), una segunda práctica y la prueba aprobada (8/8); y el comienzo de la lección 114 (u101, imperativo de usted): tarjetas, primer emparejar, ejemplos, regla con sus 6 ejercicios y la pantalla inicial de la práctica. Medida de pantalla: 375 × 812, tema claro.

## Cuentas

| Gravedad | Cantidad |
|---|---|
| Graves | 0 |
| Importantes | 1 |
| Menores | 9 |

| Medida | Valor | Detalle |
|---|---|---|
| A1 · Impiden avanzar | 0 | |
| A2 · No impiden avanzar | 1 | El emparejar de la lección 114 se sale del ancho (menor 1) |
| A3 · Errores de consola | 0 | No se cuentan los 503 de la IA, que el navegador de prueba provoca |
| B1 · Pide algo no enseñado ni glosado | 0 seguros, 2 dudosos | «Dalle» y «succede» (menores 2 y 3) |
| B2 · No se sabe qué hacer | 1 | «Ver ficha» saca de la práctica (menor 4) |
| B4 · Errores de italiano o traducción | 2 | «cos'e» (importante 1) y «Haga lo que le digo» = «Faccia come le dico» (menor 5) |
| E1 · Ganas de seguir | 4 de 5 | Ver abajo |
| E2 · Toques hasta el primer ejercicio | 2 | «Empezar · Entrada y primera lección» → «Ya lo leí: preguntas» |
| E3 · Momentos más pesados | 3 | Ver abajo |

## Graves

Ninguno.

## Importantes

### 1. En el dictado, el aviso «Casi» enseña «cos'e», sin tilde
- **Pantalla:** `#/unidad/u100/practica`, repaso de la segunda práctica (la que sale tras fallar la prueba). Consigna: «Escucha la frase y escríbela en italiano.»
- **Qué hice:** el audio dice «Dimmi cos'è successo.» y escribí «Dimmi cose successo», un error fácil de cometer de oído.
- **Qué pasó:** salió «¡Correcto!», con la frase bien escrita en grande, y debajo: **«Casi: escribiste «cose» y es «cos'e».»** La forma correcta es «cos'è». La nota que dice cómo se escribe la palabra lo dice mal, y contradice la frase de arriba.
- **Confirmado:** 3 veces: una en el recorrido y dos en otro navegador con perfil vacío («Dimmi cos'è questo» y «Dimmi cos'è successo»). Capturas `188.png`, `casi-u100-2.png`, `casi-u100-3.png`.
- **Alcance:** solo lo vi en dictados y con «cos'è». En las traducciones escritas, el aviso de ortografía sí conserva las tildes («posibilità» se escribe «possibilità»). No revisé los dictados de las demás lecciones.
- **Por qué no es grave:** la forma correcta está en grande en el mismo panel. **Por qué no es menor:** es la línea que la persona lee para corregirse, y «e» (y) frente a «è» (es) es un contraste básico.
- **Propuesta:** que el aviso muestre la palabra tal como está en la frase guardada, con su tilde. Además, si lo escrito es otra palabra que existe («cose» = cosas), explicar la diferencia: «cos'è» = qué es.

## Menores

1. **El emparejar de la lección 114 se sale de la pantalla (A2).** `#/unidad/u101/palabras`, «Empareja cada palabra con su significado». Con «immediatamente» e «inmediatamente», las dos columnas piden 395 px. A 375 px la columna derecha llega cortada al borde y, al terminar, el botón «Continuar» queda visible solo a medias; a 360 px no se ve hasta deslizar. A 390 y 393 px casi no se nota. Lo repetí en otro navegador: el toque funciona a 375 px y al deslizar el botón aparece entero, por eso no impide avanzar. Medí a 375 px la primera pantalla de emparejar de todas las lecciones que empiezan por palabras: es la única que se sale (no medí los segundos grupos). No comprobado en un iPhone real. Capturas `emp-375-antes.png`, `emp-375-despues.png`, `emp-360-despues.png`, `emp-360-deslizado.png`. Propuesta: permitir que las columnas se encojan y que las palabras largas se partan o bajen de tamaño.
2. **«Dale esta carta cuando venga. (a ella)» en la prueba (B1 dudoso).** «Dalle» solo aparece en «Explicación completa», que está plegada; la tabla de la regla trae «digli» (a él), pero ninguna forma para «a ella», y la primera práctica tampoco. Puede venir de un módulo anterior; no lo comprobé. Propuesta: añadir «dille, dalle» a la tabla.
3. **«Dime qué pasa.» pide «succede» sin ayuda (B1 dudoso).** En el mismo paso sí se glosa «fare = hacer», más fácil. Escribí «Dimmi che passa», calco típico, y la app solo dijo que era distinta. Puede haberse visto antes. Propuesta: glosar «succedere = pasar, ocurrir» o reconocer ese calco.
4. **«Ver ficha» saca de la práctica sin avisar (B2).** Aparece al fallar un dictado; lleva a la portada de la lección. No se pierde nada («Retomado donde lo dejaste»), pero el nombre no dice adónde va y parece que se perdió el avance. Propuesta: mostrar la regla ahí mismo, como hace «¿Por qué?».
5. **«Haga lo que le digo. (usted)» se arma con «Faccia come le dico» (B4).** Eso es «Haga como le digo». Se resuelve porque las palabras están dadas, pero puede dejar la idea de que «come» es «lo que». Propuesta: cambiar el español.
6. **Lo practicado es más estrecho que lo enseñado.** Los 15 ejercicios de la primera práctica giran en torno a dammi, dimmi, fammi, fallo, digli y datemi. «Vacci», «scrivimi», «prendilo», «parlate» y «non farlo» están en la regla y no se practican ahí; la prueba sí pide «Non dirlo».
7. **Con dos errores, a veces se explica el que menos importa.** En «Damme la palla» (por «Dammi la pala») se marcan los dos, pero solo se explica «pala»; el de la lección queda sin explicar. En «Ahora tú», «digami la ora» no recibió ningún aviso, aunque sí «Dame» y «la acqua».
8. **En la Entrada, el color de «hay que aprenderla» cambia.** La leyenda lo muestra en verde, pero en las burbujas verdes (las de Marco) esas palabras salen en blanco y parecen sin clasificar.
9. **«rapido · masculino»** en la tarjeta: es un adjetivo y la etiqueta confunde. En «possibile» sí dice «masculino y femenino».

## Ganas de seguir (E1): 4 de 5

Seguiría con la siguiente. Lo que más anima:
- **Las correcciones explican mi error, no uno genérico.** «Quando abbia» → «copia el «cuando venga» del español»; «Non lo dici» → «el verbo como en el diccionario»; «aiutare a Tom» → «sobra la «a»»; «incontri» → falso amigo.
- **Acepta otras formas razonables:** «Raccontami di lui», «Parlami», «Passami il secchio», «Dammi la cartina», «quando avrai tempo», «quando arriva», «Dimmi chiaramente».
- **Fallar la prueba no castiga:** dice «Casi», muestra lo fallado y la práctica siguiente empieza justo por eso.
- **«Ahora tú»** pide algo útil de verdad (el agua y la hora) sin poner nota.

No llega a 5 porque tras fallar la prueba hay que hacer otra práctica completa, con frases muy parecidas («Dammi + cosa»).

## Los tres momentos más pesados (E3)

1. **La segunda práctica tras fallar la prueba** (`#/unidad/u100/practica`): 15 ejercicios más 6 de repaso, casi todos «Dammi…» o «Dimmi…».
2. **La primera práctica con muchos fallos:** 15 ejercicios y 8 de repaso seguidos.
3. **La Entrada de a2m08:** 5 preguntas, 8 frases clave con 8 ejercicios, 4 turnos de diálogo, 3 preguntas en italiano y el repaso, antes de llegar a la primera lección.

## Límites

- Soy una IA: las ganas de seguir y el cansancio son una estimación.
- **No puedo oír.** En los dictados y ejercicios de escucha respondí a ciegas la primera vez; no digo nada sobre la calidad del audio, y parte de mis fallos viene de ahí.
- **La IA externa no se pudo probar:** el navegador de prueba no tiene internet y responde 503. Sin ella la app se comporta bien: avisa, deja seguir y no pierde nada. Cuando la app no reconoce una frase («Passami il vino», «Dammi un momento», «Chieda a Tom dove sta»), lo dice y deja decidir a la persona.
- El modo de prueba no trae el historial de quien ya hizo A1 y siete módulos de A2: por eso B1 tiene dos casos dudosos y no seguros.
- El navegador de prueba no pudo tocar «Continuar» en la pantalla desbordada de la lección 114, así que no hice el resto de sus palabras (segundo grupo). Los ejemplos y la regla los abrí por su dirección.
- Es un Chromium con tamaño de teléfono, no un iPhone. El italiano no lo revisó un nativo.
- No vi tema oscuro ni 320 px.
