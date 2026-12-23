# Ronda 03 · Lector principiante

**Quién informa:** un lector simulado (IA que hace de hispanohablante sin italiano). No es un alumno real ni un hablante nativo. Las observaciones sobre el italiano son criterio de IA.

**Recorrido (2026-12-23):** perfil vacío, 375 × 812, `localhost:4319`. «Hoy» → Entrada del módulo 1 → primera lección entera (palabras, ejemplos, lectura, regla, práctica guiada, práctica, «Ahora tú», prueba reprobada con 6/12, práctica otra vez, prueba aprobada con 10/12) → «Hoy» → segunda lección (ejemplos, regla y las 6 prácticas guiadas; no la práctica larga). Después volví a la Entrada y a la primera lección para repetir hallazgos. Capturas en `docs/loop/capturas/ronda-03/principiante/`.

**Límite importante:** no oigo el audio. En los dictados y en «Escucha y escribe» adiviné o fallé; no juzgo la voz ni si el audio se entiende.

## Medidas

| Medida | Valor | Detalle |
|---|---|---|
| A1 · Impiden avanzar | 0 | |
| A2 · No impiden avanzar | 2 | Primera línea del resultado de la IA tapada; la IA remite a un botón que no está. Aparte, 2 vistos una sola vez (ver abajo), sin contar |
| A3 · Errores de consola | 0 | El navegador no informó ninguno |
| B1 · Pide algo no enseñado ni glosado | 1 | «¿Cómo están hoy? (ustedes = voi)» pide «state»; sale en las dos pruebas |
| B2 · No se sabe qué hacer o qué se pide | 4 | «felicitaciones por una fiesta» como frase a traducir; «cambio regular: otra correspondencia»; el botón que no existe; qué sigue tras la lección (tres pantallas dicen cosas distintas) |
| B4 · Errores de italiano o de traducción | 2 | Los dos en las correcciones: la IA aprueba «Ci vediamo pronto» y la pista falsa sobre «ciao». En las frases guardadas y sus traducciones no vi ninguno |
| E1 · Ganas de seguir | 3 | El cierre «Ya puedes decir» anima y las correcciones de trato ayudan; pesan los 24 ejercicios de práctica y las pistas que contradicen la lección |
| E2 · Toques hasta el primer ejercicio | 2 | «Empezar» → «Ya lo leí: preguntas» |

**E3 · Los tres momentos más pesados**
1. Práctica de la primera lección: 16 ejercicios más «Repaso 1 / 8», 24 en total.
2. Tras reprobar: otros 16 (más 4 de repaso) antes de volver a una prueba de 12.
3. Palabras: 15 tarjetas y 18 ejercicios seguidos, casi todos de elegir, antes de ver la regla.

## Graves

### G1 · La pista dice que «ciao» no sirve en una frase que está en «tú»
- **Pantalla:** práctica de la primera lección, «Escucha la frase y escribe la palabra que falta»: «___, Marco. Come stai?».
- **Se vio:** al escribir «Ciao»: «Todavía no. Trato: «ciao» es de confianza (tú). Con usted se usa otro saludo.» La respuesta era «Buonasera, Marco. Come stai?», que también es de tú.
- **Por qué es grave:** enseña algo falso. «Ciao, Marco. Come stai?» es correcto y es justo lo que la regla enseña; el único problema es que el audio dice otra palabra. El alumno puede concluir que con Marco, o con «stai», se habla de usted. También sale en «___ a tutti.», aunque la lección enseña «Ciao a tutti!».
- **Propuesta:** dar la pista de trato solo si la frase está en «Lei». En ejercicios de escucha, decir: «Ciao» también sería posible, pero en el audio se oye otro saludo.
- **Repetido:** dos veces en cada frase. Con «come si chiama?» (Lei) la misma pista sí es correcta.
- **Capturas:** `49-ciao-marco.png`, `92-ciao-marco-2.png`, `91-ciao-a-tutti.png`.

### G2 · La IA aprueba el calco «Ci vediamo pronto»
- **Pantalla:** Entrada del módulo 1, pregunta 5, «¿Cómo se despiden Francesca y Stefano?».
- **Se vio:** con «Ci vediamo pronto»: «La IA no encontró errores: ¡Perfecto! La frase es totalmente correcta y natural para despedirse en italiano.»
- **Por qué es grave:** enseña algo falso. En italiano es «presto»; «pronto» significa «listo» (o «¿diga?» al teléfono). Es el error típico de un hispanohablante, y el modelo «A presto» está en la misma pantalla. El aviso «puede equivocarse» no compensa un «totalmente correcta».
- **Propuesta:** detectar «pronto» por «presto» con una regla propia antes de llamar a la IA, y pasarle a la IA la frase modelo y la lista de falsos amigos.
- **Repetido:** tres respuestas de la IA, las tres la aprobaron («Ciao, ci vediamo pronto» una vez y «Ci vediamo pronto» dos). La primera contestó además en italiano: «Il testo è corretto per il livello A1.»
- **Capturas:** `09-entrada-escribir-resp.png`, `88-pronto.png`, `90-hueco.png`.

## Importantes

### I1 · «Tu error: Falta «sto»», cuando «sto» está escrito
- **Pantalla:** prueba de la lección, «Solo estoy mirando, gracias.».
- **Se vio:** escribí «Solo sto guardando, gratzie.» y salió «Tu error: Falta «sto».». Lo resaltado en amarillo era «grazie.».
- **Por qué importa:** el diagnóstico es falso y calla el error real («gratzie»). El alumno busca algo que no falta. La IA, más abajo, sí lo explica bien.
- **Propuesta:** no decir «falta» si la palabra está en otra posición; decir que cambia el orden, y señalar primero la palabra mal escrita.
- **Repetido:** en las dos pruebas, igual. **Captura:** `72-falta-sto.png`.

