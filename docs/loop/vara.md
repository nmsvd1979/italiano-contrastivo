# Vara de medir del loop

Se mide igual en cada ronda. No se cambia para que un número se vea mejor; si hay que cambiarla, se anota aquí por qué y se vuelve a medir la base.

**Límite declarado:** los lectores son simulados (IA con un papel), no alumnos reales ni hablantes nativos. Sirven para comparar una ronda con otra, no para afirmar que alguien aprende.

## Cómo se recorre la app
- App compilada, servida en `http://localhost:4317/` (`npx vite preview --port 4317` dentro de `web/`).
- `scripts/loop/navegar.py` con un perfil nuevo y vacío por lector y por ronda (nunca el progreso real del usuario), a 375 × 812.
- Capturas en `docs/loop/capturas/ronda-NN/`.

## Cambio de la ronda 8 (2026-12-23), y por qué
El usuario señaló que cada ronda encontraba cosas que se podían haber visto antes. Era cierto: el recorrido fijo miraba 5 lecciones de 127, y siempre las mismas. Desde la ronda 8:
- **Barrido completo** (ronda 8; se repite solo lo que cambie): las 127 lecciones y los 22 módulos leídos enteros, unas 14.700 respuestas escritas por revisores pasadas por la corrección real (`web/src/test/barrido.test.tsx`), segunda opinión a ciegas, y todas las pantallas recorridas por programa (`scripts/loop/recorrer.py`) en claro, oscuro y a 320 px.
- **Lecciones sorteadas en cada ronda:** el profesor recibe 8 distintas y el principiante empieza en un módulo distinto. El sorteo sale de `python3 scripts/loop/sorteo.py NN` (NN = número de ronda) y no repite lecciones de rondas anteriores.
- **El diseñador** ve doce pantallas: seis de las fijas (para comparar) y seis sorteadas.
- La ronda 8 es la nueva base: es más exigente, así que sus cifras no se comparan con las de las rondas 0 a 7. La gravedad y la condición de cierre no cambian.

## Cambio del 2026-12-26, y por qué
Las rondas sorteadas miraban 8 lecciones de 127 cada vez y siempre encontraban algo (de 8 a 11 importantes entre las rondas 15 y 23), así que la condición de «dos rondas limpias» podía no cumplirse nunca. Además, tres navegadores a la vez llenaban la memoria del Mac. Con permiso del usuario:
- Se hace **una pasada única** por todas las lecciones, sin navegador, y se corrige todo junto.
- El **cierre** es la batería completa una vez y una revisión de pantallas con un solo navegador. Termina si no hay nada grave.
- La gravedad de un hallazgo se mide igual que antes. Lo que se pierde: las pantallas se miran una vez y no en cada ronda.

## Recorrido fijo (rondas 0 a 7)
- **Principiante:** desde cero, «Hoy» → módulo 1 de A1 completo hasta donde llegue en 150 acciones: Entrada, la primera lección entera (todos sus pasos) y el inicio de la segunda.
- **Profesor:** las mismas cinco lecciones siempre: primera lección del módulo 1, una del módulo 5 (rutina), la del passato prossimo del módulo 11, y dos de A2 (la primera de a2m01 y una de a2m06). Mira explicación, orden, ejercicios y el italiano.
- **Diseñador:** doce pantallas fijas, en claro y oscuro: Hoy, Ruta, módulo 1, Entrada, tarjeta de palabra, explicación de una lección, un ejercicio antes de responder, acierto, error, fin de lección, Progreso y Práctica extra.

## Medidas

### A. Fallos (principiante y diseñador)
- A1 · Fallos que impiden avanzar (cuenta).
- A2 · Fallos que no impiden avanzar: algo roto, cortado, tapado o que no responde (cuenta).
- A3 · Errores en la consola del navegador durante el recorrido (cuenta).

### B. Se entiende (principiante y profesor)
- B1 · Veces que un ejercicio pide algo que no se enseñó ni se glosó antes (cuenta, con la pantalla).
- B2 · Momentos en que no se sabe qué hacer o qué se está pidiendo (cuenta).
- B3 · Claridad de la explicación, nota de 1 a 5 por lección del recorrido del profesor (se informa el promedio y la más baja). 1 = no se entiende sin saber italiano; 3 = se entiende con esfuerzo; 5 = clara, corta, con ejemplo y contraste con el español.
- B4 · Errores de italiano o de traducción vistos (cuenta, con cita). No es revisión de un nativo.

### C. Se aprende (profesor)
- C1 · Nota de 1 a 5 por lección: ¿al terminar, la persona tuvo que producir (decir o escribir) lo enseñado sin copiarlo? 1 = solo reconoce o elige; 3 = produce con mucho apoyo; 5 = produce sin apoyo y en una situación.
- C2 · Nota de 1 a 5 por lección: ¿el orden va de entender a usar, y cada paso prepara el siguiente?

### D. Repetición y ritmo (medido por programa: dentro de `web/`, `LOOP_MEDIR=../docs/loop/medidas/ronda-NN-ritmo.json npx vitest run src/test/loopRitmo.test.ts`)
- D1 · Por lección: veces que la misma frase italiana aparece en ejercicios (promedio y máximo).
- D2 · Por lección: número de ejercicios y minutos estimados (mediana y máximo en A1 y en A2).
- D3 · Por lección: tipos distintos de ejercicio y racha más larga del mismo tipo.

### E. Ganas de seguir (principiante)
- E1 · Nota de 1 a 5 al terminar la primera lección: 1 = lo dejaría; 3 = seguiría por obligación; 5 = quiere la siguiente.
- E2 · Toques desde abrir la app hasta el primer ejercicio que pide una respuesta (cuenta).
- E3 · Lista de los tres momentos más pesados, con la pantalla.

### F. Diseño (diseñador), nota de 1 a 5 por criterio sobre las doce pantallas
- F1 · Jerarquía: se ve qué es lo principal y qué hacer.
- F2 · Tipografía y espacio: ritmo, tamaños, aire.
- F3 · Color e identidad: se reconoce como algo propio, no una plantilla.
- F4 · Respuesta y movimiento: lo que pasa al tocar, acertar, fallar y terminar.
- F5 · Acabado: alineaciones, cortes, estados vacíos, modo oscuro.
- F6 · Novedad: cuánto se aleja de «tarjetas blancas con botones».
- F7 · Zonas de toque de menos de 44 px y textos con contraste insuficiente (cuenta).

## Gravedad de un hallazgo
- **Grave:** impide avanzar, enseña algo falso, o hace que un principiante abandone.
- **Importante:** no impide, pero baja con claridad el aprendizaje o las ganas de seguir.
- **Menor:** detalle.

Desde el 2026-12-26 el loop termina con la pasada única corregida y un cierre sin graves (ver «Cambio del 2026-12-26»). Antes: dos rondas seguidas sin graves ni importantes.

## Valores por ronda
Ver `docs/loop/ronda-NN.md`. La tabla resumen va al final de cada ronda.
