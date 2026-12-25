# Ronda 13 · Diseñador

**Quién escribe:** una IA con el papel de diseñador de producto móvil exigente. No soy un alumno real ni un hablante nativo de italiano; lo que digo del italiano es una segunda opinión, no una verificación.

**Resultado:** 1 grave, 7 importantes, 14 menores.

## Cómo se hizo
- App compilada en `http://localhost:4317/`, modo de prueba, 375 × 812, en claro y oscuro, con `scripts/loop/navegar.py` en el puerto 4406 y un perfil vacío.
- Doce pantallas: Hoy, Ruta, módulo 3, un ejercicio antes de responder, un error corregido, Progreso, Ajustes, Acento, Repaso (vacío, con 1 y con 3 tarjetas), Con tu pareja (m03), Prueba final (m06) y Soltura (m08).
- Se usaron, no solo se miraron: 8 tandas de acento, la prueba final completa más de 20 veces (reprobada y aprobada; la mayoría con un programa que escribía mis respuestas), el calentamiento, las tres pasadas de Soltura dos veces y sus rondas de hablar una, la sesión con pareja con y sin correcciones, el repaso con fallo y acierto, y una lección (u07) desde «Ejemplos» hasta su prueba.
- Con programas propios de medición, en un segundo perfil vacío, repetí los hallazgos y medí anchos, desplazamiento, contraste y zonas de toque.
- Capturas en `docs/loop/capturas/ronda-13/disenador/`.

## Medidas

| Medida | Valor | Nota |
|---|---|---|
| A1 · Fallos que impiden avanzar | 0 | |
| A2 · Fallos que no impiden avanzar | 4 | I3, I4, m1 y m2 |
| A3 · Errores de consola | 0 | Medido con registro propio en las pantallas del recorrido y en la prueba final; no en cada paso de la lección |
| F1 · Jerarquía | 4 | Un botón principal claro en casi todo; fallan Soltura y el largo de Progreso |
| F2 · Tipografía y espacio | 4 | Serif para el italiano y sans para el español: se distinguen al instante. Hay botones pegados |
| F3 · Color e identidad | 4 | Bloques naranja y verde, sello, motivo y color por módulo: se reconoce como propia |
| F4 · Respuesta y movimiento | 3 | La hoja de corrección es muy buena; lo que dice a veces no corresponde (G1, I1, I5) y Soltura deja a la persona fuera de lugar |
| F5 · Acabado | 4 | El modo oscuro está bien resuelto; se corta la pantalla de módulo completado |
| F6 · Novedad | 3 | Los ejercicios tienen forma propia; Ajustes y Progreso siguen siendo tarjetas con texto |
| F7 · Zonas de menos de 44 px / contraste insuficiente | 0 / 0 | 12 pantallas y la hoja de error, en ambos temas. Mínimo medido: 4,99:1 en claro y 6,52:1 en oscuro |

## Grave

### G1 · La corrección enseña una palabra que no existe: «se dice «està»»
- **Pantalla:** prueba final del módulo 6, frase «Sin embargo, no está.».
- **Qué hice:** escribí «Ma no está.».
- **Qué se vio:** arriba, bien: «Se dice: Però non c'è.». Debajo, en «Tu error»: «Escribiste «está»: se dice «està». Tildes puestas por analogía con el español…». «Està» no es italiano y contradice la línea de arriba.
- **Repetido:** 3 veces, en dos perfiles («Ma no está.» dos veces y la frase entera en español una).
- **Alcance, para no inflarlo:** solo lo vi en esta frase. «Però non está», «Il tè está caldo», «L'uomo está malato» y «Está piovendo lì» se corrigen bien. Es grave porque la vara pone ahí «enseña algo falso», no por frecuencia.
- **Captura:** `11x-ma-no-está.png`, `11h-prueba1-07.png`.
- **Propuesta:** que la regla de tildes nunca se aplique a una palabra española conocida, y que ningún «se dice X» salga si X no está en la respuesta correcta.

