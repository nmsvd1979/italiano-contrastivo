# Hablar y escuchar: qué ofrece de verdad la app y cómo convertirla en entrenamiento

Fecha: 2026-12-16. Alcance: solo lectura del repositorio. No se cambió ningún archivo salvo esta nota.
Restricciones: gratis, sin profesor ni hablante nativo, iPhone.

## 0. Resumen en 8 puntos

1. **Casi nada de lo oral se corrige ni se mide.** Hablar, la escucha con repetición y el 4/3/2 terminan con tu propia nota («Bien / Casi / Otra vez»). La app no escucha lo que dices.
2. **Lo que se oye es corto.** Ningún audio dura más de 12 segundos. Los textos más largos suman hasta 70 segundos de audio seguidos, y solo 29 textos están pensados para escuchar sin leer.
3. **Un examen real pide mucho más oído.** El audio de comprensión de CILS A1 dura unos 18 minutos, con textos de 200 a 400 palabras que se oyen dos veces. La app no tiene nada de esa longitud.
4. **La habla es poca y se puede saltar.** Leído en el código: las tres rondas del 4/3/2 pueden cerrarse en segundos tocando «Terminé», y una tarea oral cuenta al menos 1 minuto aunque no hables.
5. **Lo más útil ya existe y está sin usar:** 7.701 clips sintéticos, 608 clips humanos, 1.509 frases con audio, 87 diálogos con dos voces y 43 juegos de rol. Falta ponerlos en formatos que obliguen a producir.
6. **Whisper en el Worker es la única vía gratis para medir si te entienden.** Hoy el Worker no tiene ruta de audio: hay que añadirla. Antes de fiarse, hay que medir su precisión con los clips que ya tienes.
7. **Orden recomendado:** primero medir (Whisper con clips conocidos, sin código nuevo en la app), luego dictado parcial y escucha sin texto (datos existentes), luego recuerdo oral, luego medidor de pausas para el 4/3/2.
8. **Decisión pendiente:** los 10 clips de Common Voice. La nota de licencias dice que no se pueden publicar; tu respuesta registrada fue «Dejarlos y publicarlos». Hay que decidir antes de subir los commits.

---

## 1. Método y límites

- **Medido:** recuentos y duraciones de los archivos en `web/public/content/` y `web/public/audio/` (duración con `afinfo` de macOS sobre los 8.315 mp3), conteos de JSON, y lectura del código con número de línea.
- **Leído en código, no probado en el iPhone:** cómo se comporta cada botón. Ninguna pantalla se ejecutó.
- **Supuesto:** cuánto habla un alumno realmente. Los minutos por módulo son un techo (ver sección 2.3).
- **Fuerza de la evidencia** (de las notas de investigación): fuerte = varios estudios con metaanálisis; media = un estudio o revisión; débil = solo resumen, inglés o fragmento; sin evidencia = no encontrada.

---

## 2. Inventario de escucha (medido)

### 2.1 Audio disponible

| Conjunto | Cantidad | Duración total | Duración por archivo (mediana / máx.) | Fuente |
|---|---|---|---|---|
| Sintético Piper (`audio/tts/`) | 7.701 clips | **204 min (3,4 h)** | 1,5 s / 12,0 s; ninguno supera 12 s | `audio/index.json` (voces: `it_IT-serena-high` 7.186; `it_IT-paola-medium` 515) |
| Humano Tatoeba + Common Voice (`audio/human/`) | 608 archivos (613 entradas en `human.json`) | **20,0 min** | 1,9 s / 3,5 s | 603 de NM1 (CC BY 4.0) y 10 voluntarios de Common Voice |
| Palabras (`audio/words/`) | 6 archivos | 0,1 min | — | — |
| Frases de lecturas (`readings.json`) | 1.509 frases, **todas con audio** | 61,8 min | por texto: mediana 25 s, máximo 70 s (`rd_viaggio`, A1) | 150 lecturas |

Nota: el informe dice «≈3,6 h» de audio sintético. Medido ahora: **3,4 h** (204 min). La diferencia puede venir de cómo se contó antes; conviene corregir la cifra en el informe.

### 2.2 Actividades de escucha

