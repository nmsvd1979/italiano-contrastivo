# Ronda 14 · Lector principiante

**Quién escribe:** una IA que hace el papel de una persona adulta hispanohablante que no es técnica. No es un alumno real ni un hablante nativo de italiano. Sirve para comparar rondas, no para afirmar que alguien aprende.

**Resultado:** 0 graves, 4 importantes, 11 menores.

## Qué recorrí
1. Perfil vacío, sin modo de prueba: «Hoy», «Cómo empezar», Entrada del módulo 1 y su primera pregunta (la fallé). También miré el plan de 15 min.
2. Modo de prueba, módulo a2m10 «Trabajo, salud y opinar»:
   - Entrada completa: texto, 6 preguntas, 8 frases clave y 3 preguntas de situación. La repetí hasta las preguntas de situación.
   - Primera lección entera (u106, «Opinar sin congiuntivo»): palabras, ejemplos, regla, práctica de 15 ejercicios más 8 de repaso, Ahora tú y prueba. Suspendí la prueba con 5/8 y la aprobé después con 8/8.
   - Comienzo de la segunda (u107, «Perché»): palabras, ejemplos, regla y los 6 ejercicios de «Prueba la regla».

Respondí a veces bien, a veces con otra traducción razonable y a veces con errores típicos del español. Pantalla de 375 × 812, tema claro. Capturas en `docs/loop/capturas/ronda-14/principiante/` (carpeta que git ignora).

## Medidas

| Medida | Valor | Detalle |
|---|---|---|
| A1 · Impiden avanzar | 0 | |
| A2 · No impiden avanzar | 1 | «Elegiste «…»» sale en mayúsculas (menor 3) |
| A3 · Errores en la consola | 0 propios | Solo avisos 503 de la IA externa (límite, no hallazgo); ninguna excepción |
| B1 · Pide algo no enseñado ni glosado | 0 confirmados | 1 duda: «plan» → «piano» (práctica 9/15) no se glosa; no puedo saber si se vio en un módulo anterior |
| B2 · No se sabe qué hacer o qué se pide | 2 | La pista «tiene 9 letras» (importante 1) y el botón «Ver la frase del texto» (menor 4) |
| B4 · Errores de italiano o de traducción | 2 | «¿Querías decir «accordo»?» (importante 2) y «in la» → «nella» en «vivere in la città» (menor 5, dudoso). Ninguno en las frases ni en sus traducciones |
| E1 · Ganas de seguir tras la primera lección | 4 de 5 | Acepta muchas respuestas distintas y explica bien; resta la insistencia en «d'accordo» |
| E2 · Toques hasta el primer ejercicio | 2 | «Empezar · Entrada y primera lección» → «Ya lo leí: preguntas» |

**E3 · Los tres momentos más pesados**
1. **Entrada, frases clave:** 8 tarjetas y 8 ejercicios sobre frases como «Me llamo Chiara y tengo veinticinco años», en el último módulo de A2.
2. **Prueba suspendida → «Practicar otra vez»:** otros 15 ejercicios antes de volver a la prueba. Los cuatro primeros son dos frases repetidas dos veces cada una.
3. **Práctica, repaso final:** 8 ejercicios más después de los 15. Fueron tantos en parte porque no podía oír los dictados y la IA no respondía.

## Graves
Ninguno.

## Importantes

### 1. La pista «tiene 9 letras» es falsa y describe justo el error de la lección
- **Pantalla:** u106, Práctica 7/15 («Todos están de acuerdo contigo.» · «Tutti sono ____ con te.») y Prueba la regla 5 de 6 («Todos están de acuerdo.» · «Tutti sono ____.»). Consigna: «Quieres decir».
- **Qué hice:** escribí «di accordo», el error que la lección anuncia.
- **Qué pasó:** «Todavía no. Empieza con «d» y tiene 9 letras. Prueba otra vez.» «D'accordo» tiene 8 letras: la app parece contar el apóstrofo. «Di accordo» sí tiene 9 y empieza con «d», así que la pista confirma lo que acabo de escribir mal.
- **Confirmado:** en las dos pantallas (capturas 68 y 122).
- **Propuesta:** contar solo letras y, si la respuesta lleva apóstrofo, decirlo: «Empieza con «d» y lleva apóstrofo».

### 2. «Daccordo», sin apóstrofo, recibe una corrección equivocada
- **Pantalla:** u106, Ahora tú. Consigna: «¿Es mejor vivir en la ciudad o en el campo? Da tu opinión y di si un amigo está de acuerdo.»
- **Qué hice:** escribí «Il mio amico non è daccordo.»
- **Qué pasó:** «daccordo» no existe en italiano, que la app sepa. ¿Querías decir «accordo»?». Seguí el consejo, escribí «Il mio amico non è accordo.» y la app respondió: «La app no vio ninguno de los errores que conoce, pero no revisa toda la frase.»
- **También en los ejercicios:** «Tutti sono daccordo con te» (Práctica 7/15) y «Marco è daccordo con me» (Prueba 3/8) reciben «Concordancia: «d'accordo» es una expresión fija, no cambia nunca». El error es el apóstrofo, no la concordancia.
- **Confirmado:** Ahora tú, dos veces (capturas 82 y 83); los ejercicios, en dos frases (captura 90).
- **Propuesta:** para «daccordo», decir «se escribe con apóstrofo: d'accordo» en los dos sitios, y señalar «è accordo» y «sono accordo».

