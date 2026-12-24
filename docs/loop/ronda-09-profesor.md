# Ronda 9 · Profesor

Soy una IA que hace el papel de profesor de italiano para hispanohablantes. No soy hablante nativo ni un alumno real. Juzgué solo usando la app compilada, en modo de prueba y con un perfil vacío, a 375 × 812, el 2026-12-24. No leí el código, ni otras rondas, ni los planes.

Lecciones sorteadas: u57, u71, u62, u65, u03, u92, u86, u110.

## Cuentas

| Graves | Importantes | Menores |
|---|---|---|
| 3 | 6 | 10 |

Los 3 graves vienen de textos o veredictos de la IA externa que la app muestra o convierte en acierto. No son caídas del servicio (503): en los tres casos la IA respondió.

## Qué funciona bien
- Las ocho reglas son cortas, tienen contraste con el español y un «No digas / Di». No vi errores de italiano en ellas.
- La prueba acepta muchas traducciones distintas de la guardada: «Quanto dista dall'aeroporto?», «Vieni a dirmelo in camera mia», «Ti posso portare un caffè?», «Mi manchi anche tu!», «Le calze puzzano», «La zuppa non è fresca», «Ordiniamo un'altra birra».
- Reconoce por su causa los errores centrales de u71 («me ami» → «mi»), u62 («apre» es de él o ella), u86 («farela» pierde la -e) y casi todos los de u03 («c'è molte» → «ci sono»).
- La IA de «Ahora tú» corrigió bien los errores de u57, u62, u86 y u110.

## Graves

### G1 · u92: da por correcto «lungo» para decir «ancho», justo lo que la lección enseña a evitar
- **Consigna (prueba):** «¿Qué tan ancho era?»
- **Escribí:** «Quanto era lungo?» y, en otra prueba, «Quant'era lungo?».
- **La app dijo la primera vez:** «¡Correcto! … La IA dice: tu versión es correcta… 'lungo' es el adjetivo habitual para referirse a las dimensiones de longitud o anchura según el contexto». Es falso: el italiano «lungo» significa «largo», y «ancho» se dice «largo».
- **Las veces siguientes:** «¡Correcto! También se dice así. En esta lección practicas «Quanto era largo?».», ya sin avisar que lo dijo una IA. El error queda guardado como válido.
- **Confirmado:** cinco pruebas con la primera frase (la primera con veredicto de la IA, las demás desde lo guardado) y dos con la segunda (otra vez aprobada por la IA y luego guardada).
- **Propuesta:** la IA no debe poder aprobar una respuesta que cambia la palabra de la lección por su falso amigo (largo/lungo, vaso/bicchiere). Esa comprobación va antes de consultarla. No guardar para siempre un «correcto» de la IA que toque lo de la lección, y revisar los ya guardados.

### G2 · u92, «Ahora tú»: aprueba «un vaso d'acqua», el «No digas» de la tarjeta
- **Consigna:** «Estás en un restaurante: pide una sopa y un vaso de agua.»
- **Escribí:** «Vorrei una minestra e un vaso d'acqua, per favore.»
- **La app dijo:** al tocar «Listo», ningún aviso, solo el modelo. Con «Corregir con IA»: «La IA no encontró errores: ¡Perfecto! Tu frase en italiano es totalmente correcta para el nivel A2.»
- **Confirmado con tres textos.** En los tres dice «no encontró errores»; en uno agrega que «sugiere» bicchiere, como si fuera opcional.
- **Propuesta:** revisar con la regla propia de la lección antes de mostrar la respuesta de la IA, y no mostrar «no encontró errores» si aparece el «No digas».

### G3 · u110: explica mancare al revés y propone como corrección la misma frase equivocada
- **Consigna (prueba):** «¡Yo también te extraño!»
- **Escribí:** «Anch'io ti manco!» (el error típico; significa «tú también me extrañas a mí»).
- **La app dijo:** la rechaza y muestra bien «Anche tu mi manchi!», pero la única explicación es de la IA: «quien extraña es el sujeto gramatical y a quien extrañan va en dativo». Es lo contrario de la regla. Termina con «Así quedaría: «Anch'io ti manco!»», la frase equivocada.
- **Confirmado:** cuatro pruebas, mismo texto. Con «Anche io ti manco!» sale otra explicación (ver I5), así que depende de la frase.
- **Propuesta:** explicación propia para el calco «yo + manco» (ver I5). Descartar toda respuesta de la IA cuyo «Así quedaría» sea igual a lo que escribió el alumno.

## Importantes

### I1 · «Lo de la lección está bien» cuando falla justo lo de la lección (u57, u03, u110)
Cuenta como acierto en la prueba. Casos, todos repetidos:

| Lección | Consigna | Escribí | Lo que dijo la app |
|---|---|---|---|
| u57 | El aeropuerto está bastante lejos del centro de la ciudad. | …abbastanza lontano **del** centro… | «Lo de la lección está bien. Cuenta como acierto, pero el resto de la frase tiene un error»: lontano da |
| u57 | Hay un jardín en frente de la casa. | …davanti **la** casa. | Lo mismo: «Falta la preposición: «alla»» |
| u03 | Hay muchas personas aquí. | **Ci sono** molta gente qui. | «Lo de la lección está bien… puede ser otra forma correcta» (va «c'è molta gente») |
| u110 | A ella le falta sentido común. | **Lei** manca il buon senso. | «Lo de la lección está bien… puede ser otra forma correcta» (va «le» o «a lei») |

En u57 la regla es exactamente «lejos de» lleva «da», y «lontano della» es su «No digas». Se puede aprobar sin haberla aprendido.
- **Propuesta:** lo que cuenta como «lo de la lección» debe incluir la preposición en u57, la concordancia con lo que hay en u03 y el pronombre en u110, no solo la palabra clave.

### I2 · u65: «vorremo» se trata como falta de ortografía
- **Consigna:** «Quisiéramos la cuenta, por favor.» **Escribí:** «Vorremo il conto, per favore.»
- **La app dijo:** «¡Correcto!… Se acepta: el sentido y la gramática están bien. Ojo con la ortografía: «vorremo» se escribe «vorremmo».»
- «Vorremo» existe y es el futuro: «querremos». La gramática no está bien, y es una de las cuatro formas que la lección enseña.
- **Confirmado:** cuatro pruebas y una práctica («Quisiéramos otra botella de vino»).
- **Propuesta:** decir «vorremo es «querremos»; quisiéramos es vorremmo, con dos emes» y no contarlo como lo de la lección logrado.

### I3 · u03: la corrección se contradice
- **Consigna:** «Hay algunos huevos en la caja.» **Escribí:** «C'è alcune uova nella scatola.»
- **La app dijo:** «Se dice: **C'è** qualche uovo nella scatola» y debajo «Escribiste «C'è»: se dice «**Ci sono**»».
- El modelo usa la forma que la explicación prohíbe, y «qualche» no se explica. En «Hay muchas lenguas en el mundo», con «Ha molte lingue…», el modelo fue «Esistono molte lingue…», sin «ci sono».
- **Confirmado:** cuatro pruebas para «C'è alcune uova»; el caso de «Esistono», una vez.
- **Propuesta:** cuando el error es lo de la lección, mostrar siempre la frase guardada («Ci sono alcune uova…»), no la variante más parecida.

### I4 · «Ahora tú» calla ante los errores de la lección
Al tocar «Listo», la app no avisó de nada en estos textos (dos distintos por lección):

| Lección | Escribí |
|---|---|
| u62 | Marco, apre la porta! |
| u65 | Quisiera un caffè, per favore. / Voglio una pizza… |
| u92 | un vaso d'acqua |
| u86 | Puoi aiutareme…? / Non posso farelo adesso. |
| u110 | Mi manca i miei amici. / Manco la mia famiglia. |
| u57 | È lontano della stazione. (sí avisó de «a la», no de esto) |

Varias son copia literal del «No digas». La prueba reconoce casi todos estos errores, pero este paso, el único sin apoyo, no. La IA opcional corrigió cuatro lecciones; en u92 aprobó el error (G2) y en u65 dejó pasar «Quisiera».
- **Propuesta:** usar aquí el mismo detector de la prueba o, al menos, buscar el «No digas» de la tarjeta.

### I5 · u110: el error principal se explica como conjugación
- **Consigna:** «Extraño a mis padres.» **Escribí:** «Manco i miei genitori.»
- **La app dijo:** «Conjugación de «mancare»: «manco» es la forma de yo (io); aquí va la de ellos (loro): «mancano».»
- Es verdad, pero no dice por qué ni que falta «mi». Quien la siga escribe «Mancano i miei genitori», o «Anche io ti manchi» en «¡Yo también te extraño!».
- **Confirmado** en seis consignas: mis padres, mis hijos, tu madre, nuestras esposas, ustedes y «Anche io ti manco!».
- **Propuesta:** regla propia: «Lo dijiste como en español. En italiano manda la persona que no está: mis padres me faltan = mi mancano i miei genitori».

### I6 · u92: a «brodo» por «minestra» le responde con una concordancia falsa
- **Consigna:** «La sopa no está fresca.» **Escribí:** «Il brodo non è fresco.»
- **La app dijo:** «Concordancia: «fresca», no «fresco»: la consigna dice «fresca», en femenino».
- «Fresco» concuerda bien con «brodo». El error es la palabra: brodo es caldo, y la tarjeta enseña ese contraste.
- **Confirmado:** dos pruebas con la misma explicación.
- **Propuesta:** comprobar primero la palabra de la lección («brodo es caldo; sopa es minestra») y solo después la concordancia, con el sustantivo que escribió el alumno.

## Menores
1. **u62:** la ayuda dice «potere = puedes»; potere es «poder». La frase necesita «puoi».
2. **u71:** en «Come ti senti?» la ayuda dice «senti = oye, escucha»; ahí es «te sientes».
3. **u65:** a «Prendiamo il metro» responde «un acento falta, sobra o va hacia el otro lado». El error probable es el género: la metro.
4. **u65:** «pigliamo» se explica como forma equivocada de prendere. Es otro verbo, coloquial.
5. **Ordenar palabras:** ante órdenes imposibles («Treno un prendiamo», «Telefonico c'è un qui elenco?») a veces dice «La app no sabe si tu versión es correcta… tú decides». «Il tè tuo bevi» recibió primero esa respuesta y después un error claro.
6. **u92, ordenar:** «Il è largo fiume» se explica con «Escribiste «Il»: se dice «L'»», aunque la frase correcta empieza por «Il». Visto una vez.
7. **u86:** «dirme» y «sporcarme» se explican como ortografía. Sería más útil: «me pegado al verbo es mi».
8. **u57:** «La farmacia si trova sulla destra», correcta, se rechazó una vez con la IA caída; «è sulla destra» se acepta. Queda el comodín.
9. **u57:** «Aquí hay un error» (C'è un errore qui) está en el contraste y en la prueba de la regla de una lección de direcciones.
10. **u71:** las seis frases de la prueba piden «mi». Ninguna pide «ti», ni «lo/la», ni «con te / per me», que están en la tarjeta.

## Medidas

| Lección | B3 claridad | C1 producción | C2 orden |
|---|---|---|---|
| u57 direcciones | 4 | 4 | 4 |
| u71 mi, ti | 5 | 3 | 5 |
| u62 imperativo | 5 | 4 | 4 |
| u65 vorrei, prendo | 5 | 4 | 5 |
| u03 c'è, ci sono | 5 | 4 | 5 |
| u92 falsos amigos | 4 | 3 | 4 |
| u86 farlo, vederla | 5 | 4 | 5 |
| u110 mancare | 5 | 4 | 4 |
| **Promedio** | **4,75** | **3,75** | **4,5** |
| **Más baja** | **4** (u57, u92) | **3** (u71, u92) | **4** |

- **B1 = 2 (posibles).** u62: «Corre lo más rápido que puedas» pide «più veloce che puoi» y solo glosa «potere» (mal). u03: «Desde lo alto de aquel árbol…» pide «dalla cima di quell'albero» sin ayuda para «cima» ni «quell'». No recorrí las lecciones anteriores, así que no puedo asegurar que no se enseñaran antes.
- **B2 = 3.** La corrección contradictoria de u03 (I3), el «tú decides» ante órdenes imposibles (menor 5) y la pista del acento en «il metro» (menor 3).
- **B4 = 2 en el contenido** (menores 1 y 2) **y 6 afirmaciones falsas en las correcciones:** «lungo» como anchura, «vaso d'acqua» correcto, mancare al revés, «vorremo» como ortografía, «fresco» mal concordado y «pigliamo» como forma de prendere.
- **C1:** todas las lecciones terminan en escribir frases enteras sin pistas y en una situación. Bajan u71, porque la prueba solo pide «mi», y u92, porque se puede terminar usando los falsos amigos.

## Límites
- No es revisión de un nativo. Los juicios de naturalidad son míos.
- **Audio:** no lo escuché. En los dictados respondí sin oír, así que no los evalúo.
- **Pasos:** vi la lista completa de palabras y solo la primera tarjeta de «Ejemplos» de cada lección. Hice completas las prácticas de u57 y u71 y, en las demás, al menos la primera vuelta.
- **Primera pasada:** respondí «boh» a casi todo para conocer las consignas; después repetí con respuestas correctas, variantes y errores típicos. Las notas C1 y C2 salen de esa mezcla, no de un estudio normal.
- **IA externa:** no respondió en algunas ocasiones y la app lo avisa bien. Lo que contesta puede variar, así que G1 a G3 podrían no salir igual en otro perfil. En este se repitieron.
- Usé un programa que toca y escribe por mí; un fallo suyo al elegir botones me sacó una vez del modo de prueba. No es un fallo de la app.

Capturas en `docs/loop/capturas/ronda-09/profesor/`.
