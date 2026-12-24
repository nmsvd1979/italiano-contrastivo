# Ronda 8 · barrido completo

Primera ronda con la vara nueva (`docs/loop/vara.md`): se revisó todo antes de corregir, no una muestra.

## Qué se midió
- 127 lecciones y 22 módulos leídos enteros por 8 lectores; cada hallazgo confirmado después por otra revisión: 660 de 666 eran reales. De ellos, 62 venían de un dato que la app no muestra.
- 14.769 respuestas (correctas y con errores típicos) pasadas por la corrección real de la app, con segunda opinión a ciegas.
- 6.492 explicaciones de error leídas: 493 (7,6 %) decían algo falso.
- 1.768 pantallas abiertas por programa, en claro, oscuro y a 320 px.

## Antes y después (mismas respuestas)
| | Antes | Después |
|---|---|---|
| Respuestas correctas que la app daba por malas | 427 | 18 |
| Correctas con «tu versión es distinta» | 931 | 16 |
| Correctas aceptadas sin reparos | 1.447 | 3.420 |
| Errores aceptados sin aviso | — | 0 (uno corregido tras medir) |

Cómo leerlo: 3.248 de las 14.769 respuestas ya no tienen su ejercicio (cambió), así que no se volvieron a medir. Casi todas las 18 que quedan ahora sí son errores, porque el español se precisó («Hablaba» → «Yo hablaba»).

## Segunda lectura: todo lo que la ronda cambió
Cuatro lectores nuevos leyeron las 4.372 líneas nuevas o cambiadas: **0 graves, 20 importantes, 80 menores** (el primer barrido tuvo 288 importantes). Se aplicaron 91, 2 ya estaban y 7 se rechazaron; de esos, 3 se arreglaron en pantalla. Escribieron 8.451 respuestas:

| | Antes | Después |
|---|---|---|
| Correctas que la app daba por malas | 388 | 18 |
| Correctas aceptadas sin reparos | 1.342 | 3.636 |
| Errores aceptados sin aviso | 0 | 0 |

«Después» no cuenta las 132 que el segundo juez rechazó o dejó en duda. De las 52 que no entraban se añadieron luego las que siguen siendo fieles al español.
Ese juez dejó pasar 21 de 250 errores plantados (8 %): no es infalible. Solo entró lo que aprobaron dos revisores y cuyas palabras están en un diccionario italiano; las pocas que no estaban se miraron una por una.

## Recorridos completos (con progreso de verdad)
`scripts/loop/personas.py` y `scripts/loop/copia_grande.py`, en navegadores limpios:
- **Persona nueva:** de «Hoy» a aprobar la primera lección, siempre por el botón principal, sin tropiezos ni errores de consola.
- **La que reprueba (0 de 12):** ve cada respuesta correcta, por qué no pasó y qué practicar; Hoy le ofrece seguir.
- **La que vuelve:** 20 días después, Hoy ofrece repaso y repetir la última lección; nada acumulado.
- **La que restaura:** una copia llena hecha con el contenido publicado (72 lecciones, 161 tarjetas, 8.000 respuestas), en formato 1 y 3, se restaura entera y las pantallas abren.

## Qué se corrigió, por causa
1. **Explicaciones:** se compara con la respuesta aceptada más parecida y solo se nombra una causa segura (`diagnose.ts`, `verbForms.ts`).
2. **Respuestas aceptadas:** unas 3.000 más, confirmadas por dos revisores; «Ordenar» acepta los órdenes naturales por reglas (`pipeline/exercises/orders.py`).
3. **Metas:** cada lección practica y pregunta las formas que promete (`pipeline/exercises/promised.py`); 47 metas ajustadas.
4. **Español y ayudas:** 231 traducciones y las ayudas que daban el sentido de otra palabra (sole = «sol» donde era «solas»).
5. **«Errores típicos» que no lo eran:** 53 de los nuevos los detectó un segundo auditor; se cambiaron.
6. **Pantallas:** ficha errada marcada al emparejar, «Repetirla sin grabar», cuántas palabras faltan en «Ahora tú», teléfonos angostos, «Tu semana» igual al plan.

## Medición de los tres lectores
| Lector | Graves | Importantes | Menores |
|---|---|---|---|
| Diseñador | 2 | 2 | 9 |
| Principiante | 1 | 2 | 11 |
| Profesor | 0 | 2 | 12 |

No sale limpia. Los 3 graves (la pregunta cambiaba sola en Oído y Transformar; «gli» rechazado sin decir de quién se habla) y los 6 importantes quedaron corregidos el 2026-12-24.
- **I1 e I2 del profesor:** `typicalErrors.ts` reconoce la causa del error (mandato negativo, «c'è che», concordancia, auxiliar, falsos amigos…) con un diccionario de 387.000 palabras (`lexicon/`, Morph-it!). Si es el error que la lección enseña a evitar, no suma ni se puede dar por bueno.
- **Comprobado:** los errores del profesor, repetidos en los ejercicios reales sin IA, salen mal y con su causa; «c'è sessanta secondi» cuenta en la lección de números, pero nombra el error. De 3.088 respuestas guardadas probadas en su ejercicio, las 3.088 se aceptan. Ninguna oración del paquete recibe un error falso.

## Sin comprobar
Nada fue revisado por un hablante nativo. El audio nuevo (162 clips) no se ha escuchado. No se probó en un iPhone.
