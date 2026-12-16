# Estado real de la app a 2026-12-16 frente a la auditoría del 14-dic

Leyenda de evidencia: **[M]** = medido por mí ahora (lectura de código o conteo sobre el contenido exportado, o ejecución de una función del detector con un script suelto en `/private/tmp/claude-502/s/583342010247/scratchpad/det/`). **[R]** = lo dice el registro (`CONTINUIDAD.md`, planes, commits) y no lo re-medí. **[NV]** = no verificable desde el repositorio (depende de iPhone, de un nativo o de datos de uso del alumno).

Estados: RESUELTO = hecho en código y comprobado con evidencia; A MEDIAS = avanzó, pero el problema sigue en parte; ABIERTO = sin cambio o sin evidencia de cambio.

Ruta de la auditoría: `docs/auditoria-2026-12-14-app-completa.md`. El registro revisado: `CONTINUIDAD.md` entradas 48–64 (la 47 es la auditoría). Commits desde el 14-dic: 84 (incluye los 3 de la auditoría).

---

## 0. Lo que se arregló desde el 14-dic (resumen)

- Fase 1 (48): detector con sugerencias, cognados condicionados, copia de seguridad con cápsulas, repo público con README y LICENSE, compresión de copias de la base (Registro).
- Fase 2 (49): avisos sin audio, resultado por tramos, programa A2 con `evidence.min` comprobado (93/114 = 81,6 %), AJV fuera del arranque, pantallas.
- Fase 3 (50): producción con pista y segundo intento, prueba diferida, fluidez 4/3/2 hablado, hito con texto de 70–90 palabras y umbral 60 % por parte, metas en horas.
- Fase 4 (51–57): guía diaria 30 min, nombres Tom/Mary fuera de A2, lectura fácil «Leer más» (9 lecturas nuevas IA con cobertura ≥95 %), verbos de alta frecuencia con lecturas, catálogo de códigos clasificado, ser/estar como unidad u108 (A1 reabierto a propósito).
- 58–64: diagnóstico «Qué sabes y qué no», «Mi nivel» en Progreso, revisión completa de A1/A2 (49 traducciones españolas corregidas: 41 de Tatoeba y 5 de IA), Worker de Cloudflare para corrección con IA (Qwen 3.8 27B), 4.061 traducciones alternativas aceptadas, Common Voice (10 clips de voluntarios).

Lo que el registro afirma y **comprobé en código**: detector (sí), cognados (sí), copia (sí), AJV fuera del arranque (sí), prueba diferida (sí), hito con 60 % y texto propio (sí), Tom/Mary en A2 (sí, 0 %), «Mi nivel» (existe; no lo abrí en pantalla).

Lo que el registro afirma y **no pude comprobar**: que el iPhone funcione, que el audio nuevo suene bien, que el Worker responda en producción, y cualquier revisión de un nativo (no existe ninguna).

---

## 1. Tabla de hallazgos

### Críticos y altos (C y A)

