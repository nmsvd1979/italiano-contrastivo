# Ronda 24 · pasada única por todas las lecciones

Reemplaza a las rondas sorteadas. En vez de leer tres o cuatro lecciones al azar, se contestaron **todas**: 13.738 respuestas (4.409 correctas y 9.329 con errores típicos), escritas por una IA y corregidas por los ejercicios reales de la app, sin navegador y con un solo proceso.

## Antes y después, con las mismas respuestas

| Respuesta correcta (4.409) | Antes | Después |
|---|---|---|
| Aceptada | 2.149 (49 %) | 4.243 (96 %) |
| Contaba, pero con dudas o con un error inventado | 1.417 | 59 |
| «No sé si vale» o «mal» | 826 (19 %) | 78 (2 %) |
| «Está bien, pero aquí se practica otra forma» | 17 | 27 |

| Respuesta con error (9.329) | Antes | Después |
|---|---|---|
| Se marca el error | 6.431 | 6.483 |
| Cuenta a medias (lo de la lección está bien) y nombra el error | 2.090 | 2.155 |
| Cuenta a medias sin decir cuál es la diferencia | 457 | 9 |
| «No sé si vale» | 159 | 123 |
| Se acepta con aviso de ortografía (a propósito) | 192 | 192 |
| Se acepta un error | 0 | 2, corregidos después |

**Qué no dice esta tabla:** buena parte de la mejora viene de añadir esas mismas respuestas a la lista de la app. Mide que quedaron bien puestas, no cuántas variantes nuevas acertará. Una respuesta correcta que nadie previó todavía puede salir como «no sé si vale». Los ajustes finales se midieron con 290 respuestas, no con todas, y después de medir se retiraron nueve de las aceptadas. Siete respuestas se quedaron sin medir porque su ejercicio se retiró.

## Lo grave
- **«Tu eri…» salía siempre mal.** Cualquier frase con ese sujeto y ese verbo se rechazaba, aunque fuera perfecta. Corregido y probado con todas las personas.
- **«Sono arrivata» por «llegué»:** se marcaba como error de terminación si la app guardaba el masculino. Ahora, si el español no dice quién habla, valen los dos géneros. Si dice «cansado» o «solo», se pide el masculino.

## Lo importante
- **Unas 2.050 respuestas correctas más.** Las propuso una IA y las leyeron otras dos. Quedaron fuera 65 de 2.174, por tener un error, cambiar el sentido o repetir un calco («Roma sta in Italia»).
- **Falsos errores:** «vorresti» por «vuoi» se llamaba error de tiempo; «comprammo», falta de ortografía; «venire», verbo que solo va con «avere».
- **«Sono dovuto andare» y «ho dovuto andare»** valen los dos, con la concordancia bien hecha.
- **Errores que ahora se explican** (`web/src/state/frequentErrors.ts`): falta el artículo («mi piace latte»), plural después de un número, «di» de sobra, falta «a» o «di» delante de un verbo, países con artículo, «volerò» por «vorrò», «alcuno» por «qualcuno», «a dove», «più bene».
- **Unos veinte falsos amigos más:** borsa, media, tovaglia, giornale, camera, eleggere, abbassare…
- **La diferencia, siempre a la vista:** cuando la respuesta cuenta a medias, la app señala qué cambia y advierte que no está segura.

## Lo que atraparon las pruebas del propio proyecto
La primera pasada de la batería falló, y con razón: las reglas nuevas llamaban error a unas veinte frases correctas («sono così stanca», «nell'hotel», «non posso più lavorare», «agente di polizia»). Se estrecharon. También destapó avisos injustos anteriores («Vi sono dei rischi», «Perché non mi dai ascolto?», «Sono questi i suoi libri», «andiamo a pesca») y nueve respuestas que no convenía aceptar («Mi vado a fare un bagno», «occorre» donde la lección enseña «si deve»). Los errores reales conservan su explicación: se repitieron 127 y ninguna cambió.

## Contenido
- Dos frases en español decían menos de lo necesario («le gusta su trabajo», sin decir si a él o a ella).
- Se retiraron cuatro respuestas aceptadas que no correspondían y se corrigió otra.
- Salen tres huecos de A1 que pedían una palabra que nadie había enseñado y tres de A2 que se podían copiar de la pista.

## Comprobado
- Pruebas: web 4.154 (6 omitidas), raíz 29, Python 1.970 (1 omitida). Después se cambió un texto de «Cómo se revisó este contenido»; se repitieron solo las 66 pruebas de esas pantallas.
- Compilación de 16,99 MB sin contar el audio. **El tope es 17: ya casi no cabe más contenido de A1 y A2** (con B1 sube a 22).
- 30 pantallas a 375 px, en claro y oscuro, y práctica y prueba en las lecciones 77, 80 y 96: sin desborde ni errores de página. Se escribieron 21 de las respuestas nuevas y se aceptaron todas.
- 150.000 frases italianas reales de Tatoeba por el detector de escritura libre: ningún aviso injusto nuevo.
- «Cómo se revisó este contenido» decía «unas 4.000» traducciones de la IA; son unas 12.300. Ahora la app las cuenta y dice que no todas tuvieron una segunda lectura.

## No comprobado
Nada se probó en un iPhone, no se oyó ningún audio y el italiano no lo revisó un hablante nativo.

## Resultado del loop
Con esto se cumple la regla de término acordada el 2026-12-26: pasada por todas las lecciones, corrección en bloque, batería completa y revisión de pantallas sin fallas graves abiertas.

## Menores
En `menores-pendientes.md`. Dudas de italiano, en `docs/dudas-italiano.md`.
