# Ronda 12 · Diseñador

**Quién escribe:** una IA (Claude) en el papel de diseñador de producto móvil. No es una persona, ni un alumno real, ni un hablante nativo. Las notas sirven para comparar rondas, no para afirmar que alguien aprende.

**Qué se miró:** la app compilada en `http://localhost:4317/`, a 375 × 812, en claro y oscuro, con un perfil nuevo en modo de prueba.
- Fijas: Hoy, Ruta, módulo 1, un ejercicio antes de responder (lección «Essere y avere»), un error corregido y Progreso.
- Sorteadas: `#/conversar`, `#/verbos`, `#/fichas`, `#/oido`, `#/real` y `#/hito/A1`.

**Qué se usó de verdad:** una práctica de 15 ejercicios con su repaso completo; una tanda de 10 verbos; dos tandas de oído de 12; tres conversaciones con mensajes y una vacía; un registro de «Italiano real»; el examen A1 entero hasta el resultado y un segundo intento hasta las lecturas.

Capturas en `docs/loop/capturas/ronda-12/disenador/` (carpeta fuera de git).

## Resumen

| Gravedad | Cuenta |
|---|---|
| Graves | 0 |
| Importantes | 4 |
| Menores | 17 |

| Medida | Valor |
|---|---|
| A1 · Impiden avanzar | 0 |
| A2 · Roto, cortado, tapado o que no responde | 7 |
| A3 · Errores de consola propios | 0 |
| F1 · Jerarquía | 4 |
| F2 · Tipografía y espacio | 4 |
| F3 · Color e identidad | 4 |
| F4 · Respuesta y movimiento | 3 |
| F5 · Acabado | 3 |
| F6 · Novedad | 3 |
| F7 · Toques < 44 px / contraste insuficiente | 1 / 0 |

## Importantes

### I1 · La «×» de la práctica de verbos no hace nada
- **Pantalla:** `#/verbos` → «Practicar este grupo» o «Practicar «piacere»».
- **Qué hice:** toqué la «×» antes de responder y con el panel de corrección abierto. Repetido seis veces, en claro y oscuro, entrando por distintos caminos.
- **Qué se vio:** la práctica sigue igual. En esa pantalla no hay barra de pestañas, así que solo se sale terminando los 10 verbos o con el gesto de volver del navegador. La «×» enlaza a `#/verbos`, que es la dirección en la que ya se está. En Oído, la práctica de lección, «Italiano real» y el examen la «×» sí funciona.
- **Por qué no es grave:** se puede terminar la tanda y salir.
- **Capturas:** `59-verbos-practica-antes-x`, `60-verbos-practica-tras-x`, `61-verbos-x-con-panel`, `99-verbos-x-oscuro`.
- **Propuesta:** que la «×» cierre la práctica y devuelva la lista con el tiempo y el verbo que estaban elegidos.

### I2 · «La IA no vio errores» cuando la IA nunca respondió
- **Pantalla:** `#/conversar/m08` → «Terminar».
- **Qué hice:** con la IA sin respuesta (503), envié «Io sono fame. Yo quiero una pizza con el queso.» y «Tu sono mio amigo», y toqué «Terminar». Repetido en m01, m02 («Io sono venti anni») y m08, y también sin escribir nada.
- **Qué se vio:** «Escribiste o dijiste 2 mensajes; la IA no vio errores.» Sin escribir nada: «0 mensajes; la IA no vio errores», y aun así «Se sumaron ~1 min a «Escribir y hablar»».
- **Por qué importa:** da por bueno un italiano equivocado que nadie revisó. No la marco grave porque la pantalla anterior avisa que la IA no respondió y porque la práctica es opcional; es la más cercana a serlo.
- **Límite:** el 503 lo provoqué yo al cortar la red externa. Que la IA no responda no es el hallazgo; lo es el mensaje de cierre.
- **Capturas:** `40-conversar-errores-sin-ia`, `41-conversar-no-vio-errores`, `42-conversar-terminar-vacio`, `100-conversar-no-vio-errores-oscuro`.
- **Propuesta:** contar solo los mensajes revisados: «Escribiste 2 mensajes. La IA no respondió, así que nadie los revisó.» Sin mensajes, volver sin resumen ni minutos.

