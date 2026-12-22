# Auditoría de contenido A1–A2 (2026-12-22)

Tarea 8 del plan `planes/2026-12-20-auditoria-cursos-reales-b1.md`.

**Qué es y qué no es.** Dos auditores de IA (modelo Opus), cada uno sin ver el trabajo del otro, revisaron una muestra del contenido. No es una revisión de un hablante nativo y no la reemplaza: dos IA pueden equivocarse en lo mismo.

## Resultado en una línea

De las frases revisadas, los dos auditores coinciden en que 9 de 697 (1,3 %) tienen un problema; casi todos son traducciones al español que no correspondían al italiano. En las lecturas escritas por la IA coinciden en 44 puntos repartidos en 22 de 125 textos; la mitad son preguntas de comprensión mal planteadas. Todo lo coincidente se corrigió.

## Qué se revisó

| | Revisado | Total publicado | Cómo se eligió |
|---|---|---|---|
| Frases de ejercicios | 697 (A1 340, A2 357), de 127 unidades | 6.360 | cerca del 10 % de cada unidad, al azar, más 79 frases añadidas el mismo día |
| Lecturas escritas por la IA | 125 textos (A1 42, A2 83), 1.225 frases, con sus preguntas | 125 de 169 lecturas | todas |

No se revisaron: las otras 5.663 frases, las 44 lecturas tomadas de libros abiertos, las fichas de las unidades ni el audio.

Cada auditor juzgó: si el italiano es correcto y natural, si el español dice lo mismo, si el nivel corresponde y, en las lecturas, si cada pregunta tiene una sola respuesta que se apoya en el texto.

## Frases

| | Auditor A | Auditor B | Los dos |
|---|---|---|---|
| Sin problema | 683 | 685 | |
| Español no corresponde | 8 | 8 | |
| Italiano dudoso | 3 | 2 | |
| Fuera de nivel | 2 | 2 | |
| Inadecuada | 1 | 0 | |
| **Marcadas** | **14 (2,0 %)** | **12 (1,7 %)** | **9 (1,3 %)** |

Por nivel, marcadas por los dos: A1 1 de 340 (0,3 %); A2 8 de 357 (2,2 %).

Unidades con más fallas: u128 (plurales en -chi/-ci) 4 y u127 (adverbios en -mente) 2. Las otras tres están en u02, u91 y u114, una cada una.

**Lo más importante de esta tabla:** 6 de las 9 fallas están entre las 79 frases añadidas el 2026-12-22, que habían sido aprobadas ese mismo día por dos auditores con el modelo Sonnet (7,6 % de falla). En las otras 618 frases de la muestra hay 3 (0,5 %). Es decir, la auditoría con Sonnet dejó pasar traducciones malas que Opus sí detectó. Las otras 10 frases de esa tanda que no cayeron en la muestra no se volvieron a revisar.

Qué se hizo con las 9 (registro en `content/audits/2026-12-22-contenido-a1-a2-frases.json`):

- 7 con el español corregido (el italiano no cambia): s_14031086, s_399698, s_1227952, s_1269687, s_865015, s_1712673, s_3441624.
- 2 retiradas: s_4656878 (italiano dudoso: «mi sta aspettando quando torno») y a_d1b8f5d4 (futuro anteriore, fuera de A2).

Las 8 que marcó un solo auditor quedaron sin tocar, anotadas en `docs/dudas-italiano.md` (42–49).

## Lecturas escritas por la IA

| | Auditor A | Auditor B |
|---|---|---|
| Textos con algún problema | 32 de 125 | 29 de 125 |

| Puntos | Los dos | Uno solo |
|---|---|---|
| Pregunta de comprensión (ambigua, evidencia mal señalada, opciones confusas) | 22 | 3 |
| Italiano (poco natural o incoherente con el resto del texto) | 17 | 15 |
| Español | 5 | 17 |
| **Total** | **44** | **35** |

Por nivel, puntos coincidentes: A1 7, A2 37. Los textos con más puntos: `ls_a2m09` (6), `ls_a2m05_largo`, `ls_a2m08` y `ls_a2m10` (5 cada uno), `ls_m12_largo` (3). En tres de ellos el problema era el mismo: las preguntas no señalaban la frase que las responde.

Los puntos coincidentes se corrigieron en `content/readings/` y, cuando el texto sale de ahí, en `scripts/autorales.py` (41 ediciones en 23 archivos). Los 35 que marcó uno solo están en `docs/dudas-italiano.md` (50–63). Varios de los de español son claros (palabras regionales como «arriendo» o «bótala», concordancias) y conviene aplicarlos en una pasada aparte.

## Qué concluir

- La tasa de falla de las frases antiguas (0,5 % en la muestra) es baja. Con 618 frases revisadas, lo razonable es esperar que en las 6.360 queden algunas decenas de frases con el español impreciso.
- Lo nuevo falla más que lo viejo. Toda tanda nueva debe auditarse con Opus, no con Sonnet.
- Las lecturas de la IA tienen más problemas que las frases, sobre todo en las preguntas y en la coherencia de los diálogos largos de A2.
- Sigue sin haber revisión de un hablante nativo ni escucha del audio nuevo.

Datos de trabajo (no versionados): `data/work/auditoria8/`.
