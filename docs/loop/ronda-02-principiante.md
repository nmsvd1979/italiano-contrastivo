# Ronda 02 · Principiante

Lector simulado (IA con el papel de un hispanohablante que no sabe italiano); no es un alumno real ni un nativo. 375 × 812, progreso vacío, tema claro, tiempo «Normal».
Recorrido: Hoy → Entrada del módulo 1 → lección 1 «Vocabulario: saludar y ser cortés» completa (palabras, ejemplos, texto, regla, práctica, «Ahora tú», prueba reprobada con 3/6, práctica repetida, prueba aprobada con 6/6) → lección 2 «Presentarte» hasta la práctica 5 de 6. Unas 150 pantallas.
Capturas en `docs/loop/capturas/ronda-02/principiante/` (no se suben a git); el nombre va entre paréntesis.

## Medidas

| Medida | Valor |
|---|---|
| A1 · impiden avanzar | 0 |
| A2 · no impiden avanzar | 2 |
| A3 · errores de consola | 0 vistos (ver límites) |
| B1 · pide algo no enseñado ni glosado | 7 |
| B2 · no se sabe qué hacer o qué se pide | 5 |
| B4 · errores de italiano o traducción | 1 (y 1 dudoso) |
| E1 · ganas al terminar la lección 1 | 3 de 5 |
| E2 · toques hasta el primer ejercicio | 2 («Empezar» y «Ya lo leí: preguntas») |

**A2**
1. El resultado de la IA sale con la primera línea tapada en la Entrada, pregunta 5. Se lee solo «perfecto para el nivel A1!»; falta «La IA no encontró errores: ¡El texto es». Pasó las dos veces que lo probé (`entrada-q5c`, `ia-tapada2`).
2. «Corregir con IA» en «Ahora tú» seguía en «Corrigiendo…» tras más de 17 segundos, sin aviso ni salida; me fui sin corrección (`a4c`).

**B1** (todas en la lección 1)
1. Regla, práctica 4 de 6: «Adiós y buena suerte» pide *fortuna*. Sin glosa; la pista es «Arrivederci e buona _______» (`p4`, `p4c`).
2. Práctica 12/16: «Gracias, allá todo va bien» pide *lì*, *tutto* y el orden «va tutto bene». Sin glosa (`e12c`, `e12d`).
3. Práctica 13/16: «Solo estoy mirando, gracias» pide ordenar *sto solo guardando*. Ni las palabras ni el orden se enseñaron (`e13b`).
4. Prueba 1/6: «Disculpe, ¿está libre aquí?» pide *è*. Yo solo conocía «come sta» = «cómo está» y escribí «sta libero» (`t1`, `t1e`).
5. Prueba 2/6: «Estoy lleno» pide *sono* (`t2b`).
6. Prueba 3/6: «Estoy embarazada» pide *sono*. Acerté solo porque la corrección anterior me lo dijo (`t3b`).
7. Prueba 5/6: «ya no bebo» pide *non bevo più*. Se glosan las palabras, no el orden (`t5b`).

No cuento como fallo las opciones falsas sin glosa de la Entrada («Sì, ho fame», «Sì, sono stanco/a oggi»): se acierta igual (`entrada-hecha` fue sobrescrita; ver el paso «Ciao! Come stai?»).

**B2**
1. «Marca hasta 3 errores, los más importantes»: parece una orden para mí, no lo que hará la IA (`entrada-q5b`).
2. «Mi orden también es correcto… tú decides»: no sé italiano, no puedo decidir (`p5b`, `e13b`).
3. «Tu versión es distinta»: equis roja, «la usaste bien», «el italiano a veces admite las dos» y «la IA ve un posible error», todo junto. No sé si acerté (`t1e`).
4. «gracias · no cambia» y debajo «cambio regular: otra correspondencia» (`grazie`): no significa nada para mí y se contradice.
5. «Completa el diálogo»: Bianchi dice «Non c'è male, grazie» y le sigue Francesca presentándose a Stefano. Son dos conversaciones pegadas (`dialogo-mezcla`).

**B4**
- Rechaza «Ciao, sei tu Ana?» para «Hola, ¿eres Ana?» y la tacha en rojo con «Se dice: Ciao, tu sei Ana?» (`p5b`). Hasta donde sé (fuera del papel), las dos son italiano correcto; falta que lo confirme un nativo.
- Dudoso: *buongiorno* y *buonasera* figuran como «opaca: hay que aprenderla», y *buonanotte* como «cambio regular ue → uo», aunque las tres llevan *buon-* (`palabras-fin`).