### I2 · La explicación útil queda escondida debajo de una regla que no viene al caso
- **Pantalla:** panel de error, «¿Por qué?».
- **Se vio:** con «Come estai oggi?», arriba solo dice «La frase guardada dice «stai», no «estai».». Al abrir «¿Por qué?» sale primero «La regla: «Buonasera» es para saludar desde la tarde…» con su tabla de nueve filas, y solo después: «El español «estás» calca el verbo «estar»…».
- **Por qué importa:** la explicación del calco es lo mejor de la pantalla y casi nadie llegará a ella. Lo que se ve primero no explica el error.
- **Propuesta:** poner la explicación de la IA al principio y mostrar la regla solo si el error es de esa regla.
- **Repetido:** en tres errores («estai», «Mi vado», «gratzie»). **Capturas:** `38.png`, `53.png`.

## Menores

- **Botón que no existe:** en la práctica, la IA dice «Si crees que está bien, usa «Mi versión también es correcta»», pero ahí no está; en la prueba se llama «Aceptarla igual: mi versión también es correcta». Tres veces. `38.png`, `53.png`.
- **Resultado de la IA tapado:** en la Entrada no se ve la primera línea («La IA no encontró errores: …»): hay un hueco bajo «Corregir de nuevo». Tres capturas: `09`, `88`, `90`.
- **La prueba pide «state» sin enseñarlo:** «Buenos días. ¿Cómo están hoy? (ustedes = voi)». Es menor porque «Come stai voi» y «Come stanno» contaron como acierto («Lo de la lección está bien»). `67-state.png`.
- **La pista es la respuesta completa:** con «Mi vado a dormire, buonanotte», «Pista: «Vado a dormire, buonanotte»». Lo mismo con «Come sta Lei oggi?». Se copia y no se entiende qué sobraba; bastaría «Sobra una palabra». `51.png`, `34.png`.
- **Definiciones como frases:** «Escribe en italiano: felicitaciones por una fiesta» invita a traducirlo literalmente. Mejor: «¿Qué dices a alguien en su cumpleaños?». `66.png`.
- **Etiquetas confusas en las palabras:** «gracias · no cambia» y debajo «cambio regular: otra correspondencia». No dice nada a un principiante y parece contradecirse. `23-grazie.png`.
- **Qué sigue:** al terminar la lección el botón dice «Siguiente: Presentarte: mi chiamo…», «Hoy» dice «Empezar · Video» y el módulo dice de «Video y textos»: «Se abre cuando termines lo anterior». Además, «Escucha · 15 min» del plan inicial desapareció sin hacerla. `01-inicio.png`, `74-hoy.png`, `93-modulo.png`.
- **«Palabras que aún no viste: professoressa»:** se vio en la primera tarjeta («Buongiorno, professoressa.»).
- **«Seguir con las lecciones»** al final de la Entrada abre la página del módulo, no la lección; al lado está «Ver el módulo». `17-fin-entrada.png`.
- **Explicación pobre en la Entrada:** al fallar «¿Cómo se tratan los dos profesores?» solo sale «Mira la frase del texto que responde a la pregunta», sin traducción ni señalar «sta». `07-entrada-error.png`.
- **Pregunta que no mide:** segunda lección, «Io mi chiamo Luis.» con opciones Sara, John y Luis. `76.png`.
- **Mismos dictados:** «Scusi, signora», «Grazie mille, signora» y «Prego, Anna» volvieron en la segunda ronda de práctica.

## Visto una sola vez (no lo pude repetir; no cuenta)

- **Corrección vieja sobre una respuesta buena:** tras fallar con «professora» y escribir bien «Buongiorno, professoressa.», salió «¡Correcto!» y debajo «La IA dice: ve un posible error. Has escrito mal 'professoressa' usando una sola 's'.» Parece la revisión del intento anterior, que llegó tarde. No se repitió en tres intentos con otras frases. Si se confirma, sería importante. Sin captura.
- **Respuesta buena rechazada y luego aceptada:** «Salve. Come sta Lei oggi?» dio «Todavía no» y, al tocar otra vez «Comprobar» sin cambiar nada, «¡Correcto!… totalmente correcta y natural». El enunciado sugiere «Lei» con «(usted = Lei)». Al volver ya la aceptó a la primera, así que no pude repetirlo. `34.png`, `35-lei.png`.
- **Falta la tarjeta de «scusa»:** en el segundo grupo pasé por grazie, prego, scusi y salve, y «scusa» apareció directamente en el ejercicio de emparejar. Con las palabras ya hechas no se puede volver a recorrer.

## Qué está bien

- «Ahora tú» detectó sin IA los dos errores de «Buonanotte professoressa, come stai?» y los explicó con claridad.
- Las pistas de trato con «scusa» y «scusi» son cortas y correctas.
- Acepta variantes válidas: «Di niente», «Buon giorno», «congratulazioni», «a dopo», «ci vediamo domani», «Oggi come stai?» y «Mi chiamo Luis» sin «Io».
- Reprobar no castiga: muestra lo que falló, repite la regla y la nueva práctica insiste en esas frases.
- La regla de la primera lección se entiende sin saber italiano, y la segunda muestra el error típico junto a cada ejemplo («Io me chiamo Shu»).
- El cierre «Ya puedes decir» deja claro qué se ganó.

## Qué no pude comprobar

- El audio: si suena, si se entiende y si coincide con el texto.
- «Corregir con IA» en «Ahora tú»: a los 9 segundos seguía en «Corrigiendo…» y continué.
- El resto de la segunda lección (práctica larga, «Ahora tú» y prueba).
- Los audios y videos externos: vi la pantalla del video, no lo abrí.
- El iPhone real.
