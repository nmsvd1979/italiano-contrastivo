# Auditoría completa de la app (2026-12-14)

Auditoría crítica de todo lo construido (A1 y A2), usando la biblioteca (`biblioteca/`) como vara. Seis auditorías independientes (método, contenido, contrastivo, UX, técnica y ruta) y una verificación adversarial que intentó refutar cada hallazgo grave: de 60 evaluados, 32 confirmados, 19 confirmados con matiz, 8 dudosos y 1 refutado. Los hallazgos críticos y altos los revisó además el coordinador en el código. **No se cambió código ni contenido**: esto es un diagnóstico para decidir.

Material de trabajo (informes completos, scripts y capturas): `/private/tmp/claude-502/s/155679151161/scratchpad/auditoria/` (temporal; lo esencial está en este documento).

---

## 1. Veredicto en una página

**La app está bien construida como software y es honesta, pero hoy es mejor para estudiar la forma del italiano que para llegar a hablarlo y escribirlo bien.** Tiene buenas piezas (repaso FSRS, explicación antes de practicar, corrección inmediata con diferencias, trazabilidad del programa, transparencia sobre la IA), pero cinco problemas de fondo:

1. **Se practica poco lo que más enseña.** El 41,5 % de los ítems es elegir una opción. Escribir y hablar con corrección son escasos y casi todo lo oral es autoevaluado. La evidencia dice que recordar y producir enseña más que reconocer.
2. **Hay muy poco input real.** Unas 5.200 palabras de texto por nivel (un libro graduado corto tiene 5.000–10.000) y unas 3 h de audio, casi todo frases sueltas. Las lecturas de A1 se leen con un 72–78 % de palabras conocidas; la evidencia pide 95–98 %.
3. **El corazón contrastivo tiene fallas.** El detector de errores al escribir da correcciones falsas en casos básicos, encuentra pocos errores escritos libremente, y el repaso trata a las palabras que «parecen españolas» como más fáciles, justo lo que la app dice combatir.
4. **La meta y la medida no cuadran.** 15 min/día dan 137–183 h en 18–24 meses; B2 pide 500–600 h según Cambridge. El hito A2 se puede aprobar al azar en alguna parte, es más corto que el examen real y no mide escritura de texto ni oral con alguien que escuche. No existe ninguna prueba diferida que mida si se retiene.
5. **Se construye más rápido de lo que se valida.** A2 se construyó en dos días sin que el usuario haya terminado A1, sin minutos reales, sin revisión nativa y con textos y examen escritos y auditados por IA. Y la receta actual (frases sueltas + una cápsula por error) no sirve tal cual para B1–B2.

**Recomendación central:** no empezar B1 todavía. Primero, usar A1 de verdad y medir; corregir los fallos que afectan el aprendizaje (detector, cognados, producción, input); y medir con un examen real (CILS A1/A2 de la biblioteca) en vez de con el hito propio.

---

## 2. Lo que está bien (y conviene conservar)

- **Repaso espaciado con FSRS** con parámetros por defecto razonables: intervalos 0, 2, 11, 46 y 163 días si todo va bien (simulado con ts-fsrs). Incluye tarjetas de palabras, de reglas y de frases corregidas del propio alumno (`fixes.ts:59`).
- **Enseñanza explícita antes de practicar** (cápsula: disparador → explicación → recuperación → cierre) y **corrección inmediata** con diferencias palabra a palabra («Dijiste / Se dice»). Lyster y Saito 2010 respaldan la corrección; McManus y Marsden 2017 (otro par de lenguas) la explicación de la L1.
- **Trazabilidad del programa:** `syllabus-a1/a2.json` con requisitos, alcance, módulo y pruebas que obligan a que todo «covered» se apoye en contenido obligatorio (verificado: 87 de 87 en A2).
- **Transparencia:** la app declara en cada texto que no lo revisó un nativo, que el contenido lo auditó una IA y que la autoevaluación oral es del alumno.
- **Diseño sobrio, coherente con la evidencia:** sin ligas ni castigos; la gamificación tiene efectos moderados (Sailer y Homner 2020: g = 0,49 / 0,36 / 0,25) y su mal uso está documentado (Mogavi 2022).
- **Software sano:** pruebas en verde (web 1.640/1.642; Python 1.542), `tsc` estricto sin errores, build correcto, sin conexión funciona, sin secretos en el repo, tipos generados sin deriva. La app pide almacenamiento persistente al arrancar (`App.tsx:141`).
- **Grabación local** para escuchar y repetir, y dictado por el teclado del iPhone en vez de la API de reconocimiento, que en una app instalada no es fiable (WebKit 225298).

