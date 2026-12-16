# Herramientas gratuitas para la app de italiano: segunda pasada (temas sin investigar)

Fecha de consulta: 2026-12-16. Notas en español neutro. Complementa a `herramientas_y_skills.md` (primera pasada); donde corrige algo de ella, se indica.

Leyenda:
- **Sirve / No sirve / Hay que probar**: veredicto para este proyecto.
- **Leído**: dato leído en la fuente indicada en esta sesión.
- **Tercero**: viene de un agregador, blog o snippet de búsqueda, no de la fuente oficial.
- **NO CONFIRMADO**: no se pudo leer en esta sesión. No tomar como dato.

Entorno local (solo lectura): Mac con CPU Intel Core i5-8259U a 2,30 GHz (`sysctl -n machdep.cpu.brand_string`), macOS 15.8.3. `ts-fsrs` instalado: 6.0.0 (`web/package.json` y `web/package-lock.json`).

---

## 0. Resumen ejecutivo

1. **Safari 26 y voz en el navegador (tema 1):** sigue sin haber arreglo para el reconocimiento de voz en apps instaladas. El bug 225298 sigue RESOLVED/LATER, y la última nota relevante dice que SpeechRecognition no está disponible en Home Screen web apps. Las notas completas de Safari 26.4 y 26.5 no mencionan SpeechRecognition, push ni almacenamiento. **Veredicto: no sirve** para dictado en la PWA instalada. Hay que probar en el iPhone antes de descartarlo del todo, porque no hay prueba reciente del dispositivo.
2. **Transcripción con Workers AI (tema 2):** `whisper-large-v3-turbo` cuesta 46,63 Neurons por minuto de audio (Leído). Con 10.000 Neurons diarias gratis son unos 214 minutos de audio al día (cálculo propio). **Hay que probar**: tamaño máximo de audio y latencia NO CONFIRMADOS; calidad en italiano sin medir.
3. **TTS local (tema 3):** la única voz italiana con licencia abierta y permisiva que se pudo confirmar en un modelo de tamaño razonable es **Chatterbox multilingüe (MIT, Italiano incluido, Leído)**, pero no sé si corre en un Intel de 8 GB; hay que probar. Piper tiene licencia MIT en el repositorio oficial. Las voces `it_IT` de macOS (9 instaladas) son para uso personal según el acuerdo de Apple (no confirmado en la versión actual): **sirven solo para escucha personal, no para guardar audio en la app distribuida**.
4. **Modelos de texto gratis (tema 4):** GitHub Models está retirado desde el 30 de julio de 2026 (Leído). Hugging Face no da créditos a usuarios gratuitos (Leído). Cerebras da 5 USD una sola vez con tarjeta (Leído). Lo más útil y sin tarjeta confirmada es **OpenRouter `:free` (50 peticiones/día)** y **Workers AI** (10.000 Neurons/día). Ningún modelo gratuito tiene una medición de calidad en italiano que se pudiera leer: **hay que probar** con 30–50 frases reales.
5. **GEC y lemas (tema 5):** `it_core_news_lg` de spaCy tiene licencia **CC BY-NC-SA 3.0** (no MIT, como suponía el brief). Su lematizador marca 97,49 % (Leído en su model card). Stanza para italiano es **Apache 2.0** (Leído); sus cifras no se pudieron leer. MultiGEC-2025 incluye italiano (Leído en la búsqueda); no se leyeron resultados por sistema.
6. **Pronunciación (tema 6):** WhisperX (BSD-2, italiano en alineación por defecto, corre en CPU de Mac) **hay que probar**. El modelo por defecto de `ctc-forced-aligner` tiene licencia CC-BY-NC 4.0 (no comercial). No se investigó detección de geminadas.
7. **Embeddings (tema 7):** EmbeddingGemma 308M cabe en menos de 200 MB de RAM cuantizado y soporta más de 100 idiomas (Leído en la búsqueda, Google Developers). **Hay que probar** la calidad es↔it. No se encontró precio de multilingual-e5 en Workers AI.
8. **MCP y skills (tema 8):** hay servidores MCP de AnkiConnect (tres proyectos listados), pero no se leyeron sus licencias. Hay una skill de «language-learning» de terceros. La licencia de `anthropics/skills` (Apache 2.0 según README y LICENSE.txt de `docx`) **resuelve la contradicción a favor de Apache 2.0 para docx, pdf, pptx y xlsx**; no se encontró ninguna frase «source-available» en el README actual.
9. **ts-fsrs (tema 9):** el proyecto usa 6.0.0 (fijado en el lockfile) y llama a `fsrs({ enable_fuzz: false })` en `web/src/state/srs.ts`. La versión 6 pide Node.js 24 o superior, y por defecto usa FSRS-7 (Leído en el README). **Hay que probar**: la retención y los intervalos cambian si el modelo es FSRS-7, y el comentario del código dice «retención por defecto 0,9».

---

## 1. iOS 26 / Safari 26 y PWA instaladas

