# Ronda 10 · Principiante

**Quién lo hizo:** una IA que hace el papel de una persona adulta hispanohablante que parte de cero. No es un alumno real ni un hablante nativo de italiano. Sirve para comparar rondas, no para afirmar que alguien aprende.

**Recorrido (2026-12-24, 375 × 812):** perfil vacío en «Hoy» hasta el primer ejercicio (E2). Luego, con modo de prueba, módulo 10 de A1: Entrada completa, lección 62 «Vocabulario: el cuerpo» completa (prueba fallada con 6/12 y aprobada con 10/12) y las palabras de la lección siguiente, «el tiempo y el clima». Capturas en `docs/loop/capturas/ronda-10/principiante/`.

## Resultado: 1 grave, 2 importantes, 8 menores

| Medida | Valor |
|---|---|
| A1 · Impiden avanzar | 0 |
| A2 · No impiden avanzar | 2 (menores 1 y 2) |
| A3 · Errores de consola | 1 (respuesta 503 de la IA externa: límite, no hallazgo) |
| B1 · Se pide algo no enseñado ni glosado | 3 (menor 3) |
| B2 · No se sabe qué hacer o qué se pide | 1 (importante 2) |
| B4 · Errores de italiano o traducción | 1, en la explicación de la IA (grave 1). Ninguno visto en el contenido fijo |
| E1 · Ganas de seguir tras la primera lección | 4 de 5 |
| E2 · Toques hasta el primer ejercicio | 2 («Empezar» y «Ya lo leí: preguntas») |

**E3 · Los tres momentos más pesados**
1. Entrada de m10: doce frases sueltas de parentesco con nombres repetidos (Piero, Giovanni, Carlo).
2. Palabras de la lección 62: 26 palabras en seis tandas con el mismo esquema (tarjetas, emparejar, cuatro o cinco preguntas de elegir).
3. Práctica de la lección 62: tras los 16 ejercicios volvieron los 8 fallados, 24 en total.

## Grave

### G1 · Una frase correcta se tacha como error y se explica con una regla falsa
- **Pantalla:** lección 62, «Prueba la regla» 4 de 6 y Práctica 13 de 16.
- **Consigna:** «Escribe en italiano: Tiene la nariz puntiaguda.»
- **Qué hice:** la primera vez, «Ha un naso appuntito»; la segunda, «Lei ha un naso appuntito.».
- **Qué pasó:** las dos veces, «Todavía no» y, al ver la respuesta, «No es así», mi frase tachada y «Se dice: Ha il naso appuntito».
  - La IA explicó la primera vez: «Calco del español 'una nariz', donde en italiano se prefiere el artículo determinado con partes del cuerpo». La segunda añadió que sobra «Lei»: «Evita poner 'Lei' o 'Lui' al describir características físicas».
- **Por qué es grave:** enseña algo falso. «Ha un naso appuntito» es italiano normal. La app se contradice: en la prueba de la misma lección aceptó «Lei ha un naso lungo» con «¡Correcto!», aceptó «Lui ha il naso appuntito» y enseña «Lei ha i denti bianchi».
- **Atenuante:** dice «Es una IA, no un nativo: puede equivocarse», pero debajo de un «No es así» rotundo. En la Entrada la app sí informa de que la IA «marcó como error 1 de cada 3 frases que estaban bien»; aquí no.
- **Confirmado:** 2 de 2 intentos, en dos pasos distintos.
- **Propuesta:** guardar «un naso appuntito» (con y sin «Lei/Lui») como respuesta válida y revisar las demás frases de «tener» + parte del cuerpo + adjetivo. Cuando solo la IA ve el error, no tachar ni decir «No es así»: decir «No es la frase guardada; puede estar bien». No mostrar como error el pronombre sujeto.

## Importantes

### I1 · La prueba da por buena justo la regla de la lección cuando se falla
- **Pantalla:** lección 62, Prueba (preguntas 6 y 11 en los dos intentos; pregunta 7 en el segundo).
- **Consignas y respuestas:**
  - «¿Cuántos dedos tiene la mano?» → «Quanti diti ha la mano?» (dos veces).
  - «A Tom le duelen los dientes.» → «A Tom fa male i denti».
