# Primero que los ejercicios obliguen a producir

La app ya enseña bien la forma del italiano, y su diseño visual no es el problema. Lo que falla es el tipo de práctica: el **41,5 %** de los ítems solo pide reconocer una opción, ninguna de las **648** preguntas de cápsulas pide escribir una respuesta libre, y el oído se entrena sobre todo con **3,6 h** de voz sintética en frases sueltas. Tus cuatro lagunas son reales y se pueden medir en el repositorio, aunque algunas ya tienen arreglo parcial. Lo que más sube el aprendizaje a bajo costo es corregir los ejercicios que hoy enseñan poco o miden mal (pistas que dan la respuesta, una lectura donde la opción correcta es la más larga, un hito A2 que se puede aprobar al azar). Después vienen producir (repetir y hablar sin profesor, escribir en cápsulas), textos y audio de fuentes con licencia confirmada, y solo al final ampliar a B1. La corrección con IA sirve como señal, no como juez: el modelo que usa tu Worker aceptó 20 de 30 traducciones correctas y marcó 10 como error. Nada de esto está probado con alumnos: no hay datos de uso, ningún hablante nativo lo revisó, y casi todos los estudios que leímos son de inglés u otras lenguas.

## Aviso urgente: los clips de Common Voice

Los 10 clips de Common Voice que están en `web/public/audio/human/` pertenecen a dos commits locales, `92285af` y `113d143`, que todavía no se han subido: `git status` marca dos commits por delante de `origin/main`. Cuando se suban, quedan en la carpeta que se publica con GitHub Pages. La lectura literal de los términos de Mozilla Data Collective, leídos en su fuente, dice que no se debe «scrape, mirror, or redistribute the Dataset» y que el dataset no se puede alojar en otra plataforma. La ficha de la versión 24.0 dice CC0, y un fragmento de búsqueda (no la página completa) dice que su uso prohíbe volver a alojarlo ([términos](https://mozilladatacollective.com/terms)). Con uso personal y sin fines comerciales, publicar clips sigue chocando con ese texto. Esto es lectura literal, no asesoría legal. Decidiste usarlos el 2026-12-16 sin haber leído esos términos. Mi recomendación: no subir esos dos commits hasta resolverlo, y luego retirar los clips con un commit nuevo (sin reescribir historial) o pedir permiso escrito a Mozilla. Aparte, el registro dice que el token de Cloudflare pasó por el chat y hay que revocarlo.

## Cobertura: qué se leyó y qué no

Las marcas usadas en este informe son tres. **Medido** quiere decir que alguien contó el dato en tu contenido exportado o en el código. **Leído** quiere decir que la fuente primaria se leyó completa en esta investigación. **No comprobado** quiere decir que solo hay un resumen, un blog, una cifra de empresa o una hipótesis.

Lo que no se cubrió: Reddit no se pudo leer (0 hilos; el acceso fue bloqueado). De TikTok e Instagram se vieron 0 videos; las cuentas que se citan vienen de artículos y no se comprobaron en vivo. De YouTube hay 16 videos de errores con contenido visto (14 solo con subtítulos automáticos, que tienen errores, y 2 con análisis de Gemini) y 6 videos de método analizados con Gemini. De los artículos científicos, unos 8 se leyeron completos en la segunda pasada, más el corpus CORITE; el resto son resúmenes. Las cifras de ejercicios las midió un agente de IA sobre el contenido exportado. El redactor comprobó en el repositorio los 10 clips y su estado en git, el modelo del Worker y los commits sin subir. Después, el coordinador volvió a contar sobre `web/public/content/items_A1.json` e `items_A2.json` y coincidió: 10.975 y 5.542 ítems; 28,2 % (A1) y 73,1 % (A2) de las preguntas de elegir con 2 opciones; opciones falsas «otra palabra» 76 % y 46 %, calco real 6 % y 26 %; y el ejemplo `it_choice_s_1281042_ERR_IMPERATIVO_NEG`. También releyó en la fuente la frase de los términos de Mozilla Data Collective, la licencia CC BY 4.0 de MLS y la CC BY-NC-SA 3.0 del modelo de spaCy, y comprobó que 10 de 11 enlaces de muestra responden (el DOI de Liu y Tang rechaza lecturas automáticas). Lo de las lecturas (respuesta más larga, sin barajar) no se volvió a medir. El intento de leer Reddit por archivos públicos lo bloqueó el modo automático de permisos; no se buscó otra vía.

## Lagunas reales y lo que ya está resuelto

Tomé el estado de `estado_real_app.md` (a 2026-12-16) y lo resumo aquí. Las cifras son las medidas en tu contenido.

| Laguna | Estado hoy | Evidencia (medido) |
|---|---|---|
| Hablar | ABIERTO | 21 tareas orales (56 min) y 43 juegos de rol, todos autoevaluados, sin rúbrica. El 4/3/2 hablado existe, pero no se probó en el iPhone. |
| Entender (entrada) | ABIERTO | A1: 72 lecturas, 5.567 palabras. A2: 78 lecturas, 5.454 palabras, de las cuales 74 son de IA. B1 y B2: 0 lecturas. Audio: 7.701 clips sintéticos (≈3,6 h) y 608 archivos humanos (20 min). |
| Contenido y nivel | ABIERTO | B1: 1 unidad y 90 frases; B2: 5 frases de 4.942. El nivel por frase es una estimación por longitud: marca 12 % de las frases de práctica A1 como A2 y 22 % de las A2 como A1. |
| Vocabulario | A MEDIAS | De las 300 palabras más frecuentes, 16 no aparecen ni se enseñan (de las 500, 58). |
| Corrección de escritura | A MEDIAS | Las falsas sugerencias de la auditoría (p. ej. «Ho perso mio libro») ya están corregidas. Pero el detector no ve «La latte è fredda», «Sono molto cansato», «Ho uno amico» ni «Qual'è». Dio 0 avisos falsos en 53 frases correctas y señaló 38 de 47 con error, en un banco hecho por IA con reglas ajustadas a él. |
| Autocorrección | RESUELTO en práctica | Tras el primer fallo se muestra una pista y hay segundo intento (`Write.tsx:49`). En las cápsulas no hay respuesta libre. |
| Producción en ejercicios | ABIERTO | 41,5 % de reconocimiento. 41,9 % de las preguntas de elegir tienen solo 2 opciones. Escribir es una frase por práctica en rotación (2.390 en A1 y 1.348 en A2). |
| Lectura (preguntas) | ABIERTO | La opción correcta es la más larga en el 61 % (A1) y el 60 % (A2), y está en primera posición en el 46 %. |
| Huecos (cloze) | ABIERTO | 99 % de los huecos aceptan una sola respuesta. Hay pistas que dan la respuesta (`it_cloze_s_5276999_ERR_CLITIC_DIRECT_INDIRECT`, `it_cloze_s_1834618_ERR_VOC_AGGETTIVI`). |
| Progresión | ABIERTO | La dificultad sube con la longitud de la frase (correlación 0,72 en A1 y 0,76 en A2), no con la gramática. Hay congiuntivo en una unidad A1 (`it_reorder_s_4652738_ERR_C_G_PALATAL`). |
| Hito A2 | A MEDIAS | Con 2 opciones, adivinar aprueba el 38 % de las veces una parte de 10 preguntas (umbral del 60 %, cálculo binomial). El 84 % de preguntas de 2 opciones que citaba la auditoría no se pudo volver a medir. |
| Retención | RESUELTO en código | Existe una prueba diferida de 10 frases a los 14 días (`DeferredScreen.tsx`). Es una muestra pequeña. |
| Copia de seguridad | RESUELTO | Incluye el progreso de cápsulas (no probado en iPhone). |
| Catálogo de errores | A MEDIAS | 27 de 49 códigos no tienen ítems. 86 de los 108 códigos usados no están en el catálogo. Las geminadas tienen 0 ítems. |
| Repaso y cognados | A MEDIAS | La ventaja de los cognados solo aplica si la primera respuesta es correcta (`srs.ts:45`). Los valores −1,5 y ×1,8 siguen sin medir (`calibration.json`). Son cognados 316 de 885 formas del curso (36 %). |
| Ser/estar | RESUELTO en A1 | Unidad u108 con 104 ítems. |

## Qué hacen los mejores y qué sirve aquí

Las apps más conocidas usan mecánicas que se pueden copiar sin pagar licencias. Clozemaster pone una palabra oculta en una frase real, elige palabras por frecuencia y programa repasos a 1, 10, 30 y 180 días ([FAQ](https://www.clozemaster.com/faq)). Eso se parece mucho a lo que ya hace tu app con FSRS y con `wordfreq`, así que sirve para la forma de la pregunta, no como idea nueva. Pimsleur hace que el alumno diga la respuesta en voz alta antes de oírla, con intervalos crecientes ([método](https://www.pimsleur.com/the_pimsleur_method)). Es la mecánica más clara para hablar sin pantalla, pero sus cifras vienen del propio método, y una revisión de 2016 dice que hay pocos estudios independientes ([Choe 2016](https://hpu.edu/research-publications/tesol-working-papers/2016/08ChoeTaiAnn.pdf)). Glossika repite muchas frases con audio, pero las reseñas le critican que no da retroalimentación de pronunciación ([reseña](https://www.thinkinitalian.com/glossika-italian-review/)). LingQ y Readlang leen textos reales con las palabras nuevas marcadas; LingQ admite en su página de 2026 que tiene poca práctica de habla ([LingQ](https://www.lingq.com/blog/lingq-premium-review-2026-is-it-worth-the-upgrade)). Busuu corrige con la comunidad, con calidad desigual, algo que no se puede copiar sin comunidad ([ayuda](https://help.busuu.com/hc/en-us/articles/16721992566417-How-can-I-correct-other-learners-exercises)). Las IA de conversación (Duolingo Max, Speak) se critican por repetir preguntas y por explicar mal la gramática, lo que confirma no hacer un chatbot el eje de la app ([Duolingo Max](https://davidwilliamrosales.com/2025/09/27/duolingo-max-review/), [Speak](https://languatalk.com/blog/speak-app-review/); ambas son reseñas, no estudios). Refold ordena recursos nativos por nivel, y eso es lo que ya hace tu Biblioteca ([Refold](https://refold.la/resources/italian)). LibreLingo (AGPL-3.0) y Lute v3 (MIT) muestran cursos en datos y lectura con palabras marcadas; son referencias de diseño, no de contenido ([LibreLingo](https://github.com/LibreLingo/LibreLingo), [Lute](https://github.com/LuteOrg/lute-v3)).

Los profesores de YouTube ofrecen métodos, no pruebas. Lampariello propone traducir de vuelta y comparar, y dice que dejó la traducción bidireccional al llegar a niveles intermedios ([video](https://www.youtube.com/watch?v=oOT0Upi-Mn8)); tu reconstrucción con diferencias ya hace algo parecido. Lucrezia y otros hacen monólogos sin pausas: un análisis de Gemini los describe como comprensión auditiva, no práctica de habla ([video](https://www.youtube.com/watch?v=6fuk3X8Eq5U)). Los videos de errores breves («frase mal, frase bien, por qué») sirven como formato y como fuente de errores, pero varias reglas que dan son simplificaciones que sus propios autores no verifican ([ejemplo](https://www.youtube.com/watch?v=-RVcGRpPUq0); marcado como «a verificar» en la nota). No los trato como evidencia.

La investigación es más útil, pero casi toda es de inglés. Sobre intercalar tipos de ejercicio, Pan et al. (2024) encontraron que intercalar mejora la conjugación de tiempos del español y del francés en todos sus experimentos ([preprint](https://osf.io/bnky8/download)). Es el estudio más cercano al italiano, pero no es italiano. Brunmair y Richter (2019), en cambio, reúnen 59 estudios (g = 0,42) y advierten contra recomendar el intercalado para reglas gramaticales y lenguas extranjeras ([PDF](https://www.psychologie.uni-wuerzburg.de/fileadmin/06020400/2019/Brunmair_Richter_in_press__2019_META-ANALYSIS_OF_INTERLEAVED_LEARNING.pdf)). Por eso el intercalado va solo entre formas parecidas (ser y estar, passato y imperfetto) y hay que medirlo. Sobre repetir la misma tarea, el metaanálisis más sólido que leímos (Liu y Tang, 2025) es de escritura: fluidez g = 0,51, precisión g = 0,24 ([DOI](https://doi.org/10.1177/13621688251381268)). Para hablar hay un estudio de tres sesiones con 4/3/2 que mejora la fluidez, pero la precisión queda incierta ([Tran y Saito 2021](https://doi.org/10.1177/1362168821994136), solo resumen). Sobre escuchar leyendo, Clinton-Lisell (2023, leído completo, en inglés) encuentra g = 0,18 en total; si la app controla el ritmo, sube a g = 0,41, y si lo controla el alumno, el efecto no es significativo ([OSF](https://osf.io/ku6tv/download)). Eso sugiere que el audio con texto tiene que ir a ritmo fijo. Sobre corregir con IA, Fioravanti et al. (2024, leído) muestran que ChatGPT y Gemini detectan entre 61 y 64 de F1 en errores de italiano de aprendices, frente a 85 de los hablantes avanzados ([ACL](https://aclanthology.org/2024.clicit-1.44.pdf)). Un estudio de 17 modelos con italiano usa LanguageTool como juez, así que no mide precisión ([arXiv](https://arxiv.org/html/2505.06004v1)). Sobre el número de opciones, la regla de tres opciones se apoya en Rodriguez (2005), que solo leí en resúmenes. Sobre la regla del 85 % de aciertos, Wilson et al. (2019) la probaron en tareas binarias con máquinas, y los propios autores dicen que en humanos es especulativa ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579)). Un estudio de Duolingo financiado por Duolingo (González-Fernández y de la Viña, 2025, 337 hispanohablantes que aprenden inglés) halla que la app ayuda más a la gramática receptiva y al vocabulario, y menos al habla y al vocabulario productivo ([LLT](https://www.lltjournal.org/item/1221/)). Es un dato que describe bien tu laguna, aunque la fuente tiene conflicto de interés.

## Lista priorizada de mejoras

El orden va de mayor a menor cociente entre impacto y costo, con puntajes de 1 a 3 para cada uno (alto = 3, medio = 2, bajo = 1). El orden es aproximado: diferencias menores de 0,5 no son firmes. El costo cuenta tu tiempo y el de la IA en lotes; todo es gratis salvo las dos opciones que marco como decisión (el examen oficial y un nativo pagado). Para cada mejora indico qué laguna responde, su respaldo y qué decides tú.

### Arreglos de ejercicios existentes

| # | Mejora | Laguna | Impacto y por qué | Costo | Respaldo | Decisión tuya |
|---|---|---|---|---|---|---|
| 2 | Huecos: quitar pistas que contienen la respuesta y aceptar variantes correctas | Ejercicios (medida falsa) | Medio. Hoy el hueco se resuelve copiando la pista | Bajo | Medido: 99 % con una sola respuesta; dos ejemplos de pista que da la respuesta | Ninguna |
| 3 | Lectura: barajar las opciones y reescribirlas con la misma longitud | Ejercicios (medida falsa) | Medio. La app enseña a elegir la opción más larga | Bajo para barajar; medio para reescribir 705 preguntas | Medido: 61 % y 60 % la más larga; 46 % en primera posición. Su efecto en aprender no se midió | Autorizar la reescritura con revisión IA |
| 6 | Intercalar tipos de ejercicio dentro de la sesión, solo entre formas parecidas | Ejercicios | Medio. Hoy la sesión agrupa por tipo: todas las elecciones, luego huecos, luego ordenar | Bajo | Débil: Pan et al. 2024 (español y francés, preprint); Brunmair 2019 advierte en gramática. En italiano, no comprobado | Aceptar sesiones más difíciles durante 2 semanas y medir |
| 8 | Hito A2: tres opciones, que adivinar no apruebe, y medir antes el reparto real | Hito y medición | Alto. Es la única medida de paso que ves | Medio | Medido: con 2 opciones el azar es 50 %; 38 % de aprobar al azar con 10 preguntas | Aceptar que el hito será más exigente |
| 9 | Cápsulas con una respuesta escrita (la forma correcta) | Producción | Alto. Hoy 0 de 648 ítems piden escribir libre | Medio | Medido: no hay respuesta libre. Recordar enseña más que reconocer: lo cita la auditoría de 2026-12-14 (Dunlosky 2013, Rowland 2014), no leído aquí | Aceptar cambiar el diseño de cápsulas |
| 13 | Consigna de «¿cuál es la frase correcta?» con el punto gramatical, y quitar frases ambiguas | Ejercicios | Medio. Hoy 72 % de las preguntas de elegir (2.752 + 2.207) no dice qué punto gramatical se evalúa | Medio | Medido en una muestra cualitativa (u62, u67; E1 a E3) | Ninguna |
| 14 | Distractores de error real (calco del español) en lugar de otra palabra | Contraste ES-IT | Alto. Es el núcleo de la app | Alto | Medido: distractores «otra palabra» en 76 % (A1) y 46 % (A2); calcos reales en 6 % (A1) y 26 % (A2). Efecto en alumnos: no comprobado | Autorizar lotes por unidad |
| 15 | Progresión por punto gramatical y no por longitud | Progresión | Alto. Hoy la dificultad sube con la longitud de la frase | Alto (etiquetar 4.942 frases) | Medido: correlación 0,72 y 0,76. Efecto: no comprobado | Aceptar reordenar unidades (cambia la cobertura congelada) |

### Hablar y entender

| # | Mejora | Laguna | Impacto y por qué | Costo | Respaldo | Decisión tuya |
|---|---|---|---|---|---|---|
| 4 | Repetir la misma tarea (4/3/2) en más tareas, con grabación y medición de fluidez | Hablar | Medio. La fluidez es lo más firme en la literatura | Bajo | Leído: Liu y Tang 2025 (escritura, fluidez g = 0,51). Tran y Saito 2021 (resumen). En italiano, no comprobado | Ninguna |
| 7 | Recuerdo oral tipo Pimsleur en cada cápsula: el sistema dice en español, tú dices en italiano, luego oyes la respuesta | Hablar | Alto. Es la forma directa de producir sin profesor | Medio | No comprobado: el respaldo es del propio método | Aceptar la autoevaluación o la grabación |
| 16 | Escuchar con el texto a ritmo fijo y shadowing (repetir a la vez que el audio) de las lecturas | Entender | Bajo a medio. Leer mientras se escucha da g = 0,41 solo con ritmo impuesto | Bajo | Leído: Clinton-Lisell 2023 (inglés). Shadowing: revisión de 2025 sin metaanálisis (resumen) | Ninguna |

### Contenido real y B1

| # | Mejora | Laguna | Impacto y por qué | Costo | Respaldo | Decisión tuya |
|---|---|---|---|---|---|---|
| 10 | Textos de Wikinotizie (CC BY 2.5) y Wikipedia (CC BY-SA 4.0) filtrados a A2–B1, con glosas y cobertura medida de al menos 95 % | Entender y B1 | Alto. Son textos reales, de lectura continua | Medio. Hay que simplificar, y SA obliga a mantener la licencia | Leído: licencias en [Wikinews](https://meta.wikimedia.org/wiki/Wikinews/License) y [Wikipedia](https://it.wikipedia.org/wiki/Wikipedia:Copyright). Tamaños por API: 12.704 y 2.000.794 artículos. Nivel: no medido | Aprobar atribuciones y la regla de SA |
| 11 | Libros abiertos A2 (Vorrei, Palomar, Spunti) como lecturas reales | Contenido A2 | Alto. Hoy 74 de 78 lecturas A2 son de IA | Medio | No confirmado: la nota de ejercicios dice que Vorrei es CC BY 4.0; el registro del proyecto lo deja por verificar | Autorizar leer las licencias |
| 17 | Audio de lectores voluntarios: M-AILABS (127 h, permisiva con atribución) y MLS italiano (CC BY 4.0) | Entender | Medio. Es oído con voces humanas, pero lectura literaria y no conversación | Medio. Son 9,5 GB de descarga | Leído: licencias en [M-AILABS](https://github.com/imdatceleste/m-ailabs-dataset) y [MLS](https://www.openslr.org/94/). Calidad de los lectores: no verificada | Decidir la descarga en el Mac |
| 18 | B1 con el método «texto real + tarea» | Contenido B1 | Alto. Hoy B1 tiene 1 unidad y 0 textos | Alto | No comprobado. No hay fuente B1 abierta confirmada; Giornate italiane tiene licencia BY-NC-SA y no indica nivel | Decidir cuándo empezar: el plan dice después de usar A1 |

### Corrección y calidad

| # | Mejora | Laguna | Impacto y por qué | Costo | Respaldo | Decisión tuya |
|---|---|---|---|---|---|---|
| 1 | Corrección con IA con protocolo: primero autocorregirse, luego 2 o 3 errores con una regla breve; la IA dice «posible error» y nunca juzga | Escritura libre | Alto. Es la laguna de escribir y el Worker ya existe | Bajo | Medido con 60 casos etiquetados por IA: Qwen 3.8 27B aceptó 20 de 30 buenas y detectó 9 de 10 errores. Fioravanti 2024 (leído): los modelos detectan menos que los hablantes avanzados | Aceptar que a veces marca errores donde no los hay |
| 12 | Detector: reglas de género y ortografía básicas (los 4 fallos medidos) | Escritura libre | Alto. Las correcciones seguras son las que el alumno más necesita | Medio | Medido: 0 avisos falsos en 53 frases correctas; 4 errores sin aviso. El banco es de IA y las reglas se ajustaron a él | Ninguna |
| 19 | Revisión humana: muestra de 40 frases y 2 textos por nivel revisados por un hablante nativo | Calidad | Alto. Es lo único que dice si el italiano es correcto | Alto (dinero o tiempo) | No existe hoy. Ya decidiste (D3, 2026-12-15) que no habrá hablante nativo y que la app lo declara | Solo si quieres reabrir D3: una muestra pequeña revisada por una persona es lo único que mediría la tasa de error real |

### Medición

| # | Mejora | Laguna | Impacto y por qué | Costo | Respaldo | Decisión tuya |
|---|---|---|---|---|---|---|
| 5 | Registrar aciertos por ítem y tipo (hoy solo se mide tiempo) y ampliar la prueba diferida a 20–30 frases | Medición | Medio. Sin datos no sabes qué arreglar primero | Bajo | Medido: no hay datos de aciertos. La prueba tiene 10 frases. Espaciado: Kakitani et al. 2024 (resumen; intervalos de 1 y 7 días dan resultados parecidos en fluidez) | Ninguna |
| 20 | Hacer en casa los exámenes oficiales de muestra (escalera CILS A1 → A2 → B1 → B2 de `biblioteca/prueba-de-nivel/`, ya preparada y gratis) y anotarlos en «Mi nivel»; repetir cada 6 meses | Medición externa | Alto. Es la única medida que no depende de la app | Bajo en dinero (es gratis); unas horas tuyas | Ya construido (plan `planes/2026-12-15-prueba-de-nivel.md`); está pendiente de que lo hagas. Escritura y habla se corrigen con rúbrica y una IA externa, no con examinador | Reservar el tiempo para hacerlo |

### Herramientas para construir

| # | Mejora | Laguna | Impacto y por qué | Costo | Respaldo | Decisión tuya |
|---|---|---|---|---|---|---|
| 21 | Lematizar el glosario (1.896 formas) con Stanza (Apache 2.0) o spaCy | Vocabulario | Medio. Permite contar palabras por lema | Medio | Stanza: licencia leída, cifras no leídas. spaCy `it_core_news_lg`: lematización 97,49 % según su tarjeta, pero licencia CC BY-NC-SA 3.0 ([tarjeta](https://huggingface.co/spacy/it_core_news_lg)) | Ninguna |

Dos cambios de higiene, sin valor de aprendizaje: revisar que `ts-fsrs` 6.0.0 corre en el Node del Mac (la versión 6 pide Node 24) y confirmar que el modelo por defecto es FSRS-7, porque el comentario de `srs.ts` supone otro modelo.

## Qué no hacer, y por qué

| Qué no hacer | Por qué |
|---|---|
| Añadir más contenido generado por IA como solución | 74 de 78 lecturas A2 ya son de IA. Sin fuente abierta, sube la deuda de revisión |
| Usar la IA como juez final de lo que escribe el alumno | Marcó 10 de 30 traducciones correctas. Los LLM detectan menos que los hablantes avanzados |
| Hacer de un chatbot de conversación el eje de la app | Las reseñas describen repetición y mala explicación gramatical. No hay estudios grandes en italiano |
| Dar una nota automática de pronunciación, o usar el reconocimiento de voz como juez | El reconocimiento tiende a corregir hacia la palabra esperada. La única opción encontrada pide tarjeta de pago |
| Intercalar todo en gramática | Brunmair et al. advierten contra eso. Solo formas parecidas, y con medición |
| Fijar el 85 % de aciertos como meta de dificultad | Wilson et al. lo probaron en tareas de máquina; en personas es especulativo |
| Publicar clips de Common Voice | Ver el aviso urgente |
| Enviar tus textos a Gemini gratis | Sus términos dicen que revisores humanos pueden leer lo que se envía ([términos](https://aistudio.google.com/docs/terms)) |
| Instalar skills de idiomas de terceros | Sus licencias no están confirmadas (sundial-org/awesome-openclaw-skills y jackjin1997/clawforge) |
| Distribuir audio hecho con las voces de macOS | La licencia de versiones antiguas las limita al uso personal. Uso personal sí |
| Tomar la longitud de la frase como nivel | Es la causa de la progresión actual, y da 22 % de frases A2 marcadas como A1 |

## Decisiones que tomas tú

1. **Common Voice.** Retirar los 10 clips con un commit nuevo o pedir permiso escrito antes de subir `92285af` y `113d143`. Mi recomendación: no subirlos hasta resolverlo.
2. **Hito A2.** Tres opciones, que adivinar no apruebe, y menos aprobados. Mi recomendación: sí, después de medir el reparto real.
3. **Revisión humana.** Ya decidiste que no habrá nativo (D3). Sigue en pie; solo lo anoto porque es el límite que más pesa sobre la calidad. Si algún día lo reabres, basta una muestra pequeña.
4. **Examen oficial de muestra.** Hacer en casa la escalera CILS que ya está preparada en `biblioteca/prueba-de-nivel/` (gratis). Mi recomendación: hacerlo antes de decidir nada sobre B1.
5. **Reescritura por lotes** de distractores, consignas y progresión. Autorizar tiempo de IA con revisión `llm-audit`. Mi recomendación: sí, por unidad, con una muestra que revises tú.
6. **B1.** Empezar con textos reales ya, o después de terminar A1. Mi recomendación: preparar el filtro de Wikinotizie ahora, sin publicar nada de B1 hasta que A1 esté usado.
7. **Libros abiertos A2 y audio de lectores.** Autorizar leer las licencias de Vorrei, Palomar y Spunti, y descargar 9,5 GB de audio en el Mac.
8. **Repositorio público.** Decidir si el material con licencia NC queda público (estado A12). El repo es público y tiene una ruta local en `planes/2026-12-15-fase4-resto.md`.
9. **Instagram, TikTok y Reddit.** Si quieres cubrir ese hueco, tú puedes ver 10 a 15 videos y leer 2 hilos de Reddit, y pasar lo que veas. Yo no lo hice.

## Qué quedó sin comprobar

Nada de lo anterior está probado con alumnos. No hay datos de uso (`[NV]` en el estado de la app), así que no sabemos qué aprendes ni cuánto retienes. Ningún hablante nativo lo revisó, y la gramática de la app se revisó con IA. No escuché el audio nuevo ni probé el iPhone en las funciones nuevas (el 4/3/2, los pares mínimos y las copias de seguridad).

Las cifras del hito no coinciden entre notas: la auditoría dice que el 84 % de sus preguntas tiene 2 opciones, y el estado de la app dice que no se puede verificar con lo que se leyó. Tom y Mary aparecen en el 0,3 % de las frases de práctica de A2, pero en el 8,3 % de los ítems de A2. El Worker se midió con 60 casos etiquetados por IA; el archivo `worker/wrangler.toml` fija Qwen 3.8 27B, mientras que el código deja Llama 3.3 70B como respaldo. La confianza del nivel por frase no se midió, porque el export no la trae. La cobertura ≥95 % solo se midió en 9 lecturas nuevas.

No pude leer la licencia de Vorrei, Palomar ni Spunti en su fuente. Tampoco la de Kaikki (la licencia de Wiktionary), la voz Piper `riccardo` ni la cobertura de Lingua Libre por archivo. Rodriguez 2005 (tres opciones), Swain 2005 y LexITA (validez) solo los conozco por resúmenes. Los estudios de Duolingo tienen vínculo con la empresa, y Clozemaster, Pimsleur, Glossika y LingQ son fuentes de producto o de reseñas, no estudios independientes. Ninguna de las cuentas de Instagram que citan los artículos se comprobó.

## Conclusión

El cambio que más importa es de diseño, no de cantidad. La app tiene un buen esqueleto (repaso espaciado, explicación antes de practicar, corrección inmediata) y trata de enseñar la forma, pero casi todos sus ejercicios pueden resolverse reconociendo, y algunas medidas (la lectura, el hito, las pistas de los huecos) premian el truco y no el italiano. Corregir eso cuesta poco y se puede hacer en pocas semanas. Después de eso, el límite no es el código, sino el input real con licencia confirmada y, sobre todo, una persona que diga si el italiano que la app enseña es correcto. Sin esa persona o sin datos de alumnos, cada mejora de esta lista sigue siendo una hipótesis con costo, y conviene medirla antes de ampliar el contenido.

La mejora que más rápido aclara el rumbo es medir: guardar aciertos por ítem y hacer una vez el examen oficial de muestra que ya tienes preparado. Con esos dos datos sabrás qué ejercicio enseña y cuál solo entretiene, y podrás decidir B1 con números y no con intuiciones.
