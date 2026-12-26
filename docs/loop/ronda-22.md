# Ronda 22 · lecciones y pantallas sorteadas nuevas

Tres lectores simulados (IA), a ciegas: no sabían qué había cambiado. Informes: `ronda-22-principiante.md`, `ronda-22-disenador.md`, `ronda-22-profesor.md`. No son hablantes nativos ni alumnos reales.

| Lector | Graves | Importantes | Menores |
|---|---|---|---|
| Principiante | 0 | 2 | 17 |
| Diseñador | 0 | 1 | 24 |
| Profesor | 0 | 5 | 12 |

**No sale limpia.** Rondas limpias seguidas: 0. Es la primera sin ningún grave desde la ronda 7.

## Importantes
- **Principiante, la prueba pedía construcciones no enseñadas:** frases con «cui», «pensavo di essere…» o «ero curioso di sapere» en una lección de otro tema. Otras tres IA leyeron las 2.000 preguntas de prueba de A1 y A2 y marcaron unas 670; se revisaron una por una. Resultado: 140 consignas en español más claras, 19 frases retiradas (las siete con «cui» entre ellas), unas 275 ayudas nuevas y respuestas adicionales en 19 frases. Seis construcciones muy usadas («c'è», «mi piace», los posesivos…) llevan ayuda solo hasta la lección que las enseña.
- **Principiante, «Yo estaba en las montañas»:** la corrección llevaba a «tra le montagne». La consigna es ahora «Yo estaba en la montaña» y la ayuda da «in montagna».
- **Diseñador, «Hoy» mandaba repetir cosas nunca hechas:** tras la prueba de ubicación pedía repetir «lo que contaste el martes». Ahora solo dice «otra vez» si hay registro; si no, ofrece lo que toca.
- **Profesor, u88 (dos hallazgos):** sin «ne», a veces decía «Tu versión es distinta» en vez de señalar el error. Se probaron todas las opciones falsas de la lección: cada una nombra el error y ninguna pregunta de elegir se titula ya «Tu versión es distinta».
- **Profesor, u88 se aprobaba sin escribir «ne»:** la lección estaba marcada como «solo reconocer». Ahora pide escribirlo y tiene «Ahora tú». Ahí también avisa si escribes «Quanti fratelli hai? Ho tre» o «Bevo due al giorno».
- **Profesor, u76 y u83 se aprobaban con una sola forma:** casi todo era «essere» en una y el imperfecto en la otra. Entraron 27 frases (22 de Tatoeba y 5 escritas por la IA, marcadas) y el sorteo de preguntas reparte las dos formas: en los cuatro primeros intentos, cada una ocupa al menos una cuarta parte.
- **Profesor, plurales en «Ahora tú»:** «verdes» se corregía a «verde». Ahora dice «verdi».

## Menores corregidos
Los de la ubicación, la lección saltada, «1 módulos», Transformar, «Mi versión también es correcta» tapado por el aviso de la IA, «Sei già stato in Italia prima?», «El niño tira una piedra» y el orden «Mi è piaciuto questo film».

## Sin corregir
Los demás menores están en `menores-pendientes.md`. Las dudas de italiano, en `docs/dudas-italiano.md`.

## Revisión del contenido nuevo
Otra IA leyó las 465 líneas nuevas o cambiadas (frases, consignas, respuestas y ayudas) y marcó 12, ninguna de gravedad alta. Se corrigieron; esas correcciones no volvieron a pasar por ella.

## Comprobado
- Pruebas: web 4.033 (6 omitidas), raíz 29, Python 1.970 (1 omitida). La primera pasada encontró once fallos de los cambios de esta ronda: seis en las pruebas de contenido (entre ellos, una palabra que se quedó sin frase de ejemplo y dos respuestas que apuntaban a ejercicios retirados) y cinco en pruebas de la app que citaban consignas ya cambiadas.
- 150.000 frases italianas reales de Tatoeba: ningún aviso injusto nuevo.
- Compilación de 16,82 MB sin contar el audio (tope 17).
- A 375 px, en claro y oscuro: «Hoy» tras la prueba de ubicación, «Ahora tú» y prueba de u88, prueba de u79. Sin desborde ni errores de página.

## No comprobado
Nada se probó en un iPhone, no se oyó ningún audio (hay 28 clips nuevos) y el italiano no lo revisó un hablante nativo.
