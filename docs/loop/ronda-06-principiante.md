# Ronda 06 · Lector principiante

**Lector simulado (IA), no un alumno real ni un hablante nativo.** Hice el papel de un hispanohablante que empieza de cero. Solo leí la vara y la cabecera del navegador; juzgué lo que se ve en pantalla. Fecha: 2026-12-23, `http://localhost:4322/`, 375 × 812, perfil vacío, sin modo de prueba.

**Recorrido hecho:** Hoy → Entrada del módulo 1 → lección 1 completa (Palabras, Ejemplos, Lectura, Regla, Práctica, Ahora tú, Prueba) → prueba reprobada a propósito (4/12) → práctica otra vez (13/16) → prueba aprobada (11/12) → Hoy → lección 2 hasta el ejercicio 5 de 6 de la Regla. Volví a entrar a la prueba y a la regla de la lección 1 para repetir hallazgos. Duró unos 22 minutos de reloj; un lector simulado va mucho más rápido que una persona.

Capturas en `docs/loop/capturas/ronda-06/principiante/` (se citan por número).

## Medidas

| Medida | Valor | Nota |
|---|---|---|
| A1 · impiden avanzar | **0** | |
| A2 · no impiden avanzar | **3** | IA sin respuesta casi siempre (I1); dos botones pegados (m1); marca invisible en las burbujas verdes (m2) |
| A3 · errores de consola | **unos 18, todos iguales** | «Failed to load resource: the server responded with a status of 503 ()», uno por cada consulta fallida a la IA. Ninguno de otro tipo |
| B1 · pide algo no enseñado ni glosado | **2** | «Hasta» de «Hasta mañana» (se glosa «domani», no «a»); el orden «Sto solo guardando» |
| B2 · no se sabe qué hacer o qué significa | **2** | «cambio regular» (m3); el plan de Hoy cambia a mitad del día (m4) |
| B4 · errores de italiano o traducción | **3** | G1, G2 y una explicación de la IA vista una sola vez (ver «Visto una vez») |
| E1 · ganas de seguir | **4** | |
| E2 · toques hasta el primer ejercicio | **2** | «Empezar» → «Ya lo leí: preguntas» → ya hay que responder |

**E3 · los tres momentos más pesados**
1. Reprobar la prueba obliga a rehacer la práctica entera, 16 ejercicios más repaso, antes de volver a la prueba (82, 83, 85).
2. La práctica de la lección 1 justo después de las palabras: 16 ejercicios más 8 de repaso, y empieza con otro emparejar «buongiorno, buonasera, buonanotte, ciao» casi igual al de minutos antes (52, 68).
3. Las palabras: 15 seguidas, en tres vueltas de tarjetas, emparejar y cinco preguntas con la misma forma (21 a 30).

## Graves

### G1 · La prueba da por correcto «Ciao» con usted, justo lo que la lección enseña a no hacer
- **Pantalla:** prueba de la lección 1, «Hola, ¿cómo se llama usted? (usted = Lei)».
- **Se vio:** escribí «Ciao, come si chiama Lei?» → «¡Correcto!» y «La IA dice: tu versión es correcta. La traducción es natural, gramaticalmente correcta y respeta perfectamente el trato formal requerido (Lei).» Las dos veces siguientes escribí «Ciao, come si chiama?» y la app, ya sin mencionar a la IA, mostró como frase modelo **«Ciao, come si chiama Lei?»** (la primera vez el modelo era «Salve, come si chiama?»).
- **Contradicción:** en la práctica de la Regla, «Ciao, come sta oggi?» se rechaza con «Trato: «ciao» es de confianza (tú). Con usted se usa otro saludo.», y la tabla dice «Con amigos, al llegar o al irse: ciao».
- **Por qué es grave:** enseña algo falso según la propia regla de la lección, y en la prueba.
- **Propuesta:** aplicar el control de trato («ciao» + Lei) antes de aceptar, también en la prueba y también cuando la IA apruebe; revisar si la aprobación de la IA queda guardada como respuesta válida (lo parece por el cambio de modelo, no miré el código).
- **Repetido:** 3 de 3 aceptado en la prueba; 2 de 2 rechazado en la práctica. **Capturas:** 81, 92, 99.

### G2 · «felicitazioni», palabra italiana correcta, sale tachada como error
- **Pantalla:** prueba de la lección 1, «felicitaciones por un logro».
- **Se vio:** escribí «felicitazioni» → «No es así. Mira la diferencia», la palabra tachada, «Se dice complimenti» y «Tu error: La respuesta de la app dice «complimenti» (felicitaciones por un logro), no «felicitazioni»».
- **Por qué es grave:** «felicitazioni» existe y sirve para felicitar por un logro. Es lo primero que probaría un hispanohablante, y se va creyendo que está mal: es literalmente enseñar algo falso. Lo atenúa que el texto dice «la respuesta de la app», pero el título y el tachado dicen error.
- Además **no aparece «Mi versión también es correcta»**, que sí se ofrece cuando escribí «gracias» en español o «Di nada».
- **Propuesta:** aceptar «felicitazioni» con la nota «también se dice; en esta lección practicas «complimenti»».
- **Repetido:** 2 de 2. **Capturas:** 77, 91-felicitazioni.

## Importantes

