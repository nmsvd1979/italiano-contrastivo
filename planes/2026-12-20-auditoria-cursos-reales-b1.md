# Plan: auditar A1–A2, compararlo con cursos reales y luego B1
Estado: activo
Última actualización: 2026-12-21 08:00
Objetivo: dejar A1 y A2 confirmados de punta a punta (diseño, uso y contenido frente a cursos reales) y recién entonces construir B1.
Terminado cuando: la compuerta de la tarea 9 se cumple (cobertura sin parciales ni huecos sin justificar, tabla de comparación sin temas pendientes, prueba del usuario en el iPhone sin fallas abiertas) y existe el plan propio de B1.
Plan detallado de referencia: ~/.claude/plans/lovely-gathering-sonnet-of-8637fb59-c731-4e41-804b-065762e0a7c4.md (aprobado el 2026-12-20)

## Preguntas para el usuario
- (vacío)

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 1 | Recorrido completo a 375 px con capturas de cada tipo de pantalla | data/work/capturas/auditoria/ | - | sí | lista de pantallas cubierta, capturas revisadas | hecha | partida 1ea0917. 90 capturas en data/work/capturas/auditoria (35 rutas + estados de pregunta y corrección); 0 errores de consola y sin desborde horizontal. De paso se halló y arregló un botón tapado en Verbos (commit «Botones fijos») |
| 2 | Tres revisiones independientes: diseño visual, uso, accesibilidad | docs/ (informes) | 1 | sí | tres informes con hallazgos y captura de cada uno | hecha | tres informes de subagentes independientes (diseño 15 hallazgos, uso 13, accesibilidad 13); verifiqué en captura los dos más graves |
| 3 | Informe único con gravedad y arreglo propuesto; maquetas para aprobar | docs/auditoria-2026-12-20-diseno-uso.md | 2 | no | el usuario aprueba qué se aplica | hecha | ee6852f: docs/auditoria-2026-12-20-diseno-uso.md (sección A: 20 fallas; B: 16 decisiones que esperan el visto bueno del usuario) |
| 4 | Aplicar los arreglos aprobados | web/src/ui, web/src/styles | 3 | no | prueba o captura por cambio; suite web y tsc | hecha | 8d0325b, 5f5ccd5 (A1–A12, A20) y 146cdb8 (A13–A19); suite web en verde, capturas |
| 5 | Referencias verificadas: perfil oficial, CILS/PLIDA, índices de manuales, Busuu y Duolingo | docs/referencias-cursos.md | - | sí | cada fuente con enlace comprobado y qué se leyó | hecha | ee6852f: docs/referencias-cursos.md. Leídos los índices completos de Nuovo Espresso 1–3 y Dieci A1–A2, CILS, PLIDA y CELI; no leídos: Profilo (de pago), Al dente; Nuovissimo Progetto solo 3 unidades |
| 6 | Tabla de comparación A1 y A2: lo tenemos, a medias, falta | docs/comparacion-cursos-a1-a2.md | 5 | no | cada fila con su fuente | hecha | ee6852f: docs/comparacion-cursos-a1-a2.md, con 13 piezas propuestas (4 de A1, 9 de A2). El conteo de frases es por patrones de texto, no frase a frase |
| 7 | Cerrar huecos de A1 y A2 (22 parciales, 2 huecos y lo que revele la tabla) | schemas/data, scripts/autorales.py, pipeline, content | 6 | no | test_cobertura_a1/a2, test_cierre_a2, ruta_obligatoria; tres suites | pendiente | |
| 4b | Corrección que explica tu error concreto en todo ejercicio (B1) | web/src/state, web/src/ui/kit/Feedback.tsx, items | 3 | no | pruebas con errores reales de conjugación, artículo, preposición, acento, doble, palabra que falta o sobra | hecha | ce16012: «Tu error» (diagnose.ts, 8+3 pruebas); la regla sigue a la vista debajo |
| 4c | Meta del día: total del plan y lo recomendado (B2) | TodayScreen, state/today | 3 | no | prueba + captura | hecha | 78c76a2: «Hoy llevas X de 30 min recomendados · Plan completo: N tareas, unos M min · Recomendado: las K primeras»; lo demás marcado «Extra»; captura |
| 4d | Resto de la sección B (B3–B12, B14–B16) y fallas A13–A19 | web/src/ui, styles.css | 3 | no | pruebas + capturas antes/después | hecha | B3 72a1b48, B4 8d6ba5a, B5 1a8f55e, B6/B7 dfce85e y 8d83dba, B8 0b87db9, B9 5a7fb2d, B10 b6b1bc6, B11 de86ef7, B12 efda835/85a0d26, B14 1c479f1, B15 8d83dba, B16 cbecd4c; A13–A19 146cdb8. B13 depende de 7. Suite web 2.299 en verde |
| 7a | A1: irregulares (uscire, dare, dire, bere, sapere), ordinales y fecha, imperativo de voi, entonación | schemas, pipeline, content, autorales | 6 | no | test_cobertura_a1 sin parciales ni huecos | hecha | partida cbecd4c. aa77f71/18c30df (u111, u112), 30a3f72 (fecha y ordinales en u25), 684c5f3 (entonación, p02), d884d3d/35487f2 (u113, g16). A1 74 unidades, sin parciales ni huecos; pytest 1.674, web 2.336, raíz 29, Worker 20 |
| 7b | A2: condicional propio, imperativo de Lei, modales en pasado, sapere/conoscere + bisogna + stare per, cui, se + presente / exclamaciones / -mente, 4 juegos de rol, vocabulario, resumen del módulo | schemas, pipeline, content, autorales, web | 6 | no | test_cobertura_a2 y test_cierre_a2 sin parciales ni huecos | en curso | hechas: condicional (1b81cbd), imperativo de Lei (224224c), modales en pasado (c44e36a) |
| 7c | Separar u113 (A1) y u107 (A2): A1 la unión básica; A2 quando + futuro, siccome, per questo; sin frases compartidas | schemas, pipeline, content | 7a | no | prueba de que no comparten frases; pytest | hecha | dc328bf/1b81cbd: u107 queda en «perché escrito» (sus frases nunca practicaron quando ni per); u114 quando + futuro en a2m10 (34 frases); 0 frases compartidas con u113 |
| 7d | Vocabulario de A2 como lección: 400–500 palabras (frecuencia × áreas PLIDA) en tarjetas de 5 | pipeline/vocab, scripts, course.json | 6 | no | conteo de palabras enseñadas A2 ≥ 450; pruebas | pendiente | |
| 7e | Lectura de A2 con fuente real: ≥ 7.000 palabras, ≥ 1/3 no IA (Wikinotizie, Vikidia, libros abiertos verificados) | content/readings, scripts | 6 | no | conteo de palabras de lectura A2; licencias verificadas | pendiente | |
| 8 | Auditoría de contenido A1–A2 por dos IA independientes | content/audits, docs/dudas-italiano.md | 7 | no | informe con cuánto revisó y rechazó cada una | pendiente | |
| 9 | Compuerta para B1 | docs, planes | 4, 8 | no | las tres condiciones de «Terminado cuando» | pendiente | necesita la prueba del usuario en el iPhone |
| 10 | Plan propio de B1 (programa, fuentes, módulos) | planes/, schemas/data/syllabus-b1.json | 9 | no | plan aprobado por el usuario | pendiente | |

