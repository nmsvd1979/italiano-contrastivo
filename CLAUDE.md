# italiano-contrastivo — guía para Claude Code

App de autoaprendizaje de italiano (A1→B2) para hispanohablantes, basada en lingüística contrastiva ES→IT, los 7 tamices EuroComRom y la Noticing Hypothesis. Objetivo: habla y escritura precisas, evitando la fosilización por "falsa transparencia". Reemplazará a la app anterior (`italiano-plan`), de la que NO se reutiliza código ni contenido.

Fuente de diseño: cuaderno NotebookLM "App para aprender italiano" (id 231c3dc2-c7c3-44dd-b591-9515c2de2829).

## Rumbo vigente
Estructura (desde 2026-11-24): la ruta se organiza en **módulos temáticos** (situación comunicativa) hechos de **cápsulas** (las unidades por código de error). Cada módulo: Entrada (texto real) → Cápsulas → Salida (hablar y escribir, obligatoria) → Fluidez → Cierre (prueba mezclada ≥80 %). Plan en `docs/specs/2026-11-24-plan-modulos.md`; evidencia en `docs/metodos-y-estructura-de-la-app.md`. «Hablar» y «Escribir» son prácticas libres fuera de las pestañas.
Un nivel está terminado cuando: (1) `schemas/data/syllabus-aN.json` declara la cobertura del programa CILS/PLIDA y la prueba `tests/py/test_cobertura_aN.py` pasa, (2) el hito de cinco partes está listo y (3) el usuario completa los módulos. Método para A2–B2 en `docs/hoja-de-ruta-a2-b2.md`. **A1 está construido y cerrado en código (70 unidades desde el 2026-12-15, cuando se agregó `u108` (ser/estar) en el módulo 4; 12 módulos, cobertura en `syllabus-a1.json`; auditado el 2026-11-24 y de nuevo el 2026-11-25, ver `docs/auditoria-2026-11-25-a1-adversarial.md`; publicado y probado por el usuario en su iPhone el 2026-11-26). Lo que falta para dar el nivel por terminado es que el usuario complete los módulos. A2 está construido y cerrado en código (2026-11-27): 10 módulos `a2m01`–`a2m10`, 38 unidades (u109 colocaciones y u110 mancare desde el 2026-12-17), hito A2 abierto (`levels[A2].milestone=true`) y cobertura del programa en `syllabus-a2.json` con `cierre: true` (93 de 114 requisitos evaluables, 82 %, sin contar 7 ya vistos en A1 ni 2 diferidos; pruebas `tests/py/test_cobertura_a2.py` y `tests/py/test_cierre_a2.py`). Falta que el usuario pruebe los módulos y el hito en el iPhone; el audio nuevo no se ha escuchado y nada fue revisado por un nativo.** Receta en `docs/plan-a2.md`; estado en `CONTINUIDAD.md` (entradas 32–45).
Rediseño del frontend (aprobado 2026-11-24; etapas 1–5 hechas y pendientes cerrados («Lo que más te cuesta» guarda los primeros intentos por tema en `DayProgress.attempts`); probado en el iPhone del usuario el 2026-11-26): `docs/specs/2026-11-24-rediseno-frontend.md`. «Hoy» es el plan por contenido (sin presupuesto de tiempo, con 15 min diarios solo como referencia) y la barra tiene 3 pestañas (Hoy, Ruta, Progreso) desde 2026-12-17: la Biblioteca salió de la barra y vive en Práctica extra como «Más italiano real». «Hoy» muestra el plan en tres secciones (aprender la lengua, entender italiano real, ganar fluidez: lectura fácil y «Habla»; hablar fuera de la app no se mide). **La ruta es el camino único:** Hoy sigue Entrada → Cápsulas → Textos reales → Salida (todos sus juegos de rol y tareas) → Fluidez → Cierre por módulo y, con los 12 módulos, el examen de hito; ninguna unidad fuera de los módulos se ofrece; todo requisito «covered» debe apoyarse en algo obligatorio (`tests/py/ruta_obligatoria.py`).
Plan maestro en `docs/specs/2026-11-22-plan-maestro.md`; revisión que lo motivó en `docs/revision-adversarial-2026-11-22.md`; estado y siguiente paso en `CONTINUIDAD.md`. Léelos al empezar.
- Uso solo personal; todo gratis (sin API de pago). Meta: B2 en 18–24 meses a ritmo flexible, para hablar, entender y escribir bien. Referencia de horas por nivel (una cifra en `course.json`, `ref_hours`: A1 100, A2 200, B1 400, B2 600 h acumuladas; Cambridge, para quien aprende inglés, y el FSI da 600–750 h de clase para el italiano): B2 en 24 meses pide unas 6 h por semana (≈ 50 min al día) y en 18 meses unas 8 h; la guía de Hoy es de 30 min diarios (sube desde 15): con eso se avanza, pero para B2 en 18 meses hace falta un poco más. «Progreso» muestra las horas reales frente a eso.
- El ciclo de cada unidad sigue las cuatro hebras de Nation: entrada, foco en la forma, salida (escribir y hablar) y fluidez. No es solo reconocimiento.
- La corrección de escritura y habla va por capas gratuitas (reconstrucción con diferencias, traducción inversa, detector propio, IA gratuita fuera de la app, dictado del iPhone). No hay servidor en el Mac: el hardware no lo soporta.
- La app recomienda exposición externa (Biblioteca) y mide minutos reales, no estimados.

