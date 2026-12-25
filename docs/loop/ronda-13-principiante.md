# Ronda 13 · Principiante (2026-12-24)

**Quién lo escribe:** una IA que hace el papel de una persona adulta hispanohablante, no técnica, que aprende italiano en el teléfono. No es un alumno real ni un hablante nativo.

**Resultado:** 1 grave, 3 importantes, 10 menores.

## Qué se recorrió
1. Perfil vacío, sin modo de prueba: «Hoy» → Entrada del módulo 1 → primera pregunta (respondida mal, a propósito).
2. Modo de prueba, módulo a2m03 «Contar una anécdota»:
   - Entrada completa (texto, 6 preguntas, 6 frases clave y sus ejercicios).
   - Lección 87 (u83, «Trama y fondo: passato prossimo o imperfetto»), los seis pasos: Palabras, Ejemplos, Regla, Práctica (15 + 8 de repaso), Ahora tú y Prueba.
   - La prueba se hizo cinco veces: 2/6, 2/6, 6/6 (aprobada) y dos más solo para confirmar hallazgos.
   - Lección 88 (u84, «Prima di / dopo»): parte de las palabras y de los ejemplos, la regla y los tres primeros ejercicios.

Capturas: `docs/loop/capturas/ronda-13/principiante/` (los números entre paréntesis son nombres de archivo).

## Medidas

| Medida | Valor | Detalle |
|---|---|---|
| A1 · impiden avanzar | 0 | |
| A2 · no impiden avanzar | 1 | El panel tapa mi respuesta en la pregunta abierta de la Entrada (menor 1) |
| A3 · errores de consola | 0 propios | Solo aparecieron avisos 503 de la IA externa (límite, no se cuentan) |
| B1 · pide algo no enseñado ni glosado | 2 | «interrotto» y «infortunato» (menor 6). No sé si se vieron en módulos anteriores |
| B2 · no se sabe qué hacer o qué se pide | 2 | Decidir «Dije lo mismo» sin ver lo que escribí; «la app no sabe si lo tuyo también vale» en un ejercicio de opciones cerradas |
| B4 · italiano o traducción | 4 | «un cioccolato caldo», «piangere: casi como en español», «improvviso = de repente», «Artículo» para un pronombre. Todos menores |
| E1 · ganas de seguir | 3 | La lección es corta y variada y el relato con huecos gusta, pero al fallar justo lo que enseña, la explicación confunde |
| E2 · toques hasta el primer ejercicio | 2 | «Empezar · Entrada y primera lección» → «Ya lo leí: preguntas» |
| E3 · momentos más pesados | ver abajo | |

**E3, los tres momentos más pesados**
1. **La Entrada de a2m03.** Son unas 27 pantallas y 19 respuestas antes de la primera lección; 18 son de elegir y 1 de escribir. Las mismas frases vuelven como texto, tarjeta, «¿Qué significa?» y diálogo.
2. **La práctica de u83 tras fallar.** Son 15 ejercicios más 8 de repaso. Si se falla la prueba, «Practicar otra vez» abre otros 15.
3. **Leer «¿Por qué?» después de un error.** Lo útil («El tiempo verbal no corresponde») queda entre una duda de la app y la tabla completa de la regla, que se repite entera cada vez.

## Grave

### G1. La prueba da por buena la parte de la lección cuando el error es justo el de la lección
- **Pantalla:** `#/unidad/u83/prueba`. Consigna: «Escribe en italiano».
- **Qué hice y qué pasó:** cambié el tiempo del verbo que no va con «mentre».

| Frase pedida | Escribí | Respuesta de la app | Veces |
|---|---|---|---|
| Tom cantaba mientras trabajaba. | Tom **ha cantato** mentre lavorava | ✓ «Lo de la lección está bien. Cuenta como acierto.» | 2 (153) |
| La encontré mientras volvía a casa. | **L'incontravo** mentre tornavo a casa | ✓ «Lo de la lección está bien. Cuenta como acierto.» | 2 |
| Lloraba mientras leía la carta. | **Ha pianto** mentre leggeva la carta | ✓ «Lo de la lección está bien» | 2 (154, 171) |
| Comí mientras estudiaba. | **Mangiavo** mentre studiavo | ✕, pero «La forma de la lección la usaste bien» | 3 (155) |
| Me encontré con Tom mientras iba a la escuela. | **Incontravo** Tom mentre andavo a scuola | ✕, pero «La forma de la lección la usaste bien» | 1 (165) |

