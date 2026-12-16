# Revisión técnica (desarrollador senior), 2026-12-16

Alcance: solo lectura. No se cambió código, contenido ni datos. Se leyeron: `CLAUDE.md`, las 4 primeras entradas de `CONTINUIDAD.md`, `docs/auditoria-2026-12-14-app-completa.md`, `reports/Mejoras app italiano contrastivo.md` (no se releyó en detalle) y `research_notes/Mejoras app italiano contrastivo/estado_real_app.md`.

Cómo leer las marcas:
- **[C]** = comprobado en el código o en una ejecución mía (con archivo y línea).
- **[O]** = opinión o estimación, con el dato que la sustenta.
- **[NV]** = no verificable desde el repositorio (iPhone, audio, nativo).

Glosario mínimo: **FSRS** = algoritmo que decide cuándo toca repasar cada tarjeta según cuánto la recuerdas. **ts-fsrs** = su implementación en TypeScript. **Estabilidad** = cuántos días tardarías en olvidarla hasta cierto nivel. **Precache** = archivos que el navegador guarda al instalar la app para usarla sin conexión. **IndexedDB** = base de datos que el navegador guarda dentro del teléfono. **Huella (hash)** = un código que cambia si cambia cualquier dato de un conjunto. **Neurona (neuron)** = unidad de cobro de Cloudflare Workers AI. **Binding** = permiso que un Worker recibe para usar un servicio de su cuenta.

---

## 1. Repaso espaciado (`web/src/state/srs.ts`)

**Qué entra al repaso [C]**
- Palabras de las unidades de vocabulario, con referencia `w:<palabra>` (`web/src/state/words.ts:20-30`). Se crean al terminar el paso «Palabras».
- Falsos amigos (lexemas con id propio), de a 3 por tanda y solo después de completar 2 unidades (`web/src/state/session.ts:18-19`, `:129`).
- Un código de error por cada cápsula cerrada, con una primera calificación según el acierto (`session.ts:166-172`), y las unidades dominadas por ubicación (`progress.ts:54`).
- Oraciones corregidas del propio alumno, un ejercicio por oración, máximo 6 (`web/src/state/fixes.ts:48-59`).
- **No entran las oraciones de práctica** como tarjetas. El repaso de una oración solo ocurre como ítem dentro de un código de error.

**Cómo se califica [C]**
- Ejercicios (elegir, hueco, ordenar, escribir frase): acierto = 3 («Bien») y fallo = 1 («Otra vez») (`web/src/ui/ReviewScreen.tsx:163` `ratingFromAnswer`). Nunca se usan 2 («Difícil») ni 4 («Fácil»).
- Palabras escritas desde el español (`WordRecall`): 1 o 3, con la opción «Mi respuesta también es válida» que sube a 3 (`web/src/ui/items/WordRecall.tsx`).
- Lexemas sin `w:` («Mostrar significado»): autoevaluación de 1 a 4 (`ReviewScreen.tsx:114-122`). Es el único camino con 4 niveles, y es reconocimiento autodeclarado.
- **Respuesta directa a «¿elegir bien cuenta igual que escribir bien?»:** sí. Un acierto al elegir entre dos opciones da el mismo 3 que escribir la frase. FSRS no distingue el formato. Esto sobrestima la retención de quien reconoce.

