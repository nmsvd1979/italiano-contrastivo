# Material abierto de italiano y proyectos de referencia (estado diciembre de 2026)

Fecha de la búsqueda: 2026-12-16. Solo lectura del repositorio; no se descargó ningún dataset ni archivo grande.

## Resumen

- **Audio de nativos con licencia abierta y utilizable**: el mejor hallazgo es **M-AILABS** (Italiano, 127 h 40 min, licencia de estilo BSD que permite uso comercial y redistribución con mención). Le sigue **Multilingual LibriSpeech (MLS)** en italiano (CC BY 4.0). Ambos son lectura de LibriVox, o sea voces de voluntarios y textos de dominio público, no conversación. **Common Voice** tiene CC0 en la ficha del dataset, pero sus condiciones de la plataforma Mozilla Data Collective prohíben redistribuir y derivar salvo lo que permita cada licencia de consumidor: no sirve para publicar clips en una web.
- **Texto real abierto**: **Wikinotizie** (CC BY 2.5, confirmado en Meta) y **Wikipedia en italiano** (CC BY-SA 4.0 más GFDL, confirmado en it.wikipedia). No encontré un corpus abierto de textos B1–B2 con licencia clara; los candidatos (Università per Stranieri di Perugia, UT Austin «Giornate italiane») no pudieron leerse en su página de licencia.
- **Audio de Tatoeba**: CC BY 2.0 FR en texto (confirmado en tatoeba.org/en/terms_of_use); el audio depende de cada contribuyente (CC BY, BY-SA, BY-NC o sin licencia). Ya se usa.
- **Lo que NO se puede usar para publicar**: podcasts de aprendizaje (Easy Italian, News in Slow Italian, SBS) sin licencia visible; OpenSubtitles y TED no pudieron leerse (403 y 404).
- **Proyectos de código abierto**: LibreLingo (AGPL-3.0), Lute v3 (MIT), FSRS4Anki (MIT), wordfreq (código Apache 2.0, datos CC BY-SA 4.0), LinguaCafe (GPL-3.0, sin leer en fuente primaria).

## Leyenda

- **CONFIRMADA**: licencia leída en la página oficial o el repositorio de la fuente, con cita literal.
- **CONFIRMADA EN BUSCADOR**: aparece en un fragmento de búsqueda de una fuente oficial; no se abrió la página completa.
- **NO CONFIRMADA**: no pude leer la licencia en la fuente. No usar hasta verla.
- **Redistribución en app personal publicada en web**: sí = la licencia permite publicar el material (con mención); NC = solo uso no comercial (válido para app personal sin publicidad ni cobro); ND = no se puede recortar ni adaptar; SA = las obras derivadas heredan la misma licencia.

---

## 1. Audio de nativos

### 1.1 M-AILABS (Speech Dataset, Italiano it_IT)
- **Qué es**: audiolibros de LibriVox leídos y segmentados, con textos de dominio público.
- **Nivel**: literario antiguo (textos publicados entre 1884 y 1964 según la fuente); no es lenguaje conversacional.
- **Cantidad**: 127 h 40 min de audio para italiano; 14 GiB en disco, 9,5 GiB de descarga (tabla de estadísticas del repositorio).
- **Licencia**: CONFIRMADA en https://github.com/imdatceleste/m-ailabs-dataset. Cita literal: «Redistribution and use in any form, including any commercial use, with or without modification are permitted» y «provided that the following conditions are met: Redistributions of source data must retain the above copyright notice». Textos y audios en dominio público, «except for Ukrainian».
- **Redistribución en app personal pública**: sí, con mención y conservación del aviso de copyright. Permite recortar y adaptar.
- **Formato**: archivos de audio y texto segmentados; descarga desde el sitio del proyecto (el repositorio de GitHub solo contiene la licencia y la ficha; el enlace de descarga no se probó).
- **Advertencia**: no hay dato sobre si los lectores son hablantes nativos. Es la fuente de audio con mayor volumen y licencia más abierta que encontré.

