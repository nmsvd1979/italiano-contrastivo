# Ronda 7 · Informe del principiante

**Quién escribe:** un lector simulado (IA) que hace de hispanohablante sin italiano. No es un alumno real ni un hablante nativo.
**Condiciones:** perfil vacío, 375 × 812, `http://localhost:4323/`, sin modo de prueba, 2026-12-23. Capturas en `docs/loop/capturas/ronda-07/principiante/`; el número entre paréntesis es el nombre del archivo.

**Recorrido hecho:** Hoy → Entrada del módulo 1 completa → lección 1 completa (Palabras, Ejemplos, Lectura, Regla, Práctica, Ahora tú, Prueba reprobada con 6/12, práctica repetida, Prueba aprobada con 12/12) → Hoy → lección 2 (Ejemplos y Regla con sus 6 ejercicios).

**Límites pasados:** fueron más de 150 acciones, porque repetir la práctica y la prueba suma mucho. El reloj marcó 71 minutos (17:43–18:54), con saltos largos en los que las órdenes quedaron detenidas (parece que el equipo se suspendía). Sin esos saltos fueron unos 15 minutos.

## Medidas
| Medida | Valor | Nota |
|---|---|---|
| A1 · impiden avanzar | **0** | |
| A2 · no impiden avanzar | **2** | La IA nunca respondió; textos y botones desvanecidos en el panel de respuesta |
| A3 · errores de consola | **7 vistos, como mínimo** | Todos «503», de la IA. En las dos pruebas y la segunda práctica no registré la consola completa, así que el total real puede ser mayor. Ningún error de otro tipo en lo que vi |
| B1 · pide algo no enseñado ni glosado | **1** | «buona fortuna» |
| B2 · no se sabe qué hacer | **1** | «tú decides» si tu italiano está bien (I1) |
| B4 · errores de italiano o traducción | **0 seguros** | Una duda, en M8. No es revisión de un nativo |
| E1 · ganas de seguir | **4 de 5** | Quiero la segunda. No es 5 por lo largo de Palabras y porque la app no sabe juzgar algunas respuestas |
| E2 · toques hasta el primer ejercicio | **2** | «Empezar» y «Ya lo leí: preguntas» |

**E3 · Los tres momentos más pesados**
1. Lección 1, Palabras: 34 pantallas seguidas para 15 palabras (15 tarjetas, 3 emparejar, 15 preguntas y la lista final), y la Práctica empieza emparejando otra vez cuatro de ellas.
2. Lección 1, Práctica: 16 ejercicios más 9 de repaso; 14 de los 25 fueron de audio (palabra que falta o dictado). Pesó más porque fallé a propósito y no podía oír.
3. Tras reprobar: hay que rehacer los 16 ejercicios (más 4 de repaso) antes de volver a la prueba.

## Graves
Ninguno.

## Importantes

### I1 · Un calco evidente recibe «la app no sabe» y el principiante puede darlo por bueno
- **Pantallas:** lección 1, Regla 4/6; Práctica 14/16; Prueba 5/12 y 9/12.
- **Lo que se vio:**
  - «Buoni giorni. Come stai oggi?» → «Tu versión es distinta… La app no sabe si tu versión es correcta: no es la guardada y no reconoce ningún error» (48). Igual en la prueba, con «Come state oggi?» (106).
  - «Grazie, Anna. Fino a domani.» → «La forma de la lección la usaste bien. Cambia otra parte: puede ser otra forma de decirlo o un error que la app no reconoce» (87). Toqué «Mi versión también es correcta» y salió en verde «✓ Aceptada por ti» (89).
  - «Grazie, tante» para «Solo estoy mirando, gracias» recibió el mismo «puede ser otra forma de decirlo» (110).
- **Por qué importa:** son errores típicos de quien traduce del español, y «buongiorno» es justo la palabra de la lección. Quien no sabe italiano no puede decidir, y el visto verde le confirma un error.
- **Propuesta:** reconocer «buoni giorni», «buone notti», «buone sere» y «fino a» + despedida como calcos, con su causa. No decir «puede ser otra forma» si falta casi toda la frase. Sin IA, no ofrecer el botón cuando la diferencia cae en la palabra que se enseña.
- **Repetido:** «Buoni giorni», dos veces; el mismo mensaje dudoso, en cuatro respuestas. El botón lo pulsé una vez.