### 1.1 Web Speech API (SpeechRecognition) en PWA instalada
- **Veredicto: no sirve (con evidencia de texto); hay que probar en el iPhone antes de cerrar del todo.**
- Bug 225298: **RESOLVED, con resolución LATER** (diferido, no arreglado). El comentario 3 (2021-05-04) dice: «SpeechRecognition API is not available in SafariViewController and web apps added to Home Screen for now». El último comentario (2025-03-01) no aporta información nueva. Leído: https://bugs.webkit.org/show_bug.cgi?id=225298 (consultado 2026-12-16). El bug se abrió con iOS 14.5; no menciona iOS 26.
- Safari 26.4 (publicado 2026-03-24): notas completas leídas; **ningún ítem sobre SpeechRecognition, web apps, push, almacenamiento, MediaRecorder ni WebGPU**. Leído: https://developer.apple.com/documentation/safari-release-notes/safari-26_4-release-notes.md
- Safari 26.5 (publicado 2026-05-11): notas completas leídas; **sin ítems sobre esos temas**. Leído: https://developer.apple.com/documentation/safari-release-notes/safari-26_5-release-notes.md
- Safari 26.0 (WebKit blog, Leído): «Fixed making the SpeechRecognition interface available only within a secure context». Es un ajuste de seguridad (contexto seguro), no una corrección para apps instaladas. https://webkit.org/blog/17333/webkit-features-in-safari-26-0/
- **Corrección a la primera pasada:** la nota de Safari 26 no era ilegible; sí se pudo leer en las versiones 26.4 y 26.5, y en el blog de la versión 26.0.
- Lo que no se pudo confirmar: si en la PWA instalada el reconocimiento funciona en la práctica en iOS 26.x. No hay prueba en dispositivo en esta sesión.

### 1.2 Notificaciones push web
- **Veredicto: sirve** en Home Screen web apps (desde iOS 16.4), con una condición: el permiso debe pedirse tras un gesto del usuario, y no funciona desde una pestaña normal de Safari.
- Tercero (resultados de búsqueda, no leído en la fuente oficial): «Home Screen web apps have supported push notifications since iOS 16.4»; «Push does not work in a regular Safari tab». Fuente de referencia: https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados (consultado 2026-12-16; aparece en búsqueda, no leído completo).
- Safari 26 hace que cualquier sitio añadido a la pantalla de inicio se abra como web app por defecto (WebKit 26.0, Leído). No cambia push.

### 1.3 Almacenamiento persistente y cuotas
- **Veredicto: hay que probar.** No se encontró documentación de cuota en iOS 26 ni de `navigator.storage.persist()`.
- Safari 26.5 corrige que «IndexedDB connections could become permanently broken until the page was reloaded» (Leído, ítem 172247569). Es relevante: la app guarda el progreso en IndexedDB.
- NO CONFIRMADO: cuota exacta de IndexedDB y de caché en iOS 26.

### 1.4 MediaRecorder (formatos)
- **Veredicto: hay que probar.** Safari 26.0 añade ALAC y PCM en MediaRecorder (Leído en WebKit blog 26.0). El formato de salida por defecto en Safari (mp4/AAC) NO CONFIRMADO en esta sesión.
- Relevante para el flujo «grabar en el iPhone → Worker»: conviene grabar en el formato que Safari entrega, y probar.

### 1.5 WebGPU en iPhone
- **Veredicto: hay que probar, con cautela.** Safari 26.0 añade WebGPU (Leído en WebKit blog 26.0): «WebKit for Safari 26.0 adds support for WebGPU».
- Señal de riesgo: el bug 311598 («Limitations on submitted compute WebGPU CommandBuffers on iOS») sigue NEW y sin asignar. Reporta que en iOS 26.3.1 enviar muchos compute command buffers colgaba la cola sin error. Según el reportero, en 26.4 fue «más estable». Leído: https://bugs.webkit.org/show_bug.cgi?id=311598 (consultado 2026-12-16).
- Un artículo de tercero dice que WebGPU en iPhone tiene menos memoria de GPU (no verificado).

### 1.6 Background Sync, Badging, compartir archivos
- **Background Sync: no sirve.** Fuentes de terceros (MobiLoud, Firt, MagicBell; búsqueda) indican que Safari no lo soporta. Un tracker de Google de septiembre de 2024 lo lista como «Wanted» (tercero). No se encontró cambio en Safari 26 (las notas 26.0, 26.4 y 26.5 no lo mencionan). Consecuencia: la PWA no puede reintentar envíos con la app cerrada.
- **Badging API: sirve** solo en Home Screen web apps, desde iOS 16.4 (tercero, búsqueda; WebKit blog 14112 en la búsqueda). No está disponible en pestañas de Safari ni en WKWebView.
- **Compartir archivos:** NO CONFIRMADO en la API Web Share. Safari 26.0 añade la API File System WritableStream (Leído, parafraseado en WebKit blog 26.0). Para compartir archivos desde la PWA hay que probar la Web Share API (`navigator.share`) en el dispositivo.