---

## 3. Hallazgos priorizados

Gravedad tras la verificación. **M** = medido; **O** = opinión con datos.

### CRÍTICO (cambia lo que la app logra)

**C1. El detector de escritura da correcciones falsas (M).** «Ho perso mio libro» → sugiere borrar «mio» (debe ser «il mio»; `detect.ts:104`, `WriteScreen.tsx:50`). «Ho piaciuto» → «Sono piaciuto» (debe ser «Mi è piaciuto»; `detect.ts:147`). Marca como error frases correctas («Tieni caldo il bambino», «Ho chiamato a Berlino»). «Abbiamo stato» → «Siamo stato» sin concordancia. Una corrección falsa enseña el error: es peor que no corregir. Las pruebas del detector no comprueban la sugerencia.

**C2. El repaso premia la falsa transparencia (M + O).** El 55,7 % del vocabulario de lectura se clasifica como cognado (`reading_words.json`) y recibe menos dificultad y más estabilidad (`calibration.json`: −1,5 y ×1,8; origen: NotebookLM, sin fuente en la biblioteca). Calvi 2004 (p. 1) advierte la «ingannevole trasparenza» y que la interferencia pesa más al producir. Además los cognados con género distinto tienen 0 ítems (`ERR_GENDER_DIVERGENCE`).

### ALTO

**A1. Poca producción y casi nada corregido (M).** 794 frases para escribir desde el español en todo el curso (8 o 6 por unidad), sin reintento y con una sola respuesta aceptada. 43 juegos de rol y 21 tareas orales (56 min en total) autoevaluados. Las cápsulas (A1 414 ítems, A2 204) no tienen producción libre: elegir, completar la palabra u ordenar. Dunlosky 2013 (p. 14) y Rowland 2014: recordar enseña más que reconocer. *Matiz: completar huecos sí pide escribir la palabra; reconocimiento puro es el 41,5 %.*

**A2. Input extensivo insuficiente y demasiado difícil (M).** ≈5.200 palabras de texto por nivel; cobertura de las lecturas A1 al leerlas: mediana 72 % por forma o 78 % por lema (42–45 de 46 por debajo del 90 %). ERF 2023 y Nation 2006: 95–98 %. Audio: ≈3 h de voz sintética en frases sueltas y ≈20 min de voz humana. La Biblioteca externa cuenta minutos declarados por el alumno.

**A3. La corrección no pide autocorrección (M).** Tras un error se muestra la respuesta (reformulación); no se pide otro intento con pista. Lyster y Ranta 1997 y Lyster y Saito 2010: las indicaciones que hacen corregir al alumno rinden más que las reformulaciones (dato de interacción oral; se transfiere con cautela).

**A4. El detector encuentra pocos errores reales (M).** 13 de 28 con la muestra de una auditoría; **2 de 18** con errores típicos escritos libremente; 23 de 25 solo con casos hechos a medida de sus reglas. 15 reglas con listas cerradas (p. ej. 10 ciudades). Cero reglas de ortografía y acento. La app lo presenta como «revisión», y la propia pantalla dice que cubre 8 patrones.

**A5. La meta de tiempo no es alcanzable al ritmo que se propone (M).** 15 min/día × 548–730 días = 137–183 h. Cambridge: B2 ≈ 500–600 h guiadas; FSI: 600–750 h (angloparlantes). Solo A1+A2 de la app suma ≈116 h estimadas (≈15 meses a 15 min/día). No hay fuente que cuantifique la ventaja del hispanohablante. *Matiz: la app dice que 15 min es una referencia, no una promesa.*

**A6. El hito A2 se aprueba al azar en una parte y mide menos que el examen real (M).** El 84 % de las preguntas de reconocimiento del hito A2 tiene 2 opciones; con umbral por parte del 50 %, adivinando se aprueba la parte léxica el 56 % de las veces y la gramatical el 46 % (el umbral global del 65 % sí resiste: ≈2 %). PLIDA exige 60 % por prueba. Frente al sillabo A2: lectura ≈235 palabras (pide 400–500), escritura en frases sueltas (pide 70–90 palabras de texto), oral autoevaluado (pide 7–10 min con examinador), sin límite de tiempo.

**A7. No hay medida de retención (M).** Las pruebas diferidas que el propio plan considera la medida principal (`docs/hoja-de-ruta-a2-b2.md`) no existen en el código. «Tu semana» mide tiempo, no precisión.

