# Plan: empezar desde cero y cambiar los materiales externos
Estado: activo
Última actualización: 2026-12-27
Objetivo: que alguien que no sabe nada de italiano pueda empezar, con materiales externos buenos y fáciles de usar.
Terminado cuando: las 8 tareas están «hecha» y la versión está publicada con permiso del usuario.
Plan detallado de referencia: al final de este archivo

## Preguntas para el usuario
- (vacío)

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 1 | Revisar todos los enlaces | docs/ | - | sí | tabla con decisión por enlace | hecha | `docs/revision-materiales-externos-2026-12-26.md` |
| 2 | Elegir los reemplazos (hasta 40 videos con Gemini) | docs/ | 1 | no | cada módulo con una escucha que cumple la regla | hecha | 51 videos, 39 con preguntas (12 por Gemini, 27 por NotebookLM); 12 sin subtítulos, con aviso; m11 y a2m02 usan pódcast. `docs/videos-elegidos-2026-12-27.md` |
| 3 | Maqueta del comienzo y del video | docs/maquetas/ | 2 | no | aprobada por el usuario | hecha | `docs/maquetas/2026-12-26-desde-cero/`; aprobada («Dale») |
| 4 | Video dentro de la app | ListeningScreen, listening_links.json, load.ts, weekplan.ts | 3 | no | se reproduce, corrige preguntas, maneja sin internet | hecha, sin probar | pantalla probada en Chrome real con el primer video (47dde297); 90 pantallas de escucha abiertas sin errores; no se reprodujo cada video ni se probó en iPhone |
| 5 | Etapa «Primeros pasos» | course.json, course.py, pantallas de pasos | 3 | no | principiante simulado la termina sin pedir lo no enseñado | hecha | recorrida entera a 390 y 320 px, claro y oscuro; `scripts/primeros_pasos.py` corta si se pide algo no enseñado; 47dde297 |
| 6 | Revisar A1 en orden | contenido A1 y prueba nueva | 5 | no | cero casos sin enseñar o sin ayuda; prueba automática | hecha | `scripts/palabras_nuevas.py` corta la generación; `tests/py/test_palabras_nuevas.py`; 742c032e |
| 7 | Botón «Empezar de cero» | SettingsScreen.tsx, backup.ts | - | sí | copia, confirmación y restauración probadas | hecha | `web/src/ui/firstSteps.test.tsx`; e6bbfd7e |
| 8 | Revisión final y publicación | - | 4 a 7 | no | pruebas completas; permiso del usuario | hecha | publicado con permiso: comienzo (5bbba38b) y segundo repaso de videos (62fd9d67); contenido en línea comprobado |

## Registro
- 2026-12-26 23:55 · Plan aprobado por el usuario. Decisiones: rehacer solo el comienzo, botón para empezar de cero, Gemini hasta 40 videos.
- 2026-12-27 · Maqueta aprobada. Construido todo; pruebas completas en verde. Gemini se detuvo en 13 videos por la cuota gratuita. Falta permiso para publicar.
- 2026-12-27 · Publicado con permiso (5bbba38b). Segundo repaso de videos con NotebookLM, por pedido del usuario.
- 2026-12-27 · Segundo repaso publicado con permiso (62fd9d67). El plan sigue activo solo por la tarea 4: falta la prueba en el iPhone.

---

## Plan aprobado: empezar de verdad desde cero y cambiar los materiales externos

### Resumen
1. **Materiales:** sale One World y entran videos cortos que se ven dentro de la app, revisados uno por uno.
2. **Comienzo:** una etapa inicial para quien no sabe ni una palabra, y una revisión de A1 para que nada se pida antes de enseñarlo.
3. **Tu avance:** un botón «Empezar de cero», con copia de seguridad antes de borrar.

### Contexto
Tienes razón con One World. Lo abrí en tamaño iPhone y medí:

| Qué encontré | Dato |
|---|---|
| Espacios de anuncios por página | de 14 a 16, en las tres páginas abiertas |
| Primer anuncio | arriba, antes del contenido; además cae nieve animada |
| Texto y audio | el diálogo escrito sale antes que el audio, y la app te pide oír «sin texto primero» |
| Peso en la app | 27 enlaces: la escucha principal de los 12 módulos de A1 |

Otros problemas:
- Un video de A2 (Loescher, `a2m02`) pide iniciar sesión.
- Los 15 enlaces de Italiano Bello llevan todos a la misma página del pódcast: tienes que buscar el episodio.
- Los enlaces se eligieron sin que nadie los oyera; lo dice el propio archivo.
- El módulo 1 parte con un diálogo completo. No hay nada antes para quien no sabe cómo suena el italiano.

**Decisiones del usuario (2026-12-26):** rehacer solo el comienzo, conservando app y diseño; botón para empezar de cero; Gemini puede revisar hasta 40 videos.

### Materiales: qué propongo
Todos estos videos permiten verse dentro de otra app (comprobado en YouTube).

