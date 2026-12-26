# Ronda 21 · Principiante

**Quién escribe:** una IA (Claude) en el papel de una persona adulta hispanohablante, no técnica. No soy un alumno real ni hablante nativo de italiano. Usé la app sin leer su código, su contenido ni informes anteriores.

## Recorrido
- App compilada en `http://localhost:4317/`, navegador de prueba a 375 × 812, tema claro, perfil nuevo.
- **Parte 1, desde cero:** «Hoy» → Entrada del módulo 1 de A1 → primera pregunta.
- **Parte 2, modo de prueba:** módulo `a2m06` «Trámites, casa y barrio». Entrada completa; lección 103 «Situar: di fronte a, accanto a, in fondo a» entera (6 palabras, ejemplos, regla, 15 ejercicios más 8 de repaso, «Ahora tú», prueba suspendida con 4/8 y aprobada con 7/8 usando el comodín); de la lección 104 «Fechas, años y horarios», el primer grupo de palabras, las tarjetas del segundo, los ejemplos, la regla y sus 6 ejercicios.
- Capturas en `docs/loop/capturas/ronda-21/principiante/`.

## Resultado

| Gravedad | Cuenta |
|---|---|
| Graves | 0 |
| Importantes | 2 |
| Menores | 9 |

| Medida | Valor | Nota |
|---|---|---|
| A1 · Fallos que impiden avanzar | 0 | |
| A2 · Fallos que no impiden avanzar | 0 | Nada roto, cortado ni sin respuesta |
| A3 · Errores en la consola | 0 | El navegador de prueba no cuenta los 503 de la IA |
| B1 · Pide algo no enseñado ni glosado | 0 confirmados, 1 en duda | «Pasé corriendo delante de ellos»: la ayuda da «passare», no «correndo». No sé si se vio en los módulos que no recorrí |
| B2 · No se sabe qué hacer o qué se pide | 4 | La pista de I1, la pista de I2, y los menores 3 y 4 |
| B4 · Errores de italiano o de traducción | 0 claros | No es revisión de un nativo |
| E1 · Ganas de seguir tras la primera lección | 4 de 5 | Las correcciones explican bien casi todo; baja un punto por I1 e I2 |
| E2 · Toques hasta el primer ejercicio | 2 | «Empezar · Entrada y primera lección» y «Ya lo leí: preguntas» |

**E3 · Los tres momentos más pesados**
1. Práctica de la lección 103: 15 ejercicios y, con 8 fallos a la primera, otros 8 de repaso seguidos (23). También vuelven los que salieron con la pista, y en esos no se avisa.
2. Entrada de a2m06: unas 30 pantallas tras el texto (5 preguntas, 8 tarjetas de frases, 8 preguntas sobre ellas, 4 huecos del diálogo, 3 preguntas personales y lo fallado), casi todas de elegir.
3. «Vive al lado mío» en «Prueba la regla», 6 de 6: dos intentos, una pista que lleva a otra forma y una cruz roja sin explicación (I1).

## Graves
Ninguno.

## Importantes

### I1 · El calco «al lato» no se explica, y la pista lleva a una forma que la lección no enseña
La regla de la lección dice que «al lado de» es «accanto a». El error más literal en español es «al lato (di)», y es el que la app no reconoce.

- **Pantalla:** lección 103, «Prueba la regla: 6 de 6». **Consigna:** «Escribe en italiano: Vive al lado mío.»
- **Qué hice:** escribí «Vive al lato mio.» y, siguiendo la pista, «Vive al mio lato.»
- **Qué pasó:**
  - La pista fue «vive al mio ______», que lleva a «al mio fianco». La tabla de la regla solo da «accanto a» y «di fianco a».
  - La corrección fue «Guardada: Lui vive al mio fianco», con «Lui» resaltado como si faltara, y «no reconoce ningún error». No aparecen «accanto a me» ni «di fianco a me».
  - Ofrece «Mi versión también es correcta»; al tocarlo, el calco queda como «Aceptada por ti».
- **Confirmado:** repetí el ejercicio con el mismo resultado. Pasa igual en la prueba con «Vive junto a mí» (guardada: «Vive al mio fianco») y «Se sentó al lado mío» (guardada: «Si è seduto al mio fianco»).
- **Otros casos:** con «La banca è al lato dell'ospedale» sí muestra «di fianco all'ospedale», pero añade «La app no sabe si lo tuyo también vale». En «Ahora tú», «al lato c'è un supermercato» pasó sin aviso.
- **A favor:** «al fondo di», «accanto di», «di fianco di», «intorno della» y «sotto del» sí se explican, y muy bien. Al suspender, el resumen enseña «Abita accanto a me».
- **Propuesta:** reconocer «al lato di», «al lato mio» y «al mio lato» con una explicación como la de «al fondo de». Cuando la respuesta más parecida no sea la de la lección, dar la pista y la corrección con la frase de la lección. Al acertar con una variante ya se hace («En esta lección practicas…»).

