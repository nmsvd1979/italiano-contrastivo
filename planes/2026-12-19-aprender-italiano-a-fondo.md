# Plan: aprender italiano a fondo (no solo el contraste)
Estado: activo
Última actualización: 2026-12-19 23:30
Objetivo: que la app enseñe el idioma en sí (palabras, frases, verbos) además de lo contrastivo, con IA siempre activa y los pendientes de la revisión de uso real cerrados.
Terminado cuando: las 16 tareas están hechas con su comprobación y commit, las tres suites pasan y el usuario probó en el iPhone lo que solo él puede probar.
Plan detallado de referencia: ~/.claude/plans/lovely-gathering-sonnet-of-8637fb59-c731-4e41-804b-065762e0a7c4.md (aprobado el 2026-12-19); hereda los pendientes de `planes/terminados/2026-12-19-revision-uso-real.md`.

## Preguntas para el usuario
- T1 · Publicar el Worker (`cd worker && npx wrangler deploy`) · sin eso, la IA sin clave responde «clave incorrecta» en dispositivos donde no pegaste la clave (en tu iPhone sigue funcionando con la clave guardada).

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 1 | IA sin configurar: dirección por defecto, Worker sin clave para corregir | web/src/state/ai.ts, AiSettings.tsx, worker/ | - | sí | pruebas web y del Worker | hecha, sin probar | f6e69ef; 20 pruebas del Worker y suite web; falta publicar el Worker y probar en iPhone |
| 2 | La IA explica cada error en todos los ejercicios (con caché) | web/src/ui/kit/Feedback.tsx, items/ | 1 | no | pruebas web | hecha, sin probar | f169b47; suite web 2236; solo explica (no cambia la nota) fuera de «Escribe»; no cubre dictado ni emparejar |
| 3 | Preguntar solo lo enseñado: palabras nuevas con glosa (R8) | pipeline (export), schemas, Write.tsx, Cloze.tsx | - | sí | medición antes/después + pruebas | hecha, sin probar | e160a2a; medido: 21 % de las oraciones de prueba A1 (13 % en A2) traen palabras no enseñadas y ahora llevan ayuda; 14 % (10 %) con alguna sin glosa en español (se muestra solo la palabra italiana); pytest 1635 y web 2237; sin captura |
| 4 | Escucha sin respuesta obvia (R4) | pipeline/exercises/items.py, calques.py | - | sí | medición de opciones + pytest | hecha, sin probar | 1c35222; hecho en la app (no en el pipeline, para no regenerar A1): de 1.910 ejercicios de escucha A1, 1.336 pasan a «escucha y escribe», 265 pierden la opción de otra palabra y 309 ya sonaban parecido; el examen de hito y el cierre quedan como estaban; web 2241 |
| 5 | Menos repetición: un formato por oración y tanda; casi duplicadas fuera (R5) | web/src/state/steps.ts, items.py | - | no | medición de apariciones + pruebas | en curso | ab7945a: parcial. Medido en A1: cada oración sale 3,1 veces de media por unidad y hasta 6 (Descubre, reconstrucción, cápsula, práctica 1, voz, práctica 2); eso NO baja con este cambio, porque las unidades tienen 20–30 oraciones para ~80 ejercicios. Bajará cuando las fases 2–4 metan ejercicios que no usan esas oraciones. No se alternó la tercera opción: quitarla deja 2 opciones (50 % al azar) |
| 6 | Mini clase antes de cada cápsula (R9) | StepScreen.tsx, CapsuleScreen.tsx | - | sí | prueba + captura 375 px | hecha, sin probar | 3f02fdb; pruebas web 2244; una vez por día y paso; sin captura de esta pantalla (misma plantilla que la del repaso, r9-antes-de-empezar.png) |
| 7 | Tareas de habla alineadas con lo enseñado (R11) | speaking (datos), tests/py | - | sí | prueba nueva | hecha | 47ddaaf; prueba nueva en test_speaking.py; pytest 1636 y web 2244. De las 3 desalineadas: rp_studi pasó a m05; ht_famiglia y ht_settimana se quedan (su módulo necesita sus preguntas por voz) con «after» corregido y aviso en la consigna |
| 8 | Tarjeta de palabra con ejemplo y emoji | schemas, export, pipeline/vocab | - | sí | pytest + conteo de cobertura | hecha | 485c93f; 885 palabras: 620 con frase de ejemplo, 397 con imagen; pytest de tarjetas |
| 9 | Palabras de a 4–5: presentar y practicar | WordsStep.tsx, state/ | 8 | no | pruebas + captura | hecha, sin probar | 28802e6; web 2248; capturas f2-palabras-*.png a 375 px; falta probar en iPhone |
| 10 | Repaso de palabras variado (reconocer antes de escribir) | ReviewScreen.tsx, WordRecall.tsx | 9 | no | pruebas | hecha, sin probar | 50462f3; web 2249; reconocer puntúa «difícil» (2), fallar 1 |
| 11 | Paso «Frases clave» obligatorio por módulo | modules.ts, ModuleStepScreen.tsx, PhrasesPanel.tsx, datos | - | sí | pruebas + ruta_obligatoria + captura | pendiente | |
| 12 | Ejercicios solo en italiano: completa el diálogo, pregunta→respuesta | pipeline/exercises, schemas, ui/items | 11 | no | pruebas + captura | pendiente | |
| 13 | Tablas de conjugación desde fuente abierta (`verbs.json`) | pipeline, schemas, content | - | sí | prueba contra la fuente; licencia verificada | pendiente | |
| 14 | Pantalla «Verbos», tabla en fichas y ejercicio «conjuga» | web/src/ui, state | 13 | no | pruebas + captura | pendiente | |
| 15 | Ruta y Progreso muestran el equilibrio (palabras, frases, verbos) | RutaScreen, Progreso | 9, 11, 14 | no | pruebas + captura | pendiente | |
| 16 | Registro: CONTINUIDAD.md, CLAUDE.md, dudas; tres suites | docs | todas | no | `npm test` en la raíz | pendiente | |

## Registro
- 2026-12-19 23:30 · Plan creado y aprobado por el usuario. Decisiones: seguir con la app (no artifact); IA integrada sin configurar (el usuario acepta que la corrección no pida clave); quiere palabras por temas, frases, verbos y lecciones variadas. Medición de partida: A1 tiene 931 palabras en 44 unidades, 93 diálogos, 69 frases y 177 preguntas; faltan ejemplo e imagen por palabra, tablas de verbos, frases obligatorias y control de vocabulario.
- 2026-12-20 01:30 · Fase 1 y fase 2 hechas (tareas 1–10; la 5 parcial). Pendiente del usuario: publicar el Worker y probar en el iPhone.
