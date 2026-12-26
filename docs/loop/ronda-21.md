# Ronda 21 · lecciones y pantallas sorteadas nuevas

Tres lectores simulados (IA), a ciegas: no sabían qué había cambiado. Informes: `ronda-21-principiante.md`, `ronda-21-disenador.md`, `ronda-21-profesor.md`. No son hablantes nativos ni alumnos reales.

| Lector | Graves | Importantes | Menores |
|---|---|---|---|
| Principiante | 0 | 2 | 9 |
| Diseñador | 0 | 1 | 25 |
| Profesor | 2 | 5 | 13 |

**No sale limpia.** Rondas limpias seguidas: 0.

## Graves
- **Profesor, u85:** «A volte gli vedo al club» recibía «Sobra «gli»: «a volte» ya dice a quién». La regla tomaba cualquier «a…» por una persona. Ahora solo se aplica si detrás hay una persona (nombre, familiar o profesión) y el verbo es de los que se dicen «a alguien».
- **Profesor, u55:** «Ci è un gatto» se explicaba como «vi = os» y se corregía hacia «Vi è un gatto». Ahora dice que con «c'è» va el apóstrofo y muestra esa versión.

## Importantes
- **Principiante, «al lato»:** el calco no se explicaba y la pista llevaba a otra forma. Ahora se nombra.
- **Principiante, cruz roja en respuestas correctas:** pasaba con palabras de igual sentido («solo» y «soltanto», «papà» y «padre», «bus» y «autobus»). Se probaron unos 130 pares en todas las frases y entraron los que son iguales en ese uso. Cuando la app no sabe, dice «Tu versión es distinta» y no lleva el signo del error.
- **Diseñador, texto propio:** la revisión nombraba una palabra suelta («a → bórralo») sin decir cuál. Ahora muestra cada error resaltado dentro de su frase, con el trozo corregido, en el orden del texto.
- **Profesor, u119:** rechazaba «Stavo per usarlo». El pronombre vale pegado o delante con «stare per», el gerundio y «potere, dovere, volere».
- **Profesor, u38:** «aquellos» suelto exigía «quei». «Quelli» vale.
- **Profesor, u85:** «lo piace» recibía dos consejos que se contradecían («gli» y «le»). Se usa el de la respuesta guardada.
- **Profesor, u38 y u55:** «quello libro», «quel amico», «quei sono» y «un'amico» pasaban sin aviso.
- **Profesor, u85, la regla no se practica entera:** la tabla enseña «gli telefono», «le dico», «la vedo», y la práctica era casi toda con «piacere». Se comparó la tabla de cada lección de gramática con lo que se pregunta. El mismo hueco estaba en u79 (noi, voi), u83 (la costumbre y cómo era algo), u88 («ne ho comprate tre»), u97 («verrò», «vorrò», «farò») y u109 («fare un giro»). Entraron 62 frases: 19 de Tatoeba y 43 escritas por la IA, marcadas. Otra IA auditó 59 sin conocer el motivo; objetó 14, que se cambiaron. En varias, el «error» que se mostraba era italiano correcto con otro sentido («Le conosco bene»). Las otras 3 (de Tatoeba, con «loro») no pasaron por ella. Cada fila de esas tablas se practica en la primera sesión y se pregunta en la prueba.

## Menores corregidos
«Buonasera» por «buenas noches (al despedirse)» se explica; el rótulo «De día» ya no sale como traducción; un día con solo la Entrada no marca «Lección ✓»; signo neutro en «Tu versión es distinta»; el artículo equivocado dice si falla el género, el número o el comienzo de la palabra; «ha suonato» y «è suonato il telefono» valen las dos.

## Sin corregir
Los demás menores están en `menores-pendientes.md`. Las dudas de italiano, en `docs/dudas-italiano.md`.

## Comprobado
- Pruebas: web 3.998, raíz 29, Python 1.970 (1 omitida). Las primeras pasadas encontraron fallos de los cambios de esta ronda, ya corregidos: formas que la prueba no preguntaba, una palabra sin ayuda y avisos injustos con ciudades («visitare a Boston»).
- 150.000 frases italianas reales de Tatoeba: ningún aviso injusto nuevo.
- Compilación de 16,80 MB sin contar el audio (tope 17).
- A 375 px, en claro y oscuro: revisión del texto propio, prueba de los saludos (u37), u85 y u79. Sin desborde ni errores de página.

## No comprobado
Nada se probó en un iPhone, no se oyó ningún audio y el italiano no lo revisó un hablante nativo.
