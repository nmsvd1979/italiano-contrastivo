# Plan: medir bien el italiano y que la app se adapte
Estado: activo
Última actualización: 2026-12-27
Objetivo: el examen oficial decide el nivel, la prueba de la app decide solo las lecciones y los errores del examen arman el plan.
Terminado cuando: las 7 tareas están «hecha» y la versión está publicada con permiso del usuario.
Plan detallado de referencia: al final de este archivo

## Preguntas para el usuario
- (vacío)

## Tareas
| # | Tarea | Archivos que toca | Depende de | Paralelo | Comprobación | Estado | Nota |
|---|-------|-------------------|------------|----------|--------------|--------|------|
| 1 | Maqueta | docs/maquetas/2026-12-27-medir-nivel/ | - | no | la aprueba el usuario | hecha | aprobada el 2026-12-27; recorrida a 390 y 320 px, claro y oscuro (c905ee43, e57136df) |
| 2 | Examen del Mac: tema de cada pregunta de gramática, 7 de 12 en CILS y código para copiar | biblioteca/prueba-de-nivel/ (no versionado) | 1 | sí | 56 preguntas con tema; 53 comprobaciones y las nuevas | hecha | 58 de 58 pasan. Corte oficial leído en las Linee guida CILS, p. 18 del PDF: 7 de 12 en A1 y A2; en B2 eran 11 de 20, no el 60 % que se usaba |
| 3 | Tabla de tema a lección que lo enseña | schemas/data/ | 1 | sí | cada tema apunta a su lección, revisado a mano | hecha | schemas/data/exam-topics.json, 16 temas; `refs` del programa dice dónde aparece, no dónde se enseña |
| 4 | «Mi nivel» lee el código y suma escritura y habla | MiNivel.tsx, store.ts, backup.ts | 2, 3 | no | se guarda, respalda y restaura; copias antiguas sirven | hecha | b961307c; 29 pruebas en nivel.test.ts, con copia de seguridad; pantalla en NivelScreen.tsx |
| 5 | Prueba corta por módulo | diagnostico.ts, PlacementScreen.tsx, placementRun.ts | 1 | sí | ninguna lección se salta sin sus dos aciertos | hecha | b961307c; diagnostico.test.ts. placementRun.ts se eliminó |
| 6 | El plan usa el resultado | weekplan.ts | 3, 4, 5 | no | los cuatro casos del plan con prueba automática | hecha | b961307c; los cuatro casos en nivel.test.ts; recorrido en navegador con resultado parcial, reprobado y aprobado |
| 7 | Examen final como ensayo, textos y revisión final | MilestoneScreen.tsx, docs | 6 | no | ninguna pantalla asigna nivel por la prueba de la app; suites completas | hecha | b961307c; raíz 29, web 4.217, Python 2.007, compilación 16,71 MB |

## Registro
- 2026-12-27 · Plan aprobado por el usuario; solo autoriza la maqueta. Maqueta lista.
- 2026-12-27 · Maqueta aprobada («pruebo y daré con eso»). Empieza la construcción, sin publicar.
- 2026-12-27 · Las 7 tareas hechas (b961307c). Falta publicar: requiere permiso del usuario.

---
# Plan: medir bien tu italiano y que la app se adapte

## Resumen
1. **El examen oficial decide tu nivel**, habilidad por habilidad.
2. **La prueba de la app decide solo tus lecciones.** Nunca dirá «eres A2».
3. **Tus errores del examen arman tu plan** en la app.

**Al aprobar este plan hago solo la maqueta.** La construyo de verdad cuando apruebes cómo se ve.

## Contexto: qué está mal hoy
- Con 5 de 6 correctas, mi prueba da por sabido el módulo completo, **incluida la lección que fallaste**.
- 5 de los 22 módulos tienen más de 6 lecciones: con 6 preguntas, alguna queda sin preguntar.
- El resultado oficial se puede anotar, pero no cambia nada. Además, no hay dónde anotar escritura ni habla.
- El examen de tu Mac no dice qué tema fallaste.

## Cómo sería para ti

### 1. Haces el examen en tu Mac
Partes por CILS A1. Si apruebas, haces A2. Corrige solo lectura, escucha y gramática. Escritura y habla las evalúa un profesor con la pauta oficial, y tú anotas el resultado. Mientras falten, la app dice **«nivel parcial»**.

### 2. Pasas el resultado a la app
El examen te da un código corto; lo copias y lo pegas en la app. El código lleva niveles y temas fallados, **no las preguntas**: tienen derechos de autor y la app es pública.

### 3. La app te muestra tu resultado
Ejemplo inventado:

| Habilidad | Resultado | Qué hace la app |
|---|---|---|
| Lectura | A2 | Sigue normal |
| Escucha | A1 | Pone más escucha en tu plan |
| Gramática | A1 | Te propone comprobar «adjetivos» y «avere o essere» |
| Escritura y habla | Sin evaluar | Te lo recuerda |

