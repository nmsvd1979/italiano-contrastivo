# Ronda 1 · Diseñador

Lector simulado (IA con papel de diseñador móvil), no una persona real. 375 × 812, claro y oscuro.
Capturas en `docs/loop/capturas/ronda-01/disenador/`: `c…` = claro, `o…` = oscuro, `-full` = página entera.

## Cómo se midió y qué límites tiene
- **Capturas repetidas.** Otros lectores tocaron por error el navegador del puerto 4503. Todas las `c…` y `o…` se rehicieron en un navegador propio y aislado, con un script auxiliar. No se cuenta nada de aquel rato. `01-hoy*`, `02-como-empezar`, `03-ruta` y `u37-palabras` no son mías.
- **Cómo se miraron.** Las capturas se vieron en hojas de 3 o 4 pantallas juntas, no archivo por archivo. De las doce pantallas se vieron todas en claro y en oscuro. De las páginas completas, solo Hoy, módulo 1, Progreso y Práctica extra, en claro.
- **Franja «Modo de prueba» oculta** en las capturas: no es parte de la app normal. Hoy, Ruta, módulo 1, Entrada, Progreso y Práctica extra se tomaron sin modo de prueba, en un perfil vacío.
- **La app servida es anterior al último cambio.** Se compiló a las 11:43:31 y `StepScreen.tsx` cambió a las 11:45:24. La nota vale para lo servido. El fin de lección nuevo se miró aparte, compilado en una carpeta temporal (`c10n`, `o10n`).
- **Contraste** calculado en el navegador con el color final (transparencias incluidas); mínimo 4,5:1, o 3:1 en letra grande. **Toque** medido por la zona que de verdad responde, no solo la caja.
- **Sin comprobar:** iPhone real, Safari, sonido, y el movimiento en vivo (se juzga por las capturas y el CSS). Progreso y Ruta solo se vieron con el avance en cero o abiertos por el modo de prueba.

## Medidas

| Medida | Resultado | Evidencia |
|---|---|---|
| A1 · impiden avanzar | **0** | Se completó Entrada hasta la pregunta abierta y la prueba de u56 |
| A2 · rotos sin impedir | **5** | Lista abajo |
| F1 · jerarquía | **3** | Un botón principal claro en casi todo; fallan fin de lección, error y corrección abierta |
| F2 · tipografía y espacio | **3** | Buena pareja sans/serif; explicación y error son bloques de texto, y hay vacíos grandes |
| F3 · color e identidad | **3** | Cálido y ordenado, pero la comparación español/italiano no tiene forma propia; acento y error casi iguales |
| F4 · respuesta y movimiento | **3** | Acierto claro y breve; el error abruma y el final no celebra |
| F5 · acabado | **2** | Una hoja transparente con textos encimados, y varios remates sueltos |
| F6 · novedad | **2** | Sigue siendo tarjeta con borde fino, botón redondeado y anillo |
| F7 · toque menor de 44 px | **17** en uso normal | Más 9 enlaces de Ruta cuando los módulos están abiertos |
| F7 · contraste insuficiente | **2** textos activos | Más 4 botones inactivos, aparte |

### A2, caso por caso
1. **Corrección de la pregunta abierta sin fondo.** El título y la respuesta se escriben encima de la pregunta y de lo que escribiste (`c14c`, `o14c`, `c14e`). Pasa también con la respuesta correcta.
2. **«Lecciones» y «Textos» casi pegadas** en la tarjeta de Ruta: 2,3 px entre las dos palabras (`c02-ruta`).
3. **Botón secundario pegado al principal**, 0 px de separación: «Siguiente» / «Ver la lista completa» (`c05-palabra`) y «Comprobar» / «Ver la respuesta» (`c09c`).
4. **Desplegable de la fuente en la Entrada**: dos líneas dentro de 40 px, casi tocando el borde (`c04-entrada`).
5. **Línea suelta sobre el primer ejemplo** de la regla (`c06-explicacion`).