**Parámetros y ts-fsrs [C + O]**
- El proyecto fija `ts-fsrs` en la versión exacta `6.0.0` (`web/package.json`). La instalada usa la API `fsrs()` con 21 pesos (FSRS-6).
- Ejecuté una sonda con esa versión (script suelto en el directorio de trabajo temporal, sin tocar el repo). Con calificación «Bien» seis veces seguidas: intervalos de 0, 2, 11, 46, 163 y 498 días. «Otra vez» en tarjeta nueva da 1 minuto. El comentario de `srs.ts:4` («retención 0,9: el intervalo en días es igual a la estabilidad») **sigue siendo cierto para esta versión**: la retención por defecto es 0,9 (`default_request_retention`) y el intervalo coincide con la estabilidad (11/11, 46/46,3, 163/163).
- Documentación actual (Context7, `ts-fsrs` v6.0.1, la más cercana indexada): la API nueva es `DefaultScheduler(...)`, asíncrona, con retención 0,9 y **FSRS-7 por defecto**. Migrar cambiaría el modelo de programación de todas las tarjetas. **No probado**: no instalé la versión 6.0.1. Hay que decidirlo con una prueba aparte, no de paso.
- `npm outdated` (lectura): `ts-fsrs` 6.0.0 → 6.0.1 disponible. `npm audit --omit=dev` en `web/`: 0 vulnerabilidades.

**Ventaja a los cognados [C]**
- `srs.ts:45-50`: el cognado (palabra transparente y del mismo género) recibe −1,5 de dificultad y ×1,8 de estabilidad solo en su primera repetición **y solo si la respuesta fue correcta**. Si falla, pasa a «neutral».
- Los valores siguen sin medir: `schemas/data/calibration.json` dice «Hipótesis de diseño sin medir».
- **Detalle importante [C]:** la calibración se copia dentro de cada tarjeta al crearla (`srs.ts:16-27`). Cambiar `calibration.json` solo afecta a las tarjetas nuevas. Para medir y ajustar hay que decidir si se recalculan las existentes.
- **Falso amigo [C]:** en su primera repetición siempre suma +2,5 de dificultad y multiplica la estabilidad por 0,5, acierte o falle (`srs.ts:50-51`). Es una decisión de diseño; conviene saberlo.

**Carga diaria y pausas [C]**
- Cada tanda toma como máximo 12 tarjetas vencidas (`session.ts:16`, `:127`), y las más atrasadas primero. Hoy muestra el total de vencidas (`session.ts:110`), sin tope: tras una pausa, el número sube y el alumno lo ve como deuda.
- Palabras nuevas: 12 al día, 18 si la fila supera 40 (`session.ts:23-27`).
- Tras una pausa larga, las tarjetas quedan vencidas y FSRS las reprograma al responder. No hay tratamiento especial de pausa (no hay «reinicio suave»). **[O]** Es razonable, pero con 100+ vencidas el alumno puede abandonar.

**¿Entrena producción o reconocimiento? [C]**
- Palabras `w:`: producción (escribir la palabra con su artículo). Buen diseño.
- Códigos de error: mezcla. Elegir y ordenar son reconocimiento. Para cada tarjeta, `asProduction` convierte cada tercera repetición (`reps % 3 === 2`) en escritura de la frase, solo si el ítem tiene `sentence_id` (`web/src/state/capsuleProduction.ts:22-25`).
- Falsos amigos y lexemas sin `w:`: autoevaluación.
- **Propuesta:** dar a cada tarjeta un tipo de respuesta objetivo y calificar por tipo (acierto al elegir = «Difícil» como máximo, o «Otra vez» si fue el segundo intento). Esto no requiere cambiar FSRS.

---

## 2. Datos del alumno (`web/src/state/store.ts`, `attempts.ts`, `backup.ts`)

**Lo que se sabe hoy de cada respuesta [C]**
- `ReviewLog` (`schemas/review-log.schema.json`): `card_id`, `rating` (1 a 4), `reviewed_at`, `origin` y `capsule_id` opcional. **No guarda** qué ítem fue, qué escribió, si fue el primer intento ni cuánto tardó.
- `DayProgress.attempts` (`store.ts:5`, `attempts.ts:8-11`): aciertos y total **por código de error y por día**, solo de los primeros intentos (`ItemRunner.tsx:57-60`: `register` ignora las siguientes). Es agregado: no se ve por ítem ni por hora.
- Tiempo: `recordSample` guarda muestras por tipo de ejercicio (`ItemRunner.tsx:58`, `state/timing.ts`), no por ítem. El tiempo por hebra (Entender, Estudiar, Producir, Fluidez) sí está por día (`strands.ts`).
- Qué no hay: identificador de ítem en el registro, tiempo por respuesta, marca de primer o segundo intento por respuesta, ni texto escrito por el alumno (salvo en las correcciones, que se convierten en tarjetas).

