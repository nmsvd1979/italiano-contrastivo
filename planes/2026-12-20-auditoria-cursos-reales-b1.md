# Plan: auditar A1–A2, compararlo con cursos reales y luego B1
Estado: activo
Última actualización: 2026-12-20 17:00
Objetivo: dejar A1 y A2 confirmados de punta a punta (diseño, uso y contenido frente a cursos reales) y recién entonces construir B1.
Terminado cuando: la compuerta de la tarea 9 se cumple (cobertura sin parciales ni huecos sin justificar, tabla de comparación sin temas pendientes, prueba del usuario en el iPhone sin fallas abiertas) y existe el plan propio de B1.
Plan detallado de referencia: ~/.claude/plans/lovely-gathering-sonnet-of-8637fb59-c731-4e41-804b-065762e0a7c4.md (aprobado el 2026-12-20)

## Preguntas para el usuario
- (vacío)

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 1 | Recorrido completo a 375 px con capturas de cada tipo de pantalla | data/work/capturas/auditoria/ | - | sí | lista de pantallas cubierta, capturas revisadas | hecha | partida 1ea0917. 90 capturas en data/work/capturas/auditoria (35 rutas + estados de pregunta y corrección); 0 errores de consola y sin desborde horizontal. De paso se halló y arregló un botón tapado en Verbos (commit «Botones fijos») |
| 2 | Tres revisiones independientes: diseño visual, uso, accesibilidad | docs/ (informes) | 1 | sí | tres informes con hallazgos y captura de cada uno | en curso | partida: commit «Botones fijos». Tres subagentes independientes sobre las mismas capturas |
| 3 | Informe único con gravedad y arreglo propuesto; maquetas para aprobar | docs/auditoria-2026-12-20-diseno-uso.md | 2 | no | el usuario aprueba qué se aplica | pendiente | |
| 4 | Aplicar los arreglos aprobados | web/src/ui, web/src/styles | 3 | no | prueba o captura por cambio; suite web y tsc | pendiente | |
| 5 | Referencias verificadas: perfil oficial, CILS/PLIDA, índices de manuales, Busuu y Duolingo | docs/referencias-cursos.md | - | sí | cada fuente con enlace comprobado y qué se leyó | en curso | subagente de investigación en segundo plano |
| 6 | Tabla de comparación A1 y A2: lo tenemos, a medias, falta | docs/comparacion-cursos-a1-a2.md | 5 | no | cada fila con su fuente | pendiente | |
| 7 | Cerrar huecos de A1 y A2 (22 parciales, 2 huecos y lo que revele la tabla) | schemas/data, scripts/autorales.py, pipeline, content | 6 | no | test_cobertura_a1/a2, test_cierre_a2, ruta_obligatoria; tres suites | pendiente | |
| 8 | Auditoría de contenido A1–A2 por dos IA independientes | content/audits, docs/dudas-italiano.md | 7 | no | informe con cuánto revisó y rechazó cada una | pendiente | |
| 9 | Compuerta para B1 | docs, planes | 4, 8 | no | las tres condiciones de «Terminado cuando» | pendiente | necesita la prueba del usuario en el iPhone |
| 10 | Plan propio de B1 (programa, fuentes, módulos) | planes/, schemas/data/syllabus-b1.json | 9 | no | plan aprobado por el usuario | pendiente | |

## Registro
- 2026-12-20 17:00 · Plan creado y aprobado. Partida: A1 63/67 cubiertos (2 parciales, 1 hueco, 1 diferido); A2 95/125 (20 parciales, 1 hueco, 2 diferidos, 7 previos). Límites declarados: no hay evidencia de un manual «mejor»; de los manuales comerciales se compara el índice, no se copia texto.

- 2026-12-20 18:00 · Tarea 1 hecha. Hallazgo funcional arreglado de inmediato: en la práctica de Verbos la barra de pestañas tapaba «Comprobar» (ahora todo botón fijo queda sobre la barra). Tareas 2 y 5 en curso.
