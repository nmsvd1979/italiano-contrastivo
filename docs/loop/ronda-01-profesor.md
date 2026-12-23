# Ronda 1 · Profesor

**Límites.** Lector simulado (IA en papel de profesor de italiano A1–A2). No es revisión de un hablante nativo ni de un alumno real. El audio no se pudo oír: no se juzga pronunciación ni calidad de voz.

**Qué se recorrió** (23-12-2026, app servida en `localhost:4317`, 375 × 812, modo de prueba): todos los pasos de u37, u56, u58, u75 y u93, más la Entrada del módulo 1 con sus frases clave. De «Palabras» vi las primeras tarjetas y el primer «Empareja» de u37 y u75, y dos tarjetas de u93, no todos los grupos. La lista de ejercicios y los recuentos salen de la copia servida (`dist-r01`), no de `web/public/content`, que cambió durante la revisión.

**Avisos de método**
- Hubo un cruce de navegadores al empezar. Todo lo citado aquí viene de un navegador propio (puerto 4572). `01-hoy.png` y `01-hoy-full.png` de esta carpeta no son mías.
- Para entender qué pantalla corresponde a cada ejercicio leí código de la app, y vi de paso algunos comentarios sobre decisiones de rondas. No leí los informes de rondas, `planes/` ni `CONTINUIDAD.md`. La nota no es del todo ciega.
- Algunos fallos los provoqué yo: escribí la frase entera en huecos de una palabra y equivoqué un dictado. No cuentan.

## Medidas

| Lección | B1 | B3 claridad | C1 producir | C2 orden |
|---|---|---|---|---|
| u37 Saludar (A1, m1) | 1 | 3 | 3 | 4 |
| u56 Rutina, reflexivos (A1, m5) | 3 | 4 | 4 | 4 |
| u58 Passato prossimo (A1, m11) | 1 | 3 | 4 | 4 |
| u75 Participios irregulares (a2m01) | 2 | 3 | 3 | 3 |
| u93 Situar (a2m06) | 1 | 2 | 3 | 3 |
| Entrada m1 y frases clave | 0 | – | – | – |
| **Total o promedio** | **8** | **3,0 (mínimo 2, u93)** | **3,4** | **3,6** |

**B4 · Errores de italiano o de traducción: 10.** Uno está en el contenido (menor) y nueve en lo que la app o su IA afirman al corregir. No vi frases enseñadas con italiano incorrecto ni traducciones falsas en las cinco lecciones.

**Prueba de respuestas alternativas.** De las versiones correctas que escribí, 23 fueron marcadas como error al comprobar, 12 de ellas en las pruebas. En la práctica la IA rescató 5. La lista está en G1.

### Detalle de B1
1. u37, prueba 5: «Hola, soy nueva en Tatoeba» exige «su»; solo se ayuda con «nuova».
2. u56, práctica 9: «Siempre me aburro…» exige «annoio», sin ayuda. La prueba 2 sí trata «annoiamo» como palabra no vista.
3. u56, práctica 12: «Normalmente me despierto…». «Sveglio» solo salió en la regla, sin traducción. La ayuda que aparece es «solitamente», sin significado.
4. u56, paso Regla, 6 de 6: «Me afeito todas las mañanas» exige «rado», nunca visto ni ayudado.
5. u58, prueba 2: «Bebió diez botellas…» exige «bevuto»; la regla solo da «-uto (-ere)» y de «bere» saldría *beuto.
6. u75, práctica 1 y Regla 6: «rimasto» no está en la regla ni en la ficha, y además va con «essere».
7. u75, prueba 4: «He pedido prestado» exige «prendere in prestito»; solo se ayuda con «prestito».
8. u93, práctica 14: «Yo estaba sentado entre ellos» espera «in mezzo a», que no está en la regla ni en las palabras.

El cruce con lecciones anteriores fue por búsqueda de palabras: es aproximado.