**E3 · Los tres momentos más pesados**
1. Reprobar la prueba (3/6) por cosas que nadie me enseñó y tener que repetir 16 ejercicios (`fin-prueba`).
2. La práctica de 16 que se vuelve de 23 por los repasos (`e17`).
3. Mirar «La IA está revisando tu versión…» sin poder hacer nada: 18 segundos en la prueba 2/6 (`t1c`, `t2b`).

## Graves

**G1. La prueba de la lección 1 no mide la lección 1 y bloquea el avance.** (`t1`–`t6b`, `fin-prueba`)
- Qué pasó: la lección enseña saludos. Las seis frases son «está libre», «estoy lleno», «estoy embarazada», «esta es la farmacia», «ya no bebo» y «no me gusta Rossini». No aparece *buongiorno*, *buonasera*, *buonanotte*, *ciao*, *arrivederci* ni *prego*. Mis tres fallos fueron por *essere/stare* y *non… più*; en los tres la app dijo «La forma de la lección la usaste bien», y aun así reprobé.
- Por qué es grave: *essere* se enseña en la lección 4, que está bloqueada hasta aprobar esta. La pantalla previa promete que «lo que se mide es el tema de la lección», y no se cumple. Aquí un principiante abandona.
- Propuesta: (a) hacer la prueba con situaciones de saludo («Son las 9 de la noche y llegas a una cena: saluda», «Despídete de tu jefe», «Te dan las gracias: responde»); (b) si la forma de la lección está bien, contar el punto y mostrar lo demás como nota; (c) si una frase necesita *è* o *sono*, glosarla.

## Importantes

**I1. La práctica pide palabras no vistas sin ayuda, aunque la ayuda existe.** (`p4`, `e12c`, `e13b`)
Esperaba el recuadro «Palabras que aún no viste», que sí sale en 15/16 y en la prueba. Propuesta: mostrarlo siempre que falte una palabra (*fortuna*, *lì*, *tutto*, *guardando*) o cambiar esas frases por otras de saludo.

**I2. Tacha en rojo un orden correcto y me deja a mí la decisión.** (`p5b`)
«Ciao, sei tu Ana?» se marcó mal. Al ordenar palabras no se consultó a la IA, que al escribir sí se consulta. Propuesta: guardar los dos órdenes, o quitar *tu* para que haya una sola solución.

**I3. La corrección se contradice y ofrece dar por bueno un error.** (`t1e`, `e12d`, `t5b`)
Con «Scusi, sta libero qui?» leí que «el italiano a veces admite las dos», que la IA ve un error y un botón «Aceptarla igual: mi versión también es correcta». Son más de diez bloques de texto y hay que bajar para leerlos. Propuesta: si la IA ve un error, quitar la frase «admite las dos» y el botón; dejar un veredicto, la frase corregida y una línea de motivo; el resto en «¿Por qué?».

**I4. Tras reprobar, la práctica no trabaja lo que fallé y la prueba es idéntica.** (`v1`–`v19`, `w1`–`w6`)
En la segunda práctica no tuve que producir *è libero*, *sono* + adjetivo ni *non… più*. Después volvieron las mismas seis frases en el mismo orden: saqué 6/6 de memoria. Propuesta: empezar por lo fallado (3 a 5 ejercicios) y usar otras frases en el segundo intento.

**I5. La IA bloquea la pantalla sin salida.** (`t1c`, `t2b`)
Entre 4 y 18 segundos con el único botón apagado. Propuesta: mostrar de inmediato la comparación con la respuesta guardada y agregar la opinión de la IA cuando llegue, con límite de unos 6 segundos y «Seguir sin la IA». (Había otros lectores a la vez; la espera real puede ser menor.)

**I6. «Ahora tú» no avisa del error justo donde produzco.** (`a3`)
Es el mejor ejercicio de la lección. Escribí «Buonasera professora, come stai?» (tú en vez de usted, el punto de la regla) y la app no dijo nada: solo mostró un modelo. El botón de la IA queda fuera de la vista y no respondió. Propuesta: comprobar sin IA lo esencial (*buonasera* y *sta*) con la pista que ya existe en la práctica («Trato: es de tú; aquí se habla de usted»).

