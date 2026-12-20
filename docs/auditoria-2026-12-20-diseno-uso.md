# Auditoría de diseño, uso y accesibilidad (2026-12-20)

**Cómo se hizo.** 90 capturas a 375 px (35 pantallas más estados de pregunta y corrección), en modo de prueba. Tres revisores de IA independientes miraron las mismas capturas y el código: diseño visual, uso y accesibilidad. Este informe junta sus hallazgos; los marcados «verificado» los comprobé yo en la captura o en el código.

**Lo que no se comprobó.** Nada se probó en un iPhone real ni con VoiceOver. El tema oscuro solo se calculó, no se capturó. Las capturas de página entera muestran la barra y los botones fijos a media página: eso es de la captura, no un error.

## A. Fallas (se arreglan sin cambiar el diseño)

| # | Qué pasa | Dónde | Gravedad | Arreglo |
|---|---|---|---|---|
| A1 | «Comprobar» quedaba tapado por la barra de pestañas en la práctica de Verbos | Verbos | alta | **Hecho** (commit 8d0325b): todo botón fijo queda sobre la barra |
| A2 | En «Antes de…», la frase de ejemplo queda en una columna de una palabra por línea porque los botones de audio ocupan el ancho (verificado) | Antes de la cápsula, de practicar, de escuchar, de la prueba | alta | Frase arriba a ancho completo y botones debajo |
| A3 | Tema oscuro: «Continuar» tras un error se lee con contraste 2,17:1 (mínimo 4,5:1) | Hoja de corrección | alta | Usar el color de fondo como texto, igual que en el acierto |
| A4 | En la prueba, al fallar, «Continuar» puede quedar fuera de la pantalla por el largo de la hoja | Prueba | alta | Botón pegado al pie de la hoja; «La regla» plegada |
| A5 | En la hoja de error, «Escuchar» y «Lento» pierden su fondo y parecen texto suelto | Hoja de corrección | media | Devolverles el fondo |
| A6 | El dictado y Verbos no muestran lo que escribiste: solo «No coincide» | Escucha, Verbos | alta | Mostrar «Dijiste / Se dice» con la diferencia, como en la práctica |
| A7 | La barra de avance se pone verde aunque falles | Pasos de unidad | media | Verde solo al acertar; neutro al fallar |
| A8 | Botones pequeños para el dedo: 🔊 de cada frase (≈ 33×21 pt), «Traducción», huecos del relato, casillas | Lectura, Hablar | media | Mínimo 44×44 pt |
| A9 | Con el teclado del iPhone abierto, «Comprobar» puede quedar tapado; en «completar» no se puede comprobar con Intro | Ejercicios escritos | media-alta, sin probar | Comprobar con Intro en campos de una línea; subir la barra sobre el teclado |
| A10 | El autocorrector español puede «arreglar» tu italiano en Escribir libre | Escribir | baja | Desactivar autocorrección y ortografía en esos campos |
| A11 | Las opciones en español están marcadas como italiano (el lector de pantalla las leería con acento italiano) | Ejercicios de elegir | baja | Marcar el idioma correcto |
| A12 | El final del contenido puede quedar tapado por los botones fijos | Pantallas de ejercicio | media | Más margen inferior |
| A13 | Bordes de los campos de texto casi invisibles (1,39:1; mínimo 3:1) | Todos los campos | media | Borde más oscuro para campos |
| A14 | Texto atenuado ilegible: módulos bloqueados y opciones ya respondidas (≈ 2:1) | Ruta, ejercicios | media-baja | Color gris en vez de transparencia |
| A15 | Las ilustraciones de las tarjetas de módulo pisan el texto | Ruta, módulo | media-alta | Atenuarlas y moverlas a la esquina |
| A16 | La tarjeta «Mi nivel» toca los bordes de la pantalla | Progreso | baja | Darle el margen de las demás |
| A17 | «Choose File» en inglés y fecha «12/20/2026» | Ajustes, Progreso | baja | Botón propio en español; fecha en formato español |
| A18 | Hito y «Qué sabes y qué no» no tienen cómo volver | Hito, ubicación | media | Agregar «Volver» |
| A19 | El lector de pantalla no anuncia bien la corrección y el foco se pierde | Hoja de corrección | alta para VoiceOver, sin probar | Zona de aviso fija y foco a «Continuar» |
| A20 | Textos sueltos: «de a pocas» (regionalismo); nota de «ue → uo» en la tarjeta de «buonanotte», que no viene al caso; contador «1/3» que no avanza | Palabras | baja | Corregir |