| Fuente | Para qué | Por qué |
|---|---|---|
| **Italiano sì** (60 en la lista; revisé 26) | Comienzo y A1 | Solo en italiano, muy lento y con imágenes, según su ficha |
| **Comprehensible Italian, Super Beginner** (23) | Comienzo y A1 | La mayoría dura de 2 a 7 minutos: presentarse, contar, familia, rutina, cuerpo |
| **ALMA, Italiano in pratica** (6 ya enlazados) | A1 | Diálogos de unos 2 minutos, con subtítulos en italiano hechos por personas |
| **Super Easy / Easy Italian** | A1 tardío y A2 | Conversación más natural |
| **L-Pack** | A2 | Diálogos de unos 3 minutos; sin subtítulos |
| **Podcast Italiano Principiante** | A2, solo oír | Activo; cada enlace irá al episodio exacto |
| **Italianeando** | Reglas | Explica en español |
| **OnlineItalianClub** | A2, solo si gana al video | Sin anuncios detectados en la página que abrí, pero el texto sale antes que el audio |

**Regla para que un material entre:** nivel correcto, tema del módulo, se abre directo, sin registro, sin muro de anuncios y con una tarea concreta. Si para un tema no hay nada bueno, se usa el audio propio de la app y se dice que es voz sintética. No se rellena con un enlace mediocre.

### Tareas
| # | Tarea | Terminada cuando |
|---|---|---|
| 1 | **Revisar todos los enlaces** (los de módulos y la Biblioteca) en tamaño iPhone: abre, anuncios, registro, dónde está el audio | tabla en `docs/` con decisión por enlace: queda, cambia o sale |
| 2 | **Elegir los reemplazos:** unos 40 videos analizados con Gemini (qué se dice, velocidad, nivel, tema, minutos útiles) | cada módulo tiene al menos una escucha que cumple la regla; lo que Gemini no revisó queda señalado |
| 3 | **Maqueta** del comienzo y de la pantalla de video | la apruebas antes de construir |
| 4 | **Video dentro de la app:** reproductor de YouTube sin salir, subtítulos ocultos al principio, 2 o 3 preguntas propias del video y palabras clave antes de verlo | se reproduce, corrige las preguntas y sin internet ofrece otra parte del plan |
| 5 | **Etapa «Primeros pasos»**, antes del módulo 1 | un principiante simulado la termina sin que se le pida nada no enseñado |
| 6 | **Revisar A1 en orden:** qué palabra, sonido o regla pide cada ejercicio y dónde se enseñó | cero casos sin enseñar o sin ayuda a la vista, con una prueba automática que lo vigile |
| 7 | **Botón «Empezar de cero»** en Ajustes | ofrece guardar copia, pide confirmar, y la copia se puede restaurar |
| 8 | **Revisión final y publicación** | pruebas completas; publico solo con tu permiso |

### La etapa «Primeros pasos» (propuesta para la maqueta)
Cuatro lecciones cortas, casi todo con audio e imagen y sin escribir al principio:
1. **Cómo suena:** vocales y letras que cambian respecto del español, con palabras fáciles (*pizza, ciao, gelato*).
2. **Tus primeras palabras:** unas 12, en grupos pequeños: ver, oír, reconocer.
3. **Saludar:** *ciao, buongiorno, grazie, scusi*, y cuándo se trata de tú o de usted.
4. **Tu primer mini diálogo:** entenderlo y luego decirlo, y tu primer video lento.

Quien ya avanzó en el módulo 1 no queda bloqueado: la ve como opcional.

### Archivos principales
- **Enlaces:** `web/public/content/listening_links.json`, `library.json` y sus tipos en `web/src/content/load.ts`.
- **Pantalla de escucha:** `web/src/ui/ListeningScreen.tsx`; plan diario en `web/src/state/weekplan.ts` (`pickLink`, `listen`); tiempos en `moduleTime.ts`.
- **Comienzo:** `schemas/data/course.json` y `pipeline/exercises/course.py`; se reutilizan `WordsStep`, `NoticeStep`, `DiloStep`, `MatchItem` y `OidoScreen`. El contenido publicado se regenera con `scripts/regenerar.sh`.
- **Botón:** `SettingsScreen.tsx`, reutilizando `exportBackup` y `restoreBackup` de `state/backup.ts`.
- **Pruebas:** `listeningLinks.test.ts`, `weekplan.test.ts`, `tests/py/test_cobertura_a1.py` y `ruta_obligatoria.py`.

### Forma de trabajo
- Al aprobar, el plan pasa a `planes/2026-12-26-desde-cero-y-materiales.md`. El anterior sigue pendiente solo de tu prueba en el iPhone.
- Commits pequeños y locales; subir publica, así que espero tu permiso.
- A Gemini solo le envío enlaces públicos y preguntas sobre el video. Me detengo ante cualquier aviso de límite o cobro.
- Los videos se enlazan o incrustan, nunca se copian. El reproductor será `youtube-nocookie.com`. **YouTube puede mostrar anuncios propios**; eso no lo controlo.
- El texto italiano nuevo sale primero de fuentes abiertas; si lo escribe la IA, queda marcado así.
- El contenido sin conexión pesa 16,99 MB de 17. Si no cabe, primero aligero y luego subo el tope, como ya aceptaste antes.

### Comprobación
- `npm test`, `npm run typecheck` y `npm --prefix web run build`.
- Recorrido con progreso vacío: Primeros pasos, módulos 1 y 2 completos, y revisión automática de todo A1 en orden.
- Cada video abierto dentro de la app a 390 y 320 px, en claro y oscuro, con y sin internet.
- Copia guardada, «Empezar de cero» y restauración sin perder datos; también una copia antigua.
- **Solo tú puedes comprobar:** iPhone, audio, micrófono y si los videos te gustan.