| ID | Hallazgo (auditoría) | Estado hoy | Evidencia |
|---|---|---|---|
| C1 | Detector da correcciones falsas («Ho perso mio libro», «Ho piaciuto», marca «Tieni caldo il bambino») | **RESUELTO** (en los casos citados) | [M] con `detectErrors`: «Ho perso mio libro» → sugiere «il mio» (`web/src/writing/detect.ts:116`, código ERR_POSSESSIVE_ARTICLE); «Ho piaciuto la pizza» → «Mi è piaciuto» (ERR_PP_AUSILIARE); «Tieni caldo il bambino» y «Ho chiamato a Berlino» sin aviso; «Abbiamo stato» → «Siamo stati». Matiz [R]: el banco de prueba (`web/src/writing/bank.json`, 100 frases) lo escribió la IA y las reglas se ajustaron con él (CONTINUIDAD 48). |
| C2 | Repaso premia la falsa transparencia (cognados con −1,5 dificultad y ×1,8 estabilidad, sin medir) | **A MEDIAS** | Condición nueva: `web/src/state/srs.ts:45` solo aplica la ventaja si `fsrs.reps === 0`, es cognado y la nota es ≥3; si falla pasa a neutral (`srs.ts:46`). Cognado = transparente y sin `gdiv` (`web/src/state/words.ts:54-55`). [M] en `web/public/content/course.json`: 316 formas únicas de 885 son cognado (36 %); 25 `gdiv`; 28 falsos amigos (`ff`). Los valores −1,5 y ×1,8 siguen sin medir: `schemas/data/calibration.json` dice «Hipótesis de diseño sin medir». [M] Las palabras de lectura (`web/public/content/reading_words.json`) tienen 761 de 1.896 etiquetadas «transparente» (40 %), pero el repaso no las usa (`words.ts:14`, tipo neutral). |
| A1 | Poca producción (41,5 % elegir; 794 frases para escribir; oral autoevaluado) | **A MEDIAS** | [M] Ítems de ejercicio por tipo y nivel (`web/public/content/items_A1.json`, `items_A2.json`, `items_B1.json`; prefijo del `id`): **A1** 10.975 = elegir 3.162, hueco 3.110, ordenar 3.102, significado 1.601; **A2** 5.542 = elegir 1.797, hueco 1.673, ordenar 1.774, significado 298; **B1** 59 = 20/20/19. Reconocimiento (elegir + significado) = 6.858 de 16.517 = **41,5 %**. Escribir desde el español: una pieza por frase de práctica (`web/src/state/steps.ts:42`; A1 2.390 y A2 1.348 frases únicas, en rotación de 3 vueltas, no medido el reparto final); prueba de unidad escrita para todas sus frases (`steps.ts:81`; A1 521, A2 286); una pieza por cápsula en `capsules.json` (campo `trigger`, 108). Cápsulas: 648 ítems de recuperación, elegir 220 (34 %), ordenar 216, hueco 212; ninguno de respuesta libre. Oral [M]: `speaking.json` tiene 21 tareas (A1 7, A2 14; 56 min) y 43 juegos de rol (A1 18, A2 25). Evaluación oral: [R] autoevaluada. |
| A2 | Input insuficiente y difícil (≈5.200 palabras por nivel; cobertura 72–78 %; audio ≈3 h en frases sueltas) | **ABIERTO** (volumen sin cambio sustancial; cobertura solo medida en lecturas nuevas) | [M] `web/public/content/readings.json`: **A1** 72 lecturas, 5.567 palabras (mediana 63); **A2** 78 lecturas, 5.454 palabras (mediana 75,5). Escritas por IA (`authored: true`): A1 35, A2 74. Audio [M]: `web/public/audio/tts/` 7.701 clips, ≈3,6 h (estimado: media de 300 clips por `afinfo` = 1,67 s); `web/public/audio/human/` 608 archivos (613 entradas en `human.json`), 20,0 min medidos. Cobertura ≥95 % solo para las 9 lecturas nuevas de la fase 4 [R, CONTINUIDAD 56–57]. Las lecturas de A1 de libros abiertos no se re-midieron [R]. |
| A3 | La corrección no pide autocorrección | **RESUELTO** (en práctica y en cápsulas) | [M] `web/src/ui/items/Write.tsx:49` muestra `writeHint` tras el primer fallo (`web/src/state/write.ts`, función `writeHint`); segundo intento. [R] En la prueba y el examen no hay pista (CONTINUIDAD 50). Para elegir y ordenar, la corrección sigue siendo reformulación (no medido más allá de eso). |
| A4 | El detector encuentra pocos errores reales y no tiene reglas de ortografía | **A MEDIAS** | [M] `web/src/writing/explanations.json`: 19 tipos (`DETECTED_KINDS`); `detect.ts` tiene 21 bloques de reglas (líneas 85–280). Con mi script: en 53 frases correctas del banco, **0 avisos falsos**; en 47 frases con error, 38 tienen al menos un aviso (la auditoría medía 2 de 18 en escritura libre; no repetí esa muestra). Fallos medidos fuera del banco: «Ho uno amico italiano» (sin aviso), «La latte è fredda» (sin aviso), «Sono molto cansato» (sin aviso), «Qual'è» (sin aviso). Solo acento de transferencia (ERR_ACCENT_TRANSFER) como ortografía; no hay reglas de ortografía general. Honestidad: la pantalla dice ahora «cubre solo 19 tipos» (`web/src/ui/WriteScreen.tsx:49,60`; `CorrectionPanel.tsx:46`). |
| A5 | Meta de tiempo no alcanzable (15 min × 548–730 días) | **A MEDIAS** | Guía de Hoy a 30 min: `d6bbe22` [R]. «Tu ritmo» muestra horas reales y lo necesario: ≈5,8 h/semana para B2 en 24 meses y ≈7,7 h en 18 [R, CONTINUIDAD 50]. Una cifra por nivel en `web/public/content/course.json` (`ref_hours`: A1 100, A2 200, B1 400, B2 600) [M]. Con 30 min diarios (3,5 h/semana) no se llega a los ritmos del registro. |
| A6 | Hito A2: 84 % de preguntas de 2 opciones; adivinar aprueba; más corto que el examen | **A MEDIAS** | [M] `web/src/state/milestone.ts:20` (A2: 40 ítems, 14 escritura, 12 palabras de escucha, texto propio 70–90 palabras); `milestone.ts:24` umbral por parte **0,6** (antes 0,5), global 0,65, oral 0,5; `milestone.ts:37` mezcla `cloze`, `reorder` y `choice`, con elegir como un tercio. [M] Los ítems de elegir tienen 2 opciones (ejemplo en `items_A1.json`). No medí el reparto final del hito (requiere ejecutar `milestoneItems`), así que la cifra de 84 % **ya no se puede afirmar ni negar** con lo que leí. Sigue sin ser un examen oficial ni tener escritura corregida por un humano [R]. |
| A7 | No hay medida de retención (pruebas diferidas inexistentes) | **RESUELTO en código** (muestra pequeña) | [M] `web/src/ui/DeferredScreen.tsx` existe: 10 frases escritas, unidades terminadas hace ≥14 días (`DEFERRED_AFTER_DAYS` en `web/src/state/deferred.ts`), sin pista ni segundo intento. Matiz del propio código: «una muestra, no un diagnóstico» (`DeferredScreen.tsx:41`). |
| A8 | Lecturas A2 de IA y cortas (mediana 75 palabras vs 400–500 del examen) | **ABIERTO** | [M] A2: 74 de 78 lecturas son de IA; mediana 75,5 palabras (ver A2). No hay lectura larga nueva. Las lecturas de libros abiertos de A2 (Vorrei, Palomar) no se incorporaron [R, CONTINUIDAD 49–51: licencia por verificar]. |
| A9 | Vocabulario corto (poi, infatti, situazione, controllo) | **A MEDIAS** | [M] `docs/vocabulario-por-frecuencia-2026-12-16.md`: de las 300 palabras más frecuentes, 95 % aparece en alguna frase o lectura, 30 % está enseñado en listas, y **16** no aparecen ni se enseñan; de las 500, 58. [R] `poi` tiene lexema pero 0 frases; `infatti`, `situazione` y `controllo` no están en frases ni vocabulario (CONTINUIDAD 50). No hay unidad para verbos de alta frecuencia (`dovuto`, `basta`, `stare`, `pensato`) [R, CONTINUIDAD 55]. |
| A10 | Nivel CEFR de frases estimado por longitud (3.431 de 3.441 con confianza <0,5) | **ABIERTO** (no re-medido) | [M] `web/public/content/sentences.json`: `cefr_estimate` A1 3.081, A2 1.766, B1 90, B2 5 (total 4.942). El export no trae la confianza, así que no pude repetir la medición. [R] El estimador se tocó en `401933d`, antes de la auditoría (16-nov). |
| A11 | Copia de seguridad pierde el progreso de cápsulas | **RESUELTO** | [M] `web/src/state/backup.ts:18-19` exporta `capsules` y `levels` (versión 3); `backup.ts:71` restaura con `replaceAll`; la transacción única está en `web/src/state/store.ts:145-149`. [NV] No probado en iPhone. |
| A12 | Repositorio público con material NC y rutas locales | **ABIERTO** | [M] `gh repo view` → **PUBLIC**. Hay `README.md` y `LICENSE` (commit `1cece10` [R]). Ruta local todavía en un archivo versionado: `planes/2026-12-15-fase4-resto.md` (grep sobre `git ls-files`; las 3 de la auditoría se redujeron a 1, las demás de `docs/` no se contaron). Decisión del usuario pendiente [R]. |
| A13 | La receta no escala a B1–B2 | **ABIERTO** | [M] B1 90 frases y B2 5 de 4.942 (1,9 %). Lecturas B1/B2: **0** (`readings.json` solo A1 y A2). Unidades: B1 1 (14 frases de práctica, 6 de prueba). Cápsulas: B1 3, B2 1 (`capsules.json`). Plan de B1 pausado (`5590595`, «to be» pausado) [R]. |
| A14 | Se construye sin datos de uso | **ABIERTO** | [NV] El repositorio no tiene minutos reales ni intentos del alumno; esos datos están en IndexedDB del dispositivo. [R] El usuario no terminó A1 ni completó el hito (CONTINUIDAD 59). |

