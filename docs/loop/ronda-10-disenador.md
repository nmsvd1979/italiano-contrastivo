# Ronda 10 · Diseñador

**Quién escribe:** una IA (Claude) con el papel de diseñador de producto móvil. No soy una persona, ni alumno, ni hablante nativo de italiano. Juicio hecho usando la app compilada en `http://localhost:4317/` y mirando capturas, sin leer el código, los planes ni las rondas anteriores.

**Cómo:** 375 × 812, modo de prueba, perfil vacío. Capturas en `docs/loop/capturas/ronda-10/disenador/`. Las repeticiones y la medición de contraste, zonas de toque y desplazamiento se hicieron con navegadores aparte, también con perfil vacío.

**Pantallas:** Hoy, Ruta, módulo (m01 y m06), ejercicio antes de responder, error corregido, Progreso; `#/modulo/m06/cierre`, `#/modulo/m08/fluidez`, `#/hito/A2`, `#/modulo/a2m04/salida`, `#/biblioteca`, `#/escribir`. Las diez con dirección propia se fotografiaron en claro y oscuro; el ejercicio y el error, también en ambos.

**Qué se usó de verdad:** la prueba final de m06 cuatro veces enteras (5 %, 0 %, 40 % y 0 %); el examen A2 entero, de la primera pregunta al resultado; la lección u60 hasta el ejercicio 5 de la práctica; la soltura de m08 hasta la primera ronda de hablar; un diálogo, una tarea oral y el mensaje escrito; reconstrucción y texto propio en Escribir; registro de minutos y filtros en la biblioteca.

## Resultado

| Gravedad | Cuenta |
|---|---|
| Graves | 0 |
| Importantes | 3 |
| Menores | 14 |

| Medida | Valor |
|---|---|
| A1 · Fallos que impiden avanzar | 0 |
| A2 · Fallos que no impiden avanzar | 3 (menores 1, 2 y 3) |
| A3 · Errores de consola | 0 propios; al menos 2 avisos 503 de la IA externa (límite, no hallazgo) |
| F1 · Jerarquía | 4 |
| F2 · Tipografía y espacio | 4 |
| F3 · Color e identidad | 4 |
| F4 · Respuesta y movimiento | 3 |
| F5 · Acabado | 4 |
| F6 · Novedad | 3 |
| F7 · Zonas de toque < 44 px / contraste insuficiente | 4 / 0 |

F7: el título «Coffee Break Italian» en la biblioteca (24 px de alto) y los enlaces Claude, ChatGPT y Gemini en Escribir (22 px). El medidor de contraste se probó con un texto malo a propósito y lo detectó.

## Importantes

### I1. La prueba final fallada no dice qué repasar
- **Pantalla:** `#/modulo/m06/cierre`, resultado.
- **Qué hice:** terminé la prueba cuatro veces, con 1, 0, 8 y 0 aciertos de 20.
- **Qué se vio:** siempre «Todavía no… Repasa las lecciones que más te costaron y reintenta cuando quieras», sin nombrar ninguna lección ni frase. Los botones son «Ver la ruta» (el principal) y «Ver el módulo»; no hay uno para reintentar. En el módulo, las 8 lecciones se ven iguales y solo se añade «Mejor nota en la prueba de cierre: 40 %». El dato existe: Progreso lista «Lo que más te cuesta», a varias pantallas de profundidad, y el examen de nivel sí muestra «Lo que más fallaste» con enlaces.
- **Por qué importa:** es el momento de más desánimo, tras escribir 20 frases, y la instrucción no se puede cumplir con lo que hay en pantalla.
- **Capturas:** `61-p1-fin`, `61-p2-fin`, `63-bien-fin`, `63-medio-fin`, `70-m06-tras-fallar`; comparar con `105-hito-res-full`.
- **Propuesta:** mostrar las 2 o 3 lecciones con más fallos, con enlace, y las frases falladas plegadas. Botón principal «Repasar [lección]»; secundario «Reintentar».

