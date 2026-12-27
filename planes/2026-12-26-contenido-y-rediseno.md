# Plan: contenido A1–A2 de punta a punta y rediseño completo
Estado: activo
Última actualización: 2026-12-26 22:45
Objetivo: comprobar que A1 y A2 se pueden estudiar de cero al examen con contenido correcto, y rediseñar la app para que oriente, se lea bien y dé ganas de volver.
Terminado cuando: las tareas 1 a 14 están «hecha», la 15 está publicada con permiso del usuario, y pasan `npm test`, `npm run typecheck` y `npm --prefix web run build`.
Plan detallado de referencia: este archivo (aprobado por el usuario el 2026-12-26).

## Decisiones del usuario
- Lo que más aleja hoy: la app se ve plana y se pierde en ella.
- Motivación: avance visible, sin castigo. Sin racha que se pierda, puntos ni vidas.
- La lección 33 (`u111`) se parte en dos, conservando el progreso guardado.
- El diseño se elige sobre maquetas antes de construir. Nada se publica sin permiso: un push a `main` publica.
- Sobre las maquetas A y B (2026-12-26): le gustan las ideas, pero se ven infantiles; las quiere más tranquilas y adultas.

## Reglas
- Contenido: una pasada, una corrección en bloque y una comprobación. No se reabre un ciclo de rondas.
- Un solo proceso pesado a la vez (8 GB). Los lectores de texto pueden ir en paralelo.
- Se conservan el progreso, las reglas de avance, el uso sin conexión, los avisos de textos de IA y las direcciones internas.
- Peso sin conexión: 16,99 MB de 17. Primero se aligera; si no basta, se sube el tope (aceptado el 2026-12-23).
- Los archivos sin guardar que ya estaban en git al empezar no se mezclan con estos commits.

## Propuesta de diseño para las maquetas
Un solo camino ilustrado como inicio, con «estás aquí» y un botón; camino → lección → ejercicio; barra Camino, Practicar y Progreso; cada módulo es un lugar de Italia con color y dibujo propios; el lugar cobra vida al avanzar; meta semanal que no se pierde; lectura grande y explicaciones en trozos cortos.

## Preguntas para el usuario
- (vacío)

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 1 | Recorrido real sin modo de prueba, de cero al examen A2: reprobar, repetir, repasos y copia | scripts/loop/, web/src/test/ | - | sí | se llega al final sin bloqueos | hecha | De cero al examen de A2 en tramos (módulos 1–12; examen A1 y a2m01–a2m10; examen A2): 22 módulos y los dos exámenes, 0 fallos de la app en el tramo final; reprobar, repetir, repasos y copia incluidos. Un hallazgo real, corregido: el examen A1 escondido en «Todo el camino» |
| 2 | Materiales: requisitos de CILS y PLIDA y fuentes contra lo que se enseña, practica y evalúa | docs/ | - | sí | tabla por requisito, huecos y fuentes no leídas | hecha | docs/materiales-a1-a2.md · b94d47ed. Único hueco: g26 de A2 se enseña, pero su prueba no trae la forma |
| 3 | Lectura completa por dos lectores IA independientes | docs/ | - | sí | todo leído; desacuerdos a docs/dudas-italiano.md | hecha | Seis tramos, dos lectores IA y un tercero; dos más leyeron lo corregido, 0 graves. Desacuerdos en docs/dudas-italiano.md · 64d16547 |
| 4 | Corregir en bloque y partir `u111` | content/, schemas/data/, pipeline/, scripts/autorales.py, web/src/state/ | 1, 2, 3 | no | una prueba por tipo de falla; progreso de `u111` conservado | hecha | Raíz 29, web 4.172, Python 2.006, tipos y compilación bien; 16,55 MB de 17 · 64d16547 |
| 5 | Cierre de contenido | docs/ | 4 | no | recorrido y respuestas de lo cambiado sin fallas graves ni importantes | hecha | Recorrido completo sin fallas graves ni importantes abiertas; los menores, en docs/loop/menores-pendientes.md |
| 6 | Referencias de diseño de otras apps | docs/ | - | sí | qué se toma, qué se descarta y por qué, con fuente | hecha | docs/referencias-diseno-2026-12-26.md · 7de4bcdf |
| 7 | Dos direcciones visuales navegables con contenido real | docs/maquetas/ | 5, 6 | no | el usuario elige | hecha | Aprobada la tercera, «La calle al atardecer» («Así si, dale nomas») · 4cc407d0 |
| 8 | Guía de diseño de la elegida | DESIGN.md | 7 | no | aprobada por el usuario | hecha | Escribe la dirección ya aprobada en la maqueta · 9b8a4805 |
| 9 | Base visual | web/src/styles.css, web/src/ui/kit/ | 8 | no | contraste y pruebas | hecha | Pruebas de contraste y de piezas; 16,65 MB de 17 · 9b8a4805 |
| 10 | Inicio y camino únicos | TodayScreen, RouteScreen, ModuleScreen, TabBar, App.tsx | 9 | no | pruebas y capturas vistas por el usuario | hecha | Hecho y probado · 9b8a4805; visto y aprobado por el usuario, con letras nuevas en 77cbd504 |
| 11 | Lección y ejercicios | StepScreen, ItemRunner, items/, Feedback, RuleCard | 9 | no | pruebas y capturas vistas por el usuario | hecha | Hecho y probado · 9b8a4805; visto y aprobado por el usuario, con letras nuevas en 77cbd504 |
| 12 | Lectura, diálogos y escucha | ReadingStep, ListeningScreen | 9 | no | pruebas y capturas | hecha | Web 4.170 pruebas y capturas a 375 y 320 px · 49b81ad2 |
| 13 | Practicar, Progreso, repaso, examen, pareja y ajustes | web/src/ui/ | 10, 11 | no | pruebas y capturas | hecha | Web 4.170 pruebas y capturas a 375 y 320 px · 49b81ad2 |
| 14 | Revisión completa y arreglos | web/src/ | 10 a 13 | no | recorrido real, `recorrer.py --jugar` en claro, oscuro y 320 px, copia antigua, orientación | hecha | 1.781 pantallas medidas en claro a 375 px y en oscuro a 320 px: quedaban 2 listas de 43 px y una tabla ancha, corregidas. Copia antigua restaurada sin pérdida. Orientación con tres lectores IA: aclaradas luces, plan por partes, cuentas y vuelta. Recorrido hasta el examen A2 y 1.262 pantallas contestando ejercicios: sin fallos |
| 15 | Publicación y prueba en iPhone | - | 14 | no | permiso; comprobación en línea; iPhone, el usuario | hecha, sin probar | Publicada con permiso del usuario (4b0234a2 y c5a3456e) y comprobada en línea; falta su prueba en el iPhone |