## Importantes

### I1 · «es» por «è» no se reconoce como error, y a veces se da por bueno
- **Pantallas:** prueba final del módulo 6; «Prueba la regla» y prueba de la lección u07.
- **Qué hice:** escribí frases correctas salvo por «es»: «Es mio figlio», «Es alto e bello», «Chi es il prossimo candidato?», «La Terra es un pianeta meraviglioso»…
- **Qué se vio:**
  - Prueba final, 9 de 9: «La forma de la lección la usaste bien. Cambia otra parte: puede ser otra forma de decirlo o un error que la app no reconoce».
  - «Prueba la regla»: «L'errore es mio.» ofrece «Mi versión también es correcta»; al tocarlo sale ✓ «Aceptada por ti».
  - Prueba de la lección: «Il calcio es lo sport più popolare di tutti» y «Non es lo stesso» salen en verde y cuentan como acierto, con «puede ser otra forma correcta».
- **Por qué importa:** es el calco más básico de un hispanohablante. La app sí lo sabe: en «Ahora tú» dice «Escribiste «es»: se dice «è». «Es» es español». También reconoce «está», «estoy», «y», «de» y «aquí».
- **Capturas:** `11x-es-mio-figlio.png`, `04n-es-leccion.png`, `04n-es-dado-por-bueno.png`, `04y-2de8.png`, `04s-ahora-tu-2c.png`.
- **Propuesta:** usar en todas las correcciones la misma detección de «Ahora tú» y no ofrecer «Mi versión también es correcta» si hay una palabra española. Revisar también «tú» y «mí», que tampoco se reconocieron.

### I2 · Tras la prueba final, la app manda a repasar una lección que no trata el error
- **Pantalla:** resultado de la prueba final del módulo 6, «Lo que más fallaste» y el botón «Repasar la primera».
- **Qué hice:** fallé a propósito con errores que la app nombró bien.
- **Qué se vio:** 5 de 7 errores distintos quedan sin una lección de su tema en la lista. Los otros dos («viene di Parigi» y «di accordo») sí tienen una cercana.

| Error (bien nombrado al corregir) | Lección que recomienda |
|---|---|
| «È il mio figlio» (posesivo) | Sonidos: gli |
| «un shampoo» (artículo) | Vocabulario: higiene personal |
| «uno uovo» (artículo) | Vocabulario: preguntar |
| «Questa giornale» (género) | Vocabulario: tiempo libre |
| «Il mio padre» (posesivo) | ninguna de posesivos en la lista |

  Parece usar la lección de donde viene la frase, no el error. Progreso repite el dato: «Sonidos: gli, 37 %».
- **Repetido:** en 4 pruebas, en dos perfiles.
- **Capturas:** `11v-lista-que-repasar.png`, `11l-fin.png`.
- **Propuesta:** agrupar por el error detectado y enlazar su regla; usar la lección de origen solo si no se reconoció ninguno. «Repasar la primera» debería nombrar la lección.

### I3 · En Soltura, «Siguiente pasada» deja a la persona al final de la página
- **Pantalla:** `#/modulo/m08/fluidez`.
- **Qué hice:** terminé la pasada, respondí y toqué «Siguiente pasada».
- **Qué se vio:** la página no sube. En la pasada 2 el título queda a −565 px y el botón de escuchar a −410 px: solo se ven el final del texto y un «Siguiente pasada» apagado. En la 3 se ve una lista de «Cameriere: · · ·» sin instrucción ni botón de escuchar.
- **Repetido:** 4 de 4 cambios de pasada, en dos perfiles.
- **Capturas:** `12d-fluidez-pasada2.png`, `12i-fluidez-pasada3.png`, `12p-repeticion-tras-siguiente-1.png`, `12q-repeticion-tras-siguiente-2.png`.
- **Propuesta:** subir al inicio en cada cambio de pasada, o dejar fijo abajo el botón de escuchar.

