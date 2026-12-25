# Ronda 17 · lecciones y pantallas sorteadas nuevas

Tres lectores simulados (IA), a ciegas: no sabían qué había cambiado. Informes: `ronda-17-principiante.md`, `ronda-17-disenador.md`, `ronda-17-profesor.md`. No son hablantes nativos ni alumnos reales.

| Lector | Graves | Importantes | Menores |
|---|---|---|---|
| Principiante | 0 | 1 | 14 |
| Diseñador | 0 | 1 | 15 |
| Profesor | 1 | 7 | 14 |

**No sale limpia.** Rondas limpias seguidas: 0.

## Grave
- **Profesor, u39:** la app corregía «Il gatto è molto migliore» con una regla falsa. Con «essere» va justamente «migliore». Ahora se acepta, y la regla solo habla de los demás verbos («canta meglio»).

## Importantes
- **Principiante, u17:** el aviso «delante de «mio» va el artículo» no decía la excepción de la familia. Ahora la dice.
- **Diseñador, escritura:** «Escribir mi mensaje» se abría sin mostrar la consigna. Las pantallas nuevas empiezan arriba y, al volver, la Ruta queda donde estaba. Si la consigna pide algo concreto, como un «ne» de cantidad, y falta, se dice.
- **Profesor, u116:** «dovevo» por «ho dovuto» no se explicaba y se podía dar por bueno. Ahora se explica en todas las frases, también con «essere».
- **Profesor, u81:** «fa», «da», «per», «tra» y «durante» tienen una sola explicación clara para cada confusión, sin comodín.
- **Profesor, u124:** «intervista» por «colloquio» y «ufficio» por «mestiere» pasaban como posibles. Son falsos amigos y se explican.
- **Profesor, u124:** «aquí va carriera» señalaba una palabra que no estaba en la respuesta mostrada. La explicación se compara siempre con la frase que se ve.
- **Profesor, u126:** se podía aprobar la lección del partitivo sin usarlo. Si la frase es correcta pero falta, la app lo recuerda una vez sin castigar; la segunda vez no cuenta.
- **Profesor, u28:** «Qualche animale si riproduce» se marcaba mal. Vale igual que «Alcuni animali si riproducono».
- **Profesor, u116:** el «l'» de «l'ho dovuto» se explicaba como artículo. Es un pronombre.

## Antes de medir
- **Formas de las tablas:** se buscaron en todas las lecciones las que se enseñaban y nadie preguntaba. Entran o cambian de lección unas 180 frases, casi todas de Tatoeba.
- **Ejemplos de las fichas:** se revisaron las 1.139 y 13 traían la palabra con otro sentido.

## Menores corregidos
- **Corrección:** «una bene iniziativa», «una buon iniziativa», «dei immagini», «quanto clienti», «al Milano», «assumere a un avvocato», «come avevo fretta», «abbiamo studiato da tre anni», «è stato andato» y los nombres de ciudades y países en español.
- **Textos propios:** los mismos calcos, más «molta simpatica», «vorrei di pane» y «durante due mesi». «In Lima, a Perù» cita ya cada lugar.
- **Pantallas:** solo se tacha la palabra que falla, el relato del examen se puede cambiar antes de entregarlo y el dictado con huecos da un segundo intento.

## Sin corregir
Los demás menores quedan en `menores-pendientes.md`: el usuario pidió avanzar más rápido y no cuentan para la meta.

## Comprobado
Pruebas web (3.801), raíz (29) y Python (1.936), compilación (16,34 MB), 150.000 frases italianas de Tatoeba sin avisos falsos nuevos (los 4 que salen son erratas reales) y las pantallas cambiadas en Chrome a 375 px, en claro y oscuro. Al comprobar salieron 9 avisos falsos de las reglas nuevas sobre frases de la propia app («rispetto a ieri», «è un anno che…», «Tokio») y se corrigieron. Sin comprobar: iPhone, audio real y revisión de un nativo.