### Detalle de B4
1. u58, prueba 1. «Ha comprato una nuova macchina» → «el orden no: en italiano se dice «Ha comprato una macchina nuova.»». Falso: las dos son correctas.
2. u58, prueba 3. «…a studiare il tedesco?» → «Sobra el artículo «il»». Falso.
3. Mismo ejercicio, IA: «Di siempre 'studiare tedesco', sin artículo». Falso, y contradice lo que la IA dijo en la práctica 12 de la misma lección: «parlare, studiare, imparare l'italiano/il francese».
4. u58, práctica 14. «Ti ho mandato un'email» → «Escribiste «un'email»; se dice «una e-mail»». Falso (la IA después lo aceptó).
5. u37, prueba 3. «Scusi, parla l'inglese?» → «Falta «mi»» y ««l'inglese» no va aquí». Falso las dos veces; «Scusi. Parla inglese?» está entre las respuestas aceptadas.
6. u93, Regla 2. «Vive accanto a me» → «aquí va «abitare»». Falso. En la prueba 2 dice lo contrario: ««abita» es de «abitare»; aquí va «vivere»». La lección enseñó «Vive accanto a me» minutos antes.
7. u93, prueba 3 y 7. «intorno alla mia casa», «davanti alla mia casa» → «Escribiste «alla»; se dice «a casa»». Falso.
8. u56, Regla 2 y prueba 7. «Falta «io»», «Sobra «io»» sobre un sujeto que es optativo (también «Sobra «noi»», u75 práctica 14, y «Sobra «lui»», u58 práctica 12).
9. IA, u56 Regla 2: «Calco del español 'mis manos', donde el posesivo es obligatorio». Falso: en español se dice «me lavo las manos».
10. Contenido, Entrada m1: «Buon giorno» en dos palabras, cuando la lección siguiente enseña «buongiorno». Es una grafía poco usada, no un error grueso.

## Por lección

### u37 · Saludar
- **Bien:** palabras en grupos de cinco con ejemplo y práctica inmediata; distingue «scusi» de «scusa» con una pista exacta («Trato: «scusi» es de usted (Lei); aquí se habla de tú»); acepta «salve» por «ciao».
- **Flojo:** los ejemplos comparan cosas que nadie confunde: «No es lo mismo: Grazie? C'è nessuno?». El contraste útil (ciao, salve, buongiorno; scusi, scusa) queda solo en la regla, que es un párrafo.
- «Ahora tú» pide «tu nombre, tu casa, tu día» en una lección de saludos, y compara con «Salve? C'è nessuno?».

### u56 · Rutina
- **Bien:** la mejor explicada: una lista corta contra me, te, se, con el error típico a la vista. El tipo «Esta frase tiene un error. Escríbela bien» es muy bueno. En «Ahora tú» la IA encontró los tres «me» y los explicó bien.
- **Flojo:** los doce ejercicios de la práctica usan solo mi, ti, si. La prueba pide «ci annoiamo» y «vi alzate».
- Los verbos de la rutina no se presentan con significado: en la regla «mi sveglio, ti alzi…» va sin traducir y la lección no tiene paso de palabras.

### u58 · Passato prossimo
- **Bien:** foco único y claro (-ado frente a -ato) y mucha producción de frases enteras.
- **Flojo:** la regla no dice lo que más cuesta a un hispanohablante: que «comí» y «he comido» se dicen igual, «ho mangiato». Los ejercicios lo exigen («Jugué», «Comí», «Compró», «Bebió»).
- La lección más afectada por el rechazo de respuestas correctas.

### u75 · Participios irregulares
- **Bien:** buena lista de participios y buenos errores típicos en las opciones («scegliuto», «chiudito»).
- **Flojo:** los cuatro ejemplos son el mismo error, «chieduto». La regla son nueve participios en un párrafo. La práctica del curso usa «letto» 10 veces y «scelto» y «risposto» una.

### u93 · Situar
- **Bien:** «a» frente a «di» queda claro y se practica mucho.
- **Flojo:** la regla no traduce ninguna locución: «di fronte a, accanto a, in fondo a, davanti a». Quien no las conoce no las aprende ahí.
- El título promete «in fondo a» y ninguna de las 34 frases de la lección la usa. Tampoco hay ninguna con «al», «alla» o «all'», justo lo necesario para «accanto alla banca», que es la situación del módulo.