### I3 · En el examen, el horario se corta y no avisa que sigue hacia el lado
- **Pantalla:** `#/hito/A1`, lectura «L'orario di Valentina».
- **Qué hice:** llegué en los dos intentos y la volví a abrir al retomar, en claro y oscuro.
- **Qué se vio:** la tabla mide 520 px en un espacio de 335. Solo se ven lunes, martes y miércoles; el corte cae justo tras «mercoledì» y parece el final. Jueves y viernes quedan fuera, sin sombra ni aviso. Al desplazarla desaparece la columna de las horas.
- **Por qué importa:** dos de sus cinco preguntas tienen la respuesta en el jueves (examen de biología y partido de voleibol). Se puede fallar el examen por no saber que había más tabla.
- **Capturas:** `95-hito-horario-sin-desplazar`, `96-hito-horario-desplazado`, `97-hito-horario-oscuro`.
- **Propuesta:** en el teléfono, mostrar el horario por día (cinco bloques con hora y actividad). Si se mantiene la tabla: columna de horas fija, borde difuminado y «Desliza para ver jueves y viernes».

### I4 · Las preguntas de «Leer» del examen se responden de memoria
- **Pantalla:** `#/hito/A1`, preguntas después de «Ya lo leí: preguntas».
- **Qué hice:** abrí las preguntas del horario en los dos intentos y tras retomar; en el primero recorrí las tres lecturas.
- **Qué se vio:** «Según el horario, ¿a qué hora es el encuentro con el profesor de inglés?» sin el horario a la vista ni un botón para volver a él. Los únicos controles son las tres opciones y la «×». El botón «Ya lo leí» no avisa que no se vuelve. Salir y retomar sí muestra el texto otra vez, pero reinicia sus preguntas.
- **Por qué importa:** «Leer» exige 60 % para aprobar, y así mide memoria además de comprensión.
- **Capturas:** `88-hito-lectura-pregunta`, `t-33`, `98-hito-pregunta-oscuro`.
- **Propuesta:** un botón «Ver el texto» en cada pregunta de lectura, que lo abra encima sin perder la pregunta. En las de escucha puede quedar como está: ahí sí se avisa.

## Menores

1. **Verbos · passato prossimo:** al elegirlo, los botones pasan a «Practicar… (Presente)» y se practica el presente. El rótulo lo dice, pero no explica por qué (`90-andare-pp-boton`, `91-andare-pp-practica`). Propuesta: practicarlo, o decir «Este tiempo se practica en su lección».
2. **Verbos · piacere:** la tabla da «gustar: io piaccio…» sin avisar que se usa al revés («mi piace»), y en passato prossimo dice que el participio concuerda «con quien hace la acción», que aquí se entiende mal: concuerda con lo que gusta (`47-verbo-piacere`, `56-piacere-presente`). Conviene que lo valore el profesor.
3. **Verbos · lista:** 155 verbos en unos 5.200 px, sin buscador ni traducción a la vista.
4. **Verbos · fin de tanda:** solo ofrece «Volver a los verbos»; en Oído sí hay «Otra tanda» (`51-verbos-fin`).
5. **Italiano real · jerarquía:** el botón verde principal es «Hecho · registrar 10 min»; «Abrir el recurso», que es la tarea, queda secundario. Registré 30 min sin abrir nada (`65-real-claro`).
6. **Italiano real · cierre:** al registrar vuelve a Hoy sin confirmar nada, y la misma propuesta sigue como pendiente (`72-real-tras-hecho`, `73-real-segunda-vez`).
7. **Italiano real · consejo sin salida:** propone un podcast explicado en inglés y sugiere usar otro en español o italiano, sin enlace ni «Otra propuesta».
8. **Examen · presentación:** dos párrafos muy densos antes de empezar; «Antes de empezar» queda bajo el pliegue (`74-hito-claro`). Propuesta: una lista de cinco partes con minutos y las reglas en un desplegable.
9. **Examen · cronómetro:** al retomar vuelve a 0:00 y el «total» baja de 58 a 54 y luego a 53 min (`79-hito-retomar`, `95-hito-horario-sin-desplazar`).
10. **Examen · avance:** en los seis textos la barra empieza de nuevo en cada uno y no dice «texto 2 de 6» (`k-50`).
11. **Examen · parte oral:** pide «unos 60 segundos» y el contador dice «de unos 3 min»; sin micrófono, igual pide «Escucha tu grabación» (`83-hito-oral-hablando`, `84-hito-oral-0`).
12. **Ordenar palabras:** el «?» queda solo y fuera del margen izquierdo antes de colocar fichas (`e-08`).
13. **Textos de corrección:** «frase guardada» y «la respuesta de la app» son lenguaje interno; un dictado correcto dice «¡Correcto!» dos veces (`q-13r`); con «sono» en lugar de «ho», la pista solo dice que es una palabra corta, no que se confundió ser con tener (`16-pista`).
14. **Fin de práctica con 0 de 15:** «Paso completado ✓» y «Seguir», sin ofrecer repasar la regla (`q-14`).
15. **Fichas:** una página de casi 4.800 px sin índice; la sangría deja una columna angosta y el italiano no se distingue del español (`62-fichas-claro`).
16. **Ruta:** en cada módulo solo responde el título; el icono y la descripción no (`07-ruta-claro`).
17. **Detalles de acabado:** en Conversar, «Enviar» es más alto que el campo y el aviso de micrófono termina en «).:» (`36-conversar-hablar`); «Versión local» flota en medio de las prácticas de Verbos y Oído (`48-verbos-practica`); el enlace «fuente» de Verbos mide 42 × 20.

