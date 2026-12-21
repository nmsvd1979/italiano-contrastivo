# Plan: IA que funcione de verdad y conversaciones bien hechas
Estado: terminado
Última actualización: 2026-12-20 23:59
Objetivo: que la IA de la app responda rápido y corrija bien (explicar, corregir, oír y conversar) y que las conversaciones se vean y se usen bien.
Terminado cuando: el Worker usa un proveedor gratuito medido (aciertos y segundos frente a los 60 casos), la app muestra errores claros, existen «oír lo que digo» y «conversar con la IA», las tres pantallas de conversación están rehechas según la maqueta aprobada y las cinco suites pasan.
Plan detallado de referencia: /Users/administrador/.claude/plans/lovely-gathering-sonnet-of-8637fb59-c731-4e41-804b-065762e0a7c4.md

## Preguntas para el usuario
- (resuelto: la clave de Gemini está puesta en la cuenta nmsvd1979)

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 0 | Cerrar los juegos de rol de A2 (comune con el dato verificado) | scripts/autorales.py, content/readings, schemas/data, web/public | - | no | cinco suites | hecha | cinco suites en verde (pytest 1720, tsc, web 2415, raíz 29, Worker 20); commit 0304e88 |
| B1 | Auditoría micro→macro de las tres pantallas de conversación | docs/ | 0 | sí | lista de hallazgos escrita | hecha | juego de rol, lectura y frases clave revisados con capturas (58eaacf) |
| B2 | Maqueta a 390 px y visto bueno del usuario | scratchpad | B1 | no | capturas mostradas | hecha | visto bueno del usuario el 2026-12-20 sobre docs/maquetas/2026-12-20-juego-de-rol.png |
| A1 | Worker: proveedor externo gratuito con respaldo de Cloudflare | worker/src/index.js, worker/test | 0 | sí | node --test worker | hecha | Gemini publicado y respondiendo (c393c3d) |
| A2 | Medir proveedores (60 casos + texto libre + segundos) y elegir | evaluacion/ | A1 | no | tabla de resultados | hecha | 60 casos: /check 22/30 buenas aceptadas, 0 errores aceptados; /correct 9/11; ~1,6 s frente a 9–14 s de Qwen (c393c3d) |
| A3 | App: espera visible, reintento y errores claros | web/src/state/ai.ts, ui/AiExplain.tsx, ui/CorrectionPanel.tsx | A1 | sí | vitest web | hecha | espera visible, Reintentar y mensajes claros (db87c46) |
| A4 | Explicación del error automática al fallar | web/src/ui/items, AiExplain.tsx | A3 | no | vitest web | hecha | «Por qué» y «Cómo mejorarlo» (db87c46) |
| B3 | Implementar la conversación aprobada (hilo de chat común) | web/src/ui/SpeakingScreen.tsx, ReadingStep.tsx, PhraseLesson.tsx, styles.css | B2 | no | vitest + capturas | hecha | 4c5c52a y 58eaacf |
| A5 | Oír lo que digo en el juego de rol (Whisper + diferencias) | web/src/ui/SpeakingScreen.tsx, WhatISaid.tsx | B3, A2 | no | vitest web | hecha | ver V1–V2 (0e0495d, 38b7e3f) |
| A6 | Conversar con la IA (`/chat` y pantalla) | worker/src/index.js, web/src/ui | A2, B3 | no | worker + vitest + turno en vivo | hecha | ver V5 (5762f6f, 095b18f) |
| C1 | Cierre: cinco suites, subir, CONTINUIDAD.md | CONTINUIDAD.md | todas | no | suites en verde | hecha | cinco suites en verde (pytest 1720, web 2424, raíz 29, Worker 27); CONTINUIDAD 79 |

