# Ronda 05 · Informe del principiante

**Quién lee:** un lector simulado (IA) que hace de hispanohablante sin italiano. No es un alumno real ni un hablante nativo. Las respuestas equivocadas fueron elegidas a propósito; la nota de ganas es una estimación, no un sentimiento medido.

**Recorrido hecho (2026-12-23, 375 × 812, perfil vacío, unos 20 minutos):** Hoy → Entrada del módulo 1 → lección «Vocabulario: saludar y ser cortés» completa (Palabras, Ejemplos, Diálogo, Regla, Práctica guiada, Práctica, Ahora tú, Prueba) → prueba reprobada a propósito (4/12) → práctica de nuevo (15/16) → prueba aprobada (12/12) → Hoy → segunda lección hasta el ejercicio 6 de 6 de la práctica guiada.

Capturas: `docs/loop/capturas/ronda-05/principiante/`.

## Medidas

| Medida | Valor | Detalle |
|---|---|---|
| A1 · Impiden avanzar | 0 | |
| A2 · Fallos que no impiden | 3 | M1, M2, M3 |
| A3 · Errores de consola | 3 | Los tres iguales: «Failed to load resource: the server responded with a status of 503 ()», al pedir la revisión de la IA. En dos la app avisó en pantalla y se pudo seguir; en el tercero dio la pista normal |
| B1 · Pide algo no enseñado ni glosado | 2 | M4 y M5 |
| B2 · No se sabe qué hacer o qué se pide | 3 | M6, M7, M8 |
| B4 · Errores de italiano o traducción | 2 | G1 y M9, ambos en textos de la IA. En el contenido fijo no vi ninguno (no es revisión de un nativo) |
| E1 · Ganas de seguir | 4 de 5 | Seguiría: corrige con precisión, acepta otras formas y el final muestra qué ya puedo decir. No es 5 por lo largo de repetir 16 ejercicios tras reprobar |
| E2 · Toques hasta el primer ejercicio | 2 | «Empezar · Entrada y primera lección» → «Ya lo leí: preguntas» |

**E3 · Los tres momentos más pesados**
1. Tras reprobar, «Practicar otra vez»: otros 16 ejercicios antes de volver a la prueba, con los mismos tres dictados de frase entera de la primera vez («Scusi, signora.», «Grazie mille, signora.», «Prego, Anna.»).
2. Práctica, ejercicios 6, 7 y 8: tres seguidos de escuchar y escribir.
3. Correcciones largas de la IA (Práctica 13 y 15, Prueba 9): la hoja repite lo mismo en el resumen, «Error», «Por qué», «Cómo mejorarlo» y «Así quedaría», y hay que desplazarse dentro de ella.

## Graves (1)

### G1 · La IA enseña que «Buon giorno» es un error, y la app lo usa y lo acepta
- **Pantallas:** práctica guiada 4 de 6 y Práctica 15 / 16.
- **Cita (15 / 16):** «Error: «Buon giorno» → «Buongiorno»», «Recuerda: buongiorno va siempre junto.» **Cita (4 de 6):** «Por qué: Calco de la separación en español.»
- **Lo contradice la propia app:** el primer texto dice «Buon giorno, Professor Rossi, come sta?» y lo hace practicar como frase clave; Práctica 5 / 16 y Prueba 12 / 12 dieron «¡Correcto!» a «Buon giorno».
- **Por qué importa:** la regla «va siempre junto» es falsa (las dos grafías existen; lo digo por conocimiento general, no lo consulté en un diccionario) y culpa al alumno de un calco por copiar lo que la app le enseñó.
- **Gravedad:** es grave por la letra de la vara («enseña algo falso»). El daño práctico es pequeño: quien obedezca escribirá «buongiorno», que está bien.
- **Repetido:** 2 de 2 veces en que la IA revisó una frase con «Buon giorno» y otro error. Si es lo único distinto, la app lo acepta sin consultar a la IA. En «Ahora tú», la IA sí aceptó «Buona sera».
- **Propuesta:** no dejar que la IA marque lo que el corrector propio ya acepta (igualar «buon giorno / buona sera / buona notte» antes de enviarle la frase) y añadir una nota en la Entrada: «también se escribe buongiorno».
- **Capturas:** `39.png`, `56.png`, `49.png`, `84.png`, `03-entrada.png`.

