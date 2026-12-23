# Ronda 04 · Lector principiante

**Lector simulado (IA), no un alumno real ni un hablante nativo.** Hace el papel de un hispanohablante que empieza de cero. Sirve para comparar rondas, no para afirmar que alguien aprende.

- Fecha: 2026-12-23, de 15:17 a 15:40. Perfil nuevo, 375 × 812, sin modo de prueba.
- Recorrido: Hoy → Entrada del módulo 1 → lección 1 entera (Palabras, Ejemplos, Lectura, Regla, Práctica, Ahora tú, Prueba) → prueba reprobada a propósito (6/12) → práctica otra vez → prueba aprobada (10/12) → Hoy → repetición de la prueba para verificar hallazgos (9/12) → lección 2 hasta el ejercicio 3 de su práctica.
- Capturas: `docs/loop/capturas/ronda-04/principiante/`.

## Medidas

| Medida | Valor | Detalle |
|---|---|---|
| A1 | 0 | Nada impidió avanzar |
| A2 | 4 | IA que responde «no disponible» a ratos; «Lo marcado…» sin nada marcado; punto suelto en «Ordena las palabras»; botones pegados al terminar la Entrada |
| A3 | 5 como mínimo | Todos iguales: respuesta 503 al pedir la IA. En la repetición de la prueba no miré la consola, puede haber más |
| B1 | 3 | «state», «vado» y «è» (es) |
| B2 | 4 | «no cambia · cambio regular»; dos «toca ahora» a la vez; tres pantallas dicen distinto qué sigue; pista de «te» que no orienta |
| B4 | 0 en el contenido fijo; 2 en explicaciones de la IA | Ver menores 1 |
| E1 | 4 de 5 | Seguiría: las correcciones enseñan. Baja un punto por la prueba |
| E2 | 2 toques | «Empezar» y «Ya lo leí: preguntas» |
| E3 | ver abajo | |

**E3, los tres momentos más pesados**
1. Reprobar la prueba: «Practicar otra vez» son otros 16 ejercicios (más 2 de repaso) antes de los 12 de la prueba.
2. Práctica de la lección 1: anuncia «Son pocos ejercicios», pero son 16 y a mí me volvieron 9: 25 seguidos.
3. Las 15 palabras seguidas (tarjetas, parejas y preguntas), justo después de las 8 frases clave de la Entrada.

## Graves
Ninguno.

## Importantes

### I1. En la prueba, un acento que falta reprueba aunque lo de la lección esté bien
- **Pantalla:** Prueba, lección 1.
- **Se vio:** la portada promete «Si lo de la lección está bien, cuenta, aunque falle otra parte de la frase». Pero «Scusi, chi e questa signora?» → «No es así. […] Falta el acento: se escribe «è», no «e»». Igual con «Scusa, dov'e il bagno?». En la misma prueba, «Come sta voi oggi?» (verbo mal) sí recibe «Lo de la lección está bien. Cuenta como acierto».
- **Por qué importa:** la lección es de saludos y «scusi/scusa» estaban bien. Un error de verbo se perdona y un acento no. En la repetición, estas dos frases más I2 dejaron la nota en 9/12 («Casi»), con todos los saludos correctos.
- **Propuesta:** contarla como acierto y mostrar el aviso del acento, que está muy bien escrito.
- **Verificado:** dos veces con «chi e», una con «dov'e».
- **Capturas:** `80-rep7.png`, `80-rep10.png`, `62-voi-res.png`.

### I2. Rechaza una frase correcta que la propia app enseñó
- **Pantalla:** Prueba, «Hola, ¿cómo se llama usted? (usted = Lei)».
- **Se vio:** «Buongiorno, Lei come si chiama?» → «No es así. Mira la diferencia», con la frase tachada y «Se dice: Buongiorno, come si chiama?».
- **Por qué importa:** la Entrada enseñó «Lei come si chiama?» = «¿Usted cómo se llama?», y la consigna da «usted = Lei». Además dice «Lo marcado es lo que tu versión no tenía» y no hay nada marcado. «Buonasera signora, Lei come sta?» sí se acepta.
- **Atenuantes:** la IA la revisa después y, si no responde, aparece el comodín «Mi versión también es correcta». Por eso no la pongo como grave. En la primera vez la IA no estaba disponible; en la segunda seguía revisando a los 4,5 segundos y la frase terminó contada como fallo.
- **Propuesta:** aceptar «Lei» como sujeto opcional sin depender de la IA.
- **Verificado:** dos veces.
- **Captura:** `80-rep12.png`.

### I3. Pide formas que no se enseñaron y la ayuda no las muestra
- **Pantallas y citas:**
  - Prueba: «Buenos días. ¿Cómo están hoy? (ustedes = voi)» espera «Come **state** oggi?». Hasta ahí solo se vieron «stai» y «sta». La portada promete «Las palabras que aún no viste aparecen como ayuda».
  - Práctica 13/16: «Me voy a dormir, buenas noches.» da «dormire = dormir», pero no «**vado**», que es lo difícil. Solo salió en la frase de ejemplo de «buonanotte».
  - Prueba: «¿quién **es** esta señora?» da «chi» y «questa», pero no «è».