**I7. Mucha repetición de reconocer y poca de producir.** (`e1`, `e2`, `e5`)
*Buongiorno* salió en 9 ejercicios o tarjetas antes de la prueba, casi siempre para elegir «buenos días». *Buonasera*, el centro de la regla, solo se emparejó y se eligió; nunca hubo que escribirla hasta «Ahora tú». *Prego* tampoco se escribe nunca. Propuesta: cambiar los «¿qué significa…?» repetidos por situaciones («Son las 20 h, entras a una tienda: ¿qué dices?»).

**I8. Al terminar, «Hoy» no reconoce lo hecho.** (`hoy`, `hoy2`)
El plan era «Entrada y primera lección» y «Escucha». Al volver, las dos filas habían desaparecido y había cuatro tareas nuevas, empezando por «Repaso», aunque la app dijo que las palabras volvían «desde mañana». Se siente como no haber avanzado. Propuesta: dejar la fila hecha con su marca y presentar lo nuevo como «Si quieres seguir».

## Menores
- **Texto de la IA tapado** en la Entrada (A2.1). Propuesta: que la fila de botones no cubra el resultado, y que «Corregir de nuevo» no sea verde: compite con «Dije lo mismo».
- **Pista inútil:** escribí «chao» y dijo «Empieza con «C» y tiene 4 letras», que ya cumplía (`L1-h`). Mejor: «en italiano ese sonido se escribe *ci*».
- **«dove è»** recibe solo un hueco como pista (`p6b`); mejor «se juntan: dov'è».
- **«Ciao, come si chiama?»** con usted se rechaza sin decir que *ciao* es informal (`e15b`).
- **Emparejar con un error** termina con todo en verde y un «No es así» rojo que no dice qué palabra repasar (`empareja-ok`). Mejor: «Listo, con 1 error: buongiorno».
- **«Acertaste 1 de 6»** tras la regla, sin contar los dos que salieron con pista (`s1`). Mejor: «1 a la primera, 2 con pista».
- **Barra de progreso** vuelve a cero en las frases clave de la Entrada (`entrada-fin`) y en la práctica no coincide con el contador: 10/16 con la barra en 38 % (`e10`).
- **Frases raras para saludar:** «Ho già un piatto, grazie» aparece hasta en «Ya puedes decir» (`fin-L1`); «Ciao, sono nuova su Tatoeba» (`e9`).
- **«Prueba ≈ 30 s»**: son seis frases escritas; no es creíble. «Refuerzo: 10 frases, 1 min», tampoco (`v18`, `hoy2`).
- **El segundo diálogo no dice quién habla** (`expl1c`) y pregunta por «el primero» y «quien responde».
- ***Buon giorno* y *buongiorno*** conviven sin explicación (`entrada1`, `L1-b`). La app acepta las dos, y eso está bien.
- **«No digas / Di»** queda debajo del botón, sin señal de que hay más (`expl2`, `L2-dc`).
- **Lección 2:** el «error típico» «Voi come *os* chiamate?» es de España, no de Latinoamérica. Tres de seis ejercicios son «Yo me llamo X».
- **«La usas con tu pareja»** en «Cómo empezar» da por hecho que tengo pareja (`como-empezar`).

## Qué está bien
- Se empieza en 2 toques, y el diálogo inicial se entiende tocando cada frase.
- La tabla de la regla es clara, sobre todo *buonasera* frente a *buonanotte* (`expl2`), igual que la de *mi chiamo* (`L2-dc`).
- La pista «*scusa* es de tú; aquí se habla de usted» explica justo el error (`e3b`).
- Acepta «Buon giorno» separado, «Buongiorno» por «Salve», «Mi chiamo» sin *io* y «Rossini non mi piace», con explicación de la IA (`w6`).
- La situación de «Ahora tú» (las ocho de la noche, entra tu profesora) es excelente.
- La lección 2 arranca mejor: el punto es uno, se ve marcado y se contrasta con el español.

## Qué no pude comprobar
- **El sonido.** No oigo: no juzgo voces ni dictados, y respondí los de escucha por lo ya visto o adivinando. Mis dos dictados fallados no son culpa de la app; inflaron los repasos (7) y bajaron el 9/16. «Escuchar todo el texto» sí avanzó de frase en frase.
- **Consola:** resumí la salida en parte de los pasos y pude perder algún error; los que imprimí completos no tenían ninguno.
- El teclado del teléfono tapando campos, el tema oscuro, el audio externo, el video y el resto del módulo.
- El comodín de la prueba: lo vi, no lo usé.
- Si las esperas de la IA son iguales con un solo usuario.
