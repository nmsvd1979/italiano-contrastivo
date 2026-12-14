# Biblioteca 06: cómo diseñan y enseñan las apps de idiomas

Estado: ronda 2 (investigación de UI/UX para la PWA). Fecha de la búsqueda: 2026-12-14. Descargas: 24 archivos de texto, markdown o PDF y 5 capturas (29 en total), unos 5 MB (la carpeta `biblioteca/` ya ocupaba 368 MB antes de esta ronda).

Leyenda de «Lectura»:
- **LEÍDO**: revisé el texto (en el PDF, en el JSON de Apple o en la página) más allá del resumen.
- **RESUMEN**: vi el resumen, la primera página o un resumen automático de la página (WebFetch). Los resúmenes automáticos pueden perder detalles: verificar antes de citar una cifra.
- **MEMORIA**: lo guardé o lo nombro, pero no lo leí en esta ronda. No lo uso como base de ninguna decisión sin leerlo antes.

Leyenda de «Calidad» (1-5): 5 = experimento o metaanálisis con datos claros e independientes; 4 = estudio con datos y método visibles, o guía oficial; 3 = caso, guía práctica o dato de empresa con método descrito; 2 = dato interno sin método publicado, opinión con datos o estudio muy pequeño; 1 = anécdota, marketing o contenido no verificado.

Leyenda de «Evidencia»: experimental, correlacional, cuasi-experimental, revisión, caso, opinión, dato interno (de la empresa, sin método publicado).

## Correcciones al encargo (importante)

Algunas citas del encargo no coinciden con las fuentes encontradas:
- **Vesselinov y Grego (2012)** evaluó **Duolingo**, no Babbel (8 semanas, 91,4 puntos de mejora media, 8,1 puntos por hora de estudio; el estudio se financió con Duolingo, con recogida de datos independiente según la fuente). Los mismos autores publicaron en **2016** el estudio de **Babbel** (ver fila de Babbel).
- **Loewen et al. (2019)** es un estudio de caso en **ReCALL 31(3)** con **9 participantes** aprendiendo turco en Duolingo durante un semestre. No es un metaanálisis.
- **Shortt et al.**: la revisión sistemática sobre la literatura de Duolingo (2012 a inicios de 2020) figura en las búsquedas con coautores que incluyen a Kuznetcova (no «Kuzmanović»). El año que aparece en las fuentes no es consistente (2021 en una cita, 2023 en otra). No pude abrir la revisión: no está en esta carpeta.
- **Stockwell (2016, ReCALL)** y **Burston (2015, LLT)**: no encontré esos artículos con esos datos. Burston 2015 en LLT es una reseña de libro. Burston y Giannakou (ReCALL 2022) sí existe: metaanálisis de estudios experimentales de MALL 1994-2019.
- **Godwin-Jones**: la columna LLT de 2019 trata de autonomía en aprendizaje informal, no de apps. La de apps móviles es de 2011 (no la descargué: el servidor devolvió HTML).
- **«Hancke»** no aparece. El artículo de Duolingo English Test en TACL 2020 es de **Settles, LaFlair y Hagiwara**.

## Archivos descargados

### investigacion-empresas/

| Archivo | Título | Autor / empresa / año | Tipo | URL | Evidencia | Decisión de UI/UX que informa | Calidad | Lectura |
|---|---|---|---|---|---|---|---|---|
| `settles-meeder_2016_half-life-regression.pdf` (+ `.txt`) | A Trainable Spaced Repetition Model for Language Learning (HLR) | Settles y Meeder, Duolingo / Uber ATC, ACL 2016 | paper | https://aclanthology.org/P16-1174 | experimental (datos de 13 M de sesiones según la fuente) | El repaso se programa cuando la probabilidad de recuerdo baja, no a intervalos fijos. Contexto para el modelo de recuerdo probabilístico; la app usa FSRS (ts-fsrs), no HLR. Licencia no verificada en la página (ACL suele usar CC BY; verificar) | 4 | RESUMEN (resumen y primera parte) |
| `yancey-settles_2020_sleeping-recovering-bandit-notificaciones.pdf` (+ `.txt`) | A Sleeping, Recovering Bandit Algorithm for Optimizing Recurring Notifications | Yancey y Settles, Duolingo, KDD 2020 | paper | https://research.duolingo.com/papers/yancey.kdd20.pdf | experimental (offline y online, datos de la empresa) | Las notificaciones se eligen por bandido: no se envía lo que no aplica y no se repite el mismo mensaje. Para una app personal: como máximo un recordatorio, opt-in, sin repetir. Copyright ACM | 4 | RESUMEN |
| `settles-laflair-hagiwara_2020_det-machine-learning-assessment.pdf` | Machine Learning–Driven Language Assessment | Settles, LaFlair y Hagiwara, TACL 2020 | paper | https://aclanthology.org/2020.tacl-1.17 | experimental/psicometría (más de 500.000 pares examinado-pregunta, según la fuente) | Poco directo para la UI. Sirve de referencia para cómo estimar dificultad sin pilotos, útil si se diseñan ítems nuevos | 4 | MEMORIA (no leído) |
| `duolingo-blog_how-we-learn-how-you-learn-hlr.md` | How we learn how you learn (blog de Duolingo sobre HLR) | Duolingo, 2024 | blog | https://blog.duolingo.com/how-we-learn-how-you-learn | dato interno (error medio 0,13 frente a Pimsleur, Leitner y regresión logística; A/B: +9,5 % práctica, +1,7 % lecciones) | Mostrar «palabras más débiles» y practicar primero las de menor recuerdo estimado. Sin método publicado en el blog | 2 | RESUMEN (resumen automático de WebFetch) |
| `duolingo-blog_ai-video-call-lily.md` | Video Call: cómo se diseña la conversación con IA | Duolingo, 2025 | blog | https://blog.duolingo.com/ai-and-video-call | opinión / diseño (sin métricas) | Estructura fija de la conversación: saludo, primera pregunta, intercambio, cierre. Generar la primera pregunta por separado. Si el alumno se confunde, reformular en vez de corregir en la llamada | 3 | RESUMEN (resumen automático) |
| Duolingo: streak research (sin archivo) | Duolingo's streak research | Duolingo blog, fecha no verificada | blog | https://blog.duolingo.com/duolingo-streak-research/ | dato interno (+1,7 % con la animación de hito; +0,38 % con dos congelaciones de racha; 3,6× completar curso con racha de 7 días en encuesta) | Ver hallazgo sobre rachas. Sin tamaños de muestra ni intervalos | 2 | RESUMEN (WebFetch) |
| Babbel: efficacy study (sin archivo) | The Babbel Efficacy Study | Vesselinov y Grego (CUNY) con Babbel, 2016 | comunicado de empresa sobre estudio | https://www.babbel.com/press/en-us/releases/2016-09-29-Efficacy_Study.html | experimental sin grupo control (391 alumnos, 2 meses, WebCAPE): 15 h para cubrir un semestre universitario | Dato útil de carga: un novato necesita unas 15 horas en dos meses. No dice quién financió ni si hubo conflicto. No separa la conversación | 2 | RESUMEN (WebFetch) |
| Duolingo: Vesselinov y Grego 2012 (sin archivo) | Estudio de eficacia de Duolingo (8 semanas) | Vesselinov y Grego, 2012 (financiado por Duolingo, según la fuente) | paper / informe | https://www.scribd.com/doc/295554832/DuolingoReport-Final (copia no oficial, no descargada) | experimental con grupo, financiado por la empresa | Ver «Hallazgos clave», punto 9. No descargué la copia no oficial por ser de dudosa procedencia | 3 | MEMORIA |
| Duolingo English Test technical manual (sin archivo) | Duolingo English Test: Technical Manual | Duolingo Research, 15 dic. 2023 | informe técnico | https://research.duolingo.com/ | dato interno (42 págs.) | No se descargó: fuera del foco de la UI | 3 | MEMORIA |

### investigacion-academica/

