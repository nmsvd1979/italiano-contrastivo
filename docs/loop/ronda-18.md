# Ronda 18 · lecciones y pantallas sorteadas nuevas

Tres lectores simulados (IA), a ciegas: no sabían qué había cambiado. Informes: `ronda-18-principiante.md`, `ronda-18-disenador.md`, `ronda-18-profesor.md`. No son hablantes nativos ni alumnos reales.

| Lector | Graves | Importantes | Menores |
|---|---|---|---|
| Principiante | 0 | 3 | 11 |
| Diseñador | 1 | 1 | 17 |
| Profesor | 2 | 7 | 16 |

**No sale limpia.** Rondas limpias seguidas: 0.

## Graves
- **Diseñador, u01:** «Mi io chiamo John» se daba por correcto. El sujeto ya no puede ir entre el pronombre y el verbo ni en medio de un grupo de palabras, y se explica dónde va.
- **Profesor, u42:** «I soldi è importante per me?» se daba por correcto: la app cambiaba «il denaro» por «i soldi» sin tocar el verbo. Se revisaron todas las respuestas aceptadas y era el único caso.
- **Profesor, u107:** el «lo» de «lo stiamo studiando» se explicaba como artículo. Delante de un verbo es el pronombre, y ahora se dice, también con los verbos irregulares.

## Importantes
- **Principiante, u11:** dos reglas opuestas con las mismas palabras. Queda un solo criterio: comparar a uno con otro, «di»; dos cantidades, «che».
- **Principiante, u11 y u99:** se aceptan los órdenes naturales de «A veces corregir…» y «migliore di me a insegnare».
- **Diseñador, ubicación:** «Qué sabes y qué no» se puede dejar a medias y retomar.
- **Profesor, dictados:** una letra mal en lo que enseña la lección («volliamo», «lecioni», «cosi») contaba como acierto. Ya no cuenta, se dice por qué y la frase vuelve. En las demás palabras se sigue perdonando una letra.
- **Profesor, pruebas:** «Lo de la lección está bien» salía con «sapiamo», «fredo», «spacio», «A me non mi piace» e «In dove». Ahora son errores de la lección.
- **Profesor, segunda versión de la prueba:** ocho «voglio» u ocho «bisogno» no miden una lección. En todas las lecciones se reparten formas y personas, y la ayuda ya no trae la palabra que se evalúa.
- **Profesor, u42:** «quanto costa / costano» y «euro» no se preguntaban. Se buscó lo mismo en todas las lecciones de vocabulario (ver «Antes de medir»).
- **Profesor, u115:** «Haría mejor en volver» no decía quién. Si «haría», «podía» o «era» no aclaran la persona y solo vale «io», la consigna dice «(yo = io)», en toda la app.
- **Profesor, u115:** «Potrei sbagliarmi» se acepta, y con dos palabras que traen la forma pedida ya se puede decir «Mi versión también es correcta».
- **Profesor, u63:** «ñocchi» se corregía hacia «occhi». La «ñ» se busca primero como «gn».

## Antes de medir
- **Vocabulario:** 110 frases entran o cambian de lección en 18 lecciones, para preguntar filas de la tabla que nadie preguntaba: «quanto costa / costano», «piove», «c'è vento», «quanti / quante», «ho mal di», «mi fa male», «bel», «buon», «ventuno»… Son 96 reales (de Tatoeba o ya presentes) y 14 escritas por la IA, marcadas.
- **Opciones disparatadas:** 32 ejercicios de elegir ofrecían una tercera opción sin sentido («Vanno a moneta»). Ya no.
- **Regenerar el contenido:** el script decía que todo iba bien aunque un paso fallara. Ahora se detiene.

## Sin corregir
Los demás menores quedan en `menores-pendientes.md`: el usuario pidió avanzar más rápido y no cuentan para la meta.

## Comprobado
Pruebas web (3.878), raíz (29) y Python (1.962), compilación (16,51 MB de 17), 150.000 frases italianas de Tatoeba sin avisos falsos nuevos (los 4 que salen son erratas reales) y las pantallas cambiadas en Chrome a 375 px, en claro y oscuro. Al comprobar, la regla nueva de «il» ante verbo daba más de 100 avisos falsos («il controllo», «il disegno») y se limitó a formas que solo pueden ser verbo. Sin comprobar: iPhone, audio real y revisión de un nativo.
