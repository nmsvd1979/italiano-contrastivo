# Ronda 15 · Lector «profesor»

Fecha: 2026-12-25. Lecciones sorteadas: u16, u29, u31, u54, u18, u105, u121, u91.

**Quién evalúa:** una IA con el papel de profesor de italiano para hispanohablantes. No es un hablante nativo ni un alumno real. Lo que sigue es un juicio sobre la app tal como responde, no una prueba de que alguien aprenda.

## Resumen

| Gravedad | Cuenta |
|---|---|
| Graves | 1 |
| Importantes | 5 |
| Menores | 14 |

| Medida | Valor |
|---|---|
| B1 · Pide algo no enseñado ni glosado | 6 consignas (4 en u18, 2 en u54) |
| B2 · No se sabe qué hacer | 0 |
| B3 · Claridad de la explicación | promedio 4,4; más baja 4 |
| B4 · Errores de italiano o traducción | 1 (el mensaje sobre «la prof», grave G1) |
| C1 · Produce lo enseñado | promedio 3,9; más baja 3 (u18) |
| C2 · Orden de entender a usar | promedio 4,3; más baja 3 (u18) |

| Lección | B3 | C1 | C2 | Nota breve |
|---|---|---|---|---|
| u16 · andare, fare, stare, venire | 4 | 4 | 5 | Tabla clara. Reconoce «ando», «viengo», «facete», «facemo»; no «vamo» ni «face» (I3) |
| u29 · escuela y trabajo | 4 | 4 | 4 | Buen vocabulario previo. Mensaje falso sobre «la prof» (G1) |
| u31 · la ropa | 4 | 4 | 5 | Corrige bien «il stivale», «i occhiali», «il anello» |
| u54 · género: il latte, la mappa | 5 | 4 | 4 | La mejor de las ocho; dos frases demasiado largas para la lección 8 |
| u18 · c y g | 5 | 3 | 3 | Regla muy clara; frases con palabras que aún no se vieron (I5) y mal aviso en «Parighi» (I2) |
| u105 · viaje y alojamiento | 4 | 4 | 4 | Acepta «Stiamo per partire» |
| u121 · emociones | 4 | 4 | 4 | Da por buena la forma con «stare» en parte de la prueba (I1) |
| u91 · quello che y «che» | 5 | 4 | 5 | La prueba distingue muy bien che / chi / lo che; «Ahora tú» no ve «chi» (I4) |

## Grave

### G1 · u29: la app afirma que «la prof» es incorrecto
- **Dónde:** prueba, «¿Cómo se dice en italiano? · la profesora».
- **Escribí:** `la prof`
- **La app dijo:** «Concordancia: «prof» es masculino: «il prof», no «la prof»».
- **Por qué es un problema:** es falso. «Prof» vale para los dos géneros, y «la prof» es la forma corriente de hablar de una profesora. La app enseña una regla inexistente justo en la lección sobre el género de las profesiones.
- **Repetido:** 2 veces, mismo mensaje. En «Ahora tú», `La mia prof è molto simpatica` no recibe aviso, así que la app se contradice.
- **Alcance:** estrecho; solo aparece si el alumno escribe la abreviatura. Lo clasifico grave porque la vara dice «enseña algo falso».
- **Propuesta:** tratar «prof» como palabra de género común y aceptar «la prof» con el aviso «También se dice así. En esta lección practicas «la professoressa»».
- **Captura:** `u29-laprof.png`

## Importantes

### I1 · u121: el error que la lección enseña a evitar cuenta como acierto
- **Regla de la lección:** «Para decir cómo te sientes usa «essere»».
- **Dónde:** prueba. Estas respuestas dieron «Lo de la lección está bien. Cuenta como acierto»:
  - «Mi madre está furiosa.» → `Mia madre sta furiosa`
  - «Ustedes están nerviosos.» → `Voi state nervosi`
  - «Ya estoy aburrida.» → `Sto già annoiata`
  - «Estoy bastante decepcionada.» → `Sto piuttosto delusa`
  - «La verdad era que ya estaba enamorado.» → `La verità era che stava già innamorato`
- **Contradicción:** el mismo error sí se rechaza en «Estoy muy enojado» (`Sto molto arrabbiato`), «No estoy enamorado de ella» y «Dijo que no estaba decepcionada».
- **Efecto:** en una misma prueba de 12 preguntas, las cinco respuestas con «stare» sumaron. Quien sepa las palabras y use siempre «stare» puede aprobar. El texto del error es correcto; falla el veredicto.
- **Repetido:** sí, en 2 a 4 pruebas según la frase.
- **Propuesta:** en u121, «stare» + adjetivo de estado debe contar siempre como error de la lección.
- **Captura:** `u121-sta-cuenta.png`

