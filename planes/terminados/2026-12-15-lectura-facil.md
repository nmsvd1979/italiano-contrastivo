# Plan: lectura fácil (input comprensible A1–A2)
Estado: terminado
Última actualización: 2026-12-15 14:00
Objetivo: que cada nivel A1–A2 tenga lecturas cortas en italiano simple, con al menos 95 % de las palabras ya vistas en la app, y que el progreso de lectura se cuente en palabras.
Terminado cuando: hay al menos 6 lecturas de texto corrido A1 y 6 A2 que pasan la comprobación de cobertura ≥ 95 % (script del pipeline), cada una tiene preguntas, quedan en el paquete publicado, Practicar las ofrece (en «Leer más»), y `npm --prefix web test` y `pytest` pasan.
Plan detallado de referencia: ninguno

## Preguntas para el usuario
- (respondidas 2026-12-15: T1 = sí, con IA, marcadas `authored`; T2 = 95 %)
- T1 · ¿Escribimos las lecturas con IA (marcadas `authored`, sin revisión de nativo) o nos limitamos a fuentes abiertas? · Las fuentes abiertas de A1–A2 que tenemos no son lecturas graduadas; sin IA no hay input fácil dentro de la app. CLAUDE.md ya permite textos de IA con condiciones.
- T2 · ¿Qué cobertura mínima exigimos? · Propuesta: 95 % de palabras ya vistas (el estándar habitual para input comprensible). Más alto, menos textos.

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 1 | Medir cobertura de las 30 lecturas A1/A2 actuales con el vocabulario visto | scripts/cobertura_lecturas.py (nuevo, solo lectura) | - | sí | informe con % por lectura | hecha | `python scripts/cobertura_lecturas.py` ejecutado: 59 de 141 lecturas A1/A2 llegan a 95 % (A1 25 de 66, A2 34 de 75). De texto corrido (lectura): A1 3 de 12, A2 10 de 18. Las A1 que no llegan son casi todas de libros abiertos (palabras nuevas a propósito, no se editan). Medida conservadora: spaCy lematiza mal algunas conjugaciones y cuenta de más las desconocidas |
| 2 | Escribir lecturas nuevas de A1 (hacen falta ≥ 3 más para llegar a 6; A2 ya tiene 10) solo con palabras ya vistas, en lotes, con revisión de un auditor IA independiente | content/readings/ | 1 | no | cobertura ≥ 95 % por lectura | hecha | 6 lecturas A1 (`lf_a1_*`, 45–66 palabras) escritas en `scripts/autorales.py`; cobertura 97,8–100 % medida; revisión independiente: 2 OK y 4 corregidas (elisión «un'insalata», «in centro», «serata», un sujeto poco claro, «linda», 2 preguntas mal planteadas). `pytest` 1.540 pasan |
| 3 | Comprobar la cobertura y rechazar lo que no llegue | tests/py/test_lecturas_faciles.py | 2 | no | `pytest tests/py/test_lecturas_faciles.py` | hecha | 13 pruebas pasan (≥ 6 lecturas, cobertura ≥ 95 % por lectura, declaradas como IA, preguntas bien formadas). Se hizo como prueba y no como regla del pipeline para no bloquear las lecturas de libros |
| 4 | Pantalla «Leer más» en Practicar (hoy no existe ninguna lista de lecturas libres) con contador de palabras leídas, y publicar las lecturas | web/public/content/, web/src/ui/PracticeScreen.tsx, web/src/state/ | 3 | no | `npm --prefix web test` y prueba visual a 375 px | hecha | Pantalla `#/leer` (lista, de la más corta a la más larga, con contador) y `#/leer/<id>` (lector de siempre + palabras sumadas una sola vez), enlazada desde Practicar. `npm --prefix web test` 1.805 pasan; capturas a 375 px en Chromium; sin iPhone ni audio escuchado |
| 5 | Enlazar y atribuir (aviso de «escrito por IA») | web/src/ui/AboutScreen.tsx, content/ATTRIBUZIONI-tatoeba.md | 4 | no | test de «Acerca de» | hecha | Sin cambios de código: «Acerca de» ya lista cada texto `authored`; una prueba nueva comprueba que aparezcan los 6 y el aviso de «no los revisó un nativo» |

## Registro
- 2026-12-15 00:00 · Plan creado. Línea base: 30 lecturas A1/A2 ya existen (20 de ellas son documentos o diálogos escritos por IA). Pendiente de decisión: T1 y T2. Ninguna tarea se ha ejecutado.
- 2026-12-15 · El usuario aprobó T1 (lecturas escritas por IA, marcadas `authored`) y T2 (cobertura ≥ 95 %). Tarea 1 en curso, partiendo de 61702ff.
- 2026-12-15 · Tarea 1 hecha. Hallazgo que cambia el alcance: A2 ya cumple (10 lecturas de texto corrido ≥ 95 %); A1 necesita ≥ 3 nuevas. Además la app no tiene ninguna pantalla de lecturas libres: Practicar solo lista Repaso, Hablar, Escribir y Lo que más te cuesta. La tarea 4 pasa a incluir esa pantalla y el contador de palabras.
- 2026-12-15 · Tareas 2 y 3 hechas. 6 lecturas A1 con cobertura ≥ 95 %, 47 clips de audio nuevos, 11 glosas nuevas en reading_words.json, prueba de cobertura. Siguiente: tarea 4 (pantalla «Leer más» con contador de palabras).
- 2026-12-15 · Tareas 4 y 5 hechas. Terminado: A1 pasa de 3 a 9 lecturas de texto corrido con cobertura ≥ 95 % y A2 ya tenía 10; todas con preguntas; en el paquete; ofrecidas en Practicar → Leer más; `npm --prefix web test` y `pytest` pasan. Decisión mía: «la Biblioteca las enlaza» se cambió por «Practicar las ofrece», porque la Biblioteca es de enlaces externos. Lo que solo el usuario puede probar: el audio nuevo (47 clips) y el uso en el iPhone.
