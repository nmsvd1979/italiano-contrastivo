# Ronda 00 · Valores de partida

Fecha: 2026-12-23. Commit medido: faf5948 (la app publicada ese día). No se cambió nada de la app en esta ronda.

Informes completos: `ronda-00-principiante.md`, `ronda-00-profesor.md`, `ronda-00-disenador.md`. Medida por programa: `medidas/ronda-00-ritmo.json`. Capturas en `capturas/ronda-00/` (quedan en el equipo, fuera de git por su peso).

**Límite:** lectores simulados (IA con un papel), en Chromium a 375 × 812, no en iPhone. Nadie oyó el audio. Lo marcado sobre el italiano no es revisión de un nativo.

## Tabla de la vara

| Medida | Valor de partida |
|---|---|
| A1 · Fallos que impiden avanzar | 1 (al reprobar la prueba de una lección no se ve el resultado, sino «Todavía no puedes hacer este paso») |
| A2 · Fallos que no impiden | 6 (principiante) y 11 (diseñador) |
| A3 · Errores de consola | 0 |
| B1 · Pedido sin enseñar | 6 (principiante, en media lección) y 8 (profesor, en cinco lecciones) |
| B2 · No se sabe qué hacer | 9 |
| B3 · Claridad de la explicación | promedio 3,0; mínima 2 (u93) |
| B4 · Italiano o traducción | 6 errores y 8 dudas |
| C1 · Produce lo enseñado | promedio 2,8; mínima 2 |
| C2 · Orden de entender a usar | promedio 2,6; mínima 2 |
| D1 · Repetición de una frase por lección | mediana del promedio: 2,7 (A1) y 2,0 (A2); la más repetida: 5 de mediana, 6 de máximo |
| D2 · Ejercicios y minutos por lección | A1: 106 ejercicios y 51 min de mediana (máx. 141 y 66). A2: 99 y 48 (máx. 155 y 60) |
| D3 · Variedad | 8 tipos de mediana; racha del mismo tipo: 15 de mediana, 44 (A1) y 57 (A2) de máximo |
| E1 · Ganas de seguir | 2 de 5 (provisional: no terminó la lección) |
| E2 · Toques hasta el primer ejercicio | 4 |
| E3 · Lo más pesado | 20 huecos seguidos; la escucha inicial sin texto; las hojas de error largas |
| F1 a F6 · Diseño | 3 · 3 · 2 · 2 · 2 · 2 (promedio 2,3) |
| F7 · Toque pequeño y contraste | 24 casos (22 de toque, 2 de contraste) |

El principiante no terminó la primera lección en 200 acciones (tope 150): hizo la Entrada, el paso 1 y medio paso 2 de 8.

## Lecciones fijas del profesor
u37 (m01), u56 (m05), u58 (m11), u75 (a2m01), u93 (a2m06).

## Graves
1. **Marca como error respuestas correctas.** Lo vieron el principiante y el profesor: «buon giorno» (así lo escribe el propio diálogo), «Ciao, io sono…», «Salve. Come state oggi?», «Non c'è male, grazie», «racconti» por «cuentos».
2. **Explicación falsa del error.** «Scusi» por «Scusa»: «Tu error» dice que es de género y número; es de tú y usted.
3. **La IA enseñó una regla falsa** al corregir «grazie» (/ts/ entre vocales «se escribe con zz»).
4. **Orden al revés.** 20 ejercicios de escribir antes de presentar esas palabras; la regla llega en el paso 4. El intento «sin ayuda» viene después de mostrar la respuesta.
5. **Mal primer día.** Lo primero es un audio externo sin texto que pide resumir en italiano.
6. **Reprobar la prueba no muestra el resultado** (`web/src/ui/StepScreen.tsx`: `canDoStep` se evalúa antes que el resultado).

## Importantes
- Lección de unos 100 ejercicios y 50 minutos, con rachas de 15 iguales y la misma frase hasta 6 veces.
- Dentro de la lección nunca se dice algo propio; eso queda para el final del módulo.
- La explicación es un párrafo sin tabla ni ejemplo con audio.
- u93 no practica lo que promete su título y tiene 11 huecos cuya respuesta es siempre «a».
- En la pregunta abierta de la Entrada la corrección se monta sobre el texto (`ReadingStep.tsx`, `.feedback` sin fondo).
- Al fallar, la hoja de corrección tapa la pregunta (1.078 px en 687 visibles).
- Terminar una lección no se siente: sin celebración ni paso a la siguiente; «Progreso» sigue en 0.
- Sin identidad visual: crema, terracota y tarjetas genéricas, emoji del sistema, rojo de error casi igual al del botón.
- 22 zonas de toque de menos de 44 px.
- 6 errores y 8 dudas de italiano o traducción (lista en el informe del profesor).

## En qué coinciden los tres
- Demasiados ejercicios iguales seguidos antes de explicar.
- Se rechaza italiano correcto.
- La corrección se ve mal (se encima o tapa).

## Lo que está bien (para no romperlo)
- El contraste con el español y la enseñanza de las formas (profesor).
- La jerarquía y la tipografía base son correctas (diseñador: 3 de 5).
- Ningún error de consola.

## Defectos de la herramienta de medición, a corregir antes de la ronda 1
- `scripts/loop/navegar.py` vuelve a «Hoy» en cada llamada: no sirve para recorrer una lección. Los tres lectores usaron un programa auxiliar propio. Hace falta un navegador que quede abierto entre llamadas.
- El modo oscuro no se activa con `{"oscuro":true}`: la app parte en claro y hay que elegir «Como el teléfono» en Ajustes.
- 150 acciones no alcanzan para una lección: el tope debe contarse en pantallas, no en acciones.

## Direcciones de diseño propuestas por el diseñador
- A «Manifesto»: cada módulo es un afiche italiano de color pleno que se completa al acertar.
- B «Due fili»: español e italiano son dos hilos que van juntos donde coinciden y se separan donde te equivocarías. Recomendada como base, con una escena por módulo de A.

## Qué sigue (ronda 1)
Forma de la lección en A1, con dos caminos comparados con la vara, y los graves 1, 2, 4 y 6. El diseño completo va después, sobre la forma nueva.
