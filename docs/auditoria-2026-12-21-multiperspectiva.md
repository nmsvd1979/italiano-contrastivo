# Revisión multiperspectiva: ¿la app lleva a A1 y A2? (2026-12-21)

Cuatro revisiones independientes hechas por IA, solo de lectura: alumno que empieza de cero, celular (390 px) y UI/UX, profesor, y candidato al examen CILS/PLIDA. Sus hallazgos más fuertes los comprobé después contra los datos (marcados ✔). Nada lo revisó un nativo ni se probó en el iPhone real.

## Veredicto

- **A1: sí, con esfuerzo.** Las fichas de gramática son claras y contrastivas, la ruta guía bien y hay repetición suficiente. Lo que frena: glosas erróneas, algunas frases muy difíciles al inicio, pronunciación incompleta y temas usados antes de enseñarse.
- **A2: el alumno llegaría a reconocer y escribir frases guiadas; hablar y entender al oído con soltura no está demostrado.** El 82 % de cobertura mide exposición, no dominio.
- **Examen oficial (juicio, no medición):** A1 posible si además se hacen los exámenes de muestra oficiales; A2 poco probable solo con la app. Los cuellos de botella son escucha y oral.

## Prioridad 1: errores que enseñan mal (arreglos chicos)

| # | Problema | Evidencia |
|---|---|---|
| 1 | Glosa de «lei» = «ella», también en «E Lei?» (usted) ✔ | `reading_words.json` |
| 2 | Glosa de «sta» = «está (imperativo: sé)», falso ✔ | `reading_words.json` |
| 3 | «A me piace» como respuesta correcta (24 apariciones) ✔ | `sentences.json`, ítems derivados |
| 4 | «locati nel centro» (= alquilados) en vez de «situati» ✔ | `rd_spese` |
| 5 | «Buon giorno» en vez de «Buongiorno» ✔ | `rd_saluti_00` |
| 6 | Opción vacía en el ejercicio de acento de «magia» ✔ | `stress_words.json` |
| 7 | Espacio antes de «?» (5 frases), «Avete qualche libro.» traducida como pregunta, «nunca cesa de llover» | s_14000523…, s_740337, s_11571774 |
| 8 | «(usted)» pegado al texto en 106 frases | p. ej. a_85c824c9 |
| 9 | Cápsula ERR_AUX_ESSERE: «verbos de movimiento piden essere» es impreciso (camminare, correre) | `capsules.json` |
| 10 | Distractores «Troppa/Molta gente» son italiano correcto | ERR_VOC_QUANTITA |

## Prioridad 2: que enseñe antes de preguntar

- **Pasado usado antes de enseñarse** ✔: `rd_dati` («ho comprato»), `rd_david`, `rd_ristorante` usan passato prossimo, que llega en m11. Quitar el pasado de esos textos o glosarlo como frase hecha.
- **m01 usa sono/ho/è/chiamarsi antes de enseñarlos** (u37), y u18 (sonido c/g) trae frases como «I ratti abbondano nella discarica municipale». Filtrar a léxico A1.
- **La regla de c/g se muestra con símbolos fonéticos** (/tʃ/); la ficha clara queda escondida. Mostrar la ficha en el paso «Antes de la regla» y decir «suena como la ch de chico».
- **Faltan «Non capisco» y «Può ripetere?» en m01**: un principiante no puede pedir que le repitan.
- **Pronunciación**: falta una unidad de vocales y acento antes de la práctica de acento.
- **Jerga**: «calcos», «Soltura», «Ficha», «Cierre» sin explicar.

## Prioridad 3: huecos de contenido

- **Partitivos** (del/della/dei, un po' di): ningún requisito ni unidad ✔. Es tema central de A1.
- Requisitos A2 parciales con poca práctica: plurales -co/-chi, subordinadas con che, coordinadas, exclamativas, «a» personal, discurso directo, adverbios en -mente.
- Frases de IA repetitivas: 32 de 260 siguen «Quanti X hai? Ne ho Y».

## Prioridad 4: que la evaluación mida saber, no adivinar

- Casi la mitad de los 20.186 ejercicios son de elegir entre 2 opciones, y un 16 % de las consignas dice el objetivo («Fíjate en el pronombre»).
- La escritura del hito acepta solo las respuestas de la lista ✔: una paráfrasis correcta cuenta como error. Usar la IA para aceptar variantes correctas.
- El oral del hito se autoevalúa; no hay simulacro cronometrado.

## Prioridad 5: formato de examen

- Escucha: solo 2 diálogos de examen A2, voz sintética de 2 voces, sin velocidad real. Falta un bloque de escucha tipo PLIDA (15 ítems, 3+ voces).
- Escritura: falta formato mensaje/correo con mínimo de palabras.
- Oral: falta monólogo e interacción cronometrados (la charla con IA sirve de base).
- Simulacro completo con tiempos para el hito.

## Prioridad 6: celular y UI/UX

- **Peso de la primera carga**: unos 16,7 MB (items_A1 4,7 MB, items_A2 3,7 MB, sentences 2,3 MB…) ✔. En 4G, unos 13 s estimados. Cargar por nivel o módulo.
- **Botones pequeños** (<44 px): audio de la Entrada (42×36), casillas de Ajustes (22 px), enlaces de Biblioteca y Acerca (18–21 px).
- **Error en «Empareja» solo por color** ✔: añadir texto o ícono.
- **Teclado tapa el campo de escribir** ✔ (simulado): desplazar el campo al enfocarlo.
- Frases largas en la lectura: el botón de audio se descoloca.
- Práctica extra escondida (Hablar, Conversar, Verbos, Biblioteca) y pantallas largas (Acerca, Hablar) que conviene plegar.

**Lo que está bien:** Hoy con jerarquía clara y un solo botón principal; Ruta con progreso por etapa; «Cómo funciona» antes de cada paso; modo oscuro correcto; sin desbordes horizontales; la PWA funciona sin conexión.

## No comprobado

iPhone real, Safari de iOS, teclado real, notch, micrófono y dictado; audio (nadie lo escuchó); velocidad en red móvil real; el formato del CILS A2 estándar de Siena; revisión de un nativo.
