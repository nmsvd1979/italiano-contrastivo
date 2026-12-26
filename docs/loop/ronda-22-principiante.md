# Ronda 22 · Principiante

Fecha: 2026-12-26. Quien escribe es una IA (Claude) que hace el papel de una persona adulta hispanohablante que aprende italiano en el teléfono. **No soy un alumno real ni un hablante nativo.** Lo que digo del italiano es mi criterio, no una revisión de un nativo.

## Resumen

| Gravedad | Cuenta |
|---|---|
| Graves | 0 |
| Importantes | 2 |
| Menores | 17 |

| Medida | Valor |
|---|---|
| A1 · Fallos que impiden avanzar | 0 |
| A2 · Fallos que no impiden avanzar | 2 (menores 2 y 3) |
| A3 · Errores en la consola | 0 |
| B1 · Pide algo no enseñado ni glosado | 4 |
| B2 · No se sabe qué hacer o qué se pide | 3 |
| B4 · Errores de italiano o traducción | 3 (uno dudoso) |
| E1 · Ganas de seguir tras la primera lección | 4 de 5 |
| E2 · Toques hasta el primer ejercicio | 2 |
| E3 · Momentos más pesados | ver abajo |

## Qué recorrí
1. Perfil vacío, sin modo de prueba: «Hoy» → «Empezar · Entrada y primera lección» → «Ya lo leí: preguntas» → primera pregunta («¿Cómo se tratan los dos profesores?»). Son 2 toques (E2). Después completé esa Entrada de forma automática, solo para ver cómo quedaba «Hoy».
2. Modo de prueba, módulo a2m02 «Cómo eran las cosas»:
   - Entrada completa: texto, 6 preguntas, frases clave, preguntas en italiano y repaso de lo fallado.
   - Lección 81 «Imperfetto: formas y personas» entera: 5 palabras, ejemplos, regla, práctica (9/15 a la primera), Ahora tú, prueba fallada (4/8), práctica de refuerzo (13/15) y prueba aprobada (8/8, con un comodín).
   - Lección 82 «Tuve que, tenía que»: ficha, primer grupo de palabras, ejemplos, regla y 5 de sus 6 ejercicios.
3. Repetí la Regla de la lección 81 y las dos versiones de su prueba para confirmar los importantes.

## Graves
Ninguno.

## Importantes

### I1. La prueba de la lección pide construcciones que la lección no enseña
- **Pantalla:** `#/unidad/u79/prueba`, «Escribe en italiano». La lección enseña las formas del imperfetto (ero, avevo, parlavo…).
- **Primera versión de la prueba, 5 de 8.** Consigna: «Yo pensaba que estaba solo.», sin ayuda. Escribí «Pensavo che ero solo». Respuesta: «Tu versión es distinta», guardada «Pensavo di essere da solo». El panel dice «La forma de la lección la usaste bien», pero contó como fallo. «¿Por qué?» solo muestra la tabla del imperfetto; nada explica «pensare di» + infinitivo.
- **Segunda versión, 1 de 8.** Consigna: «Tenía curiosidad por saber por qué me miraba la gente.», con la ayuda «curioso (igual que en español)». Escribí «Avevo curiosità di sapere perché mi guardava la gente», con los dos verbos bien. Respuesta: «La app no sabe si tu versión es correcta». Tuve que gastar el comodín.
- **Segunda versión, 7 de 8.** Consigna: «Ella cantaba una canción cuyo nombre no sé.», ayuda «di cui = de la que, cuyo». Seguí la ayuda y escribí «una canzone di cui nome non so», que está mal. La app respondió con «✓ Lo de la lección está bien» y mostró «il cui nome non so», que no coincide con la ayuda.
- **Segunda versión, 8 de 8.** Consigna: «Esta es la ciudad de la que te hablaba.» Escribí el error típico «Questa è la città che ti parlavo» y también salió «✓ Lo de la lección está bien».
- **Por qué importa:** con 8 frases y 80 % se necesitan 7, o sea que solo se permite un fallo. Una frase así se lleva ese fallo o el único comodín, aunque el alumno domine «ero» y «avevo». Además obliga a decidir si la propia frase es correcta, algo que un alumno de A2 no puede saber. Y las dos últimas dan un visto verde a frases mal construidas.
- **Confirmado:** abrí la prueba cuatro veces; salieron dos juegos de frases, cada uno dos veces, siempre con estas consignas.
- **Atenuantes:** el comodín existe, la app no afirma que la frase esté mal, y la práctica de refuerzo trae después «___ di essere da solo».
- **Propuesta:** cambiar esas cuatro frases por otras donde lo único difícil sea el imperfetto. Si se conservan, dar la construcción entera como ayuda («pensavo di essere = pensaba que estaba», «ero curioso di sapere = tenía curiosidad por saber») y dejar las de «cui» para la lección que enseñe los relativos.