| Actividad (pantalla) | Cuánto hay | Velocidad y voces | Qué hace el alumno | Dónde está |
|---|---|---|---|---|
| **Dictado de la unidad** (`DictationItem.tsx`) | Hasta 6 por unidad: **426** en A1 (71 unidades), **216** en A2 (36), 6 en B1. Frases de 4 palabras de mediana (máximo 10) | Velocidad normal o «Lento» (×0,7). Voz según el clip | **Escribe la frase completa.** Un error de una letra cuenta como «casi». Cualquier texto deja seguir | `DictationItem.tsx:25-31` (juez), `:29` (solo «casi» si la frase tiene 12 o más letras) |
| **Sombreo** (`SpeakItem.tsx` dentro de la Escucha) | Hasta 6 por unidad; frases de 9 palabras o menos | Normal o «Lento» | Repite en voz alta. Grabación opcional. Autoevaluación | `steps.ts:161-180` (selección) |
| **Pares mínimos** (`OidoScreen.tsx`) | 26 pares: 12 oclusivas, 8 nasales, 4 laterales, 2 vibrantes. 15 pares tienen dos voces, 11 una | Voces `serena` (24 clips) y `paola` (17) | **Elige** A o B. Feedback inmediato; puede oír las dos | `OidoScreen.tsx:49-55`; tanda de 12 (`oido.ts:8`) |
| **Acento** (`AcentoScreen.tsx`) | 20 palabras con audio | Normal | **Elige** la sílaba tónica | `AcentoScreen.tsx:48-54` |
| **Lecturas solo para escuchar** (`ReadingStep.tsx`, `listenOnly`) | **29 textos** (13 A1, 16 A2). Duración total 13,6 min; mediana 25 s; máximo 54 s | Normal. El texto no se muestra | **Responde 4 o 5 preguntas de 3 opciones** (705 preguntas en total en todas las lecturas) | `ReadingStep.tsx:29`, `:83`, `:123` |
| **Lecturas con audio** (`ReadingStep.tsx`) | 150 textos; 47 superan 30 s seguidos; 2 superan 60 s | Normal; el texto se ve | Lee mientras oye. Después, preguntas | `ReadingStep.tsx` |
| **Diálogos a dos voces** | **87 textos**; los 87 usan las dos voces (`paola` y `serena`) | Voces fijas | Escucha; en los juegos de rol toma una de las voces | `SpeakingScreen.tsx:86-177` |
| **Fluidez: tres pasadas** (`FluencyRun`, `SpeakingScreen.tsx:313-388`) | Un texto, tres veces | **0,8× → 1× (con texto) → 1,15× (sin texto)** | Solo escucha. No hay pregunta de comprensión | `fluency.ts:5-9` |
| **Preguntas por voz** (`InterviewRun.tsx`) | 6 por sesión; 177 preguntas (94 escritas por IA, 83 del libro) | Normal; solo audio | Oye, **responde en voz alta**, luego ve el texto | `interview.ts:4`, `InterviewRun.tsx:10` (tope de 15 min) |
| **Dictado con voz humana** (`ModuleStepScreen.tsx:79`) | 510 frases en `listening_human.json` | Voz humana de Tatoeba | Escribe lo que oye | `listening_human.json` |

### 2.3 Lo que dicen los números

- **Ningún audio supera 12 segundos.** La escucha de la app es de frase suelta. No hay una sola pieza de comprensión larga, de dos personas, con preguntas al final, como en un examen.
- **El alumno oye mucho pero contesta poco.** En las lecturas solo para escuchar, la respuesta es elegir entre tres opciones. En los dictados, escribir la frase es real. En las preguntas por voz, la respuesta es solo oral y no se revisa.
- **Lo que más se parece a comprensión oral real son las 29 lecturas solo de escucha**, pero son cortas (13,6 minutos en total para todas).
- **Lo que no se puede saber:** si el alumno entiende lo que oye. No hay registro de aciertos en las lecturas con audio ni en la Fluidez.
- **Medido en el código:** en la Fluidez, el alumno puede dejar la reproducción en marcha sin prestar atención; no se le pregunta nada.

---

## 3. Inventario de habla (medido y leído)

### 3.1 Actividades