| Archivo | Título | Autor / año | Tipo | URL | Evidencia | Decisión de UI/UX que informa | Calidad | Lectura |
|---|---|---|---|---|---|---|---|---|
| `ngo-chen-lai_2024_asr-pronunciacion-metaanalisis.pdf` (+ `.txt`) | The effectiveness of automatic speech recognition in ESL/EFL pronunciation: A meta-analysis | Ngo, Chen y Lai, ReCALL 36(1), 2024 | metaanálisis | https://doi.org/10.1017/S0958344023000113 | metaanálisis (15 estudios, 38 tamaños de efecto, 2008-2021; g = 0,69) | Feedback explícito del reconocimiento de voz sobre segmentos (qué sonido falló), no solo dictado de vuelta. Efecto pequeño en entonación y acentos: no prometer corrección de prosodia. Estudios con herramientas de investigación, no apps comerciales | 4 | RESUMEN (resumen y moderadores, según búsqueda) |
| `mogavi-et-al_2022_gamification-misuse-duolingo.pdf` (+ `.txt`) | When Gamification Spoils Your Learning: A Qualitative Case Study of Gamification Misuse in a Language-Learning App | Mogavi et al., ACM L@S 2022 (arXiv:2203.16175) | estudio cualitativo | https://arxiv.org/abs/2203.16175 | cualitativo (análisis de foro de nueve años + 15 entrevistas) | Tres formas de uso desviado: competitividad, exceso de juego, rebaño. Diseñar para que el juego no tape el aprendizaje. Copyright ACM (uso personal) | 3 | RESUMEN |
| `peerj-cs-496_2021_mall-gamificacion-revision-sistematica.md` | Mobile-assisted and gamification-based language learning: a systematic literature review | PeerJ Computer Science 7:e496, 2021 (doi 10.7717/peerj-cs.496) | revisión sistemática | https://pmc.ncbi.nlm.nih.gov/articles/PMC8157183/ | revisión (más de 60 estudios primarios) | Mapa de qué se ha estudiado en MALL gamificada. Sirve para ver qué métodos y mediciones son habituales. Guardado desde la versión HTML (el PDF no bajó). Licencia no verificada | 3 | RESUMEN (resumen y método) |
| `fsrs-wiki_optimal-retention.md` | The Optimal Retention (wiki de FSRS) | open-spaced-repetition, GitHub | documentación técnica | https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-optimal-retention | teórica y de simulación (cita el paper de Ye et al. 2022) | Retención objetivo como ajuste del usuario: un solo control con explicación de compromiso entre repasos y olvido | 3 | MEMORIA (guardado, no leído) |

### guias-ux/

| Archivo | Título | Autor / año | Tipo | URL | Evidencia | Decisión de UI/UX que informa | Calidad | Lectura |
|---|---|---|---|---|---|---|---|---|
| `apple-hig-notifications.txt` | Notifications (Human Interface Guidelines) | Apple, vigente | guía | https://developer.apple.com/design/human-interface-guidelines/notifications | opinión de diseño (guía oficial) | «Evita enviar varias notificaciones por lo mismo»; no dar instrucciones en la notificación; un error va en alerta, no en notificación | 4 | LEÍDO (texto completo del JSON de Apple) |
| `apple-hig-onboarding.txt` | Onboarding (HIG) | Apple, vigente | guía | https://developer.apple.com/design/human-interface-guidelines/onboarding | opinión de diseño (guía oficial) | Enseñar con interacción; tips contextuales en vez de tutorial; tutorial opcional que se pueda saltar y no se repita. Ya lo aplica el plan de «Hoy» (cómo empezar solo en el primer uso) | 4 | LEÍDO |
| `apple-hig-feedback.txt` | Feedback (HIG) | Apple, vigente | guía | https://developer.apple.com/design/human-interface-guidelines/feedback | opinión de diseño (guía oficial) | Confirmar cada acción; el error dice qué pasó y qué hacer; el éxito, discreto; la retroalimentación no depende solo del color (color, texto, sonido, háptica) | 4 | LEÍDO |
| `apple-hig-typography.txt` | Typography (HIG) | Apple, vigente | guía | https://developer.apple.com/design/human-interface-guidelines/typography | opinión de diseño (guía oficial) | Tamaño mínimo iOS 11 pt; evitar pesos finos (Ultralight, Thin, Light); pocas tipografías; probar legibilidad en contextos reales | 4 | RESUMEN (lectura parcial del texto) |
| `apple-hig-accessibility.txt` | Accessibility (HIG) | Apple, vigente | guía | https://developer.apple.com/design/human-interface-guidelines/accessibility | opinión de diseño (guía oficial) | Permitir ampliar el texto al menos al 200 %; no depender de un único canal | 4 | RESUMEN (lectura parcial) |
| `duolingo-design-system_color.md` | Color (design.duolingo.com) | Duolingo, vigente | guía de sistema de diseño | https://design.duolingo.com/identity/color | opinión (documentación de marca) | Sistema de color de marca. No copiar verde ni tono de la marca: la app ya usa su paleta | 3 | RESUMEN (solo la sección leída) |
| `lawsofux-30-leyes.md` | Laws of UX (30 leyes) | Yablonski, lawsofux.com | recurso de referencia | https://lawsofux.com/ | opinión / heurística (no experimental en apps de idiomas) | Límite de opciones por pantalla (Hick, Miller 7±2). Bien para elegir cuántas respuestas mostrar; no sirve como evidencia de eficacia | 3 | RESUMEN (lista de 30 leyes vía WebFetch) |
| `nng_mobile-ux-limitaciones-fortalezas.md` | Mobile User Experience: Limitations and Strengths | Nielsen Norman Group | artículo | https://www.nngroup.com/articles/mobile-ux/ | opinión de expertos | Relevante para la pantalla pequeña; no leído en esta ronda | 3 | MEMORIA (guardado) |
| `w3c_wcag-2-2.md` | Web Content Accessibility Guidelines 2.2 | W3C, 2023 | norma | https://www.w3.org/TR/WCAG22/ | norma técnica | Contraste mínimo 4,5:1 para texto normal (1.4.3), tamaño de objetivo táctil (2.5.8, mínimo 24 px) y foco visible (2.4.7). Son criterios a comprobar en la app. No leído en esta ronda | 5 | MEMORIA (guardado) |

### estudios-de-caso/

| Archivo | Título | Autor / año | Tipo | URL | Evidencia | Decisión de UI/UX que informa | Calidad | Lectura |
|---|---|---|---|---|---|---|---|---|
| `duolingo-2017_streaks-loh-ab-tests.md` | Duolingo streaks: Streak Wager y Weekend Amulet (pruebas A/B) | Kai Herng Loh, equipo de crecimiento de Duolingo, 2017 | caso (blog) | https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals | dato interno (pruebas A/B sin tamaños de muestra ni p-valores) | El amuleto de fin de semana: +4 % de vuelta a una semana; la apuesta de racha: +14 % de retención al día 7 (no queda claro si es relativo). Ver hallazgo de rachas | 2 | RESUMEN (WebFetch; el archivo es la versión de markdown de la página, con ruido) |
| `lenny-newsletter_mazal_duolingo-reignited-growth.md` | How Duolingo reignited user growth | Jorge Mazal (ex director de producto de Duolingo), en Lenny's Newsletter | caso (entrevista/escrito) | https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth | dato interno, contado por un exejecutivo | Qué fracasó: un contador de «movimientos» al estilo de juego de tres en raya y un programa de referidos (+3 %). Qué funcionó: notificación de «guardar la racha», ligas (+17 % tiempo de aprendizaje, según la fuente) y disciplina de no aumentar la frecuencia de notificaciones | 3 | RESUMEN (WebFetch) |
| Duolingo capturas (sin archivo, ver `capturas/`) | Capturas de la App Store | Duolingo, vigente | captura | https://apps.apple.com/us/app/duolingo-language-lessons/id570060128 | — | Ver capturas | — | — |

### capturas/

Todas tomadas de la ficha oficial de Duolingo en la App Store de EE. UU. (iPhone 6.5 pulgadas, cuando se descargó). Son material de la empresa: uso solo como referencia personal, no para publicar.