**Diseño mínimo para medir tasa por ítem, tipo, código, primer intento y tiempo [O con cálculo]**
- Ampliar `ReviewLog` con campos opcionales: `item_id`, `kind` (elegir / hueco / ordenar / escribir / palabra), `correct` (booleano), `first_try` (booleano), `ms` (tiempo de respuesta), `code` (código de error) y `level` (A1/A2).
- Tamaño [O]: unas 50 respuestas al día ≈ 18.000 al año. Cada registro en JSON ≈ 150 bytes → ≈ 3 MB al año, dentro del límite práctico de IndexedDB. La copia de seguridad (`backup.ts`) crecería al mismo ritmo.
- Migración [C + O]: el almacén `logs` ya existe y es `autoIncrement` (`store.ts:66`). Agregar campos opcionales **no requiere cambiar la versión de la base**, pero sí hay que: (a) actualizar `review-log.schema.json` (tiene `additionalProperties: false`, `:4`), (b) regenerar los tipos (`npm run schemas:ts`), (c) subir la versión de copia de seguridad a 4 y aceptar las anteriores en `parseBackup` (`backup.ts:47-66`). Las copias viejas no traen estos campos: deben quedar como «sin dato».
- Exportación para analizar en el Mac: la copia JSON ya existe. Propuesta: un botón «Exportar registro (CSV)» en Ajustes. Así el análisis se hace con Python sin tocar la app.
- Riesgo: la copia de seguridad restaura con `replaceAll` (`store.ts:145-169`, una sola transacción, bien hecho). Probar la restauración de una copia vieja después del cambio.

---

## 3. Adaptación: ¿la app usa lo que sabe del alumno?

**Sí, en parte [C]**
- `weakSpots` (`web/src/state/weak.ts`) calcula los temas flojos con al menos 5 intentos (`WEAK_MIN_ATTEMPTS = 5`, `weak.ts:8`). Lo usan Hoy (`App.tsx:93`), Práctica (`App.tsx:101`), Progreso (`App.tsx:110`) y la pantalla «Lo que más te cuesta» (`WeakScreen.tsx:18`, con `weakItems`).
- El diagnóstico «Qué sabes y qué no» existe (`diagnostico.ts`) y se usa para clasificar módulos.

**Dónde se corta el ciclo [C]**
- `reviewQueue` (`session.ts:125-154`) **no recibe** los temas flojos. El repaso toma solo vencidas, palabras nuevas y relleno de unidades completadas. Un tema que se falla no aumenta su presencia en la tanda siguiente.
- `dayplan.ts` recibe `weak` como parámetro, pero no verifiqué en detalle si cambia el contenido del bloque. Hay que comprobarlo antes de afirmar que el ciclo se cierra en Hoy.
- **Propuesta:** en `reviewQueue`, añadir una tanda de los 2 códigos más flojos de la semana (con mínimo de intentos), con ítems de producción, y registrar si mejoran. Sin esto, «Lo que más te cuesta» es un diagnóstico que no cambia la ruta.

---

## 4. Arquitectura de contenido (`schemas/`, `pipeline/`, `web/src/content/load.ts`)

