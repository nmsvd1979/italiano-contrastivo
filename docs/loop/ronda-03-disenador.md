# Ronda 3 · Informe del diseñador

**Quién escribe:** una IA con el papel de diseñador de interfaces móviles. No es una persona, ni un alumno real, ni un hablante nativo. Sirve para comparar rondas, no para afirmar que alguien aprende.

**Cómo se miró:** app servida en `localhost:4319`, 375 × 812, claro y oscuro, navegador de prueba con perfil propio. Doce pantallas fijas, más la práctica completa de una lección (15 ejercicios y 10 repasos), «Ahora tú» y la prueba (una vez fallada y dos aprobadas). Casi todo en modo de prueba; Hoy, Ruta, Progreso y Entrada también en modo normal. La franja superior del modo de prueba no se contó. Capturas en `docs/loop/capturas/ronda-03/disenador/`.

## Medidas

| Medida | Valor | Detalle |
|---|---|---|
| A1 · Impiden avanzar | **0** | |
| A2 · No impiden avanzar | **2** | Resaltado que tapa letras (M1) y terminaciones partidas (M2) |
| A3 · Errores de consola | **0 vistos** | Medido en un recorrido aparte: las pantallas fijas en claro y 9 ejercicios en cada tema. Límite: ver «No pude comprobar» |
| F1 · Jerarquía | **4** | Un botón principal claro por pantalla y paso actual marcado. Baja en Progreso con datos: muy larga y con mucha letra |
| F2 · Tipografía y espacio | **4** | Serif para el italiano y sans para el español: ayuda y se mantiene. Baja por los guiones partidos y por rótulos de 11 px |
| F3 · Color e identidad | **4** | Terracota para el español, verde para el italiano y amarillo para lo que cambia: sistema propio y con sentido |
| F4 · Respuesta y movimiento | **3** | Acierto, error y pista se distinguen bien; el error de orden no muestra la diferencia y puede acabar en un «¡Correcto!» falso |
| F5 · Acabado | **4** | Oscuro cuidado y sin desborde horizontal; quedan detalles pequeños |
| F6 · Novedad | **3** | El par español/italiano es propio; Hoy, Progreso y Práctica extra siguen siendo tarjetas claras con botones |
| F7 · Toque de menos de 44 px | **7** | 6 en las doce pantallas y 1 en la portada de la lección |
| F7 · Contraste insuficiente | **0** en textos activos | Aparte: fichas ya usadas de «Ordenar», 1,39:1 en claro y 1,68:1 en oscuro. Están inactivas y su palabra se lee arriba, así que no se cuentan |

**Detalle de F7 (toque), medido:** ficha «a» de «Ordenar» 40 × 46; en Progreso con datos, «Leer más» 61 × 20 y cuatro enlaces «Te faltan ~75 min · …» de 190 a 220 × 17; en la portada de la lección, «Todos los verbos» 110 × 20. Contraste calculado sobre el color real de texto y fondo: mínimo 4,5:1, o 3:1 en texto grande.

## Graves
Ninguno.

## Importantes

### I1 · Al ordenar mal, la app no dice qué está mal y puede responder «¡Correcto!» a una frase imposible
- **Pantalla:** ejercicio «Ordena las palabras», claro y oscuro (2 de 2 errores probados).
- **Qué se ve:** con «Lui mi aiutato traslocare a ha», el panel dice «Son las mismas palabras en otro orden. Lo habitual aquí es…». El título pide «Mira la diferencia», pero no hay ninguna palabra resaltada, a diferencia de los otros ejercicios. Debajo aparece «Mi orden también es correcto… tú decides». Al tocarlo sale el panel verde «¡Correcto!» y el ejercicio no vuelve al repaso. Con «Ha mi telefonato a mezzanotte» sale el mismo mensaje. «¿Por qué?» abre la regla del participio, que no trata del orden.
- **Por qué importa:** «lo habitual» sugiere que la otra frase también vale, y se pide juzgar a quien todavía no puede. No es grave porque la frase correcta sigue a la vista y el «¡Correcto!» solo sale si la persona lo pide.
- **También en la prueba:** con «Abbiamo ordinado», que la propia app explica como error, se ofrece igual «Aceptarla igual: mi versión también es correcta» (un comodín por prueba).
- **Propuesta:** resaltar las palabras fuera de lugar; decir «Este orden no funciona: “mi” va antes de “ha”»; mostrar el botón solo si la IA confirma o duda, nunca ante un error ya reconocido; y, si se acepta, decir «Aceptada por ti» en tono neutro en lugar de «¡Correcto!».
- **Capturas:** `ej-08-r2`, `ej-08-midecision`, `orden-real-error-oscuro`, `orden-porque-oscuro`, `prueba-1-error-oscuro`.