- **Por qué importa:** el principiante no tiene cómo saberlo y adivina. En otra frase la ayuda sí da «sto = estoy», así que es un hueco, no un criterio.
- **Atenuante:** en «state» el error se perdona. En «vado» y «è» no.
- **Propuesta:** glosar también las formas de verbo no enseñadas («state = están», «vado = voy», «è = es»).
- **Verificado:** «state» salió en las tres pruebas; «vado», en práctica y repaso; «è», en las tres pruebas.
- **Capturas:** `61-voi.png`, `48-vado.png`, `80-rep10.png`.

## Menores
1. **Explicaciones de la IA inexactas.** «fortuna buona»: «Hiciste un calco del orden en español», pero en español se dice «buena suerte» (`37-porque.png`). «Ola John!»: «Falta la letra 'h' inicial», como si «hola» fuera italiano (`66-pr8.png`). La corrección final es buena en ambos y avisa que puede equivocarse.
2. **IA no disponible a ratos:** «La IA no está disponible ahora (quizá se agotó la cuota gratuita de hoy)». Minutos después respondía, así que el motivo confunde. No sé si pasa igual en la app publicada (`10-p5-ia.png`, `55-ia.png`).
3. **Etiquetas que se contradicen:** «gracias · no cambia» y debajo «cambio regular»; igual en «scusi» y «scusa». En la lista final, «opaca: hay que aprenderla» (`21-fin-palabras.png`).
4. **Qué sigue:** al terminar la lección, «Siguiente: Presentarte»; en Hoy, «Empezar · Video»; en el módulo, «Video y textos» dice «Se abre cuando termines lo anterior». Además «Escucha», que estaba en el plan de hoy, desaparece y entra «Video» (`74-aprobada.png`, `75-hoy-despues.png`, `89-modulo.png`).
5. **Dos etapas con «toca ahora»** en el módulo: «Escucha real» y «Lecciones» (`15-modulo.png`).
6. **Pista vacía en la lección 2, regla, 5 de 6:** al escribir «te» responde «Es una palabra muy corta, de una o dos letras». En la práctica, con «me», la pista es excelente: «del español sale «me», pero en italiano es «mi»». Usar esa en ambas (`86-l2-te.png`, `88-l2-me-pista.png`). Visto una vez con «te».
7. **Falta de ortografía, trato distinto:** en la práctica «bongiorno» es fallo; en la prueba «arivederci» se acepta con aviso (`44-verresp.png`, `58-pr2.png`).
8. **Tiempo de la lección 2:** Hoy dice «6 min» para ejemplos, regla, 6 + 15 ejercicios, Ahora tú y prueba. Parece poco (`75-hoy-despues.png`).
9. **Lo fallado en Palabras y en frases clave no vuelve** en esa sesión («prego», «Può ripetere?»); en la práctica sí.
10. **«Palabras que aún no viste»** incluye «professoressa» y «dormire», que ya salieron en tarjetas.
11. **Punto suelto** antes de poner palabras en «Ordena las palabras» (`34-p5.png`).
12. **Botones pegados** «Ver las lecciones» y «Ver el módulo» (`14-fin-entrada.png`).
13. **Pregunta que no mide:** «Io mi chiamo Luis» con opciones Sara, John y Luis: se acierta por el nombre.
14. **Opción absurda en la Entrada:** «Enferma, con mucha fiebre desde ayer» se descarta sola.

## Qué está bien
- Se empieza en 2 toques y siempre hay un botón principal claro.
- La regla de la lección 1 es una tabla corta, por situación, con el «No digas / Di».
- Pistas que enseñan: «scusi es de usted (Lei); aquí se habla de tú»; «Aquí también se podría decir «ciao», pero en el audio suena otra palabra».
- «Ahora tú» detectó sin IA los dos calcos: «Buonanotte» para saludar y «Come stai» a la profesora (`54-ahora-tu-res.png`).
- Acepta versiones correctas distintas: «Buon giorno», «Scusami», «Di niente», «congratulazioni», «Mi chiamo» sin «io», «Salve, come sta Lei oggi?».
- Reprobar no castiga: muestra lo que falló, la regla, y la práctica siguiente usa justo esas frases.
- Repetir la prueba y sacar 9/12 no quitó la lección completada.

## Qué no pude comprobar
- **Audio:** no oigo. Los dictados los respondí adivinando, así que varios fallos de la práctica (7/16) son míos, no de la app. No sé si las voces suenan bien.
- iPhone real, teclado del teléfono y si el italiano suena natural a un nativo.
- El video externo (no lo abrí) y la prueba de ubicación.
- La lección 2 desde el ejercicio 3 de la práctica.
- El tiempo real de una persona: yo avanzo mucho más rápido.
