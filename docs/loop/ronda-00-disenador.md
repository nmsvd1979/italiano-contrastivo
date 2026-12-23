# Ronda 00 · Informe del diseñador

Fecha: 2026-12-23. App compilada en `http://localhost:4317/`, perfil de prueba propio, 375 × 812, claro y oscuro.
Capturas en `docs/loop/capturas/ronda-00/disenador/` (aquí se citan por su nombre).

**Alcance.** Vi las doce pantallas en claro y oscuro y completé la primera lección (sus 8 pasos) hasta el fin. El oscuro se activó en Ajustes («Como el teléfono»), porque la app parte siempre en claro. Es una revisión hecha por IA con Chromium, no en un iPhone. El movimiento lo juzgo por capturas a los 60–80 ms y por la hoja de estilos, no por video. No escuché los audios. Para avanzar respondí muchas veces mal a propósito.

**Veredicto.** El dueño tiene razón en parte. La app está ordenada y es legible, pero no tiene imagen propia ni momentos. Hay además dos fallos que confirman la sensación de «hecha por encima»: al reprobar la prueba no se ve el resultado, y una hoja de corrección sale transparente.

## 1. Notas

| Criterio | Nota | Por qué |
|---|---|---|
| F1 Jerarquía | 3 | Un botón principal claro por pantalla y Hoy se entiende rápido. Se pierde al fallar (hasta siete bloques en una hoja), en el fin de paso (el resultado sale antes que el título) y en Progreso (casi seis pantallas de largo). |
| F2 Tipografía y espacio | 3 | Escala coherente y buena idea: el italiano en Fraunces y el español en la letra del sistema. Pero casi todo pesa parecido, el italiano rara vez pasa de 24 px y los ejercicios dejan media pantalla vacía. |
| F3 Color e identidad | 2 | Crema, terracota, serif y tarjetas redondeadas: es la fórmula cálida genérica de hoy. Hay seis tonos de módulo, pero en la lección se ve un solo rosa pálido, y nada remite a Italia. |
| F4 Respuesta y movimiento | 2 | Existe lo básico: la opción crece o tiembla, la hoja sube, el anillo se llena. Acertar por primera vez, acertar 8 de 8 y terminar una lección se sienten casi igual; no hay sonido de acierto ni sello en el fin de lección. |
| F5 Acabado | 2 | El oscuro está bien resuelto y no hay desborde lateral. Lo bajan la hoja transparente, el resultado que desaparece, los botones pegados, las columnas desalineadas y los emoji del sistema. |
| F6 Novedad | 2 | Casi todo es «tarjeta + botones». La única pieza propia, el contraste ES → IT con la palabra marcada, está escondida en la portada de la unidad. |

**Promedio F1–F6: 2,3.**

### F7 · 24 casos (22 de toque y 2 de contraste)
Cuento cada control distinto una vez; claro y oscuro dan los mismos casos. Medido por programa en 11 de las 12 pantallas: el fin de lección no se midió.

| Pantalla | Casos | Detalle |
|---|---|---|
| Hoy (con avance) | 7 | Los siete días de «Tu semana»: 38 × 52 |
| Ruta | 1 | Título «1. Saludar y presentarte»: 293 × 24 |
| Progreso (con avance) | 5 | «Leer más» 63 × 18; cuatro enlaces «Te faltan…» de 16 de alto |
| Práctica extra | 1 | «‹ Hoy» 43 × 44 (por un píxel) |
| Entrada | 6 | Desplegable de la fuente, 40 de alto; cinco frases de una línea, 34 de alto |
| Lista de palabras | 1 | Casilla «Tapar los significados»: 29 de alto |
| Ejercicio | 1 | Campo de respuesta: 41 de alto |
| Contraste | 2 | «SIGNIFICA» tras acertar: 4,15 en claro y 4,26 en oscuro (pide 4,5). «Comprobar» inactivo: 2,45 y 2,24 (la norma exime a los inactivos, pero se lee mal) |