## Importantes (1)

### I1 · Al fallar, «Se dice» muestra una respuesta que nunca se enseñó
- **Pantalla:** Prueba, preguntas 2 y 7 (primer intento) y 10 (segundo).
- **Cita 1:** «hasta luego (al despedirse)»; escribí «a presto» → «Se dice: a dopo». La palabra enseñada es «arrivederci». En la misma hoja la IA dice «Así quedaría: «arrivederci»».
- **Cita 2:** «Disculpa, ¿dónde está el baño?»; escribí «Scusi, dove è il baño?» → «Se dice: Scusa, dove si trova il bagno?», con «si» y «trova» resaltados. Lo visto en la práctica es «dov'è il bagno?».
- **Por qué importa:** justo al fallar, el alumno memoriza otra cosa, y el resaltado le hace creer que «è» estaba mal cuando su error era «Scusi». Además hay dos respuestas distintas en una hoja, y el resumen final vuelve a la enseñada («arrivederci», «Scusa, dov'è il bagno?»).
- **Repetido:** 3 veces (dos frases; la del baño, en los dos intentos).
- **Propuesta:** en un error, mostrar siempre la respuesta enseñada; usar la versión más parecida solo cuando la respuesta se da por buena. Como mucho, «También se dice: a dopo».
- **Capturas:** `65.png`, `70.png`, `82.png`, `83.png`, `76-reprobada.png`.

## Menores

| N.º | Pantalla | Qué se vio | Propuesta | Captura |
|---|---|---|---|---|
| M1 (A2) | Entrada, «¿Se parecen al español?» | En las burbujas verdes no se ve la marca «hay que aprenderla»: es del mismo verde. «Piacere» se ve marcada en la burbuja blanca y no en la verde, aunque al tocarla dice «hay que aprenderla» | Otro color o un borde para esa marca | `100-marca-invisible.png` |
| M2 (A2) | Misma pantalla | El punto queda solo al comienzo de la línea siguiente: «Francesca» / «. Tu come ti chiami?» | Unir el signo a la palabra | `100-marca-invisible.png` |
| M3 (A2) | «Entrada completada ✓» | «Ver las lecciones» y «Ver el módulo» están pegados, sin espacio y con distinta altura | Separarlos o dejar uno | `17.png` |
| M4 (B1) | Práctica guiada 5 de 6 | «Adiós y buena suerte.» pide «buona fortuna», sin glosa ni aparición anterior. Se deduce porque las fichas vienen dadas | Glosar «fortuna» | `40.png` |
| M5 (B1) | Prueba 7 / 12 | «¿dónde está el baño?» solo glosa «è». «dov'è il bagno» había salido una vez, de fondo, en un dictado. Atenúa que lo de la lección cuenta aunque falle el resto | Glosar «bagno» y «dov'è» | `70.png` |
| M6 (B2) | Tarjetas y lista de palabras | «gracias (no cambia) · cambio regular»: parece contradictorio y no se explica ninguno de los dos términos | «igual en masculino y femenino»; quitar «cambio regular» si no trae ejemplo | `24-lista.png` |
| M7 (B2) | Antes de la prueba | «Tienes un comodín si tu versión también es correcta.» No se entiende hasta que se falla | «Una vez puedes dar por buena una respuesta que la app no reconoció» | `63.png` |
| M8 (B2) | Hoy, al volver | Quedaba solo «Escucha · «Saludar»» (15 min); al volver ya no estaba y había dos filas nuevas, «Video» y «Lección», sin aviso | Mantener la fila o decir por qué cambió | `01-hoy.png`, `86-hoy2.png` |
| M9 (B4) | Práctica 15 / 16 | La IA explica «professora» → «professoressa» con «El título en italiano lleva doble 'ss'». El cambio es la terminación «-essa», no una letra doble | Explicación fija para esa palabra | `56.png` |
| M10 | Prueba 10 / 12 | El comodín aprobó «Scusi…» («Aceptada por ti») aunque la app ya había dicho «Trato: «scusi» es de usted (Lei); aquí se habla de tú», y el final dijo «12/12 a la primera» | No ofrecerlo si el error es el de la lección, y contarlo aparte | `83.png`, `85.png` |
| M11 | Prueba, al fallar | «Solo hay una respuesta guardada», pero la app muestra o acepta varias para esa frase («Prego» y «Di niente») | Cambiar el texto | `69.png` |
| M12 | Práctica 6 / 16 | Dictado de «Scusi, signora.»: «¿Por qué?» explica buonasera y buonanotte | Mostrar la fila de scusa / scusi | `51.png` |
| M13 | Antes de practicar | «Entre medio hay tres dictados cortos»; hubo siete ejercicios de escuchar y escribir (tres de frase entera y cuatro de una palabra) | «siete ejercicios de escucha» | `44.png` |
| M14 | Varios ejercicios | «Palabras que aún no viste: stai / vado / domani» en palabras ya vistas en ejemplos, y otra vez en el repaso | «Ayuda» como título | `79.png` |
| M15 | Paso completado | «Prueba de la lección (≈ 80 s)» para 12 respuestas escritas; parece poco para un principiante (no lo medí con una persona) | Revisar el cálculo | `80.png` |
| M16 | Entrada, frases clave | Fallé «Non capisco.» y no volvió a preguntarse. Lo mismo con «buonasera» en Palabras; esa sí vuelve en la práctica | Repetir lo fallado al final | `10-frases-ej.png` |
| M17 | Prueba 5 / 12 | Con «Como state oggi?» dice que el resto «puede ser otra forma correcta o un error que la app no reconoce»; «Como» es español y en la práctica guiada sí se corrigió | Marcar «come» cuando se escribe «como» | `68.png` |
| M18 | Segunda lección, «¿Qué significa?» 2 de 2 | «Io mi chiamo Luis.» con opciones Sara, John y Luis: se acierta por el nombre | Variar la persona y no el nombre | `91.png` |

## Qué está bien
- **Acepta formas correctas distintas de la guardada:** «Buona sera», «buona notte», «Di niente», «Mi scusi», «Salve. Lei come sta oggi?», «Mi chiamo Luis» sin «Io», «Ci vediamo domani» y «Buongiorno, Lei come si chiama?».
- **Pistas precisas:** «Trato: «scusi» es de usted (Lei); aquí se habla de tú»; «Aquí también se podría decir «Ciao», pero en el audio suena otra palabra»; ««te» sale del español; en italiano esta palabra termina en «-i»».
- La IA detectó bien los calcos «Mi vado», «De nada» y «Solo sto».
- Las dos reglas son cortas, con tabla y «No digas / Di».
- «Ahora tú» pide usar lo aprendido en una situación concreta.
- Reprobar no castiga: lista lo fallado, repite la regla y la nueva práctica trabaja las frases falladas.
- Al salir de la segunda lección y volver, siguió en el mismo ejercicio.
- Sin IA, la app avisó y se pudo continuar.

## Qué no pude comprobar
- **El audio:** no oigo. Los dictados los respondí adivinando, así que esos aciertos y fallos no dicen nada de su calidad ni de su dificultad.
- El video y los audios externos (no los abrí) y la práctica hablada.
- Un iPhone real, el teclado en pantalla y el modo oscuro.
- La segunda lección más allá de la práctica guiada.
- Cuánto tarda y cuánto recuerda una persona real.
- M13, M15 y M18 se vieron una sola vez, al igual que los textos de la IA de M9; esta puede responder distinto en otra ocasión.