### I2. El revisor de textos no ve «me chiamo», el error que la app enseña a evitar
- **Pantallas:** `#/escribir` (Mi propio texto) y el mensaje obligatorio de `#/modulo/m01/salida`.
- **Qué hice:** revisé «Io me chiamo Ana.», «Me chiamo Ana e sono di Lima.» y «Ciao, me chiamo Ana. Tu come te chiami?». Luego envié dos veces un mensaje completo de m01 con «Me chiamo» y «come te chiami».
- **Qué se vio:** en todos los casos, «en tu texto no vi ninguno de ellos». El mensaje de m01 dejó el paso marcado «Escribir ✓». La lección u60 presenta ese mismo error como «Error típico de hispanohablantes», y los ejercicios sí lo reconocen («Escribiste «me chiamo»: se dice «mi chiamo»»). Tampoco marcó «Il cane se chiama Ken», «Te amo», «Sono 20 anni», «Mi piace i libri», «Sono de Lima» ni «es grande y difficile». Sí marcó «Vado a Italia», «Ho andato» y «La mia madre».
- **Atenuante:** la app avisa que la revisión es limitada y ofrece «Corregir con IA». Pero la pantalla de Hablar y escribir promete que «la app te marca dónde traduces palabra por palabra del español».
- **Capturas:** `93-esc-rev`, `101-detector-mechiamo`, `105-m01-mensaje`, `113-m01-mensaje-osc`, `114-m01-salida-tras-full`.
- **Propuesta:** llevar al revisor las reglas que los ejercicios ya usan, empezando por me/te/se + chiamo, chiami, chiama. Comprobar cada «error típico» de las lecciones contra el revisor.

### I3. En el examen, «Seguir» deja el texto sin valer y no avisa
- **Pantalla:** `#/hito/A2`, los dos textos escritos.
- **Qué hice:** entregué el mensaje (40 palabras) y el texto (77 palabras) y toqué «Seguir», que aparece fijo abajo apenas se entrega.
- **Qué se vio:** pasó las dos veces sin aviso. La autoevaluación, obligatoria para que el texto cuente, está unas dos pantallas más abajo, después de «Corregir con IA» y «O pídela a otra IA». Al final de todo dice «Con esto el texto todavía no cuenta: hacen falta 2 errores o menos y la mitad de la rúbrica». El resultado fue «0 de 4 puntos de la rúbrica» en ambos, y sin eso no se aprueba. El texto se entrega una sola vez y al retomar solo se ofrece la parte oral: no encontré cómo volver.
- **Por qué importa:** se puede perder un examen de más de una hora por no bajar en una pantalla. La introducción tampoco menciona la rúbrica.
- **Capturas:** `82-hito-entregado`, `82-hito-entregado-full`, `86-hito-seguir`, `87-hito-tras-2`, `105-hito-res-full`.
- **Propuesta:** poner la autoevaluación justo después de entregar y las correcciones debajo. Mientras no haya respuesta, que el botón diga «Falta tu autoevaluación» y lleve a ella.

## Menores

