# Ronda 4 · Informe del diseñador

**Quién evalúa:** soy una IA con el papel de diseñador de interfaces móviles. No soy un usuario real ni un hablante nativo.
**Cuándo y cómo:** 23-12-2026, app en `http://localhost:4320/`, 375 × 812, claro y oscuro, unos 15 minutos. Perfil de prueba. La franja «Modo de prueba» no se cuenta. No leí el código ni otros informes.
**Capturas:** `docs/loop/capturas/ronda-04/disenador/` (abajo solo se da el nombre).

## Resultado
**0 graves, 0 importantes, 14 menores.**

## Medidas

| Medida | Valor | Razón |
|---|---|---|
| A1 · impiden avanzar | **0** | Terminé la práctica (16 ejercicios y 8 de repaso) y la prueba de la primera lección, en claro y en oscuro. |
| A2 · no impiden avanzar | **1** | «¿Por qué?» se abre debajo del borde visible y parece no responder (hallazgo 1). |
| A3 · errores de consola | **1 visto** | Un 503 al pedir la revisión de la IA. La app siguió con su corrección propia y ofreció «Mi orden también es correcto». Es un mínimo: recorté parte de las salidas y pude no ver otros. |
| F1 · Jerarquía | **4** | Un botón principal por pantalla que dice qué viene («Continuar · Entrada · ≈ 8 min»). Baja en Progreso con datos y en la hoja de error con IA, muy largas. |
| F2 · Tipografía y espacio | **4** | Serifa para el italiano y palo seco para el español, constante y útil. Hay grupos pegados y otros sueltos. |
| F3 · Color e identidad | **4** | Crema, verde, terracota para el español y amarillo para lo que cambia: sistema propio, también en oscuro. |
| F4 · Respuesta y movimiento | **4** | Acierto, pista, error, racha y final se distinguen bien. El emparejar es lo más flojo. El movimiento no se midió: solo vi imágenes fijas. |
| F5 · Acabado | **4** | Oscuro cuidado y sin cortes graves. Quedan desajustes de pocos píxeles. |
| F6 · Novedad | **3** | El contraste español/italiano y las burbujas son propios; Hoy, Progreso y Práctica extra siguen siendo tarjetas claras con botones. |
| F7 · zonas de toque < 44 px | **4** | De 166 controles listados en 11 pantallas en claro: los cuatro enlaces «Te faltan ~75 min…» de Progreso con datos, de 17 px de alto. No cuento dos casillas ocultas de 1 × 1, cuyo botón visible es grande. |
| F7 · textos con contraste insuficiente | **0** | De 23 textos medidos en píxeles, ninguno baja de 4,5:1. |

**Contrastes medidos (muestra):** marcador «Scrivi qui…» 4,53 (el más bajo); «Comprobar» inactivo 4,99; «voz sintética» sobre menta 5,10; módulos bloqueados 5,61; traducción sobre verde oscuro 5,87; «¡Correcto!» 6,29; tachado 7,43 en claro y 7,13 en oscuro; amarillo 8,61. Las fichas ya usadas de «ordenar» se ven muy tenues, pero están inactivas y no se cuentan.

## Hallazgos (todos menores)

