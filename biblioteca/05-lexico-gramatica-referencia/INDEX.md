# 05 · Léxico, gramática y referencia del italiano

Fecha de la búsqueda: 2026-12-14. Total descargado: 17 archivos, unos 10 MB (presupuesto: 500 MB, ningún archivo supera 100 MB).

Calidad: escala 1-5, donde 5 es lista o texto directamente utilizable para la app y 1 es poco útil.

Las licencias marcadas como «verificada» se comprobaron en la página de origen o en el texto de licencia del archivo. Las que no se pudieron comprobar aparecen como «no verificada».

---

## Archivos descargados

### frecuencia/

| archivo | título | fuente | contenido | URL | licencia verificada | utilidad para la app | calidad |
|---|---|---|---|---|---|---|---|
| `kelly_university-of-leeds_lista-frecuencia-italiano.xls` | Lista de frecuencia KELLY, italiano (hoja «Italian_for_Translators») | Universidad de Leeds, proyecto Kelly | 6.865 filas: lema, categoría gramatical y nivel CEFR en la columna «Points». A1: 1.013 · A2: 1.037 · B1: 1.040 · B2: 1.078 · C1: 1.044 · C2: 137 · sin nivel: 1.516 | https://ssharoff.github.io/kelly/it_m3.xls (página: https://ssharoff.github.io/kelly/) | **Sí.** Página de Kelly: «The lists are available under the CC BY-NC-SA 2.0 license.» Enlace al texto legal: creativecommons.org/licenses/by-nc-sa/2.0. La nota de Wiktionary «BY-ND-NC-SA 2.0» no es una licencia real y debe descartarse. | Muy alta: nivel CEFR por lema, base principal para ordenar el vocabulario por nivel. | 4 |
| `nvdb_pettarin_palabras.txt` | NVdB, Nuovo vocabolario di base (De Mauro et al., 2016), lista de lemas | Alberto Pettarin, repo `pettarin/nvdb` (archivado en 2018) | 7.180 líneas, un lema por línea | https://raw.githubusercontent.com/pettarin/nvdb/master/nvdb.words.txt | **Parcial.** El LICENSE del repo es CC BY 4.0 (texto completo en `nvdb_pettarin_licencia.txt`). Esa licencia cubre lo que aporta el repo, no necesariamente el texto original del NVdB, cuyos derechos no están aclarados. Uso personal: sí. Redistribución: no verificada. | Alta: vocabulario fundamental, sin nivel CEFR. Sirve como corte de «núcleo básico». | 4 |
| `nvdb_pettarin_split.txt` | NVdB con categoría gramatical por entrada | Pettarin, repo `pettarin/nvdb` | 7.248 líneas: lema y categorías (p. ej. «s.m.», «v.intr. e tr.») | https://raw.githubusercontent.com/pettarin/nvdb/master/nvdb.split.txt | Igual que el anterior (misma licencia del repo, misma reserva sobre el original). | Media-alta: lema más clase gramatical, útil para cruzar con KELLY por categoría. | 4 |
| `nvdb_pettarin_pdf-original-2016.pdf` y `nvdb_pettarin_pdf-original-2016.txt` | NVdB, PDF original (18 páginas) y su texto extraído con `pdftotext -layout` (1.231 líneas) | Pettarin (copia del PDF del repo) | Texto completo del diccionario con cabeceras y entradas | https://raw.githubusercontent.com/pettarin/nvdb/master/20170108.nvdb.pdf | Igual que el anterior. | Alta como fuente primaria. En el texto extraído no aparecen niveles explícitos (solo palabras como «fondamentale» dentro de entradas). | 4 |
| `nvdb_pettarin_readme.md` y `nvdb_pettarin_licencia.txt` | Metadatos del repo NVdB: README y LICENSE (CC BY 4.0) | Pettarin | Texto de licencia y descripción | https://github.com/pettarin/nvdb | Texto de licencia incluido. | Para atribución. No es lista. | — |
| `opensubtitles_hermitdave_it-50k-2018.txt` | Top 50.000 palabras italianas en subtítulos (OpenSubtitles, 2018) | hermitdave/FrequencyWords | 50.000 líneas «forma conteo», con formas flexionadas y sin lematizar | https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/it/it_50k.txt | **Sí.** README del repo: «MIT License for code. CC-by-sa-4.0 for content.» Wiktionary («Frequency lists/Italian») lo declara también CC BY-SA 4.0. | Alta para registro oral y coloquial, que complementa a KELLY. No tiene niveles. | 3 (ruido: nombres propios, formas sueltas) |
| `leipzig_wikipedia-it-2021-100k_palabras.txt` | Lista de palabras italianas, Wikipedia 2021 (Leipzig Corpora Collection) | Universidad de Leipzig, Wortschatz | 166.290 líneas «id palabra frecuencia» (incluye entradas no italianas) | https://downloads.wortschatz-leipzig.de/corpora/ita_wikipedia_2021_100K.tar.gz (se extrajo `…-words.txt`) | **No verificada.** La página de descargas no mostró texto de licencia legible desde esta sesión. Wiktionary la describe como CC BY 4.0 (dato secundario). | Media: vocabulario de registro enciclopédico. | 3 |