| Actividad | Cuánto hay | Tiempo | Qué oye antes | Qué devuelve la app | Se guarda |
|---|---|---|---|---|---|
| **Juegos de rol** (`RolePlayRun`, `SpeakingScreen.tsx:86-177`) | 43 juegos (18 A1, 25 A2); 447 turnos en total; promedio de 10,4 turnos por juego | Sin tiempo fijo. Medido: cada turno cuenta como mucho 90 s (`speaking.ts:13-14`) | El otro personaje, con voz. Luego el modelo tras grabarte | Solo tu autoevaluación «Bien / Casi / Otra vez» | No: la grabación existe solo mientras está la pantalla (`recorder.ts:5`) |
| **Tareas orales** (`TaskRun`, `SpeakingScreen.tsx:180-243`) | 21 tareas; 2 a 5 min planeados cada una; 97 preguntas; suma 56 min | Tiempo real, **mínimo 1 min**, tope de 2× lo planeado (`:190`) | Las preguntas, con audio opcional | Lista de 4 o 5 casillas que marcas tú | No |
| **4/3/2** (`TalkRun.tsx`) | Por módulo: A1 60-45-30 s (2:15 de habla); A2 120-90-60 s (4:30); B1 y B2 9 min | Tiempo fijo por ronda | Nada: el tema son 3 frases de `can_do_es` | Ninguna. «Terminé» cierra la ronda cuando quieras (`:92`) | No |
| **Preguntas por voz** (`InterviewRun.tsx`) | 6 por sesión | Hasta 15 min | La pregunta, sin texto | Tu «Bien / Casi / Otra vez» | No |
| **Escucha y repite** (`SpeakItem.tsx`) | Hasta 6 por unidad | Por frase | El modelo, a velocidad normal o lenta | Autoevaluación. Un dictado del teclado del iPhone compara lo que entendió (`:69`) | No |
| **Deletreo** (`SpeakingScreen.tsx:245`) | Alfabeto completo | Libre | El nombre de cada letra | Ninguna | No |

### 3.2 Minutos de habla por módulo (estimado, techo)

Cálculo con datos medidos: tareas al tiempo planeado; 4/3/2 al tiempo fijo; juegos de rol a unos 13 s del alumno por juego (mitad de los turnos × 2,5 s de media por frase, medido en el modelo); entrevista a 6 respuestas de 6 s (**supuesto**).

- **A1 (12 módulos):** mediana **4,7 min** (mínimo 3,3; máximo 10,8).
- **A2 (10 módulos):** mediana **7,7 min** (de 7,5 a 9,5). El 4/3/2 (4,5 min) es más de la mitad.

Esto es **lo que la app cuenta como habla si el alumno cumple el tiempo**, no lo que el alumno pronuncia. Sin medición, no se sabe cuánto habla de verdad.

### 3.3 Qué obliga y qué se puede saltar (leído en código; no probado en iPhone)

- **Juego de rol:** el botón «Ver cómo se dice» (`:157`) aparece sin grabar. Se puede saltar la grabación y puntuar «Bien».
- **Tarea oral:** «Terminé» funciona en cualquier momento. Se suma un minuto aunque no hayas hablado (`:190`).
- **4/3/2:** «Terminé» cierra cada ronda al instante (`TalkRun.tsx:92`). Las tres rondas pueden completarse en segundos. Al terminarlas, la Fluidez se marca como hecha (`ModuleStepScreen.tsx:97-98`). **No hay tiempo mínimo.**
- **Preguntas por voz:** hay que grabar, pero si el micrófono está denegado, el botón «Ya respondí» deja seguir. El texto de la pregunta solo aparece después de responder (`:84`), lo que obliga a entender de oído.
- **Escucha y repite:** grabar es opcional. El dictado del teclado es opcional.
- **Dictado:** no se puede avanzar sin escribir algo, pero cualquier texto cuenta.
- **Lectura solo escucha:** el botón «Ya lo escuché: preguntas» (`ReadingStep.tsx:123`) no exige haber escuchado.

Lo que sí exige la Salida: tener marcados los juegos de rol, las tareas y las preguntas por voz de cada módulo (`modules.ts:134-136`, `hablaMissing`). Basta con tocar cada uno una vez.

### 3.4 Retroalimentación

- **Ninguna automática sobre tu habla.** La única es la del dictado del teclado del iPhone, que tú mismo dictas y que, según la propia app (`SpeakItem.tsx:69`), no distingue «nono» de «nonno».
- **La grabación no se guarda.** Existe solo como enlace temporal en la pantalla (`recorder.ts:22-25`).

---

## 4. Distancia con los exámenes CILS / PLIDA / CELI (A1 y A2)

Datos de los criterios y las instrucciones de la carpeta `biblioteca/01-marco-y-examenes/`:

| Prueba | Examen real | App hoy |
|---|---|---|
| **Comprensión oral CILS A1** | 30 min; 2 pruebas de 6 preguntas; textos de 200 a 400 palabras; **dos hablantes nativos**; estudio; velocidad media-lenta; **se oye dos veces**. Tipos: elección múltiple, buscar información, completar y **dictado con huecos** (cloze). **Audio medido: 18,4 min** | Frases de 1 a 2 segundos; 29 textos solo de escucha de hasta 54 s; preguntas de 3 opciones; se oye una vez |
| **Comprensión oral CILS A2** | 20 min; 2 o 3 pruebas; 300 a 600 palabras. **Audio medido: 20,3 min** | Igual que A1, con textos un poco más largos |
| **Producción oral CILS A1 y A2** | 10 min en total: conversación con el examinador (2 a 3 min) y un monólogo (1,5 min). Criterios: eficacia, morfosintaxis, léxico y **pronunciación (hasta 1 punto de 6 por prueba)** | Tareas de 2 a 5 min; juegos de rol; nota propia sin criterios |
| **PLIDA A2, hablar** | 15 min; tres partes de 3 a 4 min más 3 min de preparación cada una (incluye interacción entre candidatos) | No hay interacción con otra persona; no hay preparación previa en las tareas |
| **CELI A1 oral** | 8 a 9 min; cuatro partes con imágenes; 30 segundos para mirar cada imagen | No hay imágenes |

