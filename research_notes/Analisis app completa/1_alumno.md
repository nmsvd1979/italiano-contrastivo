# Diagnóstico como alumno: qué hace que se aprenda poco o mal

Fecha: 2026-12-16. Recorrido en local a 375×812 con Chrome real (Playwright). No se modificó el repositorio. Capturas y scripts en `/private/tmp/claude-502/s/583342010247/scratchpad/alumno/` (prefijos `01_`–`28_` la primera pasada; `p_`, `q_`, `s_` la segunda).

Marcas: **Visto** = lo vi en pantalla o en el registro. **Verificado en código/datos** = lo leí en el archivo indicado. **Supongo** = lo deduje y hay que comprobarlo. **Duda de italiano** = no soy hablante nativo: va como pregunta.

**Aviso de método:** en la segunda pasada usé el «modo de prueba» de la propia app (`localStorage` `italiano-contrastivo.preview = 1`), que abre todas las unidades y usa una base de datos aparte. Así llegué a pantallas bloqueadas. Un alumno normal no ve esto: todo lo marcado como «preview» habla de contenido y pantallas, no de cómo se desbloquea la ruta real.

---

## 1. Relato del recorrido

**Primera pasada (perfil limpio, ruta normal).**
«Hoy» muestra «A1 · Módulo 1 de 12». Hice la Entrada del módulo 1 (diálogo, 5 preguntas): acerté 1 y fallé 3 a propósito. Tras fallar, «No es así» y la opción correcta en verde, sin explicación de la palabra clave y sin segundo intento. Hice la cápsula 1 («Vocabulario: saludar y ser cortés»): 4 fichas «Fíjate», 2 «¿Qué significa?» y 26 ejercicios «Quieres decir» (escribir una palabra), con 15 frases distintas. Acerté 4 de 15 a la primera. Completé el resto con un resolvedor que memoriza la frase de «Se dice». En «Ordena las palabras» mi script se atascó; fue un error de mi script (elegía fichas de la fila de respuesta), no lo cuento como fallo de la app.

**Segunda pasada (modo de prueba, rutas por hash).**
Recorrí: Textos reales, Salida (escribir y hablar), Fluidez (pasada 1 y botón de siguiente), Cierre del módulo 1 (8 frases), una unidad de A2 (u83, de a2m03: práctica, escucha, prueba), Práctica extra (oído, acento, leer más, escribir, hablar), Hito A1 (parte 1) e inicio de A2, Diagnóstico, Progreso, Biblioteca, Débiles y Repaso.

**No pude hacer ni comprobar:**
- Repaso con tarjetas vencidas: no sembré tarjetas (sin tarjetas aparece «No tienes repasos pendientes»). Qué pide y cómo califica: no visto.
- Audio: en mi navegador sin audio no se oyen las frases. Por eso no pude probar «Escucha y escribe» (dictado), «Preguntas por voz» ni cuándo se activa «Siguiente pasada» en Fluidez (siguió desactivado tras 25 s).
- IA gratuita y corrección por IA: no configurada en mi perfil; no probé el botón de IA.
- Hito A2 (solo vi la descripción), y las partes oral y dictado del hito.
- Práctica con respuesta «Mi versión también es correcta» en distintos ítems (el ítem de prueba cambia y no pude aislar uno).
- Cápsulas 2–4 de A1 y los pasos de A2 que no están en u83.

**Cuentas medidas:**
- Cápsula 1 (primera pasada): 26 ejercicios, 15 frases distintas (11 repeticiones); 17 «¡Correcto!», 14 «No es así» (la sesión completa); todas las respuestas escritas son 1 palabra.
- Ejercicios de oído: 2 opciones en los 5 que vi (eco/ecco, fato/fatto, copia/coppia, nono/nonno, pala/palla).
- Cierre del módulo 1: 8 frases escritas, sin opciones.
- Toques por minuto y minutos de audio: **no medidos** (el cronómetro marcó «0 min» tras una cápsula).

---

## 2. Problemas priorizados

Orden: primero lo que más aprendizaje quita o lo que engaña al alumno. Pantalla, qué pasa, por qué perjudica, captura, arreglo.