## 2. Fallos

### A2 · No impiden avanzar: 11
1. **Al reprobar la prueba no se ve el resultado.** Aparece «Todavía no puedes hacer este paso. Completa antes los anteriores», sin nota ni explicación. Ocurrió las dos veces que reprobé (`20a-reprobar-60ms`, `20b-reprobar-1500ms-claro`). Causa en `web/src/ui/StepScreen.tsx`, línea 60: el control de «paso permitido» va antes que `if (done)`, y reprobar vuelve a bloquear la prueba. La pantalla correcta existe, pero queda tapada.
2. **Hoja de corrección transparente.** En la pregunta abierta de la Entrada, «Así lo dice el texto» se imprime encima de lo que escribiste (`04k-ia`). A `.feedback` le falta fondo cuando no lleva `data-state` (`web/src/ui/ReadingStep.tsx`, línea 174; fondo medido: transparente). Se nota cuando la IA responde y la hoja crece.
3. **La hoja de error tapa la pregunta y se corta.** Mide 1.078 px de contenido en 687 visibles, y el texto pasa por debajo de «Continuar» (`10-ejercicio-fallo-claro`, `10c-fallo-con-ia`).
4. **La pista contradice la corrección.** Dice «Empieza con S y tiene 5 letras» y luego acepta «ciao» como correcto (`10b-ejercicio-fallo-final-claro`; pese al nombre, muestra un acierto con pista).
5. **Progreso no se mueve.** Con la primera unidad aprobada con 8 de 8, sigue en «0 de 89 comprobados» y «0 de 4» (`21-progreso-con-avance-claro`).
6. **La barra de avance no premia.** Tras acertar con pista el ejercicio 1, el 2 sigue con la barra vacía (`09a-acierto-80ms`). En la Entrada vuelve a cero al pasar a las frases (`04l-entrada-fin-claro`).
7. **Botones pegados, sin separación:** «Comprobar» con «Ver la respuesta» y «Siguiente» con «Ver la lista completa» (`10a-pista-claro`, `05-tarjeta-palabra-claro`).
8. **Emparejar desalineado:** las dos columnas tienen alturas distintas, y las parejas hechas quedan todas del mismo verde, sin mostrar cuál va con cuál (`05b-emparejar-claro`, `05c-emparejado`).
9. **Rótulos que se tocan:** «Lecciones» y «Textos» en el módulo actual (`02-ruta-claro`).
10. **Ilustración cortada:** las burbujas del módulo quedan mochas arriba y a la derecha; parece error, no encuadre (`01-hoy-claro`, `03-modulo-claro`).
11. **Texto fantasma** detrás de la barra inferior (`02-ruta-claro`, `11-progreso-claro`).

### A3 · Consola
Un solo mensaje, dos veces: «Transition was aborted because of invalid state. Viewport size changed». Salió al cambiar de modo y de pantalla desde el programa; probablemente lo causa la prueba. No se repitió en la lección. **Errores atribuibles a la app: 0.**

## 3. Por pantalla