- **Qué pasó:** las tres veces, en verde: «Lo de la lección está bien. Cuenta como acierto, pero el resto de la frase tiene un error». Debajo sí explica bien el error (dita, fanno).
- **Por qué importa:** «il dito, le dita» y «mi fa male / mi fanno male» son filas de la tabla «La regla», y el plural en -a es su primera frase. Aprobé con 10/12; sin esos dos aciertos habría sido 8/12 (67 %) y no aprobaba. Además, «Quanti diti» no apareció en «Lo que falló».
- **Confirmado:** 3 de 3. En cambio, «La sangue contiene DNA» sí contó como fallo, como corresponde.
- **Propuesta:** contar como parte de la lección todo lo que está en su tabla de la regla: plurales irregulares y fa/fanno male. Como mínimo, no decir «Lo de la lección está bien» en esos casos y listarlos en «Lo que falló».

### I2 · La lectura de la Entrada no tiene que ver con el módulo, y la app dice que sí
- **Pantalla:** m10 «El cuerpo, la salud, el tiempo y el trabajo», Entrada.
- **Qué pasó:** el texto es «La famiglia dei Medici»: doce frases sobre quién es hijo, tío o abuelo de quién. Las cinco preguntas también son de parentesco. No hay ninguna palabra de cuerpo, salud, clima ni trabajo. Al terminar dice: «Ya viste la situación en italiano real […] cada una trabaja un punto de lo que acabas de leer». La primera lección es «el cuerpo».
- **Por qué importa:** son 8 minutos que no preparan ninguna de las seis lecciones, y el cierre desorienta. Las frases clave que siguen (dolor de cabeza, qué tiempo hace, trabajo) sí son del tema.
- **Confirmado:** la hice dos veces, con el mismo texto y las mismas preguntas.
- **Propuesta:** poner como Entrada un diálogo breve en el médico o en la farmacia y dejar el de los Medici para el módulo de la familia. Mientras tanto, corregir el mensaje de cierre.

## Menores
1. **Se puede cambiar la respuesta mientras la IA revisa** (Prueba, palabras). Escribí «el diente», apareció «La IA está revisando tu versión…», cambié el campo a «ok» y el resultado dijo «Dijiste: ok». Propuesta: bloquear el campo durante la revisión.
2. **Tu respuesta queda tapada al compararla** (Entrada, pregunta 5). El panel «Así lo dice el texto» cubre lo que escribiste, y si la IA no responde no se repite dentro del panel, aunque hay que decidir entre «Dije lo mismo» y «No lo tenía». Propuesta: repetir tu frase junto a la del texto.
3. **Palabras sin ayuda en la prueba:** «invecchia» (envejece), «DNA» (ADN) y «dei bei capelli». La pantalla previa promete ayuda para lo que no se ha visto. Es menor porque dejar «envejece» o «ADN» contó igual como acierto y «Ho i capelli belli» se aceptó. No aparecieron en esta lección; no pude comprobar si salen en una anterior.
4. **Emparejar «la mano» con «la mano»:** los dos botones son idénticos y no se distingue cuál es el italiano (Práctica 1 de 16).
5. **Explicaciones fuera de lugar:** al responder «no lo so» a «la cabeza», «Tu error» habla de «non lo»; al responder «el naso» a «el ojo», solo corrige «el» y no avisa que «naso» es nariz.
6. **«No coincide con lo que se dijo»** al escribir «a» por «ha» en un dictado: suenan igual.
7. **Los ejemplos de la tabla de la regla no llevan traducción** («Ho le mani fredde», «Mi lavo i denti»).
8. **Salir a mitad de la Entrada obliga a empezar de nuevo:** al volver se parte del texto y se repiten las cinco preguntas.

## Lo que funcionó bien
- Pistas útiles sin regalar la respuesta: «__ i piedi freddi»; «revisa el final» ante «braccie».
- Errores típicos del español bien explicados: «La tua sangue», «e» por «è», «Sus gambas».
- Acepta alternativas razonables: «mal di stomaco», «la faccia» por «il viso», «La spalla destra mi fa male», «Ho i capelli belli».
- Al fallar la prueba, muestra lo que falló y la regla, y deja repetirla.

## Límites
- No se puede oír en el navegador de prueba: el audio no se evaluó. En los ejercicios de escucha respondí al azar o por el contexto, así que parte de los fallos de la práctica son míos, no de la app.
- La IA externa a veces respondió, una vez dio 503 y en «Ahora tú» no había contestado tras unos 16 segundos, cuando seguí sin ella. Sus textos cambian de una vez a otra. Sin ella se puede avanzar.
- Se entró directo al módulo 10 con modo de prueba: un alumno real habría visto antes nueve módulos.
- No se abrieron los audios ni videos externos. De la segunda lección solo se vieron las palabras.
- El juicio sobre el italiano es de una IA, no de un nativo.