- **Por qué es grave:** la lección se llama «passato prossimo o imperfetto» y su tabla dice «dos cosas a la vez: mentre cucinavo, cantavo». La app afirma algo falso sobre lo que está enseñando. Aprobé con 6/6 y «Mejor nota: 100 %» con «Ha pianto» por «Lloraba».
- **Atenuante:** en los dos primeros casos agrega que el resto «puede ser otra forma correcta o un error que la app no reconoce».
- **Propuesta:** en esta lección, tratar como «lo de la lección» los dos verbos de la frase, no solo el que sigue a «mentre». Si uno está en el otro tiempo, no cuenta y se explica: «"Cantaba" es imperfecto: cantava. "Ha cantato" es "cantó"».

## Importantes

### I1. En la regla, la práctica y la prueba, el error de tiempo se explica como otra cosa
- **Pantallas:** `#/unidad/u83/capsula`, `/practica` y `/prueba`.

| Consigna | Respondí | «Tu error» dice | Capturas |
|---|---|---|---|
| «¿Cuál es la frase correcta en italiano? Fíjate en el tiempo del verbo.» Normalmente el teatro abría a esta hora. | Di solito il teatro **ha aperto** a quest'ora. | «Verbo: la respuesta de la app usa «aprire» (abrir): «apriva». «Ha» es de «avere» (tener / haber).» | 64, 86 (2 veces) |
| Misma consigna. De repente el cielo se oscureció. | All'improvviso il cielo **diventava** scuro. | «Falta «è».» | 90 |
| Completar: El tiempo cambió de repente. | **cambiava** | «Falta «è».» | 88 |
| «Escribe en italiano»: De repente oí un grito. | All'improvviso **sentivo** un urlo | «Falta «ho».» | 69 |
| «Escribe en italiano»: De repente oímos un disparo. | All'improvviso **sentivamo** uno sparo | «Falta «abbiamo».» | 152 |

- **Qué entiende el alumno:** que «ha aperto» no es del verbo «aprire», o que debe decir «ho sentivo» o «è cambiava».
- **Se agrava dentro de «¿Por qué?»:** en ejercicios de opciones cerradas dice «La app no sabe si lo tuyo también vale» y, en la línea siguiente, «El tiempo verbal no corresponde».
- **Sí funciona con «mentre»:** «Tiempo: después de «mentre», lo que estaba en curso va en imperfecto: «mentre … attraversava», no «ha attraversato»» es clarísimo (97).
- **Propuesta:** si la respuesta usa el mismo verbo en el otro tiempo, decir primero eso: «Tiempo: con "all'improvviso" va lo que pasó: ho sentito, no sentivo»; «con "di solito" va la costumbre: apriva, no ha aperto». En opciones cerradas, quitar «la app no sabe si…».

### I2. «Ahora tú» no ve el error que la lección marca como típico
- **Pantalla:** `#/unidad/u83/dilo`. Consigna: «Cuenta algo que pasó mientras hacías otra cosa: «Mentre…, all'improvviso…».»
- **Qué hice y qué pasó:** en todos estos casos respondió «La app no vio ninguno de los errores que conoce, pero no revisa toda la frase» (141, 143, 144):
  - «Mentre **ho cucinato** la cena, all'improvviso **suonava** il telefono.»
  - «L'ho incontrata mentre **sono andato** a scuola. Parlava mentre **ha camminato**.» Son, letra por letra, dos frases que la propia lección tacha como «Error típico de hispanohablantes». Repetí la segunda sola, con igual resultado.
  - «Mentre **ho dormito**, è suonato il telefono.»
  - «Mentre dormivo, all'improvviso **suonava** il telefono.»
- **Contraste:** «Quando sono stato piccolo…» y «io ha sentito» sí los detecta y los explica bien.
- **Por qué importa:** es el único paso de escritura libre de la lección. Con la IA externa sin responder, el alumno sigue creyendo que lo hizo bien.
- **Propuesta:** usar aquí el mismo aviso de la práctica («mentre» + passato prossimo) y agregar «all'improvviso» + imperfetto.

### I3. «Lloraba mientras leía la carta»: la app dice que «leggeva» está mal y no nombra el error real
- **Pantalla:** `#/unidad/u83/prueba`. Consigna: «Escribe en italiano».
- **Qué hice y qué pasó:**
  - «Ha pianto mentre **leggeva** la carta» (2 veces: 154, 171). Muestra como guardada «Piangeva mentre **leggeva** la lettera» y debajo dice: «Tu error. Conjugación de «leggere» (leer): «leggeva» es la forma de él o ella […]; aquí va la de yo (io): «leggevo»». Se contradice en la misma pantalla.
  - «Ha pianto mentre leggeva la lettera» (1 vez). ✕, con «Piangevo mentre leggevo la lettera» y el mismo mensaje.