Conclusiones:
- **Oído:** la app no entrena la escucha larga ni la respuesta de dos vías. Dato medido: todas las lecturas solo de escucha juntas (13,6 min) duran menos que el audio de un único examen A1 (18,4 min).
- **Habla:** la estructura de los exámenes (conversar, luego monólogo, con preparación) es parecida a la de las tareas. Lo que falta es el **criterio**: la app no usa las cuatro dimensiones del examen. En CILS la pronunciación vale 1 de 6 puntos por prueba; por eso una nota automática de pronunciación no sería lo más valioso que se puede construir.
- **Uso personal de la biblioteca:** los audios y las pruebas de CILS sirven para medirte tú (ver sección 7), no para publicarlos.

---

## 5. Diseño propuesto por mecánica

Cada bloque dice qué datos existen, qué falta, qué pantallas se tocan, costo y evidencia.

### (a) Recuerdo oral con anticipación

- **Mecánica:** en pantalla ves la frase en español (sin audio en español). Tienes 5 segundos para decirla en italiano en voz alta. Luego suena el modelo y te autoevalúas o, si quieres, se transcribe (ver g).
- **Datos que ya existen:** 4.942 frases con texto en italiano, español y audio (`sentences.json`). Las frases de la sección «practica» de cada unidad ya están separadas.
- **Falta generar:** nada para la versión básica. Para la versión con transcripción, depende de (g).
- **Pantallas y archivos:** nuevo tipo de ítem en `ItemRunner.tsx`; reutilizar `SpeakItem.tsx`; reparto en `state/steps.ts` (bloque «Sonidos y voz», `voiceItems`).
- **Costo:** cero en la versión básica.
- **Evidencia:** la idea de producir sin apoyo tiene respaldo en el marco de Nation (cuatro hebras: entrada, foco, salida y fluidez; `CLAUDE.md`). El método Pimsleur no tiene estudio propio en las notas: **sin evidencia**. Mídelo con la prueba diferida de la propia app.

### (b) Repetir la misma tarea (4/3/2) con medición de fluidez calculable en el teléfono

- **Lo que sí se puede medir en el teléfono, sin transcribir:** el tiempo que hablas (no el silencio), el número de pausas y su duración. Con el micrófono y el analizador de sonido de la web (`AnalyserNode`) se detecta cuándo hay voz. Esto se llama detección de actividad de voz.
- **Lo que no se puede medir sin transcribir:** las palabras por minuto. Eso exige (g).
- **Datos que existen:** las rondas 60-45-30 (A1), 120-90-60 (A2), 240-180-120 (B1 y B2) ya están (`fluency.ts:21`).
- **Falta:** el medidor de pausas en `recorder.ts`, un resumen por ronda en `TalkRun.tsx`, y una tabla por alumno en `state/fluency.ts`.
- **Costo:** cero en el teléfono. No se sabe si `AnalyserNode` funciona bien en el iPhone; **hay que probarlo**.
- **Qué mide que vale:** si de la ronda 1 a la 3 bajan las pausas y sube el tiempo hablado sin cortes, la fluidez sube. Esto es lo que dice la evidencia sobre velocidad y rupturas.
- **Evidencia:** la repetición de tareas tiene un metaanálisis sobre **escritura** (Liu y Tang 2025; fluidez g = 0,51). Para hablar hay estudios pequeños, en inglés (Tran y Saito 2021, solo resumen: la precisión no mejora claramente). **Fuerza: media-baja para fluidez oral.** Yan et al. 2025 (solo resumen): la velocidad se relaciona con la competencia (r = 0,55) y las rupturas, en negativo (r = −0,33). Esto respalda medir velocidad y pausas.

### (c) Escuchar y repetir con comparación de tu grabación frente al modelo