### 3. «Ahora tú» no ve «penso avere», uno de los tres errores que la lección anuncia
- **Pantalla:** u106, Ahora tú (misma consigna). El Contraste de la lección dice: «Error típico de hispanohablantes, está mal: Penso avere fame.»
- **Qué hice:** escribí «Penso avere ragione», «Credo avere ragione», «Io penso avere ragione», «Penso avere fame» y «Credo essere stanco», dentro de frases más largas.
- **Qué pasó:** siempre «La app no vio ninguno de los errores que conoce, pero no revisa toda la frase». En cambio, «penso vivere» y «credo vivere» sí se señalan, con buena explicación. Con lo que probé, el hueco está en «avere» y «essere».
- **Confirmado:** seis frases distintas (captura 84).
- **Por qué importa:** es el único paso en que la persona escribe por su cuenta, y sale creyendo que está bien. El botón de la IA podría cubrirlo, pero no respondió.
- **Propuesta:** incluir «avere» y «essere» en la regla que ya funciona con los demás verbos.

### 4. Una corrección válida recibe «No es así»: «Secondo me lui ha torto»
- **Pantalla:** u106, Prueba la regla 4 de 6. Consigna: «Esta frase tiene un error. Escríbela bien» · «Secondo io ha torto.» · «Quiere decir: En mi opinión, él se equivoca.»
- **Qué hice:** escribí «Secondo me lui ha torto». Corrige el error, es italiano correcto y el español que se muestra dice «él».
- **Qué pasó:** primero, «Todavía no. Pista: tienes todas las palabras; sobra alguna o va en otro orden». Al repetirla, «No es así. Mira la diferencia», con mi frase tachada. Después ofrece «Mi versión también es correcta», que funciona.
- **Confirmado:** dos veces (capturas 56 y 121). En el primer intento no apareció ningún aviso de la IA: la pista «sobra alguna» sale antes de consultarla.
- **Contraste:** en «Escribe en italiano» la app es más prudente («Tu versión es distinta», «La app no sabe si tu versión es correcta»).
- **Propuesta:** aceptar el pronombre sujeto cuando concuerda con el verbo, o quitar «él» del español. Y usar aquí el mismo tono prudente.

## Menores
1. **Frases clave poco útiles para la situación (a2m10, Entrada).** Se practican «Mi chiamo Chiara…», «Studio economia all'università»… y quedan fuera «Secondo me…», «non sono d'accordo» y «mi fa male la gola e ho la febbre», que están en el mismo texto y responden a las metas del módulo. Es el menor de más peso; dudé si subirlo, pero la primera lección enseña a opinar.
2. **La explicación habla de otro verbo.** Con «Credo che no» y «Spero che sì» dice: «Decir que sí» y «decir que no» son «dire di sì» y «dire di no». Yo no escribí «decir». Ahora tú lo explica mejor («Creo que sí» es «penso di sì»).
3. **«Elegiste «STUDIO ECONOMIA PERCHÉ MI PIACCIONO I NUMERI.»»** La frase elegida sale en mayúsculas y cuesta leerla (Entrada, dos veces).
4. **«Ver la frase del texto» es el botón para enviar la respuesta** (Entrada, pregunta 6). Parece una ayuda y está inactivo hasta escribir algo.
5. **Dos correcciones para lo mismo.** «Vivere in la città.» → «in città»; «vivere in la città perché…» → «nella». Lo normal ahí es «in città».
6. **«Palabras del tema» que no son del tema** (u107): la panchina, il verbo, la pianta, odiare, en un módulo de trabajo y salud.
7. **Versiones habituales que no reconoce:** «Sono d'accordo col programma» y «Sono troppo impegnata per andarci». Las trata con prudencia («Tu versión es distinta»).
8. **Explicación larga y repetida.** Con «sto d'accordo» sale siempre el párrafo entero, incluida la parte de «di + infinitivo», que no viene al caso, y con asteriscos (*secondo io) que nadie explica.
9. **«(yo y yo)»** en la tabla de la regla no se entiende a la primera; «cuando los dos verbos son míos» sería más claro.
10. **«Practicar otra vez» empieza repitiendo:** «Pienso estudiar más» dos veces seguidas y luego «Marco está de acuerdo conmigo» otras dos.
11. **Línea suelta en la explicación de u107:** «También es correcto: per questo (por eso)», que ya se dijo arriba.

## Lo que funcionó bien
- Aceptó «per me», «ti sbagli», «rimanere», «loro», «dottore», «al cento per cento», «Va bene» y otro orden de «Secondo me è colpa tua».
- «Lo de la lección está bien» cuenta el acierto y explica el otro error («No è», «più comodo che l'aereo»).
- La tilde de «perché» se explica con precisión, incluida «perchè».
- Al salir a «Ver ficha» y volver, la práctica se retomó donde estaba.
- Sin IA, la app avisa, no se bloquea y deja decidir.

## Límites
- La IA externa respondió 503 siempre: no sé qué habría corregido.
- No oí el audio: respondí a ciegas los ejercicios de escucha y dictado. Eso bajó mi nota de práctica (7/15) y alargó el repaso.
- El navegador es de prueba, no un iPhone: no probé el teclado, el dictado ni la voz.
- Usé el modo de prueba, así que no sé qué se enseñó en los módulos anteriores.
- No hice el resto de a2m10 ni las prácticas habladas, los textos, la soltura o la prueba final.
- La segunda práctica (tras suspender) la dejé en el ejercicio 4 y volví a la prueba directamente.
- Los juicios sobre el italiano son de una IA, sin revisión de un nativo.