## Registro
- 2026-12-26 11:34 · El usuario aprueba el plan. Se empieza por las tareas 1, 2 y 3. Commit de partida a1480cc5.
- 2026-12-26 14:26 · Contenido corregido y guardado en commits locales (sin publicar). Tareas 2, 3, 4 y 6 hechas. Las maquetas esperan la elección del usuario; el recorrido completo sigue corriendo.
- 2026-12-26 14:41 · El usuario pide un tono menos infantil. Tercera maqueta: la calle como fachadas al atardecer y las lecciones en lista. Espera su visto bueno.
- 2026-12-26 15:15 · El usuario aprueba «La calle al atardecer». Tareas 8 y 9 hechas; 10 y 11 construidas, a la espera de que vea las capturas reales. Sin publicar.
- 2026-12-26 16:05 · El usuario aprueba el diseño y pide mejorar las letras. Elige la opción C entre tres: Newsreader y Schibsted Grotesk (77cbd504). Siguen las tareas 12 y 13, desde 77cbd504.
- 2026-12-26 16:10 · Tareas 12 y 13 hechas (49b81ad2), sin publicar. Sigue la 14; el recorrido completo del alumno simulado va por el módulo 7, sin fallos.
- 2026-12-26 16:48 · Recorrido real: A1 completo y su examen aprobado. Hallazgo corregido: el examen de A1 quedaba escondido en un nivel plegado de «Todo el camino».
- 2026-12-26 17:35 · Recorrido de A2 y su examen completos. Tareas 1 y 5 hechas. De la 14 falta la medición contestando ejercicios.
- 2026-12-26 18:14 · Tarea 14 hecha. Todo listo en local; espera permiso para publicar.
- 2026-12-26 18:36 · El usuario autoriza publicar. En línea 4b0234a2: contenido idéntico al compilado, 5 pantallas sin errores. Falta el iPhone.
- 2026-12-26 20:55 · El usuario pidió sesiones que se distingan y tiempos que cuadren: hecho y probado en local (entrada 104 de `CONTINUIDAD.md`); falta su visto bueno para publicar.
- 2026-12-26 22:45 · El usuario autoriza publicar las sesiones y tiempos nuevos. En línea c5a3456e; Camino abre sin errores con los cambios a la vista. Falta el iPhone.
