# Ronda 12 · Principiante

**Quién mira:** una IA que hace el papel de una persona adulta hispanohablante, no técnica. No es un alumno real ni un hablante nativo. Sirve para comparar rondas, no para afirmar que alguien aprende.

**Qué se recorrió** (app compilada, 375 × 812, tema claro):
1. Perfil vacío, sin modo de prueba: «Hoy» → Entrada del módulo 1 → primera pregunta (fallada a propósito).
2. Modo de prueba, módulo 8 «Comer y beber fuera»: Entrada completa; lección 48 «Vocabulario: comida y bebida» entera (Palabras, Ejemplos, Lectura, Regla, Práctica, Ahora tú, Prueba); prueba fallada con 8/12, práctica repetida y prueba aprobada con 12/12; comienzo de la lección 49 «Mi piace / mi piacciono» (Ejemplos, Lectura, Regla y el primer ejercicio).

Capturas: `docs/loop/capturas/ronda-12/principiante/`.

## Cuenta
**Graves: 0 · Importantes: 2 · Menores: 15**

## Medidas
| Medida | Valor | Nota |
|---|---|---|
| A1 | 0 | Nada impidió avanzar |
| A2 | 1 | Marca invisible en los globos verdes (menor 1) |
| A3 | 0 de la app | Hubo al menos 7 errores de red, todos de la IA externa (503 y un 429). Ver límites |
| B1 | 0 confirmados | 1 dudoso: «serve» (sirve) sin ayuda en la prueba; no recorrí los módulos 1 a 7 y no sé si ya se vio |
| B2 | 2 | «Fíjate» sin decir en qué; «Demasiadas consultas seguidas» sin contexto |
| B4 | 2 | «La bistec»; «Error típico de hispanohablantes: A me piacciono questo». Ninguno es un error en el italiano que se enseña |
| E1 | 3 de 5 | Las correcciones animan; las 71 pantallas de palabras y las frases repetidas cansan |
| E2 | 2 toques | «Empezar · Entrada y primera lección» → «Ya lo leí: preguntas» → pregunta 1 |

**E3 · Los tres momentos más pesados**
1. **Palabras** de la lección 48: 71 pantallas seguidas (32 tarjetas, 7 de emparejar y 32 de elegir) y en ninguna se escribe.
2. **Repetir la práctica** tras fallar la prueba: 16 ejercicios más 4 de repaso, con frases y dictados que ya habían salido.
3. **Lectura «Al ristorante»**: 30 globos, con pasado y pronombres («li hanno letti», «gli ha portato»), sin el aviso de dificultad que sí tiene la lectura de la lección siguiente.

## Importantes

### I1. La regla de la lección 48 casi no se practica, pero la app dice «La regla ya te sale»
- **Pantallas:** Regla, «Prueba la regla», Práctica y Prueba (`#/unidad/u22/...`).
- **Qué promete:** «Algunas palabras de comida engañan: «burro» es mantequilla y «torta» es pastel». La tabla agrega `il latte`, `l'uovo, le uova`, `fare colazione` y `un po' di`.
- **Qué hice:** «Prueba la regla» dos veces, la práctica dos veces y la prueba tres veces.
- **Qué pasó:**
  - «Prueba la regla» trajo las dos veces los mismos seis ejercicios: caffè, «El café está frío», «El pan es pequeño», «Sé pelar una manzana», gelato y «El atún es un pez». Ninguno toca burro, torta, uova, fare colazione ni un po' di. Con 6/6 dice «La regla ya te sale».
  - En todo el recorrido **nunca tuve que escribir «burro», «torta» ni «uova»**. Fuera de Palabras, «burro» salió una vez para elegir su significado (y otra en el repaso, porque la fallé); «torta» no volvió a salir en ningún ejercicio.
  - En la prueba, las cuatro palabras sueltas avanzan por la lista (pan, vino, manzana, pera → carne, pollo, arroz, pasta → queso, huevo, fruta, verdura) y las ocho frases son siempre las mismas. Se aprueba sin haber escrito los dos falsos amigos de la lección.
- **Por qué importa:** es el contraste central de la lección y el alumno lo da por sabido sin haberlo usado.
- **Propuesta:** que al menos tres de los seis ejercicios de «Prueba la regla» salgan de las filas de la tabla (escribir «Mangio pane e burro», «La torta è buona», «Mangio due uova») y que la prueba incluya siempre burro y torta.

### I2. «Ahora tú» no ve errores en las palabras que la lección acaba de enseñar
- **Pantalla:** Ahora tú (`#/unidad/u22/dilo`). **Consigna:** «¿Qué comes y qué bebes en el desayuno?»
- **Qué hice y qué pasó:** con estas cuatro respuestas la app contestó «La app no vio ninguno de los errores que conoce, pero no revisa toda la frase»:
  - «Mangio due **uove** con burro e bevo un caffè.»
  - «Faccio colazione con due **uovi** e un caffè.»
  - «Mangio un **poco de** pane e bevo **leche**.»
  - «Io faccio la colazione alle otto: mangio **pan** con **mantequilla**.»
