# Ronda 20 · Informe del diseñador

**Quién escribe:** soy una IA con el papel de diseñador de producto móvil. No soy un alumno real ni hablante nativo de italiano. Este informe compara una ronda con otra; no demuestra que alguien aprenda.

**Cómo se hizo:** app compilada en `http://localhost:4317/`, a 375 × 812, en modo de prueba y con perfiles vacíos (seis pantallas las miré también sin modo de prueba). Doce pantallas en claro y en oscuro: Hoy, Ruta, módulo 1, un ejercicio antes de responder, un error corregido y Progreso (fijas); `#/real`, `#/hito/A1`, `#/ajustes`, `#/acento`, `#/repaso` y `#/pareja/m03` (sorteadas). Además de mirarlas, las usé: una tanda de acento completa, el examen A1 completo (58 preguntas, 6 textos y la parte oral), una sesión de pareja de principio a fin, dos repasos con frases propias, la práctica completa de «Questo y quello» y parte de la práctica de otras tres lecciones.

Las capturas citadas están en `docs/loop/capturas/ronda-20/disenador/`.

## Cuentas

| Gravedad | Cantidad |
|---|---|
| Graves | 1 |
| Importantes | 2 |
| Menores | 12 |

## Medidas

| Medida | Resultado |
|---|---|
| A1 · Fallos que impiden avanzar | 0 |
| A2 · Fallos que no impiden avanzar | 6 (I1, I2, m1, m4, m8 y m10) |
| A3 · Errores en la consola | 0 (la herramienta no cuenta los 503 de la IA, que son del entorno) |
| F1 · Jerarquía | 4 |
| F2 · Tipografía y espacio | 4 |
| F3 · Color e identidad | 4 |
| F4 · Respuesta y movimiento | 3 |
| F5 · Acabado | 4 |
| F6 · Novedad | 3 |
| F7 · Zonas de toque de menos de 44 px | 1 (enlace «Conversazione: Mi presento», 181 × 20, en los créditos de la parte oral del examen) |
| F7 · Textos con contraste insuficiente | 0 (ninguno baja de 4,5, el mínimo; en Hoy, Ruta, Progreso e Italiano real el más bajo fue 5,61 en claro y 7,69 en oscuro) |

El grave (G1) es un error de contenido, por eso no suma en A2.

**Por qué esas notas**
- **F1:** siempre hay un botón principal claro, abajo y al alcance del pulgar. Baja un punto porque Progreso y Ajustes son columnas largas donde casi todo pesa lo mismo.
- **F2:** buen ritmo, y la letra con serifa separa el italiano del español. Baja por los espacios desiguales de la Ruta (m9).
- **F3:** el par terracota (español) y verde (italiano) con borde lateral es propio y se mantiene en oscuro.
- **F4:** el panel de error es lo mejor de la app: tachado, corrección marcada, significado y audio. Pero en el segundo intento la pista contradice a la respuesta correcta (I1) y «Ver la respuesta» la marca como error (I2). Juzgué estados fijos, no la fluidez de las animaciones.
- **F5:** oscuro completo y sin desborde horizontal; quedan detalles sueltos (m8 a m12).
- **F6:** los ejercicios tienen lenguaje propio; Hoy, Progreso y Ajustes siguen siendo tarjetas claras con borde y botones.

## Grave

### G1 · La ayuda traduce mal una palabra: «legge = lee» donde significa «ley»
- **Pantalla:** `#/unidad/u20/practica`, ejercicio 4 de 15.
- **Qué hice:** llegué al ejercicio «Quieren cambiar la ley» → «___ cambiare la legge».
- **Qué se vio:** la caja AYUDA dice «cambiare = cambiar · legge = lee». En esa frase «la legge» es «la ley»; «lee» es otra palabra que se escribe igual (del verbo *leggere*).
- **Confirmado:** dos veces, con dos perfiles distintos.
- **Capturas:** `ayuda-legge.png`, `vr-u20-a.png`.
- **Por qué es grave:** la vara llama grave a enseñar algo falso, y la ayuda es justo donde el principiante busca el significado. Alcance: lo vi en un solo ejercicio, y la frase en español de arriba deja deducir el error.
- **Propuesta:** «legge = ley» en esa frase. Revisar las demás ayudas de palabras con dos significados, comparándolas con la traducción de su frase.

## Importantes

