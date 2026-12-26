# Ronda 23 · lecciones y pantallas sorteadas nuevas

Tres lectores simulados (IA), a ciegas: no sabían qué había cambiado. Informes: `ronda-23-principiante.md`, `ronda-23-disenador.md`, `ronda-23-profesor.md`. No son hablantes nativos ni alumnos reales.

| Lector | Graves | Importantes | Menores |
|---|---|---|---|
| Principiante | 0 | 1 | 12 |
| Diseñador | 0 | 1 | 11 |
| Profesor | 1 | 7 | 14 |

**No sale limpia.** Rondas limpias seguidas: 0.

## Grave
- **Profesor, u83:** «Mentre tornavo a casa, è cominciato a piovere» se marcaba mal con una regla falsa. Se acepta, y la app ya no dice que «cominciare» solo va con «avere».

## Importantes
- **Principiante, «está» de lugar:** la app proponía «sta» («Lo zaino está sulla sedia»). Ahora propone «è».
- **Diseñador, minutos:** el examen de nivel y la práctica de verbos no sumaban tiempo de estudio. Ahora suman todas las pantallas donde se practica.
- **Profesor, u83:** «sono stati giovani» contaba como acierto y se llamaba «presente». Ahora se reconoce como passato prossimo y falla si el español lleva «era» o «estaba».
- **Profesor, u83:** culpaba a «mentre» de un error del otro verbo. Ya no, si «mentre» lleva imperfecto.
- **Profesor, u83 y u104:** marcaba mal «mi sono svegliata». Se leyeron las 643 frases donde no se aceptaba el otro género: 15 lo dejaban abierto y ahora aceptan los dos.
- **Profesor, u25 (tres hallazgos):** «il dieci di novembre» se acepta con nota; «l'uno settembre» se corrige con «il primo» (y la lección 94 ya no llama error a «il 3 di maggio», que existe); «el lunes» acepta «lunedì», y la app explica la diferencia con «il lunedì».
- **Profesor, u104:** «presto» por «pronto» se trataba como falta de letras. Ahora dice «Falso amigo».

## Barrido: los mismos fallos en toda la app
Se contestaron 20.269 respuestas equivocadas en los ejercicios reales, antes y después.

| «Tu versión es distinta» en una respuesta equivocada | Antes | Después |
|---|---|---|
| Total | 6.026 (30 %) | 1.367 (7 %) |
| Hueco con una palabra que no va | 5.044 de 5.598 | 877 de 5.598 |
| Frase a la que le falta una palabra | 882 de 1.144 | 242 de 1.144 |

- **Por qué importaba:** la app respondía «no sé si lo tuyo también vale» a «Questo è un parliamo» o a «Ha tre». Ahora dice qué falta o por qué la palabra no va.
- **Comprobado al revés:** de 9.362 alternativas correctas de una palabra, 9 recibirían un aviso injusto (en la primera versión eran 48). De 2.425 traducciones humanas a las que les falta una palabra sin ser un error, 31 (1,3 %).
- **Error de medición propio:** desde la ronda 21 la herramienta contaba «Tu versión es distinta» como «mal» y escondía este problema. Corregida.
- La nota y el título ya no se contradicen: lo que se titula «distinta» no resta.
- **Lo que queda:** la app sigue sin saberlo cuando desconoce la palabra o el sitio admite varias clases.
- Las cifras de «Después» son de la medición completa, salvo la de los huecos, que se repitió tras el último ajuste. Los demás ajustes finales no se volvieron a medir con las 20.269.

## Cambio de contenido: ya ninguna lección es «solo reconocer»
«Prima di / dopo» (u84) y «si» impersonal (u95) se aprobaban eligiendo; el profesor dio a u95 un 2 en producción. Ahora piden escribir y tienen «Ahora tú». Se añadieron 165 traducciones válidas a sus frases, escritas por la IA; otra IA leyó las 196 respuestas nuevas de la ronda, no halló italiano incorrecto y propuso quitar nueve que no calzaban con la consigna (fuera). El programa oficial solo pide reconocerlas: es una exigencia extra de la app.

## Menores
Corregidos: el icono y la nota de la versión distinta, varias explicaciones («di'», «in cinta», «la gente sono», «sono le una», mes con «nel»), cinco ayudas y tres frases retiradas. Los demás están en `menores-pendientes.md`. Las dudas de italiano, en `docs/dudas-italiano.md`.

## Comprobado
- Pruebas: web 4.128 (6 omitidas), raíz 29, Python 1.970 (1 omitida). Las pasadas anteriores encontraron tres fallos de los cambios de esta ronda: dos pruebas con la regla vieja y una ficha corregida solo en la copia y no en su fuente.
- 150.000 frases italianas reales de Tatoeba: ningún aviso injusto nuevo.
- Compilación de 16,87 MB sin contar el audio (tope 17).
- A 375 px, en claro y oscuro: «Ahora tú», práctica y prueba de las lecciones 84 y 95. Sin desborde ni errores de página.

## No comprobado
Nada se probó en un iPhone, no se oyó ningún audio (los clips nuevos tampoco) y el italiano no lo revisó un hablante nativo.