### I1 · Cuando la IA no responde, un calco del español queda como «otra forma de decirlo»
- **Pantallas:** práctica y prueba de la lección 1, frases para escribir.
- **Se vio:**
  - «Me vado a dormire, buonanotte» → «La forma de la lección la usaste bien. Cambia otra parte: puede ser otra forma de decirlo o un error que la app no reconoce.», más «Mi versión también es correcta» y «tú decides». La toqué: «Aceptada por ti», y no volvió en el repaso.
  - «Grazie, Anna. Hasta domani.» y «Grazie Anna. Fino domani.» → el mismo mensaje. «Hasta» es español puro.
  - En la prueba, «Come stano oggi?» (no existe, y la ayuda daba «state») → visto verde, «Lo de la lección está bien. Cuenta como acierto.»
- **Por qué importa:** son los errores típicos que la app promete corregir, y se deja la decisión a quien no sabe italiano. No llega a grave porque muestra la frase guardada y avisa que puede ser un error.
- **Contexto:** la IA respondió 2 veces en todo el recorrido; el resto dijo «La IA no está disponible ahora (quizá se agotó la cuota gratuita de hoy). Inténtalo más tarde.» No sé si es la cuota o este entorno de prueba.
- **Propuesta:** sin IA, reconocer lo evidente: palabra española («hasta»), pronombre sobrante («me vado»), forma que no existe cuando la ayuda ya daba la correcta. En esos casos, no ofrecer «Mi versión también es correcta».
- **Repetido:** 4 frases distintas, mismo resultado. **Capturas:** 63, 65, 66, 69, 78.

## Menores

- **m1 · Botones pegados.** Fin de la Entrada: «Ver las lecciones» y «Ver el módulo» se tocan, sin espacio. (19)
- **m2 · Marca invisible.** En «¿Se parecen al español?», el fondo de «hay que aprenderla» es del mismo verde que las burbujas de la derecha: en «E Lei?» o «piacere» no se ve. También queda un punto suelto al inicio de línea: «Francesca / . Tu come…». (03, 100)
- **m3 · «cambio regular» sin explicar.** Sale solo bajo «grazie», «scusi» y «scusa»; no se dice qué cambia. (27)
- **m4 · El plan de Hoy cambia solo.** Al empezar decía «Escucha · «Saludar»»; al terminar la lección esa fila ya no está y aparece «Video · «Presentarse en la calle»». Además, el fin de lección propone la lección 2 y Hoy propone el video. (01, 88, 89)
- **m5 · «Palabras que aún no viste: stai = estás».** Sale en la práctica y en las dos pruebas, cuando «stai» ya está en la Entrada, la lectura y la tabla de la regla. (58)
- **m6 · Dos grafías sin aviso.** La Entrada dice «Buon giorno» y la lección «buongiorno». Las dos se aceptan, pero nadie explica que son lo mismo. (02, 21)
- **m7 · Tiempos optimistas.** «Práctica · ≈ 3 min» para 16 ejercicios y «Prueba de la lección (≈ 60 s)» para 12 respuestas escritas. (84, 87)
- **m8 · «practica con otros ejercicios», pero los tres dictados son los mismos** («Scusi, signora», «Grazie mille, signora», «Prego, Anna»). En la segunda práctica «Scusa, dov'è il bagno?» sale dos veces seguidas. (82)
- **m9 · Con varios errores se pierde la explicación.** «Scusi, donde è il bano?» → «Tu respuesta no se parece a la frase esperada», aunque sí se parece y el error de trato («scusi» por «scusa») se detecta cuando va solo.
- **m10 · «Come va?» puesto en duda.** «Ciao John, come va?» cuenta como acierto, pero con «puede ser otra forma correcta o un error»; esa pregunta la enseñó la propia Entrada.
- **m11 · Pregunta que no mide nada.** Lección 2: «Io mi chiamo Luis.» con opciones Sara, John y Luis. (94)

## Visto una vez, no repetido
- En «¿Por qué?» de «Buon giorno. Come sta oggi?», la IA escribió: «Recuerda que para 'tú' se usa el final en '-i' (-ai en la primera conjugación)». Es falso: en la primera conjugación es «-i» (parli); «stai» es irregular. No pude repetirlo porque la IA dejó de responder. Si se confirma, sería grave. La captura 47 muestra el comienzo del texto de la IA, no esta frase.

## Qué está bien
- **La corrección propia de la app, cuando reconoce el error, es excelente:** «Trato: «scusi» es de usted (Lei); aquí se habla de tú», «Conjugación de «stare»…», «Pronombre: del español sale «te», pero aquí en italiano es «ti»».
- **«Ahora tú»** (son las ocho de la noche y entra tu profesora) es el mejor momento: escribí «Buonanotte, professoressa. Come stai?» y explicó los dos errores sin IA. (72)
- **Acepta variantes correctas:** «buona sera», «Buon giorno», «Di niente, Anna», «Salve, John!», «Mi scusi», «dove è». Perdona «profesoressa» avisando la ortografía.
- En los huecos con audio: «Aquí también se podría decir «ciao», pero en el audio suena otra palabra».
- La pista con segundo intento ayuda sin regalar la respuesta, y lo fallado vuelve al final.
- La regla es corta y clara en las dos lecciones, con «No digas / Di». (37, 95)
- Reprobar no se siente como castigo: dice qué falló y cómo se dice. El fin de lección muestra lo que ya puedes decir. (82, 88)

## Qué no pude comprobar
- **El audio:** no oigo. No sé si suena ni si está bien. Los dictados los fallé o los respondí por descarte, así que mis notas (8/16, 13/16) no miden dificultad real.
- La IA funcionando con normalidad, el micrófono, los videos externos y el resto de la lección 2.
- El iPhone real, el modo oscuro y el paso de los días (repaso de mañana).
- El italiano lo juzgo como IA, no como nativo.