**A8. Contenido de comprensión A2 escrito por IA y corto (M).** 71 de 75 lecturas A2 son de la IA (incluidos los 5 textos del examen de hito), auditadas por IA (rechazo 23,5 % en A2, 37,4 % en A1; los falsos aceptados no se miden). Mediana de 75 palabras por lectura frente a 400–500 del examen. Hay cursos A2 abiertos en `biblioteca/02` sin usar (Vorrei, Palomar 102, Spunti 2; licencias por verificar).

**A9. Vocabulario corto para A2 (M).** Cubre 45–53 % de KELLY A1 y solo 5–7 % de KELLY A2 con palabras nuevas de A2 (según normalización). Faltan palabras muy frecuentes en las frases de práctica: «poi», «infatti», «situazione», «controllo». Solo 917 palabras explícitas (854 A1, 63 A2). *Matiz: KELLY está sesgado a textos administrativos; usar como señal, no como meta. Las 250 palabras más frecuentes de OpenSubtitles sí están al 94 %.*

**A10. Nivel de las frases A1 estimado por longitud (M).** 3.431 de 3.441 frases A1 tienen confianza < 0,5 (media 0,30); cuando no detecta gramática, el nivel sale del largo (`pipeline/cefr.py`). Hay frases A1 con léxico o gramática de B1.

**A11. La copia de seguridad pierde el progreso de cápsulas (M).** `exportBackup` no incluye el almacén `capsules` y `restoreBackup` borra todo antes de escribir, en transacciones separadas (`backup.ts:55-60`). Restaurar borra el progreso de cápsulas, y un corte a mitad deja datos incompletos.

**A12. Repositorio público (M).** GitHub público, publicado con Pages desde `main`, sin LICENSE ni README, con material de libros de licencia no comercial y rutas locales del equipo en 3 archivos. Choca con «uso personal». Es una decisión pendiente del usuario.

**A13. La receta no escala a B1–B2 (O con datos).** Hay 96 frases B1–B2 de 4.838 (2 %), 0 textos B1 y 0 B2, y 1 unidad B1. Los sillabos piden: B1 lectura 800–1.000 palabras y escritura 100–120; B2 lectura 1.200–1.400 y escritura 120–140 con conectores y registro. Corregir coherencia o registro no cabe en «una regla, un calco por frase», y el congiuntivo es un problema de elegir el modo, no un calco.

**A14. Se construye sin datos de uso (M).** A2 (10 módulos, 2.327 veredictos de auditoría) se hizo entre el 26 y el 27 de noviembre; el usuario aún no termina A1 y no hay minutos reales ni intento de hito registrados.

### MEDIO