## Registro
- 2026-12-20 17:00 · Plan creado y aprobado. Partida: A1 63/67 cubiertos (2 parciales, 1 hueco, 1 diferido); A2 95/125 (20 parciales, 1 hueco, 2 diferidos, 7 previos). Límites declarados: no hay evidencia de un manual «mejor»; de los manuales comerciales se compara el índice, no se copia texto.

- 2026-12-20 18:00 · Tarea 1 hecha. Hallazgo funcional arreglado de inmediato: en la práctica de Verbos la barra de pestañas tapaba «Comprobar» (ahora todo botón fijo queda sobre la barra). Tareas 2 y 5 en curso.

- 2026-12-20 20:30 · Tareas 2, 3, 5 y 6 hechas; la 4 en curso (12 fallas arregladas). Preguntas T4 y T7 abiertas para el usuario.
- 2026-12-20 21:00 · El usuario aprueba toda la sección B y las 13 piezas de contenido («dale con todo»). Pide que la corrección explique siempre el error concreto y que la meta del día diga el total y lo recomendado. B1 queda para cuando A1 y A2 estén cerrados.
- 2026-12-20 23:30 · Hechas 4b, 4c y 4d (sección B completa salvo B13, que depende del contenido nuevo; fallas A13–A19). Publicado. Empieza 7a.
- 2026-12-21 01:00 · 7a hecha: A1 sin parciales ni huecos (l19 diferido a B1). Sigue 7b.
- 2026-12-21 01:30 · El usuario pregunta si alcanza el italiano para A1 y A2. Medición: A1 sí; A2 corto en vocabulario enseñado (63 palabras), lectura propia (3.500 palabras, 45 de 47 textos de la IA) y 20 parciales. Aprueba el plan ampliado: 7c, 7d y 7e nuevas; auditoría con medir_whisper en la 8.
- 2026-12-21 03:30 · 7c hecha. De 7b: u115 condicional (g31 cubierto). Tatoeba no alcanzaba para quando + futuro: se completó con frases escritas por la IA (marcadas authored) que pasaron los dos auditores. Siguen: imperativo de Lei, modales en pasado, sapere/conoscere…
- 2026-12-21 05:00 · De 7b: u101 pasa a «El imperativo de usted (Lei)» con 61 frases de Tatoeba (dos auditores; uno se cortó por límite de uso pero dejó su archivo completo). g49 y g33 cubiertos. Se corrigieron 2 traducciones corridas del auditor 1 y un falso positivo del corrector («a casa mia»). Sigue: modales en pasado (g44).
- 2026-12-21 07:00 · De 7b: u116 «Tuve que, tenía que» (a2m02, 68 frases; g44 cubierto). Arreglo: las cápsulas a2c37/a2c38 estaban repetidas (pasan a a2c39/a2c40) y la prueba ya lo detecta. Sigue: sapere/conoscere + bisogna + stare per.
- 2026-12-21 08:00 · Siguiente pieza de 7b, medida y pausada. (1) sapere/conoscere, bisogna y stare per no son requisitos de schemas/data/syllabus-a2.json: hay que decidir a qué requisito del programa pertenecen antes de hacer contenido. (2) g25 («se» + presente) tiene 4 frases de 15 en a2m07. Para una cápsula de error hace falta un detector ERR_SE_FUTURO («se pioverà» → «se piove»), que necesita una tabla futuro→presente; hoy verbs.json tiene solo 58 verbos. Decidir: ampliar la tabla o usar otra construcción. A1 queda en espera de las pruebas del usuario.