### Medios (M)

| ID | Hallazgo | Estado | Evidencia |
|---|---|---|---|
| M1 | Tamices EuroComRom no aplicados (campo `sieve` vacío) | **ABIERTO** | [M] `schemas/data/error-codes.json`: los 49 códigos tienen `sieve: null`. La app usa sus propias etiquetas de vocabulario (transparente/regular/opaca) en `web/src/state/words.ts:40-48`. [R] El término «tamices» se explicó en la UI (fase 2). |
| M2 | Catálogo de errores desordenado (27 de 49 sin cápsula; duplicados) | **A MEDIAS** | [M] De los 49 códigos del catálogo, **27** no tienen ítems de ejercicio ni aparecen en unidades (los mismos 27 de la auditoría: ERR_GEMINATE*, ERR_FALSE_FRIEND, ERR_MANCARE, ERR_HETEROTONIC, ERR_MAGARI_TENSE, ERR_LEXICAL_LEAK, etc.). [M] Las unidades y cápsulas usan **108 códigos** (distintos), de los cuales **86** no están en `error-codes.json`: el catálogo y el contenido no coinciden. [R] Clasificados en `docs/catalogo-codigos-sin-capsula.md`; nada se borró (CONTINUIDAD 57). |
| M3 | Huecos contrastivos (ser/estar, «a me mi piace», geminadas, vocales, passato remoto, condicional compuesto) | **A MEDIAS** | [M] ser/estar: `ERR_ESSERE_STARE` 104 ítems y 1 cápsula (A1, u108) → RESUELTO en A1. Geminadas: `ERR_GEMINATE`, `ERR_GEMINATE_SPELLING`, `ERR_GEMINATE_NASAL_CONFUSION` con **0 ítems**; hay `ERR_CONSONANTE_DOPPIA` con 183 ítems (no es lo mismo que el catálogo). Falsos amigos: `ERR_FALSE_FRIEND` 0 ítems; 28 palabras con `ff` en el vocabulario. Vocales/duración, passato remoto y condicional compuesto: no revisado. «a me mi piace»: no verificado (`ERR_CLITICO_MI_TI` tiene 108 ítems; no comprobé si cubre ese caso). |
| M4 | Cifras del proyecto contradictorias | **RESUELTO** | [M] Una cifra por nivel en `course.json` (`ref_hours`). A2 tiene 36 unidades (`course.json`, 36 con `level: A2`). Cobertura A2 93/114 = 81,6 % [M sobre `syllabus-a2.json`: 93 `covered`, 20 `partial`, 7 `prior`, 2 `deferred`, 1 `gap`; 123 entradas]. |
| M5 | Fluidez es escucha pasiva; sombreo inflado; dictado cuenta como fluidez | **RESUELTO en código** (no probado en iPhone) | [R, CONTINUIDAD 50] 4/3/2 hablado con grabación local (`e40621e`); el dictado pasó a «Estudiar la lengua»; sombreo con tope de 6 frases. |
| M6 | Callejones sin mensaje sin audio | **RESUELTO en código** | [M] `web/src/ui/SpeakingScreen.tsx:354` avisa y deja seguir leyendo en voz alta. [NV] Comportamiento en iPhone no probado. |
| M7 | Validación AJV de 16.000 ítems en cada arranque | **RESUELTO** | [M] `validatePack` (`web/src/content/load.ts:9`) solo se llama desde `web/src/content/load.test.ts`. La app no lo llama al abrir. |
| M8 | Pruebas frágiles y CI incompleto | **A MEDIAS** | [M] `.github/workflows/pages.yml:36-47`: job `pytest` aparte, sin `needs`, así que no bloquea la publicación. [R] Las pruebas que cuentan contenido (p. ej. «12 módulos») siguen (no re-medido). |
| M9 | Esquema como fuente de verdad solo a medias (tipos a mano en `load.ts`) | **ABIERTO** | No verificado en este repositorio (no lo leí línea a línea). Ningún registro lo menciona como corregido. |
| M10 | Objetivos táctiles chicos, textos densos | **A MEDIAS** | [R] Controles de 44 px y Acerca reducido de ~4.700 enlaces a 49 (`4d310c0`, CONTINUIDAD 49). [NV] Tamaño de los altavoces (34×22 px) no re-medido en CSS. |
| M11 | Detalles de pantallas (Cierre «Casi» con 0 de 8; t23 gap; g45; A1 sin evidencia) | **RESUELTO** | [M] `syllabus-a2.json`: `t23` = `covered` (módulo a2m02, tarea `ht_a2m02_foto`), `g45` = `partial`. [R] «Casi» de 60–79 % con resultado por tramos (`95e6a0e`); A1 con evidencia en frases para los 22 requisitos de gramática (`62a6cb0`). |
| M12 | Calidad de frases (≈20 % con problema en muestra de 80; 47 % traducciones IA) | **ABIERTO** | [R] Revisión de A1/A2 con 14 revisores IA (CONTINUIDAD 60): 49 traducciones corregidas; muestra de control 3,3 %. [M] `sentences.json`: 198 frases `authored` de 4.942; `web/src/state/write.ts` acepta 4.061 traducciones alternativas `alt_ia` [R]. Sin revisión de hablante nativo. |
| M13 | Pipeline poco reproducible; copias de la base y disco | **ABIERTO (empeoró en disco)** | [M] `data/work/` = **2,0 GB** (`du -sh`). Las copias antiguas siguen comprimidas (`.db.gz`; 8 de ellas en el listado de `data/work/`, no revisé las 12 completas), pero desde el 15–16-dic se crearon **6 copias sin comprimir** (`authoring.pre-condicional.db`, `pre-essere-stare`, `pre-frases-a2`, `pre-nombres`, `pre-revision-a1a2`, `pre-dudas-tatoeba`; ~176 MB cada una). `scripts/archivo/` existe con 5 scripts [M]. La copia de Common Voice de 10,6 GB en Descargas [R] sigue pendiente de decisión. |