**Del esquema al paquete [C]**
- Fuente de verdad: `schemas/*.schema.json`. Tipos TS: `scripts/gen-types.mjs` → `web/src/generated/`. Modelos Python: `scripts/gen_models.py`. Ambos se ejecutan con `npm run schemas`.
- Ítems: `schemas/item.schema.json`, con los tipos de la app en `web/src/ui/ItemView.tsx:9-15` (elegir, hueco, hueco de texto, ordenar, traducir). Agregar un tipo nuevo exige: esquema, regeneración de tipos, componente de pantalla, validación en el pipeline y pruebas. **[O] Costo medio: 1 o 2 días.**
- Opciones por elegir: los distractores se generan en `pipeline/exercises/` (`calques.py`, `calques_a2.py`, 574 y 391 líneas). La prueba `tests/py/test_distractores.py:16` exige 3 opciones en un caso, y `:36` exige que más de 55 % de los ítems tengan 3 opciones. Pasar a 3 opciones en todo el contenido **requiere generar distractores nuevos**, no solo cambiar un número. El audit dice que 73 % de A2 y 28 % de A1 tienen 2 opciones (dato del informe de 14-dic, no repetido).
- Escritos a mano fuera del esquema [C]: los tipos de `web/src/content/load.ts` (`Unit`, `Reading`, `Speaking`, `Course`, `PackSentence`, `Manifest`, líneas 20-115) están escritos a mano. `validatePack` (`load.ts:9-18`) valida ítems y cápsulas con el esquema, pero **solo lo llaman las pruebas**; la app no valida al abrir (`load.ts:4-8`). Eso es lo que la auditoría llama M9.

**Reproducibilidad [C]**
- Sí se puede reconstruir el paquete publicado desde `content/` (en el repo) con `pipeline/exercises/capsules.build_pack(content_dir, out_dir)` (`pipeline/exercises/capsules.py:117`). La prueba `tests/py/test_a1_congelado.py` lo hace para las unidades de A1. No ejecuté la reconstrucción completa.
- **No está en el repo:** `data/raw/` (corpus bajado) y `data/work/` (base de autoría `authoring.db`, 169 MB; la base de trabajo `work.db`, 215 MB). Ambas están en `.gitignore` y `.git/info/exclude`. Unos 20 scripts de `scripts/` leen o escriben esas bases. Si `data/work` se pierde, el contenido solo se puede reconstruir desde `content/`, no desde el corpus.
- Los comandos de regeneración no están listados en un solo lugar. `pipeline/cli.py` tiene etapas (`ingest`, `pivot`, `export`, `capsules`, `readings`, `tts`…). **Propuesta:** un `Makefile` o script `regenerar.sh` que liste el orden exacto y verifique las huellas.

---

## 5. Pruebas

**Tamaño y tiempos [C]**
- Web: 106 archivos de prueba y unas 1.867 pruebas (`CONTINUIDAD.md`, entrada 64). Ejecuté `srs.test.ts` y `session.test.ts`: 33 pruebas en 24,6 s, con 82 % del tiempo en el entorno jsdom.
- Python: unas 1.577 pruebas (misma fuente). Ejecuté `test_a1_congelado.py` y `test_course.py`: 15 pruebas en 44 s (incluye carga de la librería de análisis de texto).
- Suite completa de Python: el informe de 14-dic dice 7,5 minutos. No la ejecuté, como pidió el encargo.

**Pruebas que dependen de conteos del contenido [C]**
- `web/src/state/ruta.test.ts:47`: `toHaveLength(12)` módulos. Se rompe con cualquier módulo nuevo (B1).
- `web/src/state/hitoA2.test.ts:18`: 40 ítems del hito A2. Se rompe si cambia la mezcla del hito.
- `tests/py/test_cobertura_a2.py:111`: 36 cápsulas exactas. `:129`: 10 módulos exactos.
- `tests/py/test_course.py:32`: 32 frases de práctica exactas.
- `tests/py/test_calque_pairs.py:17`: 19 pares exactos.
- Búsqueda general: 5 aserciones de conteo exacto en Python y 33 archivos de prueba web con números literales. Muchos son de lógica (ventana de 7 días, tamaños de calendario) y no dependen del contenido.
- **Cómo hacerlas robustas [O]:** comparar con el número del esquema o del paquete (`course.json`) en vez de una constante, y poner los mínimos como `>=`. Las pruebas de regla (p. ej. «toda unidad tiene cápsula») sí deben seguir exactas.