## B. Decisiones de diseño y de enseñanza (necesitan tu visto bueno)

| # | Qué pasa | Propuesta | Gravedad |
|---|---|---|---|
| B1 | **La corrección no explica tu error concreto.** Ante «Loro sta bene» sale la regla general de la unidad (que habla de andare) y «Esa forma no es la que va en esta frase» | Explicación por ejercicio: «Con loro, stare → stanno», y la fila de la tabla del verbo cuando el error es de conjugación | alta |
| B2 | **La meta del día se contradice:** «0 de 30 min» y debajo «11 tareas · unos 67 min» | Que el plan de hoy quepa en la meta; lo demás, bajo «Si te sobra tiempo». Botón con el nombre de la etapa que toca | alta |
| B3 | La tarjeta de la regla aparece cuatro veces por unidad con títulos distintos | Completa la primera vez; después plegada («Repasar la regla») | media |
| B4 | Nombres internos: Salida, Fluidez, Cierre, Cápsula, hito, «revisión de calcos» | Nombres claros: «Hablar y escribir», «Soltura», «Repaso final», «Lección», «Examen de nivel» | media |
| B5 | Practicar, Hablar y Escribir quedan bajo la pestaña «Progreso» | Acceso «Práctica extra» visible en Hoy, o renombrar la pestaña | media |
| B6 | Listas enormes: Hablar ≈ 44 pantallas de alto; Progreso, Ruta y Acerca ≈ 20 | Mostrar el módulo o nivel actual y plegar el resto | media |
| B7 | En la Ruta hay 22 botones grandes de colores distintos | Un solo botón, el del módulo actual, siempre del color principal | media |
| B8 | El enunciado se ve de cuatro formas según el ejercicio, y el botón principal cambia de lugar | Un solo estilo de enunciado y el botón siempre abajo | media |
| B9 | Cuatro formas de salir o volver | «×» en ejercicios y «‹ Origen» arriba a la izquierda en lo demás | media |
| B10 | Dos botones de comodín en la prueba («Que lo revise la IA» y «Mi versión también es correcta») | Uno solo, y oculto si tu respuesta no se parece a la correcta | media |
| B11 | Traducir «ustedes» o «¿Las encontró?» es ambiguo (voi / Loro; lui / lei / Lei) | Pista breve: «(ustedes = voi)», «(él)» | media |
| B12 | El «Contraste» no dice si lo tachado es un error o solo otro significado | Texto explícito: «Ojo: prego no saluda; significa de nada» | media |
| B13 | Frases muy parecidas se repiten en práctica y dictado | Más variedad (depende de tener más frases: tarea 7) | media |
| B14 | El aviso «Escrito por la IA» se repite en cada tarjeta | Una nota por pantalla | baja |
| B15 | La primera recomendación externa para un principiante es un canal todo en italiano | Ordenar por nivel | baja |
| B16 | Las insignias de A2 usan los mismos íconos que A1; mezcla de íconos de línea y emoji | Íconos propios y un solo estilo | baja |

## C. Lo que está bien y no se toca

- La hoja «Dijiste / Se dice» con el cambio resaltado, el significado y el audio normal y lento.
- La tarjeta de palabra (imagen, audio, ejemplo) y luego emparejar.
- La Entrada (escuchar primero sin traducción, tocar una frase para oírla) y la Fluidez en tres pasadas.
- Las prácticas orales, con consignas claras.
- Las tablas de Verbos y el Cierre con «¿Qué sabes hacer ya?».
- La regla tipográfica: italiano con serifa, español sin ella.
- Botones normales de 48 px o más, foco visible, respeto de «reducir movimiento», y acierto y error que no dependen solo del color.

## D. Orden propuesto

1. Fallas de la sección A, de mayor a menor gravedad (no cambian el diseño; cada una con captura antes y después).
2. B1 y B2, que son las que más pesan para aprender.
3. El resto de B, con maqueta previa de lo que cambia a la vista.