**P1. Respuesta válida rechazada, con datos (cápsulas y Cierre).** **Verificado en datos.** En `items_A1.json` hay dos ítems con la misma pista «¿Hola? ¿Hay alguien?»: `it_cloze_s_4387186_ERR_VOC_SALUTI` acepta solo «Ciao» y `it_cloze_s_4387187_ERR_VOC_SALUTI` solo «Salve». **Visto:** en la primera pasada «Ciao» fue correcta en uno y rechazada en el otro. **Visto (Cierre):** «Ciao, John! Come va?» para «¡Hola, John! ¿Cómo estás?» dio «No es así»; «Come va» es una forma común. **Duda de italiano:** cuál es la forma más natural; confirmar con un nativo. Perjudica: el alumno aprende que hay una sola respuesta. Arreglo: lista de respuestas aceptadas por ítem (los sinónimos de Tatoeba y los de la IA revisada) y aviso «también vale X».

**P2. El detector de escritura no ve errores conocidos.** **Visto.** En «Escribir → Mi propio texto» probé «Ho uno amico. La latte è fredda. Sono molto cansato. Qual'è il tuo nome?». Respuesta: «No encontré ninguno de los 19 tipos de error». Cero de cuatro. La app lo dice con honestidad («no quiere decir que el texto esté bien»), pero el alumno sigue sin corrección. Perjudica: escribe y cree que está bien. Captura: `q_escribir_detector.png`. Arreglo: sustituir por una corrección real (IA gratuita con el encargo ya preparado, o lista de errores de la lengua ampliada) y no mostrar «no encontré» como si fuera un sí.

**P3. Cierre del módulo: una respuesta escrita sin pistas y con 7 de 8 para pasar.** **Visto.** 8 frases, sin opciones; con 80 % o más pasa el módulo (7 de 8). La pantalla de entrada dice «sin ... mi versión también es correcta», pero el ítem muestra «Ya usaste el comodín de esta prueba» (el texto del comodín viene de `web/src/ui/items/Write.tsx:71`). Incoherencia entre lo que promete la entrada y lo que se ve. Perjudica: el alumno no sabe si puede declarar una variante. Arreglo: un solo mensaje y decir cuántos comodines quedan desde el inicio.

**P4. «¿Qué significa?» y las fichas «Fíjate» se responden por eliminación.** **Visto.** Las 3 opciones son las frases de la ficha recién leída. Acierta sin reconocer nada nuevo. Arreglo: distractores de otras fichas y repaso diferido.

**P5. Ejercicios de «Quieres decir»: una palabra, una sola forma y repetición en la misma sesión.** **Visto.** 26 ejercicios, 15 frases, 11 repeticiones en menos de 15 minutos; la misma frase vuelve al final sin cambiar la pregunta. Perjudica: memoria inmediata, no recuerdo espaciado. Arreglo: volver a la frase con otra forma (otra palabra que falta, otra opción) y espaciarla en el repaso de días siguientes.

**P6. Al fallar, el campo se bloquea y no hay segundo intento.** **Visto.** «Este ejercicio volverá al final para que lo repases». Perjudica: el alumno no escribe la forma correcta en el momento en que la acaba de ver. Arreglo: un reintento inmediato con la forma correcta en diferencia, y solo después volver al final.

**P7. La barra de progreso retrocede en la cápsula.** **Visto.** «1 / 15» pasa a «26 / 26». Arreglo: contar ejercicios únicos; mostrar los reintentos aparte.

**P8. El resumen de la cápsula no cuadra.** **Visto.** «Acertaste 4 de 15», con 26 ejercicios mostrados. Arreglo: un criterio de conteo, dicho en la pantalla («15 frases; 4 a la primera»).

**P9. Opciones de oído: solo 2, en todos los que vi.** **Visto** (5 de 12 en la práctica extra y en la cápsula). Perjudica: se acierta el 50 % por azar. El feedback sí explica («Era «fatto»», «la diferencia: la doble es una pausa más larga»), y eso es bueno. Arreglo: 3 opciones con dobles y simples mezclados, y repetir el par.

**P10. Acento: las dos opciones tienen el mismo texto y solo cambia el subrayado.** **Visto.** «burocrazia» y «burocrazia», con «zi» o «cra» subrayado. El feedback aclara bien («En italiano: democrazia. En español (democracia) el acento va en «cra»»). Perjudica: el alumno no sabe qué sílaba se mira hasta que falla. **Supongo** que el subrayado es poco visible en pantalla; no lo medí. Arreglo: mostrar la sílaba en mayúscula o con acento en la misma palabra, y decir antes qué se mide. Supongo que muchos alumnos no saben qué es una sílaba tónica; hay que confirmarlo con alguien que enseñe a hispanohablantes.