- **Lo que se puede comparar sin ASR:** la duración total, el ritmo (los puntos donde hay pausa) y el perfil de volumen. Se puede dibujar la forma de onda de tu grabación y la del modelo una encima de la otra.
- **Lo que no se puede juzgar:** los sonidos. La nota de Whisper dice que un reconocedor de voz tiende a «corregir» hacia la palabra esperada y puede ocultar un error de pronunciación (`herramientas_2`, 2.3; no hay estudio leído). Por eso no debe dar nota de pronunciación.
- **Datos que existen:** el modelo (`audio/tts/` y `human/`) y la grabación local (`SpeakItem.tsx`).
- **Falta:** decodificar el modelo en el teléfono (`AudioContext.decodeAudioData`), un comparador de envolvente en `state/` y la vista doble en `SpeakItem.tsx`.
- **Costo:** cero. Requiere probar en el iPhone que decodificar el audio funcione tras un toque.
- **Evidencia:** el shadowing tiene una revisión sistemática (Whitworth y Rose 2025, 44 estudios, solo resumen) que encuentra efecto sobre todo en prosodia y fluidez, no en sonidos. **Fuerza: débil.** La autoevaluación tiene validez moderada (Ross 1998, r ≈ 0,63 en general y 0,55 en habla; Li y Zhang 2021, r = 0,52; solo resumen). Tu propia nota no es ciega, pero no es un examen.

### (d) Escucha con texto a ritmo fijo, luego sin texto

- **Ya existe casi todo:** la Fluidez tiene tres pasadas (0,8×, 1× con texto, 1,15× sin texto; `fluency.ts:5-9`).
- **Lo que falta:** una pregunta de comprensión al final de cada pasada, usando las preguntas que ya tienen las lecturas (705 en total). Sin eso, la tercera pasada puede hacerse sin entender.
- **Pantallas y archivos:** `SpeakingScreen.tsx` (`FluencyRun`) y `state/fluency.ts`.
- **Costo:** cero.
- **Evidencia:** leer mientras se escucha tiene efecto pequeño (g = 0,18), pero sube a g = 0,41 cuando el ritmo lo marca el experimentador (Clinton-Lisell 2023, metaanálisis leído en texto completo). **Fuerza: media.** Nuestra pasada tiene ritmo impuesto, por lo que encaja con la evidencia. La escucha extensiva (Chang 2012, citado en CATESOL) favorece leer mucho audio fácil: **débil**.
- **Dato a verificar:** la velocidad 1,15× se logra con `playbackRate`. Según el navegador, puede cambiar el tono. No está probado en iPhone.

### (e) Comprensión de audios más largos con preguntas

- **Datos que existen:** 29 lecturas solo de escucha, 13,6 minutos en total, con 4 a 5 preguntas cada una.
- **Lo que falta:** textos de 2 a 4 minutos, con dos hablantes y 6 a 10 preguntas, como el examen. Hay dos caminos:
  1. **Escribir textos nuevos** de nivel A1 y A2 (marcados `authored: true`, `needs_review`, como manda el `CLAUDE.md`). Sin nativo, la calidad es la de la IA.
  2. **Usar audio libre de lectores**: M-AILABS (127 h, licencia permisiva con atribución; ver sección 6) o MLS. Son lecturas de libros, no diálogos, así que hay que buscar fragmentos con dos voces o reescribir la pregunta.
- **Pantallas y archivos:** `ReadingStep.tsx` (ya tiene `listenOnly`), `readings.json`, `scripts/autorales.py` para los textos nuevos.
- **Costo:** generar 2 minutos de voz sintética pesa unos **0,7 MB** por texto (cálculo propio con 48 kbps). Un tope de 20 textos de este tipo son unos 14 MB.
- **Evidencia:** la escucha extensiva supera a la intensiva (Chang 2012, 15 cuentos frente a 3; solo fuente secundaria). Dalman et al. 2022 (estrategias de escucha, d = 0,69; solo resumen). **Fuerza: débil a media.** Lo que sí tiene peso es el hecho de que el examen funciona así.

### (f) Dictado parcial y transcripción

- **Mecánica:** la frase con una de cada tres palabras en blanco; escribes solo los huecos. Es el «dettato cloze» del examen CILS.
- **Datos que existen:** las 642 frases de dictado de unidad (A1 y A2) y las 510 de voz humana. Cada frase está en el JSON con su texto, así que separar las palabras es sencillo.
- **Pantallas y archivos:** `DictationItem.tsx` (nuevo modo; reutilizar `judgeDictation`) y `state/steps.ts`.
- **Costo:** cero.
- **Evidencia:** no hay estudio con tamaño de efecto para dictado (`evidencia_cientifica`, sección 2: «sin evidencia»). El respaldo es que el examen lo usa. **Fuerza: sin evidencia de efecto; sí de validez (es una tarea de examen).**

