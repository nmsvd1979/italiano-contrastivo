# Plan: ser/estar en A1 y prueba de nivel completa
Estado: activo
Última actualización: 2026-12-15 20:00
Objetivo: saber en qué nivel está el usuario (examen oficial, fuera de la app) y qué sabe y qué no (diagnóstico dentro de la app, que lo ubica y personaliza la ruta); antes, agregar essere/stare a A1.
Terminado cuando: (1) A1 tiene la unidad essere/stare con pruebas verdes y la huella actualizada a propósito; (2) existe la página privada con la escalera CILS A1→B2 que corrige con las soluciones oficiales y da nivel por habilidad; (3) el diagnóstico de la app reemplaza la prueba de ubicación y ubica por módulo y unidad; (4) el usuario hizo ambas.
Plan detallado de referencia: ~/.claude/plans/swirling-pondering-newt-of-8a119669-38d5-4973-9e32-402406ed42ef.md (aprobado el 2026-12-15)

## Preguntas para el usuario
- T6 · ¿Apruebas la maqueta del diagnóstico (docs/specs/2026-12-15-diagnostico-maqueta.html)? · Sin el visto bueno no se construye la tarea 7.
- T4 · ¿Descargo de nuevo el audio oficial de escucha de DUE-B2 (cils.unistrasi.it, el índice lo da por descargado pero falta)? · Sin él, la escucha de B2 no se puede corregir.

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 1 | Marcar los 10 códigos duplicados como «cubierto por» | schemas/data/codes-covered-by.json, tests/py/test_topic_codes.py | - | sí | `pytest tests/py/test_topic_codes.py` | hecha | 25 pruebas pasan; commit 73f39f1 |
| 2 | Essere/stare en A1: código `ERR_ESSERE_STARE`, unidad en su módulo, ficha, frases (Tatoeba primero), audio, cobertura | schemas/data/*.json, content/, pipeline | - | no | `pytest`, revisión independiente | hecha | u108 en m04; 35 frases (revisor IA: 40 aprobadas, 5 más retiradas por mí: «loro» para cosas y «pulito» ambiguo); lectura rd_giornata (rd_valentina está reservada al hito); 35 audios sin escuchar; commit df7a410 |
| 3 | Reabrir A1: `HUELLA_A1` y recuento 69 → 70 con la razón | tests/py/test_a1_congelado.py | 2 | no | `pytest tests/py`, `npm --prefix web test` | hecha | huella nueva 75d0d887…; las 69 unidades anteriores dan la huella vieja; pytest 1.573 y web 1.816 pasan, typecheck y build ok; commit df7a410 |
| 4 | Página privada del examen oficial: escalera CILS (A2 → B1 → B2, o A1), hoja de respuestas, soluciones cotejadas con el PDF, umbral oficial, nivel por habilidad; tareas de escribir y hablar con rúbrica CILS y encargo para IA externa | biblioteca/prueba-de-nivel/ (no versionado) | - | sí | corrección probada con respuestas simuladas; cada clave cotejada | hecha, sin probar | biblioteca/prueba-de-nivel/index.html (no versionado). CILS A1, A2, DUE-B2 + B1 de las EOI de Euskadi (el UNO-B1 del CILS no cuadra entre cuadernillo, clave y criterios); 53/53 comprobaciones. Audio de escucha de DUE-B2 descargado el 2026-12-15 (89 MB, MP3 real; nadie lo ha escuchado). Falta el audio .wma de la prueba 3 de B1; umbral 60 % provisional. La hace el usuario |
| 5 | «Mi nivel» en Progreso: anotar nivel por habilidad y fecha | web/src/ui/MiNivel.tsx, web/src/state/store.ts, backup.ts | 4 | no | `npm --prefix web test` | hecha, sin probar | opción A elegida por el usuario: almacén `levels` en IndexedDB (versión 3) y copia versión 3; el diagnóstico guarda su resumen. Pruebas web 1.831 y typecheck ok. Sin probar: la actualización de una base v2 a v3 en un navegador real y el iPhone |
| 6 | Maqueta del diagnóstico de la app a 375 px | web/ (maqueta) | 3 | no | el usuario la aprueba | hecha (aprobada) | docs/specs/2026-12-15-diagnostico-maqueta.html (commit 0538a76); espera el visto bueno |
| 7 | [aprobada la maqueta por el usuario, 2026-12-15] Diagnóstico dentro de la app: por módulo (≥80 % domina, <50 % por estudiar, entre medias por unidad), mitad producción, frases de reserva, corte tras 3 módulos bajos, resultado guardado, Hoy y «Lo que más te cuesta» lo usan; reemplaza PlacementScreen | web/src/ui, web/src/state | 6 | no | vitest de la lógica, capturas 375 px | hecha, sin probar | lógica (`state/diagnostico.ts`, 8 pruebas) y pantalla (`ui/PlacementScreen.tsx`, reemplaza la de ubicación; guarda al instante; Ajustes → «Qué sabes y qué no»). Pruebas web 1.822 y typecheck ok. Falta: capturas a 375 px (intento en Chromium headless: la pantalla se queda en «Cargando…», sin captura válida), la pregunta de escribir en iPhone, «Lo que más te cuesta» y el resultado guardado con fecha (tarea 5) |

## Registro
- 2026-12-15 21:00 · Usuario aprueba la maqueta. El enlace a la prueba oficial no va a la app (app pública y material con copyright): se le da la ruta local en su Mac.
- 2026-12-15 18:00 · Plan creado. Decisiones del usuario: códigos duplicados marcados; ser/estar en A1 («vamos a abrir todo de nuevo»); prueba de nivel completa para ubicarse.
- 2026-12-15 19:00 · Plan aprobado: examen oficial fuera de la app (copyright) + diagnóstico dentro que ubica.
- 2026-12-15 20:00 · Tareas 2 y 3 hechas (ser/estar en A1). Maqueta del diagnóstico lista. Página del examen oficial: A1, A2 y B2 corregibles; B1 en curso.
- 2026-12-15 23:00 · Tarea 5 hecha (Mi nivel, opción A). Pendiente: el examen oficial en el Mac; la captura del diagnóstico.
- 2026-12-15 22:00 · Audio de DUE-B2 descargado desde cils.unistrasi.it (aprobado por el usuario). La prueba de DUE-B2 ya corrige la escucha; 53/53 comprobaciones.
- 2026-12-15 21:30 · Diagnóstico construido (tarea 7), sin capturas ni iPhone. Enlace a la prueba oficial: no se pone en la app (app pública, material con copyright); se da la ruta local.
- 2026-12-15 20:30 · Página del examen oficial terminada (B1 de Euskadi). Esperan: visto bueno de la maqueta y permiso para descargar el audio de B2.
- 2026-12-22 20:00 · Revisado: las condiciones 1 a 3 están construidas (u108, página privada del examen, diagnóstico en la app). Falta solo la 4: que el usuario haga el examen oficial de muestra y el diagnóstico, y las pruebas en el iPhone.
