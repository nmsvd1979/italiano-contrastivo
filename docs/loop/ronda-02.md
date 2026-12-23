# Ronda 2 (2026-12-23): entender, no rechazar lo correcto y diseño propio

## Qué se construyó
- **Tarjeta de la regla** en las 127 lecciones: una idea, una tabla corta y el error típico (`content/lesson_cards/`, `scripts/tarjetas_regla.py`). De ahí salen también la consigna y el modelo de «Ahora tú».
- **Palabras no enseñadas**: toda palabra de la prueba que no se enseñó trae su significado (A1 y A2: 0 sin explicar; antes de enseñar a conjugar, se da la forma de la frase).
- **Italiano correcto ya no se rechaza**: más variantes aceptadas, una diferencia no se llama «error» si no lo es, y la IA mira la versión escrita antes de calificar, sin gastar el comodín.
- **El error de la lección se nombra** desde la primera pista («del español sale «se», pero en italiano es «si»»).
- **La prueba no repite** frases de los ejemplos, la práctica ni la regla (antes, 79 y 73 lecciones de 127). Los ejemplos recorren varias formas.
- **Al reprobar** se ve qué falló y se practica con otros ejercicios.
- **Diseño «Testo a fronte»**: español en terracota, italiano en verde, el cambio en ocre; letras Literata y Atkinson.
- **Contenido**: unas 35 reglas corregidas, 16 traducciones precisadas, 21 frases nuevas de la IA y 20 retiradas. Un auditor IA independiente revisó las 21: ningún error de italiano y 4 traducciones por precisar (aplicadas).

## Dos decisiones anteriores que cambian
- Al fallar, la regla ya no está siempre desplegada: se abre con «¿Por qué?».
- La IA revisa lo escrito antes de calificar (antes, solo si se pedía).

## Comprobado
Python 1751, app 2599, raíz 29, Worker 27, tipos y compilación con control de peso. Medida D: 48 / 42 ejercicios y 26,1 / 22,6 min, repetición 1,4. Pantallas miradas en claro y oscuro a 375 px.

## Sin comprobar
iPhone, audio nuevo (21 clips sin escuchar), un hablante nativo. El Worker cambiado (la IA no llama error a variantes válidas ni dice «siempre») **no está desplegado**: la IA que se usa hoy es la anterior.

## Pendiente conocido
Rachas de 13 ejercicios del mismo tipo en lecciones de vocabulario (tarjetas de palabras). 122 de 956 frases de prueba piden una forma no mostrada tal cual; muchas son patrones abiertos.

## Medición (tres lectores simulados, sin saber qué cambió)
| Medida | Principiante | Profesor | Diseñador |
|---|---|---|---|
| Graves | 1 | 1 | 0 |
| Importantes | 8 | 4 | 2 |
| Notas | A1=0, A2=2, B1=7, B2=5, B4=1+1, E1=3, E2=2 | B1=6, B4=3; B3 4,2 (mín. 4), C1 3,8 (mín. 3), C2 3,6 (mín. 3) | F1–F6 = 4, 4, 4, 3, 3, 3; F7 = 1 patrón |

- **Grave (principiante):** la prueba de la primera lección no medía los saludos y se reprobaba por errores ajenos al tema.
- **Grave (profesor):** el dictado daba por bueno «dormido» en vez de «dormito» y «Scusa» en vez de «Scusi».

Informes: `ronda-02-principiante.md`, `ronda-02-profesor.md`, `ronda-02-disenador.md`. Lo que se hizo con cada hallazgo: `ronda-03.md`.
