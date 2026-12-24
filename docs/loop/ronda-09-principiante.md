# Ronda 9 · Informe del principiante simulado (2026-12-24)

**Quién escribe:** una IA que hace el papel de una persona adulta hispanohablante que empieza de cero. No soy un alumno real ni un hablante nativo. Mis notas de ánimo (E1, E3) son un juicio simulado y lo que digo del italiano no equivale a una revisión nativa.

**Resultado:** 0 graves, 2 importantes, 10 menores.

## Qué recorrí
1. Perfil vacío, sin modo de prueba: «Hoy» → Entrada del módulo 1 → primera pregunta.
2. Modo de prueba, módulo m05: la Entrada completa; la lección 25 entera («Verbos en -ere e -ire»): ejemplos, lectura, regla, práctica, Ahora tú, prueba reprobada (4/8), segunda práctica y prueba aprobada (7/8); y el comienzo de la lección 26 («Días, meses y estaciones»), hasta la mitad del primer grupo de palabras.
3. Para confirmar hallazgos, repetí la prueba de la lección 25 dos veces más y parte de la práctica.

Capturas en `docs/loop/capturas/ronda-09/principiante/`, las numeradas de `01-` a `67`.

## Medidas

| Medida | Valor | Nota |
|---|---|---|
| A1 · Fallos que impiden avanzar | 0 | |
| A2 · Fallos que no impiden avanzar | 0 | Nada roto ni tapado; los detalles visuales van en los menores |
| A3 · Errores en la consola | 1 | Un 503 de la IA externa, que es un límite conocido. Ninguno propio de la app |
| B1 · Pide algo no enseñado ni glosado | 5 | «Creo» (credo), «sola» (da sola), «padece» (soffre), «piden» (chiedete), «demasiado» (troppo). Ver la reserva en el importante 2 |
| B2 · No se sabe qué se pide | 3 | «su religión», «Viven…» y «tú decides» al ordenar palabras |
| B4 · Errores de italiano o de traducción | 0 en el contenido de la app | Aparte, 1 explicación falsa de la IA externa (importante 1) |
| E1 · Ganas de seguir tras la primera lección | 3 de 5 | Las correcciones animan; las frases (Osaka, zapatos, la corona) no me sirven para hablar de mi rutina |
| E2 · Toques hasta el primer ejercicio | 2 | «Empezar · Entrada y primera lección» y «Ya lo leí: preguntas» |

**E3 · Los tres momentos más pesados**
1. Después de reprobar: otra práctica de 15 ejercicios más el repaso, con los mismos tres dictados, y otra prueba de 8 (`#/unidad/u15/practica`).
2. La Entrada: 5 preguntas y, cuando la barra estaba casi llena, vuelve a cero para 8 frases clave y 13 ejercicios más (`#/modulo/m05/entrada`).
3. Abrir la lección 26 y leer «36 palabras nuevas» y 7 pasos (`#/unidad/u25/palabras`). Ir de cinco en cinco lo alivia.

## Graves
Ninguno.

## Importantes

### 1. Una traducción correcta se marca como error porque el español es ambiguo
- **Práctica de la lección 25.** Consigna: «Escribe en italiano · No creo en su religión. · AYUDA religione = religión».
  - Escribí «Non credo nella loro religione» (su = de ellos). Respuesta: «Todavía no. Pista: __ non credo nella ___ religione».
  - En el repaso escribí lo mismo: «No es así. Se dice: Io non credo nella sua religione».
  - La IA añadió que en la frase original «su» es «de usted», cosa que la consigna no dice. No apareció ningún botón para defender mi versión.
- **Prueba de la lección 25.** Consigna: «Escribe en italiano · Viven en una casa alquilada. · AYUDA affittata = alquilada».
  - Escribí «Vivete in una casa affittata» (ustedes viven). Respuesta: «No es así», «vivete es la forma de ustedes; aquí va la de ellos». Cuenta como fallo y tampoco hay comodín.
  - En otras frases la app sí aclara «(ustedes = voi)»; aquí no aclara nada.
- **Confirmación:** cada caso repetido dos veces, con el mismo resultado.
- **Por qué importa:** la persona aprende que está mal algo que está bien. En la prueba solo se puede fallar una de ocho.
- **Propuesta:** aclarar la persona en la consigna, «(su = de él / de ella)» y «Ellos viven…», o aceptar las dos lecturas. Conviene buscar todas las consignas con «su», «sus» o un verbo en plural sin sujeto.
- **Capturas:** `60-su-religion`, `61-loro-2`, `62-viven`.

