# Herramientas gratuitas y skills de Claude Code para la app de italiano

Fecha de la investigación: 2026-12-16. Notas en español neutro.

Leyenda de estado: **Verificado** = leído en fuente oficial en esta sesión. **Tercero** = viene de un blog o agregador, no revisado en la fuente oficial. **No verificado** = no se pudo confirmar; no tomar como dato.

---

## 0. Resumen ejecutivo

1. **Workers AI sigue siendo la pieza gratuita más útil.** Verificado (página oficial de precios, `dateModified` 2026-12-14): 10.000 Neurons al día sin cargo, reinicio a las 00:00 UTC. No menciona tarjeta. Pasado ese límite hay que pasar a Workers Paid ($0,011 por 1.000 Neurons), y algunos modelos exigen Workers Paid o créditos de AI Gateway. Por eso hay que medir el consumo antes de depender de él.
2. **Transcripción (iPhone graba, Worker transcribe):** `whisper-large-v3-turbo` cuesta 46,63 Neurons por minuto de audio (verificado). Con 10.000 Neurons al día equivale a unos 214 minutos de audio diarios, en teoría. Es viable para uso personal. Calidad en italiano: no verificada en esta sesión.
3. **Voz a texto en el navegador de iPhone:** no encontré ningún cambio en Safari 26 que lo arregle. La nota oficial de Safari 26 no se pudo leer (la página devolvió solo el título). Mantener descartado lo ya medido (WebKit 225298) hasta leer las notas completas.
4. **ts-fsrs ha cambiado de forma importante:** la versión 6 requiere Node.js 24 o superior, y el README dice que por defecto usa FSRS-7. Antes de actualizar, hay que revisar la versión que usa el proyecto (no se revisó `package.json` del repo, a propósito).
5. **Pronunciación:** no existe una herramienta gratuita lista para italiano con puntuación de pronunciación (GOP). Hay bases open source que habría que adaptar y entrenar.
6. **Skills de Claude Code:** `anthropics/skills` existe y se instala con `/plugin marketplace add anthropics/skills`. Pero para este proyecto lo que más sirve son skills propias del proyecto en `.claude/skills/`, y varias skills locales que ya están disponibles (ver sección 5).

---

## 1. Texto a voz (TTS)

### 1.1 Workers AI (TTS)
- **Qué resuelve:** generar audio en la nube, si hiciera falta.
- **Gratis:** sí, dentro de las 10.000 Neurons diarias (verificado).
- **Modelos TTS listados** en la página de modelos de Workers AI (verificado): `@cf/myshell-ai/melotts` (descrito como multilingüe; 18,63 Neurons por minuto de audio, $0,0002/min), `@cf/deepgram/aura-1` (en inglés), `@cf/deepgram/aura-2-en` (inglés) y `@cf/deepgram/aura-2-es` (español). **No aparece ninguna voz italiana de Aura.**
- **Calidad en italiano:** MeloTTS figura como multilingüe, pero no verificado para italiano. Probar antes de usar.
- **Dónde corre:** Worker (nube). No aplica al iPhone.
- **Fuente:** https://developers.cloudflare.com/workers-ai/platform/pricing/ y https://developers.cloudflare.com/workers-ai/models/ (verificados).