| Archivo | Qué muestra | Flujo de la app que ilustra |
|---|---|---|
| `duolingo_ejercicio-ordenar-frase.jpg` | Traducir una frase armando fichas en orden, con barra de progreso y contador de energía | Ejercicio de ordenar (reorder) |
| `duolingo_conversacion-cafe.jpg` | Escena de café con personaje y burbuja de diálogo; botón «practice conversations» | Hablar: conversación guiada |
| `duolingo_ejercicio-hueco-musica.jpg` | Completar huecos en una partitura, con tarjetas de respuesta | Ejercicio de hueco (cloze) fuera del idioma |
| `duolingo_puzle-ajedrez.jpg` | Puzle de ajedrez con flecha y sugerencia del personaje | Juego extra (no ilustra un flujo de idioma) |
| `duolingo_racha-3-dias.jpg` | Racha de 3 días con semana marcada y botón «keep your daily streak» | Racha |

No conseguí capturas de onboarding, dictado, repaso ni progreso de Duolingo ni de otras apps. Están pendientes (ver fallos).

## Recomendado (de pago)

- **Nir Eyal, *Hooked* (2014)**: libro de referencia sobre «productos que crean hábito». Leer solo con la crítica al lado. La búsqueda encontró críticas éticas y ningún estudio controlado que valide el «modelo de enganche». Calidad 2. Uso recomendado: saber qué patrón evitar (recompensa variable que empuja a volver).
- **Adam Wathan y Steve Schoger, *Refactoring UI* (de pago)**: reglas prácticas de jerarquía visual y espaciado. La versión gratuita de sus lecciones sirve para el diseño de tarjetas y botones; el libro completo es de pago. Calidad 3 (opinión práctica, sin datos).
- **Jiang et al. 2021, *Foreign Language Annals*** (evaluación de cursos de Duolingo de nivel inicial): el texto completo es de pago; la copia del repositorio no bajó. El resumen es lo único que vi. Calidad 3, lectura RESUMEN.
- **Loewen et al. 2019, *ReCALL*** (estudio de caso con 9 participantes): artículo de pago en Cambridge. Vi el resumen vía WebFetch. Calidad 2 (muestra muy pequeña).

## Hallazgos clave

Evidencia = dato medido (experimental, correlacional o metaanálisis). Opinión = guía, experiencia o caso sin datos. «Dato interno» = cifra de la empresa sin método publicado.

1. **Notificaciones (evidencia de empresa, experimental):** Duolingo optimiza recordatorios con un bandido que no envía lo que no es elegible y evita repetir el mismo mensaje. Apple lo recomienda en la misma línea («evita enviar varias notificaciones por lo mismo»). Para la app: como máximo un recordatorio, opt-in, sin repetir. *Nota: en iPhone, las notificaciones web de una PWA dependen de instalarla en pantalla de inicio; verificarlo antes de prometer.*
2. **Repaso espaciado (experimental, empresa y académico):** el modelo HLR de Settles y Meeder (2016) predice la probabilidad de recuerdo a partir del historial; el blog de Duolingo reporta un error medio de 0,13, más bajo que Pimsleur, Leitner y regresión logística (dato interno). La app usa FSRS, un modelo de la misma familia (estima la probabilidad de recuerdo), aunque no es HLR. Recomendación: mantener FSRS y no crear un planificador propio.
3. **Rachas: la protección es lo que hace que funcionen (dato interno):** las pruebas de Duolingo muestran mejoras pequeñas con el amuleto de fin de semana (+4 % de vuelta) y con la congelación de racha (+0,38 % de usuarios activos diarios). Duolingo reconoce que los alumnos que «atracan» lecciones abandonan más, así que la pausa ayuda a largo plazo (opinión de la empresa con datos internos).
4. **Rachas que castigan (patrón dudoso):** el propio blog describe que muchos alumnos «son muy reacios a perder» su racha, y que perderla «puede ser muy desalentador». Ese es el riesgo que el proyecto ya evita (racha rota sin castigo). Recomendación: si hay racha, que se pueda pausar; nunca un mensaje de culpa.
5. **Gamificación: efecto pequeño (metaanálisis, datos de otros campos):** un metaanálisis de 2023 con unas 2.500 personas en 35 intervenciones da g = 0,257 a favor de la gamificación frente a no usarla, centrado en motivación intrínseca (dato de búsqueda, no leído). La revisión PeerJ 2021 indica que los efectos sobre motivación son menos estables que sobre cognición. Conclusión: la gamificación ayuda poco; no debe sustituir al contenido.
6. **Gamificación que tapa el aprendizaje (cualitativo):** Mogavi et al. (2022) identifican tres usos desviados en Duolingo: competitividad, exceso de juego y «rebaño» (seguir a la masa). El remedio es que el juego no reemplace la práctica. Para la app: no hay ligas ni tablas de posiciones.
7. **Lo que Duolingo probó y falló (dato interno, contado por un exejecutivo):** un contador de «movimientos» de estilo juego no mejoró la retención; un programa de referidos añadió solo ~3 % de usuarios nuevos. Lección: un mecanismo que funciona en otro producto no se traslada sin probar.
8. **Feedback inmediato y específico (opinión de guía oficial):** Apple pide confirmar cada acción, decir qué salió mal y qué hacer («No se pudo guardar. Revisa la conexión y vuelve a intentar»), y reservar las alertas para lo que requiere decisión. Aplica a «Dijiste / Se dice»: el porqué debe ir en una línea, sin modal.
9. **Evidencia de eficacia de apps (dato de empresa y estudios pequeños):** Loewen et al. (2019, 9 alumnos) hallaron correlación positiva y moderada entre tiempo en la app y aprendizaje. Jiang et al. (2021, con autores de Duolingo) encontraron comprensión lectora (nivel intermedio bajo) y auditiva (novato alto) comparables con universitarios de cuarto semestre; una revisión posterior advierte que muchos estudios de apps muestran ganancias auditivas pequeñas o nulas. Babbel (2016) dice que un novato necesita unas 15 horas en dos meses (sin grupo control). **Conclusión: las apps ayudan a leer y a reconocer vocabulario; para hablar y escribir hay poca evidencia, por eso la app necesita Salida y Textos reales.**
10. **Reconocimiento de voz para pronunciación (metaanálisis 2024, experimental):** Ngo et al. (ReCALL 2024) hallan g = 0,69 con reconocimiento de voz (15 estudios). El feedback explícito supera al indirecto (dictado de vuelta). El efecto es grande en segmentos y pequeño en entonación y acento. Recomendación: que el feedback diga qué sonido falló; no prometer corregir la prosodia.
11. **Conversación con IA (opinión de la empresa, sin métricas):** Duolingo fija la estructura de la llamada (saludo, primera pregunta, intercambio, cierre), genera la primera pregunta por separado y, si el alumno se confunde, reformula en vez de corregir. Para la app personal: un guion fijo con pasos y un repaso después es más seguro que un modelo libre, y no requiere servidor.
12. **Textos reales y contexto (opinión y revisión):** las capturas de Duolingo muestran frases cortas de la vida cotidiana (un café); la app ya tiene textos reales de la Biblioteca, que es un enfoque distinto. Coincide con la lectura extensiva (ERF, metaanálisis de Jeon y Day 2015, ver biblioteca 03).
13. **Onboarding breve y opcional (opinión de guía oficial):** Apple recomienda enseñar con la propia tarea, tips contextuales, y que el tutorial se pueda saltar y no se repita. Coincide con el plan de «Hoy» en la especificación de rediseño.
14. **Tipografía para leer (opinión de guía oficial):** tamaño mínimo 11 pt en iOS; evitar pesos finos (Ultralight, Thin, Light); no usar más de una o dos tipografías. Para la app: el serif del italiano debe ir en peso regular o más, y el texto de corrección no debe bajar de ese tamaño.
15. **Color no basta (opinión de guía oficial y norma):** Apple dice que el feedback debe combinar color, texto y háptica. WCAG pide, según mi memoria del criterio 1.4.3, 4,5:1 de contraste para texto normal (verificar en `w3c_wcag-2-2.md`, no leído). Para la app: «Correcto / Revisar» con texto además del verde y el rojo.
16. **Mascota y notificaciones con culpa (patrón dudoso):** el búho de Duolingo tiene reputación de retener, pero las cifras que circulan no tienen fuente primaria (blogs y LinkedIn). Evitar mensajes de culpa de la mascota y los «te echamos de menos».
17. **Hooked y «hábitos» (patrón dudoso, opinión):** el modelo de Eyal se critica por sus bases (la dopamina y la recompensa variable no están probadas en el contexto del aprendizaje) y por sus implicaciones éticas. Tiny Habits de Fogg tiene una idea útil (pasos pequeños, anclar a una rutina), pero su página no cita evidencia. Ambos son opinión: úsalos como ideas, no como garantía. La referencia de 15 minutos diarios de la app es coherente con el enfoque de pasos pequeños.
18. **Qué conviene a una app personal sin servidor:** (a) medir «sé hacer» y minutos reales, no DAU ni rachas; (b) una sola acción principal por pantalla; (c) cero ligas, tablas de posiciones y notificaciones repetidas; (d) pausa de racha si se usa; (e) feedback específico en el mismo lugar del error; (f) reconocimiento de voz solo para segmentos. Ninguna de estas cosas requiere servidor.