**La huella congelada [C]**
- `test_a1_congelado.py:12`: `HUELLA_A1` es el SHA-256 de las partes (descubre, práctica, escucha, prueba) de las unidades A1 con su código, serializadas en orden. Cambia si cambia cualquier id de frase en esas partes, o si se agrega una unidad A1.
- **Consecuencia útil [C]:** cambiar opciones de elegir, agregar distractores o cambiar el texto de un ítem **no** cambia la huella, porque no está en el cálculo. Sí cambia si se mueve una frase entre práctica, reserva y prueba.
- Para actualizar la huella: reemplazar la constante y dejar la fecha y el motivo en el comentario, como ya hace el archivo.

**CI [C]**
- `.github/workflows/pages.yml`: el trabajo `build` ejecuta `vitest`, `typecheck`, las pruebas web y el build, y solo entonces publica. El trabajo `pytest` corre en paralelo sin `needs` (líneas 36-47): **no bloquea la publicación**. Las pruebas `realdata` se omiten porque `data/raw` no está en el repo.
- Riesgo: se puede publicar una versión con pruebas de Python en rojo sin enterarse.

---

## 6. Rendimiento, peso y el iPhone

**Peso del contenido [C]** (`web/public/content/`, tamaño sin comprimir)
- `items_A1.json` 4,39 MB; `items_A2.json` 2,10 MB; `sentences.json` 1,90 MB; `readings.json` 0,60 MB; `course.json` 0,58 MB; `reading_items.json` 0,55 MB; `capsules.json` 0,47 MB; el resto, menos de 0,2 MB cada uno. Total ≈ 11 MB de JSON.
- `loadContent` (`web/src/content/load.ts:186-216`) baja y parsea los 16 archivos en paralelo en **cada arranque**. Es la parte que más pesa en un teléfono antiguo. **[NV]** No medido en iPhone.
- Precache (`web/dist/sw.js`, comprobado en el build): el script `check-precache.mjs` tiene tope de 16 MB con dos niveles con módulos. El informe de 14-dic dice 13,37 MB.
- Audio: 83 MB en `web/public/audio/`. No está en el precache (`vite.config.ts`, `globIgnores` y `runtimeCaching` a `audio-v1`), así que se descarga al usarlo. Es la decisión correcta.

**Almacenamiento en iOS [O]**
- Safari puede borrar datos de sitios poco visitados. Para una app instalada en pantalla de inicio el riesgo es menor, pero no hay garantía que yo haya verificado en esta sesión. **No verificado**; conviene confirmarlo en la documentación de WebKit antes de prometer copias «sin riesgo».
- La app ya avisa de la copia de seguridad a los 14 días (`backup.ts:87`). Es la defensa real contra la pérdida.
- Medición pendiente: cuota de IndexedDB en el iPhone (`navigator.storage.estimate()`), que la app no muestra.

**Worker (`worker/src/index.js`, 120 líneas) [C]**
- Autenticación: clave en cabecera `X-App-Token`, comparada con el secreto (`index.js:106`). CORS: solo el origen de la app y localhost (`:44-48`).
- Límites de entrada: 400 caracteres para `/check`, 1.500 para `/correct`, 700 tokens de respuesta, temperatura 0 (`:17`, `:65-69`). Bien.
- Errores: cualquier excepción devuelve 503 con mensaje general (`:115-118`). No hay registro (log) ni reintento. Con 503 la app lo muestra; es aceptable para uso personal, pero hace imposible saber por qué falla.
- Sin conexión: la app comprueba `navigator.onLine` y muestra un mensaje (`web/src/state/ai.ts`, en la llamada). Correcto.
- Sin límite por clave ni por hora. Si la clave se filtra, cualquiera puede gastar la cuota diaria. Se mitiga porque el plan gratuito corta al agotarse (`index.js:8`).
- **La clave se guarda en `localStorage`** (`web/src/state/ai.ts:19-22`): texto plano, legible por cualquier script que corra en ese mismo origen. Para una app personal es aceptable; no para algo público.
- Un detalle: `correct()` reemplaza fragmentos con `acc.replace(e.fragment, e.fix)` (`index.js:95`), que cambia solo la primera aparición. Si el mismo fragmento aparece dos veces, la corrección queda a medias.

