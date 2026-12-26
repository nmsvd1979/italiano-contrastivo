# Ronda 22 · Diseñador

Soy una IA (Claude) con el papel de un diseñador de producto móvil. No soy una persona, ni un alumno, ni un hablante nativo de italiano. Este informe sirve para comparar rondas, no para afirmar que alguien aprende.

Fecha: sábado 26 de diciembre de 2026. App compilada en `http://localhost:4317/`, a 375 × 812, en claro y oscuro. Capturas en `docs/loop/capturas/ronda-22/disenador/`.

## Resultado

| Gravedad | Cuenta |
|---|---|
| Graves | 0 |
| Importantes | 1 |
| Menores | 24 |

| Medida | Valor |
|---|---|
| A1 · Fallos que impiden avanzar | 0 |
| A2 · Fallos que no impiden avanzar | 1 (menor 10: el panel corta por la mitad una línea del enunciado) |
| A3 · Errores en la consola | 0 |
| F1 · Jerarquía | 4 |
| F2 · Tipografía y espacio | 4 |
| F3 · Color e identidad | 4 |
| F4 · Respuesta y movimiento | 4 |
| F5 · Acabado | 4 |
| F6 · Novedad | 3 |
| F7 · Zonas de toque de menos de 44 px | 0 en las doce pantallas (1 fuera de ellas: menor 22) |
| F7 · Textos con contraste insuficiente | 0 en 44 zonas medidas (el más bajo, 5,1 a 1) |

## Qué se usó

- **Hoy:** primer día y después de la prueba de ubicación; 15, 45 y 75 min; otro día de la semana; cada fila del plan.
- **Ruta:** sin progreso y con un módulo sabido. **Módulo:** 1 y 2.
- **Ejercicio y error:** práctica completa de «Verbos en -are» (15 ejercicios y 13 repasos): elegir, completar, ordenar, escribir y dictado; falladas y acertadas.
- **Progreso:** vacío y con datos; las cuentas de «Lo que más te cuesta» cuadran con lo que respondí (1 de 5, luego 8 de 15).
- **#/ubicacion:** entera, dos veces: módulo 1 sabido y tres por estudiar, salida a mitad y reanudación.
- **#/debiles:** estado vacío, tanda de 10 con 3 repasos y cierre.
- **#/leer:** una lectura con ayudas, un fallo, tres aciertos, cierre y vuelta a la lista.
- **#/hablar:** «¿Qué día nos vemos?» fallando y acertando, un juego de roles completo, y apertura de tarea oral, frases, alfabeto y lista de la IA.
- **#/transformar:** tanda de 8 con 4 repasos y cierre.
- **#/habla/m05:** las tres rondas con su reloj y el cierre.

Salvo lo anotado abajo, lo que aparece al tocar corresponde a lo que se preguntó.

## Graves

Ninguno.

## Importantes

### I1 · «Hoy» manda repetir cosas que la persona nunca hizo

- **Pantalla:** Hoy, plan de 45 y de 75 min.
- **Qué hice:** en un perfil vacío, el mismo día, hice la prueba de ubicación. Acerté el módulo 1 y respondí «No lo sé» en los tres siguientes. Volví a Hoy.
- **Qué se vio:**
  - «Contarlo en voz alta · Repite lo que contaste **el martes**, sin mirar» (10 min).
  - «Escribirlo otra vez · El texto de **la semana pasada**, sin mirarlo» (15 min).
  - Era el primer día de uso: no había nada contado ni escrito. Son 25 de los 45 minutos.
  - Las dos filas abren tareas del módulo 1 (`#/habla/m01`, `#/escribir/m01`), que la app acaba de dar por sabido, mientras la cabecera dice «Módulo 2».
  - Hay tres puntos de partida distintos: el resultado de la prueba dice «Empiezas en: Vocabulario: países y nacionalidades», Ruta dice «Continuar · Entrada» y Hoy dice «Empezar · Repaso». La lección anunciada no está en el plan del día.