### F7, zonas de toque
| Pantalla | Elementos | Zona real |
|---|---|---|
| Hoy | 7 días de «Tu semana» | 39–40 × 52 |
| Ruta | título del módulo actual | 293 × 24 |
| Entrada | desplegable de la fuente | 293 × 40 |
| Entrada | 5 frases de una línea | 34 de alto |
| Progreso | enlace «Biblioteca» dentro de un párrafo | 60 × 17 |
| Práctica extra | «‹ Hoy» | 44 × 42 (casi) |
| Ejercicio de completar | hueco «Respuesta» | 90 × 42 (casi) |
| Ruta con módulos abiertos (aparte) | 8 títulos de módulo y el examen | 26 de alto |

Las normas suelen eximir los enlaces dentro de un párrafo; aquí se cuenta porque la vara no los exime.

### F7, contraste
| Texto | Claro | Oscuro |
|---|---|---|
| «SIGNIFICA» en la hoja de acierto (13 px) | **4,15** | **4,26** |
| Opción equivocada ya marcada (19 px) | **4,45** | pasa |
| Botones inactivos: Comprobar, Listo, Ver la frase del texto, Corrigiendo… | 2,45 | 2,24 |

Los inactivos están exentos en las normas, pero «Corrigiendo…» informa algo y debería leerse. Además, el borde de tarjetas y opciones queda en 1,30:1 (claro) y 1,46:1 (oscuro), y la pista vacía de las barras en 1,09:1 en claro: casi no se ve.

## Notas con motivo
- **F1 = 3.** Hoy, módulo y ejercicio dicen qué tocar. En el fin de lección el título llega quinto, tras un anillo, «0 min» y un aviso de fallos. En la corrección abierta hay dos botones terracota compitiendo.
- **F2 = 3.** La serif para el italiano ayuda de verdad. La regla se da en un párrafo de cinco líneas, cuando es una tabla. Progreso mide 4.591 px, 5,7 pantallas, para alguien sin avance.
- **F3 = 3.** Los tonos por módulo dan variedad. Pero ES e IT solo se distinguen por letra y gris, y terracota (`#a83f2b`) y rojo de error (`#b23a48`) tienen 1,05:1 entre sí. El resaltado salmón marca tanto lo correcto («ti») como lo equivocado («te»).
- **F4 = 3.** El acierto ocupa 222 px y deja ver la respuesta. El error ocupa 687 de 812 px y crece hasta 1.066 px de contenido cuando responde la IA.
- **F5 = 2.** Los cinco fallos de A2. A favor: el oscuro está bien resuelto en general, sin textos perdidos.
- **F6 = 2.** Quitando la serif y los iconos de módulo, podría ser cualquier app de hábitos.

## Hallazgos

### Graves
Ninguno. El I1 es el más cercano: aparece en la primera actividad de un principiante, pero se puede seguir.

### Importantes
**I1 · La corrección de la pregunta abierta es ilegible** (`c14c`, `o14c`, `c14e`). La hoja solo recibe fondo cuando está marcada como acierto o error, y esta no lleva ninguna marca: queda transparente.
- Dar a `.feedback` un fondo por defecto: `background: var(--card); border-color: var(--line); --fb-bg: var(--card)`.
- «Corregir de nuevo» pasa a botón secundario de 44 px. Queda un solo principal.
- Los dos botones finales, iguales (50 % y 50 %, 52 px): «Dije lo mismo» / «No lo tenía». Hoy el grande invita a darse por bueno aunque la IA marque un error.
- Dejar una sola advertencia de IA, en 13 px al pie; hoy hay dos casi iguales.

**I2 · El error explica lo mismo cuatro veces y tapa el ejercicio** (`c09-error`, `c09d`, `c09e`). «Aquí va ti, no te» sale en la comparación, en «Tu error», en la IA y en la regla.
- Altura máxima inicial 55 % (≈ 446 px).
- A la vista: título, Dijiste / Se dice, significado, audio y **una** frase de causa.
- «¿Por qué?» plegado, 44 px: dentro, la regla y la IA. La IA no empuja el contenido al llegar.
- Quitar «Esa versión es un error típico…» como párrafo aparte: unirlo a la causa.
- «Continuar» en el color principal, no en rojo: seguir no es un error.