### Entrada del módulo 1
- **Bien:** diálogo real, corto, con tú y Lei; preguntas con la frase que lo prueba; el diálogo se retoma en las frases clave.
- **Flojo:** todas las frases clave se practican eligiendo, ninguna se escribe. Seis de las ocho son para pedir ayuda («Non capisco», «Come si scrive?»), no de presentarse, aunque dice «Frases clave de esta situación».

## Juicio del método
El orden va de entender a usar y en general funciona: ejemplo, regla, práctica de menos a más, frase propia, prueba escrita. Cada lección obliga a escribir. El punto débil es la corrección. El alumno que traduce bien con otras palabras recibe un «TU ERROR» con una explicación inventada, porque la app compara con una respuesta guardada y le pone nombre a la diferencia. Afecta más cuanto mejor es el alumno, y en italiano el orden, el sujeto y los sinónimos varían mucho.

«Ahora tú» es un buen paso, pero pide lo mismo en todas las lecciones, sus modelos no son frases sobre uno mismo y sin la IA no hay ninguna señal: «Buongiorno signora, come stai?» y «io chiamo Pedro» pasaron sin aviso.

## Hallazgos

### Graves
**G1 · La corrección presenta italiano correcto como error y da una razón falsa.**
- Prueba de u93: escribí 8 respuestas, 7 correctas (la 1 no lo era), y aceptó 2: «Acertaste 2 de 8 (25 %)». Prueba de u58: 5 de 6 correctas y aceptó 2. En esas pasadas no usé el comodín.
- Repetí la de u58 usando el comodín: la IA aceptó «nuova macchina» y, ya gastado el comodín, revisó sola las siguientes y aceptó «nella fattoria», pero rechazó «il tedesco» con una regla falsa. Resultado: 5 de 6. El comodín alivia la nota; el mensaje falso ya se mostró.
- Rechazadas siendo correctas: «parla l'inglese», «mi chiamo Sepideh», «questa signora chi è?», «Normalmente io mi alzo», «si alzano loro», «un'email», «una nuova macchina», «il tedesco», «tutto il giorno nella fattoria», «che venga», «chiuso a chiave la porta», «assieme», «i loro racconti», «Vive accanto a me», «alla mia casa» (3), «alla nostra casa», «vicino a Jack», «tra loro», «fra di loro», «Guardate avanti», «Improvvisamente».
- **Propuesta:** (a) si la diferencia no toca la forma de la lección, no decir «TU ERROR» ni «no va aquí»: decir «Tu versión es distinta de la guardada; puede ser correcta» y mostrar la guardada; reservar el diagnóstico para errores reconocidos con certeza (mi/me, -ado, a/di, conjugación). (b) No decir nunca «Falta» o «Sobra» de un pronombre sujeto. (c) Aceptar por regla: sujeto en cualquier posición, «casa mia» = «la mia casa» con su preposición, vivere = abitare, artículo optativo con idiomas tras parlare y studiare, adjetivos que van antes o después (nuovo, bello), insieme = assieme, vicino a = accanto a = di fianco a, tra = fra, email. (d) En las pruebas, que la IA revise toda versión distinta antes de mostrar el resultado, sin gastar comodín.

**G2 · La IA enseña una regla falsa y se contradice dentro de la misma lección.**
- u58, prueba 3: «Di siempre 'studiare tedesco', sin artículo». Práctica 12: «falta el artículo antes del idioma». Captura `u58-prueba-tedesco.png`.
- **Propuesta:** dar a la IA una lista corta de variantes siempre válidas (las de G1c) y pedirle que, ante una variante, responda «correcta»; prohibirle «siempre» y «nunca». Medir con las 23 frases de G1 antes y después.

### Importantes
**I1 · El error de la lección no se explica al fallar.** Escribir «se» en u56 da «Es una palabra muy corta, de una o dos letras»; «di» en u93, lo mismo; «leggiuto» en u75, «Empieza con «l» y tiene 5 letras». Al acertar después, tampoco lo explica. *Propuesta:* si la respuesta es el error típico, decirlo en la primera pista: ««se» es español; en italiano el pronombre cambia: mi, ti, …».