### I1 · Al corregir bien en el segundo intento, la pista dice que sigue mal
- **Pantalla:** ejercicios de completar, en la práctica de cualquier lección.
- **Qué hice:** fallé el primer intento, escribí la respuesta correcta y, antes de tocar «Comprobar», leí la pista.
- **Qué se vio:** la pista cambia mientras se escribe y juzga también la respuesta correcta:

| Lección | Respuesta correcta escrita | Lo que dice la pista |
|---|---|---|
| u38 | questo | «Todavía no. Empieza y termina bien: revisa las letras del medio.» |
| u38 | Quei | lo mismo |
| u13 | abbiamo | lo mismo |
| u20 | figlie | lo mismo |
| u20 | Vogliono | lo mismo |
| u07 | i giochi | «Todavía no. Están todas las palabras: revisa el orden.» |

- **Confirmado:** 6 de 8 casos, en 4 lecciones. En los otros dos la pista no juzgó la respuesta nueva: con «ho» (u13) siguió neutra y con «Quei» tras fallar con «ciao» (u38) siguió hablando de «ciao». En cinco de los ocho toqué después «Comprobar» y las cinco salieron «¡Correcto!».
- **Capturas:** `vr-2-correcta-escrita.png`, `vr-pista-u13-6-a.png` y `vr-pista-u13-6-b.png` (antes y después de comprobar), `vr-pista-u20-1-a.png`, `vr-pista-u07-3-a.png`.
- **Por qué es importante y no grave:** empuja a borrar una respuesta buena, pero no bloquea y «Comprobar» la acepta.
- **Propuesta:** calcular la pista solo al tocar «Comprobar» y dejarla fija, u ocultarla en cuanto se edita la respuesta. En «Escribe en italiano» ya se queda fija.

### I2 · «Ver la respuesta» marca como error una respuesta correcta, y está donde antes estaba «Comprobar»
- **Pantalla:** ejercicios de completar, segundo intento.
- **Qué hice:** fallé, escribí la respuesta correcta y toqué el mismo punto de la pantalla que la primera vez.
- **Qué se vio:** «Comprobar» sube de y = 748 a y = 692 y «Ver la respuesta» ocupa su lugar (y = 752). El toque cae ahí y sale «No es así. Mira la diferencia», con dos frases idénticas: «Dijiste: Quei libri sono tuoi» (tachada) y «Se dice: Quei libri sono tuoi».
- **Confirmado:** el error falso, 3 de 3 veces con la respuesta correcta escrita (u38 «Quei», tocando el mismo punto; u38 «questo» y u20 «Vogliono», tocando el botón por su nombre). El cambio de lugar, medido en u38, u13 y u07. Un doble toque sobre «Comprobar» (120 a 600 ms) también salta la pista y pierde el segundo intento.
- **Capturas:** `toque-u38-mismo-sitio-antes.png`, `toque-u38-mismo-sitio.png`, `vr-3-no-es-asi.png`, `vr-u20-b.png`.
- **Alcance:** la nota no cambia, porque cuenta el primer intento; lo falso es el mensaje. En «Escribe en italiano» no pasa: con la frase correcta, el mismo botón responde «¡Correcto!» (`vr-frase1-ver.png`).
- **Propuesta:** (1) si lo escrito es correcto, tratar «Ver la respuesta» como «Comprobar», igual que en las frases enteras; (2) dejar «Comprobar» fijo en su sitio y poner «Ver la respuesta» encima, como enlace.

## Menores