**I3 · La explicación no muestra la comparación que da sentido a la app** (`c06-explicacion`). Un párrafo con once formas, una tarjeta dentro de otra y «voz sintética» repetido. No hay español e italiano enfrentados.
- Primero, tabla de dos columnas (ES → IT), filas de 44 px: me → **mi**, te → **ti**, se → **si**, nos → **ci**, os → **vi**. Italiano a 22 px.
- Debajo, una sola frase: «Va antes del verbo».
- Ejemplos en pares ES / IT con la palabra que cambia marcada, sin tarjeta interior ni línea superior.
- Audio: un botón redondo de 44 px por ejemplo. «Voz sintética», una vez al pie.
- La tabla necesita datos por lección; donde no existan, basta con los pares.

**I4 · El fin de lección no celebra ni lleva a lo siguiente** (`c10-fin`, `o10-fin`). Repite el resultado dos veces («7/8» y «7 de 8, 88 %»), muestra «0 min de estudio hoy», y el único botón es «Ver la ruta».
- La versión nueva, aún no servida, corrige orden y botón. **Pero trae un defecto propio** (`c10n`, `o10n`): español pegado al italiano («senti.Sé cómo te sientes.»), viñetas con texto centrado. `styles.css` no tiene reglas para `.learned` ni `.lessons-done`.
- Arreglo: `.learned ul {list-style:none; padding:0; text-align:left}`; cada `li` con 12 px de relleno y línea divisoria; `.learned li span, .learned li small {display:block}`; italiano 21 px, español 15 px con 2 px de separación.

**I5 · Progreso recibe con ceros, avisos y formularios** (`c11-progreso-full`). 22 círculos grises iguales, cinco secciones que solo dicen que aún no hay datos y un formulario de examen oficial.
- Sin datos: mostrar «Ya sabes hacer» solo con el módulo actual, y una línea: «Aquí verás tus palabras, tu memoria y tu ritmo cuando empieces».
- Cada sección aparece al tener su primer dato.
- «Mi nivel» y las explicaciones largas, plegados. Meta: menos de 1.600 px el primer día.

**I6 · El color no distingue acción, error y cambio** (`c09-error`, `c10-fin`, `c07-ej2`, `c10a-prueba`). Terracota y rojo se confunden; el principal pasa a burdeos solo al final; la barra es verde en práctica y terracota en prueba.
- Acción siempre en un color; error en `#A3174A` / `#FF8FB3`.
- Lo que cambia, en ocre `#F2C14E` con tinta oscura (8,61:1). Lo equivocado, tachado y sin resaltado.
- Barra de avance siempre en el color de acción.

### Menores
- **M1** · Botones apilados sin separación: agregar 10 px entre ellos y ancho completo al segundo.
- **M2** · Etiquetas de Ruta: 6 columnas a 11 px no caben. Mostrar solo la etapa actual: «Entrada · 1 de 6».
- **M3** · Zonas de toque: toda la fila de Ruta como enlace; frases de Entrada con 44 px de alto mínimo; semana sin relleno lateral extra para llegar a 44.
- **M4** · «SIGNIFICA» en tinta normal, no gris. Opción acertada también en tinta normal: hoy queda gris justo al acertar (`c08-acierto`).
- **M5** · Desplegable de Entrada: 52 px mínimo y texto corto: «Fuente y traducción». La advertencia de IA, dentro.
- **M6** · «Palabras», junto a «Más lento», no dice qué hace. Mejor «Parecidas al español». Casillas grises del sistema en oscuro (`o04`).
- **M7** · Las palabras usan emoji de Apple a 72 px: choca con los iconos de línea y cambia en cada sistema.
- **M8** · Hoy empieza con «Cómo empezar» antes del plan. Bajarlo o quitarlo tras la primera lección.
- **M9** · «Fallaste 1 ejercicio…: cuentan»: falta concordancia.
- **M10** · Vacío de unos 200 px o más al pie de Hoy, módulo y Progreso, alrededor de «Versión local».

Para el profesor, no contado aquí: en `c09e` la IA dice que «te» «solo se usa como pronombre objeto». Suena confuso para un principiante; conviene revisarlo.

## Dirección visual: «Testo a fronte»
La idea es el libro bilingüe: español a la izquierda, italiano a la derecha, y un lomo entre los dos. **El español siempre es terracota; el italiano siempre es verde pino; lo que cambia siempre es ocre.** Quien usa la app aprende ese código en una lección.