- «Bevo **la latte**» sí lo detectó y lo explicó bien, pero en esa misma respuesta dejó pasar «due uove».
- **Por qué importa:** es el único momento de escritura libre de la lección. La otra ayuda es la IA, que no respondió (503). La frase es honesta, pero quien escribe «uove» se va creyendo que está bien. En la práctica la app sí sabe decir «Palabra del español: «sopa» no es italiano».
- **Propuesta:** usar aquí ese mismo aviso con las palabras de la lección (leche → latte, mantequilla → burro, pan → pane, poco de → un po' di) y sumar uove/uovi → uova.

## Menores
1. **Marca invisible.** Entrada, «¿Se parecen al español?»: el fondo verde de «hay que aprenderla» es igual al del globo verde del segundo personaje; en sus frases no se ve. Además, el apóstrofo queda separado («l 'antipasto»).
2. **La prueba repite sus ocho frases.** Avisa que «puede volver alguna», pero volvieron las ocho en las tres pasadas. También dice «frases distintas de las de la práctica», y «¿Cuánto cuesta una cerveza?» y «No bebo agua» estaban en la práctica repetida.
3. **La práctica repetida no trae tantos «otros ejercicios».** Volvieron los dos dictados completos («Questa è solo acqua», «So pelare una mela») y la misma frase sale dos veces seguidas: completar y luego ordenar (cerveza, 2 y 3; agua, 4 y 5).
4. **Escucha que se acierta sin oír.** En los grupos 2 a 7 de Palabras, la primera pregunta «Escucha y elige la palabra» ofrece dos palabras del grupo 1 (pane, latte, acqua) y una nueva, que siempre es la correcta.
5. **Nueve palabras sin frase de ejemplo:** pera, pollo, riso, formaggio, pomodoro, limone, olio, prosciutto, biscotto.
6. **Frases poco útiles para el tema:** «È carne di ratto» (es carne de rata) y «I mammiferi producono latte», que además cierra la lección bajo «Ya puedes decir».
7. **«Io» marcado como si faltara.** Prueba, «No bebo agua»: escribí «Non bevo aqua» y la solución resalta en amarillo «Io» y «acqua». Omitir «io» no es un error.
8. **«La bistec».** Lección 49, Lectura, pregunta 4 de 4: debe decir «El bistec» (la pregunta 3 lo escribe bien).
9. **«Error típico de hispanohablantes» poco creíble.** Lección 49: «A me piacciono questo», «Anche a lei piacciono la cioccolata». En español se dice «me gusta esto», igual que en italiano. El contraste sirve; la etiqueta no. Más típico sería «me piace».
10. **La lectura de la lección 49 no tiene la forma que se enseña.** Solo trae «è piaciuto / sono piaciuti»; ningún «mi piace». Avisa que es de nivel A2 y traduce, por eso queda en menor.
11. **«Al ristorante» no avisa.** Trae pasado y pronombres sin el aviso de la lección 49, y repite el nombre en cada globo («Elena» seis veces seguidas).
12. **«Fíjate (1 de 4)»** en la lección 48 no dice en qué fijarse, y las cuatro frases ya salieron en Palabras.
13. **Mensaje sin contexto:** «Demasiadas consultas seguidas. Espera un minuto.» al responder «Vuoi un poco di acqua?». El alumno no hizo ninguna consulta. Convendría «La IA no pudo revisarlo ahora».
14. **«Ahora tú» no deja corregir** el texto después de «Listo»: señala el error, pero no permite reescribir la frase.
15. **Redacción:** «¿Qué se dice en italiano?» (mejor «¿Cómo se dice…?»); «escribe las palabras que faltan» con un solo hueco; «¡Correcto!» dos veces en los dictados; «la leche (masculino)» y «el pastel (femenino)» en la lista, donde el género es el del italiano.

## Lo que funciona bien
- Las pistas orientan sin regalar la respuesta: «Las palabras son las correctas, pero un acento falta, sobra o va hacia el otro lado».
- Explica el error concreto: «lo vino», «la perra», «caffé», «No è», «me piace», «aqua».
- Acepta otras formas razonables: «La colazione è pronta?», «A me non piace il gelato», «pizza napoletana autentica», «Io so pelare…».
- Al fallar la prueba muestra lo fallado, la regla y un solo camino claro.
- Cuando la IA no responde, lo dice y deja seguir.

## Límites
- **No escuché el audio.** Los ejercicios de escucha los respondí por descarte o a ciegas; no opino sobre la voz.
- **IA externa:** respondió 503 en «¿Por qué?» y «Corregir con IA», y una vez 429. Ese 429 puede deberse a que respondí más rápido que una persona o a que otros lectores usaban la app a la vez. No juzgo la calidad de sus correcciones.
- No recorrí los módulos 1 a 7: no puedo confirmar qué palabras o formas ya se habían enseñado.
- Los tiempos que muestra la app en mi recorrido no representan a una persona.
- No revisé tema oscuro, otros tamaños ni un iPhone real.
- El italiano lo juzga una IA; no es revisión de un nativo.