### (g) Transcripción de tu voz con Whisper en el Worker

- **Estado actual:** el Worker (`worker/src/index.js`) solo tiene las rutas `/check`, `/correct` y `/ping` (líneas 11-13). **No tiene ruta de audio.** Whisper no está implementado; solo se mencionó como disponible.
- **Lo que confirmó la documentación de Cloudflare (leída con Context7):** el modelo es `@cf/openai/whisper-large-v3-turbo`. La entrada es el audio en **base64** en el campo `audio`. Devuelve `text`, `word_count` y segmentos en formato VTT. El idioma se puede fijar con `language`. Según la misma documentación, la retención de datos es cero. El precio de pago es de 0,000513 dólares por minuto de audio; la cuota gratuita de Workers AI es de 10.000 neuronas al día (nota `herramientas_2`: 46,63 neuronas por minuto, unos 214 minutos al día; cálculo propio).
- **Lo que hay que probar:** que los tiempos de cada palabra vengan en la respuesta. El ejemplo de cuaderno los muestra, pero el esquema oficial no está confirmado. Y el tamaño máximo de la petición en el plan gratuito **no está confirmado**.
- **Flujo propuesto:** el iPhone graba (ya existe `recorder.ts`); el teléfono pasa el audio a base64; el Worker llama a Whisper con `language: "it"`; la app muestra el texto reconocido y «X de Y palabras». Si no hay conexión, se conserva la autoevaluación actual.
- **Tamaño:** 30 segundos de audio pesan unos **0,25 a 0,5 MB** (cálculo propio con 64 a 128 kbps). El base64 suma un tercio.
- **Privacidad:** hoy la app dice «el audio no sale de tu teléfono» en el texto visible de `TalkRun.tsx:61` y en el comentario de `recorder.ts:5`. Con Whisper ese texto **deja de ser cierto** y debe cambiarse, con permiso explícito del alumno cada vez.
- **Medir antes de fiarse** (sin nativo, sin código nuevo en la app):
  1. Pasar por Whisper **los 608 clips humanos** (hablantes nativos de Tatoeba) y **una muestra de 60 de los 7.701 sintéticos**, con su texto conocido. Mide la proporción de palabras acertadas. Si Whisper no reconoce casi nada de los clips humanos, no sirve para el italiano.
  2. Escribir 30 frases con **errores a propósito** (género, auxiliar, «nono/nonno», «sera/serra») y comprobar si Whisper transcribe el error tal cual o lo corrige hacia la frase correcta. Si corrige, no sirve para detectar errores; sí sirve para saber si se entiende.
  3. Grabar 20 frases propias con acento hispano y medir lo mismo.
  - **Criterio:** avanzar solo si en los clips humanos acierta casi todo y en los errores a propósito deja pasar el error al menos en parte de los casos (los umbrales se fijan antes de medir).
- **Costo:** cuota gratuita del día. Cálculo propio con 46,63 neuronas por minuto (nota `herramientas_2`): los 608 clips humanos (unos 20 min) cuestan unas 930 neuronas; la prueba completa, unas 1.100, de las 10.000 diarias.
- **Evidencia:** no hay estudio leído sobre Whisper en italiano con hablantes hispanos. Para los LLM como corrector en italiano, Fioravanti et al. 2024 (texto leído según la nota) encuentra que detectan peor los errores que los hablantes nativos. **Fuerza: sin evidencia en italiano para Whisper.**

### (h) Diálogos a dos voces con las voces disponibles

- **Ya existe:** los 87 diálogos usan dos voces (`serena` y `paola`). No hace falta empezar desde cero.
- **Lo que falta:** más voces distintas (hombre y mujer, dos acentos), para que los diálogos se parezcan más al examen, que usa hablantes de distinto tipo.
- **Opciones gratis:**
  - Voces Piper ya usadas (`serena`, `paola`). La licencia de `serena` en la copia comunitaria figura como CC BY 4.0, pero no se confirmó en la fuente primaria (`herramientas_2`).
  - `riccardo` (Piper): **no confirmada**; no usar para publicar hasta leer su model card (`licencias_y_habla_real.md`, A7).
  - **Chatterbox multilingüe** (MIT, italiano incluido según su ficha): **no probado** en este Mac Intel de 8 GB; puede ser lento o no caber en memoria.
  - Lectores de M-AILABS o MLS, con su atribución.