### Paleta
| Papel | Claro | Oscuro |
|---|---|---|
| Fondo | `#F4F1E8` | `#101A2A` |
| Superficie | `#FFFDF7` | `#19263A` |
| Tinta | `#1B2A41` | `#F2EEE2` |
| Texto secundario | `#52607A` | `#AEB9CC` |
| Línea decorativa | `#C9C3B2` | `#33425A` |
| Borde de controles | `#7D8494` | `#7485A2` |
| Italiano y acción | `#0B5D4E` | `#6FD3B8` |
| Tinte italiano | `#D8EBE3` | `#173F3A` |
| Español | `#9C3D1E` | `#F2A27E` |
| Tinte español | `#F8E0D3` | `#472A22` |
| Lo que cambia (siempre con tinta `#1B2A41`) | `#F2C14E` | `#F2C14E` |
| Error | `#A3174A` | `#FF8FB3` |
| Tinte de error | `#FBE1EA` | `#4A1D32` |
| Texto sobre acción | `#FFFDF7` | `#101A2A` |

Contraste calculado: todas las parejas de texto probadas dan 5,35:1 o más. El borde de controles da 3,32:1 o más. Los seis tonos por módulo se retiran como color de fondo; cada módulo se reconoce por su dibujo.

El acierto usa el tinte italiano con ✓ y la palabra «Correcto»; el error, su color con ✕ y tachado. Nunca depende solo del color.

### Tipografías
- **Italiano: Literata** (400 y 600). 40 px en palabra, 24 en frase, 19 en diálogo.
- **Español e interfaz: Atkinson Hyperlegible Next** (400, 600 y 700). 28 título, 20 sección, 17 texto, 15 apoyo, 13 mínimo.
- Ambas se publican con licencia OFL, que permite alojarlas. Falta confirmar la licencia en el archivo que se descargue y su peso. Si se quiere avanzar sin descargas, Fraunces puede quedarse para el italiano: el carácter lo da la estructura.

### Piezas (CSS y SVG)
- **Lomo:** línea vertical de 2 px entre ES e IT. En frases largas pasa a horizontal: ES arriba, IT abajo.
- **Puente:** curva SVG de 2 px, ocre, que une la palabra española con la italiana que cambia. Se dibuja en 350 ms; quieta si el teléfono pide menos movimiento.
- **Esquinas:** 4 px del lado del lomo y 16 px afuera, como una página. Menos tarjetas: papel y líneas.
- **Botón principal:** 52 px, verde pino, radio 12.

### En las doce pantallas
1. **Hoy:** doble página: a la izquierda qué toca y los minutos; a la derecha, en italiano, la frase que sabrás decir. El tiempo, debajo.
2. **Ruta:** un índice de libro: número grande, título y un lomo continuo que se rellena de verde.
3. **Módulo 1:** portada con título ES / IT enfrentado. Solo la etapa actual abierta; las demás, una línea.
4. **Entrada:** diálogo sobre papel, sin globos. Al tocar una frase aparece su español al otro lado del lomo.
5. **Palabra:** ES a la izquierda, IT a la derecha a 40 px, dibujo de línea arriba y un botón de audio.
6. **Explicación:** la tabla me → mi con puentes ocres; una frase de regla; dos ejemplos.
7. **Ejercicio:** la frase española en la página terracota; las respuestas o el hueco en la verde.
8. **Acierto:** el puente se dibuja y la página italiana toma su tinte. Hoja corta, de 200 px como máximo.
9. **Error:** lo tuyo tachado arriba, lo correcto abajo con el cambio en ocre. Una causa; el resto plegado.
10. **Fin de lección:** «Ya puedes decir» con tres pares enfrentados; el lomo del módulo crece un tramo. Botón «Siguiente».
11. **Progreso:** lomos de libros en un estante, uno por módulo, llenos según lo comprobado.
12. **Práctica extra:** cuatro filas (hablar, escribir, oír, leer) con dibujo y una propuesta cada una; el resto en «Ver más».

**Orden sugerido:** I1 y el arreglo de I4 primero (son cambios de CSS y textos). Después color y letra, luego explicación y error, y al final Ruta y Progreso. La dirección es una propuesta: no se dibujó maqueta ni se probó en pantalla.