### I2. «Yo estaba en las montañas»: la corrección lleva a otra frase y dice que «in» no va
- **Pantalla:** `#/unidad/u79/capsula`, «Prueba la regla: 6 de 6». Consigna: «Escribe en italiano: Yo estaba en las montañas.», sin ayuda.
- **Con «Ero nelle montagne»:** «Todavía no. Pista: «ero __ ________»». El verbo, que es lo que enseña la lección, estaba bien; la pista solo muestra rayas y no dice qué cambiar.
- **Con «Ero in le montagne»** (error típico del español): la pista es «ero ___ le montagne» y la corrección final dice «Se dice: Io ero **tra** le montagne» y «Preposición: la respuesta de la app lleva «tra», no «in»».
- **Con «Io ero nelle montagne» y «Ver la respuesta»:** «Se dice: Io ero **in** montagna» y «Terminación: «montagna», no «montagne»».
- **Con «Ero in montagna»:** «¡Correcto!».
- **Por qué importa:** según lo que se escriba, la app enseña «tra le montagne» (entre las montañas, otra idea) o «in montagna», y en el primer caso descarta justo la preposición que ella misma acepta. No explica lo útil: que se dice «in montagna», en singular y sin artículo, ni que «in» + «le» es «nelle», cosa que sí explica bien en la Entrada y en «Ahora tú». El resumen final añade «La regla todavía cuesta», aunque «ero» estaba bien.
- **Confirmado:** hice este ejercicio cuatro veces. «nelle montagne» se rechazó dos de dos; la pista hacia «tra» salió con «in le montagne», y la corrección completa con «tra» la vi una vez.
- **Por qué no es grave:** es una sola frase, «tra le montagne» existe en italiano, y no impide avanzar.
- **Propuesta:** cambiar la consigna a «Yo estaba en la montaña» con la ayuda «in montagna = en la montaña», quitar «tra le montagne» como modelo, y aplicar aquí el aviso «in + le = nelle».

## Menores
1. Resultado de la prueba y panel «Se dice»: «Non **lo** sapevo che lavoravi qui» como modelo de «Yo no sabía que trabajabas aquí». Es un giro coloquial con un «lo» que sobra en la versión neutra. En el ejercicio la app me había mostrado «Non sapevo che lavoravi qui»: dos modelos distintos para la misma frase.
2. Prueba, «Tu versión es distinta»: con la IA caída, su aviso empuja el botón «Mi versión también es correcta» fuera de la vista y solo se ve «Continuar». Quien no baje pierde el punto.
3. «Ahora tú»: la caja de texto no crece; con cinco líneas el texto queda pegado a los bordes y la primera línea aparece recortada arriba.
4. Una tilde olvidada se trata distinto: en la prueba, «piu» da «Lo de la lección está bien»; en «Prueba la regla» de la lección 82, «Io dovevo dire la verita» (segundo intento) da «No es así», en rojo.
5. «Ahora tú»: no avisa de «mio padre teneva una macchina», calco de «tenía». En la Regla sí explica «tenevamo» → «avevamo».
6. Entrada, pregunta 6: a «in la strada» responde «se dice «nella»», pero el modelo de arriba dice «in strada».
7. Práctica de refuerzo, ordenar: «Nelle strade la gente ballava», que es correcto, sale en rojo. Está el botón «Mi orden también es correcto».
8. Práctica 8, ordenar «Él hablaba cada vez más fuerte»: no se enseña que «sempre più» es «cada vez más», y al fallar solo dice que cambia el orden.
9. Prueba, «En esa época éramos bastante ricos»: la ayuda «tempo = tiempo» no lleva a «A quei tempi».
10. Prueba, «Yo no estaba soñando»: dice «En esta lección practicas «Io non stavo sognando.»», pero la lección no muestra «stavo». La frase queda además con doble puntuación («.».»).
11. «¡Finalmente estábamos en casa!» por «Finalmente eravamo a casa!»: en español sería más natural «¡Por fin…!» (dudoso).
12. Palabras y frases ajenas al tema de la infancia: «ambasciatore», «polacco», «fotomontaggio». Cuesta sentir que sirven para contar cómo eras.
13. Lección 82, «¿Qué significa? la memoria»: una opción es «la memoria». No hay nada que pensar.
14. Ejemplos: al fallar solo aparece «Significa: …», sin «No es así», sin icono y sin audio, a diferencia del resto.
15. Entrada, pregunta 6: al tocar «Revisar mi italiano con IA», la respuesta queda bajo el borde y parece que no pasó nada.
16. Entrada: al abrir «fuente y traducción», la última línea queda pegada al borde del recuadro.
17. «Hoy», primer día de uso y tras la primera lección: propone «Repite lo que contaste el martes» y «El texto de la semana pasada, sin mirarlo», que no existen. Las pantallas a las que llevan sí se entienden. Lo vi en modo de prueba y saltando directo a A2; no comprobé si le pasa a alguien que empieza de forma normal en sábado.