**Costo en neuronas [docs de Cloudflare, consultados hoy]**
- Cuota gratuita: 10.000 neuronas al día. Por encima: 0,011 USD por cada 1.000 neuronas (plan de pago).
- Whisper (`@cf/openai/whisper`): 41,14 neuronas por minuto de audio. Con la cuota gratuita da unos 243 minutos de dictado al día. Un clip de 10 s cuesta ≈ 7 neuronas.
- Llama 3.3 70B: 26.668 neuronas por millón de tokens de entrada y 204.805 de salida. Con una corrección típica de ≈600 tokens de entrada y ≈300 de salida (**estimación mía**): ≈77 neuronas por llamada, ≈130 correcciones al día gratis.
- Qwen 3.8 27B (el modelo elegido en `worker/wrangler.toml`): **no aparece en la tabla que consulté**, así que no puedo dar precio. La tabla sí lista Qwen 3 30B (4.625 y 30.475 neuronas por millón): con esas cifras una corrección cuesta ≈12 neuronas, unas 800 al día. Confirmar el precio del modelo exacto antes de planear el uso.
- **Whisper no aparece en los planes del repo** (`docs/specs/2026-12-15-to-be.md` y `planes/`): busqué la palabra y no hay resultados. Es una función que el encargo menciona como prevista; si no está decidida, no hay costo que presupuestar todavía.

---

## 7. Deuda técnica

- **Copias de la base en `data/work` [C]:** 2,0 GB en total. Hay 6 copias sin comprimir del `authoring.db` (`authoring.pre-*.db`), de 168 MB cada una (≈1 GB), creadas el 15-16 dic. Además `work.db` (215 MB) y `common-voice-it/` (207 MB, dentro del repo pero fuera de Git). **Propuesta:** comprimirlas o moverlas fuera del proyecto, y dejar solo la última.
- **Scripts [C]:** `scripts/` tiene 34 entradas, con `scripts/archivo/` (5 scripts) para lo que ya no se usa. Varios scripts son de un solo uso (aplicar una revisión concreta). Conviene moverlos todos al archivo y mantener solo los que `CONTINUIDAD` menciona como vigentes.
- **Código sin uso: no concluyente.** Intenté buscar módulos de `web/src` sin importaciones desde otros archivos, pero el primer script dio falsos positivos (p. ej. `srs.ts`, que sí importa `session.ts`) y el segundo falló por un error de comando. **No reporto una lista de código muerto.** Si se quiere, hace falta una herramienta de análisis (p. ej. `knip` o `ts-prune`), no grep.
- **Duplicación:** `web/src/state/` tiene unos 70 archivos. Varios parecen de la misma familia (`attempts.ts` / `weak.ts` / `diagnostico.ts`). Sin análisis de herramienta no puedo cuantificarlo.
- **Archivos grandes [C]:** `pipeline/exercises/calques.py` (574 líneas), `scripts/autorales.py` (604), `web/src/ui/SpeakingScreen.tsx` (388), `web/src/writing/detect.ts` (298). Los tipos generados (`web/src/generated/capsule.d.ts`, 1.171 líneas) son automáticos y no cuentan.
- **Dependencias [C]:** `npm outdated` en `web/`: `ts-fsrs` 6.0.0 → 6.0.1; `vite` 8.3.8 → 8.4.4; `vitest` 5.1.0 → 5.1.2; `jsdom`, `@types/*` y `fake-indexeddb` con parches. En la raíz: `ts-fsrs` y `vitest`. `npm audit --omit=dev` (web): 0 vulnerabilidades.

---

## 8. Riesgos de los cambios previstos y orden seguro