1. **Error con respuesta de la IA · «¿Por qué?» parece no hacer nada.** Al tocarlo, la flecha gira pero el contenido queda oculto bajo «Continuar». Quien pide una explicación cree que falló. Propuesta: desplazar la hoja hasta lo recién abierto. `09-porque-u58-oscuro`
2. **Error al elegir un significado · «¿Por qué?» no explica.** Al abrirlo solo aparece el botón «Ver ficha». Propuesta: poner una frase de explicación, o cambiar el título por «Ver ficha» y ahorrar un toque. `09-porque-oscuro`
3. **Emparejar, final con error · explicación ajena al fallo.** Fallé «scusi» y la regla habló de «buonasera» y «buonanotte»; lo mismo al fallar «buongiorno». Además dice «repasa esas palabras» sin nombrarlas, y todas quedan verdes. No sube de gravedad porque el aviso inmediato sí nombra la palabra y el ejercicio vuelve. Propuesta: listar las parejas falladas y mostrar la regla solo si trata de ellas. `09-emparejar-fin-oscuro`, `08-emparejar-ok-claro`
4. **Emparejar · elegida y resuelta se ven igual.** «grazie» (ya emparejada) y «scusi» (recién tocada) tienen el mismo verde y borde. Cuesta saber cuál está activa. Propuesta: borde grueso para la elegida; marca o tono apagado para las resueltas. `08-emparejar-mitad-oscuro`
5. **Error al elegir un significado · etiqueta equivocada.** «Se dice: de nada o adelante», con cada palabra en amarillo, es la traducción y no lo que se dice en italiano. Debajo, «no coincide con lo que se pregunta u oye» suena a máquina. Propuesta: «Elegiste / Significa» y un solo resaltado. `09-error-opcion-claro`
6. **Error con respuesta de la IA · repite la solución.** «baciato» aparece en «Se dice», en el texto de la IA, en «Error» y en «Así quedaría»; además, «Bien: Tom ha … Mary.» parece una frase correcta con un hueco. Hay que desplazarse para leerlo todo. Propuesta: dejar «Se dice» arriba y de la IA solo el porqué y el consejo. `09-corregir-ia2-oscuro`, `09-porque-u58-oscuro`
7. **Progreso con datos · enlaces bajos.** Cuatro enlaces de 17 px de alto dentro de párrafos pequeños. Propuesta: convertir cada uno en una fila de 44 px. `11-progreso-condatos-claro-completa`
8. **Progreso con datos · muy larga y densa.** Mide unos 4.100 px (cinco pantallas), con párrafos de horas, Cambridge y FSI, y cuatro «Te faltan ~75 min» desde el primer día. Propuesta: dejar a la vista ritmo y barras, y plegar referencias y método. `11-progreso-condatos-claro-completa`
9. **Ruta · etiquetas casi pegadas.** «Lecciones» supera el ancho de su tramo y se lee «Lecciones Textos». Propuesta: acortarla o dar ancho según el texto. `02-ruta-claro`
10. **Hoy, «Tu semana» · fila corrida.** Los siete días no caben en el ancho interior: la fila queda corrida y la D pasa del margen derecho del contenido. Además, Hoy usa «L M M J» y Progreso «L M X J». Propuesta: repartir el ancho en siete partes y usar una sola abreviatura. `01-hoy-comoempezar-claro`, `11-progreso-condatos-claro-completa`
11. **Ordenar · signo suelto.** Antes de tocar nada aparece un «.» solo sobre la línea, que parece una mancha. Propuesta: mostrarlo al colocar la primera palabra. `07-paso-d`
12. **Espacios y cortes de línea.** En el hueco con audio, «Escuchar» queda a unos 2 px del bloque verde; en la ficha de u58, «-ado» se parte y deja el guion en la línea anterior. Propuesta: 12 px de separación y guion que no se corte. `07-u37-2`, `13-unidad`
13. **Módulo 1 · mensaje contradictorio.** «Video y textos» dice «Se abre cuando termines lo anterior», pero «Presentarse en la calle» sí se abre. Propuesta: aclarar «El video ya está disponible». `03-modulo-claro-completa`, `16-bloqueado-enlace`
14. **«Casi» · la regla cambia de alineación.** En la lección el texto va a la izquierda; aquí el párrafo y «No digas / Di» van centrados, y cuesta comparar ambas frases. Propuesta: alinear a la izquierda. `10-casi-oscuro-completa`

## Qué está bien
- **Final de lección:** «Ya puedes decir» con tres frases reales, avance del módulo y siguiente lección con nombre. `10-fin-leccion-claro`, `10-fin-leccion-oscuro`
- **Primer fallo amable:** da una pista y otra oportunidad. Si escribes «Ciao» y también era posible, lo dice y pide escuchar de nuevo.
- **Error escrito:** lo dicho tachado, la forma correcta y solo lo distinto en amarillo; se entiende de un vistazo. `09-error-escribir2-claro`
- **Entrada:** el diálogo en burbujas es claro y la traducción aparece al tocar. `04-entrada-claro`, `04-entrada-traduccion-oscuro`
- **Hoy y Ruta:** se sabe qué toca y cuánto dura.
- **Modo oscuro:** tiene colores propios y legibles, no una simple inversión.
- **«Casi»:** al no aprobar, muestra lo fallado y cómo seguir, sin castigar. `10-casi-oscuro-completa`

## Qué no pude comprobar
- Animaciones, vibración y sonido: solo vi imágenes fijas y no escuché audio.
- iPhone real: teclado abierto tapando campos o botones, zonas seguras y tamaño de letra del sistema.
- Dictado en oscuro: solo lo vi en claro. Los demás tipos de ejercicio sí se vieron en oscuro.
- La regla de u58 en oscuro: la app retomó la lección en los ejercicios. En su lugar vi la de u01, que usa la misma tabla y se lee bien (`06-regla-oscuro`).
- Las zonas de toque se midieron en claro; no repetí la medida en oscuro ni en todos los estados de error.
- Progreso con muchos días de estudio y Práctica extra con repasos pendientes.
- `#/hoy` abre Hoy sin marcar su pestaña; al tocar la pestaña la dirección es `#/` y sí se marca. No lo cuento, porque solo llegué ahí escribiendo la dirección.