### I2 · u18: «Parighi» recibe una causa equivocada y se puede dar por bueno
- **Dónde:** práctica («Mañana voy a París») y prueba («Voy a París mañana»).
- **Escribí:** `Domani vado a Parighi` / `Vado a Parighi domani`
- **La app dijo:** «Terminación: «Parigi», no «parighi»», y ofreció «Mi versión también es correcta». Al tocarlo en la prueba: «✓ Aceptada por ti».
- **Por qué es un problema:** es el ejemplo que la propia lección muestra como mal escrito («Io abito a Parighi»). No es una terminación: con h suena «gui». Con `fachile`, `ghiardino` o `raghione` la app sí lo trata como error y no ofrece el comodín.
- **Repetido:** 4 veces. En «Ahora tú», `Parighi` tampoco recibe aviso.
- **Propuesta:** explicar «gi suena suave; con h, ghi suena «gui»» y no ofrecer el comodín cuando la diferencia es una h tras c o g.
- **Captura:** `u18-parighi.png`, `u18-parighi-2.png`

### I3 · u16: «vamo» y «face» no se reconocen como error
- **Dónde:** prueba, «Nosotros vamos mañana» y «Ella siempre hace algo».
- **Escribí:** `Noi vamo domani` / `Lei face sempre qualcosa`
- **La app dijo:** «La app no sabe si tu versión es correcta: no es la guardada y no reconoce ningún error», con «Mi versión también es correcta». Al tocarlo: «✓ Aceptada por ti».
- **Por qué es un problema:** son los calcos de «vamos» y «hace», y la lección trata precisamente de esas formas. `viengo`, `facete`, `vadete` y `facemo` sí se corrigen bien.
- **Repetido:** «vamo» 2 veces y «face» 3 veces. En «Ahora tú», `Domani noi vamo al cinema e poi face una festa` da «La app no vio ninguno de los errores que conoce».
- **Límite:** sin IA el comodín se acepta directamente; no pude ver qué hace la IA cuando responde.
- **Propuesta:** añadir «vamo/vamos → andiamo» y «face → fa» a los errores conocidos de la lección.
- **Captura:** `u16-vamo.png`, `u16-face.png`

### I4 · u91: «Ahora tú» no ve «chi» en lugar de «che»
- **Consigna:** «Di qué es lo que más te gusta de tu ciudad. Empieza con «Quello che mi piace di più…»».
- **Escribí:** `Quello che mi piace di più è la gente chi abita qui e il mare chi vedo dalla finestra.` y `…è la ragazza chi canta in piazza.`
- **La app dijo:** «La app no vio ninguno de los errores que conoce, pero no revisa toda la frase».
- **Por qué es un problema:** la portada de la lección presenta «Kobe è la città chi preferisco» como error típico. La prueba lo explica muy bien («para unir «amico» con lo que sigue va «che», no «chi»»), pero en la única parte libre pasa sin aviso.
- **Repetido:** 4 frases, ninguna detectada. `Lo che` y `que` sí se detectan.
- **Propuesta:** usar en el texto libre la misma comprobación de la prueba (nombre + «chi» + verbo).
- **Captura:** `u91-chi-no-detectado.png`

### I5 · u18: se puede suspender la prueba por palabras que no se enseñaron
- **Dónde:** lección 3 de A1, sobre cómo se escriben c y g. Consignas sin ayuda para la palabra clave:
  - «Sé que tienen razón.» pide «so» y «avete» («avere» llega en la lección 4).
  - «¿Quién quiere chocolate caliente?» pide «cioccolata» (solo glosa «vuole» y «calda»).
  - «Esto es un vaso de agua.» pide «bicchiere» (solo glosa «acqua»).
  - «Responder a esa pregunta es fácil.» pide «quella»; aquí el fallo se perdona.