- **Confirmado:** dos veces, en modo de prueba y en modo normal con otra base vacía. Se ve igual en claro y oscuro.
- **Capturas:** `10-hoy-tras-ub.png`, `31-normal-hoy.png`, `31-normal-contarlo.png`, `31-normal-escribirlo.png`, `20-hoy-osc.png`, `06-ub-11-mapa.png`.
- **Por qué importante y no grave:** no bloquea, y la pantalla de escribir aclara «si ya lo escribiste antes». Pero es la primera pantalla después de la prueba, afirma algo falso sobre la persona y no le ofrece empezar.
- **Alcance:** solo pude verlo en sábado, porque el navegador usa la fecha real. No comprobé otros días ni a quien se saltó el martes sin hacer la prueba.
- **Propuesta:** mostrar «otra vez», «el martes» o «la semana pasada» solo si existe ese registro. Si no existe, ofrecer en su lugar la Entrada o la primera lección pendiente del módulo actual, y que la prueba, Ruta y Hoy nombren el mismo punto de partida.

## Menores

1. **Ubicación:** al terminar un módulo se pasa al siguiente sin decir si quedó sabido; solo cambia una línea gris. Propuesta: un aviso breve, «Módulo 1: sabido». (`06-ub-9`, `06-ub-10`)
2. **Lección saltada con la prueba:** su página dice «Mejor nota en la prueba: 100 %» sin haber hecho esa prueba. Visto en los dos modos; en uno había fallado una pregunta de ese módulo. Propuesta: «Saltada con la prueba de ubicación». (`31-normal-u37-full`)
3. **Progreso, «Qué cuenta como comprobado»:** dice que la prueba de ubicación «es de reconocimiento», pero la propia prueba anuncia que la mitad pide escribir. (`32-prog-cuenta`)
4. **Progreso, «Mi nivel»:** «1 módulos sabidos». (`11-prog-full`)
5. **Transformar, cierre:** una respuesta que la app declaró no saber juzgar («Tu versión es distinta») aparece después bajo «Lo que falló». Propuesta: separarla como «Distintas a la guardada». (`05-tr-9-fin`)
6. **Débiles:** para «encontrar», completar acepta «incontrate» como correcto, pero escribir trata «incontrati» como versión distinta. (`11-deb-3`, `11-deb-5`)
7. **Débiles:** pide «Fíjate en el participio», pero una opción falla en «un ora / un'ora». (`11-deb-7`)
8. **Débiles:** al terminar no ofrece otra tanda aunque el tema siga bajo (Transformar sí la ofrece), y la × lleva a Hoy aunque se haya entrado desde Progreso. (`11-deb-11-fin`)
9. **Débiles y Progreso:** ordenan los temas al revés. Progreso pone primero el más bajo (21 %) y Débiles empieza por el de 50 %. (`20-deb-osc-full`, `21-prog-osc-otros`)
10. **Transformar, error (A2):** el panel corta por la mitad la línea «para que diga…». El significado se repite dentro del panel, así que no se pierde información. En claro y oscuro. (`05-tr-3-respuesta`, `20-tr-osc-err`)
11. **Transformar:** en una tanda de 8, tres frases eran la misma («Le … fermate?») con otra persona. (`05-tr-3-respuesta`, `05-tr-7-casi-resp`)
12. **Transformar, «¿Por qué?»:** ante «hanno» en vez de «ha», la regla que se abre es la del participio, no la de avere. «Tu error» sí lo explica bien. (`05-tr-7-casi-resp-full`)
13. **«¿Qué día nos vemos?»:** al fallar dice cuál era el día, pero no por qué el elegido no servía («ella puede, pero tú estás ocupado»). (`08-dia-4-mal`)
14. **Frases para no quedarte callado:** dice «Tápalas», pero ya vienen tapadas. (`08-hab-frases`)
15. **Hablar:** «Volver» está arriba en unas pantallas y al final en otras, a veces después de desplazarse. (`08-hab-frases`, `08-hab-oral-full`)
16. **Hablar:** siete bloques con el mismo peso y ninguna recomendación. «Ver todos» abre 50 tarjetas sin filtro, unos 17.500 px de alto. Propuesta: destacar «Para tu módulo» y agrupar por módulo. (`02-hablar-claro-full`, `08-hab-lista-full`)
17. **#/habla/m05:** un solo punto para hablar un minuto entero; el módulo 1 da tres. Propuesta: añadir dos o tres preguntas guía. (`09-habla-1`)
18. **Cierres desiguales:** la práctica termina con anillo, minutos y frase para recordar; Transformar, Débiles, Leer y «Tres rondas hechas» terminan solo con texto. (`17-prac-fin`, `11-deb-11-fin`, `09-habla-8-fin`)
19. **Ruta y módulo:** la distancia entre título y detalle cambia según el título ocupe una o dos líneas. Los datos de la derecha en A2, B1 y B2 no se alinean entre sí, y la fila del examen queda corrida respecto de los módulos. (`02-ruta-claro-full`, `04-modulo2-full`)
20. **Ordenar palabras, error:** se tacha la frase entera, pero la nota dice que «lo marcado va en otro lugar» y solo hay una palabra marcada. (`15-pr-06c`)
21. **Aviso de IA caída en «¿Por qué?»:** repite la idea: «La IA no pudo explicar este error: La IA no respondió ahora…». La caída es del entorno; la redacción es de la app. (`14-err-claro-full`)
22. **Página de una lección completada (fuera de las doce):** el enlace «Dictado y voz» mide 87 × 20 px. (`31-normal-u37-full`)
23. **Primera lección (fuera de las doce):** dice «se abre cuando completes la anterior», pero no hay lección anterior; lo que falta es la Entrada. (`30-normal-u37`)
24. **Progreso, «Tu semana»:** con «2 de ~75 min» dice «Te faltan ~75 min». (`11-prog-full`)