### I2 · Respuestas correctas salen con cruz roja, aunque lo de la lección esté bien
- **Pantalla:** lección 104, «Prueba la regla: 2 de 6». **Consigna:** «El curso de alemán empieza el cinco de octubre.»
- **Qué hice:** escribí «Il corso di tedesco comincia il cinque ottobre.»
- **Qué pasó:** cruz roja, «Tu versión es distinta», guardada con «inizia». El texto admite «La forma de la lección la usaste bien», pero cuenta como fallo.
- **La pista también confunde:** con «comincia il cinque **di** ottobre», respondió «Il corso di tedesco ______ il cinque ottobre». Tapa el verbo, que estaba bien, y no menciona el «di», que era el error de la lección.
- **Confirmado:** el rechazo de «comincia» salió dos veces, con «5» y con «cinque». La pista la vi una vez.
- **Mismo patrón en la lección 103:**
  - «Sono sotto alla coperta»: rechazada en el hueco (dos veces) y no reconocida en la prueba. En la misma lección, «Il gatto è sotto al tavolo» recibe «¡Correcto! También se dice así».
  - «Il bagno è alla fine del corridoio» (vista una vez): «No es así», aunque la prueba acepta «C'è una piazza alla fine della strada».
  - En el hueco y en el repaso el título dice «No es así» y el texto dice «La app no sabe si lo tuyo también vale». Ahí no aparece el botón «Mi versión también es correcta».
- **Por qué importa:** el alumno puede dejar de usar un verbo correcto.
- **Límite:** con la IA disponible quizá se arregle en el momento; aquí no se pudo ver.
- **Propuesta:** aceptar «cominciare» e «iniziare» como equivalentes, y «sotto a» en todas las frases. En regla y práctica, usar el criterio de la prueba: «Lo de la lección está bien», cuenta como acierto. Que la pista señale primero el error de la lección. No titular «No es así» cuando la app no lo sabe.

## Menores
1. **El significado da la respuesta** (Palabras, 103): «la frente (di fronte: enfrente)» y «el costado (di fianco: al lado)» contienen la palabra italiana. Se emparejan mirando las letras. Propuesta: quitar el paréntesis en los ejercicios.
2. **«pubblico» sin artículo** (Palabras, 103): los demás sustantivos lo llevan («la fronte», «il fianco»). Propuesta: «il pubblico».
3. **Pista que no ayuda** (104, «Sarò lì ___»): con «a cinque» responde «Son 2 palabras y la primera empieza con «a»», y eso ya se cumplía. Con «a la», en cambio, la pista es excelente.
4. **Ayuda que descoloca** (prueba de la 103): la frase dice «mucha gente» y la ayuda es «numeroso (igual que en español)», que no está en la frase. «Molta gente» se acepta.
5. **El apóstrofo anula la respuesta** (prueba de la 103): «Sto sotto l albero» es fallo; «Sto sotto l'albero» cuenta. La entrada de la prueba dice que cuenta si lo de la lección está bien. Además, solo se explica el apóstrofo, no «Sto → Sono», que sale resaltado.
6. **Opciones casi iguales** (Ejemplos, 103): para «Abita di fianco a me», dos de las tres son «Se sentó a mi lado» y «Se sentó al lado mío». Al fallar no se explica el verbo.
7. **La excepción va primero** (103): el primer ejemplo y «Quédate con esto» son «Il gatto è sotto la sedia», el caso sin «a». La lección trata de «accanto a», «di fronte a» e «in fondo a».
8. **Reparto de la prueba** (103): la segunda repitió «Se sentó al lado mío» y «Se sentó a mi lado», y no preguntó «in fondo a», que está en el título.
9. **«Por qué aquí: Correos, banco, oficina pública y secretaría…»** (portada de 103 y 104): parece una nota interna, es igual en las dos y no explica por qué toca esa lección.

## Lo que funcionó bien
- Se llega a un ejercicio en dos toques y siempre se ve qué toca.
- Las explicaciones de error son concretas: «a» y «la» se juntan, «all'ospedale», «il primo settembre», «in fondo a».
- Acepta variantes razonables: «attorno al Sole», «vicino a me», «Mi posso sedere di fianco a lui?», «di fronte alla mia casa».
- En la prueba, «Ho passato correndo davanti a loro» cuenta por la lección y explica el auxiliar aparte.
- Salir a «Ver ficha» a mitad de la práctica no pierde el avance: «Retomado donde lo dejaste».
- «Ahora tú» detectó «Mi casa» y «accanto di» en un texto libre, sin internet.
- La regla de los pisos avisa «sin contar la planta baja».

## Límites
- Lector simulado: las notas E1 y E3 son un juicio, no una medida de aprendizaje.
- Sin salida a internet: la IA externa no respondió (503). La app lo dice con claridad y deja seguir. No se comprobó qué corrige cuando está disponible.
- El audio no se oyó: los dictados se respondieron por deducción o probando. No se evaluó su calidad.
- No se abrieron la escucha real, los videos ni los textos del módulo.
- Entré directo a a2m06 sin hacer A1 ni los cinco módulos anteriores: no puedo asegurar qué palabras se vieron antes.
- De la lección 104 no se hicieron la práctica larga, «Ahora tú» ni la prueba.
- Solo tema claro y un tamaño de pantalla. No se probó en un iPhone.
- Los juicios sobre italiano son de una IA; conviene confirmar «sotto alla coperta» y «alla fine del corridoio» con una fuente.