**I2 · u58 no enseña que «comí» = «ho mangiato».** *Propuesta:* añadir a la regla: «Comí y he comido se dicen igual: ho mangiato», y que uno de los dos ejemplos de la regla sea en pretérito («Ho giocato con mio fratello» = Jugué con mi hermano).

**I3 · u93 no traduce las locuciones ni usa «al/alla», y promete «in fondo a» sin ninguna frase.** *Propuesta:* regla en cuatro líneas con significado (di fronte a = enfrente de; accanto a = al lado de; davanti a = delante de; in fondo a = al fondo de) más «a + il = al, a + la = alla: accanto alla banca»; añadir 4 a 6 frases de lugar («in fondo al corridoio», «di fronte alla stazione»), buscadas primero en fuente abierta.

**I4 · u56 examina «ci» y «vi» sin practicarlos.** *Propuesta:* garantizar en la práctica al menos una frase con «ci» y una con «vi»; mostrar la regla como tabla de seis personas con traducción.

**I5 · La prueba repite frases ya vistas, aunque dice «frases que no viste en la práctica».** En la copia servida, 86 de 948 frases de prueba (79 de 127 lecciones) ya salieron en ejemplos, regla o práctica. Ejemplos: u37 «Buongiorno. Come state oggi?», u56 «Si sveglia a mezzogiorno», u93 «Era seduto di fianco a me». *Propuesta:* sacar de los ejercicios de la regla y de la práctica toda frase de la prueba, comparando sin el sujeto, y añadir una comprobación automática.

**I6 · Los ejemplos de entrada no enseñan el contraste.** u75 y u93: cuatro ejemplos con el mismo error (pasa en 23 lecciones, medido por la forma errónea; en las que tratan una sola forma puede ser correcto). u37: «Grazie? C'è nessuno?». *Propuesta:* en u75, cuatro verbos distintos (chiesto, preso, letto, chiuso); en u37, ciao frente a salve o buongiorno, y scusa frente a scusi; revisar las otras 21.

**I7 · «Ahora tú» pide lo mismo en todas y compara con frases que no sirven de modelo.** *Propuesta:* una consigna por lección («Cuenta dos cosas que hiciste ayer», «Di qué hay al lado y enfrente de tu casa», «Saluda a tu profesora y a un amigo») y modelos en primera persona que la respondan.

### Menores
- u58: «portado» se explica como «Ortografía: se escribe «portato»»; es la terminación del participio. Decirlo así. Igual con «beuto».
- u37: «embarazzata» → «no va aquí»; perdió la ocasión de avisar el falso amigo («imbarazzata» = avergonzada).
- u56: «desperto no va aquí» debería decir que esa palabra no existe en italiano.
- Palabras de ayuda sin significado («solitamente», «telegrafo»): hay 540 frases de los módulos con al menos una así. Muchas son transparentes; otras no («dintorni», «pigri», «aggiungere»).
- La regla de u37 nombra «arrivederLa», que no está en las palabras de la lección.
- u37, preguntas de significado («En «Mi sento bene, grazie.», ¿qué significa «grazie»?») dos veces en la misma tanda: demasiado fáciles después del «Empareja».
- u56, opciones que se descartan por otra razón: «Yo capisco come ti senti» no pone a prueba el pronombre.
- Frases clave: añadir «Mi chiamo…, piacere» y «A presto», y escribir al menos una. Una frase aparece como opción falsa antes de presentarse («Cosa vuol dire…?»).
- Entrada: unificar «Buon giorno» y «buongiorno», o avisar que se escribe junto.
- En «Ahora tú» de u58 la IA no vio el error de «con la mia sorella» (va «con mia sorella»). Encontró los otros dos.
- La IA no respondió en 14 segundos en 6 de los 19 análisis automáticos que esperé en u56 (regla), u58, u75 y u93.

## Lo que no pude comprobar
Audio y dictados de oído; «Práctica extra» de las lecciones; los pasos del módulo 1 posteriores a la Entrada; el paso «Lectura» solo lo abrí en u37, sin hacer sus preguntas; la IA en «Ahora tú» de u37 y u75, que seguía corrigiendo cuando dejé la pantalla.