### gramatica/

| archivo | título | fuente | contenido | URL | licencia verificada | utilidad para la app | calidad |
|---|---|---|---|---|---|---|---|
| `wikipedia-it_grammatica-italiana.md` | Grammatica italiana | Wikipedia en italiano (REST API) | HTML con 13 secciones | https://it.wikipedia.org/api/rest_v1/page/html/Grammatica_italiana | **Sí.** Pie de it.wikipedia.org/wiki/Grammatica_italiana: «Il testo è disponibile secondo la licenza Creative Commons Attribuzione-Condividi allo stesso modo». | Visión general para mapear temas. No tiene reglas detalladas. | 3 |
| `wikibooks-it_italiano.md` | Wikibooks «Italiano» | it.wikibooks.org | HTML de la portada e índice del libro | https://it.wikibooks.org/wiki/Italiano | **Sí.** Pie: «Il testo è disponibile secondo la licenza Creative Commons Attribuzione-Condividi allo stesso modo». | Índice de capítulos gramaticales. Pendiente de revisar el contenido de cada capítulo. | 3 |
| `wikibooks-en_italian.md` | Italian (Wikibooks en) | en.wikibooks.org | HTML de la portada | https://en.wikibooks.org/wiki/Italian | **Sí.** Pie: «Creative Commons Attribution-ShareAlike License». | Índice y enlaces de estudio en inglés. | 3 |
| `wiktionary-en_appendix-italian-verbs.md` | Appendix:Italian verbs | en.wiktionary.org | HTML con la lista de verbos italianos agrupados por conjugación | https://en.wiktionary.org/wiki/Appendix:Italian_verbs | **Sí.** Pie de Wiktionary (comprobado en la página «Wiktionary:Frequency lists/Italian», del mismo sitio): «Definitions and other text are available under the Creative Commons Attribution-ShareAlike License». | Útil para verbos irregulares. Las tablas de conjugación completas están en cada página de verbo, que no se descargaron. | 3 |

### datos-abiertos/

| archivo | título | fuente | contenido | URL | licencia verificada | utilidad para la app | calidad |
|---|---|---|---|---|---|---|---|
| `apertium_spa-ita_diccionario-spa-ita.dix` | Diccionario bilingüe español-italiano (par Apertium) | Proyecto Apertium, repo `apertium/apertium-spa-ita` | XML con 16.732 entradas `<e>` con etiquetas morfológicas. Es el sentido español→italiano del par. | https://raw.githubusercontent.com/apertium/apertium-spa-ita/master/apertium-spa-ita.spa-ita.dix | **Sí.** Licencia GPL-2.0 (metadatos de GitHub, clave `gpl-2.0`). Texto en `apertium_spa-ita_licencia-gpl2.txt`. | Alta para el contraste ES→IT. Pero es un diccionario de máquina, sin niveles, y cada par debe revisarse uno a uno (la regla del proyecto sobre pivotes). **Atención:** GPL-2.0 es copyleft; antes de incrustar datos derivados en la app hay que decidir cómo se cumple. | 4 |
| `apertium_spa-ita_licencia-gpl2.txt` | Licencia GPL-2.0 (COPYING del repo) | GNU / Apertium | Texto de licencia | https://raw.githubusercontent.com/apertium/apertium-spa-ita/master/COPYING | — | Atribución. | — |
| `kaikki_wiktextract_italiano-muestra-3mb.jsonl` | Muestra de Wiktionary italiano en JSONL (kaikki.org / wiktextract) | kaikki.org (Tatu Ylonen, wiktextract) | 1.491 entradas completas. Es una muestra de los primeros 3 MB de un archivo de 779 MB. Cada línea tiene categoría, etimología, IPA, flexión y glosas en inglés. | https://kaikki.org/dictionary/Italian/kaikki.org-dictionary-Italian.jsonl | **Parcial.** Las páginas de kaikki revisadas no declaran licencia. El contenido deriva de Wiktionary (CC BY-SA, según el pie de Wiktionary). Redistribución: revisar antes de usarla en la app. | Muy alta para morfología (género, plural, verbos). Permite lematizar las formas de OpenSubtitles. | 4 |