### I4 · Salir de la prueba final borra lo respondido, sin aviso
- **Pantalla:** `#/modulo/m06/cierre`, 20 frases escritas (la app calcula unos 15 min).
- **Qué hice:** respondí 6 frases, toqué × y volví. Aparte, recargué la página a mitad.
- **Qué se vio:** × sale sin preguntar y al volver empieza en 1/20. Recargar también la reinicia. La práctica de la lección sí conserva el avance («Retomado donde lo dejaste»).
- **Repetido:** 3 de 3 (dos con ×, una recargando).
- **Capturas:** `11ae-antes-de-salir.png`, `11af-tras-x.png`, `11ah-empieza-de-cero.png`.
- **Propuesta:** guardar el avance como en la práctica; si se prefiere que la prueba sea de una vez, avisarlo al empezar y pedir confirmación al salir.

### I5 · «Aquí va «per»», pero la respuesta es «alla», y con «per» también se falla
- **Pantalla:** prueba final del módulo 6, «El deporte es bueno para la salud.».
- **Qué hice:** escribí «Lo sport fa bene para la salute.»; en otra vuelta seguí el consejo: «Lo sport fa bene per la salute.».
- **Qué se vio:** «Se dice: Lo sport fa bene **alla** salute» y, debajo, «Escribiste «para»: se dice «per»». Con «per» la app responde ✕ «Tu versión es distinta».
- **Repetido:** el consejo contradictorio, 3 veces; el rechazo de «fa bene per la salute», una. («Lo sport è buono per la salute» sí se acepta.)
- **Capturas:** `11j-prueba2-04.png`, `11x-il-sport-è-bene-para-la-salute.png`, `11x-lo-sport-fa-bene-per-la-salute.png`.
- **Propuesta:** tomar el reemplazo de la frase que se muestra («fa bene **a** → alla salute»), no de una tabla fija para → per.

### I6 · La prueba final cuenta como error «andare via», que es correcto
- **Pantalla:** prueba final del módulo 6, «¿Podemos irnos?» y «Ustedes deben irse.».
- **Qué hice:** escribí «Possiamo andare via?» y «Dovete andare via.», con y sin pronombre.
- **Qué se vio:** ✕ en las cuatro, con «puede ser otra forma de decirlo». Se aceptan «Possiamo andarcene?», «Possiamo andare?» y «Dovete andarvene».
- **Por qué importa:** «andare via» es la traducción más directa de «irse». La prueba exige 80 %, no admite «mi versión también es correcta» y cada frase vale 5 puntos.
- **Repetido:** 4 de 4.
- **Capturas:** `11j-prueba2-03.png`, `11x-dovete-andare-via.png`, `11x-voi-dovete-andare-via.png`, `11x-noi-possiamo-andare-via.png`.
- **Propuesta:** aceptar «andare via» en ambas y revisar las demás frases con «irse». En la prueba, lo que la app «no sabe si es correcto» podría no restar.

### I7 · «Entrena el acento» se aprueba sin escuchar
- **Pantalla:** `#/acento` (práctica opcional).
- **Qué hice:** 7 tandas mirando cuál era la correcta y luego una eligiendo por regla, sin oír.
- **Qué se vio:** en 70 de 70 preguntas la correcta es la que **no** coincide con el español, y la palabra española está escrita en la pregunta. Eligiendo así saqué 10 de 10.
- **Por qué importa:** pide «Escucha», pero no mide el oído. Además sugiere que el italiano siempre difiere, y hay palabras en -ia de origen griego que se acentúan como en español (*commedia*, *tragedia*).
- **Capturas:** `08b-acento-pregunta.png`, `08i-acento-sin-oir.png`.
- **Propuesta:** mezclar un tercio de palabras que coinciden con el español y mostrar la palabra española después de responder.