**Tu nivel general es el de la habilidad más baja.** Aquí sería A1, todavía parcial.

### 4. La app comprueba los temas fallados
Un error puede ser un descuido. Por eso hace dos preguntas de cada lección relacionada:
- **Fallas alguna:** la lección entra primero en tu plan.
- **Aciertas ambas:** queda para repaso.

### 5. Antes de cada módulo, una prueba corta y opcional
Dos preguntas por lección, una de ellas escribiendo. Un módulo tiene entre 3 y 9 lecciones, así que son de 6 a 18 preguntas.
- Saltas **solo** las lecciones con ambas correctas, y esas vuelven en los repasos.
- La entrada, hablar, escribir y el cierre del módulo se mantienen.
- Dos aciertos no son prueba absoluta: si después fallas esa lección en los repasos, la app te la vuelve a proponer.

### 6. Al terminar un nivel
El examen final de la app pasa a ser un ensayo: **«listo para medirte»**. Después haces otro modelo oficial, distinto del primero, y comparas.

## Si las pruebas no coinciden

| Caso | Qué dice la app |
|---|---|
| Apruebas A1 y fallas lecciones de A1 | «Tienes A1. Te faltan estas lecciones»; avanzas a A2 y las estudias en paralelo |
| Sabes las lecciones y no apruebas A1 | «Todavía no tienes A1. Lo que falta es escucha»; no repites el curso |
| Apruebas A2 sin hacer A1 en la app | Las lecciones de A1 quedan disponibles; las compruebas con la prueba corta |
| Nunca haces el examen | «Nivel sin medir»; la app funciona igual |

## Qué construyo ahora: la maqueta
Cinco pantallas navegables en tamaño iPhone, con el diseño actual y datos inventados señalados como ejemplo:
1. **Mi nivel:** antes de medirte y con resultado por habilidad.
2. **Pegar resultado:** código correcto y código equivocado.
3. **Qué hacer ahora:** lecciones por comprobar y habilidad por reforzar.
4. **Prueba corta del módulo:** una pregunta y el resultado por lección.
5. **Camino:** cómo cambia tu plan y por qué, con la opción de volver al plan normal.

Archivos: `docs/maquetas/2026-12-27-medir-nivel/`. Se reutilizan colores y letras de `DESIGN.md` y las maquetas de `docs/maquetas/2026-12-26-desde-cero/`.

## Qué construiría después, con tu visto bueno

| # | Tarea | Archivos | Terminada cuando |
|---|---|---|---|
| 1 | Examen del Mac: tema de cada pregunta de gramática, 7 de 12 para aprobar CILS y código para copiar | `biblioteca/prueba-de-nivel/` | las 56 preguntas de A1 y A2 tienen tema revisado; pasan las 53 comprobaciones actuales y las nuevas |
| 2 | Tabla de tema a lección | archivo nuevo en `schemas/data/` | cada tema apunta a la lección que lo **enseña** |
| 3 | «Mi nivel» lee el código y suma escritura y habla | `MiNivel.tsx`, `store.ts`, `backup.ts` | se guarda, se respalda y se restaura; las copias antiguas siguen sirviendo |
| 4 | Prueba corta por módulo en lugar de la actual | `diagnostico.ts`, `PlacementScreen.tsx`, `placementRun.ts` | ninguna lección se salta sin sus dos aciertos |
| 5 | El plan usa el resultado | `weekplan.ts` | los cuatro casos de la tabla anterior tienen prueba automática |
| 6 | Examen final como ensayo; textos y registro | `MilestoneScreen.tsx`, docs | ninguna pantalla te asigna un nivel por la prueba de la app |

**Sobre la tarea 2:** el programa guardado indica dónde *aparece* cada tema, y no siempre dónde se enseña. Por eso haré la conexión a mano; no basta con reutilizar esa lista. Las preguntas de vocabulario llevarán a palabras, no a lecciones de gramática.

## Límites
- Un examen muestra algunas fallas, no todas.
- Los modelos CILS son de junio de 2017: sirven de referencia, no certifican.
- Faltan las consignas de escritura de A1 y A2. Las buscaré en la web oficial y te pediré permiso antes de descargar algo.
- Tu avance actual no se borra ni se recalcula.

## Comprobación
- **Maqueta:** recorrido a 390 y 320 px, en claro y oscuro, sin textos cortados. Te mando capturas y espero tu aprobación.
- **Construcción:** pruebas de raíz, web y Python; recorrido completo con un resultado aprobado, uno reprobado y uno parcial.
- **Solo tú puedes comprobar:** el examen real y el uso en tu iPhone.
- **Publicación:** solo con tu permiso.
