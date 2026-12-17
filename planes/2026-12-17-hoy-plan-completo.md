# Plan: «Hoy» con el plan completo y sin pestaña Biblioteca
Estado: activo (aprobado 2026-12-17)
Última actualización: 2026-12-17 23:30
Objetivo: que «Hoy» muestre todo lo del día, incluidos entender italiano real y ganar fluidez, y quitar la pestaña Biblioteca.
Terminado cuando: la barra tiene 3 pestañas; «Hoy» muestra el plan en 3 secciones con filas que se pueden tocar; «Italiano real» se hace y se registra sin salir del plan; hay fluidez diaria; «Continuar» recorre todas las filas en orden; las tres suites, el build y las capturas a 375 px están en verde.
Plan detallado de referencia: maqueta en /private/tmp/claude-502/s/099235080275/scratchpad/maqueta_hoy.png, maqueta_hoy2.png y maqueta_real.png

## Preguntas para el usuario
- T0 · ¿Apruebas el plan y la maqueta? · Cambia la pantalla principal y la barra de pestañas.
- T4 · RESUELTA (usuario, 2026-12-17): «hablar» dentro del plan es la práctica de la app (TalkRun), porque sus segundos sí se miden. Hablar con una IA o con una persona fuera de la app queda como opción libre: no es tiempo medible, así que no entra en el plan.

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 1 | Barra con 3 pestañas (Hoy, Ruta, Progreso). El catálogo de la Biblioteca pasa a Práctica extra › «Más italiano real». `#/biblioteca` sigue funcionando para no romper enlaces | web/src/ui/kit/TabBar.tsx, PracticeScreen.tsx, LibraryScreen.tsx, tabs.test.tsx | - | no | pruebas de pestañas y de la Biblioteca | pendiente | |
| 2 | Pantalla enfocada «Italiano real»: el recurso de hoy, qué hacer, abrir el enlace, registrar minutos y «Hecho» que vuelve a Hoy | web/src/ui/RealScreen.tsx (nuevo), App.tsx, state/progress.ts | 1 | no | prueba: registrar marca la fila como hecha y suma a «Entender» | pendiente | |
| 3 | Fluidez diaria: «Lectura fácil» (la siguiente lectura de «Leer más» de tu nivel que no hayas leído; si las leíste todas, una para releer) | web/src/state/dayplan.ts, leerMas.ts | - | sí | prueba del plan con y sin lecturas pendientes | pendiente | |
| 4 | Fluidez diaria: «Habla» con TalkRun (un tema del día, grabación y medidor de pausas); sus segundos suman a «Ganar fluidez» | dayplan.ts, App.tsx, speaking | 3 | no | prueba del plan y de la marca de hecho | pendiente | Decisión T4: solo lo medible dentro de la app |
| 5 | «Hoy»: plan en 3 secciones (Aprender la lengua · Entender italiano real · Ganar fluidez), filas que se pueden tocar, minutos por fila y total; «Continuar» va a la primera fila pendiente | TodayScreen.tsx, kit/PathList.tsx, dayplan.ts, today.test.tsx | 2, 3, 4 | no | pruebas de Hoy y capturas a 375 px | pendiente | |
| 6 | Textos que nombran la Biblioteca (oído, semana, «Cómo empezar») y registro | OidoScreen.tsx, WeekCard.tsx, CONTINUIDAD.md, CLAUDE.md | 5 | no | grep sin «Biblioteca» como pestaña; tres suites, build, publicación | pendiente | |

## Registro
- 2026-12-17 23:30 · El usuario pidió quitar la pestaña Biblioteca y llevar entender y fluidez a «Hoy» con un plan claro, siguiendo la interfaz actual. Maqueta hecha sobre la app real, sin tocar el código. Esperando visto bueno.
