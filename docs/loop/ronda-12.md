# Ronda 12 · lecciones sorteadas

Tres lectores simulados (IA), a ciegas: no sabían qué había cambiado. Informes: `ronda-12-principiante.md`, `ronda-12-disenador.md`, `ronda-12-profesor.md`.

| Lector | Graves | Importantes | Menores |
|---|---|---|---|
| Principiante | 0 | 2 | 15 |
| Diseñador | 0 | 4 | 17 |
| Profesor | 1 | 9 | 14 |

**No sale limpia.** Rondas limpias seguidas: 0. El grave y los importantes quedaron corregidos el 2026-12-24.

## Grave (del profesor)
- **La prueba aceptaba el gerundio mal formado** («sto ballendo») y decía que la gramática estaba bien. Ahora no suma y explica: «ballare» termina en «-are», así que hace «-ando».

## Importantes
- **Principiante:** la regla y la prueba de vocabulario piden escribir las palabras engañosas («burro», «torta»); «Ahora tú» ve «uove», «un poco de» y «pan».
- **Diseñador:** la «×» de Verbos cierra la práctica; Conversar ya no dice «la IA no vio errores» si no respondió; el horario del examen va por días; el texto se puede volver a ver en cada pregunta de lectura.
- **Profesor:** «stare» sin gerundio y «essere» por «avere» no suman (I1, I2); con «loro» se corrige a «stanno» (I3); confundir dos palabras de la misma lección se explica y no suma (I4); «Ahora tú» ve los errores de cualquier palabra, no solo la frase de «No digas» (I5); las correcciones falsas (I6 a I9), corregidas.

## Barrido de gramática (nuevo)
`BARRIDO_GRAMATICA` en `web/src/test/barrido.test.tsx` mete un error típico (persona, artículo, preposición, concordancia, essere/avere/stare/tenere, infinitivo) en cualquier palabra de las frases de prueba: 6.822 respuestas.

| | Primera pasada | Tras corregir |
|---|---|---|
| Dadas por correctas | 30 | 2 («a luglio» e «in luglio»: las dos valen) |
| Error que la app no reconoce | 1.673 (25 %) | 609 (9 %), casi todas ambiguas |

La explicación nueva (`web/src/state/formErrors.ts`) solo habla cuando la palabra escrita es otra forma de la correcta. Comparadas entre sí las versiones correctas guardadas, no marca ninguna. Las reglas de textos propios, probadas con 150.000 frases reales de Tatoeba, dieron unas cinco alarmas, casi todas erratas verdaderas.
Después de esas cifras se cambiaron dos casos más («a la lavagna» no suma en la lección de «alla»; «Lui è arrivata» se explica); el barrido entero no se repitió.

## Menores corregidos
Casi todos los de los tres informes: buscador y passato prossimo en Verbos, «Italiano real» abre primero el recurso, examen con lista corta y reloj que no miente al retomar, toda la fila del módulo responde, fichas plegadas, repasar la regla si la práctica sale mal, corregir la frase en «Ahora tú», «io» omitido no se marca, dictados distintos al repetir, 22 respuestas correctas que faltaban.

## Menores pendientes
Nueve palabras de comida sin frase de ejemplo; la lectura de «piacere» no trae «mi piace»; «Al ristorante» no avisa que es difícil; «spuntino/merenda» y «faccio cena»; «sta accanto a» queda en «la app no sabe»; «la radio» en los ejercicios de unir.

## Sin comprobar
Nada fue revisado por un hablante nativo. No se escuchó el audio ni se probó en un iPhone.