- **M1. Tamices EuroComRom no aplicados (M).** El campo `sieve` está vacío en los 49 códigos de error; la app usa 3 etiquetas (transparente/regular/opaca). Stegmann 2004 presenta los tamices para la comprensión («plurilinguisme réceptif»), no para producir.
- **M2. Catálogo de errores desordenado (M).** 27 de 49 códigos de error sin cápsula; duplicados (p. ej. `ERR_AUX_ESSERE` y `ERR_PP_AUSILIARE` con dos cápsulas; `ERR_GEMINATE_SPELLING` y `ERR_CONSONANTE_DOPPIA`); la mayoría de los «códigos de tópico» son vocabulario por tema, no errores.
- **M3. Huecos contrastivos documentados (M).** Sin código o sin ítems: ser/estar → essere/stare, «a me mi piace», geminadas (0 ítems en 3 códigos), vocales y duración (Maggioni p. 3; Bini y Guil p. 2), passato remoto, condicional compuesto en subordinadas. Falsos amigos: 33, de un solo blog (la biblioteca tiene Mello y Satta, Camerino, Maggioni pp. 15–17).
- **M4. Cifras del proyecto que se contradicen (M).** Cobertura A2: «87 %» mezcla bases; en sentido estricto 81,3–81,6 % (79,8 % si los diferidos cuentan en el denominador, por debajo del 80 % exigido). Horas A1: 40–50 h (`course.json`, `targets.ts`) frente a ≈75 h del modelo. A2 tiene 36 unidades, no 35.
- **M5. Fluidez es escucha pasiva (M).** Tres pasadas de escucha (×0,8, ×1, ×1,15); no hay habla bajo presión de tiempo (4/3/2). El dictado y el sombreo cuentan como «Fluidez» y la inflan (≈20 % del tiempo); el sombreo tiene evidencia débil. Nation 2018 (p. 141): no hay evidencia para repartir el tiempo por igual entre las cuatro hebras.
- **M6. Callejones sin mensaje cuando no hay audio (M en Chromium).** Fluidez queda bloqueada si no hay clip ni voz italiana (`SpeakingScreen.tsx:321-340`); «Escuchar todo el texto» se corta en silencio (`ReadingStep.tsx:41`); en «Preguntas por voz» la pregunta no se ve. Hay que probar en el iPhone.
- **M7. Validación de 16.262 ítems en cada arranque (M).** AJV en `load.ts:180-185`: ≈0,5 s en el Mac; en el iPhone no está medido. Las pruebas ya validan el contenido.
- **M8. Pruebas frágiles y CI incompleto (M).** Muchas pruebas dependen de conteos del contenido (`len(mods) == 12`, `toBe(40)`); pytest (7,5 min) no corre en CI; 2 pruebas web fallan por tiempo con la suite completa (no re-verificado).
- **M9. Esquema como fuente de verdad, solo a medias (M).** Los tipos de ruta, lecturas, speaking y manifiesto están escritos a mano en `load.ts` y no se validan en ejecución.
- **M10. Objetivos táctiles chicos y textos densos (M).** Altavoces de 34×22 px; Ajustes mezcla preferencias con herramientas técnicas; Acerca con ~4.700 enlaces; «tamices» sin explicar.
- **M11. Detalles de pantallas (M).** El Cierre muestra «Casi» con 0 de 8; t23 figura como «gap» aunque existe `ht_a2m02_foto`; g45 («-mente») tiene 1 frase en su módulo frente a un mínimo de 10 que la prueba no comprueba; A1 no tiene evidencia en frases para ningún requisito.
- **M12. Calidad de frases (O, muestra de 80).** ≈20 % con algún problema (naturalidad, nivel o traducción); errores claros de traducción como «Usa gli avverbi» → «Él usa los adverbios»; 6,2 % de las frases con Tom o Mary; 47 % de traducciones hechas por IA.
- **M13. Pipeline poco reproducible (M).** Insumos bajados a mano sin checksums, modelos de voz en `~/Downloads`, 1,9 GB en 12 copias antiguas de la base de autoría, 7 scripts sin uso.

### DUDOSO (no se pudo confirmar; probar antes de actuar)

- Bucle en «Descubre» tras un error (el contador sube 1/15 → 2/16…): medido solo con respuestas erróneas y después de salir a la ficha; puede ser el reencolado previsto.
- Congiuntivo: posibles códigos de error que marcan formas válidas (`ERR_MAGARI_TENSE`, `OVERUSE_*`) y la explicación de «ne» con participio. Hace falta una gramática de referencia.
- Botón «Probar con el reconocimiento del navegador» en la app instalada: puede no funcionar; probar en el iPhone.

---

## 4. Qué sobra

- **Más auditorías de IA sobre el mismo contenido.** A1 se auditó tres veces y A2 tiene 10 archivos de veredictos: otra auditoría de IA no agrega una medida nueva. Mejor una muestra revisada por una persona.
- **Repetición masiva el mismo día:** «Práctica 2» y «Descubre» repiten las mismas frases de la unidad. Ese tiempo rinde más en producción corregida o en repaso al día siguiente.
- **Sombreo de 12 min por unidad** con evidencia débil: puede quedar en 3–4 min u opcional.
- **Cifras con precisión aparente:** minutos por unidad y horas por nivel a priori, mostrados como si fueran medidos.
- **Del detector y el catálogo:** códigos duplicados y códigos sin fuente.
- **En la interfaz:** los ~4.700 enlaces de Acerca, el texto largo de «Cómo empezar» y las herramientas técnicas mezcladas en Ajustes.
- **En el disco y el código:** 12 copias de la base (1,9 GB), 7 scripts sin uso, 5 exportaciones sin uso y la validación AJV en el arranque.

## 5. Qué falta