### I2 · «Il mio nome è Luis», que es correcto, se marca como error
- **Pantalla:** lección 2, Regla, ejercicios 2/6 y 6/6.
- **Lo que se vio:** «✕ No es así. Mira la diferencia… Dijiste ~~Il mio nome è Luis~~. Se dice Io mi chiamo Luis… Tu error: Tu respuesta no se parece a la frase esperada» (129). Igual con «Sascha», primero con la pista «__ __ ______ Sascha» (132) y luego con «No es así» (134).
- **Por qué importa:** es otra forma válida de decir el nombre, en el módulo de presentarse. La app afirma que está mal y no deja reclamar. Queda al revés que I1: rechaza con seguridad algo correcto y duda con un error.
- **Propuesta:** aceptarla con el mensaje que ya existe («También se dice así. En esta lección practicas…»). Cuando la respuesta no se parece y la app no reconoce un error, usar «distinta» y no «No es así».
- **Repetido:** sí, dos frases.

**Alcance de I1 e I2:** en todo el recorrido la IA respondió 503. Con la IA activa el resultado podría ser mejor; no lo pude comprobar.

## Menores
- **M1 · La IA no respondió nunca.** «La IA no respondió ahora. Inténtalo en un momento.» (11, 87, 134). La app sigue bien sin ella. No sé si pasa solo en este entorno. En los ejercicios no hay botón para reintentar; en la Entrada sí.
- **M2 · «Palabras que aún no viste» incluye palabras ya vistas.** «stai = estás» (47, 67), después de verla en la Entrada, la Lectura y la Regla; «professoressa = profesora» (90), que está en la primera tarjeta (25-l1); «dormire», que está en la tarjeta de «buonanotte». Propuesta: titularlo «Ayuda».
- **M3 · «a presto» para «hasta luego (al despedirse)» es «No es así»** (103), aunque la app lo enseñó como despedida («Hasta pronto»). El sentido no es idéntico. Visto una sola vez; la palabra no volvió a salir.
- **M4 · Palabra sin glosa:** «Adiós y buena suerte» pide ordenar «buona», «fortuna» (50). Sale por descarte.
- **M5 · Las preguntas de Palabras siguen el orden de las tarjetas** en los tres grupos: se puede acertar «Escucha y elige» sin escuchar. Propuesta: mezclarlas.
- **M6 · La segunda prueba repite las mismas 8 frases**, y varias se practicaron justo antes («Salve, come si chiama?», «Sto solo guardando, grazie»). La primera vez la app promete «frases que no viste en la práctica» (100-prueba). Aprobar otra vez mide en parte memoria.
- **M7 · Texto y botones desvanecidos** sobre el botón fijo: «Significa: «De nada, Anna.».» (33, además con doble punto) y «Mi versión también es correcta» (106). Parecen cortados.
- **M8 · Duda de traducción:** «Non c'è male, grazie» = «No está mal, gracias» (17). Como respuesta a «¿cómo está?» suena más natural «No me va mal» o «Ahí vamos».
- **M9 · «Fino» no se marca:** en «Fino a domani» frente a «A domani» no se resalta la diferencia (87).
- **M10 · En las burbujas verdes no se ve qué palabra «hay que aprender»,** porque la marca tiene el mismo color: «piacere», «presto» (06-parecidas).
- **M11 · Tiempos distintos para la misma lección:** Hoy dice «22 min» (24-hoy2) y la ficha «Lección completa: ≈ 14 min en 7 pasos» (117-salir).
- **M12 · La lección «Presentarte» abre con un perro:** «Il cane si chiama Ken» (123-l2). «Io mi chiamo Luis» se acierta solo por el nombre.

## Lo que está bien
- Se empieza rápido: dos toques y un diálogo real, con audio y traducción por frase.
- **Correcciones con causa:** «pronto → presto: Falso amigo» (10-abierta-resp), «Scusi» con Marco («es de usted; aquí se habla de tú», 64), «ciao» con usted (113), «hola no es italiano» (109).
- **«Ahora tú» fue lo mejor:** con «Buonanotte, professoressa. Come stai?» avisó de los dos errores sin IA (99).
- **Acepta variantes correctas:** «Di niente», «Di nulla», «Mi scusi», «Scusami», «buona notte», «Buon giorno», «dove è», «congratulazioni», «Salve, come sta Lei oggi?», «Mi chiamo John».
- En audio distingue lo posible de lo oído: «Aquí también se podría decir «Ciao», pero en el audio suena otra palabra» (60).
- Reprobar no desanima: muestra lo fallado y la regla, y la práctica siguiente trabaja esas frases.
- Al salir a mitad de la práctica: «Retomado donde lo dejaste».
- La regla es corta, en tabla y con ejemplo de qué no decir (37-regla).

## Lo que no pude comprobar
- **El sonido:** no oigo. En «Escucha y elige» y en los dictados adiviné; no juzgo voces ni velocidad, y mis notas en esos ejercicios no significan nada.
- La corrección con IA, que respondió siempre 503.
- El video y los audios externos: no los abrí.
- Un iPhone real, el teclado en pantalla y el modo oscuro.
- La lección 2 desde su Práctica en adelante.
