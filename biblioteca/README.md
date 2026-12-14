# Biblioteca de recursos para aprender italiano

Uso personal y no comercial. Los archivos descargados (PDF, audios, textos) **no están en git**: solo se versionan los índices (`INDEX.md`) y este README. Cada carpeta tiene su propio `INDEX.md` con tabla de archivos, licencia, utilidad para la app, calidad (1–5) y marca de lectura:

- **LEÍDO:** se abrió y revisó el texto.
- **RESUMEN:** se vieron portada, índice o un extracto.
- **MEMORIA:** viene de conocimiento previo, sin comprobar en la fuente.

## Mapa

| Carpeta | Contenido | Archivos | Tamaño |
|---|---|---|---|
| `01-marco-y-examenes/` | Marco europeo (MCER: Companion Volume 2020, 2018, 2001), sillabos y criterios de CILS, CELI, PLIDA y CERTIT | 211 | 243 MB |
| `01-marco-y-examenes/modelos-de-examen/` | Modelos de examen A1–C1: CILS (con audio), Gobierno Vasco (B1, B2, C1), PLIDA, CELI, Cert.IT | 79 | 204 MB |
| `02-materiales-a1-b2/` | Cursos y materiales abiertos: Vorrei, Palomar, Spunti, D'accordo! (Iowa, B1–B2), Passo dopo passo (guías) | 102 | 318 MB |
| `02-materiales-a1-b2/lecturas-y-audio/` | Lecturas graduadas y de dominio público, audio con transcripción (RSI, Radio Arlecchino, Capire, LibriVox) | 23 | 24 MB |
| `03-metodologia-adquisicion/` | Evidencia sobre adquisición: Nation, Schmidt, Krashen, espaciado y recuperación, feedback correctivo, lectura extensiva | 50 | 19 MB |
| `04-contrastivo-es-it/` | ES→IT: errores e interferencias, falsos amigos, fonética, gramática contrastiva, intercomprensión románica, EuroComRom (parcial) | 115 | 67 MB |
| `05-lexico-gramatica-referencia/` | Frecuencia (KELLY con niveles CEFR, NVdB, OpenSubtitles), gramática de referencia, datos abiertos | 19 | 10 MB |
| `06-diseno-apps-idiomas/` | Diseño de apps: investigación de Duolingo, FSRS y SRS, MALL/CALL, guías de UX, PWA en iOS, 60 capturas de apps | 128 | 25 MB |
| `07-tecnicas-y-experiencias/` | Métodos (Refold, Fluent Forever, Italiano Automatico), curso FSI de dominio público con audio (lecciones 1–26), horas por nivel, comunidades | 73 | 395 MB |

Total: unos 700 archivos y 1,1 GB.

## Huecos que siguen abiertos

- **B2:** D'accordo! (Iowa) es el único curso completo de B2 que se consiguió; no hay audio con transcripción para B2 en licencia abierta.
- **A1:** no hay audio con transcripción gratuito y de licencia abierta. Solo lecturas graduadas de dominio público (Bowen, 1897).
- **EuroComRom:** no hay versión abierta del libro. Se tienen un capítulo en francés y listas de vocabulario de un repositorio comunitario, sin verificar. La copia completa que enlaza ese repositorio es de un sitio de terceros sin licencia; no se descargó.
- **Dictados y comprensión auditiva** de CPIA y FAMI: sin resultados útiles.
- **Audio de CELI, PLIDA y Cert.IT:** solo en libros de pago.
- **Language Transfer:** el audio completo está en un ZIP de 350 MB (no se bajó). La transcripción completa no existe en abierto.
- **Horas por nivel para hispanohablantes:** las fuentes no coinciden (B2 entre 180 y 600 horas) y ninguna está pensada para hispanohablantes.
- **Metodología:** Ellis (2009), Pashler et al. (2008), Dunlosky (2013 en monografía), Swain (2005), Norris y Ortega (2000), Li (2010) y Nation & Newton (2009) siguen sin acceso libre.
- **PWA en iPhone:** la documentación propia de Apple no devolvió texto. El reconocimiento de voz dentro de una app instalada no está claro (fuentes contradictorias): hay que probarlo en el teléfono.

## Advertencias

- **Audios sin escuchar:** todos los audios (FSI, RSI, Capire, LibriVox, modelos de examen) se comprobaron solo como archivos de audio válidos. Nadie los escuchó.
- **Revisión:** nada de esto fue revisado por un hablante nativo. Los textos son fuentes y materiales de referencia, no contenido de la app.
- **Licencias:** muchas figuran como «no verificada». Lo marcado NC (no comercial) solo sirve mientras la app sea personal.
- **Archivo FSI Programmed:** los cinco audios `C01S1`–`C03S1` no se identifican como audio con `file`; comprobarlos al reproducirlos.
- **Copias archivadas:** algunas fuentes vienen de web.archive.org (p. ej. MCER 2020 en italiano). Conviene confirmar contra el sitio oficial antes de citarlas.

## Cómo usarla

1. Para diseñar ejercicios y ruta: `04-contrastivo-es-it/` y `05-lexico-gramatica-referencia/`.
2. Para el examen de hito y los descriptores de hablar y escribir: `01-marco-y-examenes/`.
3. Para decidir la UI: `06-diseno-apps-idiomas/`, empezando por sus `INDEX.md` de «Hallazgos clave».
4. Para la evidencia de por qué se hace cada cosa: `03-metodologia-adquisicion/`.