## Notas de diseño

- **F1 = 4.** Una acción principal clara abajo en casi todas las pantallas. Baja por I1, por Hablar sin acción destacada y por Progreso, que con datos llega a unos 3.700 px.
- **F2 = 4.** Buen aire y una regla reconocible: el italiano va en letra con serifa y el español sin ella. Baja por el espaciado irregular de Ruta y del módulo.
- **F3 = 4.** El verde y el terracota separan italiano y español, y cada módulo tiene color e ícono propios. Se mantiene en oscuro.
- **F4 = 4.** Lo mejor es la corrección: pista, segundo intento, diferencia marcada, causa del error y repaso al final. Bajan los cierres planos y el cambio de módulo sin aviso.
- **F5 = 4.** Modo oscuro completo y estados vacíos con texto útil. Bajan las alineaciones y los textos que no cuadran con lo ocurrido.
- **F6 = 3.** Hay ideas propias, como el par español e italiano, la agenda y el diálogo por turnos, pero buena parte sigue siendo una lista de tarjetas claras con botones.

## Límites

- El navegador de prueba no tiene salida a internet: la IA responde 503. No pude evaluar sus explicaciones ni la conversación. No lo cuento como hallazgo.
- No hay micrófono: no probé grabar ni reescuchar. El aviso y la alternativa «dilo en voz alta» funcionan.
- No escuché los audios. Tampoco abrí los enlaces externos.
- Es un navegador de escritorio con tamaño de teléfono, no un iPhone: no evalué teclado real, zonas seguras ni vibración.
- Juzgué el movimiento por capturas fijas; vi que hay una transición entre pantallas, pero no medí su fluidez.
- El contraste se midió sobre los píxeles de las capturas, por zonas; no es una auditoría de accesibilidad completa.
- Las casillas de «Más lento» y «¿Se parecen al español?» figuran como 4 × 4 px, pero se tocan en su etiqueta, de unos 44 px de alto en la captura. No las cuento.
- Usé modo de prueba. En él, Ruta dice «En curso» en módulos sin empezar; en modo normal no ocurre, así que no lo cuento. Pasé al modo normal, siempre en el perfil de prueba, solo para confirmar I1 y comparar.
- No leí otros informes del loop, planes, continuidad ni código de la app. El entorno sí me mostró al empezar las instrucciones del proyecto y los títulos de los últimos cinco commits.
- El italiano no fue revisado por un nativo en este informe.