### 2. Se pide conjugar verbos que no se han dado, y la ayuda glosa otras palabras
- **Prueba de la lección 25.** Consigna: «Ustedes nunca piden. (ustedes = voi)», sin ayuda.
  - Escribí «Voi non ordinate mai» (pedir en un restaurante). Respuesta: «No es así. Se dice: Voi non chiedete mai».
  - Hay un comodín para aceptarla, pero quien no conoce «chiedere» no tiene cómo responder. Repetido en otra prueba, igual.
- **Práctica.** «Ella padece una enfermedad contagiosa»: la ayuda da «malattia» y «contagiosa = contagiosa», pero no el verbo (soffrire), que es lo que se practica. Aceptó «Lei ha…», pero así no practiqué ningún verbo de la lección.
- **«Prueba la regla», 5 de 6.** «Creo en Dios · Io __ in Dio»: puse «creo» y fallé por no conocer «credere», no por la terminación.
- **Contraste:** en «¿Ustedes creen en los ovnis?» la ayuda da «credete agli», es decir, la respuesta ya conjugada.
- **Por qué importa:** la lección enseña terminaciones, pero estos ejercicios miden si ya conocías el verbo. La pantalla previa a la prueba promete que «las palabras que aún no viste aparecen como ayuda».
- **Reserva:** entré directo al módulo 5. No sé si «chiedere», «credere» o «soffrire» salen en los módulos 1 a 4; dentro de m05 no los vi presentados.
- **Propuesta:** mostrar el infinitivo del verbo que se practica («pedir = chiedere»), nunca la forma conjugada.
- **Capturas:** `36`, `51-piden`, `52`, `56-padece`, `59-ovnis`.

## Menores
1. **«Error típico de hispanohablantes» poco creíble.** «Lui vivono», «Lei aprono» y «Lui capiscono»: en español también se dice «él vive», y no me saldría ese error. «Tu vives» y «Noi vivimo» sí. Es mi impresión, sin datos.
2. **«Solo» y «da sola».** «¿Tú vives solo?» da por buena «Vivi solo?», y el ejercicio siguiente exige «Tu vivi da sola?» sin explicar el «da».
3. **Al ordenar palabras hay que usarlas todas** y no se dice; «Comprobar» queda apagado sin motivo visible.
4. **«Tú decides».** Con «Non capisco l'inglese io» la app dice que no sabe si está bien y me deja decidir. Es honesto, pero un principiante no puede saberlo.
5. **«La regla todavía cuesta» (2/6)** cuando dos de mis fallos fueron «in/a Osaka» y «da sola», que no son la regla.
6. **La barra de la Entrada** llega casi al final en las preguntas y vuelve a cero con las frases clave, sin aviso.
7. **Los tres dictados se repiten** en las dos prácticas, y uno es la frase que acababa de escribir.
8. **Dictado «Io lego una lettera»** recibe «¡Correcto!» con «Casi: escribiste lego y es leggo». Es la palabra del título. Al traducir, en cambio, «Lego» no se acepta.
9. **La respuesta modelo cambia** para «Nosotros vivimos juntos»: «Viviamo insieme» al corregir y «Noi viviamo assieme» en el resumen.
10. **Detalles de texto:** el encabezado de la tabla de la regla se parte en «(-» / «ire)», y se anuncia «≈ 30 s» para una prueba de 8 frases escritas.

## Lo que funcionó bien
- Explica el error concreto: «vivi es la forma de tú; aquí va la de ustedes: vivete».
- Acepta alternativas razonables: «nulla», «una grande casa», «cose così», «negli ufo».
- Si lo de la lección está bien, no castiga lo demás («in Tokio», «la noticia») y lo explica.
- Las pistas ayudan sin regalar: «Empieza bien y tiene las letras justas: revisa el final».
- Al salir a mitad de la práctica, retoma donde quedó.

## Límites
- No oí el audio. Los dictados los respondí a ciegas o tras ver la solución, así que no juzgo el sonido.
- Usé un navegador de escritorio a 375 × 812, no un iPhone, y no probé el micrófono.
- La IA externa dio un 503 una vez y después respondió. La app lo explicó y dejó seguir.
- En modo de prueba faltan los módulos 1 a 4, lo que afecta a B1 y al importante 2.
- Parte de las respuestas repetidas las envié con un programa; el ritmo y el cansancio no son los de una persona.
- **Incidente al empezar:** el revisor de diseño y yo usamos el mismo nombre de archivo auxiliar, y el mío pisó el suyo. Varias de sus órdenes llegaron a mi navegador. Lo repuse y empecé de nuevo con un perfil vacío, así que mis medidas no están afectadas. En mi carpeta quedaron capturas suyas (las que terminan en `-claro` y `-claro-full`), que no forman parte de este recorrido.