### Qué falta (1–9 de la auditoría)

| # | Pendiente | Estado | Evidencia |
|---|---|---|---|
| 1 | Producción corregida con reintento | **A MEDIAS** | Reintento con pista en práctica: `Write.tsx:49`, `write.ts` (`writeHint`). Cápsulas 2.ª, 4.ª y 6.ª práctica se escriben [R, CONTINUIDAD 50]. Pero la retrieval de cápsulas sigue sin respuesta libre (ver A1). |
| 2 | Input extensivo y fácil (95–98 %) | **ABIERTO** | Volumen de lecturas sin cambio (≈11.000 palabras en total, [M]). Lecturas nuevas con cobertura ≥95 %: 9 (`lf_a1_*`, `lf_a2_*`) [R]. Escucha continua: no existe [M, no hay ítem de escucha continua en el contenido]. |
| 3 | Medida externa (CILS real) | **ABIERTO** | «Mi nivel» existe para anotar resultados (`77de1f1` [R]). El examen oficial lo hace el usuario fuera de la app (pendiente según CONTINUIDAD 59). |
| 4 | Pruebas diferidas | **RESUELTO en código** | `DeferredScreen.tsx` y `web/src/state/deferred.ts` [M]. Muestra de 10 frases [M]. |
| 5 | Revisión humana de una muestra (40 frases y 2 textos por nivel) | **ABIERTO** | Sin nativo (CONTINUIDAD 60 «D3» pendiente). Los clips de Common Voice son de voluntarios no verificados como nativos (`web/public/audio/human.json`: 10 con `speaker: voluntario de Common Voice`; los 603 de Tatoeba son `NM*`, licencia CC BY 4.0, sin verificación de nativo [R]). |
| 6 | Huecos contrastivos documentados | **A MEDIAS** | Ver M3. |
| 7 | Vocabulario por frecuencia | **A MEDIAS** | Medido (ver A9). Faltan decisiones de unidad [R]. |
| 8 | Instrucciones de instalación en iPhone, recordatorio de copia, avisos sin audio | **RESUELTO en código** | Instrucciones en Ajustes (`4d310c0`), fecha de la última copia y aviso a los 14 días (`fe6cf33`), avisos sin audio (`a43ead0`). [NV] iPhone no probado. |
| 9 | Plan de B1 basado en textos | **ABIERTO** | Ver A13. Spunti y D'accordo! no están en `readings.json` [M]. |

