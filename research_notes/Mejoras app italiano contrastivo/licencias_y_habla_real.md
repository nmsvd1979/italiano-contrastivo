# Licencias verificadas y material de habla real (italiano)

Fecha: 2026-12-16. Uso previsto: app personal, no comercial, publicada en GitHub Pages (sin publicidad ni cobro).

## Cómo leer este documento

- **Lectura literal**: texto copiado de la página de la fuente (o de su API) y citado. Es lo que se puede afirmar sin interpretar.
- **Interpretación**: mi lectura jurídica de esos textos. No soy abogado; esto no sustituye una consulta legal.
- **CONFIRMADA**: leí la licencia en la fuente oficial (página o repositorio) en esta sesión.
- **CONFIRMADA EN BUSCADOR**: la licencia aparece en un fragmento de buscador de una fuente oficial, pero no pude abrir la página completa.
- **NO CONFIRMADA**: no pude leer la licencia en su fuente. No usar hasta verla.
- **NC / SA / ND**: no comercial / compartir igual / sin obras derivadas. «ND» impide recortar o adaptar (un audio recortado o un texto simplificado es obra derivada).
- **Veredicto**: «Sí» = se puede publicar dentro de la app con atribución (y SA si corresponde); «Sí, con filtro» = solo los ítems que cumplan una condición comprobable por archivo; «Solo enlazar» = no copiar el material, solo apuntar a la fuente; «No usar» = no reutilizar.

---

## A. Verificaciones de licencia (prioridad)

### A1. Common Voice italiano

**Veredicto: NO publicar clips en la app ni alojarlos en GitHub Pages. Solo enlazar el portal si hace falta.**

Lo leído (literal):

- Términos de la plataforma Mozilla Data Collective, https://mozilladatacollective.com/terms (leído):
  - Sección 1(e): «Your rights to use any Dataset are solely as granted in that Data Consumer License.»
  - Sección 2(b)(ix)(A) y (B): se prohíbe «mirroring, duplicating or reproducing the Dataset in whole or in substantial part» y «hosting, storing or making the Dataset available on any platform, server or repository other than the Platform».
  - Apéndice 1, punto 8: «scrape, mirror, or redistribute the Dataset».
  - Sección 2(b)(i): se prohíbe «create derivative works from» un Dataset, salvo lo que permita la licencia de consumidor.
