# Plan: juegos de rol y vocabulario de A2 (f13, f21, f23, f04, l08, l09, l11, l12, l17)
Estado: terminado
Última actualización: 2026-12-21 18:00
Objetivo: cerrar los huecos de juegos de rol y de vocabulario de A2 del programa PLIDA.
Terminado cuando: f04, f13, f21, f23 y l08, l09, l11, l12, l17 quedan «covered» (o con justificación escrita), cobertura y cierre de A2 en verde, y las cinco suites pasan.
Plan detallado de referencia: /Users/administrador/.claude/plans/lovely-gathering-sonnet-of-8637fb59-c731-4e41-804b-065762e0a7c4.md

## Preguntas para el usuario
- (ninguna abierta; decidido: vivienda entra en este tramo y ≈80 palabras por tema)

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| A1 | Juego f13 «Reservar una mesa» (módulo 4) | speaking-a2.json, readings, course.json, syllabus-a2.json | - | sí | test_cobertura_a2, test_cierre_a2 | hecha | auditado por dos Opus y subido en 0304e88 (plan ia-y-conversaciones, tarea 0) |
| A2 | Juego f21 «Dejar un mensaje» (módulo 6) y ht_contestador | speaking-a2.json, readings, course.json, syllabus-a2.json | - | sí | idem | hecha | auditado por dos Opus y subido en 0304e88 (plan ia-y-conversaciones, tarea 0) |
| A3 | Juego f23 «Trámite en el comune» (módulo 6) | idem | - | sí | idem | hecha | auditado por dos Opus y subido en 0304e88 (plan ia-y-conversaciones, tarea 0) |
| A4 | Juego f04 «Experiencia de trabajo y estudio» (módulo 10) | idem | - | sí | idem | hecha | auditado por dos Opus y subido en 0304e88 (plan ia-y-conversaciones, tarea 0) |
| A5 | Juego «Vivienda» (módulo 5 u 8) | idem | - | sí | idem | hecha | auditado por dos Opus y subido en 0304e88 (plan ia-y-conversaciones, tarea 0) |
| B1 | Vocabulario: emociones (l08) | pipeline/vocab/vocab_a2.yaml, topic-codes.json, unidad nueva | - | sí | test_topic_codes, test_alineacion | hecha | unidad u121 (módulo 3): 61 palabras, 134 frases en la primera ronda y 159 con la segunda; dos auditores IA; commit 3864bb5 |
| B2 | Vocabulario: familia (l09) | idem | - | sí | idem | hecha | unidad u122 (en a2m08 por el límite de 5 cápsulas por módulo; el ajuste es menos natural que en a2m02): 50 palabras, 112 frases; commit 3864bb5 |
| B3 | Vocabulario: instituciones (l11) | idem | - | sí | idem | hecha | unidad u123 (módulo 6): 36 palabras, 69 frases; «elezioni» y «politica» sin frases por el filtro de A2; commit 3864bb5 |
| B4 | Vocabulario: trabajo (l12) | idem | - | sí | idem | hecha | unidad u124 (módulo 10): 38 palabras, 85 frases; commit 3864bb5 |
| B5 | Vocabulario: tecnología y ciencia (l17) | idem | - | sí | idem | hecha | unidad u125 (en a2m08): 31 palabras, 73 frases; commit 3864bb5 |
| C1 | Medición final, scripts y cinco suites, subida | — | A1–A5, B1–B5 | no | pytest, web, tsc, raíz, Worker | hecha | cinco suites en verde (pytest 1725, tsc, web 2479, raíz 29, Worker 27); commits 3864bb5 y f558e9d |

## Registro
- 2026-12-21 17:00 · Plan aprobado por el usuario (vivienda incluido; ≈80 palabras por tema).
- 2026-12-20 21:30 · Juegos de rol (A1–A5) auditados por dos auditores Opus y corregidos; se cierran en la tarea 0 de planes/2026-12-21-ia-y-conversaciones.md. Vocabulario (B1–B5) en pausa: el usuario pidió primero arreglar la IA y las conversaciones.
- 2026-12-21 12:30 · Plan reactivado tras cerrar la IA y las conversaciones (95b18f/83ada42). El usuario: «dale con el resto mientras; cuando pruebe te aviso». Empieza B1 como piloto de la receta (palabras → candidatas → auditoría → unidad → regenerar).
- 2026-12-21 18:00 · Tramo cerrado. Nota: el usuario pidió que la IA no se quedara sin trabajo; las frases son de Tatoeba o escritas, auditadas por dos auditores IA (no por un nativo). Decisiones: se rechazaron tres frases que el detector marca como error (una de ellas «È il mio patrigno»); a2m08 queda con la familia y la ciencia (5 cápsulas, el máximo).