### I2 · El primer día, Progreso dice que llegar a B2 tomará «unos 288 años»
- **Pantalla:** Progreso, tarjeta «Tu ritmo», tras 10 minutos de uso.
- **Qué se ve:** «En las últimas 4 semanas, 0 h por semana… A tu ritmo de las últimas 4 semanas serían unos 288 años».
- **Por qué importa:** reparte 10 minutos entre cuatro semanas que no han pasado. El dato no significa nada y desanima justo después de terminar la primera lección.
- **Propuesta:** no proyectar hasta tener al menos 2 semanas de uso; antes, «Llevas 10 min. En dos semanas podremos estimar tu ritmo». Después, limitar la cifra («más de 5 años») y ofrecer un paso concreto.
- **Captura:** `progreso-ritmo-recorte`.
- **Límite:** visto en modo de prueba; en modo normal no acumulé uso para confirmarlo.

## Menores

| # | Pantalla | Qué se ve | Por qué importa | Propuesta | Captura |
|---|---|---|---|---|---|
| M1 | Error, frase de dos líneas | El fondo amarillo de «sull'autobus» tapa la parte baja de la «g» de «mangiato» | Se ve roto en el punto de más atención | Más interlineado o menos relleno en el resaltado | `u58o-1-15-c` |
| M2 | Explicación, portada de la lección y pista | Terminaciones partidas: «verbos en - / are», «no - / ado», ««- / ido»» | Son justo lo que se enseña | Guion que no se parte o terminación sin salto | `leccion-claro`, `u58`, `ej-09-pista` |
| M3 | Práctica | La barra cuenta solo aciertos y el número cuenta ejercicios: en «14 / 15» va por un tercio | Parece que no se avanza | Que ambos midan lo mismo, o marcar los fallos en otro color | `u58-14-15-w` |
| M4 | Error de opción y de dictado | «La frase guardada dice…»; «Escribiste» aunque se eligió una opción; «No coincide con lo que se dijo» repite lo anterior | Lenguaje interno que no explica | «Se une: su + l' = sull'»; «Elegiste…»; quitar la línea repetida | `u58o-1-15-c`, `ej-05-r1` |
| M5 | Progreso con datos | «Tu ritmo» y «Tu semana» con mucho texto, y cuatro enlaces de 17 px de alto | Cuesta encontrar el dato y tocar | Un dato por tarjeta, el resto en «Cómo se calcula», y filas de 44 px | `progreso-semana-recorte` |
| M6 | Ruta y barra inferior | Rótulos de etapas y pestañas a 11 px | Pequeños, aunque con buen contraste | 12 px como mínimo | `ruta-claro` |
| M7 | Ruta | Solo el módulo 1 lleva número; en Progreso lo llevan los doce | Cuesta relacionar las dos pantallas | Numerar todos | `normal-ruta-full` |
| M8 | Prueba no superada | «Lo que falló» lista la frase correcta, sin lo que se escribió | No se puede comparar | Añadir la respuesta propia tachada | `prueba-fallida-oscuro` |
| M9 | Tarjeta de palabra | Los botones de audio de la frase van antes de la frase | Se ve el control antes que el contenido | Frase primero, audio después | `palabra-claro` |
| M10 | Ordenar | La ficha «a» mide 40 px de ancho | Algo justa para el dedo | Ancho mínimo de 44 px | `ej-08-parcial` |

## Qué está bien
- **El par español/italiano** (terracota arriba, verde abajo, amarillo en lo que cambia) enseña con el color y se repite en explicación, ejercicios y cierre.
- **El panel de error de hueco, escritura y dictado**: lo que dijiste, lo que se dice, la palabra marcada y una causa concreta («terminaste en “-ado”, como en español»). Al completar y al escribir hay pista antes de la respuesta.
- **«Ahora tú»** detectó «comprado» y lo explicó sin usar la IA.
- **Fin de lección**: «Ya puedes decir», con tres frases reales, vale más que una medalla. La prueba fallida dice «Todavía no» y qué hacer.
- **Modo oscuro**: pensado, no invertido, y sin fallos de contraste en textos activos.
- **Hoy** en modo normal: se entiende qué toca, cuánto dura y dónde empezar sin bajar la pantalla.
- Al volver a una práctica a medias, la app la retoma donde quedó.

## No pude comprobar
- **Audio:** no lo escuché. Tampoco vibración ni sonidos.
- **Movimiento:** solo vi capturas fijas (una pilló el fundido entre pantallas). F4 no juzga la fluidez.
- **iPhone real:** ni Safari, ni teclado en pantalla, ni márgenes del sistema. Es Chromium simulado.
- **IA:** en los errores de orden salió «La IA está revisando…» y luego el mensaje de reserva. No sé si respondió; con respuesta, I1 podría verse distinto.
- **Consola:** en la sesión principal recorté parte de las salidas y pude no ver algún error; el 0 viene del recorrido aparte.
- **Fin de lección con nota intermedia**, fin de módulo y Progreso con semanas de uso.
- El italiano no se evaluó: no es el papel de este informe.