| Pantalla | Funciona | Falla |
|---|---|---|
| 01 Hoy | Plan corto, con tiempo y un botón claro | Título «Hoy» sin saludo ni italiano; el plan parece una lista de tareas |
| 02 Ruta | El módulo actual destaca | Es una lista gris de 12 filas, no un camino; al final, tres «(próximamente)» sin salida |
| 03 Módulo 1 | Línea de etapas entendible | Ocho etapas, etiquetas y avisos «Se abre cuando…» a la vez: agobia el primer día |
| 04 Entrada | La mejor pantalla: diálogo en burbujas y serif | Dos botones rojos compiten; las casillas son las del navegador; los personajes no tienen cara |
| 05 Tarjeta de palabra | Palabra, sonido y frase en orden | Emoji del sistema, a veces ninguno («prego», «scusi»); «cambio regular: otra correspondencia» no dice nada |
| 07 Explicación | Es corta | Un párrafo de 9 líneas sin ejemplo, tabla ni color; llega en el paso 4, después de 15 ejercicios |
| 08 Ejercicio | Se entiende qué se pide | 15 seguidos con el mismo formato; media pantalla vacía |
| 09 Acierto | Verde claro, frase y audio a mano | Siempre idéntico; repite el español que ya estaba arriba |
| 10 Error | «Dijiste / Se dice» es excelente | Debajo se acumulan error, IA y regla; «Continuar» en rojo parece castigo y se confunde con el rojo de la marca |
| 19 Fin de lección | El anillo se lee bien | Con 8 de 8 no hay celebración, ni qué aprendiste, ni «siguiente lección»: solo «Ver la ruta» |
| 11 Progreso | Los 22 iconos dan una vista de conjunto | Muro de texto con metodología y un formulario; todo gris y en cero |
| 12 Práctica extra | Agrupada por habilidad | Tarjeta con tarjetas adentro; títulos que son frases largas |

## 4. Por qué se ve básica

- **Todo tiene la misma forma.** Pregunta, explicación, palabra, premio y ajuste son rectángulos redondeados. Si todo es tarjeta, nada es especial.
- **El color no trabaja.** El tinte rosa ocupa mucho y dice poco. Terracota (acción) y rojo (error) son casi iguales, así que el botón normal y el de fallo se confunden.
- **El italiano no es el protagonista.** Es lo que se viene a aprender, y suele ir más chico que la consigna en español.
- **La ilustración es de relleno.** Iconos finos grises, un dibujo recortado y emoji de Apple: tres lenguajes distintos. No hay lugares, personas ni objetos italianos.
- **Densidad mal repartida.** Ejercicios vacíos; correcciones, módulo y Progreso saturados.
- **Sin ritmo.** Quince huecos seguidos con la misma pantalla. Una animación mejor no arregla eso: hay que variar el formato.
- **Avanzar no se siente.** Aprobar una unidad no cambia Progreso, y la frase del cierre es siempre «Salve? C'è nessuno?».
- **La voz es de manual.** «Paso completado», «Fallaste 11 ejercicios a la primera». Informa bien, pero no acompaña.

**Lo que ya está bien y conviene conservar:** la serif para el italiano, los tonos con contraste correcto en ambos modos, el respeto a «reducir movimiento», una acción principal por pantalla, los errores comparados palabra a palabra y la honestidad sobre voz sintética e IA.

## 5. Dos direcciones

Ambas usan CSS y SVG propios. Las letras son de licencia abierta (confirmar la licencia al descargarlas) y se guardan en la app, así que funciona sin conexión.

### A · «Manifesto»: cada módulo es un afiche italiano
**Idea:** aprender italiano es recorrer una colección de afiches de viaje de mitad de siglo que tú vas completando.

- **Tipografía:** Bricolage Grotesque (peso 800, 40–64 px) para el italiano y los títulos; letra del sistema para el español. Fraunces queda solo para lecturas largas.
- **Paleta:** fondo `#FFFDF7`, tinta `#14213D`, pomodoro `#D2351F`, limón `#FFC93C`, mare `#0B63A8`, basílico `#1F7A4D`, rosa `#F6A6B2`. Oscuro: `#0E1730` con texto `#FFF6E0`. Un color domina cada módulo, a pantalla completa. Los errores van en tinta y limón, nunca en rojo.
- **Componentes:** planos de color de borde a borde, sin contornos ni sombras. Botón de 56 px, esquinas de 6 px. Opciones como boletos con muesca. Las tarjetas quedan solo para objetos: boleto, postal, cuenta del bar.
- **Una lección:** arriba, la escena en SVG (plaza, bar, estación) ocupa un tercio; abajo, la frase en grande. La escena cambia con el contenido: «buongiorno» de día, «buonasera» al atardecer.
- **Un acierto:** se pinta una pieza del afiche y la palabra queda estampada; al terminar, el afiche completo pasa a tu colección en la Ruta.
- **Movimiento:** capas que se deslizan como papel recortado (200–350 ms) y un golpe de sello al acertar.
- **Riesgo:** pide 22 escenas coherentes; con dibujos flojos se ve infantil. Se reduce con una biblioteca de unas 30 piezas geométricas y probando un solo módulo primero.