1. **La tarea oral se abre a media página.** Al tocar «Empezar» se conserva el desplazamiento: título y consigna quedan fuera (el título a −523, −317, −317 y −546 px en a2m04, m02, a2m01 y a2m07). Basta con subir, por eso es menor. `83-scroll-tarea`, `84-tarea-*`. Propuesta: empezar arriba, como ya hacen las preguntas por voz.
2. **Elementos pegados, sin aire:** «Volver» con «Empezar a hablar»; «Revisar» y «Entregar» con la tarjeta de abajo; «Copiar el encargo» con el campo de arriba. `84-tarea-m02`, `82-hito-entregado-full`.
3. **«Tu nivel» sale en A1 dentro del examen A2**, en el encargo para otra IA. `82-hito-entregado-full`.
4. **Un título del examen regala una respuesta:** el audio se llama «Un viaggio a Firenze» y la primera pregunta es «¿Adónde quiere viajar Marco?». `74-hito-fase2`, `77-hito-preg`.
5. **Segundo intento posible en el examen:** al salir después de ver la corrección y antes de «Continuar», la misma pregunta vuelve sin responder, aunque se anuncia que no hay segundo intento.
6. **La introducción del examen es un muro de texto:** dos párrafos que llenan la primera pantalla. Propuesta: cuatro filas (partes, tiempo, nota, reglas). `02-hito-claro`.
7. **El tiempo anunciado del examen cambia solo:** de 104 a 93, 89 y 88 min después de unas respuestas rápidas.
8. **Progreso es muy largo:** los 12 módulos vienen desplegados y «Lo que más te cuesta» queda varias pantallas abajo. `75-progreso-usado-full`. Propuesta: abrir solo el módulo actual.
9. **Dos cuentas que no cuadran a primera vista en Progreso:** arriba «0 de 89», y el módulo 6 «1 de 5» por algo marcado a mano.
10. **«Lección ✓ Hecho hoy» sin haber hecho la lección:** con el plan de 15 min, tras una prueba final fallada; con 45 min la misma lección sigue pendiente. Se vio en modo de prueba, saltando el orden normal. `100-plan-tras-prueba-final`.
11. **Títulos de lección muy estrechos en el módulo:** 123 px, hasta cuatro líneas, porque «Explicación» ocupa el centro. En m06, además, el color de los títulos se parece al rojo de error. `70-m06-tras-fallar`.
12. **Casillas grises del sistema en modo oscuro**, ajenas a la paleta azul y verde. `02-cierre-oscuro`.
13. **Textos de ayuda y crédito descuidados:** «madre = madre» y «padre = padre» como ayuda; «Diálogo de Texto escrito por la IA (Claude) para esta app (Claude (IA), a pedido del usuario)…». `120-lec-037`, `14-salida`.
14. **La propuesta de hoy en la biblioteca explica en inglés y es parcialmente de pago**, para un principiante hispanohablante, cuando hay un curso gratuito en español en la misma lista. `02-biblioteca-claro`.

**Para el profesor, sin clasificar:** la prueba final de m06 (A1) pide «¿Qué dirías en este contexto?» («diresti») y «Si me equivoco, por favor, corrígeme» («correggimi») sin ayuda visible. No comprobé si se enseñan antes.

## Lo que funciona
- Una acción principal clara y fija en casi todas las pantallas.
- El par español (terracota) e italiano (verde, con letra con remates) da identidad propia y se conserva en oscuro.
- La corrección muestra lo que dijiste, lo que se dice, qué significa y la causa. En los ejercicios recorridos correspondía a lo preguntado.
- La prueba final aceptó variantes naturales: «Andiamo a Boston» y «Che cosa diresti…».
- El examen se retoma donde quedó. Si el micrófono falla, el diálogo lo dice y deja seguir.
- Sin desborde horizontal en las diez pantallas medidas.

## Por qué esas notas
- **F4 = 3:** acertar y fallar está bien resuelto; terminar no (I1, I3), y la tarea oral abre fuera de lugar.
- **F6 = 3:** el color y las formas asimétricas ayudan, pero Salida, Biblioteca, Escribir y Progreso siguen siendo tarjetas claras con botones.

## Límites
- Soy una IA que simula un papel; no mide si alguien aprende.
- Navegador de escritorio con tamaño de iPhone, no un iPhone real. No escuché el audio ni evalué las animaciones en movimiento, solo capturas.
- Sin micrófono: no se probó grabar ni las tres rondas de hablar completas.
- La IA externa respondió unas veces y otras dio 503; mientras revisa, algunas respuestas esperan 2 a 4 segundos. Las respuestas de prueba de los ejercicios llegaron a ese servicio porque la app las consulta sola. No toqué «Corregir con IA» ni los enlaces externos, y no usé datos personales.
- No vi la pantalla de prueba final aprobada, la de examen aprobado ni el fin de la lección: no llegué al 80 %, y la lección quedó en el ejercicio 5 de 15 porque mi recorrido automático no llenaba dos huecos.
- El contraste se midió en las diez pantallas con dirección propia y en los pasos recorridos de u60, no en cada estado de la app.
- El modo de prueba abre todo y añade una franja arriba que no se cuenta como hallazgo.
- El italiano no fue revisado por un nativo.