**P11. En la Salida, lo escrito cuenta poco y es una sola tarea.** **Visto.** «Escribir mi mensaje»: mínimo 20 palabras para dar el paso por hecho; el botón «Revisar» usa solo el detector (P2). Perjudica: escribir 20 palabras sin errores detectados parece bien. Arreglo: pedir una frase concreta (no un tema) y corregirla con la IA gratuita o con una lista de errores.

**P12. Hablar: se autoevalúa sin rúbrica y sin pronunciación.** **Visto.** «La app no mide tu pronunciación» y los juegos de rol con «Mejor después de» (orden sugerido). Perjudica: el alumno dice algo y se da por bueno. Arreglo: una rúbrica de 3 criterios (sé qué decir, lo dije en italiano, lo entendieron) y una frase escrita antes para leer.

**P13. Fluidez: «Siguiente pasada» depende del audio.** **Visto que no se activa en mi navegador sin audio** (25 s). **Supongo** que hay que escuchar la pasada entera; si el audio falla, el alumno queda bloqueado. Verificar en el iPhone. Arreglo: permitir avanzar con el botón y registrar el tiempo, no el audio.

**P14. Ruta: las etapas del módulo no se abren al tocarlas.** **Visto.** «Textos reales», «Salida», «Fluidez» y «Cierre» parecen pasos y no responden. Solo sirve el botón de abajo. Arreglo: abrir la etapa si está habilitada; si no, decir qué falta.