**Riesgos [O]**
1. Cambiar el número de opciones sin distractores nuevos produce preguntas con respuesta obvia o sin sentido.
2. Agregar campos al registro sin migrar la copia de seguridad rompe la restauración de copias antiguas (`parseBackup` valida cada registro).
3. Cambiar FSRS a la API nueva cambia los intervalos de todo el alumno a la vez.
4. Tocar contenido de A1 sin actualizar la huella hace fallar la prueba de congelado, o peor, se actualiza sin revisar.
5. El registro de aciertos sin identificador de ítem no permitirá medir qué ítem falla.
6. El Worker sin límites por clave y sin registro dificulta diagnosticar cuotas.
7. Sin datos reales (iPhone, nativo), cualquier ajuste de calibración es una suposición.

**Orden propuesto (valor / costo), 18 acciones**
1. **Registro de respuestas por ítem** (`ReviewLog` con `item_id`, `correct`, `first_try`, `ms`, `kind`, `code`), con esquema, tipos regenerados, copia versión 4 y pruebas de restauración de copias antiguas. Va primero porque todo lo demás necesita medir.
2. Exportar registro a CSV desde Ajustes, para analizar en el Mac.
3. Pruebas de conteo: sustituir números exactos por lectura del contenido o mínimos, en `ruta.test.ts`, `hitoA2.test.ts` y las pruebas de `tests/py` listadas.
4. Hacer que el trabajo `pytest` de CI bloquee la publicación (`needs` en `pages.yml`).
5. Calificar por tipo de respuesta en el repaso: elegir acertado sin segundo intento = «Bien» como máximo; escribir = «Bien» o «Fácil»; tarjetas de código con segundo intento = «Difícil».
6. Quitar la ventaja a los cognados en la primera repetición (o dejarla en 1,0) mientras no haya datos, y anotar la decisión en `calibration.json`.
7. Agregar cognados de género distinto y falsos amigos a la calibración según tabla de `lexicalTypeOf`. Ya hay una condición, verificar su cobertura con datos.
8. Tope visible de vencidas y plan de reducción tras pausas (p. ej. repartir 12 por tanda sin mostrar un número que asuste).
9. Cerrar el ciclo error → práctica: en `reviewQueue`, una tanda con los 2 códigos más flojos (≥5 intentos), con producción.
10. Medir la cuota de IndexedDB en el iPhone y mostrarla en Ajustes con la fecha de la última copia.
11. Regenerar el paquete con un script único que compruebe huellas (`A1` congelado y `course.json`).
12. Mover las 6 copias de `authoring.db` y `common-voice-it` fuera del proyecto o comprimirlas. Liberar ≈1,2 GB.
13. Decidir FSRS 6.0.1 (API nueva) con una prueba comparativa en tarjetas de ejemplo, antes de actualizar.
14. Validar el contenido al cargar en modo de desarrollo (no en el teléfono), para tener tipos de `load.ts` generados desde el esquema (M9).
15. Pasar a 3 opciones primero en A2 o en el hito, con distractores nuevos y prueba de distractores. Medir la tasa de acierto antes y después.
16. Worker: registrar errores (sin datos personales), agregar un límite de llamadas por hora por clave y confirmar el precio del modelo Qwen 3.8 27B.
17. Whisper: decidir si entra y, si entra, medirlo con el mismo registro de aciertos antes de comparar.
18. Eliminar los scripts de un solo uso (a `scripts/archivo/`), y revisar código sin uso con una herramienta de análisis, no con búsqueda de texto.

---

## Lo que no hice ni comprobé

- No ejecuté las suites completas (web ni Python), como pidió el encargo.
- No probé la app en iPhone ni el audio. No hay medición de tiempos de carga reales.
- No instalé ts-fsrs 6.0.1 ni probé la migración.
- No reconstruí el contenido completo desde `content/`.
- El chequeo de código sin uso no es concluyente (sección 7).
- El precio del modelo Qwen 3.8 27B no se encontró en la tabla consultada.
- Las estimaciones de neuronas por llamada son mías y se indican como tales.