- **Pantallas y archivos:** `pipeline/tts/generate.py` (asignar voz por hablante), `index.json`, `RolePlayRun` y `DialogRun` si se añade un modo de «¿quién dice qué?».
- **Costo:** generar en el Mac es gratis; el tiempo de cálculo no está medido.
- **Evidencia:** con síntesis, la comprensión es parecida a la de la voz humana, pero la naturalidad es peor (Bione y Cardoso 2020, solo resumen). **Fuerza: débil a media.**

---

## 6. Audio: de dónde sacar más y cómo servirlo

### 6.1 Fuentes con licencia confirmada (de `licencias_y_habla_real.md`)

| Fuente | Tamaño | Licencia | Veredicto para esta app |
|---|---|---|---|
| **M-AILABS** (italiano) | 127 h 40 min; 9,5 GiB de descarga | Permisiva, con conservación del aviso de copyright (leído) | **Sí**, con atribución. Lectores voluntarios de LibriVox; no se sabe si son nativos. Extraer solo fragmentos |
| **MLS** (italiano, OpenSLR 94) | Horas no confirmadas | CC BY 4.0 (leído) | **Sí**, con atribución. Lectura, no conversación |
| **Lingua Libre** (Commons, italiano) | 12.640 archivos (cifra de pasada anterior, no revalidada) | CC0 por archivo (una muestra por API) | **Sí, con filtro por archivo**: solo CC0, CC BY o CC BY-SA. Palabras sueltas, útil para pares mínimos y acento |
| **Tatoeba** (por contribuyente) | Depende | CC BY 2.0 FR en la app | **Sí**, guardando autor e id |
| **Common Voice** | 10 clips en tu repositorio | La nota de licencias: **no publicar** (los términos de Mozilla prohíben redistribuir el conjunto) | **No**, salvo decisión escrita (ver sección 8) |

### 6.2 Límites de la app hoy

- **Tope de audio:** `pipeline/tts/generate.py:16-18`: 48 MB para A1, 50 MB para A2, 98 MB en total. Hoy el sintético pesa **73 MB** (`audio/tts/`). Quedan unos **25 MB**, es decir, unos **70 minutos** más de audio sintético a 48 kbps (cálculo propio) antes de tocar el tope. Los clips humanos (8,3 MB) no cuentan en ese tope.
- **Precache:** el precache de la app solo incluye `json`, `md`, `png` y similares (`vite.config.ts:33-36`), y el límite por archivo es de 6 MB. **Los mp3 no entran en el precache.** Se guardan en la caché `audio-v1` al reproducirlos la primera vez (`vite.config.ts:37-43`, estrategia `CacheFirst`). Sin conexión, solo suena el audio que ya se oyó alguna vez. Hay que probarlo en el iPhone.
- **Tamaño por minuto:** el sintético ronda los 48 kbps; el humano, 55 kbps (cálculos propios).
- **Límite de GitHub Pages:** el propio comentario del código dice 1 GB (no verificado en esta sesión).

### 6.3 Cómo servir audio largo sin inflar la instalación

1. **No meter audio en el precache.** Se mantiene como ahora: se descarga al usarse.
2. **Descargar por nivel o por módulo** (un paquete de audio por módulo) y guardarlo en caché al abrirlo, con aviso de tamaño antes de bajarlo.
3. **Bitrate de 48 a 64 kbps** para voz; es suficiente para escuchar. Formato mp3, el que la app ya usa.
4. **Fragmentos humanos** de M-AILABS de 5 a 15 segundos, escogidos a mano, en vez de los libros completos (9,5 GB).

---

## 7. Orden de construcción y cómo medir que mejora

Para cada paso: qué medir, con qué línea base, y qué se vigila para que no empeore otra cosa (tiempo, abandono).

**Paso 0. Sin código (hoy):**
- Decidir los 10 clips de Common Voice (sección 8).
- Grabarte tú (teléfono) una tarea oral y calificarla con la rúbrica del examen CILS (eficacia, morfosintaxis, léxico, pronunciación). Sirve de línea base personal.
- Hacer en casa el dictado de la prueba CILS A1 (audio medido de 18,4 min, con clave de respuestas y transcripción en `biblioteca/01-marco-y-examenes/modelos-de-examen/`). Es una medida externa, sin examinador.

**Paso 1. Medir Whisper (sin cambiar la app):**
- Ruta de prueba en el Worker (una función pequeña) que recibe base64 y devuelve texto. Probar con los 608 clips humanos, 60 sintéticos y 30 frases con errores a propósito (sección 5g).
- Medir: palabras acertadas (%), errores detectados (%), tiempo por clip.

**Paso 2. Escucha sin texto y dictado parcial (sin infraestructura):**
- Preguntas de comprensión en la Fluidez (d) y dictado con huecos (f).
- Medir: aciertos en las preguntas por pasada; aciertos en los huecos frente al dictado completo.
- Vigilar: tiempo del módulo y abandono.