---

## 2. Lagunas abiertas, ordenadas por impacto en aprender italiano

1. **Casi no hay producción libre corregida en la ruta (A1 + Qué falta 1).** [M] 41,5 % de los ítems son reconocimiento; las cápsulas (648 ítems) no tienen respuesta libre; escribir solo aparece como una frase por práctica en rotación y como prueba de unidad. Es la laguna que más afecta a hablar y escribir bien, que es la meta.
2. **Input escaso y en gran parte generado por IA.** [M] ≈11.000 palabras de lectura en total (A1 y A2), 74 de 78 lecturas A2 son de IA, 0 lecturas B1/B2, ≈3,9 h de audio (3,6 h sintético en frases sueltas, 20 min humanos). Sin cobertura medida para el volumen total (solo para 9 lecturas nuevas).
3. **Sin revisión de hablante nativo y con voces no verificadas.** [M] Cero revisiones nativas en el repositorio; 10 clips de voluntarios de Common Voice y 603 de Tatoeba sin verificar. Sin esto no se puede afirmar que lo que se enseña y se oye sea italiano correcto.
4. **Detector de escritura estrecho.** [M] 19 tipos, 0 falsos avisos en el banco, pero pierde errores básicos de género o ortografía («La latte», «Ho uno amico», «cansato»). Los errores que la app más necesita corregir al escribir son los que no ve.
5. **Hito A2 sin medir su reparto real ni validación externa.** [M] Mezcla y umbral 60 % en código; no medí el conteo final. [R] Sin examen comparado con CILS ni con nativo.
6. **Cognados: la ventaja sigue siendo una hipótesis.** [M] Condición nueva correcta (`srs.ts:45`), pero los valores −1,5 y ×1,8 no están medidos (`calibration.json`).
7. **Catálogo y contenido no coinciden.** [M] 27 códigos del catálogo sin ítems (ERR_GEMINATE*, ERR_FALSE_FRIEND, ERR_MANCARE, ERR_MAGARI_TENSE…); 86 de los 108 códigos usados no están en `error-codes.json`. Las geminadas y los falsos amigos tienen 0 ítems de ejercicio por su código; los falsos amigos se tratan solo como vocabulario aparte (28 palabras).
8. **B1 y B2 casi inexistentes.** [M] 1 unidad B1, 0 lecturas B1/B2, 95 frases B1–B2 de 4.942. Está pausado a propósito [R].
9. **Vocabulario de alta frecuencia sin ver.** [M] 16 de las 300 palabras más frecuentes no aparecen ni se enseñan; `infatti` y `situazione` faltan [R/M].
10. **Calidad de la nivelación por frase.** [R] El estimador CEFR por longitud no se re-midió; la auditoría lo dejó sin confianza (A10).
11. **Riesgos no de aprendizaje, pero abiertos:** repo público con material NC (A12), disco con 6 copias nuevas sin comprimir (M13), ruta local en un plan versionado.

