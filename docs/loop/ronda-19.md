# Ronda 19 · lecciones y pantallas sorteadas nuevas, y un barrido de toda la corrección

Tres lectores simulados (IA), a ciegas: no sabían qué había cambiado. Informes: `ronda-19-principiante.md`, `ronda-19-disenador.md`, `ronda-19-profesor.md`. No son hablantes nativos ni alumnos reales.

| Lector | Graves | Importantes | Menores |
|---|---|---|---|
| Principiante | 0 | 1 | 9 |
| Diseñador | 1 | 1 | 17 |
| Profesor | 1 | 7 | 11 |

**No sale limpia.** Rondas limpias seguidas: 0.

## El barrido
Los fallos de las rondas 15 a 18 salían casi todos del mismo sitio: qué dice la app cuando te equivocas. En vez de esperar a que un sorteo los encontrara, tres IA hicieron de alumno hispanohablante en **las 124 lecciones en las que se escribe** y pasaron 2.945 respuestas distintas, buenas y malas, por la pantalla de corrección.

- Resultado antes de corregir: 26 respuestas con un fallo grave y 246 con uno importante, por unas 90 causas.
- Resultado después: ninguna respuesta con un fallo grave a la vista. 428 de las 2.945 no coinciden con lo que esperaba quien las escribió: la mayoría son correctas que «cuentan como acierto» sin decir «correcto», o paráfrasis que se rechazan con el botón «Mi versión también es correcta». Unas 27 estaban mal clasificadas por quien hizo la prueba.

Qué se corrigió, por tipo:
- **Explicaciones que enseñaban algo falso:** «molto» delante de un adjetivo; «vai» como orden de usted; «fue» explicado como «è»; «lavorassi» y «rientrate» explicados como formas de otro verbo; «tu resti lì» como falso amigo.
- **Errores que se daban por buenos:** «sto per» con el verbo conjugado, «davanti della», «sapeva» por «sapevo» en la lección del imperfecto, «il radio», y las dobles y los sonidos («profesore», «fagiogli») en la palabra que enseña la lección. Una tilde de más o una letra al teclear se siguen perdonando, con aviso.
- **Respuestas correctas que se marcaban mal:** 378 traducciones más y equivalencias que valen en toda la app: «mi piace» y «a me piace», «niente» y «nulla», «vai» y «va'», «che ora è» y «che ore sono», «ogni anno» y «tutti gli anni», y el futuro cuando la frase dice que es después.
- **Errores típicos sin explicación:** unas 30 reglas nuevas (`web/src/state/lessonTraps.ts`) y 17 falsos amigos.
- **La frase que se muestra** es ahora la más parecida a la tuya: «C'erano molta gente» → «C'era molta gente», no «C'erano molte persone».

## Diseñador
- **Grave:** la corrección decía que «día» se dice «dia» y «país», «pais». Se buscaron todas las palabras españolas con tilde que sin ella existen en italiano (139) y se corrigieron las que son otra cosa: día, país, río, plátano, periódico, género, perdón, trámite…
- **Importante:** «Hablar con la IA» quedaba hecho aunque la IA no contestara. Ahora sigue pendiente y ofrece los juegos de roles.
- **Menores corregidos:** una prueba aprobada no vuelve a «pendiente» por repetirla; la frase entera en un hueco se entiende; «Guardar resultado» dice qué falta; el aviso al emparejar queda a la vista; las horas se leen como horas.

## Principiante
- **Importante:** el aviso del dictado escribía «cos'e», sin tilde. Ahora cita la palabra como está en la frase.
- **Menores corregidos:** «Empareja» cabe con «immediatamente»; «Faccia come le dico» es «Haga como le digo».

## Profesor
- **Grave:** en «Yo jugaba al tenis» el hueco aceptaba «giocava», que es «él jugaba». Se revisaron por programa los 6.644 huecos: era el único que decía «yo» y aceptaba las dos personas.
- **Importantes:** «giocare al tennis» y «al baseball» ya no se aceptan (va sin artículo); «siamo state insieme» no vale para «juntos»; «¿Vinieron a la ciudad?» dice que es «ustedes»; «Accomodati», «Dicami» y «Portimi» se explican por el trato y el lugar del pronombre; «un paseo» y «non ha molto vento» no cuentan como la palabra de la lección sin decirlo; se aceptan «Oggi il tempo è bello», «Sta piovendo da ieri» y otras formas del clima.
- **Menores corregidos:** «Buscavo» se reconoce como español; «si sono andati»; «Voglio passeggiare»; «ha i capelli fino alle spalle»; el lugar de «sempre».

## Segundo barrido: los huecos y las preguntas de elegir
Tres IA leyeron **3.151 explicaciones**: qué dice la app con cada opción falsa y con palabras equivocadas en cada hueco. Resultado: 11 causas graves y 28 importantes.
- **Una de las graves era falsa alarma.** En «¿qué significa…?» parecía que la app corregía las opciones en español como si fueran italiano (unos 460 casos). Pasaba solo en el banco de pruebas, que no cargaba las frases. Repetido con las frases, no ocurre.
- **En un hueco, la app arreglaba una palabra que no era la que iba:** «mia casa, no mio casa» donde iba «sua», o «dell'in» donde iba «che». Ahora solo propone lo que está en la respuesta.
- **Explicaciones falsas corregidas:** «sce» y «sci» suenan «sh», no «ch» (es la lección 19); «dovere» no va siempre con «avere»; «quanto ci vuole» va en singular por «quanto»; «hai mai stato» es el auxiliar, no «tener».
- **Dice qué significa lo que escribiste:** «sapone» es «el jabón»; aquí va «doccia», «la ducha». Antes decía «la app no sabe si lo tuyo también vale» en 326 de esos huecos.
- **Correctas que se marcaban mal:** «tu sei arrivato», «io sto andando», «il mio miglior amico», «quel che», «in imbarazzo», «per corrispondenza» y «vi siete dati la mano».
- **«Mangio quindi leggo»** y otras dos opciones «falsas» eran italiano correcto con otro sentido. Ahora se muestra la frase en español para poder decidir.
- **Lo que aún contaba como acierto sin decir por qué** ahora se explica: «le tue mani», «anche c'è Paolo», «a tempo», «continuare studiando», «ti stai lì». Si una palabra no es italiana («saccio», «deixa»), la app dice cuál.
- **Reglas nuevas:** «c'è bisogno di» y «bisogna», «ci mettiamo» y «ci vogliono», «per questo» y «perché», «dopo» sin «di», «hubo», «dimmi» y «digli», y el verbo que concuerda con la cosa («si vendono francobolli»).

## Sin corregir
Los demás menores están en `menores-pendientes.md`.

## Comprobado
- Pruebas: web 3.947 pasan (1.044 de pantallas y 2.903 del resto), raíz 29, Python 1.962. Las de raíz y Python corrieron antes de los últimos retoques de la web, que no tocan contenido ni `pipeline/`.
- 150.000 frases reales de Tatoeba: 6 avisos nuevos. Cinco son erratas de la propia frase y uno es de una frase que está en español.
- Compilación: 16,56 MB (tope 17).
- Cinco reglas nuevas marcaban frases correctas («Ho appuntamento venerdì», «Tom è nel bar»): las cazaron las pruebas. Una se quitó y las demás se acotaron.
- **Sin comprobar:** el iPhone, el audio real y la revisión de un hablante nativo.

## No comprobado
Nada se probó en un iPhone, no se oyó ningún audio y el italiano no lo revisó un hablante nativo.