| N.º | Pantalla | Qué se vio | Captura | Propuesta |
|---|---|---|---|---|
| m1 | Repaso, cierre | «Antes escribiste: «Io»» bajo «Ho vent'anni» y bajo «Sono andata al cinema con mia sorella»: muestra la primera diferencia, no lo que se preguntó. Visto en dos repasos | `repaso-05.png`, `repaso-b-fin.png` | Mostrar la frase original entera |
| m2 | Repaso, frase propia | Escribí «20 anni» y dice «Dijiste: Ho venti anni». Además llama «respuesta de la app» a una corrección que anotó la pareja | `repaso-02-error.png` | Citar lo escrito tal cual y decir «tu corrección» |
| m3 | Dictado (práctica y examen) | Con una respuesta muy distinta salen dos mensajes que se contradicen: la app «no puede decirte si también vale» y «No coincide con lo que se dijo» | `pracO012.png`, `hitoB099.png` | En un dictado, dejar solo el segundo |
| m4 | Pareja, cierre | Empezar y terminar al instante dice «Hablaron 1 min en italiano», y al guardar la etapa queda hecha (m06). El mismo texto salió en m08 a los pocos segundos | `pareja-fin-instante.png`, `mod6-tras.png` | Decir «menos de 1 min» y no dar la etapa por hecha sin un mínimo |
| m5 | Pareja, retomar | «Empezar de nuevo» borra sin avisar la sesión guardada y sus correcciones, y no empieza: hay que tocar «Empezar» otra vez | `pareja-vuelta-oscuro.png`, `pareja-de-nuevo.png` | Avisar si hay correcciones y entrar directo a la parte 1 |
| m6 | Examen, escuchar | Hay respuestas a la vista: el título «un biglietto per Firenze» contesta «¿A dónde viaja?», «un appuntamento» contesta «¿Qué quiere Paolo?», y la corrección de la pregunta 2 del texto 1 dice la hora que pide la 3 | `hitoC021.png`, `hito-texto1.png` | Títulos neutros y correcciones al final de cada texto |
| m7 | Examen, textos | El desplegable «fuente y traducción» no trae traducción, solo la fuente | `hito-texto1-fuente.png` | Llamarlo «Fuente» en el examen |
| m8 | Hoy, plan | Con el repaso en la lista, la línea que une los pasos asoma por encima del primer círculo (45 y 75 min; en 15 min no) | `01-hoy-75.png`, `pareja-guardar.png` | Empezar la línea en el primer círculo |
| m9 | Ruta | El espacio entre título y descripción cambia si el título ocupa una o dos líneas, y los datos de A2, B1 y B2 no quedan alineados entre sí | `02-ruta-claro-full.png`, `02-ruta-a2.png` | Mismo espacio siempre y datos alineados a la derecha |
| m10 | Examen, parte oral | En «Come si scrive il tuo nome?», «nome?» cae debajo del botón de audio | `hito-oral1.png` | Texto en su propia columna |
| m11 | Repaso vacío | Un título, una línea y un botón en una pantalla casi vacía; no ofrece qué hacer ahora | `s-repaso-claro.png` | Ofrecer el siguiente paso del plan |
| m12 | Módulo 6, oscuro | Los títulos de lección van en un rosa muy cercano al del mensaje de error | `mod6-tras.png`, `pracO006.png` | Separar el color del módulo del color de error |

## Lo que funciona y conviene no tocar
- El panel de error, en claro y en oscuro.
- Todo se puede dejar y retomar: práctica, examen y sesión de pareja vuelven donde quedaron.
- El examen da un resultado claro por parte, con lo que falta y enlaces a lo fallado.
- «Me equivoqué: deshacer» en Italiano real funciona y descuenta los minutos.
- En Ajustes, el tema y los interruptores que probé se guardan al salir y volver.

## Descartado tras repetirlo
- Pareja, «Empezar no responde al primer toque»: era mi herramienta, que tocaba «Empezar de nuevo» por parecido de texto.
- «En curso» en todos los módulos de la Ruta: solo pasa en modo de prueba.

## Límites
- **Sin internet:** la IA externa responde 503. No evalué sus explicaciones, solo el aviso de que no respondió. Tampoco abrí los recursos externos.
- **Sin micrófono:** la parte oral se hizo sin grabar.
- **Sin sonido:** no escuché ningún audio; no puedo decir si coincide con lo que se pregunta.
- **No es un iPhone:** es Chromium con tamaño de iPhone. No vi el teclado en pantalla, que puede cambiar la posición de los botones de I2.
- **Contraste y zonas de toque:** los medí con un programa propio en un navegador aparte, con el mismo bloqueo de red. Cubrió las doce pantallas en los dos temas, con los desplegables abiertos en Ruta, módulo, Progreso, examen y Ajustes. No cubrió cada paso de las lecciones; el enlace de F7 lo dio la lista de controles de `navegar.py`.
- **Examen:** lo respondí casi todo mal a propósito (24 %). No vi la pantalla de aprobado.
- **Sin probar en Ajustes:** «Descargar el audio», «Restaurar», «Probar conexión» y «Reparar la app».
- **Italiano:** G1 lo señalo como IA; no es la revisión de un nativo.