## 3. Respuestas directas a tus preguntas clave

- **¿Qué se arregló desde el 14-dic?** Ver sección 0 y la tabla. Lo central (C1, A3, A7, A11, M4, M6, M7, M11, Qué falta 4 y 8) está resuelto en código. Lo de producción, input, detector y revisión nativa sigue a medias o abierto.
- **Detector de escritura:** sí, las sugerencias falsas de C1 se corrigieron (medido). Reglas hoy: 21 bloques que cubren 19 tipos (`explanations.json`). Banco: 0 avisos falsos en 53 correctas; 38 de 47 frases con error marcadas.
- **Repaso y cognados:** la ventaja solo se aplica si la primera producción es correcta (`srs.ts:45`), y los cognados de género distinto no cuentan (`words.ts:55`). El valor sigue sin medir.
- **Producción por tipo (ítems exportados):** A1 elegir 3.162 / hueco 3.110 / ordenar 3.102 / significado 1.601; A2 elegir 1.797 / hueco 1.673 / ordenar 1.774 / significado 298; B1 20/20/19 (solo reconocimiento y completar y ordenar). Escribir: 2.390 + 1.348 frases de práctica (una pieza en rotación), 521 + 286 prueba, 108 en cápsulas. Hablar: 21 tareas y 43 juegos de rol, autoevaluados [R]. Dictado: es un modo de Fluidez, no un tipo de ítem exportado (no contado).
- **Input:** lecturas A1 72 (5.567 palabras) y A2 78 (5.454); IA: 35 y 74. Audio: 7.701 clips TTS (≈3,6 h, voces `it_IT-serena-high` 7.186 y `it_IT-paola-medium` 515), 613 entradas humanas (608 archivos, 20,0 min). Clips humanos: 603 Tatoeba (NM*, CC BY 4.0) y 10 Common Voice (CC0, voluntarios).
- **Medición:** existe `DeferredScreen.tsx` (10 frases, cada 14 días, mide acierto a la primera). El hito A2 tiene 40 ítems y umbral 60 % por parte (`milestone.ts:24`); reparto medido: no.
- **Copia (A11):** resuelta. **AJV (M7):** fuera del arranque, solo en pruebas. **B1/B2:** 1 unidad, 95 frases, 0 lecturas.