**Paso 3. Recuerdo oral (a):**
- Medir: porcentaje de «Bien» en la primera y la última sesión, y la **prueba diferida** a 3 a 7 días (sin ver la frase antes). Kakitani et al. 2024 sugieren que el espaciado de 1 o 7 días funciona igual para fluidez oral (solo resumen).

**Paso 4. Medidor de pausas para el 4/3/2 (b), en el iPhone:**
- Prototipo de una página con el micrófono y el analizador de sonido. Probar primero que funciona en el iPhone.
- Medir: pausas por minuto y tiempo de habla en la ronda 1 y en la ronda 3. La fluidez sube si las pausas bajan sin que el ritmo se corte.
- Línea base: el mismo tema hablado tres veces, sin medidor.

**Paso 5. Palabras por minuto con Whisper (g), si el paso 1 pasa el criterio:**
- Medir palabras por minuto en las rondas del 4/3/2 y compararlas con las pausas del paso 4.
- Cambiar los textos de «Privacidad» antes de activarlo.

**Paso 6. Comparación con el modelo (c) y audio largo (e), y voces nuevas (h):**
- Solo después de los pasos anteriores, porque son los de más costo y menos evidencia.

**Criterio general:** una mejora solo se da por buena si sube una medida que tú puedes ver (aciertos, pausas, palabras por minuto, la rúbrica del examen) y no baja el uso (tiempo y abandono). Ningún paso puede marcarse como «mejor» solo porque suena bien: no hay nativo que lo confirme.

---

## 8. Decisiones que necesitan tu respuesta

1. **Common Voice (10 clips en `web/public/audio/human/cv_*`).** `licencias_y_habla_real.md` (A1) dice que los términos de Mozilla Data Collective prohíben «mirroring, duplicating or reproducing the Dataset» y «hosting ... on any platform other than the Platform»; la ficha de la versión 24.0 dice «CC0-1.0», pero también «re-host or re-share this dataset». **Tu respuesta registrada fue «Dejarlos y publicarlos».** Los commits `92285af` y `113d143` no están subidos (`reports/Mejoras app italiano contrastivo.md`, línea 7). Antes de subirlos conviene decidir de nuevo. No lo he cambiado.
2. **Texto de privacidad.** Cuando se active Whisper hay que cambiar «el audio no sale de tu teléfono» en `TalkRun.tsx:61` y en la nota de `recorder.ts`.
3. **Voz `serena` y su licencia.** La app la declara en `index.json` como CC BY 4.0, pero la nota de licencias no la confirma en la fuente primaria. Conviene leer la model card antes de publicar más clips.
4. **Preguntas de Piacere!.** La propia app dice que son CC BY-NC-SA (`InterviewRun.tsx:58`). Si se usan para entrenar una entrada de «hablar», hay que respetar la licencia SA.
5. **Cifra de horas del audio sintético.** Corregir «3,6 h» por «3,4 h» en el informe (medido).

---

## 9. Lo medido y lo supuesto

**Medido (con archivo):**
- 7.701 clips sintéticos (204 min, mediana 1,5 s, máximo 12 s); 608 clips humanos (20,0 min).
- 1.509 frases de lecturas con audio; 61,8 min; 47 textos con más de 30 s seguidos; máximo 70 s.
- 87 diálogos con dos voces (todos).
- 29 lecturas solo de escucha (13,6 min; máximo 54 s; 4 a 5 preguntas).
- 43 juegos de rol (447 turnos), 21 tareas (56 min planeados), 177 preguntas de voz (94 de IA).
- 26 pares mínimos y 20 palabras de acento.
- Audio de examen CILS: A1 18,4 min; A2 20,3 min; B2 39,1 min.
- Techo de habla: A1 mediana 4,7 min por módulo; A2 7,7 min.
- Código: no hay ruta de audio en el Worker; la Fluidez se completa con «Terminé» sin tiempo mínimo.

**Supuesto o no probado:**
- Que el alumno habla cuanto la app cuenta (no hay medición de habla real).
- Que `AnalyserNode` y el decodificado de audio funcionen en el iPhone.
- Que Whisper reconozca bien el italiano con acento hispano y que el esquema de tiempos por palabra esté disponible.
- Tamaños de audio y costos de Whisper (cálculos propios sobre cifras de otras notas).
- Que Chatterbox funcione en este Mac.
- Que el audio de la app se pueda usar sin conexión después de oírlo una vez.
- Todos los comportamientos «leídos en código» de la sección 3.3.