### B · «Due fili»: el español y el italiano como dos hilos
**Idea:** dos hilos de color avanzan juntos donde los idiomas coinciden y se separan justo donde te equivocarías.

- **Tipografía:** Instrument Sans para el español y la interfaz; Fraunces grande (36–52 px, peso 600) para el italiano.
- **Paleta:** fondo `#F4F6FB`, tinta `#101426`, hilo español `#3D4FD6`, hilo italiano `#C7361B`, nudo `#FFC400`, acierto `#0E7A5F`. Oscuro: `#0D1020`, con hilos `#9AA6FF` y `#FF8A66`. El color siempre significa idioma.
- **Componentes:** casi sin tarjetas. Las palabras son fichas apoyadas sobre una línea; el botón es una cápsula que sale del hilo; la Ruta es el mismo hilo con un nudo por módulo.
- **Una lección:** arriba la frase en español, abajo la italiana, unidas palabra a palabra. Lo igual va recto; lo distinto se cruza o se abre, y ahí está la regla. La explicación deja de ser un párrafo: la recorres tocando.
- **Un acierto:** los hilos se tensan y se anudan en amarillo. **Un error:** el hilo se suelta en el punto exacto, muestra tu palabra y la correcta, y la regla se abre solo si la tocas.
- **Movimiento:** trazos SVG que se dibujan (250–450 ms) y curvas elásticas. Al oír el audio, la luz recorre el hilo palabra por palabra.
- **Riesgo:** puede ser abstracto y frío, y alinear cada frase exige datos revisados. Con frases largas en 375 px se enreda: hay que mostrar solo el tramo que cambia.

**Mi recomendación:** B como base, porque nace de lo que hace distinta a esta app (el contraste con el español) y mejora también la explicación. De A tomaría una escena por módulo, para dar lugar y calidez. Antes de tocar la app, maqueta de tres pantallas de cada una: ejercicio, acierto y Ruta.

## 6. Hallazgos por gravedad

**Grave (1)**
- G1. Al reprobar la prueba, el resultado se reemplaza por «Todavía no puedes hacer este paso». Quien reprueba no sabe su nota ni qué hacer, y además debe repetir práctica y práctica 2: es un punto claro de abandono.

**Importante (10)**
- I1. Hoja transparente con texto encimado en la pregunta abierta de la Entrada.
- I2. Quince ejercicios seguidos con el mismo formato, antes de la explicación.
- I3. La corrección tapa la pregunta y amontona demasiado.
- I4. Terminar una lección no tiene celebración, resumen real ni paso directo a la siguiente.
- I5. Progreso sigue en cero después de aprobar una unidad.
- I6. La explicación es un párrafo sin ejemplos ni apoyo visual.
- I7. Sin identidad: paleta genérica, tres lenguajes de ilustración y el italiano en segundo plano.
- I8. La pista contradice lo que se acepta como correcto.
- I9. El botón rojo de «fallaste» y el terracota de «sigue» casi no se distinguen.
- I10. Módulo y Progreso muestran demasiado a la vez el primer día.

**Menor (9)**
- M1. Botones secundarios pegados al principal.
- M2. Emparejar: columnas desalineadas y parejas sin vínculo visible.
- M3. Barra de avance que no se mueve o vuelve a cero.
- M4. Rótulos «Lecciones» y «Textos» que se tocan.
- M5. Ilustración del módulo cortada.
- M6. Texto fantasma tras la barra inferior.
- M7. Los 24 casos de F7.
- M8. «Cambio regular: otra correspondencia» no informa.
- M9. La app parte en claro aunque el teléfono esté en oscuro (es una decisión; conviene revisarla).