- **Escribí:** `Io se che voi tenete ragione` y `Chi vuole chocolate caldo?`, con todo lo demás bien.
- **La app dijo:** ambas mal; resultado 6/8, «Casi. Hacen falta 80 % o más».
- **Por qué es un problema:** el alumno domina c y g y aun así no aprueba, por vocabulario y por un verbo de la lección siguiente. Es el primer módulo del curso.
- **Repetido:** 2 pruebas con esas dos respuestas; las consignas salieron sin ayuda en todas las pasadas.
- **Propuesta:** glosar «so», «avete», «quella», «bicchiere» y «cioccolata», o cambiar esas frases por otras con las 16 palabras de la lección.
- **Captura:** `u18-tenete.png`

## Menores

1. **u16, prueba:** `Lei sempre fa qualcosa` no cuenta aunque el verbo está bien. La pantalla previa promete que cuenta «aunque falle otra parte».
2. **u16, portada:** «Io veniamo da Tokyo», «Io andiamo a Kyoto» y «Lei fanno questo» se presentan como «error típico de hispanohablantes». No lo son; los típicos son «ando», «vengo di», «viengo».
3. **u121 y u29, pista:** cuando la respuesta es una sola palabra, la pista la da entera («Pista: «arrabbiato»», «deluso», «l'avvocato»).
4. **u121, prueba:** `Sei valente` por «Eres valiente» no se reconoce como falso amigo («valente» es capaz, hábil) y se ofrece el comodín.
5. **u121, «Ahora tú»:** la concordancia se detecta a medias. `Mia madre era preoccupato` nunca recibió aviso; `mia sorella era nervoso` lo recibió en una frase y no en otra. En presente sí funciona.
6. **u105, «Ahora tú»:** `in ritraso` da «Puede estar bien: revisa cómo se escribe»; en la prueba la app dice que no existe. Con varios errores juntos, los tres avisos dejan fuera el de la lección.
7. **u105, práctica:** «Esa es la razón de su demora» guarda «È la ragione per cui lei è in ritardo». La traducción literal `È la ragione del suo ritardo` queda sin reconocer, aunque se puede dar por buena.
8. **u16, prueba:** `Vengo il venerdì` cuenta sin aclarar que significa «los viernes».
9. **u18:** `fachile` recibe «se escribe «facile»» sin decir por qué; la regla solo aparece al abrir «¿Por qué?».
10. **u54, «Ahora tú»:** «Escribiste «la»: se dice «il»» no dice ante qué palabra (era «la latte»).
11. **u54, práctica (lección 8):** «Estamos acostumbrados a llevar zapatos» no glosa «abituati», y «El ganadero elabora mantequilla con la leche de sus vacas» es larga y pide «produce», «del burro» y «delle sue».
12. **u121, prueba:** las palabras sueltas repiten familia (enojado, enojada, enojados en la misma prueba).
13. **u91, prueba:** `Questo è che posso fare per te`, sin «quello», da «no reconoce ningún error».
14. **u16, «Ahora tú»:** ante `in il cinema` propone «nel»; con «andare» lo normal es «al cinema».

## Lo que funciona bien
- **Acepta lo correcto distinto de lo guardado:** «Viene anche lei?», «Fate questo tutti i giorni?», «Tutti commettiamo errori», «Quanto costa questo abito?», «Devi tenere le scarpe pulite», «Ora devo andare a lavorare», «Stiamo per partire», «Mi sto già annoiando», «Oh, mi dispiace», «So cosa ho fatto».
- **Rechaza lo típico con una causa verdadera:** «la latte», «un mappa», «il stivale», «i occhiali», «lo che», «chi» por «che» en la prueba, «noiosa» por «annoiata», «largo» por «lungo», «vaso» por «bicchiere», «qui» por «chi».
- **«Ahora tú»** detecta «vado a andare», «stavo nervoso», «per mi», «i scarpe neri» y un texto escrito en español.
- Cuando no sabe, lo dice.

## Límites
- La IA externa no respondió (503): el navegador de prueba no tiene internet. No evalué sus explicaciones ni cómo revisa el comodín.
- No escuché ningún audio. Los dictados y los ejercicios de oído se juzgaron solo por el texto.
- Todo se hizo en modo de prueba. Fuera de él las lecciones están cerradas hasta completar las anteriores, y no comprobé si las ayudas cambian.
- Las frases varían en cada pasada: no vi todas las de cada lección.
- De los pasos previos miré portadas, algunas listas de palabras y el primer ejemplo. No hice los ejercicios de «Palabras», ni las preguntas de la lectura de u54, ni la Entrada del módulo 1; una palabra contada en B1 podría aparecer allí.
- Las notas B3, C1 y C2 son juicio de una IA.

Capturas en `docs/loop/capturas/ronda-15/profesor/`.
