# Ronda 16 · lecciones y pantallas sorteadas nuevas

Tres lectores simulados (IA), a ciegas: no sabían qué había cambiado. Informes: `ronda-16-principiante.md`, `ronda-16-disenador.md`, `ronda-16-profesor.md`. No son hablantes nativos ni alumnos reales.

| Lector | Graves | Importantes | Menores |
|---|---|---|---|
| Principiante | 0 | 1 | 13 |
| Diseñador | 0 | 2 | 12 |
| Profesor | 1 | 5 | 16 |

**No sale limpia.** Rondas limpias seguidas: 0.

## Grave
- **Profesor, u46:** la app corregía «la papa» como «il papa», que es el Papa. Ahora dice que la papa es «la patata». Se buscó en el español de Tatoeba qué otras palabras chocan igual: «la coma» (la virgola), «el plátano» (il platano es un árbol) y «la hoja» de papel (la foglia es la del árbol) también se explican.

## Importantes
- **Principiante, u33:** «Beves birra?», «sapes» y «vate» pasaban como «otra versión» y se podían dar por buenas. Ahora se reconoce la terminación española, se dice la forma italiana y no se puede aceptar.
- **Diseñador, pistas:** en «Io te chiamo Luis» la app mandaba a escribir «ti» y después lo marcaba mal. Ahora mira de quién habla la frase y propone «mi».
- **Diseñador, examen A1:** la parte oral pedía dos autoevaluaciones y se podía reprobar con todo en «Sí». Queda una sola, y avisa antes de cerrar si con esa nota no se aprueba.
- **Profesor, u48:** «Sto per fare la doccia» se marcaba mal, aunque es lo que enseña la regla. «La doccia», «una doccia» y «farmi la doccia» valen en toda la lección, y «sto per» lleva ayuda.
- **Profesor, u47:** «a la panaderia» se corregía como «in panaderia», que no existe. Ahora sale de una vez «in panificio» e «in macelleria».
- **Profesor, u47:** la pista de «la panadería» era «la ____» y llevaba a «la panificio». Con una palabra española, la pista usa siempre la palabra de la lección.
- **Profesor, u47:** felicitaba por la preposición que no se había usado. «Alla lavanderia» y «nella libreria» valen, con una nota: lo habitual es «in lavanderia». «A la lavanderia» ya no cuenta como lección aprendida.
- **Profesor, u11:** enseñaba «più… che» y nunca lo preguntaba. Entran diez frases reales de Tatoeba con «che», mezcladas con «di», y dos de las ocho preguntas de la prueba. «Più ragazze di ragazzi» se explica.

## Menores corregidos
- **Textos propios:** la app no avisaba «la gelato», «il cucina», «la bicchiere» ni «lo spazzola». Al probar las 799 palabras enseñadas con el artículo del otro género, unas 170 pasaban en silencio; ahora se avisan las más comunes. También «se voi parlare», «quel è il mio libro» y «el olio» → «l'olio» en un solo paso.
- **Corrección:** otro orden de la frase («Parla se vuoi parlare», «Compro la carne in macelleria»); «teléfono» con tilde se perdona con aviso, como ya pasaba con «mattita»; «è migliore» por «sta meglio» nombra el verbo; «alla scuola» y «ella» tienen explicación propia; la pista dice que falla una concordancia.
- **Pistas:** el sujeto que no escribiste ya no se marca como falta; «usa todas las palabras»; si hay dos errores se explican los dos.
- **Pantallas:** «Italiano real» se puede deshacer y dice cuánto suma a la semana; el oído nombra todos los grupos con fallos; las fichas del italiano hablado traen ejemplos traducidos y con voz; el examen cerrado tiene vuelta a la ruta; en el resultado del examen lo que falta va primero.
- **Comparar:** «comodo che quello» y «più soldi di gusto» ya no se presentan como error típico de hispanohablantes.

## Sin corregir
- Lección 33: la tabla de cinco verbos es larga y va al revés que la anterior. Partirla en dos lecciones cambia la ruta: queda para decidir.
- Módulo «Tiempo libre y planes»: varias frases hablan de ciudades lejanas. Son las frases reales que hay para esos verbos.

## Encontrado al comprobar
- **u47:** «a libreria» recibía «la forma de la lección la usaste bien», y es justo lo que la lección corrige. Ahora se explica que va «in libreria».

## Comprobado
Pruebas web (3.763), raíz (29) y Python (1.891), compilación (16,07 MB), 3.411 respuestas con errores típicos contra la corrección, 150.000 frases italianas de Tatoeba (4 avisos nuevos, los 4 sobre erratas de verdad) y las pantallas cambiadas en Chrome a 375 px, en claro y oscuro. Sin comprobar: iPhone, audio real y revisión de un nativo.