---

## 2. Voz a texto fuera del iPhone

### 2.1 Whisper en Workers AI (flujo iPhone graba → Worker transcribe)
- **Veredicto: hay que probar.** Es viable en cuota gratis en volumen moderado; falta medir latencia y tamaño máximo.
- Precio: `whisper-large-v3-turbo` = **46,63 Neurons por minuto de audio** (Leído en https://developers.cloudflare.com/workers-ai/platform/pricing/, con `dateModified` de 2026-12-14 según la primera pasada).
- Cuota gratis: **10.000 Neurons al día**, reinicio a las **00:00 UTC** (Leído, misma página). Cálculo propio: 10.000 / 46,63 ≈ **214 minutos de audio al día** en el plan gratuito.
- Plan de pago: el plan gratuito permite 10.000 Neurons diarias; «To use more than 10,000 Neurons per day, you need to sign up for the Workers Paid plan», y el precio es de 0,011 USD por cada 1.000 Neurons (Leído). Tarjeta: la página de precios **no la menciona** (Leído); si se pide al crear la cuenta de Workers, NO CONFIRMADO.
- Límite de peticiones de ASR: **720 peticiones por minuto** (Leído en https://developers.cloudflare.com/workers-ai/platform/limits/, 2026-12-16).
- **Tamaño máximo de audio: NO CONFIRMADO.** La página de límites no lo indica. El tutorial oficial de Cloudflare fragmenta el audio en trozos de ejemplo de 1 MB, pero el tamaño es un ejemplo, no un límite (Leído en https://developers.cloudflare.com/workers-ai/tutorials/build-a-workers-ai-whisper-with-chunking). **No usar el límite de 25 MB que aparece en las búsquedas**: pertenece a OVHcloud, no a Cloudflare.
- Latencia: NO CONFIRMADO (no se midió).
- Calidad en italiano: NO CONFIRMADO. Whisper es multilingüe, pero no hay medición de italiano leída.
- Recomendación: probar con 20 grabaciones reales (no del usuario, de prueba) de 5–20 segundos y medir Neurons consumidas (Cloudflare muestra el consumo en el panel).

### 2.2 Whisper / Moonshine / Parakeet en el navegador del iPhone (transformers.js + WebGPU/WASM)
- **Veredicto: no sirve como plan principal; hay que probar con el modelo más pequeño.**
- No se encontró informe medido de Transformers.js + Whisper en Safari de iPhone en 2026. Un desarrollador (tercero, búsqueda) dice que en el navegador de un teléfono Whisper suele fallar por límites de memoria, y sugiere modelos más pequeños (Parakeet). Otra fuente (tercero) recomienda `onnx-community/whisper-tiny.en` como punto de partida, pero es solo inglés.
- El riesgo de WebGPU en iOS (bug 311598, sección 1.5) sigue abierto.
- Moonshine: NO INVESTIGADO en esta sesión.
- Parakeet en navegador: un tercero (DEV Community) muestra un ejemplo de transcripción con WebGPU, sin medir en iPhone; idioma italiano NO CONFIRMADO.

### 2.3 ¿Sirve la transcripción para detectar errores de pronunciación?
- **Veredicto: no sirve como juez de pronunciación por sí sola.** Un ASR tiende a «corregir» hacia la palabra probable del idioma, así que puede ocultar errores de pronunciación reales (es un hecho general del reconocimiento; no se encontró un estudio leído que lo mida para italiano). Para detectar errores de geminadas o acento, conviene alineación forzada y puntuación de fonemas (sección 6), no solo la transcripción.
- Uso sensato para la app: comprobar que la frase dicha coincide con la esperada (detección de la palabra), y avisar si el ASR no la reconoce. No dar nota de pronunciación.

---

## 3. Texto a voz (TTS) local en Mac Intel de 8 GB

### 3.1 Tabla de licencias y cobertura de italiano

| Motor | Licencia (leída en la fuente) | Italiano | Veredicto |
|---|---|---|---|
| **Piper** (repositorio oficial `rhasspy/piper-voices`) | MIT (Leído: https://huggingface.co/rhasspy/piper-voices) | Sí, carpeta `it/it_IT` (existe; voces concretas no leídas en la página) | **Sirve.** Cada voz tiene su propia licencia: revisar la tarjeta de cada modelo |
| Piper: `paolapersico1/Piper-TTS-Italian` | CC0 1.0 (Tercero, metadato de búsqueda) | Sí (comunitaria) | **Hay que probar.** README vacío según primera pasada |
| Piper: `committa/it_IT-serena-high` | CC-BY-4.0 (Tercero, búsqueda) | Sí. Entrenada con datos sintéticos (`committa/serena-synthetic-it-27h`) | **Hay que probar.** Atribución obligatoria; cuidado con datos sintéticos de otro modelo |
| **Chatterbox multilingüe** (`ResembleAI/chatterbox`) | MIT (Leído: https://huggingface.co/ResembleAI/chatterbox) | **Sí**, 23 idiomas incluido italiano (Leído) | **Hay que probar.** Es la opción con licencia permisiva y con italiano confirmado. Tamaño y velocidad en CPU Intel NO CONFIRMADOS |
| **Kokoro-82M** (`hexgrad/Kokoro-82M`) | Apache-2.0 (Leído: https://huggingface.co/hexgrad/Kokoro-82M) | **No confirmado**: la página no lista `i`; la lista de voces (VOICES.md) no se leyó | **No sirve para italiano** sin confirmación. Las voces «Nicola» y «Sara» de la primera pasada son de tts.ai (tercero), no del modelo |
| **XTTS-v2** (`coqui/XTTS-v2`) | Coqui Public Model License (CPML) (Leído en la página, que enlaza a coqui.ai/cpml) | Sí (`it`) | **Hay que leer la CPML completa** (NO CONFIRMADO el texto de uso no comercial en esta sesión). No usar si la app se distribuye |
| **F5-TTS** (`SWivid/F5-TTS`) | CC-BY-NC-4.0 (Leído) | No listado | **No sirve** (no comercial y sin italiano) |
| **Parler-TTS mini v1** | Apache-2.0 (Leído) | No listado; idioma inglés | **No sirve** para italiano |
| **MeloTTS-English** (`myshell-ai/MeloTTS-English`) | MIT (Leído) | No listado en esa página. La versión de Workers AI se describe como multilingüe (primera pasada, sin confirmar italiano) | **No confirmado** para italiano |
| **Orpheus, Kyutai/Pocket TTS, Spero** | NO INVESTIGADO / NO CONFIRMADO | — | — |

### 3.2 Voces del sistema macOS (`say`)
- **Locales (Leído en el Mac, `say -v '?'`):** 9 voces `it_IT`: Alice, Eddy, Flo, Grandma, Grandpa, Reed, Rocko, Sandy, Shelley.
- **Licencia: hay que tener cuidado.** Según el acuerdo de licencia de Apple en versiones antiguas (leído en resultados de búsqueda), las voces del sistema son para uso personal y no comercial. Textos literales de esas versiones: «to create your own original content and projects for your personal, non-commercial use» y «No other use of the System Voices is permitted by this License…». **La versión actual no se leyó** (NO CONFIRMADO). Foros de desarrolladores (tercero) dicen que no se puede usar la salida comercialmente.
- **Veredicto:** **sirve para uso personal** (escuchar en el propio dispositivo), pero **no para distribuir audio** en una app pública. Si se generaran los audios en el Mac y se guardaran en el paquete de la PWA para el usuario, eso sería un uso que hay que revisar con la licencia vigente. Para el uso personal actual es razonable.
- **Calidad:** no medida. Según criterio propio (no es dato), algunas voces (Grandma, Grandpa, Rocko, Eddy) son de carácter humorístico; las más neutras son Alice y Reed. Hay que escuchar y comparar.

### 3.3 Corre en Mac Intel de 8 GB
- Piper: diseñado para CPU y ligero (dato general del proyecto; no medido aquí).
- Chatterbox, XTTS-v2, F5-TTS: modelos de cientos de millones de parámetros. En CPU Intel de 2018 pueden ir lentos o agotar la RAM. Tamaños y tiempos NO CONFIRMADOS.
- MeloTTS: el propio README dice «CPU real-time inference» (Leído), pero sin italiano confirmado.

### 3.4 ¿Cuál suena más natural en italiano según comparativas independientes?
- **NO CONFIRMADO.** Una búsqueda de comparativas MOS de TTS italiano en 2025–2026 no devolvió nada aplicable (solo estudios en rumano y en otros idiomas, y un artículo de 2025 sobre Sesame CSM italiano sin cifras). No hay un ranking independiente que se pueda citar.
- **Hay que probar:** escuchar 10 frases de la app con 3–4 voces (Piper it_IT, Chatterbox, `say` Alice/Reed) y elegir a oído. Anotar que la evaluación sería solo del dueño, no de un hablante nativo (regla del proyecto).

---

## 4. Modelos de texto gratis para corregir italiano

Los límites se leyeron en las fuentes indicadas. Calidad en italiano: ver la última columna.

| Proveedor | Plan gratis (leído) | Límites (leídos) | Tarjeta | Política de datos | Italiano |
|---|---|---|---|---|---|
| **Workers AI** | Sí: 10.000 Neurons al día (reinicio 00:00 UTC) | Llama 3.2 3B: 4.625 Neurons por M tokens de entrada y 30.475 por M de salida. Cálculo propio: ≈ 2,1 M tokens de entrada o ≈ 328 k de salida al día | No la menciona la página de precios (Leído). NO CONFIRMADO al registrarse | NO CONFIRMADO en esta sesión | Ningún dato medido. `eurollm-9b-it` y `apertus-v1.5-8b` exigen formulario (primera pasada) |
| **OpenRouter** (modelos `:free`) | Sí | **50 peticiones/día y 20/minuto** con menos de 10 créditos comprados; **1.000/día** con al menos 10 créditos (Leído: https://openrouter.ai/docs/api/reference/limits, 2026-12-16). Se reinicia al cambio de día UTC. Si los fallos cuentan: NO CONFIRMADO | NO CONFIRMADO si el registro pide tarjeta | NO CONFIRMADO (depende del proveedor de cada modelo `:free`) | No medido |
| **Mistral (La Plateforme, plan Experiment)** | Sí (plan gratuito) | Límites oficiales NO CONFIRMADOS (un tercero indica ~1 petición/s y ~500 K tokens/min; no verificado). Requiere **número de teléfono** y no tarjeta (snippet del centro de ayuda de Mistral; la página completa devolvió 404) | **No pide tarjeta; sí pide teléfono** (según snippet) | **Las peticiones del plan Experiment pueden usarse para entrenar** (snippet oficial) | No medido |
| **Groq** | NO CONFIRMADO. La página de límites habla de «Free Plan Limits», pero no lista los números | NO CONFIRMADO | NO CONFIRMADO | NO CONFIRMADO | No medido. Whisper en plan Developer: 10 RPM y 100 RPD (no es gratis) |
| **Cerebras** | **No hay plan gratuito permanente**: 5 USD de crédito único al añadir método de pago (Leído) | Sin límites diarios publicados (página sin tabla) | **Sí** (método de pago) | NO CONFIRMADO | No medido |
| **GitHub Models** | **Retirado**: «fully retired» desde el 30 de julio de 2026 (Leído: https://docs.github.com/en/github-models/use-github-models/prototyping-with-ai-models) | — | — | — | — |
| **Hugging Face Inference Providers** | **No**: los usuarios gratuitos no reciben créditos mensuales; hay que comprar créditos o pasar a PRO (2 USD/mes de crédito) (Leído: https://huggingface.co/docs/inference-providers/pricing) | — | Sí (para comprar créditos) | NO CONFIRMADO | — |
| **Google AI Studio / Gemini API (plan sin pago)** | Sí (cuota gratuita) | NO CONFIRMADO en esta sesión | NO CONFIRMADO | **Los servicios gratuitos usan el contenido para «provide, improve, and develop» la tecnología de ML, y «human reviewers may read, annotate, and process your API input and output»** (Leído: https://aistudio.google.com/docs/terms, vigente desde el 23 de marzo de 2026) | No medido. **No enviar datos personales** |

### 4.1 Modelos italianos y europeos (benchmarks leídos)
- **Velvet-14B (Almawave):** licencia Apache-2.0, pero con restricciones de uso: «Restrictions on commercial and institutional usage» y «Mandatory human validation…» (Leído: https://huggingface.co/Almawave/Velvet-14B). Requiere aceptar compartir datos. Cifras de la tarjeta del modelo (autoinformadas): WinoGrande ITA-bench 73,2; PIQA ITA-bench 71,7; SciQ ITA-bench 91,9; MMLU 58,6; ARC-Challenge 55,2. **No sirve en local** (14B en Mac Intel de 8 GB). Acceso gratuito a un endpoint: NO CONFIRMADO.
- **EuroLLM-9B-Instruct:** licencia Apache-2.0 y el italiano está en la lista de idiomas (Leído: https://huggingface.co/utter-project/EuroLLM-9B-Instruct). La tarjeta no da ninguna cifra en italiano. Está en Workers AI como `eurollm-9b-it` (primera pasada; requiere formulario).
- **Minerva y LLaMAntino:** NO INVESTIGADO en esta sesión.
- **Benchmarks de italiano:** existen **ItaEval** (proyecto CALAMITA; código en github.com/RiTA-nlp/ita-eval, con leaderboard) y **Evalita-LLM** (leaderboard en Hugging Face, diez tareas nativas en italiano; CLiC-it 2025). No se leyeron clasificaciones actuales de 2026. **Gap**: no hay una tabla de modelos gratuitos ordenados por italiano.

### 4.2 Conclusión práctica (tema 4)
- **Sin tarjeta confirmada:** Workers AI (sí, en la página de precios no aparece) y OpenRouter `:free` (límite leído; registro sin confirmar). Mistral pide teléfono, no tarjeta.
- **Para corregir texto sin enviar datos personales:** cualquiera de los anteriores. Google AI Studio no sirve para esto por su política de uso.
- **Hay que probar:** 30–50 frases reales del usuario, con 2–3 modelos (Llama 3.2 3B de Workers AI; un `:free` de OpenRouter; EuroLLM si se accede), y medir a mano si corrigen género, número y concordancia.

---

## 5. Corrección gramatical y análisis (pipeline)

### 5.1 Modelos GEC de italiano
- **MultiGEC-2025:** primera tarea compartida de corrección gramatical multilingüe a nivel de texto, con **italiano entre doce idiomas** (Leído en búsqueda: https://aclanthology.org/2025.nlp4call-1.1 y https://spraakbanken.gu.se/node/4259). Datos de entrenamiento y validación en GitHub bajo términos de uso (NO CONFIRMADO el texto exacto). Resultados por sistema: NO LEÍDOS.
- **mT5/ByT5 GEC, GECToR multilingüe:** NO INVESTIGADO en esta sesión. **Gap.**
- **Veredicto:** **hay que probar** un modelo GEC solo como señal (no como corrector final). Sin cifras de italiano leídas, no hay razón para elegir uno.

### 5.2 Lematización: spaCy, Stanza, UDPipe, simplemma, Morph-it!
- **spaCy `it_core_news_lg`:** licencia **CC BY-NC-SA 3.0** (no MIT, como suponía el brief; Leído en https://huggingface.co/spacy/it_core_news_lg). Cifras de su tabla de modelo: lematizador `LEMMA_ACC` 97,49; POS 97,52; dependencias UAS 91,13, LAS 87,54 (Leído). **Atención:** la licencia no comercial y «share-alike» aplica a los datos derivados si se comparten. Para uso personal puede ser aceptable, pero conviene anotarlo en `docs/` (regla de licencias del proyecto).
- **Stanza italiano (`stanfordnlp/stanza-it`):** licencia **Apache-2.0** (Leído). No se leyeron cifras de lematización (la tarjeta no las da). **Alternativa con licencia permisiva; hay que probar** frente a spaCy en 200 verbos.
- **UDPipe 2:** NO CONFIRMADO su licencia y cifras en esta sesión.
- **Comparación de precisión en italiano:** no se encontró un benchmark independiente con las tres herramientas. Un estudio CLiC-it 2025 (spaCy + UDPipe) existe, pero sin cifras leídas.
- **simplemma y Morph-it!:** NO CONFIRMADO. La búsqueda no devolvió nada relevante. **Gap.**

### 5.3 Acento tónico e IPA
- **Kaikki (Wiktionary extraído, italiano):** 589.642 formas distintas (Leído en https://kaikki.org/dictionary/Italian/index.html). Datos extraídos el 2026-10-30 del volcado de enwiktionary de 2026-10-01. La página pide citar a Tatu Ylonen en uso académico. **La licencia no está en la página** (NO CONFIRMADO; Wiktionary se publica normalmente bajo CC BY-SA y GFDL, pero no se leyó). **Hay que probar** si incluye IPA y acento en italiano (la página no lo dice).
- **phonemizer / espeak-ng / epitran:** NO INVESTIGADO en esta sesión. **Gap.**

---

## 6. Evaluación de pronunciación

### 6.1 Alineación forzada en italiano
- **WhisperX** (`m-bain/whisperX`): licencia **BSD-2-Clause** (Leído). Alineación por defecto para `{en, fr, de, es, it}` (Leído). Corre en CPU en Mac: el README indica `--device cpu` y `--compute_type int8` para Mac OS X (Leído). **Veredicto: hay que probar** (velocidad en el Mac no medida). Requisito de GPU no aplica.
- **ctc-forced-aligner** (`MahmoudAshraf97/ctc-forced-aligner`): código BSD-2-Clause, pero **el modelo por defecto tiene licencia CC-BY-NC 4.0** (Leído). Italiano no se menciona en el README (soporta «1126 más» idiomas). CPU soportada (Leído). **No sirve con el modelo por defecto para uso comercial; uso personal, hay que probar.**
- **Montreal Forced Aligner:** modelo acústico italiano «CV» v2.0.0, con licencia CC-0 según una guía antigua (tercero, no revisada en la fuente). Diccionario italiano: licencia NO CONFIRMADA; se basa en VoxCommunis. **Hay que probar** y confirmar la licencia en el archivo LICENSE del release.

### 6.2 Detección de geminadas por duración
- **NO INVESTIGADO** en esta sesión (no se buscó). **Gap.** Hipótesis a probar (no verificada): medir la duración de la consonante en la alineación de WhisperX frente a la duración de la misma consonante simple. Requiere revisión humana por el dueño, no un hablante nativo.

### 6.3 Viabilidad por lotes
- En el Mac: plausible con WhisperX en CPU (int8) para lotes cortos. Velocidad NO CONFIRMADA.
- En Worker: no hay alineación forzada en Workers AI leída. **No sirve** en el Worker sin medirlo.

---

## 7. Embeddings multilingües pequeños (detección de traducciones malas y frases duplicadas)

- **EmbeddingGemma 308M:** 308 M parámetros; unos 100 M de modelo y 200 M de embeddings; soporta más de 100 idiomas; menos de 200 MB de RAM cuantizado (Google, tercero en búsqueda: https://ai.google.dev/gemma/docs/embeddinggemma). Licencia: términos de Gemma (Leído solo como resumen de búsqueda). Existe **EmbeddingGemma 2 (740 M)** con licencia Apache 2.0 según la documentación de Google (búsqueda). **Veredicto: hay que probar** calidad es↔it con pares propios; cabe en el Mac.
- **Workers AI:** `@cf/qwen/qwen3-embedding-0.6b` = 1.075 Neurons por M tokens de entrada (Leído en la página de precios; no es el modelo de la primera pasada). `bge-m3`: 0,012 USD por M tokens según un tercero (usagepricing.com), **NO CONFIRMADO** en Cloudflare. `multilingual-e5-small`: **sin precio ni disponibilidad encontrados**.
- **Veredicto general:** **hay que probar** con 200 pares es↔it (buenos y malos) y medir la separación. Para frases duplicadas, es barato (un modelo pequeño en el Mac).

---

## 8. Servidores MCP y skills

### 8.1 MCP de AnkiConnect (licencias NO LEÍDAS)
- `ankimcp/anki-mcp-server` (TypeScript, beta; requiere Anki de escritorio con AnkiConnect) (búsqueda: https://github.com/ankimcp/anki-mcp-server).
- `nailuoGG/anki-mcp-server` (npm/npx; incluye skill de Claude Code) (búsqueda: https://github.com/nailuoGG/anki-mcp-server).
- `samefarrar/mcp-ankiconnect` (PyPI, `mcp-ankiconnect`) (búsqueda: https://pypi.org/project/mcp-ankiconnect).
- **Veredicto: sirve solo si se quiere exportar tarjetas a Anki.** No es necesario para la PWA. Licencias: NO CONFIRMADAS.

### 8.2 Wiktionary, Tatoeba, diccionarios, NotebookLM como MCP
- **NO INVESTIGADO** en esta sesión. **Gap.** Solo se encontraron los de Anki.

### 8.3 Skills públicas de enseñanza de idiomas
- `sundial-org/awesome-openclaw-skills` (skill `language-learning`): tutor de idiomas por conversación, vocabulario y gramática. 637 estrellas, última actualización 2026-03-07 (búsqueda: https://claudeskills.info/skills/sundial-org/awesome-openclaw-skills/language-learning/). Instalación: `npx skills add sundial-org/awesome-openclaw-skills --skill language-learning --agent claude-code`. **Licencia NO CONFIRMADA.**
- `jackjin1997/clawforge` (skill `language-learning`): 550 instalaciones, 11 estrellas (búsqueda: https://claudemarketplaces.com/skills/jackjin1997/clawforge/language-learning). **Licencia NO CONFIRMADA.**
- Las listas «awesome-claude-skills» (travisvn, ComposioHQ, BehiSecc) no mostraron una skill de idiomas en los fragmentos leídos. Aviso del README de travisvn (leído en búsqueda): las skills pueden ejecutar código arbitrario; revisar antes de instalar.
- **Veredicto:** **no sirven tal cual**: son tutores generales de conversación, no materiales de contenido contrastivo. Revisar el código antes de instalar cualquiera.

### 8.4 Licencia de `anthropics/skills` (contradicción)
- README del repositorio (Leído: https://github.com/anthropics/skills): «Many skills in this repo are open source (Apache 2.0)». Y para `docx`, `pdf`, `pptx` y `xlsx`: «These are also open source (Apache 2.0)». **No aparece «source-available» ni «proprietary».**
- Archivo `skills/docx/LICENSE.txt` (Leído en raw.githubusercontent.com): «Apache License, Version 2.0, January 2004» (las primeras líneas leídas).
- El `LICENSE` de la raíz del repositorio devolvió 404 al leer en raw: NO CONFIRMADO.
- **Resolución:** la contradicción no se confirma: los documentos son Apache 2.0 según el README y el LICENSE.txt. Pero el README dice «**Many** skills», no «todas»: **revisar el LICENSE de cada skill antes de copiarla.** Si la fuente de «source-available» de la primera pasada venía de un tercero, no se pudo reproducir.

---

## 9. ts-fsrs: versión y optimización

- **Versión instalada:** 6.0.0 (Leído en `web/package.json`, línea 19: `"ts-fsrs": "6.0.0"`; y en `web/package-lock.json`, `node_modules/ts-fsrs` 6.0.0).
- **Requisito de Node (Leído en https://github.com/open-spaced-repetition/ts-fsrs):** «`ts-fsrs` v6 and `@open-spaced-repetition/binding` require Node.js `>=24.0.0`». **Esto afecta a la compilación o a la instalación si el build usa Node menor de 24**, pero el README no separa si el requisito es solo de desarrollo o también del navegador. **Hay que probar**: revisar `node --version` del Mac antes de cualquier `npm install`. No se ejecutó nada.
- **Modelo por defecto:** «It defaults to FSRS-7; the library version and the FSRS model version are independent» (Leído en el README). Es decir, con `fsrs({ enable_fuzz: false })` (tal como lo llama el proyecto en `web/src/state/srs.ts` línea 6) el modelo que se usa es FSRS-7, no FSRS-6. Hay que confirmar con la documentación de la versión instalada (no se leyó el código fuente de la 6.0.0).
- **Lo que cambia en el código:** el comentario de `srs.ts` dice «retención por defecto 0,9: el intervalo en días es igual a la estabilidad». Ese comentario depende de la fórmula del modelo; con FSRS-7 hay que verificarlo.
- **Optimizador:** el README lo describe como «optimizer para entrenamiento de parámetros y conversión CSV» en el paquete `@open-spaced-repetition/binding`, que también requiere Node 24. La página menciona «browser/WASI setup» (Leído), pero no se confirmó si funciona en el navegador del iPhone. **Hay que probar**; lo más probable es que el ajuste se haga en el Mac con el historial exportado.
- **Veredicto:** **vale la pena revisar**, sin prisa: primero probar en el Mac que la app con 6.0.0 sigue calculando intervalos razonables, y solo después optimizar parámetros con el historial propio (que es pequeño y, por eso, poco fiable para entrenar 21 parámetros).
- Nota: el proyecto ya está en la versión 6 (no hay que subir a 6).

---

## 10. Gaps (no investigado o no confirmado)

1. **Web Speech en iPhone real:** no hay prueba en dispositivo. El veredicto se basa en el bug 225298 y en las notas de Safari 26.4/26.5.
2. **Workers AI:** tamaño máximo de audio, latencia y calidad italiana de Whisper: NO CONFIRMADOS.
3. **Groq:** plan gratuito, límites y tarjeta NO CONFIRMADOS (la página de límites lo menciona pero no lista los números).
4. **Mistral:** límites oficiales NO CONFIRMADOS; el centro de ayuda leído fue solo un snippet (las URLs directas dieron 404).
5. **OpenRouter:** si los fallos cuentan para el límite diario, y si el registro pide tarjeta: NO CONFIRMADO.
6. **Google AI Studio:** límites actuales del plan gratuito NO CONFIRMADOS.
7. **Calidad de italiano de cualquier modelo gratuito:** no hay medición leída. Solo cifras autoinformadas de Velvet-14B.
8. **Licencia de la versión actual de macOS (`say`):** no se leyó (solo versiones antiguas).
9. **Piper:** voces `it_IT` concretas y su calidad; licencia de cada voz comunitaria solo por metadatos de búsqueda.
10. **Kokoro en italiano, Orpheus, Kyutai/Pocket TTS, Spero:** no confirmados.
11. **Comparativa independiente de naturalidad en italiano (MOS):** no encontrada.
12. **Lematizadores:** simplemma, Morph-it!, UDPipe: NO CONFIRMADOS. Cifras de Stanza en italiano: NO LEÍDAS.
13. **mT5/ByT5 GEC, GECToR:** NO INVESTIGADO. Resultados de MultiGEC-2025 en italiano: NO LEÍDOS.
14. **Acento tónico e IPA en Kaikki:** NO CONFIRMADO. `phonemizer`/`espeak-ng`/`epitran`: NO INVESTIGADO.
15. **Detección de geminadas por duración:** NO INVESTIGADO.
16. **multilingual-e5-small en Workers AI:** sin precio ni disponibilidad.
17. **Benchmarks de italiano (ItaEval, Evalita-LLM, CALAMITA):** clasificaciones 2026 NO LEÍDAS.
18. **Servidores MCP de Wiktionary, Tatoeba, diccionarios, NotebookLM:** NO INVESTIGADO.
19. **Instagram y TikTok:** no cubiertos en esta pasada (fuera del encargo).
20. **Tarjeta en Workers AI al registrarse:** la página de precios no la menciona; NO CONFIRMADO.

---

## 11. Siguientes pasos sugeridos (por orden de coste)

1. **Sin coste:** en el Mac, escuchar 10 frases de la app con Piper it_IT, `say` Alice y Reed. Anotar cuál es mejor (la evaluación es del dueño, no nativa).
2. **Cuota diaria (no dinero):** probar `whisper-large-v3-turbo` con 20 audios cortos y medir Neurons en el panel de Cloudflare. Probar Llama 3.2 3B con 30 frases.
3. **En el iPhone:** probar dictado (Web Speech) en la PWA instalada, y la grabación con MediaRecorder, antes de decidir.
4. **Licencias:** confirmar la licencia de la voz Piper elegida y la de `it_core_news_lg` (CC BY-NC-SA) antes de publicar datos derivados. Anotarlo en `docs/`.
5. **Revisar `web/src/state/srs.ts`** tras confirmar en la documentación de ts-fsrs 6.0.0 cuál es el modelo por defecto. No actualizar nada sin medir.
6. **Pendiente de otra pasada:** simplemma, Morph-it!, GECToR, espeak-ng, Wiktionary MCP, Tatoeba MCP, MultiGEC resultados por idioma, y ItaEval/Evalita-LLM clasificaciones actuales.
