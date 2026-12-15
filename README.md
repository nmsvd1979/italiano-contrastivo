# italiano-contrastivo

App personal para aprender italiano (A1 → B2) desde el español. Es una PWA que funciona en el teléfono y sin conexión: no tiene servidor, cuentas ni anuncios, y el progreso se guarda solo en el dispositivo.

El método parte de la comparación español → italiano: el parecido entre los dos idiomas ayuda a entender, pero también produce errores que se fijan si nadie los señala («falsa transparencia»). Por eso la ruta junta lectura y audio reales, cápsulas cortas por cada error típico, producción escrita y oral, fluidez y repaso espaciado (FSRS).

> **Proyecto de uso personal y no comercial.** Se publica para que funcione en GitHub Pages, no como producto. El contenido italiano no fue revisado por un hablante nativo: lo revisó una persona que no domina el idioma con ayuda de IA. Puede tener errores.

## Estado

- A1 y A2 están construidos (módulos, cápsulas, salida, fluidez, cierre y examen de hito). B1 y B2 no.
- Nada se dio por probado con usuarios reales fuera del autor.
- Detalle y siguiente paso: [`CONTINUIDAD.md`](CONTINUIDAD.md). Auditoría más reciente: [`docs/auditoria-2026-12-14-app-completa.md`](docs/auditoria-2026-12-14-app-completa.md).

## Estructura

| Carpeta | Qué hay |
|---|---|
| `schemas/` | JSON Schema (fuente de verdad); de aquí salen los tipos TS y los modelos Python |
| `pipeline/` | Python: corpus (Tatoeba, libros abiertos) → base de autoría → paquete de contenido validado |
| `web/` | La app (TypeScript, React, ts-fsrs, IndexedDB) |
| `tests/` | Pruebas de esquemas y del pipeline (`pytest`) |
| `docs/` | Diseño, planes, auditorías y dudas de italiano |

Pruebas: `npm --prefix web test` (app), `npm run typecheck`, `.venv/bin/python -m pytest tests/py -q` (pipeline).

## Licencias y atribuciones

- **Código:** MIT (ver [`LICENSE`](LICENSE)).
- **Contenido:** cada parte conserva la licencia de su fuente, y el conjunto se usa solo de forma personal y no comercial:
  - Oraciones de [Tatoeba](https://tatoeba.org), CC BY 2.0 FR. El autor y el enlace de cada una están en `web/public/content/ATTRIBUZIONI-tatoeba.md` y en la pantalla «Acerca de».
  - Lecturas de libros abiertos con licencia CC BY-NC (o CC BY-NC-SA): autor, libro y licencia de cada texto en «Acerca de». Esa cláusula no comercial es la que limita el uso del conjunto.
  - Voces sintéticas Piper: «it_IT-serena-high» (datos CC BY 4.0) e «it_IT-paola-medium» (CC0). Grabaciones humanas de Tatoeba (CC BY 4.0) y de Lingua Libre (CC BY-SA 4.0): ver `web/public/audio/ATTRIBUZIONI-audio.md`.
  - Tipografía Fraunces, SIL Open Font License 1.1.
  - Los textos que escribió la IA para esta app van marcados como tales (`authored`) en los datos y en la interfaz, y se reemplazan cuando aparece una fuente abierta.
- La carpeta `biblioteca/` (documentación de consulta descargada) no se publica: solo sus índices.
