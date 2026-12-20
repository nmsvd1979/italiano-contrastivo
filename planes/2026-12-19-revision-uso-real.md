# Plan: revisión de uso real (voz, corrección, repetición, lectura)
Estado: activo
Última actualización: 2026-12-19
Objetivo: arreglar lo que el usuario encontró al usar la app en el iPhone el 2026-12-19: audio que se salta frases, corrección pobre, ejercicios obvios o repetidos, evaluación de vocabulario no enseñado, lectura fea.
Terminado cuando: cada tarea está «hecha» o «hecha, sin probar» con su comprobación y su commit; las tres suites (raíz, web, pytest), typecheck y build pasan.
Plan detallado de referencia: ninguno (diagnóstico en el registro de abajo).

## Preguntas para el usuario
- (vacío; decisiones tomadas por criterio propio y listadas en el registro)

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| R1 | Audio fiable: un solo elemento de audio desbloqueado, espera por «ended», mejor voz del sistema (arregla frases saltadas en «Escuchar todo») | web/src/ui/speech.ts, clips.test.ts | - | no | pruebas web | pendiente | |
| R2 | La respuesta suena sola al corregir, con «Escuchar» y «Lento» siempre a mano; ajuste para apagarlo | Feedback.tsx, SpeakButton.tsx, items/*, SettingsScreen | R1 | no | pruebas web | pendiente | |
| R3 | Hoja de corrección rediseñada: traducción siempre, regla visible al fallar, explicación de la IA automática al fallar escribiendo | Feedback.tsx, items/Write.tsx, styles.css | R2 | no | pruebas web + captura 375 px | pendiente | |
| R4 | Escucha sin respuesta obvia (opciones que suenan parecido o prueban el foco) | pipeline/exercises, web | - | sí | medición antes/después | pendiente | |
| R5 | Más variedad: una oración por tanda, menos formatos repetidos, patrón de opciones variable | web/src/state/weak.ts, pipeline | - | sí | medición antes/después | pendiente | |
| R6 | Repaso: ✓ en Hoy al terminar la tanda; criterio de segunda oportunidad único y explicado | state/dayplan.ts, ItemRunner | - | sí | prueba que falla antes y pasa después | pendiente | |
| R7 | «Lo que más te cuesta»: una oración por tanda, sin repetir las acertadas, tema «curado» al acertar 5 | state/weak.ts, WeakScreen | R5 | no | pruebas web | pendiente | |
| R8 | Evaluar lo enseñado: palabras nuevas con glosa, ortografía fuera del foco no cuenta | state/write.ts, items/Write.tsx | - | no | pruebas web | pendiente | |
| R9 | Mini clase antes de cada cápsula/bloque | web/src/ui | - | sí | captura 375 px | pendiente | |
| R10 | Lectura en burbujas tipo chat (quién habla a izquierda/derecha) con audio claro | ReadingStep.tsx, styles.css | R1 | no | captura 375 px | pendiente | |
| R11 | Tareas orales alineadas con lo enseñado en la unidad | pipeline/exercises/speaking.py | - | sí | medición | pendiente | |

## Registro
- 2026-12-19 · Plan creado a partir de los reportes del usuario (10 capturas del repaso y comentarios). Tres informes de lectura de código (audio/lectura, ejercicios, repaso/«lo que más te cuesta»). Causa del salto de frases: `waitCurrentEnd` sondea cada 200 ms y cada frase usa un `Audio` nuevo que iOS puede rechazar fuera de un toque; cae a voz del sistema y `cancel()` corta la siguiente.