## Registro
- 2026-12-20 21:30 · Plan aprobado. Medido: el Worker (Qwen 27B) tarda 12–14 s y no detectó «ho andato». Decisiones del usuario: nube gratis y rápida; IA para explicar, corregir, oír y conversar; rehacer juego de rol, diálogos de lectura y frases clave. Dato del comune verificado: en ventanilla se entrega en el momento con marca da bollo de 16 €.
- 2026-12-20 22:00 · Tarea 0 subida (0304e88). Worker con proveedor externo y respaldo (23 pruebas). Averiguado: llama-3.3-70b de Groq fue retirado (reemplazos: gpt-oss-120b, qwen3.6-27b) y Gemini Flash gratis da ~20 consultas/día (Flash-Lite ~500): por eso el Worker no depende de un proveedor. Capturas arregladas (chromium_headless_shell-1255). Maqueta del juego de rol hecha; espera visto bueno.
- 2026-12-20 22:20 · Visto bueno del usuario a la maqueta nueva del juego de rol (B2). Empieza B3 con el juego de rol.

## Pendientes en orden (anotado 2026-12-20 a petición del usuario)
1. [hecho 2026-12-20] **Tú:** `npx wrangler logout` y `npx wrangler login` con nmsvd1979@gmail.com; luego `npx wrangler secret put LLM_KEY` (la clave de Gemini, creada en AI Studio). Confirma con `npx wrangler whoami`.
2. **Tú, después:** volver a entrar con la cuenta de greensol si la usas allí. Opcional: borrar la `LLM_KEY` que quedó por error en greensol (`npx wrangler secret delete LLM_KEY` estando logueada en esa cuenta).
3. [hecho 2026-12-20, c393c3d; Gemini responde, medido: /check 22/30 buenas aceptadas y 0 errores aceptados; /correct 9/11] **Yo:** en `worker/wrangler.toml`, `LLM_URL` de Gemini y `LLM_MODEL = gemini-3.5-flash-lite`; fijar `account_id` de nmsvd1979 para que no vuelva a mezclarse; publicar; comprobar `/ping`; medir con `evaluacion/evalua_worker.py` frente a Qwen (aciertos y segundos).
4. **Yo:** tarea A5 (oír lo que dices en el juego de rol) y A6 (conversar con la IA), cada una con capturas y suites.
5. **Yo:** CONTINUIDAD.md y cierre del plan. Vocabulario de A2 (B1–B5 del plan anterior) sigue en pausa.
- 2026-12-20 · Gemini 3.5 Flash-Lite publicado como principal (c393c3d); Qwen queda de respaldo. Pendientes: usuario, opcional, borrar LLM_KEY de greensol; yo: A5 y A6, CONTINUIDAD.md.

## Tramo «la IA como profesor» (aprobado por el usuario 2026-12-20: «Dale»)
| # | Tarea | Archivos | Comprobación | Estado |
|---|-------|----------|--------------|--------|
| V1 | Transcripción de voz sin clave (solo el origen de la app y el límite por minuto); encendida por defecto, se apaga en Ajustes | worker/src/index.js, web/src/state/ai.ts, ui/AiSettings.tsx | node --test worker; vitest | hecha: Worker publicado; prueba real sin clave transcribió «allora» en 1,4 s (0e0495d) |
| V2 | Lo que dices, corregido por Gemini: juego de rol y escuchar y repetir (transcribe sola y explica por qué y cómo mejorar) | ui/WhatISaid.tsx, SpeakingScreen.tsx, SpeakItem.tsx | vitest + captura | hecha: 38b7e3f |
| V3 | Habla libre corregida: tareas orales, entrevista y examen oral (transcribir y «Corregir con IA») | SpeakingScreen.tsx, InterviewRun.tsx, MilestoneScreen.tsx | vitest | hecha: 38b7e3f (TaskRun cubre también el examen oral) |
| V4 | Pregunta escrita de la Entrada revisada por Gemini | ReadingStep.tsx | vitest | hecha: 062526e |
| V5 | Conversar con la IA dentro de la situación del módulo (`/chat`) | worker/src/index.js, ui nueva | worker + vitest + turno en vivo + captura | hecha: 5762f6f y 095b18f; turnos en vivo de 1,2–1,6 s; capturas docs/maquetas/2026-12-20-conversar-ia-*.png |
- 2026-12-20 23:59 · Tramo «la IA como profesor» terminado (V1–V5) y plan cerrado. Pendiente solo del usuario: probar en el iPhone la voz y la conversación; opcional borrar la LLM_KEY de greensol.