**P15. Hoy muestra la variable sin procesar.** **Visto y verificado en código:** `web/src/ui/TodayScreen.tsx:44` tiene `"Es solo una guía: el plan sigue aunque pases de {DAILY_MIN_SECONDS / 60} min."`. Es una cadena normal, no una plantilla. Arreglo: usar comillas invertidas (`` ` ``) o concatenar, y mostrar 30 min.

**P16. Dos lecturas o más del Leer más etiquetadas A1 con textos de A2.** **Visto.** «Il giorno dell'esame» (A2, 67 palabras) y «Il treno in ritardo» (A2) están en el listado; el listado es «Leer más» (A1 y A2 mezclados). Arreglo: filtrar por nivel real y decir el nivel de cada texto antes de empezar.

**P17. Recursos de la Biblioteca explican en inglés o en italiano.** **Visto.** «Leggiamo: explica en inglés» y «Piacere!: explica en i[nglés]»; la app dice «Pensado para estudiantes que hablan inglés». Perjudica: un hispanohablante encuentra una barrera extra. Arreglo: marcar el idioma de la explicación y priorizar los que explican en español (Aula Fácil ya lo hace).

**P18. Progreso: «Ya sabes hacer 0 de 89» con autoevaluación.** **Visto.** La lista es de lo que la app dice que sabes hacer, marcado por ti. Perjudica: un número de avance que no mide nada. Arreglo: separar «marcado por ti» de «comprobado con ejercicios» y mostrar solo el segundo como avance.

**P19. Hito A1 y A2: dicen «adivinar no alcanza», pero hay 2 opciones.** **Visto en la descripción; no comprobado a fondo.** Hito A1: 58 ítems (40 de reconocimiento, 12 escritos, 6 dictados) más 4 textos, ≈ 28 min, aprobado con 65 % y 60 % por parte. Hito A2: 41 + 14 + 6 + 5 textos, ≈ 30 min, con texto propio de 70–90 palabras. El informe previo dice que con 2 opciones adivinar aprueba una parte de 10 preguntas el 38 % de las veces (cálculo, no lo repetí). Arreglo: contar la proporción de dos opciones en el hito y subirla a 3.

**P20. Textos reales: «voz humana» que es de voluntarios.** **Visto.** «Dictado con voz humana: 8 frases grabadas por una persona (Tatoeba)». La app lo dice en otro lado como voluntarios sin verificar como nativos (commit 113d143 del repo). Supongo que el alumno lo lee como «hablante nativo». Arreglo: decir «voz de un voluntario, no verificada como nativa» también aquí.

**P21. Ejercicios de A2 (u83) con dos opciones y un contraste de tiempo verbal.** **Visto.** Práctica: «Contavo sempre i passi» frente a «Ho contato sempre i passi» (imperfecto frente a pasado compuesto) y «All'improvviso il cielo diventava scuro» frente a «è diventato». El contraste es real y bien elegido; el problema es el formato de dos opciones. Arreglo: 3 opciones (con un error de tiempo y uno de calco) y un ejercicio de escribir la forma.

**P22. Pruebas de escritura A2: feedback claro, pero no pude aislar un ítem.** **Visto:** «Lui rideva mentre lei piangeva.» dio «¡Correcto!». Los ítems cambian con el progreso, así que no pude comprobar acento, mayúsculas ni calco sobre el mismo ítem. Queda pendiente.

**P23. Repaso sin datos para probar.** **No visto.** Sin tarjetas vencidas aparece «No tienes repasos pendientes». Pendiente: sembrar tarjetas y probar qué pide y cómo califica.

**P24. Entrada de Entrada: 5 preguntas del mismo tipo seguidas.** **Visto.** 5 de elegir, sin escribir ni hablar. Supongo que es lo que más se olvida. Arreglo: cambiar 2 por una pregunta de escribir la respuesta en italiano simple.

**P25. Contraste de notas confusas en «Fíjate».** **Visto.** «No es lo mismo: Buongiorno, tu sei Ana?» pone un saludo correcto como error. Arreglo: una regla por ficha con su uso (ciao informal, buongiorno formal y de día). Duda de italiano para un nativo.

**P26. Preguntas de comprensión que se aciertan por longitud, género o nombre.** **Visto** en la Entrada (p. ej. «Cansada» frente a «Bastante bien»; «Francesca» para «la chica»). Supongo que la correcta es a menudo la más larga (el informe previo la midió en ~60 %; no lo repetí). Arreglo: barajar y quitar pistas de género y nombre.

**P27. Un error de «bene» sin explicación.** **Visto.** Tras «Mal» (incorrecto) para «¿Cómo está Stefano?», el feedback muestra «Bene grazie, e tu?» y nadie dice que «bene» = «bien». Arreglo: mostrar la palabra clave traducida y pedir la respuesta otra vez.

**P28. Diagnóstico «Qué sabes y qué no» con 6 preguntas por módulo.** **Visto en la pantalla de entrada.** «La mitad te pide escribir» y «si sabes 5 de 6, queda sabido». Primer ítem: «Escucha la frase y elige cómo se escribe» (depende del audio, no probado). Arreglo: contar cuántas de las 6 son escritas en el resumen.

---

## 3. Lo que funciona bien (no tocar)

- Diseño visual claro en 375 px.
- Diálogos con 🔊 y traducción oculta hasta tocar: obliga a intentar antes de leer.
- El feedback de error con diferencia tachada («Dijiste» / «Se dice») es claro y dice la forma correcta.
- «Ver la regla» y «Ver ficha» dentro del fallo.
- Feedback de acento y de oído con explicación (aunque el formato de P9 y P10 se puede mejorar).
- Honestidad de la app: «Escrito por la IA, sin revisión de un nativo»; Biblioteca: «No evalué la calidad del italiano del curso»; detector: «no quiere decir que el texto esté bien».
- Hito y Cierre dicen qué piden, cuántas partes hay y qué porcentaje aprueba.
- Práctica extra sí tiene rutas propias (#/oido, #/acento, #/leer, #/escribir, #/hablar). Mi fallo al pulsar las tarjetas fue de navegación, no de la app.

---

## 4. Lo que no pude recorrer, y por qué

- **Repaso**: sin tarjetas vencidas no hay ejercicio (P23).
- **Audio**: dictados, «Escucha y escribe», «Preguntas por voz», «Siguiente pasada» de Fluidez y oído: el navegador de prueba no reproduce audio.
- **IA gratuita**: no configurada; no probé «Pedir una corrección más completa» ni el botón de IA del Cierre.
- **Hito**: solo empecé la parte 1 de A1 y vi la descripción de A2.
- **Cápsulas 2–4 de A1** y pasos de A2 fuera de u83.
- **Modo de prueba**: usé el modo de prueba de la app para llegar a las pantallas bloqueadas. No es la experiencia de un alumno normal.
- **Toques por minuto y minutos de audio**: no medidos.
- **Sin hablante nativo**: todo lo de italiano va como duda.
- **Reddit, TikTok e Instagram**: no entran en la app.

**Qué no toqué:** el repositorio. Solo escribí esta nota. Detuve el servidor Vite que inicié en la segunda pasada (ver el final de mi mensaje).