## Menores
1. **«¡Módulo completado!» se desborda 10 px** por el sello (página de 385 px en pantalla de 375): los botones de abajo salen cortados y corridos. Es el menor más visible. `11l-fin.png`, `11z-modulo-completado-repeticion.png`.
2. **Repaso:** si se sale tras «¡Correcto!» sin tocar «Continuar», la tarjeta acertada se vuelve a preguntar. `09j-vuelvo.png`.
3. **Progreso mide 6.512 px (8 pantallas):** los 12 módulos vienen desplegados y «Lo que más te cuesta», lo más útil, empieza a los 3.613 px. Convendría plegarlos y subirlo.
4. **Botones pegados, sin aire:** «Pasada anterior» y «Siguiente pasada»; «Salir del modo de prueba» y «Reiniciar la prueba»; «Probar conexión» y el campo «Clave».
5. **Casillas sin marcar en oscuro:** gris parduzco del navegador, fuera de la paleta. `07-ajustes-oscuro.png`.
6. **Ajustes, textos:** «repetirla o oírla» debe ser «u oírla». «Reparar la app borra la copia guardada» se confunde con la copia del progreso.
7. **Ajustes, avisos:** «Copia lista…» sale al pie de la página, lejos del botón. La descarga de 10.888 clips no se puede cancelar desde la pantalla.
8. **Soltura:** pide seguir el texto con los ojos, pero no marca la línea que suena; la pasada 3 salta sola a «Cuéntalo tres veces», sin cierre.
9. **Hoy:** «Repaso» marca 8 min con una sola tarjeta y la lección baja de 31 a 6 min: el plan de 45 min suma 29.
10. **Ayudas que no ayudan:** «usa = usa», «problema = problema». En cambio, «patas» (zampe) no traía ayuda en la prueba de u07.
11. **Calentamiento:** no dice qué significaba la opción errada, y × lleva al módulo, no a la prueba final.
12. **«Mi orden también es correcto»** se ofrece para «Lo dov'è zoo?», que no tiene sentido.
13. **Con tu pareja:** el lápiz de fondo pasa por detrás de «pareja» en el título; y «una palabra de cada pareja» se confunde con la persona. `10-pareja-claro.png`.
14. **Acento:** unas 20 palabras en total; cerca de la mitad se repite de una tanda a otra.

## Lo que funciona y conviene no tocar
- La hoja de corrección: «Dijiste / Se dice», la palabra marcada en amarillo y la causa en una línea.
- La pista con hueco antes de dar la respuesta («Amo __ giochi»).
- La sesión con pareja: guion para cada uno, reloj, y las correcciones vuelven como tarjetas en el repaso.
- El sello al completar un módulo y el color propio de cada uno.

## Límites
- **IA externa:** la apagué en Ajustes antes de fallar ningún ejercicio, para no enviar nada fuera. No evalué sus explicaciones ni su aspecto. En la comprobación final no hubo peticiones fuera de `localhost`.
- **Sin micrófono:** la app lo avisa y deja seguir; no evalué grabación ni transcripción. Tampoco escuché los audios: comprobé que avanzan y terminan.
- **Modo de prueba:** todo está abierto y su franja ocupa unos 82 px, así que las hojas tapan algo más que en uso normal.
- **Navegador:** Chromium con tamaño de iPhone, no Safari ni un iPhone real. El desborde del menor 1 hay que verlo ahí.
- **Capturas corridas:** tras completar el módulo, parte de las capturas (series 10, 11x y 04) salió corrida unos 20 px por la herramienta al tomar páginas completas. No lo cuento como fallo; repetí las de oscuro.
- **Falsa alarma descartada:** en la primera tanda de acento la herramienta tocaba siempre la primera opción, porque busca sin distinguir mayúsculas. Lo repetí tocando por posición.
- **Contraste:** medido por programa en textos activos; no incluye iconos ni botones apagados.
- **Otros módulos:** G1, I2, I5 e I6 los vi en la prueba del módulo 6; no sé cuántas frases más los tienen.