## Cómo se contó

- **A1 = 0.** Todo lo que empecé se pudo terminar.
- **A2 = 7:** la «×» de verbos (I1), el cierre falso de Conversar (I2), la tabla cortada (I3), el cronómetro que se reinicia (menor 9), el contador oral que contradice la consigna (11), el «?» fuera del margen (12) y «Enviar» desalineado con el aviso mal puntuado (17).
- **A3 = 0.** Los únicos errores de consola fueron los 503 que provoqué al cortar la red externa.
- **F7:** medido por programa en las doce pantallas, en claro y oscuro, y en varios estados de respuesta. Un solo control bajo 44 px («fuente»). Ningún texto bajo 4,5:1 (3:1 en texto grande); comprobé que el medidor detecta un texto de bajo contraste puesto a propósito.

## Por qué esas notas

- **F1 · 4:** Hoy, Ruta, módulo y ejercicio dejan claro qué hacer, con un solo botón principal. Bajan «Italiano real» y la presentación del examen.
- **F2 · 4:** buen ritmo, y dos letras con función clara (una para la interfaz, otra para el italiano). Bajan Fichas y los párrafos del examen.
- **F3 · 4:** la pareja terracota (español) y verde (italiano) con resaltado ámbar es propia y enseña. El modo oscuro la conserva.
- **F4 · 3:** la corrección es lo mejor de la app: muestra lo dicho, lo correcto, la diferencia marcada y la causa; lo fallado vuelve y se retoma donde se dejó. Baja por la «×» muerta, el cierre falso y el registro sin confirmación.
- **F5 · 3:** modo oscuro cuidado y sin desbordes de página, pero la tabla cortada está justo en el examen.
- **F6 · 3:** el contraste de dos bandas y la ruta en hilo se alejan de la plantilla; Conversar, Verbos y Fichas siguen siendo tarjetas claras con botones.

## Lo que comprobé y estaba bien

- Oído: en 12 de 12 preguntas el archivo que suena corresponde a la palabra que la app da por correcta (comparé archivos, no escuché).
- El resultado del examen cuadra con lo que respondí en «Escuchar» (2 de 21) y «Leer» (9 de 15), y el total de 20 % sale de la suma de las partes.
- En las lecturas de escucha, el desplegable «fuente y traducción» no revela el texto.
- Salir a mitad de una práctica o del examen y volver conserva el avance.

## Límites

- Navegador de prueba, no un iPhone: no se evaluó el teclado real, los gestos, la vibración ni la fluidez de las animaciones, solo capturas fijas.
- No escuché ningún audio y no hay micrófono.
- **IA externa:** en la primera práctica la app envió sola algunas respuestas de prueba a su servicio de IA (frases como «bo» o «Fame voi avete?», sin datos personales). Desde ahí corté toda conexión externa y respondí 503. Por eso no evalué cómo se ve una conversación cuando la IA sí responde.
- No abrí enlaces externos.
- Usé `navegar.py` a través de un envoltorio propio, guardado fuera del proyecto, que agrega mediciones y el corte de red.
- El modo de prueba abre todo; Ruta y Progreso los miré también en modo normal, vacíos. No vi la app con semanas de uso.
- Los comentarios sobre italiano (menor 2) son de una IA, no de un nativo.
- No comprobé si las lecturas de los módulos tienen también los problemas I3 e I4.