- **Qué falta:** no nombra los errores reales, «ha pianto» por «piangeva» y «carta» por «lettera» (falso amigo). En español, «lloraba» sirve para yo y para él o ella; nada en la consigna pide «yo».
- **Por qué no es grave:** las formas que enseña existen y están bien asignadas; lo falso es que aquí deba ir «yo». Aparece solo en esta frase y junto con otro error.
- **Propuesta:** comparar con la respuesta guardada que tenga la misma persona que escribió el alumno, y no marcar la persona cuando el español sirve para las dos.

## Menores
1. **Entrada, pregunta abierta:** el panel tapa lo que escribí y pide decidir «Dije lo mismo» o «No lo tenía»; esos botones quedan fuera de la vista. Pasó 2 veces (19, 201). Propuesta: repetir mi respuesta dentro del panel, como en las lecciones.
2. **«Lo ha interrotto mentre parlava»** se marca ✕ con «Artículo: delante de vocal, «il», «lo» y «la» se vuelven «l'»» (2 veces: 110, 132). Ahí «lo» es pronombre, no artículo. Además, hasta donde sé, la forma sin apóstrofo también se admite; busqué una fuente que lo zanjara y no la encontré. En la prueba, «Lo ho incontrata» sí contó como acierto.
3. **Texto de la Entrada:** «assaggiavo un cioccolato caldo». La bebida se dice normalmente «una cioccolata calda».
4. **Tarjeta «piangere»:** «casi como en español: ll → pi (llano → piano)». «Piangere» y «llorar» no son la misma palabra; se parece a «plañir».
5. **Tarjeta «improvviso»:** «repentino, de repente». Solo es «repentino»; «de repente» es «all'improvviso».
6. **Palabras sin ayuda:** «Lo interrumpió mientras hablaba» pide «interrotto» sin ayuda, y «infortunato» no se explica. En esa misma pantalla la ayuda es «rugby = rugby».
7. **Relato con huecos:** con 4 de 5 dice «¡Correcto!» y tacha «apriva», pero nunca muestra «ha aperto» (121).
8. **Criterio desigual en la prueba:** «Il tempo è cambiato di colpo» (tiempo correcto) se marca ✕, mientras «Tom ha cantato…» cuenta. «Il tempo ha cambiato» no se reconoce como error de auxiliar y «ha crollato» sí. Hay un comodín por prueba que lo compensa en parte.
9. **Frase que no tiene nada que ver:** respondí «Mentre dormivo, è suonato il telefono» a «La encontré mientras volvía a casa» y la app dijo «no reconoce ningún error» y ofreció darla por buena. En el dictado sí avisa: «no se parece a la que tiene la app».
10. **Palabras de la lección 88:** «gioco», «legge» y «aria» no tienen relación con «antes / después» ni con contar una anécdota.

## Lo que funcionó bien
- Empezar es directo: dos toques y ya hay una pregunta.
- La explicación del auxiliar («sono diventato», «è crollato»), la de «mentre» y la de «dopo di la» son cortas y claras.
- Aceptó variantes válidas: otro orden de palabras, «si è ammalata», «si è oscurato», y perdonó «caminava» avisando.
- El relato con huecos es el mejor ejercicio: obliga a elegir el tiempo por el sentido.
- Al fallar la prueba, muestra lo que falló y la práctica siguiente empieza por esas frases.
- Sin la IA, avisa con claridad y deja seguir.

## Límites
- Soy una IA; no mido si alguien aprende ni si se aburre de verdad. E1 y E3 son un juicio simulado.
- No oí ningún audio. Los dictados los respondí por descarte, así que esos dos fallos no dicen nada de la app.
- La IA externa respondió 503 siempre que se la llamó; no evalué sus correcciones. Con ella activa, I1 e I2 podrían notarse menos.
- No hice A1 ni los dos primeros módulos de A2, así que no sé qué palabras ya se habían enseñado (afecta a B1).
- Los juicios sobre el italiano (B4 y menores 2 a 5) son míos, no de un nativo.
- El navegador es Chromium a 375 × 812, no un iPhone. El aviso del modo de prueba ocupa parte de la pantalla.
- El equipo estuvo detenido unos 37 minutos durante «Ahora tú» y una vez el texto apareció vacío. No se repitió y no lo cuento como fallo.