1. **Producción corregida con reintento:** escribir y decir desde el español en las cápsulas y en el repaso, con pista y segundo intento.
2. **Input extensivo y fácil:** lecturas graduadas al 95–98 % de cobertura, contadas por palabras, y escucha continua (no frases sueltas).
3. **Medida externa del usuario:** los modelos CILS A1 y A2 completos de la biblioteca, en condiciones reales y corregidos con su clave.
4. **Pruebas diferidas** (unidades cerradas hace ≥2 semanas, mezcladas, producción), mostradas como tendencia.
5. **Revisión humana de una muestra:** 40 frases y 2 textos por nivel, revisados por alguien que hable italiano, con el porcentaje de error declarado.
6. **Huecos contrastivos documentados:** ser/estar, «a me mi piace», geminadas, vocales, género de cognados, falsos amigos desde fuentes académicas.
7. **Vocabulario de frecuencia por lema,** con las 150–200 palabras frecuentes que faltan, empezando por «poi» e «infatti».
8. **Instrucciones de instalación en el iPhone,** recordatorio de copia de seguridad (fecha de la última) y avisos cuando no hay audio.
9. **Plan de B1 basado en textos:** leer Spunti intermedio y D'accordo! (ya en la biblioteca), verificar sus licencias y diseñar la unidad B1 como «texto + tarea», no como «cápsula + frases».

---

## 6. Recomendaciones en orden

Ordenadas por impacto en aprender y por costo. Cada una se decide aparte.

1. **Arreglar el detector (C1) y dejar de presentarlo como revisión (A4).** Corregir las sugerencias falsas y los falsos positivos, probar la sugerencia en las pruebas, ampliar con calcos reales y medir precisión y alcance con 100 frases escritas libremente. Costo bajo, impacto alto.
2. **Quitar la ventaja de repaso a los cognados (C2)** hasta que haya producción correcta, y añadir los cognados con género distinto. Costo bajo.
3. **Corregir la copia de seguridad (A11):** incluir las cápsulas y restaurar en una sola transacción. Costo bajo y protege tus datos.
4. **Decidir la visibilidad del repo (A12):** privado, o licencia y aviso explícitos. Es una decisión tuya.
5. **Usar A1 y medir antes de construir más (A14, A7):** terminar A1, hacer el CILS A1 de la biblioteca en condiciones reales y exportar los minutos reales. Congelar B1 hasta tener ese dato.
6. **Más producción corregida con reintento (A1, A3)** en las cápsulas y en el repaso de reglas.
7. **Input extensivo (A2, A8):** lecturas graduadas fáciles (al 95–98 %) desde fuentes abiertas de la biblioteca, contadas por palabras.
8. **Endurecer el hito (A6):** 3–4 opciones, 60 % por parte, un texto escrito de 70–90 palabras y el oral grabado y revisado con la rúbrica CILS.
9. **Rehacer la meta en horas (A5, M4):** una sola cifra por nivel, el ritmo en horas por semana y el avance mostrado con minutos reales.
10. **Ordenar el catálogo contrastivo y cubrir los huecos documentados (M1–M3).**
11. **Arreglos de pantalla y técnicos (M6–M11, M13):** avisos sin audio, «Casi» con 0 %, objetivos táctiles, validación al arranque, pytest en CI y pruebas menos acopladas.

---

## 7. Lo que nadie comprobó

- **Sin hablante nativo:** nada del italiano (frases, textos, cápsulas, examen) fue revisado por uno.
- **Audio:** ninguno de los clips de A1 y A2 fue escuchado.
- **iPhone:** no se probaron A2, el hito completo, el arranque, el micrófono, la grabación, el dictado real, el lector de pantalla ni el zoom al 200 %.
- **Horas:** son un modelo a priori (`timing.ts`); no hay uso real medido.
- **Calidad de las frases:** la evaluación de la muestra la hizo un solo evaluador sin nativo (margen de ±12 puntos sobre 40 frases).
- **Pruebas y dependencias:** los fallos de prueba por tiempo y los avisos de `npm audit` no se volvieron a ejecutar en la verificación.

## 8. Correcciones a los propios informes (para no repetir errores)

- **Persistencia del almacenamiento:** la auditoría de UX dijo que la app no la pide; sí la pide (`App.tsx:141`).
- **Repaso de frases:** «ninguna frase entra a FSRS» es falso. Entran las frases corregidas del alumno (`writing_fix`).
- **Calificación:** no es binaria, y la calificación inicial de una regla no sale solo de la elección.
- **Huecos:** completar un hueco pide escribir la palabra, así que no es reconocimiento puro.
- **Cobertura A2:** la prueba calcula 93/114 = 81,6 %, no 93/107. El margen sobre el 80 % es de 1,6 puntos.
- **Hito A2:** las preguntas de 2 opciones son el 84 %, no el 72 %. Eso aumenta la probabilidad de aprobar al azar.
- **Cita de Calvi 2004:** el texto dice «ingannevole trasparenza».
- **Alcance de las fuentes:** el proyecto sí declara que McManus y Marsden es «otro par de lenguas» y que Bonvino trata la comprensión.