### 1.2 Multilingual LibriSpeech (MLS), italiano
- **Qué es**: corpus de audiolibros de LibriVox en varios idiomas, con transcripciones alineadas.
- **Cantidad**: en Hugging Face, la partición de entrenamiento italiana tiene 59.623 enunciados. El artículo da 279,43 h para italiano, pero no pude confirmar que esa cifra sea de entrenamiento (NO CONFIRMADA en la tabla).
- **Licencia**: CONFIRMADA en https://www.openslr.org/94: «License: CC BY 4.0».
- **Redistribución en app personal pública**: sí, con atribución; permite adaptar y uso comercial. Es la licencia más clara del grupo.
- **Formato**: FLAC (ASR original 15 GB) y Opus comprimido (3,8 GB) según OpenSLR; el tamaño del subconjunto italiano no se midió.
- **Advertencia**: el mismo origen que M-AILABS (lectura de LibriVox); no añade variedad de registro.

### 1.3 Common Voice (italiano)
- **Qué es**: grabaciones de voluntarios leyendo frases; las frases son de dominio público.
- **Cantidad**: en Mozilla Data Collective, la versión 24.0 «Scripted Speech Italian» aparece con 279.997 clips y 422,37 h (fragmento de búsqueda; la página completa no cargó).
- **Licencia de la ficha**: CONFIRMADA EN BUSCADOR como CC0-1.0 para la versión 24.0 (https://datacollective.mozillafoundation.org/datasets/cmn2h0yei01msmm07u8z5vu87 redirige a mozilladatacollective.com). La versión 25.0 no mostró licencia y la página de la versión 24.0 no cargó en la lectura completa.
- **Condiciones de la plataforma (LEÍDAS)**: https://mozilladatacollective.com/terms. Cita literal: «Your rights to use any Dataset are solely as granted in that Data Consumer License»; «prohibits distributing Datasets (except as expressly permitted in the Data Consumer License)»; «shall not scrape, mirror, or redistribute the Dataset»; sobre derivados, que las salidas sintéticas «are clearly disclosed to downstream users as machine-generated». Las condiciones concretas están en la licencia de consumidor de cada proveedor, que no se leyó.
- **Redistribución en app personal pública**: **NO** según las condiciones de la plataforma, aunque la ficha diga CC0. Solo se podría usar con la licencia de consumidor en la mano, y aun así la prohibición de «mirror» complica publicar clips. Tratar como no redistribuible (coincide con la decisión previa del proyecto).
- **Estado de la cuestión**: el sitio de términos de Common Voice (common-voice.mozilla.org/en/terms) no resolvió DNS desde aquí.

### 1.4 Lingua Libre (Wikimedia Commons, italiano)
- **Qué es**: palabras y frases sueltas grabadas por voluntarios (pronunciación de palabras, no diálogos).
- **Cantidad**: la categoría «Lingua Libre pronunciation-ita» tiene 12.640 archivos (leído en Commons). El proyecto declara más de 1,4 millones de grabaciones en todos los idiomas (meta.wikimedia.org/wiki/Lingua_Libre).
- **Licencia del proyecto**: la página de Meta dice «published under free licence» y «Text is available under the Creative Commons Attribution-ShareAlike License», pero aplica esa licencia al texto de la wiki, no a las grabaciones. Sin cita de la licencia de las grabaciones.
- **Licencia por archivo**: NO CONFIRMADA a nivel de categoría. Hay que leer la plantilla de licencia de cada archivo en Commons (el proyecto ya atribuye 6 clips como CC BY-SA 4.0, pero eso no basta para todo el corpus).
- **Redistribución**: depende del archivo; si es CC BY-SA, sí con mención y compartir igual.
- **Formato**: WAV por archivo con nombre `LL-Q652 (ita)-<hablante>-<palabra>.wav`; la muestra de la biblioteca dura 1,2 s.

### 1.5 Wikimedia Commons (pronunciaciones fuera de Lingua Libre)
- No se investigó a fondo en esta pasada. Pendiente: categorías de pronunciación italiana en Commons y su licencia por archivo.

### 1.6 Tatoeba, audio por contribuyente
- **Licencia del texto**: CONFIRMADA en https://tatoeba.org/en/terms_of_use (sección 6.2): «the default Creative Commons Attribution 2.0 France license (CC-BY 2.0 FR) for the use of textual sentences». Exige citar el autor: «using, reusing, modifying and distributing the sentence is only allowed if the name of the author is cited».
- **Audio**: CONFIRMADA la regla general: «which can be contributed under different Creative Commons licenses, involving other conditions». Cada grabación tiene la licencia que eligió su autor (puede ser BY, BY-SA, BY-NC o sin licencia pública). Ya medido en el repositorio: 1.591 frases con audio, todas CC BY 4.0 y del mismo usuario (fuente interna del proyecto).
- **Redistribución**: sí para las grabadas en CC BY o BY-SA, con mención del autor; no para las sin licencia.

### 1.7 Liber Liber (audiolibros de dominio público)
- No se encontró la página oficial de condiciones de uso (liberliber.it); la búsqueda devolvió términos de otras bibliotecas. **NO CONFIRMADA** como política general.
- Un PDF distribuido por Liber Liber (copia en un servidor universitario) indica CC BY-NC-ND 2.0 Italia. Es **por obra**, no por sitio: cada obra tiene su licencia.
- **Redistribución**: NC-ND no permite adaptar (no sirve para recortar a niveles), y NC no permite uso comercial.
- Pendiente: leer la página de cada obra.

### 1.8 LibriVox (italiano)
- **Licencia**: CONFIRMADA en https://wiki.librivox.org/index.php/Copyright_and_Public_Domain: los voluntarios «are agreeing to release the audio files you make into the public domain». No usan Creative Commons.
- **Regla de dominio público usada**: «Works published 96 years ago or earlier» (ley de EE. UU.). Para 2026 implica obras publicadas hasta alrededor de 1930. Es una regla de EE. UU.; la ley italiana puede ser distinta (la fuente lo advierte).
- **Redistribución**: sí, es dominio público; con atribución es cortés.

### 1.9 VoxPopuli (italiano)
- **Cantidad**: 91 h transcritas para italiano (ficha del repositorio, 306 hablantes).
- **Licencia**: CONTRADICTORIA. El README de https://github.com/facebookresearch/voxpopuli dice «VoxPopuli Data | CC0 (see also European Parliament's legal notice for the raw data)». El archivo LICENSE del mismo repositorio dice «Attribution-NonCommercial 4.0 International (CC BY-NC 4.0)». Hasta resolverlo, tratar como NC.
- **Contenido**: sesiones del Parlamento Europeo; lenguaje político y ritmo rápido. Poco útil para B1–B2 de conversación.

### 1.10 Podcasts y radios
- **Easy Italian** (Easy Languages): no se encontró licencia en los fragmentos; el RSS abierto cubre metadatos, no transcripciones. **NO CONFIRMADA** → asumir copyright.
- **News in Slow Italian**: sin licencia encontrada en fragmentos. **NO CONFIRMADA**.
- **SBS «Slow Italian, Fast Learning»**: transcripciones bilingües en la web, sin licencia encontrada. **NO CONFIRMADA**.
- **RAI**: no investigado en esta pasada. Pendiente.
- **Easy News Italian**: transcripciones en la web, sin licencia encontrada. **NO CONFIRMADA**.

---

## 2. Textos reales por nivel

### 2.1 Wikinotizie (italiano)
- **Qué es**: noticias escritas por voluntarios.
- **Licencia**: CONFIRMADA en https://meta.wikimedia.org/wiki/Wikinews/License: «implement the CC-BY-2.5 license across all language versions of Wikinews». Decisión de 2005; se aplica a la edición italiana por ser una versión lingüística.
- **Redistribución**: sí, con atribución; permite adaptar y uso comercial (CC BY 2.5). Advertencia: el manifiesto italiano de Meta dice «CC BY 2.5» para «Wikipedia», lo que probablemente es un error de denominación.
- **Cantidad**: NO MEDIDA; no encontré el número de artículos italianos ni su extensión.
- **Nivel**: noticias reales, lenguaje periodístico; sirve para B1–B2 con glosas.

### 2.2 Wikipedia en italiano
- **Licencia**: CONFIRMADA en https://it.wikipedia.org/wiki/Wikipedia:Copyright: «È garantito il permesso di copiare, distribuire e/o modificare i testi di Wikipedia secondo le condizioni delle licenze» (CC BY-SA 4.0 y GFDL 1.3 o posterior).
- **Redistribución**: sí, con atribución y misma licencia (SA). Una versión simplificada es una obra derivada: debe quedar bajo CC BY-SA 4.0 y citar el origen.
- **Cantidad**: NO MEDIDA en esta pasada.
- **Nivel**: texto enciclopédico; útil para B2 de lectura, no para A1–B1 sin simplificar.

### 2.3 Vikidia (italiano)
- **Licencia**: NO CONFIRMADA para it.vikidia. Las ediciones francesas indican CC BY-SA 3.0 (fr.vikidia.org/wiki/Vikidia:Droit_d'auteur, lectura en buscador), y la ficha de Simple Wikipedia dice CC BY-SA 3.0 para el proyecto. Hay que leer la página de la edición italiana.
- **Nivel**: lenguaje sencillo para niños; útil como puente hacia B1.

### 2.4 Università per Stranieri di Perugia, recursos abiertos (OER)
- **Qué es**: colección de materiales de italiano para extranjeros con vídeos, audio, vocabulario y ejercicios.
- **Nivel**: el buscador indica B1, B2 y C1 (no leído en la página).
- **Licencia**: NO CONFIRMADA. La página https://unistrapg.it/en/... no cargó (error de certificado). Pendiente.
- **Cantidad**: NO MEDIDA.

### 2.5 UT Austin, «Giornate italiane» (Pressbooks)
- **Qué es**: libro de texto abierto de italiano.
- **Licencia**: CONFIRMADA EN BUSCADOR como CC BY-NC-SA 4.0 (utexas.pressbooks.pub/le-giornate-italiane). No se abrió la página completa.
- **Redistribución**: NC (solo uso no comercial) y SA.
- **Nivel**: NO CONFIRMADO (el buscador no lo indica).

### 2.6 Liber Liber y Wikisource (dominio público)
- Ver 1.7 (licencia por obra). Los textos de dominio público (antes de 1930 según la regla de LibriVox) son literatura antigua: apta para comprensión avanzada (B2+), no para B1.
- **Wikisource (italiano)**: no investigado a fondo en esta pasada.

### 2.7 Noticias fáciles («Due parole», «Informazione Facile», ANSA)
- No encontré una licencia abierta para estos sitios en esta pasada. **NO CONFIRMADA**. Asumir copyright.

### 2.8 Subtítulos (OpenSubtitles, TED)
- **OpenSubtitles**: la página de términos (https://www.opensubtitles.org/en/tos) devolvió 403. **NO CONFIRMADA**.
- **TED**: la página de términos de TEDx devolvió 404. La afirmación de que las transcripciones son CC BY-NC-ND **no pudo verificarse** en esta pasada.

### 2.9 Diálogos abiertos y cursos OER
- **Passo dopo passo: Italiano 1** (LibreTexts, CC BY-NC-SA 4.0) ya está en `docs/fuentes-abiertas-a1-a2.md`; no re-verificado aquí.
- **Essex (open.essex.ac.uk)**: lecturas de B1/B2 mencionadas en buscador; licencia NO CONFIRMADA.
- Pendiente: cursos OER de universidades españolas o latinoamericanas para italiano (no buscado en esta pasada).

### 2.10 Exámenes de muestra (CILS, PLIDA, CELI, CERT.IT)
- No se revisaron de nuevo las condiciones de redistribución. La nota previa del repositorio (`biblioteca/README.md`) los trata como de derechos reservados y solo sirven como modelo de formato. Esa decisión se mantiene; no se contradijo aquí.

---

## 3. Datos lingüísticos

### 3.1 Kaikki (Wiktextract, datos de Wiktionary)
- **Licencia de los datos**: NO CONFIRMADA. https://kaikki.org/dictionary/rawdata.html no contiene licencia (lectura completa); pide citar a Tatu Ylonen (LREC 2022) y enlazar a kaikki.org.
- **Código**: MIT (https://github.com/tatuylonen/wiktextract/blob/master/LICENSE). Los archivos bajo `tests/` están bajo licencia de Wiktionary (CC BY-SA o GFDL).
- **Acento tónico / IPA**: NO CONFIRMADO. La página no lo describe.
- **Advertencia**: el contenido original de Wiktionary es CC BY-SA (no se leyó la página de licencia de Wiktionary en esta pasada). Tratar Kaikki como derivado de CC BY-SA hasta leer su licencia.

### 3.2 wordfreq (listas de frecuencia)
- **Licencia**: CONFIRMADA en https://github.com/rspeer/wordfreq. Código Apache; datos «may be redistributed under a Creative Commons Attribution-ShareAlike 4.0 license».
- **Italiano**: soportado, con 7 fuentes (Wikipedia, subtítulos, noticias, libros, web, Twitter, Reddit) y lista «large».
- **Atribución obligatoria**: crédito a SUBTLEX («Wordfreq and code derived from it must credit the SUBTLEX authors») y a Google Books Ngrams.
- **Advertencia**: el formato CSV no lleva atribución, por lo que «does not follow the CC-By-SA license». Si se publica, usar un formato con atribución.

### 3.3 Morph-it!
- **Licencia**: NO CONFIRMADA en la página oficial. Los paquetes derivados (lectura en buscador) citan CC BY-SA 2.0 y GNU LGPL como licencias duales.
- **Uso**: lematización y formas flexionadas para italiano; útil para generar ejercicios de morfología.

### 3.4 NVdB (Nuovo Vocabolario di Base, De Mauro)
- Sin cambios respecto de `docs/specs/2026-12-15-to-be.md`: licencia NO CONFIRMADA. Solo referencia interna.

### 3.5 CEFRLex / listas CEFR para italiano
- **No encontré ninguna lista CEFRLex para italiano** (cental.uclouvain.be trae FLELex, SVALex, EFLLex, NT2Lex, ELELex, DAFlex y SweLLex). **Gap confirmado**.
- Alternativa: CoLFIS (CNR), lista de frecuencia del italiano escrito, no CEFR. Licencia NO CONFIRMADA.

### 3.6 PAISÀ (corpus web de italiano, ~250 M palabras)
- **Licencia**: los registros no coinciden. Un registro dice CC (BY-SA y BY-NC-SA); el registro CLARIN/Eurac dice CC BY-NC-SA 4.0. Como mínimo es NC. **NO CONFIRMADA** en la página oficial.
- **Uso**: frecuencia y ejemplos de contexto; no para publicar fragmentos sin revisar la licencia exacta.

### 3.7 Corpus de aprendices

- **CORITE (Bailini)**: corpus de italiano escrito por hispanohablantes; 385 textos y 103.147 palabras (artículo CHIMERA 2018; el recuento anterior era de 257 textos y unas 70.300 palabras). Anotado por nivel de competencia; **no se confirmó anotación de errores** en los resúmenes. Acceso en CATMA y en corespiycorite.altervista.org. **Licencia**: NO CONFIRMADA. Pendiente: pedir el acceso o leer el libro (Bailini, 2016, «La interlengua de lenguas afines»).
- **CORESPI**: corpus paralelo de italianos que aprenden español; sirve para comparar, no para la app.
- **MERLIN**, **VALICO**, **CELI**, **LIPS**, **COLI**: no investigados en esta pasada. MERLIN ya está confirmado en el repositorio (CC BY-SA 4.0).

### 3.8 Falsos amigos español–italiano
- No encontré un diccionario abierto con lista completa. Hay listas en blogs (MosaLingua), material de Camerino (unicas.it), y estudios en LINCS 2020 y ELA (UNAM). **Gap**: sin licencia clara ni lista reutilizable. Se puede construir una lista propia citando estos trabajos.

---

## 4. Proyectos de código abierto de referencia

| Proyecto | Licencia | Idea concreta que aporta | Fuente |
|---|---|---|---|
| **LibreLingo** | AGPL-3.0 (el contenido de los cursos puede tener otra licencia, por ejemplo CC) | Cursos escritos en YAML, convertidos a JSON para una app ligera con repetición espaciada. Es el mismo patrón que el proyecto (contenido como datos, app estática). | https://github.com/LibreLingo/LibreLingo |
| **Lute v3** (LuteOrg) | MIT (según el repositorio, lectura en buscador) | Lectura de textos reales con seguimiento de palabras nuevas y glosas; idea de «leer para aprender vocabulario». | https://github.com/LuteOrg/lute-v3 |
| **LinguaCafe** | GPL-3.0 (según AlternativeTo, fuente secundaria) | Lectura de textos y subtítulos con diccionario integrado; autohospedado. La idea de glosar al pasar el cursor sirve para textos de la Biblioteca. | https://github.com/simjanos-dev/LinguaCafe (no abierto; leído solo por terceros) |
| **FSRS4Anki** | MIT (leída en el repositorio) | Planificador de repetición espaciada que ajusta sus parámetros a tu historial; desde Anki 23.10 viene integrado. Relevante para el planificador de la app (que ya usa ts-fsrs). | https://github.com/open-spaced-repetition/fsrs4anki |
| **wordfreq** | Código Apache; datos CC BY-SA 4.0 (leída) | Frecuencias por idioma con fuentes múltiples, para ordenar vocabulario por frecuencia en italiano. | https://github.com/rspeer/wordfreq |

**No investigados en esta pasada** (quedan como pendientes): Kimchi, jidoujisho, complementos de Anki para cloze, proyectos de «comprehensible input» para italiano en GitHub y otras apps PWA de idiomas.

---

## 5. Conclusiones para la app

1. **Audio de nativos sin riesgo de licencia**: M-AILABS (127 h, licencia permisiva) y MLS italiano (CC BY 4.0). Ambos son lectura, no diálogo. Antes de usarlos hay que escuchar muestras y comprobar la calidad.
2. **Common Voice**: no publicar clips. Su CC0 en la ficha no basta por las condiciones de la plataforma.
3. **Texto real para B1–B2**: Wikinotizie (CC BY 2.5) y Wikipedia (CC BY-SA 4.0) son los únicos verificados con licencia clara. La simplificación es obra derivada; con SA hay que mantener la licencia.
4. **Evitar** para publicar: podcasts sin licencia, OpenSubtitles y TED (no verificados), NC-ND (Liber Liber por obra), VoxPopuli (contradictorio).
5. **Pendiente de lectura prioritaria**: licencia de Perugia OER y de Giornate italiane en su página; Lingua Libre por archivo; Vikidia it; OpenSubtitles y TED por otra URL; Kaikki (acento tónico); Morph-it! en su página oficial; PAISÀ en su página oficial.

## 6. Límites de esta búsqueda

- Herramientas: unas 50 llamadas de búsqueda y lectura en varias rondas; varias páginas devolvieron 403, 404, 301 o error de certificado y se marcaron como NO CONFIRMADA.
- Mozilla Data Collective: la ficha de Common Voice 24.0 se leyó por fragmento de búsqueda, no en la página completa.
- No se midieron las horas ni los textos italianos de Wikinotizie, Wikipedia ni Perugia.
- No se revisaron las condiciones de LibriVox fuera de EE. UU.