### pronunciacion/

Carpeta creada y vacía. No se descargó nada de pronunciación (ver la sección siguiente).

---

## No descargado o recomendado

| recurso | estado | recomendación |
|---|---|---|
| Tatoeba italiano y español (`ita_sentences_detailed`, `spa_sentences_detailed`, `ita-spa_links.tsv`, `eng_sentences`) | **Ya estaba en `data/raw/`.** No se volvió a bajar. Licencia CC BY 2.0 FR, según el CLAUDE.md del proyecto (no re-verificada aquí). | Usar lo que ya existe. |
| kaikki.org Italian completo | 779 MB, supera el límite de 100 MB. Solo se bajó una muestra. | Si se necesita, filtrar en streaming en vez de bajarlo entero. |
| Piper, modelos `it_IT-paola-medium` e `it_IT-serena-high` | **Ya usados por el proyecto.** Modelo y licencia comprobados en el MODEL_CARD de Hugging Face: `paola` tiene dataset con licencia CC0; `serena` tiene dataset sintético con licencia CC-BY-4.0. El repo `rhasspy/piper-voices` declara MIT. No se descargó nada. | Anotar en la atribución del proyecto. |
| DOP (Dizionario d'ortografia e pronunzia, RAI) | **Fallo.** `dizionario.rai.it` no resuelve (error de conexión, código 000). `www.rai.it/dop/` devuelve 404. Se hicieron 2 intentos. | Reintentar más tarde o buscar la URL vigente. Licencia no verificada. |
| Treccani, «Grammatica italiana» | Página leída. No se guardó: no encontré licencia abierta en el pie de la página. | Usar solo como enlace de referencia. |
| Accademia della Crusca, consulenza linguistica | Página accesible, pero sin licencia visible. No se descargó. | Usar como enlace. Revisar sus condiciones de uso antes de copiar. |
| Serianni; Salvi–Vanelli («La grammatica italiana») | No son abiertos. No se buscaron versiones abiertas en detalle. | Descartar salvo que aparezca una edición con licencia. |
| CoLFIS (Laboratorio di Linguistica, SNS) y LIP (De Mauro et al.) | No descargados. CoLFIS tiene página de descarga (linguistica.sns.it/CoLFIS/Download_eng.htm), pero la licencia no se verificó. No encontré archivo abierto de LIP. | Revisar CoLFIS más adelante. |
| Lista Leeds para italiano (itWaC) | La página de listas no mostró un enlace legible al italiano. No descargado. | Revisar manualmente. |
| Apertium «it-es» | No existe con ese nombre. El par que existe es `spa-ita` (ver arriba). Los repos `apertium-ita` y similares son analizadores monolingües. | Usar `spa-ita`. |
| FreeDict ita-spa | No existe. El repo `freedict/fd-dictionaries` tiene ita-deu, deu-ita, spa-ast, spa-eng y spa-por, pero no ita-spa. | Descartado. |
| Lingua Libre | Documentación revisada: https://commons.wikimedia.org/wiki/Commons:Lingua_Libre. Datos estructurados CC0 y texto CC BY-SA, según el pie de Commons. No se bajó audio. | Usar solo metadatos si hacen falta. |
| Common Voice | Solo documentación. La URL que probé dio 404 y no verifiqué la licencia. No se bajó nada. | No bajar. |
| Wikidata | No se consultó (según la instrucción). | — |

---

## Hallazgos clave

1. **Niveles de KELLY (lemas con nivel CEFR).** A1: 1.013 · A2: 1.037 · B1: 1.040 · B2: 1.078 · C1: 1.044 · C2: 137. Suman 4.168 lemas entre A1 y B2 y 5.349 con nivel en total. Hay 1.516 filas sin nivel. Antes de usar la lista hay que limpiarla: tiene nombres propios (p. ej. «AIDS», «Dio», «Brianza») y lemas agrupados (p. ej. «il, lo, la»).

2. **NVdB.** Contiene 7.180 lemas. No tiene niveles en los archivos descargados, así que sirve como corte de vocabulario fundamental, no como nivel A1-B2.

3. **Licencias.**
   - KELLY es CC BY-NC-SA 2.0: uso no comercial, compatible con la regla de «uso solo personal» del proyecto. La duda marcada como «verificar» queda resuelta.
   - FrequencyWords y Wiktionary son CC BY-SA 4.0.
   - NVdB tiene CC BY 4.0 en el repo, pero los derechos del texto original no están aclarados.
   - Apertium es GPL-2.0, con implicaciones de copyleft si se incrusta en la app.

4. **Cómo cruzar las listas con el vocabulario de la app.**
   - Normalizar cada lema: quitar artículos y separar los lemas agrupados por comas.
   - Cruzar por lema y categoría gramatical (KELLY y NVdB tienen categoría; OpenSubtitles no).
   - Medir qué porcentaje del vocabulario de la app cae en cada nivel KELLY.
   - Para OpenSubtitles hay que lematizar primero, usando la muestra de kaikki.

   No leí en esta sesión el vocabulario de la app. Esto describe el método, no un resultado.

5. **Fuentes en la carpeta `data/`.** No se re-descargó Tatoeba porque ya estaba en `data/raw/`.

## Fallos y pendientes

- DOP: no accesible (2 intentos).
- Leipzig: licencia no verificada.
- Common Voice: 404 en la URL probada.
- Treccani y Crusca: licencia no verificada; no se guardaron.
- Nada de pronunciación se descargó: la carpeta `pronunciacion/` está vacía.
- Ningún archivo de esta biblioteca se revisó por un hablante nativo.

## Ronda 2: rescates (2026-12-14)

Vías usadas: descarga directa de páginas web y conversión a Markdown (`pandoc -f html -t gfm --wrap=none`); copia de archivo `web.archive.org/web/AAAAid_/URL` cuando la directa falló. No se bajó nada de audio ni listas grandes.

| archivo | título | autores/año | URL de origen | vía usada | licencia | utilidad | calidad 1-5 | LEÍDO/RESUMEN/MEMORIA |
|---|---|---|---|---|---|---|---|---|
| `gramatica/accademia-crusca_consulenza-linguistica.md` | Accademia della Crusca: índice de «Consulenza linguistica» (unas 50 consultas enlazadas) | Accademia della Crusca (sin autor) | https://www.accademiadellacrusca.it/it/consulenza | directo (200) y conversión a Markdown | no verificada (la página no muestra licencia en el texto convertido) | Solo sirve de índice. **No contiene** consultas sobre preposiciones, ausiliari, congiuntivo ni accenti: los enlaces que aparecen no son de esos temas. Hace falta buscar las consultas concretas | 2 | RESUMEN (índice; no se leyeron consultas) |
| `pronunciacion/dop-rai_archivo-2024_pagina.md` | DOP, Dizionario d'ortografia e di pronunzia (portada, segunda edición multimedia 2025) | RAI | https://dizionario.rai.it/ (sin conexión: código 000) | copia de archivo 2024 de `dizionario.rai.it` (la respuesta era gzip; se descomprimió) | no verificada | **Solo la portada.** Las entradas de ortografía y pronunciación no están en esta copia. Reintentar la búsqueda de entradas en otra ronda | 1 | RESUMEN (portada) |

**Estado de la lista de fallos de la ronda 1:**

| pendiente de ronda 1 | estado en ronda 2 |
|---|---|
| DOP (RAI) | **PARCIAL**: solo la portada, copia de archivo. Las entradas siguen **SIN ACCESO** en esta ronda |
| Treccani, «Grammatica italiana» | No reintentado en ronda 2 (no se guardó por licencia no verificada) |
| Accademia della Crusca, consulenza linguistica | **PARCIAL**: índice guardado; las consultas útiles para hispanohablantes **SIN ACCESO** por ahora |
| Serianni; Salvi–Vanelli | No son abiertos: descartados, como indicaba la ronda 1 |
| CoLFIS (SNS) y LIP | No reintentados en ronda 2 |
| Lista Leeds para italiano (itWaC) | No reintentada en ronda 2 |
| Leipzig (licencia no verificada) | **SIN VERIFICAR**: la página de corpora.uni-leipzig.de (`ita_wikipedia_2021`, versiones `/en?` y `/en/res?`) no muestra el texto de licencia en la copia descargada. Sigue como «no verificada» |
| Common Voice (solo documentación) | **SIN VERIFICAR**: la página de datasets es una aplicación que carga por JavaScript y en el HTML descargado no aparece la licencia. No se bajó nada |
| Lingua Libre, Wikidata, Tatoeba, kaikki completo | Sin cambios respecto a la ronda 1 |

**Ficheros que se borraron en esta ronda:** ninguno dentro de esta carpeta. Las páginas fallidas (Cervantes, DOP sin conexión) estaban en la carpeta de scripts de la ronda, fuera de `biblioteca/`.
