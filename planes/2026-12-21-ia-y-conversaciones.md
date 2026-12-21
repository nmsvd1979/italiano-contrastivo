# Plan: IA que funcione de verdad y conversaciones bien hechas
Estado: activo
Última actualización: 2026-12-20 21:30
Objetivo: que la IA de la app responda rápido y corrija bien (explicar, corregir, oír y conversar) y que las conversaciones se vean y se usen bien.
Terminado cuando: el Worker usa un proveedor gratuito medido (aciertos y segundos frente a los 60 casos), la app muestra errores claros, existen «oír lo que digo» y «conversar con la IA», las tres pantallas de conversación están rehechas según la maqueta aprobada y las cinco suites pasan.
Plan detallado de referencia: /Users/administrador/.claude/plans/lovely-gathering-sonnet-of-8637fb59-c731-4e41-804b-065762e0a7c4.md

## Preguntas para el usuario
- A1 · crear la cuenta gratuita del proveedor y pegar la clave con `wrangler secret put` · sin eso no se puede medir ni desplegar.

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 0 | Cerrar los juegos de rol de A2 (comune con el dato verificado) | scripts/autorales.py, content/readings, schemas/data, web/public | - | no | cinco suites | hecha | cinco suites en verde (pytest 1720, tsc, web 2415, raíz 29, Worker 20); commit 0304e88 |
| B1 | Auditoría micro→macro de las tres pantallas de conversación | docs/ | 0 | sí | lista de hallazgos escrita | en curso | juego de rol visto con capturas; faltan lectura y frases clave |
| B2 | Maqueta a 390 px y visto bueno del usuario | scratchpad | B1 | no | capturas mostradas | hecha | visto bueno del usuario el 2026-12-20 sobre docs/maquetas/2026-12-20-juego-de-rol.png |
| A1 | Worker: proveedor externo gratuito con respaldo de Cloudflare | worker/src/index.js, worker/test | 0 | sí | node --test worker | hecha, sin probar | 23 pruebas pasan; falta desplegar y probar con una clave real (la pone el usuario) |
| A2 | Medir proveedores (60 casos + texto libre + segundos) y elegir | evaluacion/ | A1 | no | tabla de resultados | pendiente | |
| A3 | App: espera visible, reintento y errores claros | web/src/state/ai.ts, ui/AiExplain.tsx, ui/CorrectionPanel.tsx | A1 | sí | vitest web | pendiente | |
| A4 | Explicación del error automática al fallar | web/src/ui/items, AiExplain.tsx | A3 | no | vitest web | pendiente | |
| B3 | Implementar la conversación aprobada (hilo de chat común) | web/src/ui/SpeakingScreen.tsx, ReadingStep.tsx, PhraseLesson.tsx, styles.css | B2 | no | vitest + capturas | en curso | empieza por el juego de rol |
| A5 | Oír lo que digo en el juego de rol (Whisper + diferencias) | web/src/ui/SpeakingScreen.tsx, WhatISaid.tsx | B3, A2 | no | vitest web | pendiente | |
| A6 | Conversar con la IA (`/chat` y pantalla) | worker/src/index.js, web/src/ui | A2, B3 | no | worker + vitest + turno en vivo | pendiente | |
| C1 | Cierre: cinco suites, subir, CONTINUIDAD.md | CONTINUIDAD.md | todas | no | suites en verde | pendiente | |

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