### 1.2 Piper (lo que ya usa el proyecto)
- **Licencia del motor:** MIT según un agregador (tercero). Cada voz tiene la licencia de sus grabaciones, así que hay que revisar voz por voz.
- **Voces italianas encontradas** (todas terceras, revisar la tarjeta del modelo antes de usar):
  - `paolapersico1/Piper-TTS-Italian`: listada como CC0 1.0, README vacío (https://huggingface.co/paolapersico1/Piper-TTS-Italian).
  - `kirys79/piper_italiano`: listada como CC-BY-4.0 (https://huggingface.co/kirys79/piper_italiano/discussions).
  - `committa/it_IT-serena-high`: entrenada con datos sintéticos generados con Qwen3-TTS; la licencia no se pudo leer (https://huggingface.co/committa/it_IT-serena-high). **Cuidado:** voz entrenada con datos sintéticos de otro modelo puede heredar restricciones de ese modelo.
- **Corre en el Mac de 8 GB:** sí, Piper es ligero (inferencia; no medido en esta sesión).

### 1.3 Kokoro
- **Licencia:** Apache 2.0 según tts.ai (tercero). Verificar en el repositorio oficial.
- **Voces italianas:** tts.ai lista voces italianas llamadas Nicola y Sara, sin datos de entrenamiento (tercero).
- **Corre en Mac de 8 GB:** probablemente sí por su tamaño, **no verificado**.
- **Advertencia:** las condiciones de uso gratuito citadas (uso personal) pertenecen a tts.ai, no a Kokoro.

### 1.4 Otras (solo menciones de terceros, no verificadas)
- Chatterbox y Qwen3-TTS para clonar voz; un roundup italiano dice que sus licencias permiten vender la salida, pero no lo verifiqué. Voxtral TTS y OmniVoice tendrían pesos no comerciales (tercero).
- XTTS/Coqui, F5-TTS, Parler, Orpheus, MeloTTS en local: **no investigado**.

---

## 2. Voz a texto (STT) y transcripción

### 2.1 Whisper en Workers AI (verificado)
- **Modelos:** `whisper-large-v3-turbo` (uso por lotes, principal), `whisper` (multiuso: reconocimiento multilingüe, traducción e identificación de idioma) y `whisper-tiny-en` (solo inglés, **beta**).
- **Precio:** `@cf/openai/whisper-large-v3-turbo`, $0,0005 por minuto de audio, equivalente a 46,63 Neurons por minuto (Cloudflare, página de precios).
- **Límite gratuito:** 10.000 Neurons al día, equivalen a unos 214 minutos de audio al día (cálculo propio a partir de la cifra oficial).
- **Tutorial oficial:** fragmentación de audios largos en trozos (https://developers.cloudflare.com/workers-ai/tutorials/build-a-workers-ai-whisper-with-chunking).
- **Calidad en italiano:** no verificada. Whisper es multilingüe, pero hay que probarlo con grabaciones reales del usuario.
- **Límites de Groq (tercero, para comparar):** la página de límites muestra `whisper-large-v3-turbo` con 10 RPM, 100 RPD y 7,2K segundos de audio al día, pero dice que son límites del plan Developer, no del plan gratuito. **No confirmado** que exista un plan gratuito en Groq (ver sección 3).

### 2.2 Whisper o Moonshine en el navegador (iPhone)
- **No investigado en esta sesión** (transformers.js, whisper.cpp wasm, Moonshine). Queda como pendiente.

### 2.3 Web Speech API en iOS / Safari 26
- **Estado:** `webkitSpeechRecognition` sigue existiendo según un análisis tercero, con soporte parcial en caniuse (verificado solo como página de terceros; caniuse es tercero). Algunas tablas de caniuse muestran "no soportado" para la función de frases en iOS 26.3–26.5.
- **Apple SpeechAnalyzer:** es el motor nuevo de iOS 26, pero no está expuesto a la web (tercero, addpipe).
- **Nota oficial de Safari 26:** la página https://developer.apple.com/documentation/safari-release-notes/safari-26-release-notes devolvió solo el título. **No se pudo verificar** si hay cambios en Web Speech, Web Push, almacenamiento o grabación de audio. Hay que leerla completa en el navegador.
- **Conclusión:** no hay señal de cambio que justifique reabrir lo descartado. Mantener la decisión actual.

---

## 3. Modelos de texto gratuitos para corregir italiano

### 3.1 Workers AI (catálogo y precios, verificado)
Precio en Neurons por millón de tokens (entrada / salida), de la página oficial:

| Modelo | Neurons entrada / salida por M tokens | Notas |
|---|---|---|
| `@cf/meta/llama-3.2-3b-instruct` | 4.625 / 30.475 | multilingüe (descripción de Cloudflare) |
| `@cf/meta/llama-3.1-8b-instruct-fp8-fast` | 4.119 / 34.868 | |
| `@cf/mistralai/mistral-small-3.1-24b-instruct` | 31.876 / 50.488 | más grande, gasta cuota rápido |
| `@cf/meta/llama-3.3-70b-instruct-fp8-fast` | 26.668 / 204.805 | el más caro de la lista |

- Con 10.000 Neurons diarias, un modelo 3B da unos 2,1 M tokens de entrada o unos 330 k de salida (cálculo propio). Un 24B da unos 200 k de salida.
- Otros modelos que aparecen en el catálogo con descripción multilingüe (verificado solo como descripción, **no probados en italiano**): `eurollm-9b-it` y `apertus-v1.5-8b` (ambos exigen formulario de acceso), `qwen3-30b-a3b-fp8` y `glm-4.7-flash`.
- **Advertencia:** no hay datos de calidad para italiano de ninguno. Hay que hacer una prueba con 30–50 frases reales antes de elegir.

### 3.2 Groq (no confirmado)
- La página de precios no menciona plan gratuito, tarjeta ni política de datos (verificado: página sin esa información).
- La página de límites tiene tablas de "Developer plan base limits"; no se pudo leer la pestaña de plan gratuito.
- **No confirmado** si hay plan gratuito, si pide tarjeta y qué dice sobre entrenamiento con los datos. Hay que revisar la consola de Groq y sus términos.

### 3.3 Gemini gratis
- Descartado según el brief (usa los datos para entrenar). No se revisó de nuevo.

### 3.4 Cerebras, OpenRouter gratis, Mistral, GitHub Models, Hugging Face Inference
- **No investigado en esta sesión.** Pendiente.

### 3.5 Modelos de corrección gramatical para italiano
- GECToR, mT5-GEC, MERLIN: **no investigado**.

---

## 4. Pronunciación

### 4.1 Estado general
No encontré herramienta gratuita lista para italiano con puntuación GOP (tercero y búsqueda). Las opciones son bases para adaptar.

| Recurso | Qué es | Licencia (según fuente) | Italiano | Fuente |
|---|---|---|---|---|
| Wav2Vec2 Common Phone (Large) | Reconocedor de fonemas multilingüe | CC0 | sí, PER 9,1 en la tarjeta (tercero, HF) | https://huggingface.co/pklumpp/Wav2Vec2_CommonPhone |
| OpenPronounce | Puntuación de pronunciación por fonema, DTW | MIT | no: centrado en inglés, italiano como plan futuro (tercero) | https://github.com/Halleck45/OpenPronounce |
| `jonatasgrosman/wav2vec2-large-xlsr-53-italian` | ASR de caracteres, no de fonemas | Apache-2.0 | sí (tercero, HF) | https://huggingface.co/jonatasgrosman/wav2vec2-large-xlsr-53-italian |

- **Inferencia (no verificada):** la vía realista es un Wav2Vec2 de fonemas afinado con datos italianos y una capa de puntuación GOP, probablemente en lotes desde el Mac. No es algo que corra en el iPhone ni en el Worker sin medirlo.
- **No verificado:** si Workers AI aloja modelos wav2vec2 de fonemas. La lista revisada no los muestra.
- Montreal Forced Aligner y ctc-forced-aligner: **no investigado**.

---

## 5. Skills, plugins y conectores de Claude Code

### 5.1 Cómo se instala (verificado en code.claude.com/docs/en/skills)
- **Skill propia del proyecto:** `.claude/skills/<nombre>/SKILL.md`, con frontmatter YAML y luego instrucciones en Markdown. `description` es lo que decide cuándo se usa. Se puede invocar sola o con `/nombre`.
- **Control de efectos:** `disable-model-invocation: true` hace que solo el usuario la invoque (útil para acciones con efectos, como publicar). `user-invocable: false` la deja solo para Claude.
- **Marketplace de Anthropic:** `/plugin marketplace add anthropics/skills`, luego `/plugin install document-skills@anthropic-agent-skills` o `/plugin install example-skills@anthropic-agent-skills`.
- **Nota:** la documentación indica que todos los campos del frontmatter son opcionales. No hay que asumir que `name` es obligatorio.

### 5.2 Repositorio anthropics/skills (verificado)
- Carpetas: `.claude-plugin`, `skills`, `spec`, `template`. Documentos: `docx`, `pdf`, `pptx`, `xlsx`. Ejemplos: `webapp-testing`, `skill-creator`, `brand-guidelines` (tercero para algunos nombres).
- **Licencia:** la página actual dice que muchas skills son Apache 2.0, incluidas las de documentos. Un resumen anterior hablaba de "source-available" para los documentos. **Contradicción sin resolver**: leer el archivo LICENSE del repositorio antes de copiar contenido.
- Relevancia para este proyecto: baja, salvo `webapp-testing` (pruebas de PWA) y `skill-creator` (crear skills propias). Las de documentos no aplican.

### 5.3 Skills que ya están disponibles en este entorno (sin instalar)
Estas aparecen en la lista de skills de esta sesión y encajan con el proyecto:
- `webapp-testing`: pruebas de la app web con Playwright, capturas y logs (útil para la PWA).
- `web-design-guidelines`, `design:accessibility-review`: revisión de accesibilidad y WCAG 2.1 AA.
- `frontend-design`, `impeccable`: diseño de interfaz.
- `dataviz`: gráficos de progreso.
- `deep-research`: investigación como esta.
- `superpowers:test-driven-development`, `superpowers:verification-before-completion`: disciplina de pruebas antes de dar algo por hecho.
- `claude-in-chrome` y `anthropic-skills:chrome-browser`: para inspeccionar páginas con sesión real (no para contenido de Instagram o TikTok sin sesión, que no se pudo leer en esta sesión).

### 5.4 Skills propias recomendadas (no creadas, solo propuesta)
- `revisar-italiano` (doble verificación: auditor IA más revisión humana declarada, con el marcado `reviewer = "llm-audit"` que ya usa el proyecto). Recomendado `disable-model-invocation: true` si escribe archivos.
- `crear-capsula-contrastiva` (plantilla de cápsula con código de error, siguiendo `docs/specs/2026-11-24-plan-modulos.md`).
- `prueba-pwa-ios` (lista de comprobaciones de la PWA en iPhone: offline, IndexedDB, audio). Hoy se hace a mano.

### 5.5 Servidores MCP de idiomas
- **No se investigó** si existe un MCP para Wiktionary, Tatoeba, Anki/AnkiConnect o diccionarios italianos. Pendiente.
- En esta sesión hay un conector de Context7, útil para consultar la documentación de ts-fsrs y Workers. No se usó (ver gaps).
- El conector `canvas` no conectó (error ENOENT en el entorno); no afecta a esta investigación.

---

## 6. Repaso espaciado (FSRS / ts-fsrs)

- **Versión de ts-fsrs** (verificado en el README del repositorio oficial de open-spaced-repetition): la versión 6 requiere Node.js 24 o superior. Las versiones de la librería y las de FSRS son independientes: el README dice que por defecto usa **FSRS-7**.
- **Optimizador:** el README lo describe como "optimizer para entrenamiento de parámetros y conversión CSV", en el paquete `@open-spaced-repetition/binding` (verificado). Ese paquete es un binding; **no verificado** si corre en el navegador o solo en Node. Si es solo Node, la optimización tendría que hacerse en el Mac, con el historial exportado.
- **Anki:** los usuarios reportan 21 parámetros en FSRS-6 frente a 19 en FSRS-5 (foro de Anki, tercero).
- **Acción recomendada:** revisar en el proyecto la versión de ts-fsrs instalada y si la build del navegador la necesita. No se revisó `package.json` por ser fuera del alcance (instrucción de no modificar el repositorio). Context7 puede dar la documentación exacta de la versión pinneada.

---

## 7. PWA en iOS 26 (lo no investigado)

Pendiente, sin datos verificados en esta sesión: notificaciones push para PWA instalada, persistencia de almacenamiento, cuota de caché/IndexedDB, Background Sync y grabación de audio. La nota oficial de Safari 26 no se pudo leer (ver 2.3).

---

## 8. Corrección semántica (embeddings)

No investigado en esta sesión (modelos de embeddings multilingües pequeños para 8 GB o Workers AI).

---

## 9. Herramientas lingüísticas para el pipeline

No investigado en esta sesión: spaCy `it`, Stanza, UDPipe, simplemma, Morph-it!. Son candidatos conocidos, pero no verificados aquí (licencias, tamaño y cobertura).

---

## 10. Gaps (lo que no se pudo confirmar)

1. **Safari 26:** la nota oficial no se pudo leer; cambios en Web Speech, push, almacenamiento o audio sin confirmar.
2. **Groq:** plan gratuito, tarjeta y política de datos sin confirmar.
3. **Calidad en italiano** de cualquier modelo de Workers AI (Whisper, Llama, Mistral, EuroLLM): nada medido. Hay que probarlo con audio y textos reales del usuario.
4. **Licencias de voces Piper italianas y de Kokoro:** solo datos de terceros.
5. **Licencia de anthropics/skills:** contradicción entre dos lecturas; revisar el archivo LICENSE.
6. **No investigado en esta sesión:** Whisper/Moonshine en el navegador (transformers.js, whisper.cpp wasm), XTTS/F5/Parler/Orpheus en local, Hugging Face Inference, Cerebras, OpenRouter gratis, Mistral, GitHub Models, GECToR/mT5-GEC, MFA, spaCy/Stanza/UDPipe/simplemma/Morph-it!, MCP de Wiktionary/Tatoeba/Anki, embeddings pequeños, FSRS en el navegador (versión del proyecto), PWA iOS 26 (push, almacenamiento, Background Sync).
7. **Instagram y TikTok:** no se pudieron leer sin sesión, como indicó el usuario de antemano. Esta investigación no cubre esos videos.

---

## 11. Siguientes pasos sugeridos

1. Probar `whisper-large-v3-turbo` y dos modelos de texto de Workers AI (Llama 3.2 3B y uno multilingüe) con 30 frases reales en italiano. Medir Neurons consumidas. Esto cuesta cuota diaria, no dinero, mientras no se supere el límite.
2. Leer la nota completa de Safari 26 en el navegador y buscar "Speech", "push", "storage" y "audio".
3. Confirmar el plan gratuito de Groq en su consola antes de incluirlo.
4. Revisar `package.json` del proyecto para saber la versión de ts-fsrs y si necesita Node 24 para compilar.
5. Crear las skills propias de la sección 5.4 solo después de que el usuario lo pida.