## Fallos y pendientes

- **No encontrado:** el artículo de Growth.Design sobre Duolingo; el artículo de NN/g sobre gamificación (la búsqueda no lo devolvió); el repositorio `srs-benchmark` (no lo localicé); el artículo de Ye et al. 2022 en PDF libre (solo la wiki y la búsqueda); las pruebas de Shortt (año y revista no confirmados); las capturas de onboarding, dictado, repaso y progreso de Duolingo y de las demás apps (solo se bajaron cinco de la ficha de la App Store).
- **Bloqueado:** el PDF de la revisión PeerJ (el servidor devolvió HTML; guardé la versión HTML en markdown); el PDF de Jiang 2021 (copia del repositorio devolvió 5 KB de HTML); el PDF de Godwin-Jones 2011 (HTML); el texto completo de Loewen 2019 y Jiang 2021 (de pago).
- **Apple HIG:** las páginas HTML de la guía vienen vacías (solo el título). Obtuve el texto desde el endpoint de datos (`developer.apple.com/tutorials/data/design/human-interface-guidelines/<página>.json`). Notificaciones, onboarding y feedback se leyeron completos; tipografía y accesibilidad, en parte.
- **Sin investigar:** Material Design (Google), Busuu más allá de su blog, Memrise, Clozemaster, LingQ, Lingvist, Mondly, Language Reactor, Anki (manual), Speak (solo reseñas de ELSA). De Memrise, Clozemaster y LingQ solo hay páginas de la tienda y reseñas de usuarios; de Busuu, su blog (estudio de 2021 con 113 alumnos y clases en vivo, no aísla la corrección entre pares). Ninguno tiene investigación revisada por pares sobre su diseño.
- **Corrección del encargo:** ver la sección «Correcciones al encargo».
- **Licencias por verificar:** ACL (Settles 2016 y 2020), TACL (CC BY, verificar en la página del artículo), PeerJ CS (CC BY, verificar), Lawsofux (verificar), wiki de FSRS (verificar la licencia del repositorio), Apple HIG (copyright de Apple, copia para uso personal), NN/g (copyright), ACM (Mogavi, copia de arXiv: uso personal).
- **Lo que no comprobé:** no abrí las cifras de Settles 2016 en el texto completo (solo la introducción); las cifras de HLR que cito (error de 45 % o más) vienen del resumen de búsqueda, no de la tabla del paper. Comprobar antes de citarlas.

## Ronda 2b (2026-12-14, tarde)

Ampliación pedida por el coordinador. Lo anterior no se modifica. Presupuesto usado: unos 1,2 MB nuevos (carpeta total 6,2 MB, 38 archivos sin contar este índice). Scripts en `/private/tmp/claude-502/s/155679151161/scratchpad/r2-f/2b/`.

### Nuevo en esta ronda

| Archivo | Título | Autor / empresa / año | Tipo | URL | Evidencia | Decisión de UI/UX que informa | Calidad | Lectura |
|---|---|---|---|---|---|---|---|---|
| `investigacion-academica/srs-benchmark_readme.md` | srs-benchmark (README) | open-spaced-repetition, GitHub | repositorio / benchmark | https://github.com/open-spaced-repetition/srs-benchmark | comparación empírica de algoritmos (datos de usuarios de Anki) | Comparar FSRS con SM-2 y otros con datos reales antes de cambiar el planificador | 4 | RESUMEN (solo README; la tabla de resultados no la leí) |
| `investigacion-empresas/ts-fsrs_readme.md` | ts-fsrs (README) | open-spaced-repetition, GitHub | documentación de librería | https://github.com/open-spaced-repetition/ts-fsrs | técnica | Librería que usa la app: confirmar parámetros y uso de la API | 4 | MEMORIA (guardado, no leído) |
| `investigacion-academica/fsrs-wiki_the-algorithm.md` | The Algorithm (wiki de FSRS) | open-spaced-repetition, GitHub | documentación técnica | https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm | técnica y de simulación | Explica los parámetros de memoria (estabilidad, dificultad) que la app muestra o usa | 4 | MEMORIA (guardado, no leído) |
| `guias-ux/anki-manual_cards-y-revisado.md` | Anki Manual: Getting Started (cards, card states, decks, notes, card types) | Damien Elmes y equipo Anki, docs.ankiweb.net | manual | https://docs.ankiweb.net/getting-started.html | documentación de producto | Diseño de tarjetas: separar nota, tarjeta y tipo de tarjeta; estados de tarjeta (nueva, aprendiendo, repaso). Sirve de modelo de datos | 4 | RESUMEN (sección de conceptos clave; el manual completo no se bajó) |
| `guias-ux/supermemo_20-reglas-formulacion.txt` | 20 rules of knowledge formulation | Piotr Woźniak, SuperMemo, 1999 (wiki supermemo.guru) | regla de diseño de contenido | https://supermemo.guru/wiki/20_rules_of_formulating_knowledge | opinión del autor (sin estudio) | Preguntas simples, una idea por tarjeta, evitar listas; cloze deletion como forma rápida y mnemónica. Justifica no pedir enumeraciones en una sola tarjeta | 3 | LEÍDO (resumen de las 11 reglas listadas en la página) |
| `capturas/babbel_dialogos-reales.jpg` | Pantalla «Real-life dialogues» | Babbel, ficha oficial de la App Store | captura | https://apps.apple.com/app/id829587759 | — | Diálogo de la vida real con frase en español, traducción y micrófono. Ilustra la fase de hablar | — | — |
| `capturas/memrise_pronunciacion-decir-como-ellos.png` | «Say it just like they do» (modo pronunciación) | Memrise, ficha oficial de la App Store | captura | https://apps.apple.com/app/id635966718 | — | Repetir una frase tras un vídeo de nativo y grabar con una sola pulsación. Ilustra la fase de pronunciación | — | — |
| `capturas/anki-ios_sincronizar-mazos.png` | «Sync across all your devices» (lista de mazos) | AnkiMobile, ficha oficial de la App Store | captura | https://apps.apple.com/app/id373493387 | — | Lista de mazos con contadores «nuevas / aprendiendo / para repasar». Ilustra el repaso | — | — |

Notas sobre las capturas: son de la ficha oficial de cada app (EE. UU.) y se guardaron solo para referencia personal. Las de Busuu, Clozemaster, LingQ, ELSA, Mondly y Lingvist no se consiguieron: los identificadores que usé no devolvieron la ficha (página vacía o sin capturas en la respuesta).

### Lo que no se consiguió en esta ronda (pendiente)

