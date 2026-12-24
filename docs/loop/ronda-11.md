# Ronda 11 · lecciones sorteadas

Tres lectores simulados (IA), a ciegas: no sabían qué había cambiado. Informes: `ronda-11-principiante.md`, `ronda-11-disenador.md`, `ronda-11-profesor.md`.

| Lector | Graves | Importantes | Menores |
|---|---|---|---|
| Principiante | 0 | 2 | 8 |
| Diseñador | 0 | 1 | 12 |
| Profesor | 2 | 6 | 12 |

**No sale limpia.** Rondas limpias seguidas: 0. Los graves y los importantes quedaron corregidos el 2026-12-24.

## Graves (los dos, del profesor)
- **La prueba daba por bueno el error que la lección enseña a evitar** («Mai si arrendono»). La causa era general: solo se buscaba una palabra clave. Ahora, para sumar, tiene que estar todo lo que enseña la tabla de la lección y va en esa frase.
- **«Mio nono» recibía «se dice “Il mio”»** en la lección de consonantes dobles. Ahora dice que falta la doble: «nonno».

## Importantes
- **Principiante:** «in casa» y «è stato sempre» se aceptan; el hueco dice cuántas palabras lleva.
- **Diseñador:** las pantallas de Hablar abren arriba y con título.
- **Profesor:** «ho hambre» ya no suma (I1); «io piace» y «noi piacciono» se explican y no suman (I2); la palabra española («tranquilo») y la que suena distinto («gheloso») no se perdonan (I3); «ha avuto» o «aveva» por «hubo» o «había» se explican, también en la tarjeta (I4); con la lección bien usada, otra preposición no resta (I5); «Ahora tú» reconoce los errores de su lección (I6).

## Barrido automático (nuevo)
`web/src/test/barrido.test.tsx` estropea a propósito la palabra que enseña cada lección en todas sus pruebas: 6.799 respuestas de 123 lecciones. La primera pasada encontró huecos que ningún lector había visto, ya corregidos: ser y tener cambiados («Voi avete forti»), «Dove ha messi?», «più giovane di io», «d'acordo», «è per affondare».
Quedan sin dar error, a propósito: el sujeto omitido (es correcto), una consonante doble olvidada en vocabulario (se acepta con aviso) y unas 40 respuestas a las que les falta otra palabra. Cuando la app no reconoce el error, dice que no sabe y no da el punto.

## Menores corregidos
Una frase con subjuntivo sale de A1; «banco» se glosa bien; «sape» y «uscio» se explican; final con resultado y frases falladas en «Lo que más te cuesta» y en las lecturas; «saltado» en Progreso; el cierre de «Cuéntalo tres veces».

## Menores pendientes
La prueba de ubicación repite las mismas preguntas; frases casi iguales en una tanda; la segunda tanda del día no muestra la regla aunque cambie el tema; «non … mai» casi no sale en la práctica de su lección.

## Sin comprobar
Nada fue revisado por un hablante nativo. No se escuchó el audio ni se probó en un iPhone.