## Detalle de las medidas
- **B1 (4):** «pensare di» + infinitivo; «essere curioso di»; «in montagna»; «sempre più». Las dos frases con «cui» sí traían ayuda, así que no las cuento, aunque la ayuda no alcanza. No sé si algo de esto se enseñó en A1 o en el primer módulo de A2: no los recorrí.
- **B2 (3):** la pista hecha solo de rayas en «las montañas»; «tú decides» en la prueba, sin criterio para decidir; «Repite lo que contaste el martes» sin haber contado nada.
- **B4 (3):** «Non lo sapevo che lavoravi qui»; «tra le montagne» para «en las montañas»; «Finalmente» (dudoso).
- **E1 (4):** las explicaciones de los errores son muy buenas y dan ganas de seguir: «era es la forma de él o ella; aquí va la de yo», «los deportes van con giocare a, sin artículo». Fallar la prueba no castiga: la práctica siguiente empieza por lo fallado. Baja un punto por las frases de la prueba (I1) y por lo sueltas que son muchas oraciones.
- **E3, los tres momentos más pesados:**
  1. La prueba: ocho traducciones seguidas, varias con dificultades que no son de la lección.
  2. Regla y Práctica seguidas: 6 ejercicios, luego 15 y 6 repetidos, casi todos frases sueltas sin relación entre sí.
  3. La segunda mitad de la Entrada: una tanda larga de frases clave y preguntas de elegir, donde las opciones falsas hablan de otra cosa y se descartan sin leer bien.

## Lo que funcionó bien
- Acepta sin pronombre («ero deluso»), sinónimos («tornare» por «ritornare», «settimana passata») y la otra persona cuando el español es ambiguo («Giocava a calcio»).
- «Ahora tú» señaló los tres errores que puse a propósito y, al corregir, el siguiente («giocavo al calcio»).
- Sin IA, la app lo dice claro («Puedes seguir sin ella; tu avance no cambia») y se puede terminar todo.
- Al salir y volver, la Regla retoma donde quedó.

## Límites
- Soy una IA con un papel: no me canso, no me distraigo y sé italiano. E1 y E3 son estimaciones.
- No oí el audio: solo comprobé que los botones responden. Los dictados los resolví leyendo o adivinando.
- El navegador de prueba no tiene salida a internet: la IA externa no respondió nunca. No evalué sus correcciones, los videos ni la «Escucha real».
- La herramienta no registra en la consola los errores de red por falta de internet; A3 = 0 vale para el resto.
- Parte del recorrido fue automática y muy rápida, así que los minutos que muestra la app («8 min de estudio», «Prueba ≈ 30 s») no dicen nada sobre un alumno real.
- De la lección 82 solo hice el comienzo. No abrí «Hablar y escribir», «Soltura» ni la prueba final del módulo.
- Pasé de la primera pantalla de A1 a A2 sin estudiar lo que hay en medio.
- Capturas en `docs/loop/capturas/ronda-22/principiante/`.