- Comunidad / playbook de Common Voice, https://common-voice.github.io/community-playbook/sub_pages/cc0waiver_process.html (leído): «Mozilla Common Voice datasets are released under a CC0 "No Rights Reserved" License and are part of the public domain.»
- Anuncio de Mozilla Data Collective, https://discourse.mozilla.org/t/exciting-news-mozilla-data-collective/145191 (leído): los datasets existentes «will continue to be accessible under the CC-0 licence they were released with».
- Ficha del dataset italiano:
  - Versión 24.0 (Scripted Speech Italian, https://datacollective.mozillafoundation.org/datasets/cmj8u3p9q00chnxxb5fj12aw8): **CONFIRMADA EN BUSCADOR**, no leída en la página completa (la página redirige y es JavaScript). El fragmento dice «License: CC0-1.0», 279.997 clips, 422,37 h (362,33 h validadas), 7.319 hablantes, y en las restricciones de uso: prohibido «re-host or re-share this dataset» y «determine the identity of speakers».
  - Versión 25.0 (https://datacollective.mozillafoundation.org/datasets/cmn2h0yei01msmm07u8z5vu87): **CONFIRMADA EN BUSCADOR**: «CC0-1.0», publicada 23/03/2026, con cláusula de no identificar hablantes. Al abrir la URL hoy, la página de la 25.0 dice «Sorry, this dataset has been removed». No pude verificar la ficha viva.
- Hugging Face: el README de `mozilla-foundation/common_voice_17_0` no trae campo de licencia («currently empty»). Un fragmento de búsqueda indica que los espejos antiguos como `common_voice_11_0` llevan la etiqueta `cc0-1.0`; no lo pude leer en la API (no devolvió la etiqueta).
- https://commonvoice.mozilla.org/en/terms devolvió 401 y el dominio de términos no resolvió; **los términos de Common Voice no los pude leer**.

Interpretación:

1. La **licencia del dato** (CC0, según la ficha y el playbook) y las **condiciones de uso del portal** (Data Collective) son dos capas distintas. CC0 es una renuncia de derechos sobre el contenido. El portal, en cambio, impone condiciones contractuales a quien descarga por esa vía, y prohíbe expresamente volver a alojar y redistribuir.
2. Por tanto, la cláusula «CC0» no basta para publicar. Hay un conflicto literal entre la ficha 24.0 (CC0 + prohibición de re-alojar) y la licencia pública.
3. Una vía con CC0 más limpia sería un espejo antiguo en Hugging Face (`mozilla-foundation/common_voice_*`, etiqueta `cc0-1.0`). Pero el propio Mozilla dice que los datasets «continue to be accessible under the CC-0», y la prohibición de «mirror» de la plataforma nueva no aplica igual a esos espejos. Aun así, no es lo prudente: la app es pública y el uso de identidad de hablantes está prohibido en la ficha, y la app necesitaría reproducir clips completos.
4. Lo prudente: **no publicar clips de Common Voice**. Si se quiere voz de voluntarios, usar la versión de entrenamiento ya declarada en el repositorio (`113d143`) como fuente de voz, sin redistribuir clips, o pedir confirmación escrita a Mozilla.

### A2. Lingua Libre (Wikimedia Commons, italiano)

**Veredicto: Sí, con filtro por archivo. Solo archivos cuya licencia se confirme por API, con atribución al hablante.**

- API de Commons (leído, `imageinfo/extmetadata`): archivo `File:LL-Q652 (ita)-XANA000-(2S)-N-metil-1-fenil-propan-2-ammina.wav` → `LicenseShortName: CC0`, `LicenseUrl: http://creativecommons.org/publicdomain/zero/1.0/deed.en`, `AttributionRequired: false`. Es **una** muestra, no la categoría.
- Categoría `Category:Lingua_Libre_pronunciation-ita`: la API devolvió 500 archivos en la primera página (hay paginación; el total medido en la pasada anterior era 12.640, no revalidado).
- Meta (leído, https://meta.wikimedia.org/wiki/Lingua_Libre): el proyecto dice aspirar a un corpus «under free licence»; **no nombra licencia para las grabaciones**. El CC BY-SA 4.0 del pie de página es para el texto de la wiki.
- Contenido: palabras sueltas, no conversación.

Interpretación: la licencia es **por archivo**. El filtro correcto en la app es: aceptar solo archivos con `LicenseShortName` en {CC0, CC BY, CC BY-SA} y guardar el autor (`Artist`) para atribución. Descartar NC y ND.

### A3. Vikidia en italiano

**Veredicto: NO CONFIRMADA para it.vikidia. Solo enlazar por ahora.**

- https://it.vikidia.org/wiki/Vikidia:Copyright devolvió 403 (WebFetch y curl).
- Ediciones francesa y de otros idiomas (solo fragmentos de buscador, no leídos): CC BY-SA 3.0 en fr.vikidia (https://fr.vikidia.org/wiki/Vikidia:Droit_d'auteur); la página «À propos» menciona GFDL y «Creative Commons attribution-sharealike» sin versión.
- Medido por API (leído): `it.vikidia.org` tiene **9.851 artículos** (`siteinfo/statistics`).
- Interpretación: si la edición italiana es BY-SA, la regla sería atribución y compartir igual. Hay que leer la página de la edición italiana.

### A4. Kaikki / Wiktextract (datos de Wiktionary)

**Veredicto: Sí para consulta y atribución (IPA verificado). Publicar datos derivados = SA, pendiente de leer la licencia de Wiktionary.**

- https://kaikki.org/dictionary/Italian/index.html (leído): no muestra licencia del dato; pide citar a Tatu Ylonen y enlazar kaikki.org.
- Entrada real medida (leído, https://kaikki.org/dictionary/Italian/meaning/c/ca/casa.html): IPA «/ˈka.sa/, /ˈka.za/» y división silábica «cà‧sa». **Sí trae IPA y acento tónico** (marca ˈ).
- Los datos proceden de Wiktionary («extracted on 2026-10-30 from the enwiktionary dump dated 2026-10-01»). La licencia de Wiktionary (CC BY-SA) **no la leí en esta sesión**: NO CONFIRMADA en fuente primaria.
- Código Wiktextract: MIT (pasada anterior; no releído).

### A5. Morph-it!

**Veredicto: NO CONFIRMADA en la fuente oficial. No usar hasta leerla.**

- https://morph-it.sslmit.unibo.it/ → `ENOTFOUND` (el dominio no resolvió desde este entorno).
- Fuente secundaria (buscador): el readme incluido en paquetes dice que el léxico puede redistribuirse bajo CC BY-SA 2.0 y LGPL; la cabecera LGPL menciona también GPL. Contradictorio en la variante de GPL/LGPL.
- Interpretación: si se confirma CC BY-SA 2.0, sería SA + atribución. Hasta leer la fuente, no.

### A6. PAISÀ

**Veredicto: solo enlazar / uso interno. Licencia NC-SA (dos fuentes); fuente oficial NO leída.**

- https://www.paisa.unibo.it/ → `ENOTFOUND`.
- Repositorio CLARIN/Eurac (buscador): «CC BY-NC-SA 4.0». B2FIND: «Attribution-ShareAlike y Attribution-Noncommercial-ShareAlike». Un espejo en Hugging Face: `cc-by-nc-sa-3.0` (espejo no oficial).
- Interpretación: NC y SA. Publicar fragmentos en una web no comercial es posible solo con atribución y SA; pero el corpus es web, no pedagógico, y la versión de la licencia no coincide entre fuentes. No recomendado.
- Fuente ILC-CNR (https://www.ilc.cnr.it/en/progetti/paisa/): el fragmento dice «raw and annotated versions ... freely made available for download». No leí la página de licencia.

### A7. Voz Piper «riccardo» (it_IT)

**Veredicto: NO CONFIRMADA para los datos de entrenamiento. No usar la voz para generar audio público hasta leer su model card.**

- https://huggingface.co/rhasspy/piper-voices (leído): «License: mit» (licencia del repositorio, no de la voz).
- https://huggingface.co/rhasspy/piper-voices/tree/main/it/it_IT/riccardo (leído): carpeta `x_low`, 28,2 MB, sin texto de model card.
- Fuente secundaria (buscador): «trained from scratch» en calidad x_low. No se nombra el corpus de entrenamiento.
- Interpretación: la licencia MIT cubre el código/modelo que publica el repositorio. No cubre el origen de los audios con los que se entrenó la voz, y eso es lo que el proyecto necesitaría para publicar audio generado. Dado que `CLAUDE.md` dice «Piper según modelo», la regla exige leer la model card.

### A8. VoxPopuli (italiano)

**Veredicto: contradictorio; tratar como NC. No prioritario (lenguaje político).**

- https://github.com/facebookresearch/voxpopuli (leído): tabla del README: «VoxPopuli Data | CC0 (see also European Parliament's legal notice for the raw data)»; «Pre-trained Models | CC BY-NC 4.0»; «Code | CC BY-NC 4.0».
- El archivo LICENSE no pude leerlo (la extracción no trajo su cabecera). La pasada anterior decía CC BY-NC 4.0 para el LICENSE; NO CONFIRMADA en el texto del archivo.
- Interpretación: la tabla pone CC0 para los datos, pero el aviso legal de origen (Parlamento Europeo) puede imponer condiciones. Prudente: no publicar.

### A9. Liber Liber

**Veredicto: la licencia es por obra. Sin política general. Verificar cada ebook antes de usar.**

- https://www.liberliber.it/online/condizioni/ (leído): son las condiciones de la tienda (operador E-text S.r.l., pago, privacidad, desistimiento). **No contiene licencias de las obras.**
- Ejemplo verificado (buscador, no abierto en la fuente de liberliber): un ebook de Progetto Manuzio indica «Creative Commons Attribuzione-Non commerciale-Non opere derivate 2.0 Italia» (CC BY-NC-ND 2.0 IT).
- Interpretación: ND = no adaptar (no sirve para recortar o simplificar). Para dominio público (obras muy antiguas), la licencia no restringe, pero la regla de dominio público depende del país.

### A10. M-AILABS (italiano)

**Veredicto: Sí, con atribución y aviso de copyright conservado. Confirmado en la fuente. Sin metadatos de nativos.**

- https://github.com/imdatceleste/m-ailabs-dataset (leído), sección LICENSE: «Redistribution and use in any form, including any commercial use, with or without modification are permitted»; condición: «Redistributions of source data must retain the above copyright notice, this list of conditions and the following disclaimer.» Y: «Any license restrictions you may find in downloaded data is removed herewith.»
- Tabla (leída): Italian, it_IT, **127h 40m**, 14 GiB en disco, 9,5 GiB de descarga.
- Metadatos (leídos): cada libro tiene `metadata.csv` y `metadata_mls.json`; cada voz tiene `info.txt` con su «training data». La página **no dice si los lectores son nativos**.
- Interpretación: la licencia permite recortar y adaptar. El riesgo que queda es el de origen: los textos son de LibriVox (dominio público en EE. UU., regla de 96 años) y los lectores son voluntarios. La ley italiana puede diferir (lo advierte LibriVox).

### A11. Multilingual LibriSpeech (MLS), italiano

**Veredicto: Sí, con atribución (CC BY 4.0). Confirmado.**

- https://www.openslr.org/94/ (leído): «License: CC BY 4.0». Tamaños para el italiano: 15G (flac original), 3.8G (opus). Nota: «The data is not hosted on OpenSLR (due to it's size)».
- Horas italianas: **NO CONFIRMADAS** en la página; remite al artículo arXiv 2012.03411 (la cifra de 279,43 h viene de la pasada anterior, no verificada).
- Mismo origen que M-AILABS (LibriVox): lectura, no conversación.

### A12. VoLIP / LIP

Ver sección B.

### A13. Wikinotizie (it)

**Veredicto: Sí, con atribución (CC BY 2.5). Licencia confirmada en fuente; artículos medidos.**

- Meta (leído en la pasada anterior, https://meta.wikimedia.org/wiki/Wikinews/License): «implement the CC-BY-2.5 license across all language versions of Wikinews».
- Wikimedia Italia (buscador, presskit): licencia Creative Commons Attribution 2.5, con la obligación de dar crédito y mantener la libertad para otros.
- API (leído, `https://it.wikinews.org/w/api.php?action=query&meta=siteinfo&siprop=statistics`): **12.704 artículos** (campo `articles`), 1.008.388 ediciones, 3.058.872 palabras (`cirrussearch-article-words`).
- `siprop=general` no devuelve campo de licencia (`rights: None`).
- Interpretación: BY 2.5 no tiene SA. Permite adaptar con atribución. Cada artículo debe conservar el enlace a la fuente. Verificar la licencia de cada artículo concreto (las noticias antiguas pueden tener otra).

### A14. Wikipedia en italiano

**Veredicto: Sí, con atribución y compartir igual (CC BY-SA 4.0 + GFDL). Confirmado en pasada anterior.**

- https://it.wikipedia.org/wiki/Wikipedia:Copyright (leído en pasada anterior): «È garantito il permesso di copiare, distribuire e/o modificare i testi di Wikipedia secondo le condizioni delle licenze».
- API (leído): **2.000.794 artículos**; 153.546.882 ediciones.
- Una versión simplificada es derivada: debe quedar bajo CC BY-SA 4.0 y citar el origen.

### A15. Wikivoyage (it)

**Veredicto: Sí, con atribución y SA. Versión de la licencia NO resuelta.**

- API (leído): **14.013 artículos**, 19.164.444 palabras (`cirrussearch-article-words`).
- Páginas italianas (buscador, no leídas): «CC BY-SA 3.0» (Aiuto:Cosa vuol dire libera?, VRT). La versión inglesa dice 4.0. Verificar la vigente en it.wikivoyage.
- Interpretación: SA obliga a mantener la licencia en derivados y a atribuir.

### A16. TED (transcripciones)

**Veredicto: Solo enlazar. Licencia CC BY-NC-ND 4.0 (ND impide derivar; no publicar transcripciones adaptadas).**

- https://www.ted.com/about/programs-initiatives/ted-talks/ted-talks-usage-policy (leído): «CC BY–NC–ND 4.0 International, which means it may be shared under the conditions below»; «no derivative works are permitted so you cannot edit, remix, create, modify or alter the form of the TED Talks in any way»; el ND cubre «dubbing, voice-overs, or other translations not authorized by TED»; se permite «personal, non-commercial sharing» con crédito a TED y enlace.
- Interpretación: una web pública de estudio sin ánimo de lucro no es «uso personal» en sentido estricto. Copiar transcripciones enteras no es compatible con lo que la licencia permite de forma explícita. Solo enlazar.

### A17. OpenSubtitles

**Veredicto: NO CONFIRMADA. No usar.**

- https://www.opensubtitles.org/en/tos devolvió 403 (pasada anterior). La búsqueda no devolvió los términos oficiales.
- Fuentes secundarias (no oficiales): un artículo dice que los subtítulos de aficionados son obra derivada y solo para uso personal o educativo. No es fuente primaria.

### A18. Giornate italiane (UT Austin, Pressbooks)

**Veredicto: solo enlazar, o usar con NC-SA y atribución. Nivel B1/B2 no verificado.**

- https://utexas.pressbooks.pub/le-giornate-italiane/front-matter/introduction/ devolvió 403. Licencia: **CONFIRMADA EN BUSCADOR** (https://utexas.pressbooks.pub/le-giornate-italiane/): «Creative Commons Attribution NonCommercial ShareAlike 4.0» (BY-NC-SA 4.0), con nota de que la edición es un clon que «may differ from the original».
- Estructura (buscador): «Units 1-6 cover beginners skills ... Units 7-11 cover intermediate skills». No menciona CEFR B1 ni B2.
- Interpretación: NC + SA. Es utilizable en la app no comercial con atribución y SA si se adapta.

### A19. Universidad para Extranjeros de Perugia (OER)

**Veredicto: NO CONFIRMADA. Solo enlazar.**

- https://unistrapg.it/en/... → error de certificado (`unable to verify the first certificate`).
- https://www.unistrapg.it/en/educational-offer/italian-language-and-culture-courses/free-educational-resources: buscador indica materiales gratuitos de un proyecto Erasmus+ (LMOOC4Slav) con **niveles B1, B2 y C1**, con audio, ejercicios y claves. No vi la licencia en el fragmento.

### A20. Kaikki (ver A4). Lingua Libre (ver A2).

---

## B. Habla real (conversación, no audiolibros)

Resumen: no encontré ningún corpus de conversación espontánea con audio libremente redistribuible. Lo más cercano es KIParla (transcripciones con licencia NC-SA, audio bajo petición).

| Recurso | Horas / tamaño | Registro | Transcripción alineada | Audio descargable | Licencia | Veredicto |
|---|---|---|---|---|---|---|
| **KIParla** (kiparla.it) | Más de 350 h transcritas, 994 hablantes, ~3,2 M tokens (leído en kiparla.it) | Conversación espontánea de varias ciudades y situaciones; hablantes de diversos orígenes sociales | Sí, alineada con el audio (leído) | **No libremente**: «available on request» (leído) | Módulo KIP: CC BY-NC-SA 4.0 (**CONFIRMADA EN BUSCADOR**: metadatos CLARIN-IT y B2FIND; la página del GitHub dio 404) | Solo enlazar, o usar transcripciones con atribución y NC-SA. Sin audio. |
| **VoLIP / LIP** (parlaritaliano.it) | ~60 h y ~500.000 tokens, 5 registros, 4 ciudades (buscador, LREC 2014) | Diafásico, diatópico, diamésico; LIP es conversación semiguiada | Sí, con audio WAV en el portal (buscador) | Sí en el portal (no descargado, dominio no resolvió) | **NO CONFIRMADA** (el portal no resolvió; buscador: «free access», sin licencia) | Prometedor pero sin licencia. No usar hasta leer parlaritaliano.it. |
| **C-ORAL-ROM** (italiano, LABLITA Florencia) | ~300.000 palabras para italiano (buscador) | Conversación espontánea (romance) | Sí (CHAT y alineación Win Pitch) | No: distribución por ELRA (ELRA-S0172), DVD cifrado | Licencia comercial de ELRA (buscador) | No usar. |
| **ParlaMint-IT** (UD) | Treebank: 701 frases, 20.460 tokens (UD, leído) | Parlamentario, formal, política | Anotación sintáctica (UD), no audio | No (texto) | **CC BY-SA 4.0** (README UD, leído) | Texto con SA, útil solo para gramática. No es habla. |
| **VoxPopuli** italiano | 91 h transcritas (pasada anterior) | Parlamento Europeo, ritmo rápido | Sí | Sí | Contradictoria (CC0 en tabla de datos; CC BY-NC 4.0 en modelos y código) | Tratar como NC. No prioritario. |
| **Internet Archive** (audio italiano con licencia CC, búsqueda avanzada) | **13.587** elementos con licencia CC detectados en la búsqueda `language:ita AND mediatype:audio` | Muy variado: radio, entrevistas, podcasts, grabaciones amateur | Rara | Sí (archivos originales) | Por elemento. Conteo por cadena (leído en la API): BY-SA 188; BY-NC-SA 971; BY-NC-ND 6.483; BY-ND 1.000; Public Domain Mark 4.578; CC0 1.509 | Sí, con filtro elemento a elemento. Los metadatos son de quien sube. Ejemplos vistos: «ANLT2013 – 001 – Intervista Cecilia Miradoli» (BY-SA 3.0, entrevista), «Adriana Cavarero Kaxilda» (BY-SA 3.0, conferencia). Un elemento de RAI aparece como PD Mark: **no verificado**; no usar sin leer la página del elemento. |
| **FeliceMente** (podcast italiano) | No medido | Cultura y sociedad, monólogo y entrevista | No | Sí (Libsyn) | CC BY-NC-ND 2.5 IT (buscador: podnews.net; no leído en la fuente) | Solo enlazar (ND). |
| **LibrePodcast** (podcast open source) | No medido | Conversación informal | No | Sí (Spotify for Creators) | Episodios CC BY 4.0 (buscador) | Candidato; verificar cada episodio. |
| **Podcasts de aprendizaje** (Easy Italian, News in Slow Italian, SBS, Easy News) | No medido | Didáctico, lento | Sí (transcripción web) | Sí | **NO CONFIRMADA**, asumir copyright (pasada anterior) | No usar. |
| **YouTube con CC** (filtro «Creative Commons») | No medido | Variado | No | Sí, pero el audio es de quien sube | Filtro de YouTube (no lo pude consultar; sin API ni acceso al buscador) | Método recomendado: buscar con el filtro CC y verificar la licencia en cada vídeo. No medido. |

Notas de habla:
- Ninguno de estos cubre bien el nivel B1-B2 de conversación con transcripción alineada y licencia que permita publicar audio. KIParla tiene la mejor documentación pero no da audio.
- TikTok e Instagram: fuera de alcance de este encargo (no hay API abierta y las condiciones de uso prohíben extraer contenido).

---

## C. Textos reales B1–B2 con licencia abierta (cantidad medida)

| Recurso | Cantidad medida | Licencia | Nivel | Veredicto |
|---|---|---|---|---|
| **Wikinotizie (it)** | 12.704 artículos (API) | CC BY 2.5 (confirmada en Meta y Wikimedia Italia) | Periodístico, B1-B2 con glosas | **Sí**, con atribución |
| **Wikipedia (it)** | 2.000.794 artículos (API) | CC BY-SA 4.0 + GFDL (confirmada en it.wikipedia) | Enciclopédico, B2 (sin simplificar) | **Sí**, con atribución y SA |
| **Wikivoyage (it)** | 14.013 artículos (API) | CC BY-SA 3.0 según páginas it; 4.0 en en (versión a verificar) | Práctico, A2-B1 | **Sí**, con atribución y SA |
| **Wikibooks (it)** | 19.727 artículos (API) | No leída (en general CC BY-SA) | Variado | Pendiente de leer |
| **Wikiversità (it)** | 5.442 artículos (API) | No leída | Variado | Pendiente de leer (no encontré cursos de italiano en el buscador) |
| **Vikidia (it)** | 9.851 artículos (API) | NO CONFIRMADA (ver A3) | Lenguaje sencillo, niños | Pendiente de leer |
| **Project Gutenberg** «First Italian Readings» | No medido | Dominio público en EE. UU. (buscador; no leído) | Lectura graduada antigua, sin CEFR | Verificar; no prioritario |
| **Liber Liber** (obras) | No medido | Por obra (ver A9) | Literario antiguo, B2+ | Verificar cada obra |
| **Inklingo** (Italian Stories for Learners, A0–B2, audio) | No medido | Sin licencia visible (buscador) | A0–B2 | NO CONFIRMADA; solo enlazar |
| **Lingua.com** (textos A1–B2, PDF) | No medido | Sin licencia visible | A1–B2 | NO CONFIRMADA; solo enlazar |
| **Lectura fácil (Informazione Facile, ANSA, Due parole)** | No medido | NO CONFIRMADA (buscador no encontró licencia para estos sitios) | Lenguaje fácil | No usar hasta leer |
| **Textos de lectura fácil académicos** (Crestani, mediAzioni, CNR) | No medido | CC BY-NC-ND 3.0 IT (Crestani); CC BY 4.0 (mediAzioni); CC BY-SA 4.0 (CNR) (buscador) | Metatexto (no son lecturas graduadas) | No son material de lectura |

Notas:
- **Wikinotizie** y **Wikipedia** son los únicos con licencia leída en fuente y cantidad medida en la API que sirven para lectura real. Wikinotizie es el de mejor relación (BY, sin SA).
- Las cifras de la API son de artículos según MediaWiki; no garantizan calidad ni que estén en el nivel B1-B2 (hay que filtrar por longitud y nivel en el pipeline).

---

## D. Cursos abiertos completos B1 o B2

**Resultado: no encontré ningún curso abierto completo de italiano B1 o B2 con licencia que permita reutilizar texto y audio.**

- **UT Austin, «Giornate italiane»** (BY-NC-SA 4.0, buscador; unidades 1-6 básicas y 7-11 intermedias). No aparece B1 o B2. Único candidato con licencia clara, con NC y SA.
- **Università per Stranieri di Perugia, OER** (niveles B1, B2 y C1 según buscador; licencia NO CONFIRMADA; certificado roto). Candidato a leer.
- **Heidelberg (ICoNLingua), índices de B1 y B2** (PDF; «ICoNLingua 2018 copyright notice», buscador). Licencia no leída; no parece abierta.
- **Essex (open.essex.ac.uk)**, lecturas B1/B2: licencia NO CONFIRMADA.
- **Campus Italia** (Cambridge), **Nuovo Progetto Italiano**, **Hueber**, **Klett** («Italiano Plus»), **Ascolto medio**: material comercial o con acceso bibliotecario, no OER.
- **Italian Cultural Institute Seoul** (B1.1 y B1.2 en PDF, 2026): programas de curso, licencia no visible. No es OER.

Gap: no hay un corpus B1-B2 con audio y transcripción y licencia clara. Para cubrirlo habría que escribir material propio o pedir permiso.

---

## Cosas que no pude verificar (límites)

- Common Voice: los términos generales (commonvoice.mozilla.org/en/terms) devolvieron 401 y las fichas de Data Collective son JavaScript; solo tengo fragmentos. Las fichas de 24.0 y 25.0 no son legibles hoy de forma completa.
- Vikidia it, Morph-it!, PAISÀ, VoLIP/LIP (parlaritaliano.it), ParlaMint (dominio), Perugia, OpenSubtitles, Giornate (página completa): dominios o páginas bloqueados (403, 401, ENOTFOUND, error de certificado).
- Piper riccardo: model card no leída.
- Kaikki: licencia de Wiktionary no leída en fuente primaria.
- Lingua Libre: solo una muestra por API (CC0); la categoría completa no se midió.
- YouTube (filtro CC) y TikTok/Instagram: no medidos.
- No descargué datasets ni audios. Todo es lectura de páginas o APIs públicas (curl de solo lectura, sin datos personales en las peticiones).

## Recomendación práctica para la app

1. **Audio con licencia verificable**: M-AILABS (italiano, 127 h, permisiva, con atribución) y MLS italiano (CC BY 4.0). Ambos son lectura de LibriVox, no conversación; escuchar muestras antes de usar.
2. **Texto real**: Wikinotizie (CC BY 2.5) y Wikipedia (CC BY-SA 4.0); Wikivoyage como segunda opción (SA).
3. **Habla conversacional**: no hay corpus abierto con audio. KIParla sirve como referencia de transcripciones (NC-SA, sin audio). Se puede buscar en Internet Archive con filtro CC BY o BY-SA, elemento a elemento.
4. **No publicar**: clips de Common Voice, transcripciones de TED, subtítulos de OpenSubtitles, audio de Piper sin model card, y material NC-ND (Liber Liber por obra, FeliceMente).
5. **Atribución**: mantener en la app una lista con fuente, autor y licencia de cada ítem (requisito de CC BY y de Tatoeba CC BY 2.0 FR).