## Arquitectura (PWA sin servidor)
- `schemas/`: JSON Schema (draft 2020-12) = fuente de verdad. De ahí se generan tipos TS y modelos Pydantic; no se editan a mano.
- `pipeline/`: Python. Corpus Tatoeba/OPUS y libros abiertos → SQLite de autoría. Solo lo `validated` se exporta.
- `web/`: PWA (TS, ts-fsrs). Todo corre en el dispositivo y funciona offline.
- Estado del usuario solo en IndexedDB del dispositivo. Sin cuentas ni servicios de pago.

## Reglas
- Contenido en italiano: **primero buscar fuente abierta** (libros abiertos, Tatoeba). Si no existe, el usuario autorizó (2026-11-24) que la IA escriba el texto, con estas condiciones: va marcado `authored: true` (se escribe solo en `scripts/autorales.py`), italiano simple del nivel apoyado en frases de fuentes verificadas, la interfaz lo declara y se reemplaza cuando aparezca una fuente real. Nada se presenta como de un libro ni como revisado por un nativo. Todo ítem nuevo nace `needs_review`; dudas en `docs/dudas-italiano.md`.
- Licencias: Tatoeba CC BY 2.0 FR (guardar autor e id), Piper según modelo. Libros abiertos (Piacere!, Leggiamo, etc.) son no comerciales: válidos solo mientras la app sea personal. Mantener atribuciones al día.
- Antes de enlazar un recurso externo o confiar en una licencia marcada «verificar», comprobarlo.
- No marcar como verificado lo que no se probó (audio, iPhone).
- Git: commitear directo a `main`, sin ramas ni PR; commits pequeños en español, un tema por commit; nunca `--force`.
- Interfaz y explicaciones: español neutro con tuteo.

## Revisión y verificación (transparencia)
- Quien revisa el italiano en este proyecto no es hablante nativo ni domina el idioma. La "validación" combina esa revisión con un auditor IA (`reviewer = "llm-audit"` en `reviews`). **No equivale a verificación de un hablante nativo**: el export lo desglosa por revisor y la app debe declararlo.
- Una compuerta de revisión que da 100% en todo no es una medición: contrastarla con una auditoría independiente antes de confiar en ella.
- Las traducciones por pivote (vía inglés) pierden género, número y persona: tasa de rechazo medida 37%. No usar pares pivote sin verificarlos uno a uno.
