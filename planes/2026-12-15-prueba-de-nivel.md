# Plan: ser/estar en A1 y prueba de nivel completa
Estado: activo
Última actualización: 2026-12-15 18:00
Objetivo: reabrir A1 (y A2 si hace falta) para agregar essere/stare, y construir una prueba que diga en qué nivel de italiano está el usuario hoy, en general.
Terminado cuando: (1) A1 tiene la unidad essere/stare con pruebas verdes y la huella de A1 actualizada a propósito; (2) existe una prueba de nivel A1–B2 que mide leer, escuchar, gramática y vocabulario, escribir y hablar, y da un nivel por habilidad con su límite declarado; (3) el usuario la hizo en el iPhone.
Plan detallado de referencia: ninguno (la prueba actual de ubicación: web/src/ui/PlacementScreen.tsx; el examen de hito: web/src/state/milestone.ts)

## Preguntas para el usuario
- P1 · La prueba, ¿llega hasta B2? El contenido de B1 y B2 de la app es mínimo (1 unidad B1, 156 frases B1, 7 B2). Para medir B1 y B2 haría falta material nuevo escrito por la IA, marcado `authored` y sin revisión de un nativo. · Cambia si T3 usa solo lo que existe (llega bien a A2, B1 aproximado) o si se escribe material nuevo.
- P2 · La prueba de ubicación actual (`#/ubicacion`) salta unidades ya sabidas y dice que no mide el nivel. ¿La nueva prueba la reemplaza o convive con ella? · Cambia T4.

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 1 | Marcar los 10 códigos duplicados como «cubierto por» (decisión T4 del plan anterior: se dejan, no se retiran) | schemas/data/codes-covered-by.json, tests/py/test_topic_codes.py | - | sí | `pytest tests/py/test_topic_codes.py` | hecha | 25 pruebas pasan (con test_esquemas_datos); commit en el registro |
| 2 | Essere/stare en A1: medir qué hay (frases A1 con stare, unidades con essere), decidir una o dos unidades, código nuevo `ERR_ESSERE_STARE`, ficha, frases (Tatoeba primero, propias `authored` si no alcanzan), audio | schemas/data/error-codes.json, course.json, syllabus-a1.json, content/, pipeline | - | no | `pytest` (cobertura A1, cierre, textos), revisión independiente | pendiente | A1 se descongela a propósito |
| 3 | Reabrir A1: actualizar `HUELLA_A1` y el recuento de unidades (69 → 70+) con la razón, módulo donde entra la unidad, aviso si el usuario ya cerró ese módulo | tests/py/test_a1_congelado.py, course.json, web/src/state/modules.ts | 2 | no | `pytest tests/py`, `npm --prefix web test` | pendiente | |
| 4 | Diseño de la prueba de nivel: partes, cantidad de preguntas, adaptativa o fija, cómo se estima el nivel por habilidad, qué se declara; documento y maqueta (se muestra antes de construir) | docs/specs/ | P1, P2 | no | el usuario aprueba la maqueta | bloqueada | espera P1 y P2 |
| 5 | Material de la prueba: ítems por nivel A1–B2 y por habilidad, tomados del contenido existente y, si el usuario lo aprueba, escritos por la IA y marcados | content/, scripts/autorales.py | 4 | no | `pytest`, revisión independiente de una muestra | pendiente | |
| 6 | Pantalla de la prueba y resultado (nivel por habilidad, qué estudiar primero, guardado para ver la evolución) | web/src/ui, web/src/state | 4, 5 | no | `npm --prefix web test`, capturas a 375 px | pendiente | |
| 7 | Calibración y límites: probar la prueba con respuestas simuladas y comparar con el examen de hito; declarar que no es una certificación | docs/, web/src/ui | 6 | no | simulación con aciertos conocidos; `npm --prefix web test` | pendiente | |

## Registro
- 2026-12-15 18:00 · Plan creado. Decisiones del usuario: los códigos duplicados se dejan marcados; ser/estar va en A1 («vamos a abrir todo de nuevo»); quiere una prueba de nivel completa para ubicarse.