## 4. Lo que te hace sentir que los ejercicios no enseñan (lo que veo en el código)

- **Dos opciones en elegir:** el par correcto y un distractor que suele ser un calco morfológico («raghione», «gia») (`items_A1.json`, ejemplo de ERR_C_G_PALATAL y ERR_ACCENT_TRANSFER). Reconocer la forma correcta entre dos es fácil; no obliga a recuperarla.
- **Recognition dominante:** 41,5 % de los ítems (§1, A1).
- **Cápsulas sin respuesta libre:** 34 % elegir, 33 % ordenar, 33 % hueco; la explicación se hace antes de practicar (`capsules.json` campo `explanation`), y la producción libre queda para la práctica, no para la cápsula.
- **Ordenar y completar como mayoría de la práctica** (`web/src/state/steps.ts:33`, orden fijo elegir → hueco → ordenar → escribir).
- **Nivel por frase:** `sentences.json` marca 3.081 frases como A1 por estimación; A1 incluye contenido que la auditoría calificó de B1 (A10, no re-medido).
- **Frases de práctica por unidad:** `course.json`, suma de `parts.practica`: A1 2.403 en 71 unidades (≈34 por unidad); A2 1.348 en 36 (≈37). Son frases únicas por unidad, no el total del nivel de forma repetida.
- **Hito y cierre** con 2 opciones en elegir (ver A6).

## 5. Gaps (no pude comprobar)

- Si el hito A2 final tiene 84 % de dos opciones: no ejecuté `milestoneItems` (requiere TypeScript y el paquete completo). Lo afirmo solo por el código.
- Calidad del audio y del italiano: sin nativo ni iPhone.
- Confianza CEFR por frase: el export no la trae.
- Cobertura de todas las lecturas ≥95 %: requiere spaCy (`scripts/cobertura_lecturas.py`); no lo ejecuté.
- Tamaño de los altavoces y objetivos táctiles (M10): no medido en CSS.
- Sin ejecutar suites completas (no hice falta; solo una prueba del detector con un script suelto).