- **Memrise, Clozemaster, LingQ, Busuu, Lingvist, Mondly, Language Reactor, Speak, ELSA:** no se hizo investigación nueva. Solo hay fichas de la tienda y reseñas en la ronda 2 anterior. Falta leer el blog de didáctica de cada una y buscar estudios de eficacia (Busuu tiene estudios de su propia cuenta; ver ronda 2).
- **Babbel, blog de didáctica:** no se leyó. El estudio de 2016 ya está resumido en la ronda 2 (sin grupo de control).
- **Pimsleur y Rosetta Stone:** no se buscaron los principios publicados (intervalos graduados de Pimsleur; inmersión de Rosetta).
- **Anki, manual completo:** solo se bajó la sección de conceptos clave; faltan las secciones de revisión y de notas.
- **Wiki de FSRS, comparación con SM-2:** el artículo de Ye et al. 2022 en PDF libre no apareció. La wiki de algoritmo está guardada; la comparación con SM-2 no se leyó.
- **Growth.Design:** no lo encontré pese a dos búsquedas. Hay fuentes secundarias (Lenny's Newsletter, ya en la ronda 2).
- **Material Design 3:** una lectura de la página de estados falló por un corte de red. Sin resultados.
- **Refactoring UI gratuito:** la página solo ofrece «dos capítulos gratis» sin nombre; el resto es de pago (99 y 149 USD). Se registró como recomendado de pago.
- **PWA en iOS (audio, micrófono, web push desde 16.4, instalación):** la página del blog de WebKit no trae esas entradas. Falta leer la documentación de Apple sobre web push y los requisitos de instalación en pantalla de inicio. Este punto sigue abierto y es importante para la app.
- **NN/g mobile (leído):** Budiu, 19 de abril de 2015, «Mobile User Experience: Limitations and Strengths». Puntos útiles: pantalla pequeña (menos contenido visible, más memoria de trabajo); las tareas móviles deben ser autosuficientes; guardar el estado para reanudar tras interrupciones; objetivos táctiles más grandes y deshacer fácil por toques accidentales; conexión variable; usar cámara, GPS y notificaciones en vez de teclear.
- **Gamificación en educación (Sailer & Homner 2020):** el PDF de Augsburg devolvió HTML y no se guardó. Búsqueda: Springer y el repositorio de Augsburg. Pendiente.
- **Loewen 2020 y Shortt 2023 en versión de autor u OA:** no encontrados. Loewen 2019 sigue solo en resumen.
- **Self-Determination Theory en apps (Ryan & Deci, Rigby), dark patterns en apps educativas, feedback inmediato frente a diferido, dictado y escritura con corrección automática, conversación con IA y «desirable difficulties» en UI:** no se investigaron en esta ronda.
- **Capturas de onboarding, repaso y progreso de Duolingo:** no conseguidas. Las de Busuu, Clozemaster, LingQ, ELSA, Mondly y Lingvist: no conseguidas.

### Hallazgos nuevos (breves)

- **Mobile (NN/g, 2015):** la pantalla pequeña limita la memoria de trabajo; en la app, dejar una acción principal visible y el estado guardado al cerrar.
- **Contenido de tarjetas (SuperMemo, 1999, opinión):** una idea por tarjeta y no enumeraciones; cloze deletion para memorizar rápido. Coincide con el contraste ES→IT en tarjetas pequeñas.
- **Anki (manual):** separar nota, tarjeta y estado facilita la revisión y el informe de progreso; la app ya tiene un modelo parecido (tarjetas FSRS).
- **Babbel (captura):** la fase de hablar usa diálogos cortos con micrófono; la app ya tiene Salida con juegos de rol.
- **Memrise (captura):** la pronunciación se practica imitando a un nativo y grabando con una pulsación; esta es una idea que la app no tiene en el ejercicio de hablar.

## Ronda 2c (2026-12-14)

Ampliación pedida para tapar los huecos de la ronda 2 y 2b, en este orden: (1) PWA en iOS, (2) investigación académica de acceso abierto, (3) métodos publicados de apps, (4) UX, (5) capturas oficiales. Lo anterior no se modifica. Presupuesto de esta ronda: unos 19 MB nuevos (carpeta total unos 25 MB). Scripts y textos intermedios en `/private/tmp/claude-502/s/155679151161/scratchpad/r2-f2/` (no forman parte de la biblioteca).

Leyendas: igual que en la ronda 2. Para las fuentes de Apple/WebKit, «LEÍDO» significa que revisé el texto de la página (no el resumen de búsqueda). Donde una frase viene solo de un resumen de búsqueda, lo digo en la fila.

### Nuevo en esta ronda

**Bloque 1: PWA en iOS (plataforma-ios/).** Fuentes primarias del fabricante y pruebas de terceros.

| Archivo | Título | Autor / empresa / año | Tipo | URL | Evidencia | Decisión de UI/UX que informa | Calidad | Lectura |
|---|---|---|---|---|---|---|---|---|
| `plataforma-ios/webkit_web-push-ios-ipados_2023.md` | Web Push for Web Apps on iOS and iPadOS | Brady Eidson y Jen Simmons, WebKit, 16 feb 2023 | documentación oficial (fabricante) | https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/ | sin datos; describe la función | Push, badge y Focus solo en la app instalada en pantalla de inicio; el permiso debe seguir a un toque del usuario | 4 | LEÍDO (texto completo) |
| `plataforma-ios/webkit_updates-storage-policy_2023.md` | Updates to Storage Policy | Sihui Liu, WebKit, 10 ago 2023 | documentación oficial | https://webkit.org/blog/14403/updates-to-storage-policy/ | sin datos | Cuotas: app de pantalla de inicio con la misma cuota que el navegador; `persist()` se concede por heurística (p. ej., abrir como app de inicio); los datos pueden desalojarse si no se pide persistencia | 4 | LEÍDO (texto completo) |
| `plataforma-ios/webkit_tracking-prevention_itp.md` | Tracking Prevention (ITP) | WebKit, vigente (fecha no visible en la copia) | documentación oficial | https://webkit.org/tracking-prevention/ | sin datos | Tope de 7 días sin interacción para IndexedDB, LocalStorage, Service Worker y otros almacenes escritos por script; la app de pantalla de inicio queda fuera de ese borrado | 4 | LEÍDO (sección de ITP y de app de inicio) |
| `plataforma-ios/webkit_cname-cloaking-home-screen.md` | CNAME Cloaking and Bounce Tracking Defense (sección «Home Screen Web Application Domain Exempt From ITP») | WebKit, post 11338 (2020) | documentación oficial | https://webkit.org/blog/11338/cname-cloaking-and-web-privacy/ | sin datos | Exención explícita del dominio de la app instalada; sus datos están aislados de Safari (los datos de la pestaña de Safari no son los de la app) | 4 | LEÍDO (sección) |
| `plataforma-ios/webkit_meet-declarative-web-push_2025.md` | Meet Declarative Web Push | Brady Eidson, WebKit, 27 mar 2025 | documentación oficial | https://webkit.org/blog/16535/meet-declarative-web-push/ | sin datos | Push declarativo (iOS 18.4, sin service worker); WebKit exige que cada push muestre una notificación visible (no hay push silencioso) | 4 | LEÍDO (contexto y reto del push silencioso; el apartado de implementación no lo leí) |
| `plataforma-ios/firt_ios-pwa-compatibility_2026.md` | iOS PWA Compatibility (nota viva, última actualización 13 oct 2026) | Maximiliano Firtman | tabla de compatibilidad (pruebas propias del autor) | https://firt.dev/notes/pwa-ios/ | pruebas del autor, no sistemáticas | Tablas de qué funciona, desde qué versión, y si exige app instalada. Es la mejor vista de conjunto; ver «Hallazgos clave 2c» | 4 | LEÍDO (tablas completas) |
| `plataforma-ios/webkit-bug-225298_speechrecognition-home-screen.md` | WebKit Bugzilla 225298: SpeechRecognition en web apps y SafariViewController | WebKit (ingeniera Sihui Liu, comentario de 4 may 2021) | registro de error del fabricante | https://bugs.webkit.org/show_bug.cgi?id=225298 | comentario del fabricante; sin datos | Dictado con la API del navegador no disponible en la app instalada «por ahora». Estado: RESOLVED, resolución LATER (la copia tiene comentarios hasta marzo 2025) | 4 | LEÍDO (comentarios 2–15) |
| `plataforma-ios/webkit_auto-play-policy-macos_2017.md` | Auto-Play Policy Changes for macOS | Kevin Decker, WebKit, 8 jun 2017 | documentación oficial (Mac) | https://webkit.org/blog/7734/auto-play-policy-changes-for-macos/ | sin datos | Es política de Mac. La regla de iOS (audio solo tras gesto del usuario) no aparece en el texto; la tomo de MDN y de reportes de error | 3 | RESUMEN (texto leído; no contiene la regla de iOS) |
| `plataforma-ios/caniuse_speech-recognition-data.json` | Speech Recognition API (datos de Can I Use) | caniuse (repositorio de datos), vigente | base de compatibilidad | https://caniuse.com/speech-recognition | — | Safari iOS: soporte parcial desde 14.5, con prefijo `webkitSpeechRecognition`; nota 4: Siri debe estar activado y no está disponible en SafariViewController. La nota no menciona web apps de pantalla de inicio | 4 | LEÍDO (notas y filas de iOS) |
| `plataforma-ios/mdn_autoplay-guide.md` | Autoplay guide for media and Web Audio APIs | MDN (Mozilla), vigente | documentación técnica | https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay | — | Audio solo tras interacción del usuario (clic, toque o tecla) o si el sitio está en lista permitida | 4 | LEÍDO (sección general) |
| `plataforma-ios/mdn_speechrecognition.md` y `mdn_webspeech-api-guide.md` | SpeechRecognition y Using the Web Speech API | MDN, vigente | documentación técnica | https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition | — | Algunos navegadores envían el audio a un servicio en servidor (sin conexión no funciona); `processLocally` pide reconocimiento en el dispositivo | 4 | LEÍDO (parcial) |
| `plataforma-ios/mdn_badging-api.md` y `mdn_storagemanager-persist.md` | Badging API; StorageManager: persist() | MDN, vigente | documentación técnica | https://developer.mozilla.org/en-US/docs/Web/API/Badging_API | — | Badge solo en app instalada; pedir persistencia con `navigator.storage.persist()` | 4 | LEÍDO |

Las páginas de Apple (developer.apple.com) y la de Web Push de Apple no se pudieron leer: la copia es una página con JavaScript sin texto. El resumen de búsqueda sí la describe; no la uso como fuente de ninguna cifra. Los documentos de Apple sobre HIG de ronda 2 siguen siendo la referencia de UI.

**Bloque 2: investigación académica de acceso abierto (investigacion-academica/).** Los PDF llevan su `.txt` de `pdftotext -layout` cuando el texto es legible.

| Archivo | Título | Autor / año | Tipo | URL | Evidencia | Decisión de UI/UX que informa | Calidad | Lectura |
|---|---|---|---|---|---|---|---|---|
| `investigacion-academica/sailer-homner_2020_gamification-meta-cc-by.pdf` (+ `.txt`) | The gamification of learning: a meta-analysis | Sailer y Homner, Educational Psychology Review 32(1), 2020 (CC BY 4.0) | metaanálisis | https://doi.org/10.1007/s10648-019-09498-w | experimental (metaanálisis) | Efectos pequeños y positivos: cognitivos g = 0,49 (k = 19), motivacionales g = 0,36 (k = 16) y conductuales g = 0,25 (k = 9); los motivacionales son menos estables. La gamificación ayuda poco y no sustituye al contenido. **Corrige la ronda 2** (ver abajo) | 5 | RESUMEN (resumen y resultados; no leí el texto completo) |
| `investigacion-academica/wisniewski-zierer-hattie_2020_feedback-meta-cc-by.pdf` (+ `.txt`) | The Power of Feedback Revisited: a meta-analysis of educational feedback research | Wisniewski, Zierer y Hattie, Frontiers in Psychology, 2020 (CC BY) | metaanálisis (435 estudios, k = 994) | https://doi.org/10.3389/fpsyg.2019.03087 | experimental (metaanálisis) | Efecto medio del feedback d = 0,48, con heterogeneidad alta (I² de 83 % en las tablas). Pesa más el contenido informativo del feedback que su forma; el efecto es mayor en lo cognitivo y motor que en lo motivacional | 5 | RESUMEN (resumen y tabla de heterogeneidad) |
| `investigacion-academica/fleckenstein-liebenow-meyer_2023_automated-feedback-writing-meta-oa.pdf` (+ `.txt`) | Automated feedback and writing: a multi-level meta-analysis of effects on students' performance | Fleckenstein, Liebenow y Meyer, Frontiers in Artificial Intelligence, 2023 (open access) | metaanálisis multinivel (k = 84, N = 2.828, 20 estudios) | https://doi.org/10.3389/frai.2023.1162454 | experimental y cuasi experimental | Retroalimentación automática de escritura: g = 0,55. Heterogeneidad significativa: no tratar «corrección automática» como una sola cosa. Coherente con las capas de corrección de la app | 4 | RESUMEN (resumen y resultado principal) |
| `investigacion-academica/hou-min_2025_dialogue-chatbot-speaking-meta-oa.pdf` (+ `.txt`) | Dialogue-based CALL systems for L2 speaking development: a three-level meta-analysis | Hou y Min, ReCALL, 2025 (open access, CC BY; hay addendum de corrección de autoría) | metaanálisis (16 estudios, 89 tamaños de efecto) | https://doi.org/10.1017/S0958344025100268 | experimental (metaanálisis) | Sistemas de diálogo: g = 0,61 en habla. Moderadores significativos: tipo de sistema, restricción de significado y modalidad. Apoya la Salida hablada con guion y pasos; no prueba apps comerciales concretas | 4 | RESUMEN (resumen y resultado principal) |
| `investigacion-academica/ryan-rigby-przybylski_2006_motivational-pull-games-sdt.pdf` (+ `.txt`) | The Motivational Pull of Video Games: A Self-Determination Theory Approach | Ryan, Rigby y Przybylski, Motivation and Emotion 30, 2006 | experimental (4 estudios) | https://doi.org/10.1007/s11031-006-9051-8 | experimental (jugadores de videojuegos) | Autonomía, competencia y relación explican el atractivo de un juego; «no todos los juegos son iguales». Criterio de diseño (elección, progreso visible, vínculo), no prueba en apps de idiomas. Copia de la universidad con copyright de Springer: solo uso personal | 4 | RESUMEN (resumen y comunicado; no leí el texto completo) |
| `investigacion-academica/bjork-bjork_2011_desirable-difficulties-capitulo.pdf` (+ `.txt`) | Making Things Hard on Yourself, But in a Good Way: Creating Desirable Difficulties to Enhance Learning | Elizabeth y Robert Bjork, en Roediger et al. (eds.), Psychology and the Real World, 2011 | capítulo divulgativo | https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf | teórica | Dificultad «deseable» = la que activa codificación y recuperación (espaciado, intercalado, pruebas en vez de releer); se vuelve «indeseable» si el alumno no tiene la base para responderla | 3 | RESUMEN (fragmento central) |
| `investigacion-academica/krahl-et-al_2025_deceptive-designs-children-apps-preprint.pdf` (+ `.txt`) | Playful but Persuasive: Deceptive Designs and Advertising Strategies in Popular Mobile Apps for Children | Krahl, Hartwig, Fischer, Nikolakopoulou y Pires Cabritas, arXiv:2512.17819 (dic 2025) | preprint, no revisado por pares | https://arxiv.org/abs/2512.17819 | análisis de contenido (20 apps infantiles gratuitas) | Las 20 apps tenían patrones engañosos (116 casos; mediana 5,5 por app). No son apps de idiomas. Sirve como lista de patrones que la app no debe usar | 3 | RESUMEN (resumen y tabla 2) |

**Bloque 3: métodos publicados de apps (estudios-de-caso/).** Son páginas oficiales de las empresas: dato de empresa, no evidencia independiente.

| Archivo | Título | Autor / empresa / año | Tipo | URL | Evidencia | Decisión de UI/UX que informa | Calidad | Lectura |
|---|---|---|---|---|---|---|---|---|
| `estudios-de-caso/rosetta_dynamic-immersion.md` | Dynamic Immersion (página oficial) | Rosetta Stone, vigente | página de la empresa | https://www.rosettastone.com/features/dynamic-immersion | dato de empresa | Sin traducción; imagen + audio nativo. Las frases sobre el reconocimiento «TruAccent» y el «Milestone» (conversación con audio pregrabado) vienen del resumen de búsqueda, no de la copia | 2 | RESUMEN |
| `estudios-de-caso/babbel_how-babbel-works.md` y `babbel_the-babbel-method.md` | Cómo funciona; The Babbel Method (páginas oficiales) | Babbel, vigente | página de la empresa | https://www.babbel.com/how-babbel-works | dato de empresa | Repaso espaciado con modos (tarjetas, escucha, habla, escritura); reconocimiento de voz en cada lección; lecciones de unos 6 minutos; se reinsertan los errores | 2 | LEÍDO (texto de la página) |
| `estudios-de-caso/clozemaster_blog-cloze-repaso.md` | How Clozemaster Is Using Cloze Testing and Spaced Repetition | Jonathan Jenkins, blog de Clozemaster, 17 oct 2017 | blog de la empresa | https://www.clozemaster.com/blog/how-clozemaster-is-using-cloze-testing-and-spaced-repetition-to-make-language-learning-faster-and-more-effective | opinión de empresa; cita a Nation y Webb (no verificado) | Hueco en la palabra menos frecuente de la frase; frases de Tatoeba; según el resumen de búsqueda, se repite al día siguiente. Las reseñas describen otra regla de «dominio» (cuatro aciertos seguidos): la regla cambió o no es la del blog | 2 | LEÍDO (texto) |
| `estudios-de-caso/lingq_how-to-use.md` | How to use LingQ | LingQ, guía oficial | guía de la empresa | https://www.lingq.com/how-to-use-lingq | opinión de empresa | Inmersión desde el día 1: leer y escuchar contenido real; las palabras nuevas se guardan para repasar; hablar con tutor al final | 2 | LEÍDO (página corta) |
| `estudios-de-caso/elsa_efficacy-vendor.md` | Efficacy (página de ELSA) | ELSA, vigente | página de la empresa | https://elsaspeak.com/en/efficacy | dato interno sin método | Afirma 93,88 % de acuerdo con evaluadores humanos (±1 banda CEFR) sin método publicado. No usar como prueba de precisión | 2 | LEÍDO (página); la reseña crítica viene del resumen de búsqueda |
| `estudios-de-caso/speak_get-started.md` | Speak: inicio | Speak, vigente | página de la empresa | https://www.speak.com/us/getstarted | marketing | Conversación con IA desde el principio. El ciclo «aprender, practicar, aplicar» viene del resumen de búsqueda | 1 | LEÍDO (poco contenido) |
| `estudios-de-caso/memrise_the-memrise-story.md` | The Memrise story | Memrise, blog oficial | blog de la empresa | https://www.memrise.com/blog/the-memrise-story | opinión | Vídeos de nativos y «inmersión» como enfoque; un bot para conversar | 2 | LEÍDO (parcial) |

Sin archivo (solo resumen de búsqueda, sin evidencia independiente): **Busuu** (estudio de su propia cuenta; ver ronda 2), **Lingvist** (dice que programa repasos hacia el 80 % de recuerdo; sin paper sobre su algoritmo; el paper encontrado es de otro sistema, AISLE), **Memrise** (Learn, Immerse, Communicate según su blog; las reseñas dicen que no tiene gramática ni escritura). **Pimsleur, 1967**: «A Memory Schedule», Modern Language Journal 51(2): 73–75 (DOI 10.2307/321812). Hay una copia escaneada en typeset.io, con OCR parcial; no la descargué (no tengo confirmada su licencia). Por ahora solo se cita el intervalo graduado.

**Bloque 4: UX (guias-ux/).** Artículos de Nielsen Norman Group leídos en texto completo.

| Archivo | Título | Autor / año | Tipo | URL | Evidencia | Decisión de UI/UX que informa | Calidad | Lectura |
|---|---|---|---|---|---|---|---|---|
| `guias-ux/nngroup_push-notifications-five-mistakes.md` | Five Mistakes in Designing Mobile Push Notifications | Nielsen Norman Group (fecha no verificada) | artículo | https://www.nngroup.com/articles/push-notification/ | opinión de expertos, con citas de estudios | No pedir permiso al abrir por primera vez; decir qué traerá la notificación; no enviar en ráfagas; contenido relevante; apagarlas fácil | 3 | LEÍDO (texto completo) |
| `guias-ux/nngroup_error-message-guidelines.md` | Error Message Guidelines | Nielsen Norman Group | artículo | https://www.nngroup.com/articles/error-message-guidelines/ | opinión de expertos | El error cerca del campo, en rojo y con texto e icono (no solo color); no mostrar el error antes de que el alumno termine; diferenciar la gravedad | 3 | LEÍDO (texto completo) |
| `guias-ux/nngroup_progress-indicators.md` | Progress Indicators Make a Slow System Less Insufferable | Nielsen Norman Group | artículo | https://www.nngroup.com/articles/progress-indicators/ | opinión con pruebas de usabilidad citadas | Animación en bucle entre 2 y 10 s; si pasa de 10 s, mostrar tiempo estimado o porcentaje; por debajo de 1 s no animar en bucle | 3 | LEÍDO (texto completo) |

Intentos sin resultado en UX: Material Design 3 (m3.material.io): la página de estados y la de accesibilidad devolvieron solo el título o 404; no hay texto para citar (queda abierto). NN/g «gamification»: la URL que probé dio 404 y la búsqueda no encontró el artículo. Growth.Design (caso Duolingo): no se encontró la página; solo fuentes secundarias.

**Bloque 5: capturas oficiales (capturas/, prefijo `oficial-appstore_`).** Son capturas de la ficha de cada app en la App Store de EE. UU., en la resolución 886×1920. Son material de la empresa: solo referencia personal. Descripción: la mayoría se identifica por el nombre del archivo o por el texto de la imagen; solo vi a ojo 5 imágenes (Busuu 1 y 3, Clozemaster 1, ELSA 1, Babbel 1 y Rosetta 1; en total 6).

| Archivos | App (ID en App Store) | Qué muestran (según nombre de archivo o texto visible) | Flujo que ilustra |
|---|---|---|---|
| `oficial-appstore_busuu_ios-01…06.jpg` | Busuu (379968583) | Portada «Learn languages for real life»; selector de idioma; «AI-powered conversations» con mensaje de voz y etiqueta «Perfect» | Inicio y hablar con IA |
| `oficial-appstore_memrise_ios-01…06.jpg` | Memrise (635966718) | «Learn like the locals», «native speakers, not AI», «many languages», «review before you forget», «word lists», «pronunciation» | Inicio, repaso, pronunciación |
| `oficial-appstore_lingq_ios-01…06.jpg` | LingQ (379385811) | «immerse», «import», «look up», «AI tutor», «natural learning», «progress» | Lectura, consulta, progreso |
| `oficial-appstore_clozemaster_ios-01…06.jpg` | Clozemaster (1149199075) | Portada «for when you've outgrown the basics»; 50+ idiomas; botón de jugar | Inicio |
| `oficial-appstore_elsa_ios-01…06.jpg` | ELSA Speak (1083804886) | Coach de inglés profesional (negocios); seguimiento de progreso | Hablar y progreso |
| `oficial-appstore_lingvist_ios-01…06.jpg` | Lingvist (969093402) | «Choose from 50 language pairs», «AI-powered», «track progress», «build vocabulary», «rapid improvement», «perfect your pronunciation» | Inicio, progreso, pronunciación |
| `oficial-appstore_pimsleur_ios-01…05.jpg` | Pimsleur (1405735469) | Cinco cuadros de la ficha, sin texto revisado | — |
| `oficial-appstore_rosetta_ios-01…05.jpg` | Rosetta Stone Sapphire (6757200007) | Lista de 25 idiomas; las demás sin revisar | Inicio |
| `oficial-appstore_babbel_ios-01…06.jpg` | Babbel (829587759) | Portada «Language learning made easy»; 500 000 valoraciones; las demás sin revisar | Inicio |

Lo que no se consiguió en capturas: onboarding, repaso, progreso y dictado de cada app como pantalla real. Las capturas de la ficha son publicidad; no muestran el flujo completo. Para el flujo de repaso, habla y dictado, habría que instalar la app y capturar la pantalla en el iPhone (y eso no puedo hacerlo desde aquí).

### Corrección a la ronda 2

- La ronda 2 citaba «un metaanálisis de 2023, ~2.500 personas en 35 intervenciones, g = 0,257». El metaanálisis que sí pude leer es de Sailer y Homner (2020), con g = 0,49 (cognitivo), 0,36 (motivacional) y 0,25 (conductual). El número de la ronda 2 no está verificado; no lo cites hasta encontrar su fuente.
- La ronda 2b dejaba abierto el punto «PWA en iOS (audio, micrófono, web push, instalación)». Esta ronda lo cubre en el bloque 1. El dato de reconocimiento de voz tiene fuente primaria (comentario de WebKit de 2021), pero no hay prueba de que siga igual en la versión actual de iOS.

### Hallazgos clave (ronda 2c)

**A. Qué puede y qué no puede una PWA instalada en la pantalla de inicio del iPhone (estado documentado a dic. 2026; la fuente principal es la tabla de Firtman, última revisión 13 oct 2026, contrastada con WebKit).** Si no se dice otra cosa, vale para iOS 16.4 o superior.

Sí puede:
1. Abrirse sin barra de Safari con `display: standalone` (desde 11.3). Solo `standalone` y `browser`; `fullscreen` cae a `standalone`; `minimal-ui` no existe (Firtman; WebKit 2023 sobre manifiesto).
2. Icono propio en el manifiesto (desde 15.4; iconos SVG desde 26.0 solo si se declaran en el manifiesto); `apple-touch-icon` tiene prioridad sobre el manifiesto (Firtman; WebKit 2023).
3. Notificaciones push web (desde 16.4): solo en la app instalada; el permiso debe pedirse tras un toque; sin cuenta de developer (WebKit 2023; Firtman).
4. Push sin service worker, «declarativo» (desde 18.4, solo instalada) (WebKit 2025; Firtman).
5. Número en el icono (badge) desde 16.4, solo instalada (WebKit 2023; MDN; Firtman).
6. Funcionar sin conexión con service worker y Cache API (desde 11.3); IndexedDB (desde 8.0) (Firtman).
7. Pedir almacenamiento persistente con `navigator.storage.persist()` (desde 15.2); se concede por heurística, p. ej., si se abre como app de pantalla de inicio (WebKit 2023; Firtman).
8. Datos aislados de Safari y exentos del tope de 7 días de ITP (WebKit; ver abajo).
9. Audio Web Audio (desde 6.0), síntesis de voz (desde 7.0) y cámara o micrófono con getUserMedia (desde 13.0) según la tabla de Firtman. Ojo: hay reportes de error de getUserMedia en PWA (WebKit 252465 de 2023; 215884; 282327 de 2024), sin fix confirmado.
10. Wake lock de pantalla (desde 18.4 en instaladas) (Firtman).
11. iOS 26 o superior: cualquier sitio añadido a pantalla de inicio se abre como web app, incluso sin manifiesto (Firtman; no lo encontré en WebKit).

No puede (o no con fiabilidad):
1. **Reconocimiento de voz de la API web (SpeechRecognition/webkitSpeechRecognition) dentro de la app instalada**: caniuse da soporte parcial en Safari iOS con prefijo y con Siri activado; WebKit dijo en 2021 que no estaba disponible en web apps de pantalla de inicio «por ahora» y cerró el error como RESOLVED LATER. La tabla de Firtman marca soporte desde 14.5 sin distinguir la app instalada. **Conflicto sin resolver: hay que probarlo en el iPhone antes de depender de ello.** Mientras tanto, el dictado del propio teclado del iPhone es la vía que no depende de la API (no verificado en documentación de Apple: probarlo).
2. Mostrar un botón de «instalar» (beforeinstallprompt): no existe; la instalación es manual (Firtman).
3. Sincronización en segundo plano (Background Sync, Periodic Background Sync, Background Fetch): no (Firtman). La cola de datos sin conexión solo se vacía con la app abierta.
4. Recibir enlaces que abran la app instalada: solo un push puede abrirla (Firtman).
5. Compartir almacenamiento con Safari: no (Firtman; WebKit). Si el alumno usa la web en Safari y la app instalada, son dos mundos distintos.
6. Notificaciones silenciosas: no; cada push debe mostrar una notificación visible (WebKit 2025).
7. Pedir permiso al cargar la página: no sale el diálogo; debe ser tras un toque (fuente secundaria; WebKit lo dice en la regla del botón de suscripción).
8. Iconos maskable, monochrome, `orientation`, `background_color`, shortcuts (solo en macOS desde 17.4): no (Firtman).
9. Audio con sonido sin gesto del usuario: no, en la práctica se necesita un toque para crear o reanudar el AudioContext (MDN; reportes de WebKit, que son fuentes secundarias). Un reporte de 2024 indica que el AudioContext puede quedar «interrumpido» al salir de la app (WebKit 273511): hay que comprobar `audioContext.state` al volver.
10. Desalojo de datos: el tope de 7 días no aplica a la app instalada (WebKit), pero el sistema puede borrar datos por presión de espacio (el origen menos usado recientemente, si no es persistente). Pedir `persist()` y avisar al alumno de que exporte su progreso es la red de seguridad.

**B. Qué dicen las pruebas académicas, en breve (todas de acceso abierto salvo Ryan 2006 y Bjork 2011):**
- Gamificación: efecto pequeño (Sailer y Homner 2020; g = 0,25 a 0,49 según el resultado).
- Feedback en general: d = 0,48, con mucha heterogeneidad. Pesa más su contenido que su forma (Wisniewski et al. 2020).
- Retroalimentación automática de escritura: g = 0,55 (Fleckenstein et al. 2023).
- Sistemas de diálogo para hablar: g = 0,61 (Hou y Min 2025). El tipo de sistema y la restricción de significado modifican el efecto.
- Dificultades deseables: espaciado, intercalado y pruebas (Bjork y Bjork 2011, capítulo divulgativo).
- Patrones engañosos en apps para niños: 5,5 por app en 20 apps (Krahl et al. 2025, preprint). No hay estudio equivalente en apps de idiomas adultos.

**C. Lo que las apps dicen de sí mismas (dato de empresa, sin evidencia independiente):** Babbel (repaso espaciado y reconocimiento de voz en cada lección), Clozemaster (cloze con Tatoeba y repaso al día siguiente), ELSA (93,88 % de acuerdo con evaluadores humanos, sin método publicado), Rosetta Stone (inmersión sin traducción). Lo que se repite en las reseñas: LingQ funciona sobre todo desde A2; Memrise no tiene escritura ni gramática.

### Fallos y pendientes (ronda 2c)

- **Apple developer.apple.com (Web Push, Safari PWA):** la página de Apple es JavaScript y no devuelve texto. Pendiente: leer la documentación de Apple con un navegador o por la versión Markdown que ofrece la propia página («View Markdown» en la cabecera de la documentación).
- **Material Design 3** (estados, movimiento, accesibilidad): no se obtuvo texto. Pendiente.
- **Gamificación en NN/g, caso Duolingo de Growth.Design:** no encontrados.
- **Shortt et al. (2023, CALL, revisión de Duolingo):** no está en acceso abierto (no descargado).
- **Loewen et al. 2019 (ReCALL, Duolingo):** la copia de Cambridge es de pago (no descargado). **Loewen 2020:** no encontrado en versión de autor.
- **Kuo, Zhao y Scott (2026, «exit dark patterns» en Duolingo):** la búsqueda no lo encontró. **No lo cito**; el resumen que apareció no tiene fuente comprobable.
- **Feedback inmediato frente a diferido:** no hay un metaanálisis que compare directamente los dos. Quedan Van der Kleij et al. (2015) y Swart et al. (2019), citados en búsqueda, no descargados. Kulik y Kulik (1988) no verificado.
- **Corrección humana de escritura (metaanálisis):** no buscada en esta ronda.
- **Dictado del iPhone:** no hay documentación de Apple leída sobre el dictado del teclado en PWA. Prueba pendiente en el iPhone del usuario.
- **Pimsleur (1967):** copia escaneada sin texto fiable; no descargada.
- **Busuu, Memrise, Lingvist, LingQ, Speak, ELSA, Language Reactor:** solo páginas oficiales o resúmenes de búsqueda; no hay estudios independientes. Language Reactor: la tienda de Chrome es de escritorio (no hay versión de iOS); no descargada.
- **Capturas de onboarding, repaso, progreso y dictado en pantalla real:** no conseguidas (las de la App Store son publicidad).

**Licencias por verificar:** Sailer y Homner (CC BY 4.0, confirmado en el PDF), Wisniewski et al. (CC BY, confirmado en el PDF), Fleckenstein et al. (open access, CC BY confirmado en el PDF), Hou y Min (open access CC BY, confirmado en el PDF), Ryan et al. (copyright de Springer; uso personal), Bjork y Bjork (copia del sitio del laboratorio; sin licencia visible), Krahl et al. (arXiv; licencia no verificada), MDN (Creative Commons, verificar), WebKit (copyright de Apple; uso personal), Firtman (copyright del autor; uso personal), NN/g (copyright; uso personal), capturas de App Store (copyright de cada empresa; uso personal).
